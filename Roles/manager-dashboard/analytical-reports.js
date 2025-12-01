document.addEventListener("DOMContentLoaded", function () {
    const trendsContainer = document.querySelector(".revenue-trends");
    const trendsButton = trendsContainer?.querySelector(".view-button");
    const trendsDisplayArea = trendsContainer?.querySelector(".report-display-area");

    if (trendsButton && trendsDisplayArea) {
        trendsButton.addEventListener("click", function () {
            trendsDisplayArea.innerHTML = "<p>Loading consumption trends...</p>";
            fetch("http://localhost/UMS/backend/manager/get_trends_report.php")
                .then(response => response.json())
                .then(data => {
                    if (!Array.isArray(data) || data.length === 0) {
                        trendsDisplayArea.innerHTML = "<p>No sufficient billing data to generate trends.</p>";
                        return;
                    }

                    let html = "<table class='customer-table'>";
                    html += "<thead><tr><th>Month</th><th>Utility</th><th>Total Revenue (Rs.)</th><th>Total Units Consumed</th></tr></thead><tbody>";

                    data.forEach(item => {
                        html += `
                            <tr>
                                <td>${item.month_year}</td>
                                <td>${item.utility_type}</td>
                                <td>${item.monthly_revenue}</td>
                                <td>${item.monthly_units_used}</td>
                            </tr>`;
                    });

                    html += "</tbody></table>";
                    trendsDisplayArea.innerHTML = html;
                })
                .catch(error => {
                    trendsDisplayArea.innerHTML = `<p style="color: red;">Error loading trends: ${error.message}</p>`;
                });
        });
    }

    const topConsumersContainer = document.querySelector(".top-consumers");
    const topConsumersButton = topConsumersContainer?.querySelector(".view-button");
    const topConsumersDisplayArea = topConsumersContainer?.querySelector(".report-display-area");

    if (topConsumersButton && topConsumersDisplayArea) {
        topConsumersButton.addEventListener("click", function () {
            topConsumersDisplayArea.innerHTML = "<p>Loading top consumers report...</p>";
            fetch("http://localhost/UMS/backend/manager/get_top_consumers.php")
                .then(response => response.json())
                .then(data => {
                    if (!Array.isArray(data) || data.length === 0) {
                        topConsumersDisplayArea.innerHTML = "<p>No units consumed data to identify top consumers.</p>";
                        return;
                    }

                    let html = "<table class='customer-table'>";
                    html += "<thead><tr><th>Rank</th><th>Customer Name</th><th>Meter No.</th><th>Utility Type</th><th>Total Units Consumed</th></tr></thead><tbody>";

                    data.forEach((consumer, index) => {
                        html += `
                            <tr>
                                <td>${index + 1}</td>
                                <td>${consumer.customer_name}</td>
                                <td>${consumer.meter_number}</td>
                                <td>${consumer.utility_type}</td>
                                <td>${consumer.total_units_consumed}</td>
                            </tr>`;
                    });

                    html += "</tbody></table>";
                    topConsumersDisplayArea.innerHTML = html;
                })
                .catch(error => {
                    topConsumersDisplayArea.innerHTML = `<p style="color: red;">Error loading top consumers: ${error.message}</p>`;
                });
        });
    }
});