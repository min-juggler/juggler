import json, glob, unicodedata, math
from collections import defaultdict
S=json.load(open('settings.json'))
norm=lambda n: unicodedata.normalize('NFKC', n or '')
def tbl_for(n):
    n=norm(n)
    return 'ネオアイムジャグラーEX' if 'アイム' in n else ('ミスタージャグラー' if 'ミスター' in n else 'default')

rows=defaultdict(list)   # 店 -> [(G, R, tbl, 合算か)]
for f in sorted(glob.glob('20*.json')):
    recs=json.load(open(f)); recs=recs.get('records',recs)
    for day,rec in recs.items():
        for sid,store in (rec.get('stores') or {}).items():
            if sid=='mgm_yonezawa': continue
            for m in store.get('machines',[]):
                if 'ジャグラ' not in norm(m.get('machine_name')): continue
                t=tbl_for(m.get('machine_name'))
                for s in m.get('stands',[]):
                    g=s.get('games') or 0
                    if g<2000: continue
                    co=bool(s.get('combined_only'))
                    R=(s.get('total_bonus') or 0) if co else (s.get('rb') or 0)
                    if R<=0: continue
                    rows[store.get('name',sid)].append((g,R,t,co))

print('ばらつき検定：全台が同じ設定なら「ばらつき比」は 1.0 になる。')
print('1.0 より大きいほど、台ごとに設定が違う＝狙う意味がある。')
print()
for store,rs in sorted(rows.items(), key=lambda x:-len(x[1])):
    if len(rs)<50: continue
    G=sum(r[0] for r in rs); R=sum(r[1] for r in rs)
    p=R/G
    chi=sum((r[1]-r[0]*p)**2/(r[0]*p) for r in rs)
    df=len(rs)-1
    ratio=chi/df
    # 過分散から「設定の幅」を逆算：Var(R)=Gp+ (G*sd_p)^2  →  sd_p
    gbar=G/len(rs)
    extra=max(0.0,(ratio-1.0))*gbar*p      # = (G*sd_p)^2/G = G*sd_p^2 の平均
    sd_p=math.sqrt(max(0.0,extra/gbar))
    co=rs[0][3]; t=rs[0][2]; key='combined' if co else 'rb'
    T=S[t]
    # sd を「設定いくつぶんの幅か」に直す
    span=1/T['6'][key]-1/T['1'][key]
    print(f'{store:<12} 台日{len(rs):>5}  実測1/{1/p:.0f}  ばらつき比 {ratio:.2f}'
          f'   設定の幅(SD) = 設定{sd_p/span*5:.1f}個ぶん')
