<?php
header("Content-Type: application/json");

require_once "../db_connect.php";

$sql = "SELECT id, name, address, phone, email, meter_number, connection_type, created_by FROM customers";
$result = $conn->query($sql);

$customers = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $customers[] = $row;
    }
}

echo json_encode($customers);
?>
