<?php
header("Content-Type: application/json");
require_once "../db_connect.php"; 

$logged_in_user_id = 3; 
$admin_user_id = 1; 
$due_date_days = 15;

$sql_officer = "SELECT officer_id FROM field_officers WHERE user_id = ?";
$stmt_officer = $conn->prepare($sql_officer);
$stmt_officer->bind_param("i", $logged_in_user_id);
$stmt_officer->execute();
$result_officer = $stmt_officer->get_result();
$officer_data = $result_officer->fetch_assoc();
$officer_id = $officer_data['officer_id'] ?? null;
$stmt_officer->close();

if (!$officer_id) { http_response_code(403); echo json_encode(["success" => false, "message" => "Authentication failed: User is not a Field Officer."]); exit(); }
if ($_SERVER["REQUEST_METHOD"] !== "POST") { http_response_code(405); echo json_encode(["success" => false, "message" => "Invalid request method."]); exit(); }

$meter_type = $_POST['utility-type'] ?? '';
$meter_number = $_POST['meter-id'] ?? '';
$current_reading = floatval($_POST['current-reading'] ?? 0);
$reading_date = $_POST['reading-date'] ?? '';

if (empty($meter_number) || $current_reading <= 0 || empty($reading_date) || empty($meter_type)) {
    http_response_code(400); echo json_encode(["success" => false, "message" => "All fields (Meter ID, Reading, Date, Utility Type) are required and reading must be > 0."]); exit();
}

$sql_meter = "SELECT meter_id, customer_id FROM meters WHERE meter_number = ? AND utility_type = ?";
$stmt_meter = $conn->prepare($sql_meter);
$stmt_meter->bind_param("ss", $meter_number, $meter_type);
$stmt_meter->execute();
$result_meter = $stmt_meter->get_result();

if ($result_meter->num_rows === 0) { http_response_code(404); echo json_encode(["success" => false, "message" => "Meter ID or Utility Type mismatch found."]); $stmt_meter->close(); exit(); }
$meter_data = $result_meter->fetch_assoc();
$meter_id = $meter_data['meter_id'];
$customer_id = $meter_data['customer_id'];
$stmt_meter->close();

$prev_reading_value = null;
$sql_prev = "SELECT curr_reading FROM readings WHERE meter_id = ? ORDER BY reading_date DESC, reading_id DESC LIMIT 1";
$stmt_prev = $conn->prepare($sql_prev);
$stmt_prev->bind_param("i", $meter_id);
$stmt_prev->execute();
$result_prev = $stmt_prev->get_result();

if ($result_prev->num_rows > 0) {
    $prev_reading_value = $result_prev->fetch_assoc()['curr_reading'];
}
$stmt_prev->close();

$units_used = $current_reading - ($prev_reading_value ?? 0);

if ($prev_reading_value !== null && $units_used < 0) {
    http_response_code(400); echo json_encode(["success" => false, "message" => "Current reading is lower than the previous reading ({$prev_reading_value})."]); $conn->close(); exit();
}


$total_amount_calculated = 0.00;
$fixed_charge_applied = 0.00;
$tax_rate_applied = 0.00;
$remaining_units = $units_used;

$sql_tariffs = "SELECT slab_start, slab_end, unit_rate, fixed_charge, tax_rate 
                FROM tariff_plans 
                WHERE utility_type = ? AND end_date IS NULL
                ORDER BY slab_start ASC";

$stmt_tariffs = $conn->prepare($sql_tariffs);
$stmt_tariffs->bind_param("s", $meter_type);
$stmt_tariffs->execute();
$result_tariffs = $stmt_tariffs->get_result();

if ($result_tariffs->num_rows === 0) {
    http_response_code(500); 
    echo json_encode(["success" => false, "message" => "Error: No active tariff plan found for $meter_type."]);
    $stmt_tariffs->close(); $conn->close(); exit();
}

