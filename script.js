// Use your actual IDs and key from EmailJS dashboard:
const SERVICE_ID = 'service_jku9pfa';           // Your connected service ID
const OWNER_TEMPLATE_ID = 'template_50ut86f';   // Owner notification template ID
const CLIENT_TEMPLATE_ID = 'template_ebt74x2';  // Client confirmation email template ID
const PUBLIC_KEY = 'n64yPPGwbxOjRSqxe';         // Your EmailJS public API key

// Google Sheets Web App URL - replace this with your own deploy URL
const SHEETS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwr3CtbkGeni5Fr5GLkeaH5ErhtfofPDBPcIgjBPa1_6CRrlv2bjWkM5lFuqYStWkb1/exec';

// Initialize EmailJS with your public key (v4 SDK)
emailjs.init(PUBLIC_KEY);

document.getElementById('booking-form').addEventListener('submit', function(event) {
  event.preventDefault();

  const form = this;
  const statusMsg = document.getElementById('status-message');
  statusMsg.textContent = "Sending...";

  // Collect form data for Google Sheets submission
  const formData = new FormData(form);

  // Send form data to Google Sheets via Apps Script
  fetch(SHEETS_ENDPOINT, {
    method: 'POST',
    body: formData,
    mode: 'no-cors'   // Important to avoid CORS errors on client-side post
  }).catch(err => {
    console.warn('Google Sheets logging failed (non-blocking):', err);
  });

  // Send email to owner first with full booking details
  emailjs.sendForm(SERVICE_ID, OWNER_TEMPLATE_ID, form)
    .then(() => {
      // After owner notification success, send confirmation email to client
      return emailjs.sendForm(SERVICE_ID, CLIENT_TEMPLATE_ID, form);
    })
    .then(() => {
      statusMsg.textContent = "Booking successful! Confirmation sent to your email.";
      form.reset();
    })
    .catch((error) => {
      statusMsg.textContent = "Failed to book. Please try again.";
      console.error('EmailJS error:', error);
    });
});
