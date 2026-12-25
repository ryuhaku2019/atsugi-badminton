"""查询13馆空位（只查不订），写出 data.json"""
import json, re, sys, datetime as dt
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
V = {'厚木北公民館':'厚木北','厚木南公民館':'厚木南','依知北公民館':'依知北','依知南公民館':'依知南','睦合北公民館':'睦合北','睦合西公民館':'睦合西',
     '荻野公民館':'荻野','小鮎公民館':'小鮎','南毛利公民館':'南毛利','相川公民館':'相川','緑ヶ丘公民館':'緑ヶ丘','森の里公民館':'森の里','上荻野分館':'上荻野'}
now = lambda: dt.datetime.now(ZoneInfo('Asia/Tokyo'))
TABLE = """()=>{const t=[...document.querySelectorAll('table')].find(t=>t.offsetParent&&/0900-/.test(t.textContent));if(!t)return null;
return [...t.rows].map(r=>[...r.cells].map(c=>c.innerText.trim().replace(/\\s+/g,' ')))}"""
def run(p):
    b = p.chromium.launch(); g = b.new_page(locale='ja-JP', timezone_id='Asia/Tokyo', viewport={'width':1400,'height':1000}); g.set_default_timeout(30000)
    r = g.goto('https://www.shisetsu.net/yoyaku/', wait_until='domcontentloaded', timeout=60000); print('HTTP', r.status, g.title())
    g.get_by_placeholder('施設名・曜日などを入力').click()
    g.locator('select', has=g.locator('option', has_text='1ヵ月')).select_option(label='1ヵ月', force=True)
    g.locator('select', has=g.locator('option', has_text='バドミントン（公）')).select_option(label='バドミントン（公）', force=True)
    for d in '土日祝': g.get_by_text(d, exact=True).locator('visible=true').first.click()
    g.get_by_role('button', name='検索').click()
    out, header, closed = {}, None, None
    for full, v in V.items():
        g.get_by_role('button', name=full, exact=True).click()
        g.get_by_text('選択中の場所：'+full).wait_for()
        for _ in range(40):
            t = g.evaluate(TABLE)
            if t and len(t) == 14: break
            g.wait_for_timeout(500)
        assert t and len(t) == 14, f'{v}: 没读满13行'
        h = ' '.join(t[0]); assert all(len(r) == len(t[0]) for r in t), f'{v}: 格数不一致'
        assert [r[0][:4] for r in t[1:]] == [f'{x:02d}00' for x in range(9, 22)], f'{v}: 时间行不对'
        assert header in (None, h), f'{v}: 日期表头不一致'
        if header is None: header, closed = h, ' '.join(t[1])
        out[v] = [' '.join(r) for r in t[1:] if any(c.endswith('○') for c in r)]
        print(v, sum(c.endswith('○') for r in t[1:] for c in r), '个○（全日期）')
        g.get_by_role('button', name='場所を再選択').click()
        g.get_by_role('button', name='厚木北公民館', exact=True).wait_for()
    b.close(); return header, closed, out
s = now()
for i in range(2):
    try:
        with sync_playwright() as p: H, C, O = run(p)
        break
    except Exception as e:
        print('第%d次失败:' % (i+1), repr(e)[:600])
        if i: sys.exit(1)
e = now()
json.dump(dict(today=str(s.date()), time=f'{s:%H:%M}-{e:%H:%M}', stamp=f'{e:%Y%m%d-%H%M%S}', header=H, closed_row=C, venues=O), open('data.json','w'), ensure_ascii=False, indent=1)
print('查询用时', round((e-s).total_seconds()), '秒')
