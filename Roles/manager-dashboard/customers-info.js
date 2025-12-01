document.addEventListener("DOMContentLoaded", function () {
    const viewButton = document.querySelector(".view-button");
    const infoBox = document.querySelector(".report-display-area");

    viewButton.addEventListener("click", function () {
        fetch("http://localhost/UMS/backend/manager/get_customers.php")
            .then(response => response.json())
            .then(data => {
                console.log("Customers:", data);

                if (!Array.isArray(data) || data.length === 0) {
                    infoBox.innerHTML = "<p>No customer data found.</p>";
                    return;
                }

                let html = "<table class='customer-table'>";
                html += "<tr><th>ID</th><th>Name</th><th>Address</th><th>Phone</th><th>Email</th><th>Meter Number</th><th>Connection Type</th><th>Created By</th></tr>";

                data.forEach(customer => {
                    html += `
                        <tr>
                            <td>${customer.id}</td>
                            <td>${customer.name}</td>
                            <td>${customer.address}</td>
                            <td>${customer.phone}</td>
                            <td>${customer.email}</td>
                            <td>${customer.meter_number}</td>
                            <td>${customer.connection_type}</td>
                            <td>${customer.created_by}</td>
                        </tr>`;
                });

                html += "</table>";
                infoBox.innerHTML = html;
            })
            .catch(error => {
                console.error("Error:", error);
                infoBox.innerHTML = "<p>Error loading customer data.</p>";
            });
    });
});
