// new-service.js
// Client-side validation and exceptional handling for new service registration
// Displays validation issues and exceptional errors using alert() as requested.

(function(){
  const form = document.getElementById('service-form');
  if(!form) return;

  const get = id => form.querySelector('#' + id);

  function validate(){
    const errors = [];
    const utility = (get('utility-type')?.value || '').trim();
    const customer = (get('customer-id')?.value || '').trim();
    const meter = (get('meter-number')?.value || '').trim();
    const date = (get('installation-date')?.value || '').trim();

    if(!utility) errors.push('Utility Type is required.');
    if(!customer) errors.push('Customer ID is required.');
    else if(!/^\d{3,}$/.test(customer)) errors.push('Customer ID should be numeric (at least 3 digits).');
    if(!meter) errors.push('Meter number is required.');
    if(!date) errors.push('Installation date is required.');
    else {
      const parsed = Date.parse(date);
      if(isNaN(parsed)) errors.push('Installation date is invalid. Use YYYY-MM-DD or a recognizable date format.');
    }

    return {ok: errors.length === 0, errors};
  }

  async function submitData(payload){
    // Replace endpoint with real API when available
    const endpoint = '/api/new-service';
    try{
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload)
      });
      if(!resp.ok){
        // try parse server message
        let text = '';
        try{ const j = await resp.json(); text = j && j.message ? j.message : JSON.stringify(j); }catch(e){ text = await resp.text().catch(()=>resp.statusText); }
        throw new Error('Server error: ' + (text || resp.status));
      }
      return await resp.json();
    }catch(err){
      // Surface the low-level network/server error to caller
      throw err;
    }
  }

  form.addEventListener('submit', async function(e){
    e.preventDefault();

    const v = validate();
    if(!v.ok){
      // show validation issues in one alert and focus first invalid field
      alert('Please fix the following errors:\n\n' + v.errors.join('\n'));
      // focus first failing field heuristically
      const first = v.errors[0] || '';
      if(first.toLowerCase().includes('utility')) get('utility-type')?.focus();
      else if(first.toLowerCase().includes('customer')) get('customer-id')?.focus();
      else if(first.toLowerCase().includes('meter')) get('meter-number')?.focus();
      else if(first.toLowerCase().includes('date')) get('installation-date')?.focus();
      return;
    }

    const payload = {
      utilityType: get('utility-type').value.trim(),
      customerId: get('customer-id').value.trim(),
      meterNumber: get('meter-number').value.trim(),
      installationDate: get('installation-date').value.trim()
    };

    // Show pending via alert, then attempt to submit. (Alerts pause JS until dismissed.)
    // We'll show a single confirmation alert before sending to avoid silent submits.
    const proceed = confirm('Submit registration?\n\n' + JSON.stringify(payload, null, 2));
    if(!proceed) return;

    try{
      await submitData(payload);
      alert('Registration successful.');
      form.reset();
    }catch(err){
      console.error('Submit error', err);
      // Exceptional handling: show alert with message
      const msg = err && err.message ? err.message : 'Unknown error occurred. Please try again later.';
      alert('Failed to register service: ' + msg);
    }
  });
})();
