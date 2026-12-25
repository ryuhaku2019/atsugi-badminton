#!/bin/bash
# 用法: bash tools/run.sh 开始时间HH:MM "页面署名" "备注结尾"   在仓库根目录运行，先写好 raw.txt
set -e
python3 -c 'import reportlab' 2>/dev/null || pip install -q --break-system-packages reportlab
[ -d f/node_modules ] || npm i --silent --prefix f @expo-google-fonts/noto-sans-sc
python3 tools/collect.py "$1"
git pull -q --rebase --autostash origin main
python3 tools/build.py . "$2" "$3"
python3 tools/week.py || echo "注意：1周版没有生成（2个月版不受影响）"
git add week index.html results/*.pdf 厚木公民馆预定13馆_*.html
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "add $(python3 -c "import json;print(json.load(open('data.json'))['out'][:-4])")"
git push -q origin HEAD:main && echo "已上传 $(git log -1 --format=%h)"
