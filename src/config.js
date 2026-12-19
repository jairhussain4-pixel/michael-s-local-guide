/**
 * Centralized configuration for the Time To Thrive funnel.
 * Edit your checkout URLs, optional pixels, optional VTurb embed,
 * brand details, and legal links here.
 */
export const CONFIG = {
  // Brand & support
  brandName: "Time To Thrive",
  companyDetails: "YOUR COMPANY NAME LLC · Your Address, City, State ZIP",
  supportEmail: "support@yourdomain.com",

  // Checkout links for the 4 "Seeds of Faith" plans.
  // All URL query params / UTMs are automatically appended to these links.
  plan27Url: "https://YOUR-CHECKOUT-URL/seed-27",
  plan47Url: "https://YOUR-CHECKOUT-URL/seed-47",
  plan77Url: "https://YOUR-CHECKOUT-URL/seed-77",
  plan100Url: "https://YOUR-CHECKOUT-URL/seed-100",

  // Optional tracking pixels (leave empty "" to disable completely)
  metaPixelId: "",
  utmifyPixelId: "",

  // Optional VTurb / ConverteAI embed HTML for /offer.
  // When empty "", the offer page uses the local MP4 file:
  // /time-to-thrive-assets/04-vsl/01_vsl_offer_720p.mp4
  vturbEmbedHtml: "",

  // Footer & guarantee legal links (replace with your own URLs or routes)
  legalLinks: {
    terms: "#terms",
    privacy: "#privacy",
    refund: "#refund",
    support: "#support",
  },
};

export default CONFIG;
