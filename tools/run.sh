#!/bin/bash
# 用法: bash tools/run.sh 开始时间HH:MM "页面署名" "备注结尾"   在仓库根目录运行，先写好 raw.txt
set -e
python3 -c 'import reportlab' 2>/dev/null || pip install -q --break-system-packages reportlab
[ -d f/node_modules/@expo-google-fonts/noto-sans-jp ] || npm i --silent --prefix f @expo-google-fonts/noto-sans-sc @expo-google-fonts/noto-sans-jp
python3 tools/collect.py "$1"
git pull -q --rebase --autostash origin main
# 查询在定时任务的时间段（9 12 15 18 21点的0～35分）结束 = 定时，其他 = 手动。改了定时任务的时间，这里也要改
W=$(python3 -c "import json;s=json.load(open('data.json'))['stamp'];t=s[9:13];print(' 定时' if (t[:2] in '09 12 15 18 21'.split() and s[:11]!='20261225-18' or s[:11]=='20261225-19') and t[2:]<='35' else ' 手动')")
python3 tools/build.py . "$2$W" "$3$W"
python3 tools/week.py || echo "注意：1周版没有生成（2个月版不受影响）"
python3 tools/stats.py || echo "注意：分析页没有更新（空位表不受影响）"
git add stats week index.html results/*.pdf 厚木公民馆预定13馆_*.html
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "add $(python3 -c "import json;print(json.load(open('data.json'))['out'][:-4])")"
git push -q origin HEAD:main && echo "已上传 $(git log -1 --format=%h)"
