"""各店の設定配分を、仮定ではなく観測データから推定する。

やり方: 各台日を「ホールの設定分布から1回引いたもの」とみなし、
混合比 pi(設定1..6) を EM で最尤推定する。事前分布は置かない(= 一様から出発)。

尤度: BB/RB内訳がある店は bb~Poisson(G/bb_cut), rb~Poisson(G/rb_cut) の積。
      合算しか無い店は total_bonus~Poisson(G/combined_cut)。
"""
import json, math, glob, re, sys
from collections import defaultdict

S = json.load(open('settings.json'))
SET = [1, 2, 3, 4, 5, 6]

import unicodedata


def norm(n):
    # 半角カタカナ(ｼﾞｬｸﾞﾗｰ)も全角(ジャグラー)も、濁点つきで正しく揃う
    return unicodedata.normalize('NFKC', n or '')


def is_juggler(n):
    return 'ジャグラ' in norm(n)


def table_for(n):
    n = norm(n)
    if 'アイム' in n or 'ｱｲﾑ' in n:
        return 'ネオアイムジャグラーEX', 'アイム'
    if 'ミスター' in n or 'ﾐｽﾀｰ' in n:
        return 'ミスタージャグラー', 'ミスター'
    if 'マイ' in n or 'ﾏｲ' in n:
        return 'default', 'マイジャグ'
    return 'default', 'その他(ゴーゴー等)'


def lpois(k, lam):
    if lam <= 0:
        return -1e9
    return k * math.log(lam) - lam - math.lgamma(k + 1)


def loglik(st, tbl, g, bb, rb, comb, combined_only):
    t = S[tbl][str(st)]
    if combined_only:
        return lpois(comb, g / t['combined'])
    return lpois(bb, g / t['bb']) + lpois(rb, g / t['rb'])


def collect(min_games):
    """[(店, 機種区分, [設定ごとの対数尤度])] を集める"""
    out = []
    for f in sorted(glob.glob('20*.json')):
        h = json.load(open(f))
        recs = h.get('records', h)
        for day, rec in recs.items():
            for sid, store in (rec.get('stores') or {}).items():
                for m in store.get('machines', []):
                    mn = m.get('machine_name')
                    if not is_juggler(mn):
                        continue
                    tbl, kind = table_for(mn)
                    for s in m.get('stands', []):
                        g = s.get('games') or 0
                        if g < min_games:
                            continue
                        co = bool(s.get('combined_only'))
                        bb, rb = s.get('bb') or 0, s.get('rb') or 0
                        comb = s.get('total_bonus') or 0
                        if co and comb <= 0:
                            continue
                        if (not co) and bb + rb <= 0:
                            continue
                        ll = [loglik(st, tbl, g, bb, rb, comb, co) for st in SET]
                        out.append((store.get('name', sid), kind, ll, g, bb, rb, comb, co))
    return out


def em(rows, iters=400):
    """混合比をEMで推定"""
    pi = [1 / 6] * 6
    for _ in range(iters):
        acc = [1e-9] * 6
        for r in rows:
            ll = r[2]
            w = [math.log(max(pi[i], 1e-12)) + ll[i] for i in range(6)]
            mx = max(w)
            e = [math.exp(x - mx) for x in w]
            tot = sum(e)
            for i in range(6):
                acc[i] += e[i] / tot
        tot = sum(acc)
        new = [a / tot for a in acc]
        if max(abs(new[i] - pi[i]) for i in range(6)) < 1e-9:
            pi = new
            break
        pi = new
    return pi


def show(title, rows):
    if len(rows) < 30:
        print(f'{title}: 台日{len(rows)}件 — 少なすぎるので出しません')
        return None
    pi = em(rows)
    hi = pi[4] + pi[5]
    p4 = pi[3] + pi[4] + pi[5]
    print(f'{title}  (台日 {len(rows)}件)')
    print('   ' + '  '.join(f'設定{SET[i]}:{pi[i]*100:5.1f}%' for i in range(6)))
    print(f'   → 設定5+6 = {hi*100:.1f}%   設定4以上 = {p4*100:.1f}%')
    return pi


if __name__ == '__main__':
    mg = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    rows = collect(mg)
    print(f'=== {mg}G以上の台日で推定 ===\n')
    show('【全店まとめ】', rows)
    print()
    byst = defaultdict(list)
    for r in rows:
        byst[r[0]].append(r)
    for st in sorted(byst, key=lambda x: -len(byst[x])):
        show('■ ' + st, byst[st])
    print()
    bykind = defaultdict(list)
    for r in rows:
        bykind[r[1]].append(r)
    for k in sorted(bykind, key=lambda x: -len(bykind[x])):
        show('◆ ' + k, bykind[k])