$tariffs = $result_tariffs->fetch_all(MYSQLI_ASSOC);
$stmt_tariffs->close();

foreach ($tariffs as $tariff) {
    if ($remaining_units <= 0) break;

    $slab_start = floatval($tariff['slab_start']);
    $slab_end = $tariff['slab_end'] !== null ? floatval($tariff['slab_end']) : INF;

    $slab_size = $slab_end !== INF ? ($slab_end - $slab_start + 1) : INF;
    
    if ($slab_size === INF) {
        $units_in_slab = $remaining_units;
    } else {
        $available_units = max(0, min($remaining_units, $slab_size));
        $units_in_slab = $available_units;
    }

    $cost_in_slab = $units_in_slab * floatval($tariff['unit_rate']);
    $total_amount_calculated += $cost_in_slab;
    
    if ($units_in_slab > 0 || ($units_used == 0 && $slab_start == 0)) {
        $fixed_charge_applied = floatval($tariff['fixed_charge']);
        $tax_rate_applied = floatval($tariff['tax_rate']);
    }

    $remaining_units -= $units_in_slab;
}

$subtotal = $total_amount_calculated + $fixed_charge_applied;
$tax_amount = $subtotal * $tax_rate_applied;
$final_total_amount = round($subtotal + $tax_amount, 2);


$conn->begin_transaction();
$success = false;
$new_reading_id = null;


try {
    $sql_insert_reading = "INSERT INTO readings (meter_id, officer_id, reading_date, prev_reading, curr_reading, units_used, total_amount, is_calculated) 
                           VALUES (?, ?, ?, ?, ?, ?, ?, 1)";
    $stmt_insert_reading = $conn->prepare($sql_insert_reading);
    $stmt_insert_reading->bind_param("iisdddd", $meter_id, $officer_id, $reading_date, $prev_reading_value, $current_reading, $units_used, $final_total_amount); 
    $stmt_insert_reading->execute();
    $new_reading_id = $conn->insert_id;
    $stmt_insert_reading->close();
    
    $billing_month = date("Y-m-01", strtotime($reading_date));
    $due_date = date("Y-m-d", strtotime($reading_date . " +{$due_date_days} days"));

    if ($meter_type === 'Electricity') {
        $sql_insert_bill = "INSERT INTO electricity_bills (meter_id, reading_id, billing_month, due_date, total_amount, admin_id) 
                            VALUES (?, ?, ?, ?, ?, ?)";
        $stmt_insert_bill = $conn->prepare($sql_insert_bill);
        $stmt_insert_bill->bind_param("iissdi", $meter_id, $new_reading_id, $billing_month, $due_date, $final_total_amount, $admin_user_id);
    } else {
        $sql_insert_bill = "INSERT INTO water_bills (meter_id, reading_id, billing_month, due_date, total_amount, admin_id) 
                            VALUES (?, ?, ?, ?, ?, ?)";
        $stmt_insert_bill = $conn->prepare($sql_insert_bill);
        $stmt_insert_bill->bind_param("iissdi", $meter_id, $new_reading_id, $billing_month, $due_date, $final_total_amount, $admin_user_id);
    }
    
    if (isset($stmt_insert_bill)) {
        $stmt_insert_bill->execute();
        $stmt_insert_bill->close();
    }

    $conn->commit();
    $success = true;

} catch (mysqli_sql_exception $e) {
    $conn->rollback();
    if ($conn->errno == 1062) {
        http_response_code(409); 
        echo json_encode(["success" => false, "message" => "A reading for this meter on this date already exists."]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Database Transaction Error: " . $e->getMessage()]);
    }
    $conn->close();
    exit();
}


if ($success) {
    echo json_encode([
        "success" => true, 
        "message" => "Reading submitted, Units Used calculated, and Bill Generated successfully!", 
        "units_used" => round($units_used, 2),
        "total_amount" => $final_total_amount,
        "reading_id" => $new_reading_id
    ]);
}

$conn->close();
?>