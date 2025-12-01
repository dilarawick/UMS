<?php
header("Content-Type: application/json");
require_once "../db_connect.php";

$sql = "
SELECT 
    DATE_FORMAT(eb.billing_month, '%Y-%m') AS month_year,
    'Electricity' AS utility_type,
    SUM(eb.total_amount) AS monthly_revenue,
    SUM(r.units_used) AS monthly_units_used
FROM electricity_bills eb
JOIN readings r ON eb.reading_id = r.reading_id
GROUP BY month_year, utility_type

UNION ALL

SELECT 
    DATE_FORMAT(wb.billing_month, '%Y-%m') AS month_year,
    'Water' AS utility_type,
    SUM(wb.total_amount) AS monthly_revenue,
    SUM(r.units_used) AS monthly_units_used
FROM water_bills wb
JOIN readings r ON wb.reading_id = r.reading_id
GROUP BY month_year, utility_type

ORDER BY month_year DESC, utility_type;
";

$result = $conn->query($sql);

$reports = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['monthly_revenue'] = number_format($row['monthly_revenue'], 2);
        $row['monthly_units_used'] = number_format($row['monthly_units_used'], 2);
        $reports[] = $row;
    }
}

echo json_encode($reports);
exit;
