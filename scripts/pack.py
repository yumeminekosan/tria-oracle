"""Package a reproducible corpus, then read back every volume in both formats."""
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

out = Path(__file__).resolve().parents[1] / 'dist'
src = out / 'Tria_Oracle_v0.21_corpus'
target = src.with_name(src.name + '.zip')
index = json.loads((src / 'index.json').read_text('utf8'))
paths = ['index.txt', 'index.json', 'nine-scenes.json']
paths.extend(v[k] for v in index['volumes'] for k in ('txt','json'))
with ZipFile(target, 'w') as z:
    for name in paths:
        info = ZipInfo(name, date_time=(2026,12,29,0,0,0))
        info.external_attr = 0o100644 << 16
        z.writestr(info,(src / name).read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile(target) as z:
    if len(z.infolist()) != 3083 or json.loads(z.read('index.json')) != index:
        raise ValueError('文件清单不一致')
    z.read('index.txt')
    json.loads(z.read('nine-scenes.json'))
    for v in index['volumes']:
        book = json.loads(z.read(v['json']))
        plain = z.read(v['txt']).decode('utf-8-sig')
        if book['group'] != v['group'] or len(book['oracles']) != 81:
            raise ValueError(v['group'])
        for row in book['oracles']:
            if len(row['readings']) != 2 or any(s not in plain for s in (
                    row['id'], row['question'], row['title'], *(r['text'] for r in row['readings']))):
                raise ValueError(row['id'])
print(target.name, target.stat().st_size, 'bytes · 1540 pairs of TXT and JSON files verified')
