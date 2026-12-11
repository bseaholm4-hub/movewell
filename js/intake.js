// js/intake.js
// Uses fetch() to submit to Formspree so we can control the redirect ourselves.

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('intake-form');
  if (!form) return;

  const prefSelect = form.querySelector('[name="contact_pref"]');
  const nameInput = form.querySelector('[name="name"]');
  const submitBtn = form.querySelector('[type="submit"]');
  const confirm = document.getElementById('intake-confirm');

  form.addEventListener('submit', function (e) {
    e.preventDefault(); // stop normal browser submission

    const pref = prefSelect ? prefSelect.value : 'text';
    const name = nameInput ? nameInput.value.trim() : '';

    // Build form data, injecting dynamic subject
    const data = new FormData(form);
    data.set('_subject', `New MoveWell inquiry (prefers ${pref}) — ${name}`);
    // Remove _next so Formspree doesn't try to redirect on its own
    data.delete('_next');

    // Disable button to prevent double-submit
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }

    fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    })
      .then(function (response) {
        if (response.ok) {
          // Record the inquiry in GA4 (aggregate only, no message content)
          if (typeof window.gtag === 'function') {
            window.gtag('event', 'generate_lead', { form_type: 'contact', contact_pref: pref });
          }
          // Show the thank-you screen in place of the form
          if (confirm) {
            form.hidden = true;
            confirm.hidden = false;
            confirm.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } else {
          return response.json().then(function (err) {
            throw new Error(err.error || 'Submission failed');
          });
        }
      })
      .catch(function (err) {
        console.error('Form submission error:', err);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send';
        }
        alert('Something went wrong. Please try again or email us directly at info@movewellsportsmed.com');
      });
  });
});
