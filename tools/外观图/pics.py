G='<rect y="132" width="320" height="18" fill="#d8cbb0"/>'
def win(x,y,w,h,n,gap,f='#5b7894',fr='#fff'):
    return ''.join(f'<rect x="{x+i*(w+gap)}" y="{y}" width="{w}" height="{h}" fill="{f}" stroke="{fr}" stroke-width="1.6"/><path d="M{x+i*(w+gap)+w/2} {y}v{h}" stroke="{fr}" stroke-width="1.2"/>' for i in range(n))
def tree(x,y,r): return f'<path d="M{x} {y}v{132-y}" stroke="#6d5a45" stroke-width="3"/><circle cx="{x}" cy="{y}" r="{r}" fill="#6f8a5e"/>'
R='#4a3b33'; R2='#5d4c42'; W='#f8f5ee'
ai=G+f'''
<rect x="140" y="60" width="44" height="32" fill="{W}"/><path d="M134 62l6-16h42l6 16z" fill="{R2}"/>
{tree(136,66,11)}
<rect x="12" y="62" width="114" height="70" fill="{W}"/><path d="M112 62L122 30 134 68v64h-22z" fill="#e6e1d6"/>
<path d="M2 64L24 28H122L112 64z" fill="{R}"/><path d="M122 28l14 42h-5L120 36z" fill="{R}"/>
{win(20,70,24,16,3,6)}
<path d="M4 98l6-9h114v9z" fill="{R2}"/>{win(20,104,24,18,3,6)}
<path d="M124 98l5-10h62l5 10z" fill="{R}"/><rect x="128" y="98" width="5" height="34" fill="{W}"/><rect x="186" y="98" width="5" height="34" fill="{W}"/><rect x="133" y="98" width="53" height="34" fill="#8c8273"/><path d="M133 132l12-20h29l12 20z" fill="#d8cbb0"/><rect x="145" y="104" width="29" height="8" fill="#e3edf3"/>
<rect x="206" y="90" width="100" height="42" fill="{W}"/><path d="M200 60h40v40h-34z" fill="{W}"/><rect x="196" y="74" width="18" height="58" fill="#ece7dc"/>
<path d="M200 34H284L316 98H214z" fill="{R}"/><path d="M200 34l-3 42 10 14 8 8z" fill="{R2}"/>
<path d="M222 56h62l12 30h-70z" fill="{W}"/><path d="M220 52h66l2 6h-68z" fill="{R2}"/>{win(230,64,16,16,3,3)}
{win(222,104,22,18,3,5)}
<path d="M98 14v84M116 14v84" stroke="#b9b3a7" stroke-width="2.200"/>
'''
O='#8c9465'; C='#bdbdb9'; C2='#a9a9a5'
mi=G+f'''
<path d="M2 132V74Q36 42 78 70V132z" fill="{C}"/><path d="M0 76Q36 38 80 69" fill="none" stroke="{O}" stroke-width="7"/><path d="M12 80q24-20 50-6v10H12z" fill="#5b7894" stroke="#fff" stroke-width="1.600"/><path d="M28 71v13M45 67v17" stroke="#fff" stroke-width="1.300"/>
<rect x="74" y="46" width="240" height="86" fill="{C}"/><rect x="74" y="86" width="240" height="6" fill="{C2}"/><rect x="190" y="50" width="7" height="82" fill="{C2}"/>
<rect x="70" y="36" width="248" height="13" fill="{O}"/><rect x="70" y="47" width="248" height="3" fill="#6d744c"/>
{win(84,58,20,20,4,5)}{win(206,58,20,20,4,5)}
{win(206,98,20,20,4,5)}{win(158,98,20,20,1,0)}
<path d="M30 104q50-14 104 0v5H30z" fill="#efece4" stroke="#8b8b87" stroke-width="1.500"/><path d="M40 108v24M124 108v24" stroke="#8b8b87" stroke-width="3"/><rect x="52" y="112" width="62" height="15" fill="#fdfbf4" stroke="#8b8b87"/><path d="M58 117h20M58 121h14M86 117h20M86 121h16" stroke="#8aa0b3" stroke-width="2"/>
<path d="M196 132q12-12 26-8 14-8 28 8z" fill="#6f8a5e"/>
'''
K='#7d7b80'; K2='#6a686e'; K3='#4b4a50'
rail=lambda y:''.join(f'<path d="M62 {y+i*3.2}h90" stroke="#c9c8cc" stroke-width="1.5"/>' for i in range(5))+f'<path d="M62 {y-1}v15M92 {y-1}v15M122 {y-1}v15" stroke="#c9c8cc" stroke-width="1.5"/>'
lamp=lambda y:''.join(f'<ellipse cx="{x}" cy="{y}" rx="5" ry="2" fill="#fff3c9"/>' for x in (77,107,137))
at=G+f'''
<path d="M10 40v92" stroke="#b9b3a7" stroke-width="2.2"/>
<rect x="60" y="24" width="94" height="108" fill="{K3}"/><path d="M56 18h100v8H56z" fill="{K2}"/>
{lamp(31)}<rect x="60" y="58" width="94" height="6" fill="#a3a1a6"/>{rail(44)}{lamp(69)}<rect x="60" y="94" width="94" height="6" fill="#a3a1a6"/>{rail(80)}{lamp(105)}
<rect x="22" y="84" width="44" height="17" fill="{K2}"/><rect x="28" y="101" width="6" height="31" fill="{K2}"/>
<rect x="152" y="14" width="158" height="118" fill="{K}"/><rect x="172" y="9" width="138" height="6" fill="{K2}"/><path d="M152 55h158M152 96h158M212 14v118" stroke="#737176" stroke-width="1"/>
<text x="231" y="29" font-size="9.5" fill="#e4e3e6" text-anchor="middle" font-family="Noto Sans CJK JP" letter-spacing=".6">厚木市立厚木北公民館</text>
<g fill="#5b86b4" stroke="#fff" stroke-width="1.8"><path d="M180 38h15v40h-15zM180 63h15M272 38h15v40h-15zM272 63h15"/></g>
<circle cx="236" cy="76" r="9" fill="#fff" stroke="#c9c8cc" stroke-width="1.6"/><path d="M236 70v6l4 3" stroke="#333" stroke-width="1.6" fill="none"/>
<rect x="182" y="108" width="52" height="24" fill="{K3}"/>
<path d="M50 132V66" stroke="#4f5b69" stroke-width="3"/><circle cx="50" cy="60" r="8" fill="#fff3c9"/><path d="M42 60a8 8 0 0 1 16 0z" fill="#4f5b69"/>
'''
S={'厚木北':(at,'深灰色方楼，左边是一层层走廊，墙上有圆钟'),'相川':(ai,'两栋深褐色斜屋顶，中间有通道'),'南毛利':(mi,'灰色两层楼，橄榄绿屋檐，左边圆弧屋顶')}

