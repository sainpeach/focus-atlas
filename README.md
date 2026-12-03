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

## CTA A/B test

Experiment `note_cta_v1` compares the existing CTA “Read the research note” (A) with “Why does the curve flatten?” (B); other page content, button appearance, and position remain the same. With a valid GA4 measurement ID, browsers are randomly assigned 50/50 before the chart opens. For visitors who consent to analytics, the assignment is stored in local storage and reused on later visits in that browser until they decline analytics or clear storage. A browser that blocks storage can be re-randomized on a later visit, and the same person using different browsers or devices can see both versions. Declining does not block reading and no experiment data is sent for that visit.

All three consented funnel events include the `experiment_id` and `variant` parameters, alongside the per-page-load `journey_id`. Analyze `fa_note_open / fa_chart_open` per variant as the primary continuation rate and `fa_note_open / fa_arrival` as secondary overall conversion. Counts must use the same eligibility criteria, page-load unit, experiment version, collection window, and event ordering. Report counts and undefined rates when denominators are zero. A chart click is not proof that the visitor saw the note button. Repeated page loads from a single browser are not independent people; do not treat them as independent observations in a significance test without addressing clustering or defining a user-level analysis.

GA4 is not configured until `config.js` contains a valid measurement ID. Until then, ordinary visitors see A; no experiment data is collected. Preview both versions without collecting or storing experiment data by appending `?ab_preview=A` or `?ab_preview=B` to the site URL. Preview requests are excluded from all analytics, whether or not they include `fa_internal=1`. The experiment starts for ordinary visitors once an ID is deployed, so record that time and exclude earlier non-experiment visits. Choose the analysis window and sample target in advance; report small samples descriptively and do not claim causation or statistical significance without suitable data and analysis.

To report by variant in GA4, register event-scoped custom dimensions for `experiment_id` and `variant` in Admin, then verify all three events in a separate test property or DebugView. For sequence-aware page-load analysis, export the GA4 event data and group by `journey_id` and variant. High-cardinality `journey_id` is intended for exported event-level analysis, not as a GA4 standard-report custom dimension. GA4 does not itself supply the bespoke dashboard or CSV mentioned in the shared proposal; configure an exploration/report or build an authorized backend/reporting pipeline once the property and data exist.
