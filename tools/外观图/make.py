"""从 pics.py 重新生成 pic/ 里的 13 张外观图。在仓库根目录运行：python3 tools/外观图/make.py
改了图以后，把 view.js 里图片网址的 ?v= 加1，不然手机会显示旧图。"""
import re, os, sys
from pics import S
for k, (s, _) in S.items():
    open(f'pic/{k}.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150"><rect width="320" height="150" fill="#e3edf3"/>'+re.sub(r'\s*\n\s*', '', s)+'</svg>\n')
print(len(S), '张')
