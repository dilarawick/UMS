document.addEventListener("DOMContentLoaded", function () {
    const viewButton = document.querySelector(".view-button");
    const infoBox = document.querySelector(".report-display-area");

    if (!viewButton || !infoBox) {
        console.error("Required HTML elements not found.");
        return;
    }
    
    viewButton.addEventListener("click", function () {
        infoBox.innerHTML = "<p>Loading meter inventory...</p>";
        fetch("http://localhost/UMS/backend/manager/get_total_meters.php")
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log("Total Meters Data:", data);

                if (!Array.isArray(data) || data.length === 0) {
                    infoBox.innerHTML = "<p>No meters registered in the system.</p>";
                    return;
                }
                let html = "<table class='customer-table'>";
                html += "<thead><tr><th>Meter No.</th><th>Type</th><th>Status</th><th>Customer Name</th><th>Customer Address</th><th>Install Date</th></tr></thead><tbody>";

                data.forEach(meter => {
                    html += `
                        <tr>
                            <td>${meter.meter_number}</td>
                            <td>${meter.utility_type}</td>
                            <td>${meter.status.toUpperCase()}</td>
                            <td>${meter.customer_name}</td>
                            <td>${meter.address}</td>
                            <td>${meter.install_date}</td>
                        </tr>`;
                });

                html += "</tbody></table>";
                infoBox.innerHTML = html;
            })
            .catch(error => {
                console.error("Error:", error);
                infoBox.innerHTML = `<p style="color: red;">Error loading meter data: ${error.message}</p>`;
            });
    });
});