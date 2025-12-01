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
    c.name AS customer_name, 
    c.address,
    r.curr_reading AS last_reading,
    r.reading_date AS last_reading_date
FROM 
    meters m
JOIN 
    customers c ON m.customer_id = c.id
LEFT JOIN 
    readings r ON m.meter_id = r.meter_id 
LEFT JOIN (
    -- Subquery to find the maximum reading date for each meter
    SELECT 
        meter_id, 
        MAX(reading_date) AS max_date
    FROM 
        readings
    GROUP BY 
        meter_id
) AS latest ON r.meter_id = latest.meter_id AND r.reading_date = latest.max_date
WHERE 
    m.status = 'active'
GROUP BY 
    m.meter_id
ORDER BY
    m.meter_number;
";

$result = $conn->query($sql);

$meters_data = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['last_reading_date'] = $row['last_reading_date'] ? date("Y-m-d", strtotime($row['last_reading_date'])) : 'N/A';
        $row['last_reading'] = $row['last_reading'] ?? 'No Reading';
        $meters_data[] = $row;
    }
}

$conn->close();

echo json_encode($meters_data);
?>