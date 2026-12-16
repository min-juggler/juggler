#!/usr/bin/env python3
"""P'sCUBE系2店(ベガスベガス成沢店 / MGM米沢店)の台データを自動収集する。

【なぜこの2店だけなのか 2026-12-14】
データ元は3系統あるが、無人で取りにいってよいのはP'sCUBEだけ。

  P'sCUBE (www.pscube.jp)   : robots.txt が "User-agent: * / Allow: /"。
                              Content-Signal も use=reference で参照利用は許可。
                              ゲートも captcha も無し。 → ここだけ自動化する。
  テラモバ (*.teramoba2.com) : robots.txt が Disallow: /*/standlist_slot/ 等、
                              データのあるパスそのものを拒否。さらにアクセス前に
                              利用規約の同意ページが挟まり、その規約本文に
                              「スクレイピングと判断し…不当にデータを収集する行為」
                              の禁止が明記されている。 → 自動化しない。
  ダイナム (www.dynam-data.jp): nc-captcha.php による bot ゲートあり。
                              captcha は破る対象ではなく「自動アクセスお断り」の
                              意思表示。 → 自動化しない。

テラモバとダイナムは今まで通り、ブックマークレットを人が押して取る。

【取得の流れ】
  ① nc-m03-001.php?cd_ps=2&dt=YYYYMMDD  → 機種一覧 Ki[]
  ② nc-m05-003.php?<機種クエリ>          → その機種の台一覧 Dai[]
  Dai[] の各台は D0(当日)〜Dn(n日前) を持つ。保持日数は店で違う:
     成沢 D0〜D6 (7日) / MGM D0〜D2 (3日)
  toku* の番号の意味は TOKU_MEANING を見ること。成沢は合算、MGMはBIGのみ。

【自己修復】
毎回「その店が保持している全日分」を取り直して履歴にマージする。
1日落ちても、保持期間内に次が回れば穴は自動で埋まる。
"""

import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

JST = timezone(timedelta(hours=9))

BASE = "https://www.pscube.jp"
SEG = "dedamajyoho-P-townDMMpachi"

HALLS = [
    {"hall": "c721220", "sid": "vegas_narusawa", "name": "ベガスベガス成沢店"},
    {"hall": "c741309", "sid": "mgm_yonezawa", "name": "MGM米沢店"},
]

# ブラウザのふりはしない。素性の分かる名前で、ゆっくり取る。
UA = "juggler-data-collector/1.0 (personal stats tool; low volume; contact via repository issues)"
REQ_INTERVAL = 1.5          # 1リクエストあたり最低これだけ空ける(秒)
TIMEOUT = 30

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORES_PATH = os.path.join(ROOT, "docs", "data", "stores.json")
HISTORY_DIR = os.path.join(ROOT, "docs", "data", "history")

_last_req = [0.0]


def get(url):
    wait = REQ_INTERVAL - (time.time() - _last_req[0])
    if wait > 0:
        time.sleep(wait)
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "ja",
    })
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            body = r.read().decode("utf-8", "replace")
    finally:
        _last_req[0] = time.time()
    return body


def get_json(url):
    t = get(url)
    if not t.lstrip().startswith("{"):
        raise ValueError("JSONではない応答 (先頭: %r)" % t[:60])
    return json.loads(t)


# toku* の番号が何を指すかは表示テンプレート(nc-v05-0xx.php)に定義されている。
# 2026-12-16 に実物から確認:
#     toku0 = 合成確率 / toku1 = BIG / toku4 = AT/ART / toku5 = REG
# 店によって公開している列が違う。ジャグラーについては:
#     成沢(nc-v05-011) = toku0 だけ → 合算が取れる
#     MGM (nc-v05-001) = toku1 だけ → BIGしか取れない
# 以前は「ratio を持つ最初の toku」を拾っていたため、MGMのBIGを合算として
# 記録してしまっていた(10月から12月まで。1/250前後という有り得ない合算値になる)。
# 番号は意味で引くこと。知らない番号が来たら黙って拾わない。
TOKU_MEANING = {"toku0": "combined", "toku1": "bb", "toku5": "rb"}


