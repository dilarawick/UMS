// monthly.js
// Validate that Meter ID is entered. Alert the user if it's empty when attempting to CALCULATE or SUBMIT.

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('monthly-form');
  if (!form) return;

  const meterInput = form.querySelector('#meter-id');
  const calculateBtn = form.querySelector('button[type="button"].main-btn1');

  function checkMeterId() {
    const val = (meterInput?.value || '').trim();
    if (!val) {
      alert('Please enter the Meter ID before continuing.');
      meterInput?.focus();
      return false;
    }
    return true;
  }

  // Intercept calculate action
  if (calculateBtn) {
    calculateBtn.addEventListener('click', function (e) {
      if (!checkMeterId()) {
        // Prevent calculation when meter id is missing
        return;
      }
      // Placeholder: perform calculation if needed
      alert('Meter ID provided. Proceeding with calculation (placeholder).');
    });
  }

  // Intercept form submit
  form.addEventListener('submit', function (e) {
    if (!checkMeterId()) {
      e.preventDefault();
      return;
    }
    // If meter id present, allow submit to proceed (or you can handle submit via JS here)
    // Optional: show a confirmation
    // if(!confirm('Submit reading for meter ID ' + meterInput.value.trim() + '?')) e.preventDefault();
  });
});
