# Wicked Problems

[Open the interactive atlas](https://parallax-wicked-problems.vanawesome.chatgpt.site/) · [Read the field guide](app/Wicked-Problems-field-guide.pdf) · [Download the offline edition](https://parallax-wicked-problems.vanawesome.chatgpt.site/Wicked-Problems.zip)

Explore ten global challenges through interactive dependency maps, nine analytical lenses, and decisions that change with the evidence. The app runs in a browser with no account, backend, or API keys.

[![Wicked Problems showing a three-level climate dependency map, the ten global challenges and a chart of fossil CO₂ emissions.](docs/preview.png)](https://parallax-wicked-problems.vanawesome.chatgpt.site/)

## Try a case

A gas plant can burn less fuel each year and still win a new contract. What would the grid need to replace its last few hours of service?

1. [Trace the climate dependencies](https://parallax-wicked-problems.vanawesome.chatgpt.site/#atlas/0?view=flow). Choose **Orbit**, **Flow**, or **List**, then select a factor. Each case has five direct drivers, fifteen underlying conditions, and thirty upstream pressures. Ribbon width counts paths through the displayed levels.
2. [Start with the Lindy effect](https://parallax-wicked-problems.vanawesome.chatgpt.site/#case/0/1). Follow the nine lenses from persistence and selection through independent judgment, the few who won’t bend, organic behavior, value extraction, local knowledge, incentives, and long-term costs.
3. [Read the studies](https://parallax-wicked-problems.vanawesome.chatgpt.site/#case/0/evidence?study=2). Check the design and limits of each source before applying a finding to a different setting.
4. [Change the assumed finding](https://parallax-wicked-problems.vanawesome.chatgpt.site/#case/0/conclusion?if=2). Compare what to try first, which observation could overturn the recommendation, and where that condition appears on the map.

The network links are proposed mechanisms. The indicator series describe observed global trends. Scenarios use illustrative inputs and require local verification. See [data sources and interpretation](data/README.md).

## Run locally

Open [app/index.html](app/index.html) from a downloaded copy of the repository. It includes the fonts, charts, case text, and scripts. To use the PDF and ZIP links in the Export menu, serve the entire `app/` directory and visit [localhost:3000](http://localhost:3000/).

```sh
python -m http.server 3000 --bind 127.0.0.1 --directory app
```

**New analysis** creates a personal workspace. The browser stores edits locally when permitted. A different browser, domain, or file location can have a separate set of notes. Export a copy before clearing site data or changing devices. Shared links can include a selected case, factor, and scenario. They exclude personal answers.

## Build from source

The checked-in app is ready to use. For changes, use Python 3.12 and Node.js with npm. From the repository root, install the locked JavaScript dependencies and rebuild the standalone HTML.

```sh
npm ci
python build.py
```

The test suite and the PDF and ZIP generators also use Playwright, Chromium, and PyMuPDF. NumPy supports optional graph routing.

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python test.py
python bundle.py
```

On Windows, activate the environment with `.venv\Scripts\Activate.ps1` in PowerShell. If Chromium is already on your path, skip the browser download. Set `CHROMIUM_PATH` to select a specific executable.

The tests cover all ten cases, touch and keyboard use, saved notes, accessibility, chart geometry, and exports. The bundle command rebuilds the HTML, produces a 152-page field guide, and checks the offline ZIP, including 120 SVGs and 40 CSVs. The release files go in `app/`. Local copies and diagnostic screenshots go in the ignored `shared/` and `test-results/` folders.

## Edit the atlas

| Files | Purpose |
| --- | --- |
| [studio/cases/](studio/cases/) | Decisions, lens answers, research findings, alternative explanations, and conclusions |
| [studio/dossier.py](studio/dossier.py) and [references.json](studio/references.json) | Validate each case and match citations to the bibliography |
| [networks.txt](studio/networks.txt), [paths.js](studio/paths.js), and [curves.json](studio/curves.json) | Define dependencies, guided paths, and cached link coordinates |
| [questions.txt](studio/questions.txt), [figures.txt](studio/figures.txt), and [checks.txt](studio/checks.txt) | Supply the 270 prompts, chart labels, and local checks |
| [scale.txt](studio/scale.txt) and [overlap.txt](studio/overlap.txt) | Describe effects at scale and the order of decisions when several explanations fit |
| [base.css](studio/base.css), [map.css](studio/map.css), [report.css](studio/report.css), [figures.css](studio/figures.css), and [print.css](studio/print.css) | Set the look: colors and type first, then the atlas, the analysis, the drawings, and the printed guide |
| [studio/build.py](studio/build.py) and [template.html](studio/template.html) | Assemble the self-contained page from the CSS, JavaScript, data, fonts, and icons |
| [data/](data/) | Store the indicator snapshots used by the build |

Run `python studio/routing.py` before rebuilding if cross-branch connections change. Keep the legacy defaults in [cases.txt](cases.txt) and the storage key `parallax1` stable. The upgrade code uses them to distinguish untouched answers from personal edits.

Publishing a new build is separate from changing this repository. A static host can serve the three files in `app/` together. The existing public site remains at the link above.
