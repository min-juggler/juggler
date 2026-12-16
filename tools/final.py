import json, glob, unicodedata
from collections import defaultdict
S=json.load(open('settings.json'))
norm=lambda n: unicodedata.normalize('NFKC', n or '')
def tbl_for(n):
    n=norm(n)
    return 'ネオアイムジャグラーEX' if 'アイム' in n else ('ミスタージャグラー' if 'ミスター' in n else 'default')

def gather(minG):
    agg=defaultdict(lambda: defaultdict(float))
    for f in sorted(glob.glob('20*.json')):
        recs=json.load(open(f)); recs=recs.get('records',recs)
        for day,rec in recs.items():
            for sid,store in (rec.get('stores') or {}).items():
                if sid=='mgm_yonezawa': continue           # 合算が壊れているので除外
                for m in store.get('machines',[]):
                    if 'ジャグラ' not in norm(m.get('machine_name')): continue
                    t=tbl_for(m.get('machine_name'))
                    for s in m.get('stands',[]):
                        g=s.get('games') or 0
                        if g<minG: continue
                        a=agg[(store.get('name',sid),t)]
                        a['G']+=g; a['n']+=1
                        if s.get('combined_only'): a['comb']+=s.get('total_bonus') or 0; a['co']=1
                        else: a['bb']+=s.get('bb') or 0; a['rb']+=s.get('rb') or 0
    return agg

def hi_share(rate_per_game, lo, hi):
    """観測頻度が「全部設定1」と「全部設定6」の間のどこにあるか＝高設定相当の割合"""
    return max(0.0, min(1.0, (rate_per_game-lo)/(hi-lo)))

for minG,label in [(0,'全台（しきい値なし＝店の実力）'), (3000,'3000G以上まで回された台だけ')]:
    print(f'### {label}')
    agg=gather(minG)
    for (store,t),a in sorted(agg.items()):
        if a['n']<20: continue
        G=a['G']; T=S[t]
        if a.get('co'):
            r=a['comb']/G; lo=1/T['1']['combined']; hi=1/T['6']['combined']; key='合算'
            shown=f"合算1/{G/a['comb']:.0f}"
        else:
            r=a['rb']/G;   lo=1/T['1']['rb'];       hi=1/T['6']['rb'];       key='RB'
            shown=f"BB1/{G/a['bb']:.0f} RB1/{G/a['rb']:.0f} 合算1/{G/(a['bb']+a['rb']):.0f}"
        x=hi_share(r,lo,hi)
        nm={'default':'マイ/ゴーゴー等','ネオアイムジャグラーEX':'アイム系','ミスタージャグラー':'ミスター'}[t]
        print(f'  {store:<11}{nm:<14}台日{int(a["n"]):>5}  {shown:<30} {key}基準で高設定相当 {x*100:4.1f}%')
    print()
