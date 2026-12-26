# Lead Twelve

Learn ECG on a live 12-lead screen, with a course built on 51 tracings from 51 real patients.

For each patient the learner marks the leads that prove it, names the finding, picks the next step and says how sure they are.

- `course.html`: the course. A first test of 8 ECGs, six units, spaced review, and a final test on 8 other patients
- `index.html`: the main site, a live drawn 12-lead screen with 3D leads, heart walls, axis wheel and look-alikes
- `js/course.js`: **all clinical content in one file**, ready for a clinician to review
- `js/app.js`: tracing viewer, calipers, scoring, review schedule
- `data/`: the tracings, one file per patient
- `tools/build_data.py`: rebuilds `data/` from the source dataset

Run it with `python3 -m http.server` and open http://localhost:8000. Opening the file directly will not work, because the page loads its tracings.

## Tracings

From PTB-XL 1.0.3 (Wagner et al., *Scientific Data* 2020, https://doi.org/10.1038/s41597-020-0495-6), licence CC BY 4.0, text in `data/PTB-XL-LICENSE.txt`. Changes: baseline drift removed, limited to 100 Hz, resampled to 250 Hz. Ages and sexes come from the dataset. The bedside stories are invented for teaching.

## Status

Not yet reviewed by a cardiologist. For learning only, not for patient care.
