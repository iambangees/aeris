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

console.log(`Aeris helper tests passed (${n} assertions)`);
