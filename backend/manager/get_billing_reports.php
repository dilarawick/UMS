<?php
header("Content-Type: application/json");
require_once "../db_connect.php"; 

$sql = "
(
    -- Select Electricity Bills
    SELECT 
        'Electricity' AS utility_type,
        eb.ebill_id AS bill_id,
        eb.total_amount,
        eb.billing_month,
        eb.due_date,
        eb.status,
        c.name AS customer_name,
        c.meter_number,
        r.units_used
    FROM 
        electricity_bills eb
    JOIN 
        meters m ON eb.meter_id = m.meter_id
    JOIN 
        customers c ON m.customer_id = c.id
    JOIN
        readings r ON eb.reading_id = r.reading_id
)
UNION ALL
(
    -- Select Water Bills
    SELECT 
        'Water' AS utility_type,
        wb.wbill_id AS bill_id,
        wb.total_amount,
        wb.billing_month,
        wb.due_date,
        wb.status,
        c.name AS customer_name,
        c.meter_number,
        r.units_used
    FROM 
        water_bills wb
    JOIN 
        meters m ON wb.meter_id = m.meter_id
    JOIN 
        customers c ON m.customer_id = c.id
    JOIN
        readings r ON wb.reading_id = r.reading_id
)
ORDER BY 
    billing_month DESC, utility_type, bill_id;
";

$result = $conn->query($sql);
$billing_reports = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['billing_month'] = date("Y-m", strtotime($row['billing_month']));
        $row['due_date'] = date("Y-m-d", strtotime($row['due_date']));
        $row['total_amount'] = number_format($row['total_amount'], 2);
        $billing_reports[] = $row;
    }
}

$conn->close();
echo json_encode($billing_reports);
?>