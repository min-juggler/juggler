"""モデルを当てる前に、生の数字をそのまま見る。

店ごと・機種ごとに、総ゲーム数と総ボーナス回数を足し上げて
「その店が実際に何分の1で回っていたか」を出す。
設定配分の推定と違って仮定がゼロなので、ここが信用できる土台になる。
"""
import json, glob, unicodedata
from collections import defaultdict

S = json.load(open('settings.json'))


def norm(n):
    return unicodedata.normalize('NFKC', n or '')


def table_for(n):
    n = norm(n)
    if 'アイム' in n:
        return 'ネオアイムジャグラーEX'
    if 'ミスター' in n:
        return 'ミスタージャグラー'
    return 'default'


def which_setting(rate, tbl, key):
    """実測の1/X が設定何に一番近いか（直線補間で「設定◯相当」を出す）"""
    t = S[tbl]
    pts = [(t[str(s)][key], s) for s in range(1, 7)]  # cutは設定が上がるほど小さい
    if rate >= pts[0][0]:
        return 1.0
    if rate <= pts[-1][0]:
        return 6.0
    for i in range(5):
        a, b = pts[i], pts[i + 1]
        if b[0] <= rate <= a[0]:
            f = (a[0] - rate) / (a[0] - b[0])
            return a[1] + f
    return 1.0


agg = defaultdict(lambda: defaultdict(float))
for f in sorted(glob.glob('20*.json')):
    h = json.load(open(f))
    recs = h.get('records', h)
    for day, rec in recs.items():
        for sid, store in (rec.get('stores') or {}).items():
            for m in store.get('machines', []):
                mn = m.get('machine_name')
                if 'ジャグラ' not in norm(mn):
                    continue
                tbl = table_for(mn)
                for s in m.get('stands', []):
                    g = s.get('games') or 0
                    if g < 3000:
                        continue
                    co = bool(s.get('combined_only'))
                    k = (store.get('name', sid), tbl, co)
                    a = agg[k]
                    a['G'] += g
                    a['n'] += 1
                    if co:
                        a['comb'] += s.get('total_bonus') or 0
                    else:
                        a['bb'] += s.get('bb') or 0
                        a['rb'] += s.get('rb') or 0

rows = []
for (store, tbl, co), a in agg.items():
    if a['n'] < 20:
        continue
    G = a['G']
    if co:
        comb = a['comb']
        rows.append((store, tbl, int(a['n']), int(G), None, None,
                     G / comb if comb else 0, None, None,
                     which_setting(G / comb, tbl, 'combined') if comb else 0))
    else:
        bb, rb = a['bb'], a['rb']
        comb = bb + rb
        rows.append((store, tbl, int(a['n']), int(G),
                     G / bb if bb else 0, G / rb if rb else 0,
                     G / comb if comb else 0,
                     which_setting(G / bb, tbl, 'bb') if bb else 0,
                     which_setting(G / rb, tbl, 'rb') if rb else 0,
                     which_setting(G / comb, tbl, 'combined') if comb else 0))

名 = {'default': 'マイジャグ/ゴーゴー等', 'ネオアイムジャグラーEX': 'アイム系', 'ミスタージャグラー': 'ミスター'}
print('店ごと・機種系統ごとの「実際に回っていた確率」（3000G以上の台日を合算）')
print()
print(f"{'店':<12}{'機種':<16}{'台日':>5}{'総G':>10}{'BB':>8}{'RB':>8}{'合算':>8}   相当設定(合算)")
print('-' * 86)
for r in sorted(rows, key=lambda x: (x[0], -x[3])):
    store, tbl, n, G, bbr, rbr, cr, sbb, srb, sc = r
    f = lambda v: f'1/{v:.0f}' if v else '  -  '
    print(f'{store:<12}{名[tbl]:<16}{n:>5}{G:>10,}{f(bbr):>8}{f(rbr):>8}{f(cr):>8}   設定{sc:.1f}相当'
          + (f'  (RBは設定{srb:.1f}相当)' if srb else ''))

print()
print('※「相当設定」= その数字が設定何番の理論値に一番近いか。店全体の平均なので、')
print('  高設定が混ざっていれば平均は上がる。平均が設定1〜2なら、高設定はほぼ入っていない。')
