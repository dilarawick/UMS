// complaint.js
// Validate complaint-id and customer-id, use alert() for validation and exceptional handling

(function(){
  const form = document.getElementById('complaint-form');
  if(!form) return;

  const get = id => form.querySelector('#' + id);

  function validate(){
    const errors = [];
    const complaintId = (get('complaint-id')?.value || '').trim();
    const customerId = (get('customer-id')?.value || '').trim();

    if(!complaintId) errors.push('Complaint ID is required.');
    else if(!/^\w[\w-]*$/.test(complaintId)) errors.push('Complaint ID contains invalid characters.');

    if(!customerId) errors.push('Customer ID is required.');
    else if(!/^\d{1,}$/.test(customerId)) errors.push('Customer ID should be numeric.');

    return { ok: errors.length === 0, errors };
  }

  async function submitPayload(payload){
    const endpoint = '/api/complaints';
    try{
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if(!resp.ok){
        let text = '';
        try{ const j = await resp.json(); text = j && j.message ? j.message : JSON.stringify(j); }catch(e){ text = await resp.text().catch(()=>resp.statusText); }
        throw new Error('Server responded with error: ' + (text || resp.status));
      }
      return await resp.json();
    }catch(err){
      // propagate to caller
      throw err;
    }
  }

  form.addEventListener('submit', async function(e){
    e.preventDefault();

    const v = validate();
    if(!v.ok){
      alert('Please fix the following errors:\n\n' + v.errors.join('\n'));
      // focus first invalid
      if(v.errors[0].toLowerCase().includes('complaint')) get('complaint-id')?.focus();
      else get('customer-id')?.focus();
      return;
    }

    const payload = {
      complaintId: get('complaint-id').value.trim(),
      customerId: get('customer-id').value.trim(),
      status: get('status')?.value.trim() || '',
      subject: get('subject')?.value.trim() || '',
      message: get('message')?.value.trim() || ''
    };

    // Confirm before sending
    if(!confirm('Submit complaint?\n\n' + JSON.stringify(payload, null, 2))) return;

    try{
      await submitPayload(payload);
      alert('Complaint submitted successfully.');
      form.reset();
    }catch(err){
      console.error('Complaint submit error', err);
      alert('Failed to submit complaint: ' + (err && err.message ? err.message : 'Unknown error'));
    }
  });
})();
