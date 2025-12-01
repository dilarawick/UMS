document.addEventListener("DOMContentLoaded", function () {
    const viewButton = document.querySelector(".main-btn");
    const infoBox = document.querySelector(".info-box"); 

    viewButton.addEventListener("click", function () {
        infoBox.innerHTML = "<p>Loading meter data...</p>"; 

        fetch("http://localhost/UMS/backend/Field-officer/get_tracked_meters.php")
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log("Tracked Meters:", data);

                if (!Array.isArray(data) || data.length === 0) {
                    infoBox.innerHTML = "<p>No active meters found for tracking.</p>";
                    return;
                }

                let html = "<table class='customer-table'>";
                html += "<thead><tr><th>Meter ID</th><th>Customer Name</th><th>Utility Type</th><th>Install Date</th><th>Status</th><th>Last Reading</th><th>Last Reading Date</th></tr></thead>";
                html += "<tbody>";

                data.forEach(meter => {
                    html += `
                        <tr>
                            <td>${meter.meter_number}</td>
                            <td>${meter.customer_name}</td>
                            <td>${meter.utility_type}</td>
                            <td>${meter.install_date}</td>
                            <td><span class="status-${meter.status}">${meter.status.toUpperCase()}</span></td>
                            <td>${meter.last_reading}</td>
                            <td>${meter.last_reading_date}</td>
                        </tr>`;
                });

                html += "</tbody></table>";
                infoBox.innerHTML = html;
            })
            .catch(error => {
                console.error("Error:", error);
                infoBox.innerHTML = `<p style="color: red;">Error loading meter tracking data: ${error.message}</p>`;
            });
    });
});