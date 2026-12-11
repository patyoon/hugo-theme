(function() {
  'use strict';

  // Light/dark theme toggle.
  // The initial theme is applied inline in `partials/theme-init.html` before styles load
  // to avoid a flash; this script only wires the toggle button and keeps its icon in sync.

  var STORAGE_KEY = 'theme';
  var root = document.documentElement;

  /**
   * Theme preferred by the operating system
   * @return {String} 'dark' or 'light'
   */
  function systemTheme() {
    var query = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    return query && query.matches ? 'dark' : 'light';
  }

  /**
   * Theme currently applied to the document
   * @return {String} 'dark' or 'light'
   */
  function currentTheme() {
    return root.getAttribute('data-theme') || systemTheme();
  }

  /**
   * Read the theme saved by the user, if any
   * @return {String|null}
   */
  function storedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    }
    catch (e) {
      return null;
    }
  }

  /**
   * Persist the theme chosen by the user
   * @param {String} theme
   * @return {void}
   */
  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    }
    catch (e) {
      // Storage may be unavailable (private mode); the toggle still works for this page view.
    }
  }

  /**
   * Update icon, label and aria state of every toggle button
   * @param {String} theme
   * @return {void}
   */
  function updateToggles(theme) {
    var isDark = theme === 'dark';
    var toggles = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < toggles.length; i++) {
      var toggle = toggles[i];
      var icon = toggle.querySelector('.theme-toggle-icon');
      var label = toggle.querySelector('.theme-toggle-label');
      var nextLabel = toggle.getAttribute(isDark ? 'data-label-light' : 'data-label-dark');
      if (icon) {
        icon.className = 'sidebar-button-icon theme-toggle-icon fas ' +
          (isDark ? 'fa-sun' : 'fa-moon');
      }
      if (label && nextLabel) {
        label.textContent = nextLabel;
      }
      toggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    }
  }

  /**
   * Apply a theme to the document and refresh the toggles
   * @param {String} theme
   * @return {void}
   */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    updateToggles(theme);
  }

  /**
   * Flip between light and dark when a toggle is clicked
   * @param {Event} event
   * @return {void}
   */
  function onToggleClick(event) {
    event.preventDefault();
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    applyTheme(next);
  }

  /**
   * Follow operating system changes while the user has not picked a theme
   * @return {void}
   */
  function followSystemChanges() {
    if (!window.matchMedia) {
      return;
    }
    var query = window.matchMedia('(prefers-color-scheme: dark)');
    var handler = function(e) {
      if (!storedTheme()) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    };
    if (query.addEventListener) {
      query.addEventListener('change', handler);
    }
    else if (query.addListener) {
      query.addListener(handler);
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    var toggles = document.querySelectorAll('.theme-toggle');
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener('click', onToggleClick);
    }
    updateToggles(currentTheme());
    followSystemChanges();
  });
})();
