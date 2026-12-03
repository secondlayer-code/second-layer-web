/*
  SECOND LAYER — settings used by the site script.
  Page text and prices live in the .html files themselves (see README).
*/
window.SL = {
  contact: {
    email: "support.secondlayer@gmail.com",
    // Leave blank until the WhatsApp Business number is ready.
    // Format: country code + number, digits only, e.g. "919876543210".
    // When set, "Ask about..." buttons open WhatsApp instead of the audit form.
    whatsapp: "",
    // Form submissions are POSTed here. On Vercel this is the function in /api/lead.js.
    leadEndpoint: "/api/lead"
  },

  // Analytics. Loaded only after a visitor clicks "Accept" on the cookie bar. Blank = switched off.
  analytics: {
    ga4: "G-WZBCX4V5T2"
  },

  // Choices in the "Type of business" list on the audit form.
  businessTypes: ["Cafe / Restaurant", "Salon", "Gym", "Clinic", "Car studio", "Hotel", "Other"],

  // Line shown under the India / International price switch.
  regions: {
    in: { sub: "Prices in ₹" },
    intl: { sub: "UK, US, Canada and UAE. Prices in US $" }
  }
};
