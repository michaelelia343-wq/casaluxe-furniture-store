import { PHONE_NUMBER, WHATSAPP_NUMBER } from "./site-config.js";

// Default message for general WhatsApp enquiries.
const defaultMessage = encodeURIComponent(
  "Hello CasaLuxe! I would like to make an enquiry about your furniture."
);

// Update WhatsApp links throughout the website.
document.querySelectorAll('a[href^="https://wa.me/"]').forEach((link) => {
  link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${defaultMessage}`;
});

// Update telephone links throughout the website.
document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
  link.href = `tel:${PHONE_NUMBER}`;
});