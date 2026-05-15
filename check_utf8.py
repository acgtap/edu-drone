from pathlib import Path

bad = False
for p in list(Path('.').rglob('*.html')) + [Path('sitemap.xml')]:
    b = p.read_bytes()
    try:
        text = b.decode('utf-8')
        status = 'UTF-8 OK'
    except UnicodeDecodeError as exc:
        bad = True
        text = ''
        status = f'UTF-8 FAIL: {exc}'
    markers = []
    if b.startswith(b'\xef\xbb\xbf'):
        markers.append('BOM')
    if '\ufffd' in text:
        markers.append('U+FFFD')
    if '????' in text:
        markers.append('????')
    if '云鸢' in text:
        markers.append('旧品牌')
    if markers:
        bad = True
    print(f'{p}\t{b[:3].hex()}\t{status}\t{",".join(markers) if markers else "clean"}')
raise SystemExit(1 if bad else 0)
