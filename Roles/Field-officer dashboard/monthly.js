document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('monthly-form');
    if (!form) return;

    const meterInput = form.querySelector('#meter-id');
    const calculateBtn = form.querySelector('button[type="button"].main-btn1');
    const readingInput = form.querySelector('#current-reading');
    const readingDateInput = form.querySelector('#reading-date');
    const utilityTypeSelect = form.querySelector('#utility-type');

    function checkRequiredFields() {
        const meterId = (meterInput?.value || '').trim();
        const currentReading = (readingInput?.value || '').trim();
        const readingDate = (readingDateInput?.value || '').trim();

        if (!meterId || !currentReading || !readingDate) {
            alert('Please enter the Meter ID, Current Reading, and Reading Date.');
            if (!meterId) meterInput?.focus();
            return false;
        }
        return true;
    }

    if (calculateBtn) {
        calculateBtn.addEventListener('click', function (e) {
            if (checkRequiredFields()) {
                alert('Fields provided. Calculation will be performed by the system upon SUBMIT.');
            }
        });
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault(); 

        if (!checkRequiredFields()) {
            return;
        }
        
        const formData = new URLSearchParams();
        formData.append('utility-type', utilityTypeSelect.value);
        formData.append('meter-id', meterInput.value.trim());
        formData.append('current-reading', readingInput.value.trim());
        formData.append('reading-date', readingDateInput.value);

        fetch("http://localhost/UMS/backend/Field-officer/submit_reading.php", {
            method: 'POST',
            body: formData 
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(error => { throw new Error(error.message || `Server error: ${response.status}`); });
            }
            return response.json();
        })
        .then(data => {
            console.log("Submission Response:", data);
            
            let message = data.message;
            if (data.units_used !== undefined && data.units_used !== null) {
                message += ` Units Used: ${data.units_used}`;
            }

            alert(message);
            
            if (data.success) {
                form.reset();
            }
        })
        .catch(error => {
            console.error("Error submitting reading:", error);
            alert("An error occurred during submission: " + error.message);
        });
    });
});