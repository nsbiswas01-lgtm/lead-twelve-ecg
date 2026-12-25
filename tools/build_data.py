"""Build data/*.json from PTB-XL 1.0.3 (CC BY 4.0).

usage: python3 tools/build_data.py CACHE_DIR
Downloads each 500 Hz record, removes baseline drift (zero-phase 0.5 Hz high-pass),
limits to 100 Hz, resamples to 250 Hz and stores leads I, II, V1-V6 as int16 (5 uV steps).
The other four limb leads are arithmetic on I and II, so the page derives them.
Needs numpy and scipy."""
import base64, csv, json, os, sys, urllib.request
import numpy as np
from scipy.signal import butter, filtfilt, find_peaks

SRC = 'https://physionet-open.s3.amazonaws.com/ptb-xl/1.0.3/'
IDS = '''42 71 1214 543 2526 2758 16401 12986 16106 976 21533 9657 14009 10300 618 20248 12559 3723 6661
12899 13913 8075 296 61 7577 2184 4677 18093 763 79 3295 3306 532 12796 8868 8620 20243
46 4117 20 2993 19067 2940 8210 12627 1919 2131 5923 9557 19920 9743'''.split()
cache, out = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'data')
os.makedirs(cache, exist_ok=True); os.makedirs(out, exist_ok=True)

def get(url, path):
    if not os.path.exists(path):
        open(path, 'wb').write(urllib.request.urlopen(SRC + url, timeout=60).read())
    return path

rows = {r['ecg_id']: r for r in csv.DictReader(open(get('ptbxl_database.csv', cache + '/ptbxl_database.csv')))}
assert len({rows[i]['patient_id'] for i in IDS}) == len(IDS), 'one tracing per patient'
hp, lp = butter(2, .5 / 250, 'high'), butter(4, 100 / 250)
index = {}
for i in IDS:
    x = np.fromfile(get(rows[i]['filename_hr'] + '.dat', f'{cache}/{i}.dat'), '<i2').reshape(-1, 12) / 1000.
    end = 4950                      # the recorder pads the last 0.1 s
    x = x[:end]
    y = filtfilt(*lp, filtfilt(*hp, x, axis=0, padlen=1500), axis=0)
    e = np.abs(filtfilt(*butter(2, [5 / 250, 25 / 250], 'band'), x, axis=0)).sum(1)
    e = np.convolve(e, np.ones(40) / 40, 'same')
    pk, _ = find_peaks(e, height=np.percentile(e, 99) * .4, distance=130)
    rr = np.diff(pk) / 500
    use = pk[(pk > 150) & (pk < end - 260)]
    beat = np.median([y[p - 150:p + 250] - np.median(y[p - 60:p - 45], axis=0) for p in use], axis=0)[::4]
    keep = np.round(y[::2][:, [0, 1, 6, 7, 8, 9, 10, 11]] / .005).astype('<i2')
    r = rows[i]
    d = dict(id=int(i), age=int(float(r['age'])), sex='FM'[r['sex'] == '0'], hr=round(60 / rr.mean()),
             cv=round(float(rr.std() / rr.mean()), 3), n=len(keep), report=' '.join(r['report'].split()),
             beat=[[round(float(v), 2) for v in beat[:, k]] for k in range(12)],
             x=base64.b64encode(keep.tobytes()).decode())
    json.dump(d, open(f'{out}/{i}.json', 'w'), separators=(',', ':'))
    j = [round(float(np.median([y[p + 28:p + 32, k].mean() - np.median(y[p - 60:p - 45, k]) for p in use])), 2) for k in range(12)]
    index[i] = dict(age=d['age'], sex=d['sex'], hr=d['hr'])
    print(i, d['age'], d['sex'], d['hr'], d['cv'], len(pk), 'ST~J', j)
json.dump(index, open(out + '/index.json', 'w'), separators=(',', ':'))