B='#5b7894'
def txt(x,y,s,sz=8,f='#6b675f'): return f'<text x="{x}" y="{y}" font-size="{sz}" fill="{f}" text-anchor="middle" font-family="Noto Sans CJK JP" letter-spacing=".4">{s}</text>'
def grid(x,y,w,h,nx,ny,f,c,sw=1.6):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}" stroke="{c}" stroke-width="{sw+.6}"/><path d="'+''.join(f'M{x+w*i/nx:.1f} {y}v{h}' for i in range(1,nx))+''.join(f'M{x} {y+h*j/ny:.1f}h{w}' for j in range(1,ny))+f'" fill="none" stroke="{c}" stroke-width="{sw}"/>'
pole=lambda *xs:f'<path d="'+''.join(f'M{x} 20v112' for x in xs)+'" stroke="#b9b3a7" stroke-width="2.2" fill="none"/>'
bush=lambda x,w,h=12,f='#6f8a5e':f'<path d="M{x} 132q{w*.1:.1f} -{h} {w*.33:.1f} -{h*.8:.1f}q{w*.17:.1f} -{h*.6:.1f} {w*.34:.1f} 0q{w*.23:.1f} -{h*.2:.1f} {w*.33:.1f} {h*.8:.1f}z" fill="{f}"/>'

