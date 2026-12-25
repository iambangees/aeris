/* Aeris helpers — pure chart / sun-arc / compass maths (UMD).
   Everything here only reshapes Open-Meteo fields; it invents no data. */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.AerisHelpers = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DIRS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
              "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

  function normDeg(deg) {
    var d = Number(deg);
    if (!isFinite(d)) return 0;
    return ((d % 360) + 360) % 360;
  }

  /* Open-Meteo wind_direction_10m is the direction the wind blows FROM. */
  function compass(deg) {
    var d = normDeg(deg);
    return { deg: d, point: DIRS[Math.round(d / 22.5) % 16] };
  }

  /* Map values (nulls allowed) into SVG points. Fixed min/max optional
     (e.g. rain chance is always 0-100 so charts stay comparable). */
  function chartPoints(values, width, height, pad, fixedMin, fixedMax) {
    var nums = values.filter(function (v) { return v != null && isFinite(v); });
    if (!nums.length) return { points: [], min: null, max: null };
    var min = fixedMin != null ? fixedMin : Math.min.apply(null, nums);
    var max = fixedMax != null ? fixedMax : Math.max.apply(null, nums);
    if (max - min < 1e-9) { max += 0.5; min -= 0.5; }
    var iw = width - pad.left - pad.right;
    var ih = height - pad.top - pad.bottom;
    var points = [];
    values.forEach(function (v, i) {
      if (v == null || !isFinite(v)) return;
      var x = pad.left + (values.length === 1 ? iw / 2 : (i / (values.length - 1)) * iw);
      var y = pad.top + (1 - (v - min) / (max - min)) * ih;
      points.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, v: v, i: i });
    });
    return { points: points, min: min, max: max };
  }

  /* Smooth polyline path (Catmull-Rom -> cubic Bezier). */
  function smoothPath(points) {
    if (!points.length) return "";
    if (points.length === 1) return "M" + points[0].x + "," + points[0].y;
    var d = "M" + points[0].x + "," + points[0].y;
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[Math.max(0, i - 1)], p1 = points[i],
          p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
      var c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += " C" + r1(c1x) + "," + r1(c1y) + " " + r1(c2x) + "," + r1(c2y) +
           " " + p2.x + "," + p2.y;
    }
    return d;
  }
  function r1(n) { return Math.round(n * 10) / 10; }

  function areaPath(points, baselineY) {
    if (points.length < 2) return "";
    return smoothPath(points) +
      " L" + points[points.length - 1].x + "," + baselineY +
      " L" + points[0].x + "," + baselineY + " Z";
  }

  function stats(values) {
    var best = null, worst = null, sum = 0, count = 0;
    values.forEach(function (v, i) {
      if (v == null || !isFinite(v)) return;
      sum += v; count++;
      if (!best || v > best.v) best = { v: v, i: i };
      if (!worst || v < worst.v) worst = { v: v, i: i };
    });
    if (!count) return null;
    return { peak: best, low: worst, total: sum, avg: sum / count, count: count };
  }

  /* Lowest-average contiguous window (e.g. driest 3 hours). Derived
     from the forecast values only; callers label it as derived. */
  function driestWindow(values, span) {
    if (!values.length || span < 1 || span > values.length) return null;
    var best = null;
    for (var s = 0; s + span <= values.length; s++) {
      var sum = 0, ok = true;
      for (var j = s; j < s + span; j++) {
        if (values[j] == null || !isFinite(values[j])) { ok = false; break; }
        sum += values[j];
      }
      if (ok && (!best || sum < best.sum)) best = { start: s, sum: sum, avg: sum / span };
    }
    return best;
  }

  /* Where the sun sits on today's sunrise->sunset arc.
     All three are epoch ms in the same (place-local naive) frame. */
  function sunArc(nowMs, sunriseMs, sunsetMs, cx, cy, r) {
    var span = sunsetMs - sunriseMs;
    var fraction = span > 0 ? (nowMs - sunriseMs) / span : 0;
    var state = fraction < 0 ? "before" : fraction > 1 ? "after" : "day";
    var f = Math.min(1, Math.max(0, fraction));
    return {
      fraction: f, state: state,
      x: r1(cx - r * Math.cos(Math.PI * f)),
      y: r1(cy - r * Math.sin(Math.PI * f)),
      daylightLeftMs: Math.max(0, sunsetMs - nowMs),
      untilSunriseMs: Math.max(0, sunriseMs - nowMs),
      sinceSunsetMs: Math.max(0, nowMs - sunsetMs)
    };
  }

  function durationText(ms) {
    var mins = Math.round(ms / 60000);
    if (mins < 60) return mins + " min";
    var h = Math.floor(mins / 60), m = mins % 60;
    return m ? h + "h " + m + "m" : h + "h";
  }

  return {
    DIRS: DIRS, normDeg: normDeg, compass: compass,
    chartPoints: chartPoints, smoothPath: smoothPath, areaPath: areaPath,
    stats: stats, driestWindow: driestWindow,
    sunArc: sunArc, durationText: durationText
  };
});