def read_bonus(day):
    """その台日から取れるボーナス情報を {種類: {count, ratio}} で返す。"""
    out = {}
    if not isinstance(day, dict):
        return out
    for k, v in day.items():
        if not (re.fullmatch(r"toku\d+", k) and isinstance(v, dict) and "ratio" in v):
            continue
        kind = TOKU_MEANING.get(k)
        if kind:
            out[kind] = v
    return out


def day_keys(dai):
    """その台が実際に持っている D0..Dn を昇順で返す。"""
    ks = []
    for k in dai:
        m = re.fullmatch(r"D(\d)", k)
        if m and dai[k]:
            ks.append((int(m.group(1)), k))
    return [k for _, k in sorted(ks)]


def normalize_rack(v):
    r = str(v or "?")
    # 0501 のようなゼロ詰めは既存データに合わせて 501 にする
    if re.fullmatch(r"0\d{3,4}", r):
        r = str(int(r))
    return r


def collect_hall(hall, sid, name):
    """1店ぶん取得して {data_date: {name, machines:[...]}} を返す。"""
    cgi = "%s/%s/%s/cgi-bin" % (BASE, SEG, hall)
    today = datetime.now(JST).strftime("%Y%m%d")

    ki = get_json("%s/nc-m03-001.php?cd_ps=2&dt=%s" % (cgi, today)).get("Ki", [])
    jug = [k for k in ki if re.search(r"ｼﾞｬｸﾞﾗｰ|ジャグラー", k.get("nmk_kisyu") or "")]
    if not jug:
        raise RuntimeError("ジャグラー機種が0件 (全%d機種)" % len(ki))

    # data_date -> machine_name -> [stand, ...]
    by_date = {}

    for k in jug:
        mname = k.get("nmk_kisyu") or "不明"
        php = k.get("php") or ""
        qs = php[php.index("?"):] if "?" in php else "?cd_ps=2"
        try:
            dais = get_json("%s/nc-m05-003.php%s" % (cgi, qs)).get("Dai", [])
        except Exception as e:
            print("    ! %s の台データ取得に失敗: %s" % (mname, e), file=sys.stderr)
            continue

        for dai in dais:
            for dk in day_keys(dai):
                day = dai[dk]
                ymd = str(day.get("YMD_biz") or "")
                if len(ymd) != 8:
                    continue
                date = "%s-%s-%s" % (ymd[:4], ymd[4:6], ymd[6:8])
                b = read_bonus(day)

                def num(kind, field):
                    try:
                        return float((b.get(kind) or {}).get(field) or 0)
                    except (TypeError, ValueError):
                        return 0.0

                # count × ratio は、どの種類で計算しても総ゲーム数になる。
                games = 0
                for kind in ("combined", "bb", "rb"):
                    c, r = num(kind, "count"), num(kind, "ratio")
                    if c > 0 and r > 0:
                        games = round(c * r)
                        break

                rec = {
                    "rack_no": normalize_rack(day.get("cd_dai")),
                    "machine_name": mname,
                    "games": games,
                    "bb": int(num("bb", "count")),
                    "rb": int(num("rb", "count")),
                    "diff": 0,
                }
                if "combined" in b:
                    rec["total_bonus"] = int(num("combined", "count"))
                    rec["combined_prob"] = num("combined", "ratio")
                    rec["combined_only"] = True
                elif "bb" in b and "rb" not in b:
                    # BIGしか公開していない店(MGM)。合算のふりをさせない。
                    # BIGだけでは設定1と設定6の分離度が0.77σしかなく、
                    # 5000回してもまず見分けられないので、アプリ側で順位付けから外す。
                    rec["bb_prob"] = num("bb", "ratio")
                    rec["bb_only"] = True
                by_date.setdefault(date, {}).setdefault(mname, []).append(rec)

    now = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    out = {}
    for date, mmap in by_date.items():
        out[date] = {
            "name": name,
            "machines": [{"machine_name": m, "count": len(s), "stands": s}
                         for m, s in sorted(mmap.items())],
            "fetched_at": now,
            "data_date": date,
        }
    return out


