import re,colorsys
from pics import S
GL={'#5b7894','#5f7f94','#4c5d6c','#9db4c0','#b9cdd8','#5b86b4'}
rgb=lambda c:[int((c[1:] if len(c)==7 else ''.join(k*2 for k in c[1:]))[i:i+2],16) for i in (0,2,4)]
hx=lambda r:'#%02x%02x%02x'%tuple(max(0,min(255,round(v))) for v in r)
lum=lambda c:(lambda r:(.3*r[0]+.59*r[1]+.11*r[2])/255)(rgb(c))
mix=lambda a,b,t:hx([x+(y-x)*t for x,y in zip(rgb(a),rgb(b))])
sub=lambda s,f:re.sub(r'#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b',lambda m:f(m[0]),s)
def duo(c):
    if c in GL: return '#174a7c'
    l=lum(c); return mix('#0f3357','#6f93b4',l/.6) if l<.6 else mix('#6f93b4','#fbf6ea',min(1,(l-.6)/.32))
def night(c):
    if c=='#d8cbb0': return '#1b2536'
    if c in GL: return '#ffd37a'
    return mix('#0f1830',mix(c,'#7f8fb5',.55),.18+.5*lum(c))
def soft(c):
    h,l,s=colorsys.rgb_to_hls(*[v/255 for v in rgb(c)]); return hx([v*255 for v in colorsys.hls_to_rgb(h,min(.96,l*.82+.13),min(1,s*1.35))])
def pop(c):
    if c in GL: return '#8fd0e8'
    h,l,s=colorsys.rgb_to_hls(*[v/255 for v in rgb(c)]); return hx([v*255 for v in colorsys.hls_to_rgb(h,min(.97,l*.85+.13),min(1,s*1.9))])
svg=lambda s,cls='',bg='#e3edf3',pre='':f'<svg class="{cls}" viewBox="0 0 320 150" style="background:{bg}">{pre}{s}</svg>'
F='<filter id="w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4.5" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.3 -.62" result="n"/><feComposite in="n" in2="d" operator="in" result="m"/><feMerge><feMergeNode in="d"/><feMergeNode in="m"/></feMerge></filter>'
stars='<g fill="#cdd6ea">'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x,y,r in((160,7,.9),(205,5,.7),(300,8,1),(8,10,.8),(110,6,.7)))+'</g>'
ST=[('1 彩色','颜色最像实物，最好认',lambda s:svg(s)),
('2 线稿','深蓝线条，干净，和网站很搭',lambda s:svg(s,'line','#fbf6ea')),
('3 双色','只用网站的深蓝和米色，最统一',lambda s:svg(sub(s,duo),'','#dfe7ec')),
('4 水彩','淡色，有手画的感觉',lambda s:svg(f'<g filter="url(#w)">{sub(s,soft)}</g>','','#f3f6f2')),
('5 漫画','粗黑边，颜色鲜艳',lambda s:svg(sub(s,pop),'pop','#d9f0f7')),
('6 夜景','晚上亮灯的样子',lambda s:svg(sub(s,night),'','#0f1830',stars))]
CSS='''.line *{fill:#fbf6ea!important;stroke:#174a7c!important;stroke-width:1.05!important}.line [fill=none]{fill:none!important}.line text{fill:#174a7c!important;stroke:none!important}
.pop *{stroke:#22262e!important;stroke-width:1.7!important;stroke-linejoin:round}.pop [fill=none]{fill:none!important}.pop text{stroke:none!important;fill:#22262e!important}'''
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    H=['依知北','緑ヶ丘','相川']
    base='<meta charset=utf-8><style>body{margin:0;padding:24px;box-sizing:border-box;width:1100px;background:#f4ebdc;color:#1b2430;font-family:"Noto Sans CJK SC",sans-serif}h2{margin:0 0 8px;font:700 26px "Noto Serif CJK SC",serif}h2 small{font:400 17px "Noto Sans CJK SC";color:#555;margin-left:14px}.r{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:24px}svg{display:block;width:100%;border-radius:6px}'+CSS+'</style><svg width=0 height=0 style="position:absolute">'+F+'</svg>'
    open('/tmp/s.html','w').write(base+''.join(f'<h2>{n}<small>{d}</small></h2><div class=r>{"".join(f(S[h][0]) for h in H)}</div>' for n,d,f in ST))
    with sync_playwright() as p:
        x=p.chromium.launch().new_page(viewport={'width':1100,'height':300},device_scale_factor=1.6); x.goto('file:///tmp/s.html'); x.wait_for_timeout(400); x.screenshot(path='/tmp/6套风格.png',full_page=True)
