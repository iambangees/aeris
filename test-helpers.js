const assert = require('assert');
const H = require('./site/helpers.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

// compass: Open-Meteo direction is where wind blows FROM
ok(H.compass(0).point === 'N', '0 = N');
ok(H.compass(90).point === 'E', '90 = E');
ok(H.compass(220).point === 'SW', '220 = SW');
ok(H.compass(359).point === 'N', '359 wraps to N');
ok(H.compass(-45).point === 'NW' && H.compass(-45).deg === 315, 'negative deg normalized');
ok(H.compass(720).deg === 0, '720 wraps');
ok(H.compass('junk').deg === 0, 'junk deg safe');

// chart points: scaling, fixed range, nulls skipped but positions kept
const pad = { left: 30, right: 10, top: 10, bottom: 20 };
let c = H.chartPoints([0, 50, 100], 640, 190, pad, 0, 100);
ok(c.points.length === 3 && c.min === 0 && c.max === 100, 'fixed range kept');
ok(c.points[0].y === 170 && c.points[2].y === 10, 'min at baseline, max at top');
ok(c.points[0].x === 30 && c.points[2].x === 630, 'x spans plot width');
c = H.chartPoints([10, null, 30], 640, 190, pad);
ok(c.points.length === 2 && c.points[1].i === 2 && c.points[1].x === 630, 'null skipped, index kept');
c = H.chartPoints([null, null], 640, 190, pad);
ok(c.points.length === 0 && c.min === null, 'all-null is empty, not invented');
c = H.chartPoints([7, 7, 7], 640, 190, pad);
ok(c.points.every(p => p.y > 10 && p.y < 170), 'flat series centred, no divide-by-zero');
c = H.chartPoints([5], 640, 190, pad);
ok(c.points.length === 1, 'single point ok');

// paths
const pts = H.chartPoints([1, 4, 2, 5], 640, 190, pad).points;
ok(H.smoothPath(pts).startsWith('M' + pts[0].x + ',' + pts[0].y), 'smooth path starts at first point');
ok((H.smoothPath(pts).match(/C/g) || []).length === 3, 'one curve per segment');
ok(H.smoothPath([]) === '' && H.areaPath([], 170) === '', 'empty paths empty');
ok(H.areaPath(pts, 170).endsWith('Z'), 'area path closes');

// stats + driest window (derived summaries)
let s = H.stats([10, null, 80, 40]);
ok(s.peak.v === 80 && s.peak.i === 2 && s.low.v === 10 && s.count === 3, 'peak/low/count skip nulls');
ok(Math.abs(s.total - 130) < 1e-9 && Math.abs(s.avg - 130 / 3) < 1e-9, 'total/avg');
ok(H.stats([null]) === null, 'stats of nothing is null');
let w = H.driestWindow([90, 80, 10, 20, 15, 70], 3);
ok(w.start === 2 && Math.abs(w.avg - 15) < 1e-9, 'driest 3h window found');
ok(H.driestWindow([1, null, 2], 2) === null, 'window with nulls rejected');
ok(H.driestWindow([1, 2], 5) === null, 'oversized window rejected');

// sun arc
const rise = Date.parse('2026-12-25T06:20'), set = Date.parse('2026-12-25T18:45');
let a = H.sunArc(rise, rise, set, 160, 112, 92);
ok(a.state === 'day' && a.fraction === 0 && a.x === 68 && a.y === 112, 'sunrise at left horizon');
a = H.sunArc((rise + set) / 2, rise, set, 160, 112, 92);
ok(a.fraction === 0.5 && a.x === 160 && a.y === 20, 'midday at arc top');
a = H.sunArc(set, rise, set, 160, 112, 92);
ok(a.fraction === 1 && a.x === 252 && a.y === 112 && a.daylightLeftMs === 0, 'sunset at right horizon');
a = H.sunArc(rise - 3600000, rise, set, 160, 112, 92);
ok(a.state === 'before' && a.fraction === 0 && a.untilSunriseMs === 3600000, 'before sunrise clamped + wait time');
a = H.sunArc(set + 7200000, rise, set, 160, 112, 92);
ok(a.state === 'after' && a.fraction === 1 && a.sinceSunsetMs === 7200000, 'after sunset clamped');

// duration text
ok(H.durationText(45 * 60000) === '45 min', 'minutes');
ok(H.durationText(125 * 60000) === '2h 5m', 'hours+minutes');
ok(H.durationText(180 * 60000) === '3h', 'whole hours');

// places: quick picks, cleaning, dedupe, saved/recents, compare
ok(H.QUICK_PLACES.length === 6 && H.QUICK_PLACES[0].name === 'Lagos, Nigeria', 'Nigeria-first quick picks, Lagos first');
ok(H.QUICK_PLACES.every(p => H.cleanPlace(p)), 'all quick picks are valid places');
ok(H.cleanPlace({ name: '  Abuja, Nigeria ', lat: 9.07654, lon: 7.39864 }).lat === 9.0765, 'place cleaned + coords rounded');
ok(H.cleanPlace({ name: '', lat: 1, lon: 1 }) === null, 'nameless place rejected');
ok(H.cleanPlace({ name: 'X', lat: 91, lon: 0 }) === null && H.cleanPlace({ name: 'X', lat: 0, lon: 181 }) === null, 'out-of-range coords rejected');
ok(H.cleanPlace({ name: 'X', lat: 'junk', lon: 0 }) === null && H.cleanPlace(null) === null, 'junk place rejected');
const lagos = H.QUICK_PLACES[0], abuja = H.QUICK_PLACES[1], kano = H.QUICK_PLACES[2];
ok(H.isSamePlace(lagos, { name: 'lagos, nigeria', lat: 0, lon: 0 }), 'same name (any case) is same place');
ok(H.isSamePlace(lagos, { name: 'Current location', lat: 6.47, lon: 3.41 }), 'GPS fix near Lagos dedupes with Lagos pick');
ok(!H.isSamePlace(lagos, abuja), 'Lagos is not Abuja');
ok(!H.isSamePlace(lagos, null), 'null is not same place');
let saved = H.addSaved([], abuja, 10);
ok(saved.added && saved.list.length === 1, 'save adds');
saved = H.addSaved(saved.list, { name: 'Abuja, Nigeria', lat: 9.1, lon: 7.4 }, 10);
ok(!saved.added && saved.list.length === 1, 're-save does not duplicate');
saved = H.addSaved(saved.list, lagos, 10);
ok(saved.added && saved.list[0].name === 'Lagos, Nigeria', 'newest saved first');
ok(H.addSaved(saved.list, { name: 'Bad', lat: 999, lon: 0 }, 10).list.length === 2, 'invalid place never saved');
ok(H.removePlace(saved.list, abuja).length === 1, 'remove saved');
ok(H.cleanList([lagos, lagos, { junk: 1 }, abuja], 10).length === 2, 'stored list cleaned + deduped');
ok(H.cleanList('not an array', 10).length === 0, 'corrupt stored list is empty, not a crash');
let rec = H.pushRecent([], lagos, 5);
rec = H.pushRecent(rec, abuja, 5);
rec = H.pushRecent(rec, lagos, 5);
ok(rec.length === 2 && rec[0].name === 'Lagos, Nigeria', 'recents dedupe + most recent first');
rec = [lagos, abuja, kano, H.QUICK_PLACES[3], H.QUICK_PLACES[4]].reduce((l, p) => H.pushRecent(l, p, 3), []);
ok(rec.length === 3, 'recents capped');
const cands = H.compareCandidates([abuja], H.QUICK_PLACES, lagos);
ok(cands[0].name === 'Abuja, Nigeria' && !cands.some(p => H.isSamePlace(p, lagos)), 'compare candidates: saved first, current excluded');
ok(H.compareCandidates([abuja, abuja], [abuja], kano).length === 1, 'compare candidates deduped');
let diff = H.compareDiff(
  { temp: 31, rainMax: 80, wind: 18, uvMax: 9, high: 33, low: 25 },
  { temp: 36, rainMax: 20, wind: 10, uvMax: 11, high: 38, low: 24 });
ok(diff.tempDiff === 5 && diff.warmer === 'b', 'compare temp diff + warmer side');
ok(diff.rainDiff === -60 && diff.windDiff === -8 && diff.uvDiff === 2, 'compare rain/wind/uv diffs');
diff = H.compareDiff({ temp: 30, rainMax: null }, { temp: 30, rainMax: 40 });
ok(diff.tempDiff === 0 && diff.warmer === null && diff.rainDiff === null, 'equal temps: no warmer; null stays null, never guessed');


// derived guidance (Day 3): thresholds, presets, nulls, near-miss
const lagosDay = { weatherCode: 95, rainChanceMax: 80, rainSumMm: 14.2, uvMax: 9, gustMaxKmh: 55, feelsNowC: 36, feelsMaxC: 39 };
let g = H.evaluateAdvisories(lagosDay, 'standard');
ok(g.active.map(c => c.id).join() === 'storm,rain,uv,wind', 'standard: storm/rain/uv/wind trigger, heat 39 below 40');
ok(g.closest.id === 'heat' && g.closest.value === 39, 'closest near-miss is heat');
ok(g.checks.find(c => c.id === 'rain').rainSumMm === 14.2, 'rain sum carried through, labelled estimate in UI');
g = H.evaluateAdvisories(lagosDay, 'careful');
ok(g.active.length === 5, 'extra careful lowers thresholds: all five show');
g = H.evaluateAdvisories(lagosDay, 'severe');
ok(g.active.map(c => c.id).join() === 'storm', 'only severe: thunderstorm still always shows');
g = H.evaluateAdvisories({ weatherCode: 2, rainChanceMax: 20, uvMax: 5, gustMaxKmh: 20, feelsNowC: 31, feelsMaxC: 33 }, 'standard');
ok(g.active.length === 0 && g.closest.id === 'heat', 'calm day: all-clear with closest check named');
g = H.evaluateAdvisories({ weatherCode: 0, rainChanceMax: null, uvMax: null, gustMaxKmh: null, feelsNowC: null, feelsMaxC: null }, 'careful');
ok(g.active.length === 0 && g.closest === null && g.checks.every(c => !c.triggered), 'missing fields never trigger, never invented');
g = H.evaluateAdvisories({ weatherCode: 61, rainChanceMax: 70, uvMax: 8, gustMaxKmh: 50, feelsNowC: 40 }, 'standard');
ok(g.active.map(c => c.id).join() === 'rain,uv,wind,heat', 'thresholds are inclusive (>=)');
ok(g.checks.find(c => c.id === 'heat').feelsSource === 'now', 'feels source falls back to now without daily max');
g = H.evaluateAdvisories({ weatherCode: 0, feelsNowC: 41, feelsMaxC: 38 }, 'standard');
ok(g.checks.find(c => c.id === 'heat').value === 41 && g.checks.find(c => c.id === 'heat').feelsSource === 'now', 'heat uses the higher of now / today max');
g = H.evaluateAdvisories(lagosDay, 'bogus-preset');
ok(g.preset === 'standard', 'unknown preset falls back to standard');
ok(H.ADVISORY_PRESETS.careful.rain < H.ADVISORY_PRESETS.standard.rain && H.ADVISORY_PRESETS.standard.rain < H.ADVISORY_PRESETS.severe.rain, 'presets ordered careful < standard < severe');
ok(H.evaluateAdvisories(null, 'standard').active.length === 0, 'null input is safe, all-clear');
console.log(`Aeris helper tests passed (${n} assertions)`);