def load_json(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def save_json(path, data):
    """ブックマークレット側(bookmarklet_code.js:372)と同じ書式で書く。
    history は圧縮、それ以外はインデント2。揃えないと毎回ファイル全体が差分になる。"""
    compact = "history" in path
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        if compact:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        else:
            json.dump(data, f, ensure_ascii=False, indent=2)
    os.replace(tmp, path)


def same_data(a, b):
    """fetched_at(実行のたびに変わる)を除いて中身が同じか見る。
    これを見ないと、データに変化が無くても毎回コミットが積まれてしまう。"""
    if a is None or b is None:
        return False
    strip = lambda d: {k: v for k, v in d.items() if k != "fetched_at"}
    return strip(a) == strip(b)


def live_stands(store):
    """G数が入っている台の数。中身の薄いスナップショットで上書きしないための判定に使う。"""
    return sum(1 for m in store.get("machines", [])
               for s in m.get("stands", []) if (s.get("games") or 0) > 0)


def main():
    results = {}
    errors = []
    for h in HALLS:
        print("== %s (%s) ==" % (h["name"], h["hall"]))
        try:
            got = collect_hall(h["hall"], h["sid"], h["name"])
        except Exception as e:
            print("  !! 取得失敗: %s" % e, file=sys.stderr)
            errors.append("%s: %s" % (h["name"], e))
            continue
        for date in sorted(got):
            st = got[date]
            print("  %s  %d台 / 稼働%d台 / 総G%s" % (
                date,
                sum(m["count"] for m in st["machines"]),
                live_stands(st),
                format(sum(s["games"] for m in st["machines"] for s in m["stands"]), ",")))
        results[h["sid"]] = got

    if not results:
        print("全店で取得できませんでした", file=sys.stderr)
        return 1

    today = datetime.now(JST).strftime("%Y-%m-%d")
    changed = []

    # ---- 履歴(月別)にマージ ----
    by_month = {}
    for sid, got in results.items():
        for date, st in got.items():
            by_month.setdefault(date[:7], {}).setdefault(date, {})[sid] = st

    for month, days in sorted(by_month.items()):
        path = os.path.join(HISTORY_DIR, "%s.json" % month)
        hist = load_json(path, {})
        touched = False
        for date, stores in sorted(days.items()):
            rec = hist.setdefault(date, {"stores": {}, "fetched_at": ""})
            rec.setdefault("stores", {})
            for sid, st in stores.items():
                old = rec["stores"].get(sid)
                # 中身のある方を残す。再取得で空スナップショットが来ても消さない。
                if old and live_stands(old) > live_stands(st):
                    continue
                if same_data(old, st):
                    continue
                rec["stores"][sid] = st
                rec["fetched_at"] = st["fetched_at"]
                touched = True
        if touched:
            save_json(path, hist)
            changed.append("history/%s.json" % month)

    # ---- stores.json(当日分)を更新 ----
    cur = load_json(STORES_PATH, {"fetched_at": "", "stores": {}})
    cur.setdefault("stores", {})
    touched = False
    for sid, got in results.items():
        st = got.get(today)
        if not st:
            continue
        old = cur["stores"].get(sid)
        if old and old.get("data_date") == today and live_stands(old) > live_stands(st):
            continue
        if not same_data(old, st):
            cur["stores"][sid] = st
            touched = True
    if touched:
        cur["fetched_at"] = datetime.now(timezone.utc).isoformat(
            timespec="milliseconds").replace("+00:00", "Z")
        save_json(STORES_PATH, cur)
        changed.append("stores.json")

    print()
    print("更新したファイル: %s" % (", ".join(changed) if changed else "なし(内容に変化なし)"))
    if errors:
        print("取得できなかった店: %s" % "; ".join(errors), file=sys.stderr)
    # 1店でも取れていれば成功扱い。全滅のときだけ失敗にする。
    return 0


if __name__ == "__main__":
    sys.exit(main())
