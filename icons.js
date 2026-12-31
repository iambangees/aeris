/* Aeris icon registry — custom SVG icons, zero emoji UI (UMD). */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.AerisIcons = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var F = ' fill="currentColor" stroke="none"';
  var ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M19 5l-1.6 1.6M6.6 17.4 5 19"/>',
    moon: '<path d="M20.2 15.4A8.5 8.5 0 1 1 8.6 3.8a7 7 0 0 0 11.6 11.6Z"/><path d="m17.8 3.8.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5Z"/>',
    cloud: '<path d="M7.2 18.5h10.3a4.2 4.2 0 0 0 .7-8.3 6.2 6.2 0 0 0-11.9 1.5A3.8 3.8 0 0 0 7.2 18.5Z"/>',
    cloudSun: '<circle cx="8" cy="7.5" r="3"/><path d="M8 1.8v1.5M2.3 7.5h1.5M4 3.5l1.1 1.1M12 3.5l-1.1 1.1"/><path d="M10.2 20.5h7.3a3.8 3.8 0 0 0 .8-7.5 5.6 5.6 0 0 0-10.6 1.4 3.4 3.4 0 0 0 2.5 6.1Z"/>',
    cloudMoon: '<path d="M15.8 3.2a5.2 5.2 0 1 0 5 7.2 6.3 6.3 0 0 1-5-7.2Z"/><path d="M8.8 20.5h8.7a3.8 3.8 0 0 0 .8-7.5 5.6 5.6 0 0 0-10.6 1.4 3.4 3.4 0 0 0 1.1 6.1Z"/>',
    rain: '<path d="M7.2 15.5h10.3a4.2 4.2 0 0 0 .7-8.3 6.2 6.2 0 0 0-11.9 1.5A3.8 3.8 0 0 0 7.2 15.5Z"/><path d="m8.5 18.2-1 2.5M12.5 18.2l-1 2.5M16.5 18.2l-1 2.5"/>',
    drizzle: '<path d="M7.2 15.5h10.3a4.2 4.2 0 0 0 .7-8.3 6.2 6.2 0 0 0-11.9 1.5A3.8 3.8 0 0 0 7.2 15.5Z"/><path d="M8.5 18.5h.01M12.5 19.5h.01M16.5 18.5h.01M10.5 21.5h.01M14.5 21.5h.01" stroke-width="2.6"/>',
    storm: '<path d="M7.2 15h10.3a4.2 4.2 0 0 0 .7-8.3 6.2 6.2 0 0 0-11.9 1.5A3.8 3.8 0 0 0 7.2 15Z"/><path d="m13 14.5-3.6 4.6h2.8L10.5 22l5-5.2h-2.9l1.7-2.3Z"/>',
    snow: '<path d="M7.2 15h10.3a4.2 4.2 0 0 0 .7-8.3 6.2 6.2 0 0 0-11.9 1.5A3.8 3.8 0 0 0 7.2 15Z"/><path d="M8 18v3.4M6.5 19.7h3M12.5 18v3.4M11 19.7h3M17 18v3.4M15.5 19.7h3"/>',
    fog: '<path d="M7.2 14.5h10.3a4.2 4.2 0 0 0 .7-8.3 6.2 6.2 0 0 0-11.9 1.5A3.8 3.8 0 0 0 7.2 14.5Z"/><path d="M5 18h14M7.5 21h9"/>',
    location: '<path d="M12 21s6.5-5.2 6.5-11A6.5 6.5 0 1 0 5.5 10C5.5 15.8 12 21 12 21Z"/><circle cx="12" cy="10" r="2.4"/>',
    search: '<circle cx="11" cy="11" r="6.8"/><path d="m20.6 20.6-4.7-4.7"/>',
    droplet: '<path d="M12 3.2S6.2 9.7 6.2 14a5.8 5.8 0 0 0 11.6 0C17.8 9.7 12 3.2 12 3.2Z"/><path d="M9.4 14.6a2.8 2.8 0 0 0 2 3"/>',
    humidity: '<path d="M10.5 3.5S5.8 8.8 5.8 12.4a4.7 4.7 0 0 0 9.4 0C15.2 8.8 10.5 3.5 10.5 3.5Z"/><path d="M17.8 8.2c1.2 1.5 2 2.9 2 4.2a2.7 2.7 0 0 1-5.4 0c0-.7.3-1.5.8-2.3"/>',
    wind: '<path d="M3 8h9.5a2.7 2.7 0 1 0-2.7-2.7M2.5 12.5h14.2a2.8 2.8 0 1 1-2.8 2.8M3 17h6.5"/>',
    uv: '<circle cx="9" cy="9" r="3.2"/><path d="M9 2.5v1.8M2.5 9h1.8M4.4 4.4l1.3 1.3M13.6 4.4l-1.3 1.3"/><path d="m13.5 21 4.6-7.2L22.7 21Z"/><path d="M18.1 16.7v1.7M18.1 20h.01" stroke-width="2.2"/>',
    sunrise: '<path d="M5 18.5h14M7.5 15.5a4.5 4.5 0 0 1 9 0"/><path d="M12 4v5M9.2 6.2 12 3.4l2.8 2.8M3 21.5h18"/>',
    sunset: '<path d="M5 18.5h14M7.5 15.5a4.5 4.5 0 0 1 9 0"/><path d="M12 9V4M9.2 6.8 12 9.6l2.8-2.8M3 21.5h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    thermometer: '<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0Z"/><path d="M12 9v7"/><circle cx="12" cy="17.8" r="1.5"' + F + '/>',
    alert: '<path d="M12 3.5 2.8 20h18.4Z"/><path d="M12 9.5v5M12 17.4h.01" stroke-width="2.3"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.4"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    gauge: '<path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1.3"' + F + '/><path d="M3.5 21h17"/>',
    sparkles: '<path d="M11 3.5l1.7 5 5 1.7-5 1.7L11 17l-1.7-5.1-5-1.7 5-1.7Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
    arrow: '<path d="M4 12h15M14 6l6 6-6 6"/>',
    check: '<path d="m4.5 12.5 5 5L19.5 6.5"/>',
    chart: '<path d="M3.5 3.5v17h17"/><path d="m6.5 15.5 4-5 3.5 3 5-6.5"/><circle cx="10.5" cy="10.5" r="1.2"' + F + '/><circle cx="19" cy="7" r="1.2"' + F + '/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/><circle cx="12" cy="12" r="1.1"' + F + '/>',
    bookmark: '<path d="M6.5 3.5h11V21L12 16.8 6.5 21Z"/>',
    bookmarkSaved: '<path d="M6.5 3.5h11V21L12 16.8 6.5 21Z"' + F + '/>',
    star: '<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8Z"/>',
    close: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>',
    compare: '<rect x="3" y="4.5" width="7.5" height="15" rx="2"/><rect x="13.5" y="4.5" width="7.5" height="15" rx="2"/><path d="M6.8 9h.01M17.2 9h.01" stroke-width="2.4"/>',
    shield: '<path d="M12 3 5 5.6v5.2c0 4.6 3 8 7 9.7 4-1.7 7-5.1 7-9.7V5.6Z"/><path d="m9 11.6 2.2 2.2L15.4 9.6"/>',
    umbrella: '<path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5H3.5A8.5 8.5 0 0 1 12 3.5Z"/><path d="M12 12v6.2a2.8 2.8 0 0 0 5.6 0"/><path d="M12 3.5V2"/>',
    tune: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6h.01" stroke-width="2.3"/>',
    history: '<path d="M4.5 5.5A9 9 0 1 1 3.6 13"/><path d="M3.5 4.5v4h4"/><path d="M12 8v4.5l3 1.8"/>'
  };
  function icon(name, size) {
    var body = ICONS[name] || ICONS.cloud;
    return '<svg class="ic" width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  function weather(kind, night, size) {
    var map = { clear: night ? "moon" : "sun", partly: night ? "cloudMoon" : "cloudSun", cloudy: "cloud", fog: "fog", drizzle: "drizzle", rain: "rain", showers: "rain", snow: "snow", thunder: "storm" };
    return icon(map[kind] || "cloud", size || 28);
  }
  function hydrate(scope) {
    (scope || document).querySelectorAll("[data-icon]").forEach(function (el) {
      el.innerHTML = icon(el.getAttribute("data-icon"), Number(el.getAttribute("data-icon-size")) || 20);
    });
  }
  return { ICONS: ICONS, icon: icon, weather: weather, hydrate: hydrate };
});