ichikita=G+f'''
<path d="M0 132V14H34L88 52V132z" fill="#f8f5ee"/><path d="M30 10L92 53" stroke="#55565c" stroke-width="5" fill="none"/>{grid(4,34,46,24,3,2,B,'#fff')}
<path d="M242 132V60Q280 18 320 40V132z" fill="#f1ede3"/><path d="M240 62Q280 14 322 38" stroke="#5d6470" stroke-width="7" fill="none"/>
<rect x="34" y="84" width="236" height="48" fill="#ded7c8"/><rect x="0" y="92" width="26" height="30" fill="{B}" stroke="#fff" stroke-width="1.6"/>
<rect x="38" y="86" width="56" height="46" fill="#f3efe5"/><rect x="50" y="97" width="30" height="22" fill="{B}" stroke="#fff" stroke-width="1.6"/><path d="M65 97v22" stroke="#fff" stroke-width="1.4"/>
{grid(98,90,62,42,4,2,'#4c5d6c','#e9e5da')}{grid(184,90,44,42,3,2,'#4c5d6c','#e9e5da')}<rect x="234" y="96" width="28" height="20" fill="{B}" stroke="#fff" stroke-width="1.6"/>
<rect x="162" y="84" width="19" height="48" fill="#fbf9f3"/>
<path d="M18 66Q152 36 286 66V84Q152 98 18 84z" fill="#f3efe5"/><path d="M18 84Q152 98 286 84V88Q152 103 18 88z" fill="#a08a72"/>
{txt(134,70,'依知北地区市民センター',7.4)}{txt(134,80,'厚木市立依知北公民館',7.4)}
<path d="M138 132v-7h84v7z" fill="#a5623f"/><g fill="#c37fc0"><circle cx="146" cy="122" r="6"/><circle cx="158" cy="120" r="6"/><circle cx="171" cy="122" r="6"/><circle cx="184" cy="120" r="6"/><circle cx="197" cy="122" r="6"/><circle cx="211" cy="121" r="6"/></g>
'''
ichiminami=G+f'''
<path d="M12 132V62L34 34L78 18L122 34L144 62V132z" fill="#8d959b"/>
<path d="M28 88V58L42 41L78 28L114 41L128 58V88z" fill="#b9cdd8"/><path d="M42 41V88M60 34V88M78 28V88M96 34V88M114 41V88M28 58H128M34 73H128M42 44H114" stroke="#fff" stroke-width="1.6" fill="none"/>
<path d="M8 64L32 32L78 14L124 32L148 64" stroke="#3b3f46" stroke-width="6" fill="none"/>
<path d="M142 132V60L166 40H312V132z" fill="#9aa3a8"/><path d="M140 62L165 39H316" stroke="#3b3f46" stroke-width="4" fill="none"/>
{win(206,56,14,18,4,12)}
<rect x="4" y="90" width="314" height="7" fill="#3b3f46"/><path d="M30 90l6-6h122l6 6z" fill="#4a4f57"/><rect x="10" y="97" width="302" height="35" fill="#a9aba8"/>
<g fill="{B}" stroke="#fff" stroke-width="1.2"><rect x="58" y="103" width="6" height="18"/><rect x="92" y="103" width="6" height="18"/><rect x="126" y="103" width="6" height="18"/><rect x="160" y="103" width="6" height="18"/></g>
<rect x="206" y="101" width="40" height="31" fill="{B}" stroke="#fff" stroke-width="1.6"/><rect x="216" y="104" width="17" height="28" fill="#b9793f"/>
<path d="M72 97v35M268 97v35M296 97v35" stroke="#74797c" stroke-width="3"/>{pole(20,40)}
'''
E_='#cdb898'
cells=lambda y:''.join(f'<rect x="{18+i*19.5:.1f}" y="{y}" width="15" height="20" fill="#5a554d"/><rect x="{21+i*19.5:.1f}" y="{y+7}" width="9" height="13" fill="{B}"/>' for i in range(8))
atsuminami=G+f'''
<rect x="12" y="66" width="166" height="66" fill="{E_}"/><rect x="10" y="20" width="168" height="56" fill="#bdb8ad"/>{cells(26)}{cells(51)}
<path d="M150 20l10-9h36v9z" fill="#4b4d52"/>
{win(22,82,20,15,3,28)}<g fill="#4a4740"><rect x="22" y="106" width="32" height="26"/><rect x="66" y="106" width="32" height="26"/></g><g fill="#3558a8"><rect x="58" y="106" width="5" height="26"/><rect x="101" y="106" width="5" height="26"/><rect x="16" y="106" width="4" height="26"/></g>
<rect x="124" y="100" width="24" height="32" fill="#d9d7d0"/><rect x="150" y="104" width="22" height="28" fill="#6b4a35"/>
<rect x="174" y="8" width="134" height="124" fill="#d8c5a6"/><path d="M260 8h48v124h-48z" fill="#c9b390"/><rect x="246" y="16" width="16" height="9" fill="#8a857b"/><path d="M254 25v72" stroke="#a99a80" stroke-width="2.4"/>
<g fill="#fff"><circle cx="192" cy="42" r="2.6"/><circle cx="208" cy="40" r="2.6"/><circle cx="224" cy="38" r="2.6"/></g>
{grid(186,60,60,20,3,1,B,'#fff')}{grid(270,60,28,20,2,1,B,'#fff')}
<path d="M168 98h92v5h-92z" fill="#8f9290"/>{grid(184,106,60,18,4,1,B,'#fff')}{grid(270,106,28,18,2,1,B,'#fff')}
<rect x="250" y="106" width="9" height="26" fill="#3f78c0"/>{pole(112,120)}
'''
midori=G+f'''
<path d="M196 132V52Q256 18 304 56V132z" fill="#dfe2e4"/><path d="M194 53Q256 15 308 57" stroke="#a9b0b6" stroke-width="5" fill="none"/><path d="M196 70L270 104H196z" fill="#8b9098"/>
<rect x="8" y="18" width="190" height="114" fill="#8b9098"/><rect x="4" y="13" width="198" height="6" fill="#6f747c"/>
<path d="M84 19V96H18z" fill="#f1f1ec"/><rect x="8" y="96" width="78" height="36" fill="#d5d4cd"/><path d="M34 96v36M60 96v36" stroke="#b7b6af" stroke-width="1.4"/>
<path d="M8 56h190M8 96h190" stroke="#777c84" stroke-width="1.2"/>
{win(94,30,18,18,1,0)}{win(94,68,18,18,1,0)}
<g fill="#747a82"><rect x="118" y="10" width="24" height="13" rx="3"/><rect x="164" y="10" width="24" height="13" rx="3"/></g><path d="M130 23v109M176 23v109" stroke="#c9ccd0" stroke-width="4"/>
<g fill="{B}" stroke="#fff" stroke-width="1.4"><rect x="140" y="30" width="9" height="22"/><rect x="154" y="30" width="9" height="22"/><rect x="140" y="66" width="9" height="22"/><rect x="154" y="66" width="9" height="22"/><rect x="184" y="34" width="9" height="14"/><rect x="184" y="70" width="9" height="14"/></g>
<rect x="196" y="98" width="100" height="10" fill="#6f747c"/><rect x="206" y="108" width="84" height="24" fill="#59606a"/>
<rect x="126" y="114" width="112" height="18" fill="#e6e3d9"/><path d="M130 100h100l8 8H122z" fill="#d9b63a"/><path d="M130 108v6M232 108v6" stroke="#a88d2c" stroke-width="3"/><ellipse cx="184" cy="123" rx="28" ry="5" fill="#8c8878"/>
{pole(212,232)}{bush(20,60,12,'#8f6a4d')}
'''
O_='#c08a3e'; CC='#c3c0b8'
mori=G+f'''
<path d="M2 132V44Q70 0 140 52V132z" fill="{CC}"/><path d="M10 54V46Q70 10 130 52V58Q70 40 10 54z" fill="{O_}"/><path d="M0 46Q70-4 144 54" stroke="#4d4f55" stroke-width="5" fill="none"/>
<rect x="10" y="62" width="70" height="38" fill="{O_}"/><rect x="24" y="64" width="6" height="30" fill="#5c4426"/><rect x="84" y="62" width="34" height="34" fill="{B}" stroke="#e8e5dc" stroke-width="1.6"/><path d="M95 62v34M106 62v34" stroke="#e8e5dc" stroke-width="1.4"/>
<rect x="10" y="108" width="56" height="24" fill="#6a6d70"/><path d="M10 114h56M24 108v24M38 108v24M52 108v24" stroke="#b7b5ad" stroke-width="1.4"/><rect x="74" y="66" width="14" height="66" fill="#d2cfc6"/><rect x="94" y="106" width="34" height="26" fill="{O_}"/>
<path d="M140 132l26-34v34z" fill="#a9a69d"/>
<rect x="164" y="40" width="92" height="92" fill="{CC}"/><path d="M160 34h100v7H160z" fill="#4d4f55"/>
<g fill="{O_}"><rect x="170" y="46" width="36" height="24"/><rect x="214" y="46" width="36" height="24"/><rect x="170" y="76" width="36" height="22"/><rect x="214" y="76" width="36" height="22"/></g>
{win(173,47,30,16,2,14)}{win(173,77,30,14,2,14)}{grid(170,106,36,22,3,2,B,'#e8e5dc')}{grid(214,106,36,22,3,2,B,'#e8e5dc')}
<path d="M256 132V44Q284 14 312 44V132z" fill="{CC}"/><path d="M264 50V46Q284 26 304 46V50z" fill="{O_}"/><path d="M254 44Q284 11 314 44" stroke="#4d4f55" stroke-width="5" fill="none"/><rect x="272" y="54" width="36" height="52" fill="#6e2f2a"/><path d="M272 72h36M272 89h36" stroke="#8b4a42" stroke-width="1.4"/><rect x="261" y="56" width="10" height="48" fill="{B}"/><rect x="266" y="110" width="38" height="22" fill="#59606a"/>
{pole(262,276)}{bush(150,52,11)}
'''
K5='#ece4d0'
mutsukita=G+f'''
<rect x="6" y="30" width="16" height="102" fill="#ddd4be"/><rect x="246" y="56" width="68" height="76" fill="#e2dac6"/>
<rect x="16" y="10" width="234" height="96" fill="{K5}"/><path d="M42 10v18M68 10v18M94 10v18M120 10v18M146 10v18M172 10v18M198 10v18M224 10v18M16 22h234" stroke="#cfc6b0" stroke-width="1.1" fill="none"/>
{grid(28,28,212,54,9,6,'#5f7f94','#5a3436',1.8)}
{txt(92,91,'睦合北地区市民センター',7)}{txt(92,100,'厚木市立睦合北公民館',7)}
<rect x="16" y="106" width="234" height="26" fill="#4c4a48"/><rect x="24" y="108" width="196" height="6" fill="#d8cfba"/><rect x="16" y="106" width="12" height="26" fill="{K5}"/><rect x="146" y="108" width="12" height="24" fill="{K5}"/><rect x="234" y="106" width="16" height="26" fill="{K5}"/>
<rect x="226" y="112" width="88" height="20" fill="#f3eee0"/><path d="M226 118h88M226 125h88" stroke="#d2c9b5" stroke-width="1"/>
<path d="M262 132V34M250 40h24" stroke="#cfa98a" stroke-width="4" fill="none"/><g fill="#eef4f7" stroke="#8a95a0" stroke-width="1.4"><rect x="243" y="26" width="13" height="13" rx="3"/><rect x="268" y="26" width="13" height="13" rx="3"/></g>
<path d="M296 112V74" stroke="#6d5a45" stroke-width="4"/><g fill="#6f8a5e"><ellipse cx="288" cy="80" rx="15" ry="6"/><ellipse cx="303" cy="68" rx="14" ry="6"/><ellipse cx="292" cy="57" rx="11" ry="5"/></g>{bush(164,46,15)}{bush(196,36,10,'#8a4a44')}
'''
koayu=G+f'''
<path d="M120 70L220 44L268 24L320 40V80H120z" fill="#c3cede"/>
<path d="M226 80Q272 22 330 30V90H226z" fill="#e8edef"/><path d="M226 78Q272 20 330 28" stroke="#2f7a66" stroke-width="5" fill="none"/>
<rect x="0" y="50" width="204" height="82" fill="#c2bfb9"/><rect x="50" y="45" width="50" height="6" fill="#77756f"/><path d="M88 50v82M0 82h204" stroke="#aeaba4" stroke-width="1.3"/><rect y="118" width="204" height="14" fill="#a3a09a"/>
<rect x="62" y="96" width="13" height="11" fill="{B}" stroke="#fff" stroke-width="1.6"/><rect x="100" y="82" width="84" height="50" fill="#4a4a4a"/>{grid(105,90,60,36,6,4,'#9db4c0','#e8e5dc',1.4)}<rect x="168" y="92" width="13" height="40" fill="#2f3438"/>
<rect x="204" y="70" width="34" height="62" fill="#55524c"/><path d="M200 60a21 18 0 0 1 42 0z" fill="#7b6a5a"/><rect x="204" y="60" width="34" height="8" fill="#2f7a66"/><path d="M204 84L238 66V76L204 94z" fill="#c9994f"/>
<rect x="238" y="52" width="82" height="80" fill="#b5b2ac"/><rect x="238" y="52" width="14" height="80" fill="#d3d0c9"/>
<path d="M224 98Q270 62 318 98z" fill="#e6e4dc" stroke="#8b8b87" stroke-width="1.6"/><path d="M240 97Q271 72 302 97M256 97Q271 82 286 97" stroke="#a9a69f" stroke-width="1.3" fill="none"/><path d="M230 98v34M312 98v34" stroke="#8b8b87" stroke-width="3"/><rect x="236" y="112" width="84" height="20" fill="#a6a39c"/><rect x="258" y="115" width="24" height="12" fill="#3c3b38"/>{bush(284,36,11,'#96694a')}
<path d="M16 132V72Q16 54 34 54T52 72V132H36V82L30 132z" fill="#2f9a78"/><path d="M36 132V74Q36 58 44 57Q52 62 52 74V132z" fill="#2f62a8"/><circle cx="25" cy="72" r="8" fill="#fff" stroke="#d9d6cd" stroke-width="1.4"/><path d="M25 67v5l3 2" stroke="#333" stroke-width="1.4" fill="none"/>
'''
mutsunishi=G+f'''
<rect x="6" y="48" width="66" height="84" fill="#8f9195"/><rect x="66" y="42" width="78" height="90" fill="#e6dfd0"/><path d="M4 45h142" stroke="#b9b3a6" stroke-width="4"/>
<g fill="{B}"><rect x="16" y="66" width="6" height="16"/><rect x="32" y="66" width="6" height="16"/><rect x="48" y="66" width="6" height="16"/></g>
<circle cx="102" cy="58" r="6" fill="#fff" stroke="#a9a59b" stroke-width="1.4"/><path d="M102 54v4l3 2" stroke="#333" stroke-width="1.2" fill="none"/><rect x="124" y="66" width="13" height="13" fill="{B}" stroke="#fff" stroke-width="1.6"/>
<rect x="140" y="92" width="62" height="40" fill="{B}"/><path d="M152 92v40M164 92v40M176 92v40M188 92v40M140 104h62" stroke="#e8e5dc" stroke-width="1.5"/><rect x="72" y="86" width="134" height="7" fill="#d6cebd"/>
<path d="M150 72L206 28V96H150z" fill="#b3aea6"/><rect x="204" y="28" width="110" height="104" fill="#cfc9bd"/><path d="M144 88Q148 70 164 74L176 88z" fill="#8593a6"/><path d="M212 34h96v64h-96z" fill="#6c6e72"/><path d="M300 34h8v64l-8-6z" fill="#525459"/><path d="M212 62h96" stroke="#85878b" stroke-width="2"/><rect x="212" y="98" width="96" height="8" fill="#e6e1d6"/><rect x="212" y="106" width="96" height="26" fill="#aaa69d"/><path d="M236 106v26M260 106v26M284 106v26" stroke="#928e85" stroke-width="1.3"/>
<path d="M90 24v108" stroke="#cfd2d4" stroke-width="3"/>
<rect x="98" y="100" width="42" height="32" fill="#a39b8c"/><rect x="101" y="112" width="36" height="16" fill="#dfe3d6"/><path d="M119 112v16" stroke="#a39b8c"/><path d="M103 104h22M103 108h16" stroke="#3c3b38" stroke-width="1.6"/><rect x="129" y="102.500" width="7" height="7" fill="#222"/>{txt(132.5,108.300,'P',6,'#fff')}{bush(82,72,7,'#7c4a45')}
'''
S={'厚木北':(at,'深灰色方楼，一层层走廊，墙上有圆钟'),'厚木南':(atsuminami,'米色楼，左边是一格一格的凹窗'),'依知北':(ichikita,'白色楼，入口是圆弧大屋檐'),'依知南':(ichiminami,'左边是五角形屋顶的大玻璃墙'),'睦合北':(mutsukita,'整面大玻璃窗，深褐色窗格'),'睦合西':(mutsunishi,'右边是深灰色大方盒子，前面停车场'),'小鮎':(koayu,'门口有蓝绿色的钟塔'),'南毛利':(mi,'灰色两层楼，橄榄绿屋檐，左边圆弧屋顶'),'相川':(ai,'两栋深褐色斜屋顶，中间有通道'),'緑ヶ丘':(midori,'灰墙上有白色大三角，黄色雨棚'),'森の里':(mori,'土黄色墙，圆弧屋顶，两栋')}
T_='#a3968c'
ogi=G+f'''
<path d="M204 48L306 38V92H204z" fill="#8f857c"/><path d="M204 47L311 37" stroke="#4c4d59" stroke-width="4" fill="none"/><path d="M262 42v36M290 39v45" stroke="#7d736b" stroke-width="3" fill="none"/>
<rect x="26" y="62" width="16" height="20" fill="#8f837a"/><path d="M38 47L160 28L204 32V86H38z" fill="{T_}"/><path d="M34 47L160 26L210 31" stroke="#5a5a62" stroke-width="5" fill="none"/>
<path d="M42 49v36M70 45v40M98 41v44M126 37v48M154 33v52M180 33v30M200 34v26" stroke="#8a7d74" stroke-width="3.500" fill="none"/>
{grid(46,57,20,22,4,4,'#c9d6de','#fff',1.3)}{grid(74,54,20,25,4,4,'#c9d6de','#fff',1.3)}{grid(102,51,20,28,4,4,'#c9d6de','#fff',1.3)}{grid(130,47,20,32,4,4,'#c9d6de','#fff',1.3)}
<g fill="#e9e6df"><rect x="164" y="44" width="7" height="5"/><rect x="190" y="42" width="6" height="5"/></g>
<rect x="24" y="88" width="280" height="44" fill="#7a6e66"/><path d="M4 91L22 80H142L214 56H232L312 84V91z" fill="#4c4d59"/><path d="M138 86L214 59H231L306 86z" fill="#7d7d88"/><path d="M160 86L216 60M182 86L219 60M204 86L222 60M226 86L225 60M248 86L228 60M270 86L230 60M289 86L231 60" stroke="#62626d" stroke-width="1.1" fill="none"/>
<path d="M14 91v41M26 91v41M50 91v41M78 91v41M106 91v41M134 91v41M302 91v41" stroke="#4c4d59" stroke-width="2.600"/>
<g fill="{B}" stroke="#e8e5dc" stroke-width="1.5"><rect x="196" y="98" width="24" height="16"/><rect x="238" y="96" width="24" height="16"/><rect x="152" y="98" width="24" height="34"/></g><path d="M164 98v34M208 98v16M250 96v16" stroke="#e8e5dc" stroke-width="1.3"/>
<path d="M160 104L166 99H306L312 104V107H160z" fill="#d9d6cd"/><path d="M160 107H312" stroke="#a9a69f" stroke-width="1.6"/><path d="M164 107v25M194 107v25M226 107v25M258 107v25M290 107v25M309 107v25" stroke="#a9a69f" stroke-width="2.200"/>
<rect x="114" y="112" width="26" height="20" fill="#eeebe3"/><path d="M121 116v16M128 116v16M134 116v16" stroke="#c9c5bb" stroke-width="1.6"/>
<path d="M88 14v118M100 11v121" stroke="#d6d8da" stroke-width="2.400" fill="none"/>
{bush(36,38,8)}{bush(80,30,7,'#8f6a5d')}
<path d="M20 150l14-14M52 150l12-14M84 150l10-14M116 150l8-14M148 150l6-14M180 150l4-14" stroke="#f7f1e2" stroke-width="2.200"/>
'''
_o={}
for k,v in S.items():
    _o[k]=v
    if k=='小鮎': _o['荻野']=(ogi,'4扇白格子大窗，深色长屋檐，入口有长雨棚')
