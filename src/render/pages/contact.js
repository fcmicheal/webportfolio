import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";

export function contact(siteOrData) {
  const site = siteOrData && typeof siteOrData === "object"
    ? (siteOrData.site ?? siteOrData)
    : {};
  const email = escapeHtml(site.email || "");

  return pageShell({
    title: "Contact",
    description: "Send a message to the developer to discuss a project, role or useful collaboration.",
    path: "/contact/",
    currentPath: "/contact/",
    body: `    <header class="page-intro"><p class="eyebrow">Contact</p><h1>Let us talk</h1></header>
    <form class="contact-form" id="contact-form" action="/api/contact" method="post" novalidate>
      <div class="contact-field">
        <label for="contact-name">Name</label>
        <input id="contact-name" name="name" type="text" minlength="1" maxlength="80" autocomplete="name" aria-describedby="name-error" aria-invalid="false">
        <p class="field-error" id="name-error" data-error-for="name" aria-live="polite"></p>
      </div>
      <div class="contact-field">
        <label for="contact-email">Email</label>
        <input id="contact-email" name="email" type="email" autocomplete="email" aria-describedby="email-error" aria-invalid="false">
        <p class="field-error" id="email-error" data-error-for="email" aria-live="polite"></p>
      </div>
      <div class="contact-field">
        <label for="contact-message">Message</label>
        <textarea id="contact-message" name="message" minlength="10" maxlength="2000" rows="7" aria-describedby="message-error" aria-invalid="false"></textarea>
        <p class="field-error" id="message-error" data-error-for="message" aria-live="polite"></p>
      </div>
      <div class="visually-hidden">
        <label for="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabindex="-1" autocomplete="off">
      </div>
      <button class="button button--primary" type="submit" data-contact-submit>Send message</button>
      <p class="contact-status" data-contact-status aria-live="polite" aria-atomic="true"></p>
    </form>
    <div class="success-overlay" data-success-overlay role="dialog" aria-modal="true" aria-labelledby="success-title" aria-hidden="true">
      <div class="success-overlay__content">
        <div class="success-icon" aria-hidden="true">
          <svg viewBox="0 0 120 120" role="img">
            <circle class="success-icon__ring" cx="60" cy="60" r="52"></circle>
            <path class="success-icon__check" d="M35 61.5 52 78 86 42"></path>
          </svg>
        </div>
        <p class="success-overlay__eyebrow">Message delivered</p>
        <h2 id="success-title">Successfully sent!</h2>
        <p>Thank you. I will get back to you soon.</p>
        <div class="success-overlay__progress" aria-hidden="true"><span></span></div>
      </div>
    </div>
    <noscript><p>You can also reach me by email: <a href="mailto:${email}">${email}</a>.</p></noscript>`,
    extraScripts: `  <script type="module" src="/js/contactForm.js"></script>`,
  });
}
