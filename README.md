# Focus Atlas

Visitor-facing study content and an opt-in Google Analytics 4 funnel. The visible chart reproduces only the three bands documented in the speaker script; obtain the original dataset to restore the complete ten-band chart.

## Analytics setup

Set the Google Analytics web data stream's measurement ID in `config.js` to `G-...`. No GA script is loaded before consent, when declined, or on visits with GPC / Do Not Track, `?fa_internal=1`, or `navigator.webdriver`. `fa_internal=1` is intended for internal demos and tests; it is not an authentication or security mechanism. Google Analytics network delivery can be blocked by browsers, ad blockers, networks, or geography.

For each opted-in page load, the site sends `fa_arrival` once. The first click on Explore the chart sends `fa_chart_open`; the first click on Read the research note sends `fa_note_open` only if the chart event was sent in that page load. Refreshing is a new page-load visit. An ephemeral random `journey_id` is shared across that page load's three events, together with `campaign_source` (`wechat`, `xiaohongshu`, `linkedin`, or `direct_other`). Interactions performed before consent are not sent retroactively. These browser checks are not a server-side guarantee of deduplication, attribution, or collection-window enforcement.

Configure GA4 reporting and a collection window in the property. For precise, sequence-aware per-page-load conversion and channel breakdown, export events and group on `journey_id`; GA4's default session counts or raw events alone do not enforce the described denominators. Exclude test traffic (use the internal parameter or a separate test property) and verify in Realtime/DebugView. Event delivery is not guaranteed. The original script's server-side receive-time window, bot detection, deduplication, and private custom dashboard are not provided by a static GitHub Pages site or this GA4 integration.

## Campaign links

Append `?utm_source=wechat&utm_medium=social&utm_campaign=focus_atlas`, or replace the source with `xiaohongshu` or `linkedin`. Document actual placements and reposts; a tag describes the link, not proof of the last platform used.

## Local preview

Run `python3 -m http.server 8000` from this directory and visit `http://localhost:8000/`.
