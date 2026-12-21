const form = document.querySelector("#contact-form");

if (form) {
  const fields = {
    name: form.elements.namedItem("name"),
    email: form.elements.namedItem("email"),
    message: form.elements.namedItem("message"),
  };
  const submitButton = form.querySelector("[data-contact-submit]");
  const status = form.querySelector("[data-contact-status]");
  const successOverlay = document.querySelector("[data-success-overlay]");
  let successTimer;

  function hideSuccess() {
    if (!successOverlay) return;
    window.clearTimeout(successTimer);
    successOverlay.classList.remove("is-visible");
    successOverlay.setAttribute("aria-hidden", "true");
  }

  function showSuccess() {
    if (!successOverlay) return;
    window.clearTimeout(successTimer);
    successOverlay.classList.remove("is-visible");
    void successOverlay.offsetWidth;
    successOverlay.classList.add("is-visible");
    successOverlay.setAttribute("aria-hidden", "false");
    successTimer = window.setTimeout(hideSuccess, 10_000);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hideSuccess();
  });

  function clearErrors() {
    for (const [name, field] of Object.entries(fields)) {
      field.removeAttribute("aria-invalid");
      field.setAttribute("aria-describedby", `${name}-error`);
      const error = form.querySelector(`[data-error-for="${name}"]`);
      if (error) error.textContent = "";
    }
  }

  function validate() {
    const errors = {};
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const message = fields.message.value.trim();

    if (name.length < 1) errors.name = "Name is required.";
    else if (name.length > 80) errors.name = "Name must be 80 characters or fewer.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
    if (message.length < 10) errors.message = "Message must be at least 10 characters.";
    else if (message.length > 2000) errors.message = "Message must be 2000 characters or fewer.";
    return errors;
  }

  function showErrors(errors) {
    clearErrors();
    for (const [name, text] of Object.entries(errors)) {
      const field = fields[name];
      const error = form.querySelector(`[data-error-for="${name}"]`);
      field.setAttribute("aria-invalid", "true");
      if (error) error.textContent = text;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      showErrors(errors);
      fields[Object.keys(errors)[0]].focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending";
    clearErrors();

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name.value,
          email: fields.email.value,
          message: fields.message.value,
          website: form.elements.namedItem("website").value,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        status.textContent = "Message sent successfully.";
        form.reset();
        showSuccess();
      } else if (data.error?.code === "VALIDATION" && data.error.fields) {
        showErrors(data.error.fields);
        const first = Object.keys(data.error.fields)[0];
        if (first && fields[first]) fields[first].focus();
      } else {
        status.textContent = data.error?.message || "The message could not be sent.";
      }
    } catch (_error) {
      status.textContent = "The message could not be sent.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send message";
    }
  });
}
