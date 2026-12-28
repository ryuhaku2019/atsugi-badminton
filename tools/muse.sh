#!/bin/bash
# GitHub 自动运行：data/ 里有新数据时生成 2个月版和1周版。不打开预约网站。
B=${1:-main}; R=data/结果.txt
G() { git -c user.name=github-actions -c user.email=41898282+github-actions[bot]@users.noreply.github.com "$@"; }
for i in 1 2 3; do
  git fetch -q origin "$B" && git reset -q --hard "origin/$B"; rm -f data.json state.json note.json
  F=$(ls data/2*.txt 2>/dev/null | sort | tail -1); [ -n "$F" ] || { echo 没有数据; exit 0; }
  O=$(python3 tools/muse.py "$F" 2>&1); C=$?; echo "$O"
  if [ $C = 0 ]; then
    W=$(python3 -c "import json;print(json.load(open('data.json'))['src'])")
    if P=$(python3 tools/build.py . "Muse $W" "by Muse $W" 2>&1 && python3 tools/week.py 2>&1); then
      python3 tools/stats.py || echo 分析页没有更新
      python3 tools/chan.py || echo chan.json 没有更新
      python3 tools/booked.py || echo 已预约没有整理  # 活动结束的在这里删掉
      echo "$P"; O="成功：两个版本都已更新
$(echo "$P" | sed -n 's/^NOTE: //p' | head -1)"; git add chan.json booked stats week index.html results/*.pdf 厚木公民馆预定13馆_*.html
    else echo "$P"; git reset -q --hard "origin/$B"; git clean -qfd -- . ':!f'; C=1; O="没有更新页面，生成程序出错，请告诉 Claude：
$(echo "$P" | tail -3)"; fi
  fi
  printf '%s\n%s\n处理时间 %s（日本时间）\n' "$F" "$O" "$(TZ=Asia/Tokyo date '+%F %H:%M')" > $R; git add $R
  G commit -qm "$([ $C = 0 ] && echo "add 自动生成" || echo "数据处理结果") $(basename "$F" .txt)" && git push -q origin "HEAD:$B" && { [ $C = 1 ] && exit 1; exit 0; }
  sleep 5
done
echo 三次都没能上传; exit 1
