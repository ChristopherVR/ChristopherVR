# Building the profile

The root README links to animated SVGs on the `output` branch. Node 24 creates them with embedded fonts and CSS animations. Visitors need no scripts or external image services. The drawings respect reduced motion. The project cards and language section use narrower layouts on small screens.

## Local preview

From the repository root in PowerShell, run the offline regression test and build with your GitHub CLI account.

```powershell
node --test scripts/profile.test.mjs
$env:GITHUB_TOKEN = gh auth token --user ChristopherVR
try { node scripts/build.mjs ChristopherVR dist }
finally { Remove-Item Env:GITHUB_TOKEN }
Invoke-Item dist/preview.html
```

The test uses a temporary copy of the source. It exercises a quiet week, a change of pins, a new activity count, both colour schemes and repeat builds. A full build updates the project links between the two comment markers in the root README. It also writes a local preview next to the drawings. Use `?theme=light` or `?theme=dark` to override the browser theme.

| Variable | Effect |
| --- | --- |
| `PROFILE_DATA=.cache/data.json` | Save one GitHub response and reuse it for offline builds. Leave unset to fetch fresh data. |
| `PROFILE_NOW=2026-06-21T07:00:00Z` | Preview the sky at a different time. |
| `ONLY=hero,now,now-mobile` | Render only those images. Partial builds leave the README alone. |

## Automation

The [profile workflow](../.github/workflows/profile.yml) runs the regression test, builds with fresh GitHub data and publishes the drawings to `output`. If the project list changes it also commits the updated README. The schedule requests a run at 37 minutes past each hour. Actual start times vary. Changes to the scripts, assets, README or workflow on main also trigger builds. Manual runs and the `profile-refresh` repository event are supported. A project can send that event from its release workflow as shown in the workflow comments.

## Editing the page

- Write the introduction and additional project links in the root README. Leave the generated grid between the markers.
- Set the headline, stack, city, extra projects and hidden repositories in `profile.mjs`. The first feature is OOXML Office. Its five viewers and combined project statistics are drawn by `scenes/ooxml.mjs`.
- The Brisbane skyline in `scenes/hero.mjs` has one building per week, oldest on the left. Its height depends on contributions. The sky palette follows solar altitude at build time. The moon appears above the horizon at night with its calculated phase. Celestial positions are scaled to fit the illustration.
- The grid follows the account’s public pins, plus extras. A spare repository fills an odd row when possible. Projects with a renderer in `BESPOKE` in `scenes/cards.mjs` get custom artwork. Other projects show their own activity and language data.
- `scenes/now.mjs` compares the most recent seven days with earlier weeks on each repository's default branch. These counts include all contributors. The personal totals come from GitHub’s contribution calendar. The stacked bar in `scenes/overview.mjs` shows the top seven languages by bytes and groups the remainder under Other. The workstation illustration lives in `scenes/workspace.mjs`. Edit the grouped tool list in `profile.mjs`.
- The embedded fonts are Jersey 10, DM Sans and IBM Plex Mono. Licences are in `assets/fonts`. Run `tools/fonts.py` only to change the font subsets or metrics.
