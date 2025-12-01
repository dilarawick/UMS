<?php
header("Content-Type: application/json");

require_once "../db_connect.php";

$sql = "
SELECT 
    m.meter_id, 
    m.meter_number, 
    m.utility_type, 
    m.install_date, 
    m.status, 
    c.id AS customer_id, 
    c.name AS customer_name, 
    c.address,
    c.phone
FROM 
    meters m
JOIN 
    customers c ON m.customer_id = c.id
ORDER BY 
    m.meter_number ASC;
";

$result = $conn->query($sql);

$meters_data = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['install_date'] = date("Y-m-d", strtotime($row['install_date']));
        $meters_data[] = $row;
    }
}

$conn->close();

echo json_encode($meters_data);
?>