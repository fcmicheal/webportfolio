const button = document.querySelector("[data-menu-button]");
const menu = document.querySelector("[data-menu]");

if (button && menu) {
  const closeMenu = ({ returnFocus = false } = {}) => {
    button.setAttribute("aria-expanded", "false");
    menu.setAttribute("data-open", "false");
    if (returnFocus) {
      button.focus();
    }
  };

  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    menu.setAttribute("data-open", String(open));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      closeMenu({ returnFocus: true });
    }
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });
}

document.body.classList.add("page-enter");
window.addEventListener("load", () => {
  window.requestAnimationFrame(() => {
    document.body.classList.add("page-entered");
  });
});
