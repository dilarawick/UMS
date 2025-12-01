<?php
$host = "localhost";
$user = "root";      
$pass = "";          
$dbname = "utility_management_system";

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    die(json_encode(["error" => "Connection failed: " . $conn->connect_error]));
}
?>
