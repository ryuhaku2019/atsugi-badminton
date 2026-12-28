#!/bin/bash
# 用法: bash tools/run.sh 开始时间HH:MM "页面署名" "备注结尾"   在仓库根目录运行，先写好 raw.txt
set -e
python3 -c 'import reportlab' 2>/dev/null || pip install -q --break-system-packages reportlab
[ -d f/node_modules/@expo-google-fonts/noto-sans-jp ] || npm i --silent --prefix f @expo-google-fonts/noto-sans-sc @expo-google-fonts/noto-sans-jp
C=0; python3 tools/collect.py "$1" || C=$?
[ $C = 3 ] && { echo "RESULT: NONE 后备检查：前面那次已经更新好了，一切正常"; exit 0; }  # 接力2的后备会走到这里
[ $C = 0 ] || exit $C
git pull -q --rebase --autostash origin main
# 查询在定时任务的时间段（9 21点的0～45分）结束 = 定时，其他 = 手动。改了定时任务的时间，这里也要改
W=$(python3 -c "import json;s=json.load(open('data.json'))['stamp'];t=s[9:13];print(' 定时' if t[:2] in '09 21'.split() and t[2:]<='45' else ' 手动')")
python3 tools/build.py . "$2$W" "$3$W"
python3 tools/week.py || echo "注意：1周版没有生成（2个月版不受影响）"
python3 tools/stats.py || echo "注意：分析页没有更新（空位表不受影响）"
python3 tools/chan.py || echo "注意：chan.json 没有更新（空位表不受影响）"
python3 tools/booked.py || echo "注意：已预约没有整理（空位表不受影响）"  # 活动结束的在这里删掉
python3 tools/count.py || echo "注意：参加人数没有更新（空位表不受影响）"
git add chan.json booked stats week index.html results/*.pdf 厚木公民馆预定13馆_*.html
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "add $(python3 -c "import json;print(json.load(open('data.json'))['out'][:-4])")"
git push -q origin HEAD:main && echo "已上传 $(git log -1 --format=%h)"
