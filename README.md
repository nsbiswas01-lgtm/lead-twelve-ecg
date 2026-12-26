# Lead Twelve ECG

ECG help at the bedside, a course from zero to advanced, and practice on real patients. Static site: no build, no account, no tracking.

## Pages
- `index.html`: home, learning path, practice rounds, progress
- `lab.html`: bedside helper, library of 81 findings, 3D leads, heart walls, axis, look-alikes, quiz
- `course.html`: sends old links to the course

## Where things live
- `js/course.js`: all clinical text for the real-patient course, in one file for review
- `lab.html`: clinical text for the library, lessons and bedside checks (`PA`, `LS`, `WQ`, `CALC`)
- `js/app.js`, `css/course.css`: course code and style. `js/site.js`, `css/site.css`: menu and search for every page
- `js/names.js`: search list. Rebuild with `node tools/build_names.js` after changing findings in `lab.html`
- `data/`: 51 real tracings from PTB-XL 1.0.3 (CC BY 4.0). Rebuild with `python3 tools/build_data.py CACHE_DIR`

## Run it
`python3 -m http.server`, then open http://localhost:8000. Opening the file directly will not work, because the pages load their tracings.

## Tracings
From PTB-XL 1.0.3 (Wagner et al., *Scientific Data* 2020, https://doi.org/10.1038/s41597-020-0495-6), licence CC BY 4.0, text in `data/PTB-XL-LICENSE.txt`. Changes: baseline drift removed, limited to 100 Hz, resampled to 250 Hz.

## Before clinical use
No cardiologist has reviewed this content yet. Patient stories are invented; tracings, ages and sexes are real. For learning, not for treating a patient.
