(function () {
  "use strict";
  try {
    var theme = window.localStorage.getItem("dark-side-preview-theme");
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  } catch (error) {
    // Keep the default dark theme when storage is disabled.
  }
})();
