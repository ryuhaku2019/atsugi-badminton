"""已预约的场地：把 booked/*.txt（一个文件一条）整理成 booked/list.json，网页从这里读。
格式：2026/12/26(土) 16:00-19:00 厚木南公民館 ※备注（备注可以没有）。认不出的跳过，并写在 GitHub 的运行记录里"""
import re, json, glob, os, datetime as dt
HALLS = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split()
def read(t):
    t = ' '.join(t.split()).replace('緑ケ丘', '緑ヶ丘')
    m = re.match(r'(\d{4})/(\d{1,2})/(\d{1,2})(?:\s*[（(].[)）])?\s+(\d{1,2}):00-(\d{1,2}):00\s+(\S+?)(?:公民館)?(?:\s+※(.*))?$', t)
    if not m: raise ValueError('格式不对')
    d = dt.date(*map(int, m.group(1, 2, 3))); s, e, v = int(m[4]), int(m[5]), m[6]
    if v not in HALLS: raise ValueError(f'没有这个馆：{v}')
    if not 9 <= s < e <= 22: raise ValueError('时间要在9:00～22:00')
    return {'d': str(d), 's': s, 'e': e, 'v': v, 'n': (m[7] or '').strip()[:60]}
if __name__ == '__main__':
    L = []
    for f in sorted(glob.glob('booked/*.txt')):
        try: L.append({'f': os.path.basename(f), **read(open(f, encoding='utf-8').read())})
        except Exception as x: print(f'跳过 {f}：{x}')
    L.sort(key=lambda x: (x['d'], x['s'], x['v'])); json.dump(L, open('booked/list.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(f'{len(L)}条')
