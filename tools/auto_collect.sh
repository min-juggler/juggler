#!/bin/bash
# P'sCUBE系2店(成沢/MGM)のデータを取ってGitHubに push する。
# launchd (~/Library/LaunchAgents/com.juggler.collect.plist) から毎日呼ばれる。
#
# 手で動かす場合:  bash tools/auto_collect.sh
# ログ:            ~/Library/Logs/juggler/collect.log

set -uo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$HOME/Library/Logs/juggler"
LOG="$LOG_DIR/collect.log"
mkdir -p "$LOG_DIR"

log() { printf '%s  %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" >> "$LOG"; }

# ログが肥大しないように、1MBを超えたら半分に切る
if [ -f "$LOG" ] && [ "$(stat -f%z "$LOG" 2>/dev/null || echo 0)" -gt 1048576 ]; then
  tail -n 500 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
fi

log "==== 開始 ===="
cd "$REPO" || { log "!! リポジトリに入れません: $REPO"; exit 1; }

# ネットに出られないとき(スリープ復帰直後など)は静かに諦める。次回に回る。
if ! /usr/bin/curl -s -m 15 -o /dev/null https://www.pscube.jp/; then
  log "-- pscube.jp に到達できないので今回は中止"
  exit 0
fi

# --autostash: app/main.js など未コミットの変更があっても rebase できるようにする
if ! git pull --rebase --autostash -q origin main 2>>"$LOG"; then
  log "!! pull に失敗。今回は中止(手元の状態を壊さない)"
  exit 1
fi

if ! /usr/bin/python3 tools/collect_pscube.py >>"$LOG" 2>&1; then
  log "!! 取得に失敗"
  exit 1
fi

if git diff --quiet -- docs/data && \
   [ -z "$(git ls-files --others --exclude-standard -- docs/data)" ]; then
  log "-- 内容に変化なし。コミットしません"
  log "==== 終了 ===="
  exit 0
fi

git add docs/data
git commit -q -m "データ自動収集 $(date '+%Y-%m-%d %H:%M') (成沢/MGM)" 2>>"$LOG"

# ブックマークレットからの書き込みとぶつかることがあるので数回やり直す
for i in 1 2 3 4 5; do
  if git push -q origin main 2>>"$LOG"; then
    log "++ push 成功 (${i}回目)"
    log "==== 終了 ===="
    exit 0
  fi
  log "-- push が弾かれたので pull --rebase して再試行 ($i/5)"
  git pull --rebase --autostash -q origin main 2>>"$LOG"
  sleep $((i * 5))
done

log "!! 5回試しても push できませんでした"
exit 1