S=_o
vine=lambda x,w,y:f'<path d="M{x} 131V{y+4}Q{x+w*.25:.1f} {y-6} {x+w*.5:.1f} {y+1}Q{x+w*.8:.1f} {y-3} {x+w} {y+6}L{x+w+3} {y+16}L{x+w} 131z" fill="#6f8a5e"/>'
kami=G+f'''
<rect x="200" y="84" width="120" height="48" fill="#e9e3d2"/><path d="M186 56H320V88H214z" fill="#a3adb3"/><path d="M208 56l14 32M224 56l12 32M240 56l10 32M256 56l8 32M272 56l6 32M288 56l4 32M304 56l2 32" stroke="#8a949b" stroke-width="1.2" fill="none"/><path d="M212 88H320" stroke="#4d5864" stroke-width="3"/>
<path d="M200 78L236 80V132H200z" fill="#d8d1bf"/><g fill="{B}"><rect x="207" y="92" width="4" height="16"/><rect x="214" y="92" width="4" height="16"/><rect x="221" y="92" width="4" height="16"/></g>
<path d="M28 132V72L104 30L202 74V132z" fill="#f3eee0"/><path d="M190 66L236 80V88H202z" fill="#d8d1bf"/><path d="M28 70L104 26L202 68V79L104 42L28 80z" fill="#ddd5c1"/>
<rect x="28" y="110" width="174" height="22" fill="#a5adb3"/><path d="M28 121h174M52 110v22M76 110v22M140 110v22M164 110v22M188 110v22" stroke="#8f979d" stroke-width="1"/>
<path d="M4 82L104 25L238 81" stroke="#4d5864" stroke-width="7" fill="none" stroke-linejoin="round"/>
<g fill="{B}" stroke="#fff" stroke-width="1.2"><rect x="99" y="50" width="4.500" height="11"/><rect x="106" y="50" width="4.500" height="11"/></g><g fill="#5c5f63"><circle cx="50" cy="82" r="1.800"/><circle cx="59" cy="82" r="1.800"/></g>
<g fill="{B}" stroke="#fff" stroke-width="1.6"><rect x="42" y="92" width="13" height="18"/><rect x="68" y="92" width="13" height="18"/></g>
<rect x="88" y="84" width="46" height="48" fill="#ddd5c1"/><rect x="93" y="94" width="14" height="38" fill="#39403f"/>{grid(107,94,21,36,2,5,'#9db4c0','#fff',1.6)}<rect x="93" y="86" width="35" height="6" fill="{B}" stroke="#fff" stroke-width="1.2"/>
<path d="M64 81L76 65H143V81z" fill="#4d5864"/><path d="M78 73H136" stroke="#38424c" stroke-width="2"/>
{txt(169,95,'荻野公民館',7.6,'#4a4740')}{txt(169,104,'上荻野分館',7.6,'#4a4740')}
{vine(33,9,90)}{vine(57,10,94)}{vine(188,13,106)}
<path d="M88 132v-5h54v5z" fill="#d5d0c4"/><rect x="60" y="126" width="26" height="6" fill="#efece3"/><g fill="#d8705a"><circle cx="64" cy="124" r="3"/><circle cx="76" cy="124" r="3"/></g><g fill="#e7b84a"><circle cx="70" cy="123.500" r="3"/><circle cx="82" cy="124" r="3"/></g>
{bush(26,34,10)}
<rect x="244" y="98" width="19" height="34" fill="#c2413c"/><rect x="247" y="102" width="13" height="14" fill="#f0d9cf"/><rect x="247" y="120" width="13" height="5" fill="#8f2c29"/>
<path d="M284 132Q276 98 300 92Q316 88 324 100V132z" fill="#9a8a4c"/><path d="M288 132Q286 110 304 106Q316 104 324 112V132z" fill="#6f8a5e"/>
<path d="M228 6v126M272 7v125" stroke="#b9bec3" stroke-width="2.600"/><g fill="#8a9097"><circle cx="228" cy="6" r="2.200"/><circle cx="272" cy="7" r="2.200"/></g>
'''
_o={}
for k,v in S.items():
    _o[k]=v
    if k=='荻野': _o['上荻野']=(kami,'平房，人字形大屋顶，墙上爬着藤')
