document.addEventListener("DOMContentLoaded", function () {
    const viewButton = document.querySelector(".view-button");
    const infoBox = document.querySelector(".report-display-area");

    if (!viewButton || !infoBox) {
        console.error("Required HTML elements (.view-button or .report-display-area) not found.");
        return;
    }

    viewButton.addEventListener("click", function () {
        infoBox.innerHTML = "<p>Loading billing reports...</p>";

        fetch("http://localhost/UMS/backend/manager/get_billing_reports.php")
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log("Billing Reports Data:", data);

                if (!Array.isArray(data) || data.length === 0) {
                    infoBox.innerHTML = "<p>No billing reports found.</p>";
                    return;
                }

                let html = "<table class='customer-table'>";
                html += "<thead><tr><th>Bill ID</th><th>Type</th><th>Meter No.</th><th>Customer</th><th>Units Used</th><th>Billing Month</th><th>Total Amount</th><th>Due Date</th><th>Status</th></tr></thead><tbody>";

                data.forEach(bill => {
                    const statusClass = bill.status.toLowerCase().replace('-', '_'); 
                    
                    html += `
                        <tr>
                            <td>${bill.bill_id}</td>
                            <td>${bill.utility_type}</td>
                            <td>${bill.meter_number}</td>
                            <td>${bill.customer_name}</td>
                            <td>${bill.units_used}</td>
                            <td>${bill.billing_month}</td>
                            <td>Rs. ${bill.total_amount}</td>
                            <td>${bill.due_date}</td>
                            <td class="status-${statusClass}">${bill.status.toUpperCase()}</td>
                        </tr>`;
                });

                html += "</tbody></table>";
                infoBox.innerHTML = html;
            })
            .catch(error => {
                console.error("Error:", error);
                infoBox.innerHTML = `<p style="color: red;">Error loading billing reports: ${error.message}</p>`;
            });
    });
});