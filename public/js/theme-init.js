(function () {
  "use strict";
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch (_error) {
    // The CSS system theme remains active when storage is unavailable.
  }
})();
