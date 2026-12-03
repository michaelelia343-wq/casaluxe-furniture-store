// Store details used by the website.
export const STORE_NAME = "CasaLuxe";
export const PHONE_NUMBER = "+255767878160";

// WhatsApp number must include country code, with no + sign or spaces.
export const WHATSAPP_NUMBER = PHONE_NUMBER.replace(/\D/g, "");

// Product categories used throughout CasaLuxe.
export const CATEGORIES = {
  "tables": "Tables",
  "shelves-wardrobes": "Shelves & Wardrobes",
  "kitchen-cabinets": "Kitchen Cabinets",
  "beds-sofas": "Beds & Sofa Sets",
  "showcases-drawers": "Showcases & Drawer Units"
};