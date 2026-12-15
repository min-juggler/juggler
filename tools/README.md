# tools/check_branches.js

ブックマークレットを「店舗ページを開いた状態」に近い環境で実際に実行し、
最初の await に入るまでの同期部分が壊れていないかを確かめる。

```sh
osascript -l JavaScript tools/check_branches.js "ラベル" docs/bookmarklet_code.js "https://www.pscube.jp/x/c721220/cgi-bin/nc-v03-001.php"
osascript -l JavaScript tools/check_branches.js "ラベル" docs/bookmarklet_code.js "https://www.dynam-data.jp/h/a736724/cgi-bin/nc-v13-001.php"
osascript -l JavaScript tools/check_branches.js "ラベル" docs/bookmarklet_dynam.js "https://www.dynam-data.jp/h/a725254/cgi-bin/nc-v13-001.php"
```

## なぜ必要か（2026-10-08）

bookmarklet_code.js は URL で3つの分岐に割れ、ダイナム / P'sCUBE / p-town の各分岐は
処理の終わりで `return` する。ファイル中ほどに `var` の初期化を置くと、
これらの分岐はそこへ到達しないまま return するため変数が undefined のままになる。

実際に `var __ghSha=...` を ghGet の直前に置いてしまい、ベガス成沢とダイナムが
ghGet の1行目で TypeError になって全く動かなくなった。構文チェック（new Function）は
通ってしまうので、この種の事故は検出できない。

**ファイル全体で使う変数は、必ず最初の分岐より前で初期化すること。**

Node が入っていない環境なので osascript (JavaScriptCore) で動かしている。
JXA は Promise の microtask を回さないため、確認できるのは最初の await までの同期部分だけ。

---

# tools/collect_pscube.py

ベガスベガス成沢店 / MGM米沢店 の台データを自動で取る。
このMac上で launchd が毎日 23:30 と 07:00 に実行する（後述）。手でも動く:

```sh
python3 tools/collect_pscube.py
```

標準ライブラリだけで動くので pip install は要らない。書き込むのは
`docs/data/stores.json`（当日分）と `docs/data/history/YYYY-MM.json`（全保持日分）。

## なぜこの2店だけなのか（2026-12-14 調査）

7店のデータ元は3系統あり、無人で取りにいってよいのは P'sCUBE だけだった。

| 系統 | 店 | robots.txt | ゲート | 自動化 |
|---|---|---|---|---|
| P'sCUBE (www.pscube.jp) | 成沢 / MGM | `User-agent: *` → `Allow: /`、`Content-Signal: use=reference` | なし | する |
| テラモバ (*.teramoba2.com) | アイランド米沢 / 上山 / ベガス米沢 | `Disallow: /*/standlist_slot/`、`/*/rack_info_kt/`、`/*/standgraph/` | 利用規約の同意ページ | **しない** |
| ダイナム (www.dynam-data.jp) | 天童 / 米沢 | 無し(404) | `nc-captcha.php` の bot ゲート | **しない** |

テラモバは robots.txt がデータのあるパスそのものを拒否しているうえ、同意ページの
規約本文に「スクレイピングと判断し、またはスクレイピングに類すると判断し、不当に
データを収集したりアクセスする行為」の禁止が明記されている。ダイナムの captcha も
同じく「自動アクセスお断り」の意思表示であって、破る対象ではない。
**この5店は今まで通りブックマークレットを人が押して取ること。**

## 取得の作りで気をつけている点

- **毎回その店の保持日分を全部取り直す**（成沢 D0〜D6 / MGM D0〜D2）。1日落ちても
  次の実行で穴が埋まる。日付はローカル時刻ではなくデータ側の `YMD_biz` を使う。
- **合算データのキーは店で違う**（成沢 `toku0` / MGM `toku1`）。決め打ちせず
  `toku\d+` を走査して `ratio` を持つものを拾う。
- **中身の薄いスナップショットで上書きしない**。既存のほうが稼働台数が多ければ残す。
- **書式をブックマークレットと揃える**（history は圧縮、他は indent 2）。
  揃えないと毎回ファイル全体が差分になる。
- UA はブラウザを騙らず素性を書く。リクエスト間隔は 1.5 秒。

## 自動実行（Mac / launchd）

`tools/auto_collect.sh` を launchd が毎日 23:30 と 07:00（保険）に呼ぶ。
07:00 の方は、23:30 に Mac が寝ていた場合の取りこぼし用。

```sh
# 登録
cp tools/com.juggler.collect.plist ~/Library/LaunchAgents/
launchctl bootstrap "gui/$UID" ~/Library/LaunchAgents/com.juggler.collect.plist

# 状態を見る / 今すぐ動かす / 外す
launchctl print    "gui/$UID/com.juggler.collect" | grep -E "runs|last exit code"
launchctl kickstart "gui/$UID/com.juggler.collect"
launchctl bootout   "gui/$UID/com.juggler.collect"
```

ログは `~/Library/Logs/juggler/collect.log`。1MBを超えたら自動で切り詰める。

数日動かなくても、保持日数（成沢7日 / MGM3日）の範囲なら次の実行で穴が埋まる。
ネットに出られないときは何もせず終了して次回に回す。

### GitHub Actions は使えない（2026-12-15 実測）

クラウドで回せれば Mac の電源に左右されずに済むので試したが、**P'sCUBE 側が
GitHub Actions の IP を拒否する**。ワークフローを組んで手動実行したところ、
2店とも即座に落ちた:

```
!! 取得失敗: HTTP Error 403: Forbidden   ← 成沢
!! 取得失敗: HTTP Error 403: Forbidden   ← MGM
全店で取得できませんでした
```

同じコードを自宅回線（日本の住宅IP）から叩くと 200 が返るので、UA でも
リクエスト内容でもなく**アクセス元の判定**で弾かれている。海外データセンターからの
アクセスお断り、という店側の意思表示なので、プロキシ等で回避はしない。
`.github/workflows/collect.yml` は削除済み（履歴には残っている）。

→ **この収集は自宅の Mac から動かすのが前提**。launchd 方式を正とする。

### push の認証について

`origin` は SSH（`git@github.com:min-juggler/juggler.git`）。鍵は
`~/.ssh/juggler_deploy` で、GitHub 側にはこのリポジトリ限定の deploy key
（書き込み可）として登録してある。パスフレーズ無しなので launchd から
無人で push できる。

以前は `.git/config` の remote URL に個人アクセストークンが平文で埋まっていたが、
2026-12-15 に SSH へ移行して消した。**同じことをやり直さないこと** —
トークンを URL に書くと `.git/config` に平文で残り、`workflow` スコープが無いと
`.github/` 配下も push できない。SSH 鍵にはそのスコープ制限が無い。
