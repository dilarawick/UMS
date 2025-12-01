<?php
header("Content-Type: application/json");
require_once "../db_connect.php"; 

$sql = "
SELECT 
    c.name AS customer_name,
    c.meter_number,
    c.address,
    m.utility_type,
    SUM(r.units_used) AS total_units_consumed
FROM 
    readings r
JOIN 
    meters m ON r.meter_id = m.meter_id
JOIN 
    customers c ON m.customer_id = c.id
GROUP BY 
    c.id, m.utility_type
ORDER BY 
    total_units_consumed DESC
LIMIT 5;
";

$result = $conn->query($sql);
$consumers = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['total_units_consumed'] = number_format($row['total_units_consumed'], 2);
        $consumers[] = $row;
    }
}

$conn->close();
echo json_encode($consumers);
?>