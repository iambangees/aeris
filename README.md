# Aeris

**Weather, beautifully simplified.**

A clean one-page weather app:

- **Live conditions** — current temperature, feels-like, condition, day high/low
- **Hourly forecast** — 12/24/48-hour chart with temperature, rain chance, rainfall and UV metric tabs (peak + derived driest-stretch summaries), plus hour chips with condition icons
- **7-day forecast** — daily conditions, rain probability, and min–max temperature range bars
- **Detail cards** — rain chance (with today's max and rainfall so far), humidity, wind speed/direction/gusts, UV index now and today's max with plain-language guidance
- **Sunrise & sunset** — sun-position arc, daylight remaining and day length, in the place's own local time; wind compass showing where the wind blows from
- **Your places** — saved places and recents (stored in your browser only), Nigeria-first quick picks (Lagos, Abuja, Kano, Port Harcourt, Ibadan, Enugu), reopening where you left off, and a two-city compare with derived differences; plus location search for any city on Earth (Open-Meteo geocoding) and a "my location" button
- **Today's guidance** — thunderstorm, rain, UV, wind-gust and heat notices derived from the forecast, each showing the forecast value that triggered it; three sensitivity presets (Extra careful / Standard / Only severe), an all-clear state naming the closest check, and a "how this is decided" table listing all five checks against their thresholds
- **Light & dark themes** — toggle in the corner; remembers your choice, follows your system by default. °C/°F toggle too

## Data & honesty notes

- All data comes from **Open-Meteo** (free, keyless, multi-model) fetched live in the visitor's browser; the last good response is cached so a temporary outage shows recent data with a note instead of a blank page.
- Guidance is **derived from forecast data against Aeris's own thresholds, not official warnings** — the card is labelled "Derived from forecast", shows its workings, and points users to their national weather service (NiMet for Nigeria) for official alerts. Rain chance is shown as a probability; rainfall totals are labelled model estimates.

## How it works

One static page (`site/index.html`). No backend, no tracking, no accounts.

## Live

Published with GitHub Pages from this repo's `gh-pages` branch (the `site/` folder).
