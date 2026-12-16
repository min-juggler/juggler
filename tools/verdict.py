import json
S=json.load(open('settings.json'))
D=S['default']
print('■ もし本当に「設定6が4割、設定1が6割」入っていたら、ばらつき比はいくつになるか')
p1,p6=1/D['1']['rb'],1/D['6']['rb']
for share in (0.40,0.20,0.10,0.05):
    pbar=(1-share)*p1+share*p6
    var=share*(1-share)*(p6-p1)**2
    G=4000
    print(f'  設定6が{share*100:4.0f}% → ばらつき比 {1+G*var/pbar:.2f}')
print('  実測 … アイランド米沢 1.04 / ベガス米沢 1.02 / 成沢 0.86 / 天童 0.92')
print()
print('■ 実測1.04から逆算できる「設定のばらつき」')
G=4000; pbar=1/328
var=max(0.0,(1.04-1.0))*pbar/G
sd=var**0.5
print(f'  設定のSD = 設定1〜6の幅の {sd/(p6-p1)*100:.0f}%  = 約 {sd/(p6-p1)*5:.2f} 設定ぶん')
print()
print('■ 実測の平均が設定いくつ相当で、機械割はいくつか')
PAY={1:0.970,2:0.980,3:0.995,4:1.028,5:1.053,6:1.094}
def lvl(rate,key):
    pts=[(D[str(s)][key],s) for s in range(1,7)]
    if rate>=pts[0][0]: return 1.0
    if rate<=pts[-1][0]: return 6.0
    for i in range(5):
        a,b=pts[i],pts[i+1]
        if b[0]<=rate<=a[0]: return a[1]+(a[0]-rate)/(a[0]-b[0])
    return 1.0
for name,rate,key in [('アイランド米沢',328,'rb'),('ベガス米沢',346,'rb'),
                      ('ベガス成沢',146,'combined'),('ダイナム天童',153,'combined')]:
    L=lvl(rate,key)
    lo,hi=int(L),min(6,int(L)+1)
    pay=PAY[lo]+(PAY[hi]-PAY[lo])*(L-lo)
    mark='✅ ボーダー超え' if pay>=1.010 else '❌ ボーダー(101%)割れ'
    print(f'  {name:<8} 1/{rate:<4}({key})  設定{L:.1f}相当  機械割 {pay*100:.1f}%  {mark}')
print()
print('※ボーダー101%は持ちメダル遊技・交換率88〜89%前提（既存の計算のまま）')
