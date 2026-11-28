
"use strict";

/*
 * Elton Junior School — Frontend interactions
 *
 * Responsibilities:
 * 1. Display the current year in the footer.
 * 2. Toggle the mobile navigation accessibly.
 * 3. Prepare a 2027 admissions enquiry for WhatsApp.
 *
 * IMPORTANT:
 * This file does not send emails, store enquiries in a database,
 * or confirm an admission. Parents must send their prepared message
 * through WhatsApp, and the school must respond separately.
 *
 * Maintenance:
 * If the HTML element IDs change, update the matching selectors below.
 */

document.addEventListener("DOMContentLoaded", () => {
  /*
   * FOOTER YEAR
   * Using the current year avoids manually updating the copyright notice.
   * The optional check prevents an error if the footer element is removed.
   */
  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }

  /*
   * MOBILE NAVIGATION
   * The button controls the visibility of the navigation list.
   * aria-expanded communicates the current state to assistive technology.
   */
  const mobileToggle = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");

  if (mobileToggle && navLinks) {
    const setMenuOpen = (isOpen) => {
      navLinks.classList.toggle("active", isOpen);
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
      mobileToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
    };

    mobileToggle.addEventListener("click", () => {
      const isCurrentlyOpen =
        mobileToggle.getAttribute("aria-expanded") === "true";

      setMenuOpen(!isCurrentlyOpen);
    });

    /*
     * Close the mobile menu after a visitor selects a navigation link.
     * This avoids leaving the expanded menu over the destination section.
     */
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        setMenuOpen(false);
      });
    });

    /*
     * Escape is a familiar keyboard shortcut for dismissing menus.
     * The CSS must still provide visible focus indicators for keyboard users.
     */
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        mobileToggle.getAttribute("aria-expanded") === "true"
      ) {
        setMenuOpen(false);
        mobileToggle.focus();
      }
    });
  }

  /*
   * ADMISSIONS ENQUIRY
   *
   * This is a WhatsApp hand-off, not a backend form submission.
   * Keep the destination number in international format without "+" or spaces.
   */
  const enquiryForm = document.getElementById("enquiryForm");
  const formStatus = document.getElementById("formStatus");

  const schoolWhatsAppNumber = "263778307739";

  if (enquiryForm && formStatus) {
    enquiryForm.addEventListener("submit", (event) => {
      // Prevent the browser from reloading the page on form submission.
      event.preventDefault();

      // Browser-native required-field validation runs before this handler.
      if (!enquiryForm.reportValidity()) {
        return;
      }

      const formData = new FormData(enquiryForm);

      const parentName = String(
        formData.get("parentName") || ""
      ).trim();

      const parentPhone = String(
        formData.get("parentPhone") || ""
      ).trim();

      const gradeLevel = String(
        formData.get("gradeLevel") || ""
      );

      const transport = String(
        formData.get("transport") || ""
      );

      const additionalDetails = String(
        formData.get("additionalDetails") || ""
      ).trim();

      /*
       * Construct a readable message.
       * encodeURIComponent below safely encodes punctuation, spaces and
       * line breaks for use in the WhatsApp click-to-chat URL.
       */
      const message = [
        "ELTON JUNIOR SCHOOL — 2027 ENQUIRY",
        "",
        `Parent/Guardian: ${parentName}`,
        `Phone/WhatsApp: ${parentPhone}`,
        `Class requested: ${gradeLevel}`,
        `School transport: ${transport}`,
        `Additional questions: ${additionalDetails || "None provided"}`,
        "",
        "I would like more information about enrolment for 2027."
      ].join("\n");

      const whatsappUrl =
        `https://wa.me/${schoolWhatsAppNumber}` +
        `?text=${encodeURIComponent(message)}`;

      /*
       * Do not claim the enquiry was received.
       * Instead, create a link the parent can click to open WhatsApp.
       *
       * Keeping this as a user-clicked link is more reliable than assuming
       * a browser will allow a new window to open automatically.
       */
      formStatus.replaceChildren();

      const statusText = document.createElement("span");
      statusText.textContent =
        "Your enquiry message is ready. Select the link below to open WhatsApp, review the message, and press Send.";

      const whatsappLink = document.createElement("a");
      whatsappLink.href = whatsappUrl;
      whatsappLink.target = "_blank";
      whatsappLink.rel = "noopener noreferrer";
      whatsappLink.textContent = "Open WhatsApp to send your enquiry";

      formStatus.append(statusText, document.createElement("br"), whatsappLink);

      formStatus.className = "form-status success";

      /*
       * Do not reset the form here.
       * The parent may need to correct their details or retry if WhatsApp
       * fails to open. The form does not retain the data on a server.
       */
    });
  }
});
