"""已预约的场地：把 booked/*.txt（一个文件一条）整理成 booked/list.json，网页从这里读。
格式：2026/12/26(土) 16:00-19:00 厚木南公民館 8人(6) ※备注（括号里是未定的人数；人数、备注可以没有）。
编辑过的存成新文件「…~2.txt」，同一场只留最新的，旧的在这里删掉。认不出的跳过，并写在 GitHub 的运行记录里"""
import re, json, glob, os, datetime as dt
HALLS = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split()
def read(t):
    t = ' '.join(t.split()).replace('緑ケ丘', '緑ヶ丘')
    m = re.match(r'(\d{4})/(\d{1,2})/(\d{1,2})(?:\s*[（(].[)）])?\s+(\d{1,2}):00-(\d{1,2}):00\s+(\S+?)(?:公民館)?(?:\s+(\d{1,3})人(?:\((\d{1,3})\))?)?(?:\s+※(.*))?$', t)
    if not m: raise ValueError('格式不对')
    d = dt.date(*map(int, m.group(1, 2, 3))); s, e, v = int(m[4]), int(m[5]), m[6]
    if v not in HALLS: raise ValueError(f'没有这个馆：{v}')
    if not 9 <= s < e <= 22: raise ValueError('时间要在9:00～22:00')
    return {'d': str(d), 's': s, 'e': e, 'v': v, 'p': int(m[7] or 0), 'q': int(m[8] or 0), 'n': (m[9] or '').strip()[:60]}
NOW = dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).replace(tzinfo=None)
def over(d, e): return dt.datetime.combine(dt.date.fromisoformat(d), dt.time(int(e))) <= NOW  # 活动结束了
def key(x): return f"{x['d']} {x['s']}-{x['e']} {x['v']}"
def load(clean=False):
    """每场只留最新的一条。没有自己填人数的，用 auto.json（調整さん）的，并记上 a=1"""
    L, new = [], {}; rev = lambda f: int((re.search(r'~(\d+)\.txt$', f) or [0, 1])[1])
    auto = json.load(open('booked/auto.json', encoding='utf-8')) if os.path.exists('booked/auto.json') else {}
    for f in sorted(glob.glob('booked/*.txt'), key=rev):
        try: x = {'f': os.path.basename(f), **read(open(f, encoding='utf-8').read())}
        except Exception as e: print(f'跳过 {f}：{e}'); continue
        k = key(x)
        if k in new:
            if clean: os.remove('booked/' + new[k]['f'])
            L.remove(new[k])
        if not x['p'] and not x['q'] and k in auto: x.update(p=auto[k]['p'], q=auto[k]['q'], a=1)
        new[k] = x; L.append(x)
    return sorted(L, key=lambda x: (x['d'], x['s'], x['v']))
def save():
    """活动已经结束的：预约文件和人数记录都删掉。正在进行的留着"""
    for f in glob.glob('booked/*.txt'):
        try: x = read(open(f, encoding='utf-8').read())
        except Exception: continue
        if over(x['d'], x['e']): os.remove(f); print(f'已结束，删除：{key(x)}')
    if os.path.exists(F := 'booked/auto.json'):
        A = json.load(open(F, encoding='utf-8')); B = {k: v for k, v in A.items() if not over(k[:10], k.split()[1].split('-')[1])}
        if A != B: json.dump(B, open(F, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    L = load(True); json.dump(L, open('booked/list.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(f'已预约 {len(L)}条')
if __name__ == '__main__': save()