S=_o
def bare(x,y,s=1):
    return f'<path d="M{x} 128V{y}M{x} {y+26*s:.1f}l-{11*s:.1f} -{15*s:.1f}M{x} {y+26*s:.1f}l{11*s:.1f} -{16*s:.1f}M{x} {y+14*s:.1f}l-{7*s:.1f} -{12*s:.1f}M{x} {y+14*s:.1f}l{7*s:.1f} -{12*s:.1f}M{x-6*s:.1f} {y+18*s:.1f}l-{8*s:.1f} -{3*s:.1f}M{x+6*s:.1f} {y+17*s:.1f}l{8*s:.1f} -{4*s:.1f}" stroke="#8a7462" stroke-width="1.7" fill="none"/>'
DK='#3f4a55'
ai2=G+f'''
<rect x="156" y="68" width="38" height="24" fill="#ddd7ca"/><path d="M152 70L157 56H194V70z" fill="{R2}"/>
<g fill="#5f7a52"><circle cx="146" cy="76" r="9"/><circle cx="158" cy="72" r="10"/><circle cx="171" cy="77" r="9"/></g>
<rect x="4" y="58" width="114" height="74" fill="{W}"/><path d="M117 58L128 34L138 84V132H117z" fill="#e3ddd0"/><rect x="122" y="68" width="5" height="16" fill="{DK}"/><rect x="129" y="70" width="4" height="14" fill="{DK}"/>
<path d="M0 61L13 30H129L117 61z" fill="{R}"/><path d="M129 30L141 82" stroke="{R}" stroke-width="4.500"/><path d="M0 61H117" stroke="#d9d3c6" stroke-width="1.6"/>
{win(8,67,24,16,1,0,DK)}{win(40,67,32,16,1,0,DK)}{win(80,67,28,16,1,0,DK)}
<path d="M0 87H176L182 97H0z" fill="{R2}"/>
<g fill="{DK}"><rect x="10" y="103" width="26" height="20"/><rect x="44" y="103" width="26" height="20"/><rect x="92" y="103" width="24" height="29"/></g>
<rect x="126" y="97" width="46" height="35" fill="#6d665c"/><path d="M126 132L138 114H162L172 132z" fill="#d8cbb0"/><rect x="138" y="102" width="24" height="12" fill="#cfdbe2"/><path d="M124 97v35M174 97v35" stroke="{W}" stroke-width="4"/>
<path d="M198 82H318V132H198z" fill="{W}"/><path d="M191 42L199 86V96H192V58z" fill="#e3ddd0"/>
<path d="M190 40H285L320 80V86H201z" fill="{R}"/><path d="M190 40L201 86" stroke="{R2}" stroke-width="4"/>
<path d="M211 58H283L303 80H218z" fill="{W}"/><path d="M209 55H282L287 61H211z" fill="{R2}"/>{win(222,64,16,11,3,4,DK)}<path d="M217 77H300" stroke="#cfc8ba" stroke-width="2"/><path d="M290 66l10 13h-10z" fill="{DK}"/>
<path d="M200 86H320V95H205z" fill="{R2}"/>
<path d="M178 76H200L212 96V132H178z" fill="#efeadf"/>
{win(217,102,28,17,1,0,DK)}{win(253,102,24,17,1,0,DK)}{win(286,102,26,17,1,0,DK)}
<path d="M98 12v120M120 12v120" stroke="#c9ccce" stroke-width="2.200"/>
{bare(40,60,1.05)}{bare(250,62,1)}
<g fill="#5f7a52"><path d="M80 132V106Q88 90 96 106V132z"/><path d="M108 132V110Q115 96 122 110V132z"/><path d="M262 132V104Q276 88 290 104V132z"/></g>
<path d="M0 124h70v14H0z" fill="#e6e2d8"/><path d="M8 124v14M18 124v14M28 124v14M38 124v14M48 124v14M58 124v14" stroke="#cdc8bb" stroke-width="1.2"/><path d="M0 125q10-9 20-3 12-7 24-1 12-6 26 4z" fill="#6f8a5e"/>
<path d="M216 124H320v14H216z" fill="#e6e2d8"/><path d="M226 124v14M236 124v14M246 124v14M256 124v14M266 124v14M276 124v14M286 124v14M296 124v14M306 124v14" stroke="#cdc8bb" stroke-width="1.2"/><path d="M216 125q14-9 28-3 16-7 30-1 16-7 30-1 8-4 16 0v5z" fill="#6f8a5e"/>
<g fill="#a9a599"><rect x="72" y="108" width="17" height="31"/><rect x="195" y="108" width="18" height="31"/></g><g fill="#8f8b80"><rect x="70" y="106" width="21" height="4"/><rect x="193" y="106" width="22" height="4"/></g><rect x="198" y="114" width="12" height="9" fill="#4b4a46"/><rect x="76" y="114" width="9" height="13" fill="#c4c0b4"/>
<path d="M92 141H192M88 146H196M112 138l-6 12M132 138l-3 12M152 138v12M172 138l4 12" stroke="#c2b496" stroke-width="1"/>
'''
RD='#5a463b'; RL='#6f594c'
def rw(x,y,w,h,n=1):  # 圆角窗
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="#56697a" stroke="#fff" stroke-width="1.8"/>'+''.join(f'<path d="M{x+w*i/(n+1):.1f} {y+1}v{h-2}" stroke="#fff" stroke-width="1.4"/>' for i in range(1,n+1))
def rt(x,y,r,c='#7f9a6c',c2='#93ab7f'):  # 圆树
    return f'<path d="M{x} {y}V130" stroke="#8a7462" stroke-width="3" stroke-linecap="round"/><circle cx="{x-r*.5:.1f}" cy="{y+r*.25:.1f}" r="{r*.72:.1f}" fill="{c}"/><circle cx="{x+r*.55:.1f}" cy="{y+r*.2:.1f}" r="{r*.7:.1f}" fill="{c}"/><circle cx="{x}" cy="{y-r*.3:.1f}" r="{r*.8:.1f}" fill="{c2}"/>'
