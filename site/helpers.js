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

  /* ---- Places: saved / recent / compare (Day 2) ----
     A place is { name, lat, lon }. Lists live in the visitor's
     browser only; nothing here invents weather data. */

  /* Nigeria-first quick picks (city-centre coordinates). */
  var QUICK_PLACES = [
    { name: "Lagos, Nigeria", lat: 6.4541, lon: 3.3947 },
    { name: "Abuja, Nigeria", lat: 9.0765, lon: 7.3986 },
    { name: "Kano, Nigeria", lat: 12.0022, lon: 8.592 },
    { name: "Port Harcourt, Nigeria", lat: 4.8156, lon: 7.0498 },
    { name: "Ibadan, Nigeria", lat: 7.3775, lon: 3.947 },
    { name: "Enugu, Nigeria", lat: 6.4584, lon: 7.5464 }
  ];

  function cleanPlace(p) {
    if (!p || typeof p.name !== "string" || !p.name.trim()) return null;
    var lat = Number(p.lat), lon = Number(p.lon);
    if (!isFinite(lat) || !isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    return { name: p.name.trim().slice(0, 80), lat: Math.round(lat * 1e4) / 1e4, lon: Math.round(lon * 1e4) / 1e4 };
  }

  /* Same place = same name (case-insensitive) or within ~5 km, so a
     GPS fix in Lagos and the Lagos quick pick do not duplicate. */
  function isSamePlace(a, b) {
    var x = cleanPlace(a), y = cleanPlace(b);
    if (!x || !y) return false;
    if (x.name.toLowerCase() === y.name.toLowerCase()) return true;
    return Math.abs(x.lat - y.lat) < 0.05 && Math.abs(x.lon - y.lon) < 0.05;
  }

  function cleanList(list, cap) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (p) {
      var c = cleanPlace(p);
      if (c && !out.some(function (q) { return isSamePlace(q, c); })) out.push(c);
    });
    return out.slice(0, cap || 10);
  }

  /* Add to saved (newest first, capped). Returns {list, added} —
     added=false when it was already saved, list unchanged. */
  function addSaved(list, place, cap) {
    var c = cleanPlace(place);
    var cur = cleanList(list, cap || 10);
    if (!c) return { list: cur, added: false };
    if (cur.some(function (q) { return isSamePlace(q, c); })) return { list: cur, added: false };
    return { list: [c].concat(cur).slice(0, cap || 10), added: true };
  }

  function removePlace(list, place) {
    return cleanList(list, 50).filter(function (q) { return !isSamePlace(q, place); });
  }

  /* Recents: most recent first, deduped, capped (default 5). */
  function pushRecent(list, place, cap) {
    var c = cleanPlace(place);
    var cur = cleanList(list, cap || 5);
    if (!c) return cur;
    return [c].concat(cur.filter(function (q) { return !isSamePlace(q, c); })).slice(0, cap || 5);
  }

  /* Compare candidates: saved first, then quick picks, minus the
     place already on screen, deduped. */
  function compareCandidates(saved, quick, current) {
    return cleanList([].concat(saved || [], quick || []), 20)
      .filter(function (q) { return !isSamePlace(q, current); });
  }

  /* Derived differences between two snapshots {temp, rainMax, wind,
     uvMax, high, low}. Nulls stay null — never guessed. tempDiff is
     b minus a in the same unit the caller passes in. */
  function compareDiff(a, b) {
    function d(k) {
      return a && b && a[k] != null && b[k] != null && isFinite(a[k]) && isFinite(b[k]) ? Math.round((b[k] - a[k]) * 10) / 10 : null;
    }
    var td = d("temp");
    return {
      tempDiff: td, rainDiff: d("rainMax"), windDiff: d("wind"),
      uvDiff: d("uvMax"), highDiff: d("high"), lowDiff: d("low"),
      warmer: td == null || td === 0 ? null : td > 0 ? "b" : "a"
    };
  }

  /* ---- Derived guidance (Day 3) ----
     Plain-language notices computed from Open-Meteo forecast fields
     against Aeris's own thresholds. These are NOT official warnings:
     callers must label them derived and point to the national
     weather service for official alerts. Missing fields stay null
     and never trigger — nothing is invented. */
  var ADVISORY_PRESETS = {
    careful:  { label: "Extra careful", rain: 50, uv: 6,  gust: 35, feels: 35,
                blurb: "Shows guidance earlier — for children, elders, outdoor work or long trips." },
    standard: { label: "Standard",      rain: 70, uv: 8,  gust: 50, feels: 40,
                blurb: "Balanced cut-offs for everyday planning." },
    severe:   { label: "Only severe",   rain: 90, uv: 11, gust: 75, feels: 43,
                blurb: "Stays quiet unless the forecast is extreme. Thunderstorms always show." }
  };

  function numOrNull(v) { return v != null && isFinite(v) ? Number(v) : null; }

  /* input: {weatherCode, rainChanceMax, rainSumMm, uvMax,
     gustMaxKmh, feelsNowC, feelsMaxC} — all Open-Meteo fields.
     Returns every check (triggered or not) so the UI can show its
     working, plus the active list and the closest near-miss. */
  function evaluateAdvisories(input, presetKey) {
    var key = ADVISORY_PRESETS[presetKey] ? presetKey : "standard";
    var t = ADVISORY_PRESETS[key];
    var inp = input || {};
    var feelsNow = numOrNull(inp.feelsNowC), feelsMax = numOrNull(inp.feelsMaxC);
    var feels = feelsNow == null ? feelsMax : feelsMax == null ? feelsNow : Math.max(feelsNow, feelsMax);
    var code = numOrNull(inp.weatherCode);
    var checks = [
      { id: "storm", value: code, threshold: null,
        triggered: code === 95 || code === 96 || code === 99 },
      { id: "rain", value: numOrNull(inp.rainChanceMax), threshold: t.rain,
        rainSumMm: numOrNull(inp.rainSumMm) },
      { id: "uv", value: numOrNull(inp.uvMax), threshold: t.uv },
      { id: "wind", value: numOrNull(inp.gustMaxKmh), threshold: t.gust },
      { id: "heat", value: feels, threshold: t.feels,
        feelsSource: feels == null ? null : (feelsMax != null && feelsMax >= (feelsNow == null ? -Infinity : feelsNow) ? "today" : "now") }
    ];
    checks.forEach(function (c) {
      if (c.id !== "storm") c.triggered = c.value != null && c.value >= c.threshold;
      c.ratio = c.value != null && c.threshold ? c.value / c.threshold : null;
    });
    var active = checks.filter(function (c) { return c.triggered; });
    var closest = null;
    checks.forEach(function (c) {
      if (!c.triggered && c.ratio != null && (!closest || c.ratio > closest.ratio)) closest = c;
    });
    return { preset: key, thresholds: t, checks: checks, active: active, closest: closest };
  }

  return {
    DIRS: DIRS, normDeg: normDeg, compass: compass,
    chartPoints: chartPoints, smoothPath: smoothPath, areaPath: areaPath,
    stats: stats, driestWindow: driestWindow,
    sunArc: sunArc, durationText: durationText,
    QUICK_PLACES: QUICK_PLACES, cleanPlace: cleanPlace,
    isSamePlace: isSamePlace, cleanList: cleanList,
    addSaved: addSaved, removePlace: removePlace,
    pushRecent: pushRecent, compareCandidates: compareCandidates,
    compareDiff: compareDiff,
    ADVISORY_PRESETS: ADVISORY_PRESETS, evaluateAdvisories: evaluateAdvisories
  };
});
