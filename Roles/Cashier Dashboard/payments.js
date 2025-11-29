// payments.js
// Alerts if Bill ID hasn't been entered when clicking PROCEED

document.addEventListener('DOMContentLoaded', function () {
  const proceedBtn = document.getElementById('proceed-btn');
  const billInput = document.getElementById('select-bill');

  if (!proceedBtn || !billInput) return;

  proceedBtn.addEventListener('click', function () {
    const bill = (billInput.value || '').trim();
    if (!bill) {
      alert('Please enter the Bill ID');
      billInput.focus();
      return;
    }

    // Placeholder: proceed with lookup/payment flow
    alert('Proceeding with Bill ID: ' + bill);
  });

  // Optional: support pressing Enter inside the bill input to trigger the same check
  billInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      proceedBtn.click();
    }
  });
});
