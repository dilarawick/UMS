// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    // Load customers on page load
    loadAllCustomers();
});

// Check if user is authenticated
function checkAuth() {
    const userId = sessionStorage.getItem('userId');
    const userRole = sessionStorage.getItem('userRole');
    
    if (!userId || userRole !== 'admin') {
        window.location.href = '../../login.html';
        return;
    }
}

// Show alert message
function showAlert(message, type) {
    const alertDiv = document.getElementById('alertMessage');
    alertDiv.textContent = message;
    alertDiv.className = `alert ${type}`;
    alertDiv.style.display = 'block';
    
    setTimeout(() => {
        alertDiv.style.display = 'none';
    }, 5000);
}

// Hide all forms and show welcome box
function hideAllForms() {
    document.getElementById('addFormContainer').style.display = 'none';
    document.getElementById('updateFormContainer').style.display = 'none';
    document.getElementById('deleteFormContainer').style.display = 'none';
    document.getElementById('viewContainer').style.display = 'none';
    document.getElementById('welcomeBox').style.display = 'flex';
    document.getElementById('alertMessage').style.display = 'none';
}

// Show Add Form
function showAddForm() {
    hideAllForms();
    document.getElementById('addFormContainer').style.display = 'flex';
    document.getElementById('welcomeBox').style.display = 'none';
    // Reset form
    document.querySelector('#addFormContainer form').reset();
}

// Show Update Form
function showUpdateForm() {
    hideAllForms();
    document.getElementById('updateFormContainer').style.display = 'flex';
    document.getElementById('welcomeBox').style.display = 'none';
    // Reset form
    document.querySelector('#updateFormContainer form').reset();
}

// Show Delete Form
function showDeleteForm() {
    hideAllForms();
    document.getElementById('deleteFormContainer').style.display = 'flex';
    document.getElementById('welcomeBox').style.display = 'none';
    // Reset form
    document.querySelector('#deleteFormContainer form').reset();
    document.getElementById('deleteCustomerInfo').style.display = 'none';
}

// Show View Customers
function showViewCustomers() {
    hideAllForms();
    document.getElementById('viewContainer').style.display = 'flex';
    document.getElementById('welcomeBox').style.display = 'none';
    loadAllCustomers();
}

// Add Customer
function addCustomer(event) {
    event.preventDefault();
    
    const formData = new FormData();
    formData.append('name', document.getElementById('addName').value);
    formData.append('address', document.getElementById('addAddress').value);
    formData.append('phone', document.getElementById('addPhone').value);
    formData.append('email', document.getElementById('addEmail').value);
    formData.append('meter_number', document.getElementById('addMeterNumber').value);
    formData.append('connection_type', document.getElementById('addConnectionType').value);
    
    fetch('../../backend/customers/add_customer.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert('Customer added successfully!', 'success');
            document.querySelector('#addFormContainer form').reset();
            setTimeout(() => {
                showViewCustomers();
            }, 1500);
        } else {
            showAlert(data.message || 'Failed to add customer', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('An error occurred. Please try again.', 'error');
    });
}

// Load customer data for update
function loadCustomerData(customerId) {
    if (!customerId) return;
    
    fetch(`../../backend/customers/get_customer.php?id=${customerId}`)
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('updateName').value = data.customer.name;
            document.getElementById('updateAddress').value = data.customer.address;
            document.getElementById('updatePhone').value = data.customer.phone;
            document.getElementById('updateEmail').value = data.customer.email;
            document.getElementById('updateMeterNumber').value = data.customer.meter_number;
            document.getElementById('updateConnectionType').value = data.customer.connection_type;
        } else {
            showAlert(data.message || 'Customer not found', 'error');
            // Clear form
            document.getElementById('updateName').value = '';
            document.getElementById('updateAddress').value = '';
            document.getElementById('updatePhone').value = '';
            document.getElementById('updateEmail').value = '';
            document.getElementById('updateMeterNumber').value = '';
            document.getElementById('updateConnectionType').value = '';
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('Error loading customer data', 'error');
    });
}

// Update Customer
function updateCustomer(event) {
    event.preventDefault();
    
    const formData = new FormData();
    formData.append('id', document.getElementById('updateId').value);
    formData.append('name', document.getElementById('updateName').value);
    formData.append('address', document.getElementById('updateAddress').value);
    formData.append('phone', document.getElementById('updatePhone').value);
    formData.append('email', document.getElementById('updateEmail').value);
    formData.append('meter_number', document.getElementById('updateMeterNumber').value);
    formData.append('connection_type', document.getElementById('updateConnectionType').value);
    
    fetch('../../backend/customers/update_customer.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert('Customer updated successfully!', 'success');
            setTimeout(() => {
                showViewCustomers();
            }, 1500);
        } else {
            showAlert(data.message || 'Failed to update customer', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('An error occurred. Please try again.', 'error');
    });
}

// Load customer data for delete confirmation
function loadCustomerDataForDelete(customerId) {
    if (!customerId) {
        document.getElementById('deleteCustomerInfo').style.display = 'none';
        return;
    }
    
    fetch(`../../backend/customers/get_customer.php?id=${customerId}`)
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('deleteNameDisplay').value = data.customer.name;
            document.getElementById('deleteEmailDisplay').value = data.customer.email;
            document.getElementById('deleteCustomerInfo').style.display = 'block';
        } else {
            showAlert(data.message || 'Customer not found', 'error');
            document.getElementById('deleteCustomerInfo').style.display = 'none';
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('Error loading customer data', 'error');
        document.getElementById('deleteCustomerInfo').style.display = 'none';
    });
}

// Delete Customer
function deleteCustomer(event) {
    event.preventDefault();
    
    const customerId = document.getElementById('deleteId').value;
    
    const formData = new FormData();
    formData.append('id', customerId);
    
    fetch('../../backend/customers/delete_customer.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert('Customer deleted successfully!', 'success');
            document.querySelector('#deleteFormContainer form').reset();
            document.getElementById('deleteCustomerInfo').style.display = 'none';
            setTimeout(() => {
                showViewCustomers();
            }, 1500);
        } else {
            showAlert(data.message || 'Failed to delete customer', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('An error occurred. Please try again.', 'error');
    });
}

// Load all customers
function loadAllCustomers() {
    fetch('../../backend/customers/get_all_customers.php')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            displayCustomers(data.customers);
        } else {
            showAlert(data.message || 'Failed to load customers', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('Error loading customers', 'error');
    });
}

// Display customers in table
function displayCustomers(customers) {
    const tbody = document.getElementById('customersTableBody');
    tbody.innerHTML = '';
    
    if (customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 30px; color: #999;">No customers found</td></tr>';
        return;
    }
    
    customers.forEach(customer => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${customer.id}</td>
            <td>${customer.name}</td>
            <td>${customer.address}</td>
            <td>${customer.phone}</td>
            <td>${customer.email}</td>
            <td>${customer.meter_number}</td>
            <td>${customer.connection_type}</td>
            <td>
                <button class="action-btn edit" onclick="editCustomerFromTable(${customer.id})">Edit</button>
                <button class="action-btn delete" onclick="deleteCustomerFromTable(${customer.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Edit customer from table
function editCustomerFromTable(customerId) {
    document.getElementById('updateId').value = customerId;
    showUpdateForm();
    loadCustomerData(customerId);
}

// Delete customer from table
function deleteCustomerFromTable(customerId) {
    document.getElementById('deleteId').value = customerId;
    showDeleteForm();
    loadCustomerDataForDelete(customerId);
}

// Search customers
function searchCustomers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const rows = document.querySelectorAll('#customersTableBody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}