ai3=G+f'''
<rect x="156" y="66" width="38" height="26" fill="#e6e0d4"/><path d="M151 71Q157 66 160 58Q161 55 165 55H190Q196 55 196 60V71Q196 73 193 73H153Q149 73 151 71z" fill="{RL}"/>
<g fill="#7f9a6c"><circle cx="146" cy="78" r="9"/><circle cx="158" cy="74" r="10"/><circle cx="171" cy="79" r="9"/></g>
<rect x="6" y="56" width="132" height="76" rx="3" fill="{W}"/><path d="M112 58Q120 46 126 38Q133 56 137 76V132H112z" fill="#ebe5d9"/>{rw(121,68,9,15,0)}
<path d="M2 63Q-3 62 1 57Q10 47 15 34Q17 28 24 28H118Q126 28 129 34Q136 56 143 74Q145 79 140 80Q136 80 135 76Q130 60 124 46Q120 56 115 62Q113 64 109 64Q50 66 2 63z" fill="{RD}"/>
{rw(12,70,26,14)}{rw(46,70,26,14)}{rw(80,70,26,14)}
<path d="M2 90Q4 87 9 87H170Q178 87 182 93Q184 98 178 98H4Q-2 97 2 90z" fill="{RL}"/>
{rw(12,104,26,18)}{rw(46,104,26,18)}{rw(82,104,26,18)}
<path d="M124 132V108Q124 98 134 98H164Q174 98 174 108V132z" fill="#8a8072"/><path d="M130 132Q136 122 139 114H159Q162 122 168 132z" fill="#d8cbb0"/><path d="M139 114V110Q139 104 145 104H153Q159 104 159 110V114z" fill="#d7e3ea"/>
<path d="M176 132V82Q176 75 183 75H202Q210 84 212 98V132z" fill="#f1ece2"/>
<rect x="206" y="84" width="108" height="48" rx="3" fill="{W}"/>
<path d="M188 46Q187 39 195 39H276Q284 39 289 45Q301 62 317 80Q321 85 320 91Q319 96 312 96H214Q206 96 203 89Q193 66 188 46z" fill="{RD}"/>
<path d="M188 46Q187 39 195 39Q200 62 213 96Q206 96 203 89Q193 66 188 46z" fill="{RL}"/>
<path d="M216 61Q215 57 220 57H277Q282 57 285 61Q292 69 297 76Q300 81 294 81H228Q222 81 220 76z" fill="{W}"/><path d="M211 58Q211 53 217 53H277Q284 53 287 58Q288 61 284 61H215Q211 61 211 58z" fill="{RL}"/>
{rw(226,65,16,11)}{rw(247,65,16,11)}{rw(268,65,16,11)}
{rw(221,103,24,18)}{rw(251,103,24,18)}{rw(281,103,24,18)}
<path d="M98 13V132M112 13V132" stroke="#c9ccce" stroke-width="2.400" stroke-linecap="round"/>
{rt(62,106,11)}{rt(306,104,12)}
<rect x="-6" y="125" width="74" height="13" rx="6" fill="#ebe7dd"/><path d="M0 127Q6 116 17 120Q26 112 37 119Q50 114 58 127z" fill="#93ab7f"/>
<rect x="218" y="125" width="110" height="13" rx="6" fill="#ebe7dd"/><path d="M226 127Q232 116 244 120Q254 112 266 119Q278 112 290 119Q302 114 312 127z" fill="#93ab7f"/>
<rect x="73" y="109" width="16" height="30" rx="5" fill="#b9b4a7"/><rect x="195" y="109" width="16" height="30" rx="5" fill="#b9b4a7"/><rect x="198" y="115" width="10" height="8" rx="2" fill="#6b675f"/>
'''
S['相川']=(ai2,'两栋深褐色斜屋顶，中间有通道')
