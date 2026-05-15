from pathlib import Path

for p in Path('.').rglob('*.html'):
    b = p.read_bytes()
    if b.startswith(b'\xef\xbb\xbf'):
        b = b[3:]
    if b.startswith(b'\xff\xfe') or b.startswith(b'\xfe\xff'):
        text = b.decode('utf-16')
    else:
        try:
            text = b.decode('utf-8')
        except UnicodeDecodeError:
            text = b.decode('gb18030')
    text = text.replace('云鸢科技', '天鸢实验室').replace('云鸢', '天鸢')
    p.write_bytes(text.encode('utf-8'))
    print(f'converted {p}')
