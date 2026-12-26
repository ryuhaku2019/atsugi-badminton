"""参加人数：读 count.txt（只有人数，没有名字），跟「已预约」逐项核对，全部吻合才记到 booked/auto.json。
count.txt：
时间 2026-12-26 15:50
12/26(土) 16:00〜19:00@厚木南公民館 | ✔ 3 | ✔带 5 | ? 5 | ?带 0
月日、星期、开始、结束、场馆有一项不同就不算。自己填了人数的，以自己填的为准（在 booked.py 里处理）"""
import re, json, sys, os, datetime as dt
sys.path.insert(0, os.path.dirname(__file__)); import booked
NOW = dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).replace(tzinfo=None); F = 'booked/auto.json'
def main():
    if not os.path.exists('count.txt'): return print('人数：没有 count.txt，跳过')
    L = [l.strip() for l in open('count.txt', encoding='utf-8') if l.strip()]; m = re.fullmatch(r'时间 (\d{4}-\d\d-\d\d \d\d:\d\d)', L[0]) if L else None
    if not m or not dt.timedelta(minutes=-5) < NOW - dt.datetime.strptime(m[1], '%Y-%m-%d %H:%M') < dt.timedelta(hours=1): return print('人数：count.txt 不是1小时内的，跳过')
    B = {(b['d'], b['s'], b['e'], b['v']): b for b in booked.load()}; A = json.load(open(F, encoding='utf-8')) if os.path.exists(F) else {}; n = 0
    for l in L[1:]:
        x = re.fullmatch(r'(\d{1,2})/(\d{1,2})\s*[（(](.)[)）]\s*(\d{1,2}):00\s*[〜～~-]\s*(\d{1,2}):00\s*[@＠]\s*(\S+?)(?:公民館)?\s*\|\s*✔\s*(\d+)\s*\|\s*✔带\s*(\d+)\s*\|\s*\?\s*(\d+)\s*\|\s*\?带\s*(\d+)', l)
        if not x: print(f'人数：格式不对，不算：{l}'); continue
        v = x[6].replace('緑ケ丘', '緑ヶ丘'); hit = [k for k in B if (int(k[0][5:7]), int(k[0][8:])) == (int(x[1]), int(x[2])) and '月火水木金土日'[dt.date.fromisoformat(k[0]).weekday()] == x[3] and k[1:] == (int(x[4]), int(x[5]), v)]
        if len(hit) != 1: print(f'人数：跟已预约不吻合，不算：{l}'); continue
        y, yb, q, qb = map(int, x.group(7, 8, 9, 10))
        if y + yb > 99 or q + qb > 99 or (yb and not y) or (qb and not q): print(f'人数：数字不对，不算：{l}'); continue
        A[booked.key(B[hit[0]])] = {'p': y + yb, 'q': q + qb, 't': m[1]}; n += 1; print(f'人数：{l.split("|")[0].strip()} → {y + yb}人({q + qb})')
    if n: json.dump(A, open(F, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True); booked.save()
if __name__ == '__main__': main()
