
from pics import S
from playwright.sync_api import sync_playwright
h='<meta charset=utf-8><style>body{margin:0;padding:24px;width:1100px;box-sizing:border-box;background:#f4ebdc;color:#1b2430;font-family:"Noto Sans CJK SC",sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:22px 28px}h2{margin:0 0 6px;font:700 26px "Noto Serif CJK SC",serif}svg{display:block;width:100%;background:#e3edf3;border-radius:6px}p{margin:6px 0 0;font-size:17px;color:#555}</style>'+''.join(f'<section><h2>{n}</h2><svg viewBox="0 0 320 150">{s}</svg><p>{t}</p></section>' for n,(s,t) in S.items())
open('/tmp/a.html','w').write(h)
with sync_playwright() as p:
    x=p.chromium.launch().new_page(viewport={'width':1100,'height':300},device_scale_factor=1.6); x.goto('file:///tmp/a.html'); x.wait_for_timeout(300); x.screenshot(path='/tmp/全馆简图.png',full_page=True)
