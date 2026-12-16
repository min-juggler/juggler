'use strict';

// ===== 半角カタカナ → 全角カタカナ変換（表示用） =====
function hw2fw(s) {
  if (!s) return s;
  // 濁点・半濁点の組み合わせを先に処理
  s = s.replace(/ｶﾞ/g,'ガ').replace(/ｷﾞ/g,'ギ').replace(/ｸﾞ/g,'グ').replace(/ｹﾞ/g,'ゲ').replace(/ｺﾞ/g,'ゴ')
       .replace(/ｻﾞ/g,'ザ').replace(/ｼﾞ/g,'ジ').replace(/ｽﾞ/g,'ズ').replace(/ｾﾞ/g,'ゼ').replace(/ｿﾞ/g,'ゾ')
       .replace(/ﾀﾞ/g,'ダ').replace(/ﾁﾞ/g,'ヂ').replace(/ﾂﾞ/g,'ヅ').replace(/ﾃﾞ/g,'デ').replace(/ﾄﾞ/g,'ド')
       .replace(/ﾊﾞ/g,'バ').replace(/ﾋﾞ/g,'ビ').replace(/ﾌﾞ/g,'ブ').replace(/ﾍﾞ/g,'ベ').replace(/ﾎﾞ/g,'ボ')
       .replace(/ﾊﾟ/g,'パ').replace(/ﾋﾟ/g,'ピ').replace(/ﾌﾟ/g,'プ').replace(/ﾍﾟ/g,'ペ').replace(/ﾎﾟ/g,'ポ')
       .replace(/ｳﾞ/g,'ヴ');
  // 単独半角カタカナ
  const m = {'ｱ':'ア','ｲ':'イ','ｳ':'ウ','ｴ':'エ','ｵ':'オ',
    'ｶ':'カ','ｷ':'キ','ｸ':'ク','ｹ':'ケ','ｺ':'コ',
    'ｻ':'サ','ｼ':'シ','ｽ':'ス','ｾ':'セ','ｿ':'ソ',
    'ﾀ':'タ','ﾁ':'チ','ﾂ':'ツ','ﾃ':'テ','ﾄ':'ト',
    'ﾅ':'ナ','ﾆ':'ニ','ﾇ':'ヌ','ﾈ':'ネ','ﾉ':'ノ',
    'ﾊ':'ハ','ﾋ':'ヒ','ﾌ':'フ','ﾍ':'ヘ','ﾎ':'ホ',
    'ﾏ':'マ','ﾐ':'ミ','ﾑ':'ム','ﾒ':'メ','ﾓ':'モ',
    'ﾔ':'ヤ','ﾕ':'ユ','ﾖ':'ヨ',
    'ﾗ':'ラ','ﾘ':'リ','ﾙ':'ル','ﾚ':'レ','ﾛ':'ロ',
    'ﾜ':'ワ','ｦ':'ヲ','ﾝ':'ン',
    'ｧ':'ァ','ｨ':'ィ','ｩ':'ゥ','ｪ':'ェ','ｫ':'ォ',
    'ｯ':'ッ','ｬ':'ャ','ｭ':'ュ','ｮ':'ョ','ｰ':'ー'};
  return s.split('').map(c => m[c] || c).join('');
}

// ===== ジャグラー設定値テーブル =====
const JUGGLER_SETTINGS = {
  // 【2026-12-16 全面差し替え】
  // それまでの3つの表(default/アイム/ミスター)は、どれも実機より悪い数字が入っていた。
  //      default   設定1合算 1/176.0 … 実際のマイジャグラーⅤは 1/163.8
  //      ミスター   設定1合算 1/190.2 … 実際は 1/156.4
  //      アイム     設定1合算 1/181.9 … 実際は 1/168.5
  // 設定1の基準が実際より辛いと、普通に回っている設定1の台が「設定3〜4相当」に見える。
  // 成沢のミスターが店平均2.69なのに3.77と出ていたのはこれが原因。
  // さらにゴーゴー等5機種は表自体が無く default(マイジャグ)で判定していた。
  // 数値は nana-press / pachiseven / P-Town / P-WORLD の一致する掲載値。
  // 各サイトとも独自調査値を含むため、メーカー公表値ではない。
  "default": {   // マイジャグラーⅤ / Ⅵ
    1: { bb: 273.1, rb: 409.6, combined: 163.8 },
    2: { bb: 270.8, rb: 385.5, combined: 159.1 },
    3: { bb: 266.4, rb: 336.1, combined: 148.6 },
    4: { bb: 254.0, rb: 290.0, combined: 135.4 },
    5: { bb: 240.1, rb: 268.6, combined: 126.8 },
    6: { bb: 229.1, rb: 229.1, combined: 114.6 },
  },
  "ネオアイムジャグラー": {
    1: { bb: 273.1, rb: 439.8, combined: 168.5 },
    2: { bb: 269.7, rb: 399.6, combined: 161.0 },
    3: { bb: 269.7, rb: 331.0, combined: 148.6 },
    4: { bb: 259.0, rb: 315.1, combined: 142.2 },
    5: { bb: 259.0, rb: 255.0, combined: 128.5 },
    6: { bb: 255.0, rb: 255.0, combined: 127.5 },
  },
  "アイムジャグラー": {   // ネオでない従来のアイム。確率は同じと各サイト。
    1: { bb: 273.1, rb: 439.8, combined: 168.5 },
    2: { bb: 269.7, rb: 399.6, combined: 161.0 },
    3: { bb: 269.7, rb: 331.0, combined: 148.6 },
    4: { bb: 259.0, rb: 315.1, combined: 142.2 },
    5: { bb: 259.0, rb: 255.0, combined: 128.5 },
    6: { bb: 255.0, rb: 255.0, combined: 127.5 },
  },
  "ミスタージャグラー": {
    1: { bb: 268.6, rb: 374.5, combined: 156.4 },
    2: { bb: 267.5, rb: 354.2, combined: 152.4 },
    3: { bb: 260.1, rb: 331.0, combined: 145.6 },
    4: { bb: 249.2, rb: 291.3, combined: 134.3 },
    5: { bb: 240.9, rb: 257.0, combined: 124.4 },
    6: { bb: 237.4, rb: 237.4, combined: 118.7 },
  },
  "ゴーゴージャグラー3": {
    1: { bb: 259.0, rb: 354.2, combined: 149.6 },
    2: { bb: 258.0, rb: 332.7, combined: 145.3 },
    3: { bb: 257.0, rb: 306.2, combined: 139.7 },
    4: { bb: 254.0, rb: 268.6, combined: 130.5 },
    5: { bb: 247.3, rb: 247.3, combined: 123.7 },
    6: { bb: 234.9, rb: 234.9, combined: 117.4 },
  },
  "ファンキージャグラー2": {
    1: { bb: 266.4, rb: 439.8, combined: 165.9 },
    2: { bb: 259.0, rb: 407.1, combined: 158.3 },
    3: { bb: 256.0, rb: 366.1, combined: 150.7 },
    4: { bb: 249.2, rb: 322.8, combined: 140.6 },
    5: { bb: 240.1, rb: 299.3, combined: 133.2 },
    6: { bb: 219.9, rb: 262.1, combined: 119.6 },
  },
  "ウルトラミラクルジャグラー": {
    1: { bb: 267.5, rb: 425.6, combined: 164.3 },
    2: { bb: 261.1, rb: 402.1, combined: 158.3 },
    3: { bb: 256.0, rb: 350.5, combined: 147.9 },
    4: { bb: 242.7, rb: 322.8, combined: 138.6 },
    5: { bb: 233.2, rb: 297.9, combined: 130.8 },
    6: { bb: 216.3, rb: 277.7, combined: 121.6 },
  },
  "ハッピージャグラー": {
    1: { bb: 273.1, rb: 397.2, combined: 161.8 },
    2: { bb: 270.8, rb: 362.1, combined: 154.9 },
    3: { bb: 263.2, rb: 332.7, combined: 146.9 },
    4: { bb: 254.0, rb: 300.6, combined: 137.7 },
    5: { bb: 239.2, rb: 273.1, combined: 127.5 },
    6: { bb: 226.0, rb: 256.0, combined: 120.0 },
  },
  "ジャグラーガールズ": {
    1: { bb: 273.1, rb: 381.0, combined: 159.1 },
    2: { bb: 270.8, rb: 350.5, combined: 152.8 },
    3: { bb: 260.1, rb: 316.6, combined: 142.8 },
    4: { bb: 250.1, rb: 281.3, combined: 132.4 },
    5: { bb: 243.6, rb: 270.8, combined: 128.3 },
    6: { bb: 226.0, rb: 252.1, combined: 119.2 },
  },
};

const SETTING_EV_PER_GAME = {
  1: -0.52, 2: -0.39, 3: -0.21,
  4: -0.08, 5: 0.12,  6: 0.31,
};

// ===== 機械割（設定別・メーカー公表値ベース） =====
// ボーダー機械割と直接比較するために持つ。アイムだけ設定6でも105.5%と極端に低い点が重要。
const PAYOUT_RATE = {
  'default':            { 1:0.970, 2:0.980, 3:0.995, 4:1.028, 5:1.053, 6:1.094 },
  'ネオアイムジャグラーEX': { 1:0.967, 2:0.979, 3:0.991, 4:1.014, 5:1.033, 6:1.055 },
  'ミスタージャグラー':     { 1:0.970, 2:0.984, 3:0.994, 4:1.020, 5:1.050, 6:1.090 },
};
function getPayoutRate(machineName) {
  for (const k of Object.keys(PAYOUT_RATE)) {
    if (k !== 'default' && (machineName || '').includes(k)) return PAYOUT_RATE[k];
  }
  return PAYOUT_RATE.default;
}

// ===== 貸出レート / 交換率 =====
// 【2026-09-01 確定】みんパチ(minpachi.com)の各店ページで6店とも交換率が判明した。
// それまでは「等価と仮定」という楽観側のプレースホルダだったが、実際は6店とも88〜89%の非等価。
// この差は判定を根本からひっくり返すので、以下は必ず実測値で運用すること。
//
//   換金単価 = 100円 ÷ 交換枚数     （例: 5.15枚交換 → 100/5.15 = 19.42円/枚）
//   貸出単価 = 1000円 ÷ 貸出枚数     （例: 46枚貸し   → 1000/46  = 21.74円/枚）
//
// ※出典はユーザー投稿型サイトなので、店頭の景品交換一覧を見たら必ず突き合わせること。
const STORE_RATES = {
  // 21.74円(46枚貸し) / 5.15枚交換 → 実質89.3%
  yonezawa:       { coinsPer1000: 46, exchangeYenPerCoin: 100 / 5.15 },
  // 21.27円(47枚貸し) / 5.3枚交換 → 実質88.7%
  kaminoyama:     { coinsPer1000: 47, exchangeYenPerCoin: 100 / 5.3 },
  vegas_yonezawa: { coinsPer1000: 47, exchangeYenPerCoin: 100 / 5.3 },
  // 21.73円(46枚貸し) / 5.2枚交換 → 実質88.5%
  vegas_narusawa: { coinsPer1000: 46, exchangeYenPerCoin: 100 / 5.2 },
  // 21.74円(46枚貸し) / 5.2枚交換 → 実質88.5%。P'sCUBE系(成沢と同じ仕組み)。
  // DMMぱちタウンの店舗情報に「貯メダル再プレイ無制限」の記載あり＝持ちメダル前提でよい。
  mgm_yonezawa:   { coinsPer1000: 46, exchangeYenPerCoin: 100 / 5.2 },
  // 低貸(1000円88枚=11.36円) / 10枚交換 → 実質88.0%
  dynam_tendo:    { coinsPer1000: 88, exchangeYenPerCoin: 100 / 10 },
  // 米沢は「非等価」としか出ておらず交換枚数が不明。同チェーンの天童と同じと仮定している。
  dynam_yonezawa: { coinsPer1000: 89, exchangeYenPerCoin: 100 / 10, exchangeAssumed: true },

  // 【2026-12-17 追加】南陽・山形・寒河江へ範囲を広げた。交換率はみんパチの各店ページの記載。
  // 投稿型サイトなので、行ったら必ず店頭の景品交換一覧と突き合わせること。
  // 等価の店は1軒も無かった。4店とも実質88〜89%で、既存6店と同じ壁の中にある。
  // 21.74円(46枚貸し) / 5.2枚交換 → 実質88.5%
  nagai:          { coinsPer1000: 46, exchangeYenPerCoin: 100 / 5.2 },
  // 21.27円(47枚貸し) / 5.3枚交換 → 実質88.7%
  vegas_nanyo:    { coinsPer1000: 47, exchangeYenPerCoin: 100 / 5.3 },
  // 21.74円(46枚貸し) / 5.2枚交換 → 実質88.5%。同じダイナムでも米沢・天童と違い20スロがある。
  dynam_yamagata: { coinsPer1000: 46, exchangeYenPerCoin: 100 / 5.2 },
  // 低貸(1000円88枚=11.36円) / 10枚交換 → 実質88.0%
  dynam_sagae:    { coinsPer1000: 88, exchangeYenPerCoin: 100 / 10 },
};
const DEFAULT_COINS_PER_1000 = 46;

// ===== 持ちメダル遊技とボーダー機械割 =====
// 【2026-09-01 訂正】いったん「貸出÷換金＝112%」を保守側の既定として実装したが、これは誤り。
// この式は「1枚1枚すべて現金で買い直す」打ち方を意味しており、現実には存在しない。
// 実際は下皿のメダルでそのまま打ち続けられる（＝持ちメダル遊技。どの店でも当たり前にできる。
// 手数料や上限の話が出るのは「貯メダル」＝カードに預けて後日使う方で、これとは別物）。
//
// 正しいモデル：現金で買うのは最初のバンクロールだけ。
//   利益 = 総回転枚数×(機械割−1)×換金単価 − 買った枚数×(貸出単価−換金単価)
//   ボーダー機械割 = 1 + 買った枚数×(貸出−換金) ÷ (総回転枚数×換金) ≒ 101%
//
// このボーダーは買い増し量にほとんど鈍感（1000枚→2000枚でも101.0%→101.6%）なので、
// 定数で持って問題ない。非等価が効くのはボーダーの位置より「勝ったときの取り分が11%減る」方。
const REPLAY_BUYIN_COINS = 1000;   // 現金で買う枚数の目安（≒2万円分）
const REF_SESSION_GAMES = 5000;    // ボーダー算出用の基準セッション長

function rentYenPerCoin(storeId) {
  const r = STORE_RATES[storeId];
  return 1000 / ((r && r.coinsPer1000) || DEFAULT_COINS_PER_1000);
}
function exchangeYenPerCoin(storeId) {
  const r = STORE_RATES[storeId];
  // 未確定なら等価と仮定（楽観側）
  return (r && r.exchangeYenPerCoin) || rentYenPerCoin(storeId);
}
function isExchangeRateKnown(storeId) {
  const r = STORE_RATES[storeId];
  return !!(r && r.exchangeYenPerCoin && !r.exchangeAssumed);
}
// 【参考値】全額を現金で買い直した場合。実際の打ち方ではないので判定には使わない。
function borderPayoutStrict(storeId) {
  return rentYenPerCoin(storeId) / exchangeYenPerCoin(storeId);
}
// 実運用のボーダー（持ちメダル遊技あり）
function borderPayout(storeId) {
  const P = rentYenPerCoin(storeId), C = exchangeYenPerCoin(storeId);
  return 1 + (REPLAY_BUYIN_COINS * (P - C)) / (REF_SESSION_GAMES * 3 * C);
}
// その台の期待収支(円/G)。設定確率で重み付けし、ボーダー超過分だけを利益とする。
function evYenPerGame(probs, machineName, storeId) {
  if (!probs) return 0;
  const pr = getPayoutRate(machineName);
  const border = borderPayout(storeId);
  const exYen = exchangeYenPerCoin(storeId);
  let ev = 0;
  for (const s of [1, 2, 3, 4, 5, 6]) {
    ev += (probs[s] || 0) * (pr[s] - border) * 3 * exYen; // 3枚掛け
  }
  return ev;
}

const GAME_SPEED = 400;

// ===== 回転数ゲート =====
// 【今日の535の教訓】判定精度をいくら上げても、回せるG数が足りなければ期待値は分散に埋もれる。
// 設定5確定でも510Gなら 期待値+1,224円 に対しブレ±7,039円（S/N 0.17）＝ほぼコイン投げ。
// 「何G回せるか」を判定に組み込み、S/Nが基準未満なら✅を出さない。
const MIN_SIGNAL_NOISE = 0.35;   // 期待値÷1σ。これ未満は「勝負として成立しない」
const AVG_BONUS_COINS = 175;     // BIG/REG平均の獲得枚数（分散計算用）

// 予算と残り時間から、実際に回せるゲーム数を出す。
// 小役の戻りがあるので、投入枚数の約2.1倍が回せる（実測ベースの概算）。
function playableGames(budgetYen, timeMin, storeId) {
  const coins = budgetYen / rentYenPerCoin(storeId);
  const fromBudget = Math.floor(coins / 3 * 2.1);
  const fromTime = Math.floor(timeMin / 60 * GAME_SPEED);
  return Math.max(0, Math.min(fromBudget, fromTime));
}
// 期待値とブレ幅を返す。games が少ないほどS/Nが下がる＝座る価値がない。
function edgeVsNoise(probs, machineName, storeId, games) {
  if (!probs || !games) return { ev: 0, sd: 0, sn: 0, games: games || 0 };
  const ev = evYenPerGame(probs, machineName, storeId) * games;
  const combined = getMachineSettings(machineName)[5].combined;
  const sd = Math.sqrt(games / combined) * AVG_BONUS_COINS * exchangeYenPerCoin(storeId);
  return { ev, sd, sn: sd > 0 ? ev / sd : 0, games };
}

// 辛口判定の基準（厳しめ）: これを満たす台が無ければ「撤退推奨」
// もっと辛く → 数字を上げる / 甘く → 下げる
const VERDICT_MIN_HIGH56 = 0.55;  // 設定5以上である確率がこれ以上
const VERDICT_MIN_GAMES = 3000;   // 信頼できるサンプル数

// ===== ストレージ =====
const Storage = {
  get(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
};

// ===== GitHubトークン =====
// 【バグ修正 2026-09-01】このページ(main.js)はJSON形式で、shortcut.htmlは生文字列で
// 同じキー 'github_token' に保存していた。そのため
//   ・スマホ設定ページで入れる → こちらがJSON.parseに失敗し「未設定」扱い
//   ・こちらで入れる → スマホ側が "ghp_xxx" とクォート付きの壊れたトークンを埋め込む
// という食い違いが起きていた。保存は生文字列に統一し、読み出しは両形式を受け付ける。
function readGithubToken() {
  let raw = null;
  try { raw = localStorage.getItem('github_token'); } catch { return ''; }
  if (!raw) return '';
  raw = raw.trim();
  if (raw.startsWith('"') && raw.endsWith('"')) {
    try { return JSON.parse(raw) || ''; } catch { return raw.slice(1, -1); }
  }
  return raw;
}
function saveGithubToken(token) {
  try { localStorage.setItem('github_token', String(token).trim()); } catch {}
}

// ===== 設定推測ロジック =====
function getMachineSettings(machineName) {
  // 店のデータは「Ｓゴーゴージャグラー３ＫＡ」のように全角数字が混じる。
  // NFKCで半角に寄せてから照合しないと、ゴーゴー3やファンキー2が表に当たらず
  // default(マイジャグラー)で判定されてしまう。
  const n = (machineName || '').normalize('NFKC');
  for (const key of Object.keys(JUGGLER_SETTINGS)) {
    if (key !== 'default' && n.includes(key.normalize('NFKC'))) return JUGGLER_SETTINGS[key];
  }
  return JUGGLER_SETTINGS.default;
}

// 各設定の「当てはまり度」(0〜1)を両側ガウスで算出。設定値に近いほど高い。
// 合成確率を主軸(0.45)、REG重視(0.35)、BIG軽め(0.20)。ジャグラーの設定差の出方に合わせた重み。
// 【2026-12-16 全面改訂】手調整のガウスをやめ、そのままポアソンで計算する。
//
// 以前は「1/xの相対誤差が k=0.14*sqrt(2500/G)」という手で決めた幅を使っていた。
// 実測すると、この k は本当のばらつきの 1/1.7〜1/2.6 しかなかった:
//      G=2000 … モデル0.157 / 本当は0.407 (2.6倍狭い)
//      G=5000 … モデル0.120 / 本当は0.258 (2.1倍狭い)
// 幅が狭すぎると、ブレで良く見えているだけの台が「設定6で確定」に見える。
// 12/16にアイランドで合算1/122・RB1/230の台を設定6相当と表示したのはこれが原因。
//
// ボーナス回数はポアソン分布そのものなので、幅を決める必要がない。
// 回数が少なければ自動的に広く、多ければ自動的に狭くなる。調整つまみは置かない。
//
// BBとRBは独立なので、2つのポアソンの積で尽きている。
// 以前あった「合算にも重み0.45」は、BB+RBを二重に数えていたので外した。
function _rawLikelihoods(stand, settings) {
  const games = stand.games;
  if (!games || games < 100) return null;

  // log P(k回 | 期待λ回) の定数部分を除いたもの。比較しかしないので k! は不要。
  const logP = (k, lam) => (lam > 0 ? k * Math.log(lam) - lam : -Infinity);

  const logs = {};
  if (stand.combined_only) {
    const tb = (parseInt(stand.total_bonus) || 0);
    if (tb <= 0) return null;
    for (const [setting, vals] of Object.entries(settings)) {
      const cut = vals.combined || (1 / (1 / vals.bb + 1 / vals.rb));
      logs[parseInt(setting)] = logP(tb, games / cut);
    }
  } else {
    const bb = parseInt(stand.bb) || 0, rb = parseInt(stand.rb) || 0;
    if (bb + rb <= 0) return null;
    for (const [setting, vals] of Object.entries(settings)) {
      logs[parseInt(setting)] = logP(bb, games / vals.bb) + logP(rb, games / vals.rb);
    }
  }
  // 一番大きいものを引いてから指数に戻す（桁あふれ防止）
  const mx = Math.max(...Object.values(logs));
  if (!isFinite(mx)) return null;
  const raw = {};
  for (const k of Object.keys(logs)) raw[k] = Math.exp(logs[k] - mx);
  return raw;
}

// ===== 事前確率（設定配分） =====
// 【重大バグの修正 2026-08-25】
// 以前は事前確率を置かず、尤度をそのまま正規化していた。これは「設定1〜6が等確率で入っている」
// ＝高設定(5-6)が最初から33.3%ある、という仮定と同じ。
// だが実測(79日/2008台)では高設定は10.3%しかない。結果、高設定確率を約1.5倍に過大表示していた。
// 例: 8/25の535は「高設定確率75%」と表示したが、実測事前で補正すると41〜66%だった。
// この過大表示が、勝てない台に座らせ続けた直接の原因。
// 【2026-08-25 第2の修正】
// 最初の修正では「高設定率 hi」だけを実測に合わせ、設定1〜4/5〜6の内訳は手で置いた形
// (1:.50 2:.25 3:.15 4:.10 / 5:.60 6:.40) を使っていた。これが裏目に出た。
// 設定4の事前が 0.10×(1-hi) と薄すぎ、設定5の 0.60×hi より小さくなる店があり、
// 「設定4と5の間」にあるデータをむしろ設定5へ押し上げてしまった（535が75%→78%に上昇）。
// 内訳を手で決める根拠は無いので、6設定の配分そのものをEM法で履歴から推定する。
const SETTINGS_ALL = [1, 2, 3, 4, 5, 6];
const PRIOR_FALLBACK = { 1: 0.42, 2: 0.20, 3: 0.15, 4: 0.13, 5: 0.06, 6: 0.04 }; // 履歴が無いとき
const PRIOR_SHRINK_N = 40;     // 機種別の判定台数がこれ未満なら店平均へ縮める
const PRIOR_MIN_N_STORE = 50;  // 店別を信じる最低台数
const PRIOR_FLOOR = 0.01;      // どの設定も最低1%は残す（0に張り付くと事後が壊れる）
// 【2026-12-16】4000Gから1000Gに下げた。
// 以前は「設定が読める程度に回っている台だけ」を母数にしていたが、これが強い上方バイアス
// を生んでいた。人は出ている台を打ち続けるので、4000Gまで回った台は「払い出していた台」
// に偏る。しきい値を変えて測ると水準Lがそのまま動いた（全店・同じ履歴）:
//      500G → L=2.81 ／ 1000G → 2.87 ／ 2000G → 3.04 ／ 3000G → 3.21 ／ 4000G → 3.41
// 設定0.6段ぶんの水増し。配分推定は総数の突き合わせなので高G台に限る必要がない。
// 500Gまで下げてもLはほぼ動かないので、ポアソン数が小さくなりすぎない1000Gを採る。
const PRIOR_SAMPLE_MIN_GAMES = 1000;

// 履歴から推定した設定配分。loadHistoryData後に buildEmpiricalPriors() で構築する。
let EMPIRICAL_PRIOR = { overall: { ...PRIOR_FALLBACK }, byStore: {}, byStoreMachine: {}, _n: 0 };
// 「高設定率」は表示・説明用の要約値（配分の 5+6）。判定そのものには使わない。
let EMPIRICAL_HIGH = { overall: PRIOR_FALLBACK[5] + PRIOR_FALLBACK[6], byStore: {}, byStoreMachine: {} };

// 【2026-12-16 全面改訂】基準配分を人が置くのをやめ、データのばらつきから作る。
//
// 以前は PRIOR_REFERENCE = {4:.15, 5:.08, 6:.04}（設定4以上27%）を疑似データとして
// 実データと同数(PRIOR_REG=1.0)混ぜていた。つまり出力の半分は人が置いた仮定で、
// データがどう言おうと「設定4以上は3割前後」から動けなかった。
// 実際アプリは全店で31.4%と出していた。
//
// しかし素のEMが出していた「高設定1.9%」の方が正しかった。
// 10月+12月の約2,000台日を過分散検定にかけた結果（2026-12-16）:
//      ばらつき比 = アイランド米沢1.04 / ベガス米沢1.02 / 成沢0.86 / 天童0.92
// 全台が同じ設定なら1.0になる指標で、設定6が5%混ざっていれば1.29、4割なら2.14。
// 実測は全店1.0前後、つまり台ごとの設定差は検出できない。
// 「現実離れしている」と判断して仮定で上書きしたのが誤りだった。
//
// そこで配分は2つの実測量だけから作る:
//      ① 平均の水準 L … 総ボーナス数と総ゲーム数が、設定いくつの理論値に一致するか
//      ② 散らばり σ  … 過分散(ばらつき比)から逆算した、設定の広がり
// どちらも台を1つの設定に決めつけないので、ノイズが設定差に化けない。
const PRIOR_SIGMA_MIN = 0.30;  // 完全な一点集中にはしない（店は多少は散らす）
const PRIOR_SIGMA_MAX = 2.00;  // 散らばりの上限
const PRIOR_MIN_STANDS = 30;   // これ未満の台数では水準も散らばりも測れない

// 設定を連続値Lとして扱い、出現率(1/cut)を線形補間する。
function _rateAt(vals, key, L) {
  const lo = Math.max(1, Math.min(5, Math.floor(L))), hi = lo + 1, f = L - lo;
  const cut = (s) => key === 'combined'
    ? (vals[s].combined || (1 / (1 / vals[s].bb + 1 / vals[s].rb)))
    : vals[s][key];
  return (1 / cut(lo)) * (1 - f) + (1 / cut(hi)) * f;
}

// 台の集合から設定配分を推定する。samples = [{games, count, vals, key}]
function _momentPrior(samples) {
  if (!samples || samples.length < PRIOR_MIN_STANDS) return null;
  const totCount = samples.reduce((a, s) => a + s.count, 0);
  if (totCount < 50) return null;

  // ① 総数が一致する水準Lを二分法で探す
  const expAt = (L) => samples.reduce((a, s) => a + s.games * _rateAt(s.vals, s.key, L), 0);
  let lo = 1, hi = 6;
  if (expAt(lo) > totCount) hi = lo;           // 設定1より悪い → 1に張り付ける
  else if (expAt(hi) < totCount) lo = hi;      // 設定6より良い → 6に張り付ける
  else for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (expAt(mid) < totCount) lo = mid; else hi = mid;
  }
  const L = (lo + hi) / 2;

  // ② 過分散から設定の広がりを逆算する
  let chi = 0, sumE = 0, sumD = 0, sumD2 = 0, n = 0;
  const h = 0.01;
  for (const s of samples) {
    const E = s.games * _rateAt(s.vals, s.key, L);
    if (!(E > 0)) continue;
    chi += Math.pow(s.count - E, 2) / E;
    sumE += E;
    // dE/dL … 設定が1段ちがうと期待回数がどれだけ動くか
    const d = s.games * (_rateAt(s.vals, s.key, Math.min(6, L + h)) - _rateAt(s.vals, s.key, Math.max(1, L - h)))
              / (Math.min(6, L + h) - Math.max(1, L - h));
    sumD += d; sumD2 += d * d;
    n++;
  }
  if (n < PRIOR_MIN_STANDS || !(sumD2 > 0) || !(Math.abs(sumD) > 0)) return null;
  const phi = chi / Math.max(1, n - 1);                      // ばらつき比
  const spread = Math.sqrt(Math.max(0, phi - 1) * sumE / sumD2);
  // 【重要】水準L自体の誤差も配分の広さに足す。これが無いと、台数の少ない
  // 店×機種でLがたまたま高く出たときに「設定4以上」を確信してしまう。
  // (成沢のミスター417Gの台が66.7%と出たのがこれ。)
  // ΣRのばらつきは√ΣE、Lが1動くとΣEはΣdだけ動くので SE(L)=√ΣE/|Σd|。
  const seL = Math.sqrt(sumE) / Math.abs(sumD);
  let sigma = Math.sqrt(spread * spread + seL * seL);
  sigma = Math.min(PRIOR_SIGMA_MAX, Math.max(PRIOR_SIGMA_MIN, sigma));

  const p = {}; let t = 0;
  for (const s of SETTINGS_ALL) { p[s] = Math.exp(-Math.pow(s - L, 2) / (2 * sigma * sigma)); t += p[s]; }
  for (const s of SETTINGS_ALL) p[s] = Math.max(PRIOR_FLOOR, p[s] / t);
  t = 0; for (const s of SETTINGS_ALL) t += p[s];
  for (const s of SETTINGS_ALL) p[s] /= t;
  p._L = L; p._sigma = sigma; p._phi = phi; p._seL = seL;    // 画面に出すため保持
  return p;
}

function _blendPrior(a, b, w) { // w の重みで a、残りで b
  const p = {}; let t = 0;
  for (const k of SETTINGS_ALL) { p[k] = w * (a[k] || 0) + (1 - w) * (b[k] || 0); t += p[k]; }
  for (const k of SETTINGS_ALL) p[k] /= t;
  return p;
}
const _highOf = (p) => (p[5] || 0) + (p[6] || 0);

function buildEmpiricalPriors() {
  const all = [], byStore = {}, bySm = {};
  for (const day of Object.values(historyData || {})) {
    for (const [sid, store] of Object.entries(day.stores || {})) {
      for (const m of store.machines || []) {
        const mn = hw2fw(m.machine_name || '');
        if (!mn.includes('ジャグラー')) continue;
        const vals = getMachineSettings(mn);
        for (const st of m.stands || []) {
          if ((st.games || 0) < PRIOR_SAMPLE_MIN_GAMES) continue;
          if (st.bb_only) continue;                 // BIGのみの店は設定が読めない
          // 設定差が一番出るものを使う: 内訳があればREG、無ければ合算。
          let count, key;
          if (st.combined_only) { count = parseInt(st.total_bonus) || 0; key = 'combined'; }
          else { count = parseInt(st.rb) || 0; key = 'rb'; }
          if (count <= 0) continue;
          const sample = { games: st.games, count, vals, key };
          all.push(sample);
          (byStore[sid] = byStore[sid] || []).push(sample);
          const k2 = sid + '|' + mn;
          (bySm[k2] = bySm[k2] || []).push(sample);
        }
      }
    }
  }
  const overall = _momentPrior(all) || { ...PRIOR_FALLBACK };
  EMPIRICAL_PRIOR = { overall, byStore: {}, byStoreMachine: {}, _n: all.length };
  for (const [k, v] of Object.entries(byStore)) {
    const p = _momentPrior(v);
    if (p) EMPIRICAL_PRIOR.byStore[k] = { prior: p, n: v.length };
  }
  for (const [k, v] of Object.entries(bySm)) {
    const p = _momentPrior(v);
    if (p) EMPIRICAL_PRIOR.byStoreMachine[k] = { prior: p, n: v.length };
  }
  // 表示用の要約
  EMPIRICAL_HIGH = { overall: _highOf(overall), byStore: {}, byStoreMachine: {}, _n: all.length };
  for (const [k, v] of Object.entries(EMPIRICAL_PRIOR.byStore)) EMPIRICAL_HIGH.byStore[k] = { rate: _highOf(v.prior), n: v.n };
  for (const [k, v] of Object.entries(EMPIRICAL_PRIOR.byStoreMachine)) EMPIRICAL_HIGH.byStoreMachine[k] = { rate: _highOf(v.prior), n: v.n };
}

// 店×機種の配分を、サンプルが薄いときは店平均→全体へ縮小（縮小推定）して返す。
function priorFor(storeId, machineName) {
  const overall = EMPIRICAL_PRIOR.overall || PRIOR_FALLBACK;
  const st = EMPIRICAL_PRIOR.byStore[storeId];
  const storePrior = (st && st.n >= PRIOR_MIN_N_STORE) ? st.prior : overall;
  const sm = EMPIRICAL_PRIOR.byStoreMachine[storeId + '|' + (machineName || '')];
  if (!sm || !sm.n) return storePrior;
  return _blendPrior(sm.prior, storePrior, sm.n / (sm.n + PRIOR_SHRINK_N));
}

// 説明表示用（判定には使わない）
function highRateFor(storeId, machineName) { return _highOf(priorFor(storeId, machineName)); }

// 事後確率 ∝ 尤度 × 事前確率
function calcSettingLikelihood(stand, settings) {
  const raw = _rawLikelihoods(stand, settings);
  if (!raw) return null;
  const prior = priorFor(stand.store_id, stand.machine_name || '');
  const w = {};
  let total = 0;
  for (const [s, l] of Object.entries(raw)) { const v = l * (prior[s] || 0); w[s] = v; total += v; }
  if (!(total > 0)) return null;
  const probs = {};
  for (const [s, v] of Object.entries(w)) probs[parseInt(s)] = v / total;
  return probs;
}

// 事前補正なしの生の尤度比較（デバッグ・比較表示用）。旧ロジックと同じ値になる。
function calcSettingLikelihoodFlat(stand, settings) {
  const raw = _rawLikelihoods(stand, settings);
  if (!raw) return null;
  const total = Object.values(raw).reduce((a, b) => a + b, 0);
  if (!(total > 0)) return null;
  const probs = {};
  for (const [s, l] of Object.entries(raw)) probs[parseInt(s)] = l / total;
  return probs;
}

// 最良設定への当てはまり度(0〜1)。BB/RB/合成が互いに矛盾する台ほど低くなる。
function calcFitQuality(stand, settings) {
  const raw = _rawLikelihoods(stand, settings);
  if (!raw) return 0;
  return Math.max(...Object.values(raw));
}

function calcExpectedSetting(probs) {
  if (!probs) return null;
  return Object.entries(probs).reduce((sum, [s, p]) => sum + parseInt(s) * p, 0);
}

// 【2026-09-01 全面書き換え】以前はSETTING_EV_PER_GAMEという等価前提の固定表を使い、
// 貸出単価を20円決め打ち・最後に謎の「×4」を掛けていた。店ごとの交換率をまったく見ておらず、
// カードに「+3,000円」と出しながら実際の交換率ではマイナス、という致命的な食い違いが起きる。
// 判定の心臓部(evYenPerGame)と同じ計算に一本化する。表示と根拠は必ず同じ式から出すこと。
function calcExpectedProfitFromProbs(probs, timeMin, budgetYen, storeId, machineName) {
  if (!probs) return null;
  const actualGames = playableGames(budgetYen, timeMin, storeId);
  if (!actualGames) return 0;
  return Math.round(evYenPerGame(probs, machineName || '', storeId) * actualGames);
}

// 【辛口】RB確率ペナルティ。マイジャグ/アイム等はRBが設定の主軸。
// BBが上振れて合成が良く見えても、RBが低設定域なら大きく減点する。
// サンプル不足(RB<4 or 1500G未満)は「判定不能」として減点しない。
function rbPenaltyFactor(stand, settings) {
  if (stand.combined_only || !settings) return 1;
  const rb = parseInt(stand.rb) || 0, games = stand.games || 0;
  if (games < 1500 || rb < 4) return 1;
  const rbProb = games / rb;
  const rb4 = settings[4] && settings[4].rb, rb2 = settings[2] && settings[2].rb, rb1 = settings[1] && settings[1].rb;
  if (!rb4 || !rb2 || !rb1) return 1;
  if (rbProb <= rb4) return 1;            // 設定4以上のRB → 減点なし
  if (rbProb >= rb1) return 0.12;         // 設定1より悪いRB → ほぼ壊滅
  if (rbProb >= rb2) return 0.3;          // 設定2以下のRB → 大幅減点
  const t = (rbProb - rb4) / (rb2 - rb4); // 設定4〜2の間を線形に 1.0→0.3
  return 1 - t * 0.7;
}

// 【辛口】RBの試行回数が少ないと高設定判定を割り引く。RB主軸ゆえRB数が肝。
function rbConfidence(stand) {
  if (stand.combined_only) return 1;
  const rb = parseInt(stand.rb) || 0;
  if (rb >= 10) return 1;
  if (rb <= 2) return 0.5;
  return 0.5 + (rb - 2) * 0.0625;        // RB2→0.5, RB10→1.0
}

function calcScore(probs, expectedSetting, stand, fit = 1, settings = null) {
  if (!probs || !expectedSetting) return 0;
  const highProb = (probs[4] || 0) + (probs[5] || 0) + (probs[6] || 0);
  const s6prob = probs[6] || 0;
  const gameBonus = Math.min(stand.games / 3000, 1.0);
  // 設定推定の部分は「当てはまり度 × RB確率ペナルティ × RB試行回数の信頼度」で割引（辛口）
  const rbPen = rbPenaltyFactor(stand, settings);
  const rbConf = rbConfidence(stand);
  const settingPart = (highProb * 55 + s6prob * 25) * fit * rbPen * rbConf;
  // 差枚ボーナス: 勝ってても過信しない（BB上振れ差枚対策で+側は弱め+4まで、-側は-8まで素直に減点）
  const diff = stand.diff || 0;
  const diffBonus = stand.combined_only ? 0 : (diff >= 0 ? Math.min(4, diff / 400) : Math.max(-8, diff / 250));
  // 合成のみの店(ダイナム系)はBB上振れを見抜けないぶん一律で辛口割引
  const combPenalty = stand.combined_only ? 0.8 : 1;
  return Math.max(0, Math.min(100, Math.round((settingPart + gameBonus * 20 + diffBonus) * combPenalty)));
}

function scoreToStars(score) {
  if (score >= 80) return '★★★★★';
  if (score >= 60) return '★★★★☆';
  if (score >= 40) return '★★★☆☆';
  if (score >= 20) return '★★☆☆☆';
  return '★☆☆☆☆';
}

function scoreToColor(score) {
  if (score >= 70) return '#e63946';
  if (score >= 50) return '#f4a261';
  if (score >= 30) return '#457b9d';
  return '#adb5bd';
}

function rankMedal(rank) {
  if (rank === 1) return { icon: '🥇', color: '#FFD700' };
  if (rank === 2) return { icon: '🥈', color: '#C0C0C0' };
  if (rank === 3) return { icon: '🥉', color: '#CD7F32' };
  return { icon: `${rank}`, color: '#e63946' };
}

function buildReasonTags(stand, probs, expectedSetting) {
  const tags = [];
  if (!probs) return tags;
  const s6prob = probs[6] || 0;
  const s56prob = (probs[5] || 0) + s6prob;
  const highProb = (probs[4] || 0) + s56prob;
  if (s6prob > 0.3) tags.push({ text: `設定6推定${Math.round(s6prob * 100)}%`, good: true });
  else if (s56prob > 0.4) tags.push({ text: `設定5/6推定${Math.round(s56prob * 100)}%`, good: true });
  else if (highProb > 0.5) tags.push({ text: `高設定推定${Math.round(highProb * 100)}%`, good: true });
  if (!stand.combined_only && stand.rb > 0 && stand.games > 0) {
    const rbRate = stand.games / stand.rb;
    const set = getMachineSettings(stand.machine_name || '');
    if (rbRate < 250) tags.push({ text: `RB好調 1/${Math.round(rbRate)}`, good: true });
    // 【辛口】RBが低設定域なら警告（BB上振れ・差枚に騙されない）
    else if (stand.games >= 1500 && stand.rb >= 4 && set[2] && rbRate >= set[2].rb) {
      tags.push({ text: `RB不調 1/${Math.round(rbRate)}（低設定濃厚）`, good: false });
      if ((stand.diff || 0) > 300) tags.push({ text: 'BB上振れ注意（差枚に騙されるな）', good: false });
    } else if (stand.games >= 1500 && stand.rb >= 4 && set[4] && rbRate > set[4].rb) {
      tags.push({ text: `RBやや不足 1/${Math.round(rbRate)}`, good: false });
    }
  }
  if (stand.combined_only && stand.combined_prob > 0) {
    if (stand.combined_prob < 135) tags.push({ text: `合成好調 1/${Math.round(stand.combined_prob)}`, good: true });
    else if (stand.combined_prob > 170) tags.push({ text: `合成不調 1/${Math.round(stand.combined_prob)}`, good: false });
  }
  if (stand.games > 2000) tags.push({ text: `十分なサンプル ${stand.games}G`, good: true });
  else if (stand.games < 500) tags.push({ text: `サンプル少 ${stand.games}G`, good: false });
  if (expectedSetting < 3) tags.push({ text: '低設定寄り', good: false });
  return tags;
}

// ===== データ =====
let storeData = null;
let prevStoreData = null;
let allStands = [];
let prevAllStands = [];
let historyData = {};  // { "YYYY-MM-DD": { stores: { sid: { machines: [...] } } } }
let prevPivotDate = null;     // 朝イチ基準にした「前日」の日付
let storeTendencyMap = {};    // sid -> analyzeStoreTendency結果（朝イチ台のタグ用）

const GITHUB_BASE = 'https://raw.githubusercontent.com/min-juggler/juggler/main/docs/data/';

// 古いスクリプト由来の店舗IDを正規IDへ寄せる（iOSショートカットの旧版対策）
// 旧スクリプトが勝手に作ったIDを正しい店舗に読み替える。
// 自動生成IDは廃止したが、既に保存されてしまった分と、古いコードが残っている端末からの
// 書き込みに備えて読み替えは残す（消すと同じ店が二重に並ぶ）。
const STORE_ALIAS = {
  'dynam_a736724': 'dynam_tendo',
  'dynam-a736724': 'dynam_tendo',
  'dynam-a725254': 'dynam_yonezawa',
  'pscube_c741309': 'mgm_yonezawa',
  'pscube_c721220': 'vegas_narusawa',
};
const STORE_NAME_FIX = {
  'dynam_tendo': 'ダイナム天童店',
  'dynam_yonezawa': 'ダイナム米沢店',
  'mgm_yonezawa': 'MGM米沢店',
  'vegas_narusawa': 'ベガスベガス成沢店',
  'nagai': 'アイランド長井店',
  'vegas_nanyo': 'ベガスベガス南陽店',
  'dynam_yamagata': 'ダイナム山形店',
  'dynam_sagae': 'ダイナム寒河江店',
};
function normalizeStoresDict(stores) {
  if (!stores) return stores;
  // 【重要】台数ではなく「G数が入っている台の数」で比べる。
  // 旧コードが別キー(toku0/toku1)を読んで全台G数0のまま保存した実例があり、
  // 台数だけで比べると、その空っぽのスナップショットが本物を上書きしかねない。
  const live = s => (s.machines || [])
    .reduce((a, m) => a + (m.stands || []).filter(x => (parseInt(x.games) || 0) > 0).length, 0);
  const cnt = s => (s.machines || []).reduce((a, m) => a + (m.stands ? m.stands.length : 0), 0);
  const better = (a, b) => live(a) !== live(b) ? live(a) > live(b) : cnt(a) > cnt(b);
  for (const [bad, good] of Object.entries(STORE_ALIAS)) {
    if (!stores[bad]) continue;
    if (!stores[good] || better(stores[bad], stores[good])) {
      stores[good] = stores[bad];
    }
    delete stores[bad];
  }
  for (const [id, nm] of Object.entries(STORE_NAME_FIX)) {
    if (stores[id]) stores[id].name = nm;
  }
  return stores;
}

async function loadData() {
  // raw.githubusercontent.com を先に試す（GitHub PagesはCDNキャッシュで更新が遅い）
  const urls = [GITHUB_BASE + 'stores.json', 'data/stores.json'];
  for (const url of urls) {
    try {
      const res = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) continue;
      storeData = await res.json();
      normalizeStoresDict(storeData.stores);
      buildAllStands();
      updateDataStatus();
      populateStoreSelect();
      // 履歴データを読み込む（朝イチ用の前日データもここで作る）
      await loadHistoryData(url.replace('stores.json', ''));
      return true;
    } catch { continue; }
  }
  updateDataStatus(null);
  return false;
}

// ===== 履歴は月ごとのファイルに分割している =====
// 【2026-10-08】1本の history.json が6.0MBまで育ち、書き込みが成立しなくなった。
// GitHubのContents APIはファイル全体を送り直す方式なので、1日分を足すだけでも
// 6MB(base64で約8MB)のアップロードになる。7日ループ×5店で200MB超。
// 当然25秒のガードに間に合わず、履歴だけが永久に保存されない状態になっていた。
// → docs/data/history/YYYY-MM.json に分割。書き込むのは当月分だけなので
//   1回あたり数百KBで済み、月が変われば自然にリセットされる。
const HISTORY_START = '2026-05';   // これより前のデータは存在しない

function historyMonths() {
  const months = [];
  const [sy, sm] = HISTORY_START.split('-').map(Number);
  const now = new Date(businessDate() + 'T00:00:00');
  let y = sy, m = sm;
  // 無限ループ防止の上限付き（240ヶ月＝20年）
  for (let guard = 0; guard < 240; guard++) {
    months.push(`${y}-${String(m).padStart(2, '0')}`);
    if (y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth() + 1)) break;
    m++; if (m > 12) { m = 1; y++; }
  }
  return months;
}

async function loadHistoryData(base) {
  try {
    const months = historyMonths();
    // 月ファイルを並列で取る。存在しない月は404なので黙って飛ばす。
    const parts = await Promise.all(months.map(async (m) => {
      try {
        const r = await fetch(`${base}history/${m}.json?t=${Date.now()}`, { cache: 'no-store' });
        return r.ok ? await r.json() : null;
      } catch { return null; }
    }));
    // 旧 history.json も読む。貼り直していない古いスクリプトはこちらに書き込むので、
    // 黙って消えるのを防ぐ（移行済みなので中身は通常ほぼ空）。
    try {
      const r = await fetch(`${base}history.json?t=${Date.now()}`, { cache: 'no-store' });
      if (r.ok) parts.push(await r.json());
    } catch {}

    historyData = {};
    for (const p of parts) {
      if (!p) continue;
      for (const [d, v] of Object.entries(p)) {
        if (!historyData[d]) { historyData[d] = v; continue; }
        // 同じ日が複数ファイルにある場合は店舗単位でマージ（旧ファイルとの重複対策）
        historyData[d].stores = Object.assign({}, v.stores || {}, historyData[d].stores || {});
      }
    }
    if (!Object.keys(historyData).length) return;
    // 各日の店舗IDも正規化（旧版スクリプト対策）
    for (const day of Object.values(historyData)) {
      if (day && day.stores) normalizeStoresDict(day.stores);
    }
    // 【重要】設定推定の事前確率を、履歴の実測高設定率から構築する。
    // これより前に calcSettingLikelihood を呼ぶと fallback(10%)が使われる。必ず先に走らせること。
    buildEmpiricalPriors();
    // 朝イチ用：最新の履歴日を「前日（据え置き基準）」として展開
    buildPrevFromHistory();
    // 履歴読み込み完了後に傾向タブを更新
    renderTrendTab();
    // 鮮度欄のばらつき告知は配分の計算結果を使う。stores.json と history は別々に
    // 読み込まれるので、どちらが後になってもいいように、ここでもう一度描き直す。
    renderStoreFreshness();
  } catch { historyData = {}; }
}

// 最新の履歴日を「前日（据え置き基準）」として朝イチ用データを作る
function buildPrevFromHistory() {
  prevAllStands = [];
  const dates = Object.keys(historyData || {}).sort();
  if (!dates.length) return;
  prevPivotDate = dates[dates.length - 1];
  const stores = historyData[prevPivotDate]?.stores || {};
  for (const [storeId, store] of Object.entries(stores)) {
    for (const machine of (store.machines || [])) {
      const displayName = hw2fw(machine.machine_name);
      for (const stand of (machine.stands || [])) {
        prevAllStands.push({ ...stand, store_id: storeId, store_name: store.name, machine_name: stand.machine_name || displayName });
      }
    }
  }
}

async function loadPrevData(url) {
  try {
    const res = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    prevStoreData = await res.json();
    normalizeStoresDict(prevStoreData.stores);
    prevAllStands = [];
    for (const [storeId, store] of Object.entries(prevStoreData.stores)) {
      for (const machine of store.machines) {
        const displayName = hw2fw(machine.machine_name);
        for (const stand of machine.stands) {
          prevAllStands.push({ ...stand, store_id: storeId, store_name: store.name, machine_name: displayName });
        }
      }
    }
  } catch { prevAllStands = []; }
}

// その店のデータが「何日前のものか」。stores.json は店ごとに上書きされるので、
// 取得に失敗した店は古いデータが残り続ける。全店共通の fetched_at では気づけない。
// data_date が無い（古い形式の）店は 0 扱いにする＝従来どおり今日のものとみなす。
function storeDataAgeDays(store) {
  if (!store || !store.data_date) return 0;
  const d = new Date(store.data_date + 'T00:00:00');
  if (isNaN(d)) return 0;
  const today = new Date(businessDate() + 'T00:00:00');
  return Math.max(0, Math.round((today - d) / 86400000));
}
// これ以上古い店は「今日の狙い台」から外す。前日データは朝イチ判定で別に使うので1日はOK。
const STALE_STORE_DAYS = 2;

function buildAllStands() {
  allStands = [];
  if (!storeData) return;
  for (const [storeId, store] of Object.entries(storeData.stores)) {
    const age = storeDataAgeDays(store);
    for (const machine of store.machines) {
      // 半角カタカナ → 全角カタカナに変換して表示用に正規化
      const displayName = hw2fw(machine.machine_name);
      for (const stand of machine.stands) {
        allStands.push({ ...stand, store_id: storeId, store_name: store.name,
                         machine_name: displayName, _ageDays: age });
      }
    }
  }
  // 古い店のデータで今日の判定をしない
  allStands = allStands.filter(s => s._ageDays < STALE_STORE_DAYS);

  // BIGしか公開していない店(MGM米沢)は順位付けから外す。
  // 【2026-12-16】それまでMGMのBIGを合算として記録していたため、1/250前後という
  // 有り得ない合算値で判定していた。収集側は直したが、BIGだけでは
  // 設定1(1/287)と設定6(1/241)の分離度が5000Gでも0.77σしかなく、
  // 何回まわしても設定は見分けられない。推測を出すより、出さない方が正しい。
  bbOnlyStores = [...new Set(allStands.filter(s => s.bb_only).map(s => s.store_name))];
  allStands = allStands.filter(s => !s.bb_only);
}

// BIGのみで除外した店の名前。理由を画面に出すために持っておく。
let bbOnlyStores = [];

// 店ごとの鮮度を一覧で出す。古い店を黙って混ぜないための表示。
function renderStoreFreshness() {
  const el = document.getElementById('data-freshness');
  if (!el || !storeData) return;
  const rows = Object.entries(storeData.stores).map(([id, st]) => {
    const age = storeDataAgeDays(st);
    const stale = age >= STALE_STORE_DAYS;
    // data_date が無い＝新しいスクリプトでまだ取り直していない店。
    // 「今日」と言い切ると嘘になるので、分からないことを分からないと出す。
    const unknown = !st.data_date;
    const label = unknown ? '日付不明' : (age === 0 ? '今日' : `${age}日前`);
    const bg = unknown ? '#f0f0f0' : (stale ? '#ffe0e0' : '#e6f4ea');
    const fg = unknown ? '#888'    : (stale ? '#c1121f' : '#2d6a4f');
    return `<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border-radius:10px;font-size:11px;
      background:${bg};color:${fg}">
      ${st.name || id} ${label}${stale ? ' ⚠除外' : ''}</span>`;
  }).join('');
  const anyStale = Object.values(storeData.stores).some(st => storeDataAgeDays(st) >= STALE_STORE_DAYS);
  const anyUnknown = Object.values(storeData.stores).some(st => !st.data_date);
  el.innerHTML = rows
    + (anyStale ? `<div style="font-size:11px;color:#c1121f;margin-top:4px">⚠が付いた店は取得に失敗して古いデータのままです。今日の狙い台からは外しています。</div>` : '')
    + (anyUnknown ? `<div style="font-size:11px;color:#888;margin-top:4px">「日付不明」の店は、新しいスクリプトでまだ取り直していません。1回取得すると日付が入ります。</div>` : '')
    + (bbOnlyStores.length ? `<div style="font-size:11px;color:#c1121f;margin-top:4px">
        ${bbOnlyStores.join('・')}は<b>BIGしか公開していない</b>ため、狙い台の判定から外しています。
        BIGだけでは設定1(1/287)と設定6(1/241)が5000G回しても重なって見分けられません(分離度0.77σ)。
        <span style="color:#888">※2026-12-16まで、この店のBIGを合算として扱う不具合がありました。</span></div>` : '')
    + renderSpreadNotice()
    + renderBorderNotice();
}

// ===== 設定のばらつきの告知 =====
// 【なぜ出すか 2026-12-16】配分推定を直した結果、どの店も「台ごとの設定差が検出できない」
// という答えになった。これを画面に出さないと、★の数だけ見て「良い台がある」と読んでしまう。
// 数字は毎回データから計算し直すので、店が設定を入れ始めたら自然に変わる。
function renderSpreadNotice() {
  const o = EMPIRICAL_PRIOR && EMPIRICAL_PRIOR.overall;
  if (!o || typeof o._phi !== 'number') return '';
  const PAY = {1:97.0,2:98.0,3:99.5,4:102.8,5:105.3,6:109.4};
  const L = o._L, lo = Math.max(1, Math.min(5, Math.floor(L)));
  const pay = PAY[lo] + (PAY[lo+1] - PAY[lo]) * (L - lo);
  const flat = o._phi < 1.15;                 // 設定6が5%混ざれば1.29になる指標
  const over = pay >= 101;
  return `<div style="font-size:11px;margin-top:6px;padding:8px;border-radius:6px;
      background:${flat && !over ? '#ffebee' : '#f1f8e9'};color:#333">
    <b>実測の設定ばらつき</b>（${EMPIRICAL_PRIOR._n.toLocaleString()}台日・1000G以上）<br>
    ばらつき比 <b>${o._phi.toFixed(2)}</b>
    ${flat ? '＝ 台ごとの設定差は検出できない（設定6が5%でも混ざれば1.29になる指標）'
           : '＝ 台ごとに設定差がある'}<br>
    平均の水準 <b>設定${L.toFixed(1)}相当</b>・機械割 <b>${pay.toFixed(1)}%</b>
    ${over ? '（ボーダー101%を超えている）'
           : '<b style="color:#c1121f">（ボーダー101%に届いていない）</b>'}
    ${flat && !over ? '<br><b style="color:#c1121f">→ 絞り込んでも拾えるのは偶然の上振れです。</b>' : ''}
  </div>`;
}

// ===== 交換率ボーダーの告知 =====
// 【なぜ常時出すか】リストが薄い日に、原因が「今日は台が悪い」なのか「交換率で削られている」
// なのかを区別できないと、また同じ間違いをする。前提を毎回見えるところに置く。
function renderBorderNotice() {
  const ids = Object.keys(STORE_RATES);
  if (!ids.length) return '';
  const b = ids.map(borderPayout);
  const lo = Math.min(...b) * 100, hi = Math.max(...b) * 100;
  const cut = 100 - Math.min(...ids.map(id => exchangeYenPerCoin(id) / rentYenPerCoin(id))) * 100;
  const r = n => n.toFixed(1);
  return `<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:#eef4ff;color:#1c3d6e;font-size:11px;line-height:1.6">
    ⚖️ <b>交換率を反映して計算しています（6店とも実質88〜89%の非等価）</b><br>
    持ちメダル遊技があるので<b>ボーダー機械割は ${r(lo)}〜${r(hi)}%</b>。設定4(102.8%)から上がプラス域です。<br>
    ただし勝ったときの取り分は等価より<b>約${Math.round(cut)}%目減り</b>します。効くのは「打てるかどうか」より「勝ち額」の方。<br>
    <b>設定3以下(99.5%)はどう転んでもマイナス。</b>そこは絶対に座らないでください。
  </div>`;
}

// アプリの版。index.html の main.js?v=... と揃えること。
// 【なぜ画面に出すか】スマホで新機能が見えないとき、キャッシュが古いのか
// そもそも入っていないのかが分からず、原因切り分けに何往復もしたため。
const APP_VERSION = '20261217a';

function updateDataStatus() {
  const vEl = document.getElementById('app-version');
  if (vEl) vEl.textContent = 'v' + APP_VERSION;
  renderStoreFreshness();
  const el = document.getElementById('data-last-update');
  if (storeData?.fetched_at) {
    const d = new Date(storeData.fetched_at);
    el.textContent = `最終更新: ${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;
  } else {
    el.textContent = 'データ未取得 — 店舗サイトでブックマークを実行してください';
  }
}

function populateStoreSelect() {
  if (!storeData) return;
  const sel = document.getElementById('select-store');
  sel.innerHTML = '<option value="all">全店舗</option>';
  for (const [id, store] of Object.entries(storeData.stores)) {
    const opt = document.createElement('option');
    opt.value = id; opt.textContent = store.name;
    sel.appendChild(opt);
  }
}

// ===== 分析 =====
// 【夕方型】設定5-6が「ほぼ確定」と言える台か。
// 十分なサンプル(4000G以上)で、合算とRBの"両方"が高設定域で一致している台だけ通す。
// これによりBB上振れで合算だけ良く見える偽物（例:合算1/112だがRB1/303）を弾く。
function isConfirmedHigh(stand, settings) {
  if (!settings) return false;
  const g = stand.games || 0;
  if (stand.combined_only) {
    const tb = parseInt(stand.total_bonus) || 0;
    if (g < 4000 || tb < 10) return false;
    return (g / tb) <= (settings[5] ? settings[5].combined : 128);
  }
  const bb = parseInt(stand.bb) || 0, rb = parseInt(stand.rb) || 0;
  if (g < 4000 || (bb + rb) < 10 || rb < 1) return false;
  const comb = g / (bb + rb), rbProb = g / rb;
  const comb4 = settings[4] ? settings[4].combined : 138;
  const comb5 = settings[5] ? settings[5].combined : 128;
  const rb5 = settings[5] ? settings[5].rb : 255;
  const rb4 = settings[4] ? settings[4].rb : 290;
  const isRbAxis = /ｱｲﾑ|アイム|ﾏｲｼﾞｬｸﾞﾗｰ|マイジャグ/.test(stand.machine_name || '');
  if (isRbAxis) {
    // RB主軸: RBが設定5以下(高設定域) かつ 合算も設定4以下(整合＝BB上振れでない)
    return rbProb <= rb5 && comb <= comb4;
  }
  // ゴーゴー系(合算主軸): 合算が設定5以下 かつ RBも設定4以下(BB上振れの偽物を排除)
  return comb <= comb5 && rbProb <= rb4;
}

// ===== 現地用「この台どう？」判定電卓 =====
// ぶどう総数で設定を補助判定できる機種（マイジャグ/ファンキー/ミスター）。アイム・ゴーゴーはぶどう設定差ほぼ無し。
const BUDOU_MACHINES = ['マイジャグラーⅤ', 'ファンキージャグラー2', 'ミスタージャグラー'];
function budouRelevant(mn) { return BUDOU_MACHINES.some(m => mn.includes(m)); }

// 選択機種に応じてぶどう入力欄の表示/非表示を切り替え
function toggleBudou() {
  const sel = document.getElementById('calc-machine');
  const row = document.getElementById('calc-budou-row');
  if (!sel || !row) return;
  const opt = sel.options[sel.selectedIndex];
  row.style.display = (opt && opt.dataset.budou === '1') ? '' : 'none';
}

// ぶどう確率(1/x)から高設定寄りかの粗い参考判定。※要1500G以上・あくまで補助
function budouHint(bp) {
  if (bp <= 5.85) return { txt: '高設定寄り', good: true };
  if (bp >= 6.05) return { txt: '低設定寄り', good: false };
  return { txt: '中間', good: null };
}

// ===== ぶどうライブカウンター（座ってから数える） =====
let _budouCount = 0;
function budouInc() { _budouCount++; refreshBudou(); }
function budouReset() {
  _budouCount = 0;
  const mg = document.getElementById('calc-mygames'); if (mg) mg.value = '';
  refreshBudou();
}
function myGamesAdd(n) {
  const el = document.getElementById('calc-mygames');
  if (!el) return;
  el.value = Math.max(0, (parseInt(el.value) || 0) + n);
  refreshBudou();
}
function refreshBudou() {
  const cEl = document.getElementById('budou-count');
  const rEl = document.getElementById('budou-rate');
  if (!cEl || !rEl) return;
  const mg = parseInt(document.getElementById('calc-mygames').value) || 0;
  cEl.textContent = _budouCount;
  rEl.textContent = (_budouCount > 0 && mg > 0) ? `1/${(mg / _budouCount).toFixed(2)}` : '1/-';
}

// ===== 確率の自動計算 =====
// 【なぜ必要か】ダイナムとP'sCUBE系(成沢・MGM)は合算しか公開していない。
// でも台のデータ機にはB回数とR回数が出ているので、G数と一緒に入れれば確率に直せる。
// ジャグラーの設定判別はRBが主軸なので、ここが分かるかどうかで精度がまるで違う。
//
// 表示は「1/何回」だけでなく、その数字が設定いくつ相当かまで出す。
// 1/350と言われてもピンと来ないが「設定2〜3相当」なら即座に判断できる。
function _probOf(games, count) {
  return (games > 0 && count > 0) ? games / count : null;
}
// 実測値が設定1〜6のどのあたりかを返す。設定間は線形で補間する（例: 2.4）。
// 設定1より悪ければ 1未満、設定6より良ければ 6超 を返して振り切れを隠さない。
function _settingScale(actual, table, key) {
  if (!actual) return null;
  const v = s => table[s][key];           // 設定が上がるほど小さい値（1/Xが軽くなる）
  if (actual >= v(1)) return 1 - Math.min(1, (actual - v(1)) / Math.max(1, v(1) * 0.2));
  if (actual <= v(6)) return 6 + Math.min(1, (v(6) - actual) / Math.max(1, v(6) * 0.2));
  for (let s = 1; s < 6; s++) {
    const hi = v(s), lo = v(s + 1);
    if (actual <= hi && actual >= lo) return s + (hi - actual) / (hi - lo);
  }
  return null;
}
function _scaleLabel(x) {
  if (x === null) return { txt: '—', color: '#bbb' };
  if (x < 1.0) return { txt: '設定1以下', color: '#c1121f' };
  if (x > 6.0) return { txt: '設定6以上', color: '#1b7a3d' };
  const color = x >= 5 ? '#1b7a3d' : x >= 4 ? '#2d6a4f' : x >= 3 ? '#b36b00' : '#c1121f';
  return { txt: `設定${x.toFixed(1)}相当`, color };
}

function renderProbPanel() {
  const el = document.getElementById('prob-panel');
  if (!el) return;
  const mn = document.getElementById('calc-machine')?.value || '';
  const g  = parseInt(document.getElementById('calc-games')?.value) || 0;
  const bb = parseInt(document.getElementById('calc-bb')?.value) || 0;
  const rb = parseInt(document.getElementById('calc-rb')?.value) || 0;

  if (!g) { el.innerHTML = ''; return; }

  const t = getMachineSettings(mn);
  const pBB = _probOf(g, bb), pRB = _probOf(g, rb), pCO = _probOf(g, bb + rb);
  const fmt = p => p ? `1/${p.toFixed(1)}` : '—';
  const row = (name, p, key, weight) => {
    const lab = _scaleLabel(_settingScale(p, t, key));
    return `<tr>
      <td style="padding:5px 6px;color:#666">${name}</td>
      <td style="padding:5px 6px;font-weight:800;font-size:15px;text-align:right">${fmt(p)}</td>
      <td style="padding:5px 6px;color:${lab.color};font-weight:700;text-align:right">${lab.txt}</td>
      <td style="padding:5px 6px;color:#bbb;font-size:10px">${weight}</td>
    </tr>`;
  };
  // 設定1と設定6の目安も併記する。判断の物差しが無いと数字だけ見ても意味が取れない。
  const ref = `設定1 RB1/${t[1].rb.toFixed(0)}・合算1/${t[1].combined.toFixed(0)} ／ 設定6 RB1/${t[6].rb.toFixed(0)}・合算1/${t[6].combined.toFixed(0)}`;
  // サンプル不足の警告。RBが少ないうちは確率がいくら良くても意味がない。
  let warn = '';
  if (g < 1500) warn = `⚠️ ${g.toLocaleString()}Gはまだ判断材料になりません（最低1,500G、できれば3,000G）`;
  else if (rb < 5) warn = `⚠️ RB${rb}回では確率がブレすぎます。RBが10回を超えてから信用してください`;

  el.innerHTML = `
    <div style="background:#f7f9fc;border:1px solid #e3e8ef;border-radius:10px;padding:8px 6px">
      <div style="font-size:11px;color:#888;padding:0 6px 4px">🧮 ${g.toLocaleString()}G / BB${bb}回 / RB${rb}回 から自動計算</div>
      <table style="width:100%;border-collapse:collapse;font-size:12px">
        ${row('RB（主軸）', pRB, 'rb', '最重要')}
        ${row('合算', pCO, 'combined', '補助')}
        ${row('BB', pBB, 'bb', '参考程度')}
      </table>
      <div style="font-size:10px;color:#aaa;padding:4px 6px 0;border-top:1px solid #eef1f5;margin-top:4px">${ref}</div>
      ${warn ? `<div style="font-size:11px;color:#b36b00;padding:4px 6px 0">${warn}</div>` : ''}
    </div>`;
}

function calcManual() {
  const mn = document.getElementById('calc-machine').value;
  const g = parseInt(document.getElementById('calc-games').value) || 0;
  const bb = parseInt(document.getElementById('calc-bb').value) || 0;
  const rb = parseInt(document.getElementById('calc-rb').value) || 0;
  const myGames = parseInt(document.getElementById('calc-mygames').value) || 0;
  const el = document.getElementById('calc-result');
  if (g <= 0 || (bb + rb) <= 0) {
    el.innerHTML = `<div style="background:#eee;border-radius:8px;padding:12px;font-size:13px">ゲーム数とBB/RBを入れてください。</div>`;
    return;
  }
  const settings = getMachineSettings(mn);
  const stand = { machine_name: mn, games: g, bb, rb, diff: 0 };
  const probs = calcSettingLikelihood(stand, settings);
  const es = calcExpectedSetting(probs);
  const high = probs ? (probs[4] || 0) + (probs[5] || 0) + (probs[6] || 0) : 0;
  const rbAxis = /ｱｲﾑ|アイム|ﾏｲｼﾞｬｸﾞﾗｰ|マイジャグ/.test(mn);
  const rbP = rb > 0 ? g / rb : Infinity;
  const combP = (bb + rb) > 0 ? g / (bb + rb) : Infinity;
  const fmt = v => isFinite(v) ? `1/${Math.round(v)}` : '-';

  // 判定（座る台ガイドの基準に準拠）
  let verdict, cls, note;
  if (g < 2000) {
    verdict = '⏳ まだ判断できない';
    cls = 'calc-wait';
    note = `G${g}はサンプル不足（2000G以上で判定）。この数字はブレます。回してから再判定を。`;
  } else if (rbAxis) {
    if (rbP <= 250) { verdict = '✅ 座ってOK'; cls = 'calc-go'; note = `RB${fmt(rbP)}は設定4以上の域。本物の可能性が高い。`; }
    else if (rbP <= 290) { verdict = '△ 微妙（設定3-4）'; cls = 'calc-mid'; note = `RB${fmt(rbP)}は設定3-4のグレー。他に良い台が空いてればそっち優先。`; }
    else { verdict = '❌ 座るな（低設定濃厚）'; cls = 'calc-stop'; note = `RB${fmt(rbP)}は設定1-2域。合算${fmt(combP)}が良く見えてもBB上振れの罠。`; }
  } else {
    if (combP <= 128 && rbP <= 290) { verdict = '✅ 座ってOK'; cls = 'calc-go'; note = `合算${fmt(combP)}・RB${fmt(rbP)}とも高設定域で一致。本物。`; }
    else if (combP <= 138 && rbP <= 320) { verdict = '△ 微妙（設定4前後）'; cls = 'calc-mid'; note = `合算${fmt(combP)}は設定4級だが確定的でない。`; }
    else { verdict = '❌ 座るな'; cls = 'calc-stop'; note = combP <= 128 ? `合算${fmt(combP)}は良いがRB${fmt(rbP)}が弱くBB偏り。罠の可能性。` : `合算${fmt(combP)}・RB${fmt(rbP)}とも低設定域。`; }
  }
  // ===== 回転数ゲート（現地電卓版） =====
  // ✅が出ても、残り予算で回せるG数が足りなければ勝負として成立しない。✅を格下げする。
  const calcBudget = parseInt(document.getElementById('calc-budget')?.value) || 0;
  const calcStore  = document.getElementById('calc-store')?.value || '';
  let gateHtml = '';
  if (calcBudget > 0) {
    const canPlay = playableGames(calcBudget, 24 * 60, calcStore); // 時間は予算側で律速させる
    const en = edgeVsNoise(probs, mn, calcStore, canPlay);
    const yen = v => (v >= 0 ? '+' : '') + Math.round(v).toLocaleString() + '円';
    const bd = Math.round(borderPayout(calcStore) * 1000) / 10;
    if (en.ev <= 0) {
      // 【交換率負け】資金を足しても解決しない。G数不足とは原因がまったく違うので分けて出す。
      if (verdict.startsWith('✅')) { verdict = '❌ データは良いが交換率で負ける'; cls = 'calc-stop'; }
      gateHtml = `<div class="calc-note" style="background:#ffe9e9;color:#8b1a1a">🔴 この店のボーダー機械割は <b>${bd}%</b>。<br>
        推定される設定の機械割がこれに届かず、期待値は <b>${yen(en.ev)}</b>（${canPlay}G回した場合）。<br>
        <b>資金を足しても解決しません。</b>交換率の分だけ、打つほど負ける台です。</div>`;
    } else if (en.sn < MIN_SIGNAL_NOISE) {
      if (verdict.startsWith('✅')) { verdict = '⚠️ データは良いが資金不足'; cls = 'calc-mid'; }
      gateHtml = `<div class="calc-note" style="background:#fff3cd">⚠️ 予算${calcBudget.toLocaleString()}円では約<b>${canPlay}G</b>しか回せません。<br>
        期待値 <b>${yen(en.ev)}</b> に対しブレ <b>±${Math.round(en.sd).toLocaleString()}円</b>（期待値÷ブレ ${en.sn.toFixed(2)}）。<br>
        <b>これは勝負として成立しません。</b>資金を足せないなら座らないでください。</div>`;
    } else {
      gateHtml = `<div class="calc-note" style="background:#eaf7ee">✔ 予算${calcBudget.toLocaleString()}円で約<b>${canPlay}G</b>回せます。
        期待値 <b>${yen(en.ev)}</b> / ブレ ±${Math.round(en.sd).toLocaleString()}円（${en.sn.toFixed(2)}）</div>`;
    }
    if (!isExchangeRateKnown(calcStore)) {
      gateHtml += `<div class="calc-note" style="background:#ffe9e9;color:#8b1a1a">🔴 この店の<b>交換枚数が未判明</b>です（「非等価」としか公開されていない）。同チェーン店と同じと仮定した暫定値で計算しています。</div>`;
    }
  }

  // ぶどう補助（対象機種＆座ってからカウントした自分の区間のみ）
  let budouHtml = '';
  if (budouRelevant(mn) && _budouCount > 0 && myGames > 0) {
    const bp = myGames / _budouCount;
    const h = budouHint(bp);
    const enough = myGames >= 1500;
    const mark = h.good === true ? '◎' : h.good === false ? '▲' : '・';
    budouHtml = `<div class="calc-note" style="background:#eef7ff">🍇 自分のぶどう 1/${bp.toFixed(2)}（自分の${myGames}Gでぶどう${_budouCount}個）→ ${mark}${h.txt}${enough ? '' : '<br>※自分の回転が1500G未満なのでまだ参考値'}<br><span style="font-size:11px;color:#888">ぶどうは補助。主軸はRB。両方が高設定を示せば確信度アップ。</span></div>`;
  }
  el.innerHTML = `
    <div class="calc-verdict ${cls}">${verdict}</div>
    <div class="calc-stats">
      <span>推定設定 <b>${es ? es.toFixed(1) : '-'}</b></span>
      <span>高設定確率 <b>${Math.round(high * 100)}%</b></span>
      <span>RB <b>${fmt(rbP)}</b></span>
      <span>合算 <b>${fmt(combP)}</b></span>
    </div>
    <div class="calc-note">${note}</div>
    ${gateHtml}
    ${budouHtml}`;
}

function scoreStands(stands, budget, timeMin) {
  return stands.map(stand => {
    const settings = getMachineSettings(stand.machine_name || '');
    const probs = calcSettingLikelihood(stand, settings);
    const expectedSetting = calcExpectedSetting(probs);
    const fit = calcFitQuality(stand, settings);
    const score = calcScore(probs, expectedSetting, stand, fit, settings);
    const expectedProfit = calcExpectedProfitFromProbs(probs, timeMin, budget, stand.store_id, stand.machine_name || '');
    const tags = buildReasonTags(stand, probs, expectedSetting);

    // ===== 回転数ゲート =====
    // データ上は高設定でも、残り予算・時間で回せるG数が足りなければ期待値は分散に埋もれる。
    // 「データが良い」と「勝負として成立する」は別問題。ここで後者を必ず確認する。
    const canPlay = playableGames(budget, timeMin, stand.store_id);
    const en = edgeVsNoise(probs, stand.machine_name || '', stand.store_id, canPlay);
    const noiseOk = en.sn >= MIN_SIGNAL_NOISE;

    const dataHigh = isConfirmedHigh(stand, settings);
    const confirmed = dataHigh && noiseOk;   // 両方満たして初めて✅
    if (dataHigh) {
      tags.unshift({ text: '◎設定5-6ほぼ確定（合算×RB一致）', good: true });
      if (!noiseOk) {
        tags.unshift({
          text: `⚠️回せるのは約${canPlay}G＝勝負にならない（期待値${en.ev >= 0 ? '+' : ''}${Math.round(en.ev).toLocaleString()}円 / ブレ±${Math.round(en.sd).toLocaleString()}円）`,
          good: false,
        });
      }
    }
    return { ...stand, probs, expectedSetting, score, expectedProfit, tags,
             _confirmed: confirmed, _dataHigh: dataHigh, _edge: en };
  });
}

// ===== 推奨ログと自動採点 =====
// 【なぜ必要か】シミュレーションでの検証は「アプリのモデルが正しい」前提でしか回せない。
// 設定値テーブルや尤度の作り方そのものが間違っていた場合、それでは絶対に見つからない。
// 見つける方法は1つだけ：「今日これを推した」を先に記録し、閉店データで答え合わせすること。
// 後出しでは意味がないので、記録は必ず推奨を表示した瞬間に取る。
const PICKS_KEY = 'juggler_picks_v1';
const PICKS_MAX_DAYS = 120;
// 記録時のG数が最終G数のこの割合を超えていたら「ほぼ閉店後に見ただけ」なので採点から除く。
// これを入れないと、夜遅くに開いた日の的中率が勝手に上がって自分を騙すことになる。
const PICKS_EARLY_RATIO = 0.75;

// 営業日。深夜〜早朝に見たときは前日扱いにする。
function businessDate(iso) {
  const d = iso ? new Date(iso) : new Date();
  if (d.getHours() < 6) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const loadPicks = () => Storage.get(PICKS_KEY, []) || [];
const savePicks = (a) => Storage.set(PICKS_KEY, a);

function recordPicks(list) {
  if (!list || !list.length || !storeData) return;
  const date = businessDate(storeData.fetched_at);
  const picks = loadPicks();
  const seen = new Set(picks.map(p => p.d + '|' + p.sid + '|' + p.rack));
  let added = 0;
  for (const s of list) {
    const key = date + '|' + s.store_id + '|' + s.rack_no;
    if (seen.has(key)) continue; // その日の最初の推奨だけを残す（後から良い方に書き換えない）
    seen.add(key);
    picks.push({
      d: date, sid: s.store_id, rack: String(s.rack_no), mn: s.machine_name || '',
      g: s.games || 0, bb: s.bb || 0, rb: s.rb || 0,
      p56: (s.probs ? (s.probs[5] || 0) + (s.probs[6] || 0) : 0),
      es: s.expectedSetting || 0, sc: s.score || 0,
      conf: !!s._confirmed, dh: !!s._dataHigh,
      sn: (s._edge && s._edge.sn) || 0,
      ts: new Date().toISOString(),
    });
    added++;
  }
  if (!added) return;
  const days = [...new Set(picks.map(p => p.d))].sort();
  if (days.length > PICKS_MAX_DAYS) {
    const cut = days[days.length - PICKS_MAX_DAYS];
    savePicks(picks.filter(p => p.d >= cut));
  } else savePicks(picks);
}

// 記録した推奨を、その日の最終データ(history.json)と突き合わせて採点する。
function scorePicks() {
  const picks = loadPicks();
  const rows = [];
  let pending = 0, tooLate = 0;
  for (const p of picks) {
    const day = (historyData || {})[p.d];
    const store = day && day.stores && day.stores[p.sid];
    if (!store) { pending++; continue; }
    let fin = null;
    for (const m of store.machines || []) {
      const hit = (m.stands || []).find(st => String(st.rack_no) === p.rack);
      if (hit) { fin = { ...hit, machine_name: hw2fw(m.machine_name || '') }; break; }
    }
    if (!fin || !(fin.games > 0)) { pending++; continue; }
    if (p.g > fin.games * PICKS_EARLY_RATIO) { tooLate++; continue; }
    rows.push({
      ...p, fg: fin.games, fbb: fin.bb, frb: fin.rb, fdiff: fin.diff,
      hit: isConfirmedHigh(fin, getMachineSettings(fin.machine_name)),
    });
  }
  return { rows, pending, tooLate, total: picks.length };
}

function renderPicksReview() {
  const sec = document.getElementById('review-section');
  const body = document.getElementById('review-body');
  if (!sec || !body) return;
  sec.classList.remove('hidden');
  const { rows, pending, tooLate, total } = scorePicks();
  const need = 40;
  if (rows.length < 5) {
    body.innerHTML = `<p style="font-size:13px;color:#666;padding:0 16px 16px;line-height:1.7">
      推奨した台を自動で記録しています。翌日以降、閉店データが揃った分から自動で採点されます。<br>
      記録 <b>${total}</b>件 / 採点済み <b>${rows.length}</b>件 / 結果待ち <b>${pending}</b>件${tooLate ? ` / 対象外 ${tooLate}件（閉店間際に見た分）` : ''}<br>
      <span style="color:#999">目安として${need}件たまると、確率表示が正しいかどうか判断できます。</span></p>`;
    return;
  }
  const buckets = [[0, .2], [.2, .4], [.4, .6], [.6, .8], [.8, 1.01]];
  let sp = 0, sa = 0;
  const trs = buckets.map(([lo, hi]) => {
    const b = rows.filter(r => r.p56 >= lo && r.p56 < hi);
    if (!b.length) return `<tr><td>${Math.round(lo * 100)}〜${Math.min(100, Math.round(hi * 100))}%</td><td colspan="4" style="color:#bbb">-</td></tr>`;
    const pred = b.reduce((a, r) => a + r.p56, 0) / b.length * 100;
    const act = b.filter(r => r.hit).length / b.length * 100;
    sp += pred * b.length; sa += act * b.length;
    const gap = pred - act;
    const col = Math.abs(gap) <= 10 ? '#2d6a4f' : (gap > 0 ? '#e63946' : '#c77800');
    return `<tr><td>${Math.round(lo * 100)}〜${Math.min(100, Math.round(hi * 100))}%</td>
      <td>${b.length}</td><td>${pred.toFixed(0)}%</td><td><b>${act.toFixed(0)}%</b></td>
      <td style="color:${col};font-weight:600">${gap >= 0 ? '+' : ''}${gap.toFixed(0)}</td></tr>`;
  }).join('');
  const confRows = rows.filter(r => r.conf);
  const confTxt = confRows.length
    ? `✅が付いた台 <b>${confRows.length}</b>件 → 実際に高設定だったのは <b>${(confRows.filter(r => r.hit).length / confRows.length * 100).toFixed(0)}%</b>`
    : '✅が付いた台はまだありません';
  const diffRows = rows.filter(r => typeof r.fdiff === 'number' && r.fdiff !== 0);
  const diffTxt = diffRows.length
    ? `推奨した台のその日の差枚 平均 <b>${Math.round(diffRows.reduce((a, r) => a + r.fdiff, 0) / diffRows.length).toLocaleString()}枚</b>（${diffRows.length}件）`
    : '';
  const avgG = Math.round(rows.reduce((a, r) => a + r.g, 0) / rows.length);
  body.innerHTML = `
    <p style="font-size:12px;color:#666;padding:0 16px 8px;line-height:1.6">
      「高設定確率X%」と表示した台が、閉店データで本当に高設定だった割合。<br>
      <b>ズレがプラス＝盛りすぎ</b>（実際より高く表示している）。0に近いほど信頼できます。</p>
    <div style="padding:0 16px 8px;overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="background:#f5f5f5;text-align:left">
          <th style="padding:6px">表示した確率</th><th>件数</th><th>表示</th><th>実際</th><th>ズレ</th>
        </tr></thead>
        <tbody>${trs}</tbody>
      </table>
    </div>
    <p style="font-size:12px;color:#666;padding:0 16px 16px;line-height:1.8">
      全体 ${rows.length}件：表示平均 ${(sp / rows.length).toFixed(0)}% / 実際 ${(sa / rows.length).toFixed(0)}%<br>
      ${confTxt}<br>${diffTxt ? diffTxt + '<br>' : ''}
      <span style="color:#999">記録時の平均G数 ${avgG.toLocaleString()}G / 結果待ち ${pending}件${tooLate ? ` / 対象外 ${tooLate}件` : ''}</span>
    </p>`;
}

function analyze() {
  const budget = parseInt(document.getElementById('input-budget').value) || 5000;
  const timeMin = parseInt(document.getElementById('input-time').value) || 60;
  const storeFilter = document.getElementById('select-store').value;

  const filterStore = stands => storeFilter === 'all' ? stands : stands.filter(s => s.store_id === storeFilter);

  // ===== 店舗の据え置き傾向を全店分まとめて算出 =====
  buildTendencyMap();

  // ===== 店舗の傾向（据え置き分析） =====
  renderTendency(storeFilter);

  // ===== 朝イチランキング（前日データ） =====
  const prevStands = filterStore(prevAllStands);
  if (prevStands.length > 0) {
    const prevScored = scoreStands(prevStands, budget, timeMin).sort((a, b) => b.score - a.score);
    // 前日スコア40以上 = 据え置き期待台
    const morning = prevScored.filter(s => s.score >= 40).slice(0, 10);
    morning.forEach(s => { s._morning = true; });
    renderMorningList(morning);
  } else {
    document.getElementById('morning-section').classList.add('hidden');
  }

  // ===== 夕方ランキング（当日データ・1000G以上） =====
  const todayStands = filterStore(allStands);
  if (todayStands.length === 0) { showEmptyState(); return; }

  const scored = scoreStands(todayStands, budget, timeMin).sort((a, b) => b.score - a.score);

  // ===== 辛口判定（鉄板台 / 撤退推奨） =====
  // 仕事終わり到着前提: 当日データで「設定5以上が濃厚」かつ十分なサンプルの台だけ
  const high56 = s => (s.probs ? (s.probs[5] || 0) + (s.probs[6] || 0) : 0);
  const verdict = scored.filter(s => s.games >= VERDICT_MIN_GAMES && high56(s) >= VERDICT_MIN_HIGH56).slice(0, 8);
  renderVerdict(verdict);

  // 夕方：◎確定台(4000G+/合算×RB一致)を最優先で、次に1000G以上の高スコア台
  const evening = scored
    .filter(s => s._confirmed || (s.games >= 1000 && s.score >= 45))
    .sort((a, b) => (b._confirmed ? 1 : 0) - (a._confirmed ? 1 : 0) || b.score - a.score)
    .slice(0, 10);
  renderEveningList(evening);
  // 【重要】表示したものをそのまま記録する。後から良い方に選び直さないこと。
  recordPicks(evening);
  renderPicksReview();
  renderAllStands(scored);
  // 店舗フィルターに合わせて傾向タブの店舗も切り替え
  if (storeFilter !== 'all') trendStoreId = storeFilter;
  renderTrendTab();
}

// 店舗の据え置き傾向を履歴から分析
// 高設定=推定設定4.2以上(3000G以上)。前日高設定→翌日も高設定の割合を全体率と比較
function analyzeStoreTendency(sid) {
  const dates = Object.keys(historyData).sort();
  const highByDate = {}, allByDate = {};
  const rack = {}; // rk -> {hi, tot, machine}
  let baseHit = 0, baseTot = 0;
  for (const d of dates) {
    const machines = historyData[d]?.stores?.[sid]?.machines || [];
    const high = new Set(), all = new Set();
    for (const m of machines) for (const st of (m.stands || [])) {
      const s = { ...st, machine_name: st.machine_name || m.machine_name };
      if (!(s.games >= 3000)) continue;
      const es = calcExpectedSetting(calcSettingLikelihood(s, getMachineSettings(s.machine_name || '')));
      if (es == null) continue;
      const rk = String(s.rack_no);
      all.add(rk); baseTot++;
      const r = rack[rk] || (rack[rk] = { hi: 0, tot: 0, machine: s.machine_name });
      r.tot++;
      if (es >= 4.2) { high.add(rk); baseHit++; r.hi++; }
    }
    highByDate[d] = high; allByDate[d] = all;
  }
  let contHit = 0, contTot = 0;
  for (let i = 1; i < dates.length; i++) {
    const prevH = highByDate[dates[i - 1]] || new Set();
    const curH = highByDate[dates[i]] || new Set();
    const curAll = allByDate[dates[i]] || new Set();
    for (const rk of prevH) {
      if (!curAll.has(rk)) continue; // 翌日も十分回っている台のみ対象
      contTot++;
      if (curH.has(rk)) contHit++;
    }
  }
  const base = baseTot ? baseHit / baseTot : 0;
  const cont = contTot ? contHit / contTot : 0;
  let signal = 'none';
  if (contTot >= 10) signal = cont >= base * 1.3 ? 'strong' : (cont > base ? 'weak' : 'none');
  // データの信頼度（日数と連続判定サンプル数から）
  let confidence = 'low';
  if (dates.length >= 20 && contTot >= 20) confidence = 'high';
  else if (dates.length >= 12 && contTot >= 10) confidence = 'mid';
  const needDays = confidence === 'low' ? Math.max(1, 14 - dates.length) : 0;
  // 高設定を入れやすい台番号（朝イチの目安）: 全体率の1.5倍以上 & 6日以上記録
  const rackRows = Object.entries(rack)
    .filter(([rk, r]) => r.tot >= 6 && r.hi >= 2 && r.hi / r.tot >= Math.max(0.35, base * 1.5))
    .map(([rk, r]) => ({ rack: rk, hi: r.hi, tot: r.tot, rate: r.hi / r.tot, machine: r.machine }))
    .sort((a, b) => b.rate - a.rate || b.tot - a.tot)
    .slice(0, 6);
  return { days: dates.length, base, cont, contTot, signal, confidence, needDays, rackRows };
}

// 全店舗の据え置き傾向をまとめて算出（朝イチ台のタグ付け用にキャッシュ）
function buildTendencyMap() {
  storeTendencyMap = {};
  for (const sid of Object.keys(storeData?.stores || {})) {
    try { storeTendencyMap[sid] = analyzeStoreTendency(sid); } catch { /* skip */ }
  }
}

// 判定に十分なサンプル(前日高設定→翌日の連続判定数)があるか。
// 日数ではなくサンプル数が主軸。小規模店は日数が多くてもサンプルが貯まりにくい。
function tendencyHasEnough(t) { return t && t.contTot >= 3; }

// 据え置き店としての分かりやすい判定文（信頼度込み）
function tendencyVerdict(t) {
  // サンプルが極端に少ない場合のみ「判定中」
  if (!tendencyHasEnough(t)) {
    let note;
    if (!t) note = 'まだ判定に十分なデータがありません';
    else if (t.days < 14) note = `あと約${Math.max(1, 14 - t.days)}日通えばラフ判定できます（現在${t.days}日分）`;
    else note = `据え置き判定のサンプル不足（${t.days}日分あるが対象台が少ない小規模店）。3000G以上回る台が増えると判定できます。`;
    return { label: '⏳ 判定中（データ不足）', cls: 't-none', note };
  }
  const ratio = t.base > 0 ? t.cont / t.base : 0;
  const hitPct = Math.round(t.cont * 100);       // 前日高→翌日も高の「絶対的中率」
  const dropPct = Math.round((1 - t.cont) * 100); // 翌日は高設定でなかった率
  // サンプルが中途半端(3〜7件) or 信頼度lowなら「参考」扱い
  const rough = t.contTot < 8 || t.confidence === 'low';
  const conf = t.confidence === 'high' ? '信頼度:高'
    : rough ? `参考(サンプル${t.contTot}件)` : '信頼度:中';
  // 【重要】比率だけでなく「絶対的中率」を主軸に判定する。
  // 比率が1.3倍でも的中率が3割なら「7割外れる」ので据え置き店とは呼ばない。
  const strongAbs = t.cont >= 0.45 && ratio >= 1.3;  // 半分近く残る＝本当に信頼できる
  const midAbs    = t.cont >= 0.35 && ratio >= 1.15; // 多少は効くが過信禁物
  if (strongAbs && !rough) return {
    label: '✅ 据え置き店', cls: 't-strong', conf,
    note: `前日の高設定台の${hitPct}%が翌日も高設定（通常の${ratio.toFixed(1)}倍）。朝イチは昨日の高設定台（🌅）が比較的信頼できる。それでも当日データで最終確認を。` };
  if (midAbs || (strongAbs && rough)) return {
    label: '△ やや据え置き（参考）', cls: 't-weak', conf,
    note: `前日高設定台が翌日も残る率は${hitPct}%止まり（通常の${ratio.toFixed(1)}倍）。多少の傾向はあるが過信は禁物。席は投入頻度で選び、当日データで確定させるのが安全。` };
  return { label: '❌ 据え置き弱い（リセット寄り）', cls: 't-none', conf,
    note: `前日高設定台が翌日も高設定なのは${hitPct}%だけ（約${dropPct}%は転落）。昨日の台は当てにせず、当日の実測（RB確率・合算）で判断を。朝イチ据え置き狙いは博打になりやすい。` };
}

function renderTendency(storeFilter) {
  const section = document.getElementById('tendency-section');
  const list = document.getElementById('tendency-list');
  if (!historyData || Object.keys(historyData).length < 3) { section.classList.add('hidden'); return; }

  const sids = storeFilter === 'all'
    ? Object.keys(storeData?.stores || {})
    : [storeFilter];
  const cards = [];
  for (const sid of sids) {
    const name = storeData?.stores?.[sid]?.name || sid;
    const t = analyzeStoreTendency(sid);
    const v = tendencyVerdict(t);
    // サンプルが極端に少ない店だけ判定文を大きく出す（3件以上あれば参考として詳細表示）
    if (!tendencyHasEnough(t)) {
      cards.push(`<div class="tendency-card">
        <div class="t-store">${name}</div>
        <div class="t-verdict ${v.cls}">${v.label}</div>
        <div class="t-advice">${v.note}</div></div>`);
      continue;
    }
    const ratio = t.base > 0 ? (t.cont / t.base) : 0;
    const advice = v.note;
    let rackHtml = '';
    if (t.rackRows && t.rackRows.length) {
      const items = t.rackRows.map(r =>
        `<div class="t-rack-item"><span class="t-rack-no">${r.rack}番</span>
         <span class="t-rack-machine">${hw2fw(r.machine || '')}</span>
         <span class="t-rack-rate">過去${r.tot}日中${r.hi}日 (${Math.round(r.rate * 100)}%)</span></div>`
      ).join('');
      rackHtml = `<div class="t-rack-wrap">
        <div class="t-rack-title">🎯 高設定を入れやすい台（朝イチの目安）</div>
        ${items}
        <div class="t-rack-note">※過去データの傾向です。当日のデータが出たら上の判定を優先してください。</div>
      </div>`;
    }
    cards.push(`<div class="tendency-card">
      <div class="t-store">${name}</div>
      <div class="t-verdict ${v.cls}">${v.label} <span class="t-conf">${v.conf || ''}</span></div>
      <div class="t-row"><span>全体の高設定率</span><span class="t-val">${Math.round(t.base * 100)}%</span></div>
      <div class="t-row"><span>前日高設定→翌日も高設定</span><span class="t-val">${Math.round(t.cont * 100)}%${ratio >= 1.1 ? `（通常の${ratio.toFixed(1)}倍）` : ''}</span></div>
      <div class="t-row"><span>分析サンプル</span><span class="t-val">${t.days}日 / ${t.contTot}件</span></div>
      <div class="t-advice">💡 ${advice}</div>
      ${rackHtml}
    </div>`);
  }
  if (cards.length === 0) { section.classList.add('hidden'); return; }
  section.classList.remove('hidden');
  list.innerHTML = cards.join('');
}

function renderVerdict(stands) {
  const section = document.getElementById('verdict-section');
  const banner = document.getElementById('verdict-banner');
  const list = document.getElementById('verdict-list');
  section.classList.remove('hidden');

  if (stands.length === 0) {
    banner.className = 'verdict-banner verdict-stop';
    banner.innerHTML = `
      <div class="verdict-title">🚪 今日は打てる台なし</div>
      <div class="verdict-sub">基準（設定5以上の確率${Math.round(VERDICT_MIN_HIGH56*100)}%以上・${VERDICT_MIN_GAMES.toLocaleString()}G以上）を満たす台がありません。<br>無理に打たず<b>撤退推奨</b>です。</div>`;
    list.innerHTML = '';
    return;
  }

  // 【重要】設定判別が「良い」ことと、収支がプラスになることは別問題。
  // 交換率を入れた結果ボーダーが機械割の上限を超えている場合、鉄板でも打てば負ける。
  // ここで止めないと「🔥鉄板候補＝打ち」という表示だけが独り歩きする。535の再発防止。
  const allNegative = stands.every(s => s._edge && s._edge.ev <= 0);
  if (allNegative) {
    const b = Math.round(borderPayout(stands[0].store_id) * 1000) / 10;
    banner.className = 'verdict-banner verdict-stop';
    banner.innerHTML = `
      <div class="verdict-title">⚠️ 設定は良いが、打つと負ける ${stands.length}台</div>
      <div class="verdict-sub">設定判別としては高設定濃厚ですが、<b>交換率を引くと期待値がマイナス</b>です（ボーダー機械割 ${b}%）。<br>
        再プレイ条件が確認できるまでは<b>座らないでください</b>。判別の練習台として見るだけにします。</div>`;
    list.innerHTML = stands.map((s, i) => buildStandCard(s, i + 1, '判別◎/収支×')).join('');
    return;
  }

  banner.className = 'verdict-banner verdict-go';
  banner.innerHTML = `
    <div class="verdict-title">🔥 鉄板候補 ${stands.length}台</div>
    <div class="verdict-sub">この台が<b>空いていたら打ち</b>。<br>全部埋まっていて空かないなら撤退推奨です。</div>`;
  list.innerHTML = stands.map((s, i) => buildStandCard(s, i + 1, '鉄板候補')).join('');
}

function renderMorningList(stands) {
  const section = document.getElementById('morning-section');
  const list = document.getElementById('morning-list');
  const badge = document.getElementById('morning-count');
  section.classList.remove('hidden');
  badge.textContent = `${stands.length}台`;
  if (stands.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="icon">🌅</div><p>前日データがありません</p></div>`;
    return;
  }
  // 各台に「その店が据え置き店か」のタグを付ける（信頼して狙えるか一目で分かるように）
  stands.forEach(s => { s._trust = morningTrustTag(s.store_id); });
  list.innerHTML = stands.map((s, i) => buildStandCard(s, i + 1, '昨日高設定')).join('');
}

// 朝イチ台に出す「据え置き信頼度」タグ
function morningTrustTag(sid) {
  const t = storeTendencyMap[sid];
  const v = tendencyVerdict(t);
  const hitPct = t && t.cont ? Math.round(t.cont * 100) : null;
  if (v.cls === 't-strong') return { text: `✅ 据え置き傾向あり（翌日も高${hitPct}%）当日で最終確認`, good: true };
  if (v.cls === 't-weak')   return { text: `△ 据え置き弱め（翌日も高${hitPct}%）参考程度`, good: false };
  if (t && (t.confidence === 'low' || t.contTot < 8))
    return { text: '⚠️ 据え置きデータ不足 自己責任', good: false };
  return { text: `❌ リセット寄り（翌日も高${hitPct ?? '?'}%）朝イチは博打`, good: false };
}

function renderEveningList(stands) {
  const section = document.getElementById('evening-section');
  const list = document.getElementById('evening-list');
  const badge = document.getElementById('evening-count');
  section.classList.remove('hidden');
  badge.textContent = `${stands.length}台`;
  if (stands.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="icon">🌆</div><p>1000G以上の高設定期待台がありません</p></div>`;
    return;
  }
  list.innerHTML = stands.map((s, i) => buildStandCard(s, i + 1, '設定確定期待')).join('');
}

// ===== 描画 =====
function renderRecommendList(stands) {
  const section = document.getElementById('recommend-section');
  const list = document.getElementById('recommend-list');
  const badge = document.getElementById('recommend-count');
  section.classList.remove('hidden');
  badge.textContent = `${stands.length}台`;
  if (stands.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="icon">🔍</div><p>条件に合う台が見つかりません</p></div>`;
    return;
  }
  list.innerHTML = stands.map((s, i) => buildStandCard(s, i + 1)).join('');
}

function buildStandCard(s, rank, label = null) {
  const medal = rankMedal(rank);
  const stars = scoreToStars(s.score);
  const color = scoreToColor(s.score);
  const rankClass = rank <= 3 ? `rank-${rank}` : '';
  const bbRate = s.bb > 0 ? `1/${Math.round(s.games / s.bb)}` : '-';
  const rbRate = s.rb > 0 ? `1/${Math.round(s.games / s.rb)}` : '-';
  const combinedRate = s.combined_only
    ? (s.combined_prob > 0 ? `1/${Math.round(s.combined_prob)}` : '-')
    : ((s.bb + s.rb) > 0 ? `1/${Math.round(s.games / (s.bb + s.rb))}` : '-');
  const estSetting = s.expectedSetting ? s.expectedSetting.toFixed(1) : '-';
  const profitClass = (s.expectedProfit || 0) >= 0 ? 'expect-positive' : 'expect-negative';
  const profitSign = (s.expectedProfit || 0) >= 0 ? '+' : '';
  const profitText = s.expectedProfit !== null
    ? `<span class="${profitClass}">${profitSign}${s.expectedProfit.toLocaleString()}円</span>`
    : '<span>-</span>';
  const tagsHtml = ((s._trust ? [s._trust] : []).concat(s.tags)).map(t =>
    `<span class="tag ${t.good ? 'tag-good' : 'tag-warn'}">${t.text}</span>`
  ).join('');

  // 設定確率のミニバー（設定4〜6の合計）
  const highProb = ((s.probs?.[4] || 0) + (s.probs?.[5] || 0) + (s.probs?.[6] || 0)) * 100;

  return `
  <div class="stand-card ${rankClass}" onclick="showDetail('${s.store_id}','${s.rack_no}')">
    <div class="stand-card-header">
      <div class="stand-rank" style="color:${medal.color}">${medal.icon}</div>
      <div class="stand-info">
        <div class="stand-machine">${s.machine_name || '-'}</div>
        <div class="stand-rack">${s.rack_no}番台</div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:2px">
          <div class="stand-store-tag">🏪 ${s.store_name}</div>
          ${label ? `<div class="stand-store-tag" style="background:#fff3cd;color:#856404">⭐ ${label}</div>` : ''}
        </div>
      </div>
      <div style="text-align:right">
        <div class="stars">${stars}</div>
        <div class="score-label" style="color:${color}">スコア ${s.score}</div>
      </div>
    </div>
    <div class="stand-data-grid">
      ${s.combined_only ? `
      <div class="stand-data-cell">
        <span class="data-label">G数</span>
        <span class="data-value">${(s.games||0).toLocaleString()}</span>
      </div>
      <div class="stand-data-cell">
        <span class="data-label">大当り</span>
        <span class="data-value">${s.total_bonus||0}回</span>
      </div>
      <div class="stand-data-cell">
        <span class="data-label">合成確率</span>
        <span class="data-value">${combinedRate}</span>
      </div>` : `
      <div class="stand-data-cell">
        <span class="data-label">BB確率</span>
        <span class="data-value">${bbRate}</span>
      </div>
      <div class="stand-data-cell">
        <span class="data-label">RB確率</span>
        <span class="data-value">${rbRate}</span>
      </div>
      <div class="stand-data-cell">
        <span class="data-label">合算</span>
        <span class="data-value">${combinedRate}</span>
      </div>`}
      <div class="stand-data-cell">
        <span class="data-label">推定設定</span>
        <span class="data-value" style="color:${color}">${estSetting}</span>
      </div>
    </div>
    <div class="setting-bar-wrap">
      <div class="setting-bar-label">
        <span>高設定（4以上）確率</span>
        <span style="color:${color}">${Math.round(highProb)}%</span>
      </div>
      <div class="setting-bar-track">
        <div class="setting-bar-fill" style="width:${Math.min(100, highProb)}%;background:${color}"></div>
      </div>
    </div>
    <div class="expect-line">
      <span>期待収支（目安）</span>
      ${profitText}
    </div>
    ${tagsHtml ? `<div class="reason-tags">${tagsHtml}</div>` : ''}
  </div>`;
}

function renderAllStands(stands) {
  document.getElementById('all-stands-section').classList.remove('hidden');
  document.getElementById('all-stands-list').innerHTML = stands.map((s, i) => buildStandCard(s, i + 1)).join('');
}

function showEmptyState() {
  document.getElementById('recommend-section').classList.remove('hidden');
  document.getElementById('recommend-list').innerHTML =
    `<div class="empty-state"><div class="icon">📭</div><p>scraper.pyを実行してデータを取得してください</p></div>`;
}

// ===== 台詳細モーダル（グラフ付き） =====
let chartSetting = null;
let chartProb = null;

function showDetail(storeId, rackNo) {
  const stand = allStands.find(s => s.store_id === storeId && String(s.rack_no) === String(rackNo));
  if (!stand) return;

  const settings = getMachineSettings(stand.machine_name || '');
  const probs = calcSettingLikelihood(stand, settings);

  const bbRate = stand.bb > 0 ? `1/${Math.round(stand.games / stand.bb)}` : '-';
  const rbRate = stand.rb > 0 ? `1/${Math.round(stand.games / stand.rb)}` : '-';
  const diffColor = (stand.diff || 0) >= 0 ? '#2d6a4f' : '#e63946';
  const diffSign = (stand.diff || 0) >= 0 ? '+' : '';
  const combRate = stand.combined_prob > 0 ? `1/${Math.round(stand.combined_prob)}` : '-';

  const modalCells = stand.combined_only ? `
      <div class="modal-cell"><div class="label">ゲーム数</div><div class="value">${(stand.games||0).toLocaleString()}G</div></div>
      <div class="modal-cell"><div class="label">大当り回数</div><div class="value">${stand.total_bonus||0}回</div></div>
      <div class="modal-cell"><div class="label">合成確率</div><div class="value">${combRate}</div></div>
      <div class="modal-cell"><div class="label">推定設定</div><div class="value">${stand.expectedSetting?stand.expectedSetting.toFixed(1):'-'}</div></div>` : `
      <div class="modal-cell"><div class="label">ゲーム数</div><div class="value">${(stand.games||0).toLocaleString()}G</div></div>
      <div class="modal-cell"><div class="label">差枚数</div><div class="value" style="color:${diffColor}">${diffSign}${(stand.diff||0).toLocaleString()}</div></div>
      <div class="modal-cell"><div class="label">BB確率</div><div class="value">${bbRate}</div></div>
      <div class="modal-cell"><div class="label">RB確率</div><div class="value">${rbRate}</div></div>`;

  document.getElementById('modal-body').innerHTML = `
    <h3>${stand.machine_name} <span style="color:#e63946">${stand.rack_no}番台</span></h3>
    <p style="color:#999;font-size:12px;margin-bottom:14px">${stand.store_name}${stand.combined_only?' ・BB/RB内訳なし(合成確率で判定)':''}</p>
    <div class="modal-grid">${modalCells}</div>

    <h4 style="font-size:13px;font-weight:700;margin:14px 0 8px;color:#555">設定推測確率</h4>
    <div style="position:relative;height:160px">
      <canvas id="chart-setting-prob"></canvas>
    </div>

    <h4 style="font-size:13px;font-weight:700;margin:16px 0 8px;color:#555">BB/RB確率 vs 設定基準値</h4>
    <div style="position:relative;height:160px">
      <canvas id="chart-bb-rb"></canvas>
    </div>
  `;

  document.getElementById('modal-overlay').classList.remove('hidden');

  // 少し待ってからグラフ描画（DOM確定後）
  requestAnimationFrame(() => {
    drawSettingProbChart(probs);
    drawBBRBChart(stand, settings);
  });
}

function drawSettingProbChart(probs) {
  if (chartSetting) { chartSetting.destroy(); chartSetting = null; }
  const canvas = document.getElementById('chart-setting-prob');
  if (!canvas) return;

  if (!probs) {
    canvas.parentElement.innerHTML = '<p style="color:#999;font-size:13px;padding:20px 0;text-align:center">ゲーム数不足（最低100G必要）</p>';
    return;
  }

  const labels = ['設定1', '設定2', '設定3', '設定4', '設定5', '設定6'];
  const values = [1,2,3,4,5,6].map(s => Math.round((probs[s] || 0) * 100));
  const colors = values.map((v, i) => {
    if (i >= 4) return '#e63946';
    if (i >= 3) return '#f4a261';
    return '#adb5bd';
  });

  chartSetting = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: colors,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ` ${ctx.raw}%` } }
      },
      scales: {
        y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%', font: { size: 11 } }, grid: { color: '#f0f0f0' } },
        x: { ticks: { font: { size: 11 } }, grid: { display: false } }
      }
    }
  });
}

function drawBBRBChart(stand, settings) {
  if (chartProb) { chartProb.destroy(); chartProb = null; }
  const canvas = document.getElementById('chart-bb-rb');
  if (!canvas) return;

  const labels = ['設定1', '設定2', '設定3', '設定4', '設定5', '設定6'];
  const bbBaselines = [1,2,3,4,5,6].map(s => +(1 / settings[s].bb * 1000).toFixed(2));
  const rbBaselines = [1,2,3,4,5,6].map(s => +(1 / settings[s].rb * 1000).toFixed(2));
  const actualBB = stand.bb && stand.games ? +(stand.bb / stand.games * 1000).toFixed(2) : null;
  const actualRB = stand.rb && stand.games ? +(stand.rb / stand.games * 1000).toFixed(2) : null;

  chartProb = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'BB基準値',
          data: bbBaselines,
          borderColor: '#457b9d',
          backgroundColor: 'rgba(69,123,157,0.08)',
          borderWidth: 2,
          pointRadius: 3,
          tension: 0.3,
          fill: false,
        },
        {
          label: 'RB基準値',
          data: rbBaselines,
          borderColor: '#2d6a4f',
          backgroundColor: 'rgba(45,106,79,0.08)',
          borderWidth: 2,
          pointRadius: 3,
          tension: 0.3,
          fill: false,
        },
        ...(actualBB !== null ? [{
          label: 'この台BB',
          data: Array(6).fill(actualBB),
          borderColor: '#e63946',
          borderWidth: 2,
          borderDash: [5, 3],
          pointRadius: 0,
          fill: false,
        }] : []),
        ...(actualRB !== null ? [{
          label: 'この台RB',
          data: Array(6).fill(actualRB),
          borderColor: '#f4a261',
          borderWidth: 2,
          borderDash: [5, 3],
          pointRadius: 0,
          fill: false,
        }] : []),
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { font: { size: 10 }, boxWidth: 14 } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw}‰` } }
      },
      scales: {
        y: { ticks: { font: { size: 10 }, callback: v => v + '‰' }, grid: { color: '#f0f0f0' } },
        x: { ticks: { font: { size: 10 } }, grid: { display: false } }
      }
    }
  });
}

// ===== 月間収支グラフ =====
let chartMonthly = null;

function renderMonthlySummary() {
  const records = Storage.get('juggler_records', []);
  const now = new Date();
  const thisMonth = records.filter(r => {
    const d = new Date(r.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  const total = thisMonth.reduce((sum, r) => sum + (r.profit || r.return - r.invest), 0);
  const wins = thisMonth.filter(r => (r.profit || r.return - r.invest) >= 0).length;
  const winRate = thisMonth.length > 0 ? Math.round(wins / thisMonth.length * 100) : '-';

  const totalEl = document.getElementById('monthly-total');
  totalEl.textContent = `${total >= 0 ? '+' : ''}${total.toLocaleString()}円`;
  totalEl.className = `amount ${total >= 0 ? 'positive' : 'negative'}`;
  document.getElementById('monthly-count').textContent = `${thisMonth.length}回`;
  document.getElementById('monthly-winrate').textContent = `${winRate}%`;

  drawMonthlyChart(thisMonth);
}

function drawMonthlyChart(records) {
  if (chartMonthly) { chartMonthly.destroy(); chartMonthly = null; }
  const canvas = document.getElementById('chart-monthly');
  if (!canvas) return;

  if (records.length === 0) {
    canvas.parentElement.style.display = 'none';
    return;
  }
  canvas.parentElement.style.display = '';

  // 日付順にソート
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));

  // 累積収支
  let cumulative = 0;
  const labels = [];
  const cumulData = [];
  const barData = [];
  const barColors = [];

  for (const r of sorted) {
    const profit = r.profit || (r.return - r.invest);
    cumulative += profit;
    const d = new Date(r.date);
    labels.push(`${d.getMonth()+1}/${d.getDate()}`);
    cumulData.push(cumulative);
    barData.push(profit);
    barColors.push(profit >= 0 ? 'rgba(45,106,79,0.7)' : 'rgba(230,57,70,0.7)');
  }

  chartMonthly = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          type: 'line',
          label: '累積収支',
          data: cumulData,
          borderColor: '#e63946',
          backgroundColor: 'transparent',
          borderWidth: 2,
          pointRadius: 3,
          tension: 0.2,
          yAxisID: 'y',
        },
        {
          type: 'bar',
          label: '1回収支',
          data: barData,
          backgroundColor: barColors,
          borderRadius: 4,
          yAxisID: 'y',
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { font: { size: 10 }, boxWidth: 14 } },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${ctx.raw >= 0 ? '+' : ''}${ctx.raw.toLocaleString()}円`
          }
        }
      },
      scales: {
        y: {
          ticks: { font: { size: 10 }, callback: v => (v >= 0 ? '+' : '') + v.toLocaleString() },
          grid: { color: '#f0f0f0' }
        },
        x: { ticks: { font: { size: 10 } }, grid: { display: false } }
      }
    }
  });
}

// ===== 収支記録 =====
function saveRecord() {
  const date = document.getElementById('record-date').value;
  const machine = document.getElementById('record-machine').value.trim();
  const rack = document.getElementById('record-rack').value;
  const invest = parseInt(document.getElementById('record-invest').value) || 0;
  const ret = parseInt(document.getElementById('record-return').value) || 0;
  const games = parseInt(document.getElementById('record-games').value) || 0;
  if (!date || !machine) { alert('日付と機種名は必須です'); return; }
  const records = Storage.get('juggler_records', []);
  records.unshift({ id: Date.now(), date, machine, rack, invest, return: ret, games, profit: ret - invest });
  Storage.set('juggler_records', records);
  renderRecords();
  renderMonthlySummary();
}

function renderRecords() {
  const records = Storage.get('juggler_records', []);
  const list = document.getElementById('record-list');
  if (records.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="icon">📝</div><p>まだ記録がありません</p></div>`;
    return;
  }
  list.innerHTML = records.map(r => {
    const profit = r.profit || (r.return - r.invest);
    return `
    <div class="record-item">
      <div class="record-item-left">
        <div class="record-date">${r.date}</div>
        <div class="record-machine-name">${r.machine} ${r.rack ? r.rack+'番台' : ''}</div>
        <div style="font-size:12px;color:#999">${r.games ? r.games+'G' : ''}</div>
      </div>
      <div class="record-result" style="color:${profit>=0?'#2d6a4f':'#e63946'}">
        ${profit>=0?'+':''}${profit.toLocaleString()}円
      </div>
    </div>`;
  }).join('');
}

// ===== イベント =====
function initEvents() {
  document.getElementById('btn-analyze').addEventListener('click', analyze);

  document.getElementById('btn-reload').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.textContent = '⏳ 読込中...';
    btn.disabled = true;
    await loadData();
    analyze();
    btn.textContent = '↻ 再読み込み';
    btn.disabled = false;
  });

  document.getElementById('btn-record-toggle').addEventListener('click', () => {
    document.getElementById('view-main').classList.add('hidden');
    document.getElementById('view-record').classList.remove('hidden');
    renderRecords();
    renderMonthlySummary();
  });

  document.getElementById('btn-back').addEventListener('click', () => {
    document.getElementById('view-record').classList.add('hidden');
    document.getElementById('view-main').classList.remove('hidden');
  });

  document.getElementById('btn-save-record').addEventListener('click', saveRecord);

  document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('modal-overlay').classList.add('hidden');
  });
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) {
      document.getElementById('modal-overlay').classList.add('hidden');
    }
  });

  document.getElementById('sort-select').addEventListener('change', () => {
    const key = document.getElementById('sort-select').value;
    const budget = parseInt(document.getElementById('input-budget').value) || 5000;
    const timeMin = parseInt(document.getElementById('input-time').value) || 60;
    const scored = scoreStands(allStands, budget, timeMin);
    const sortFns = {
      score: (a, b) => b.score - a.score,
      bb_prob: (a, b) => (b.bb/(b.games||1)) - (a.bb/(a.games||1)),
      combined_prob: (a, b) => ((b.bb+b.rb)/(b.games||1)) - ((a.bb+a.rb)/(a.games||1)),
      diff: (a, b) => (b.diff||0) - (a.diff||0),
    };
    scored.sort(sortFns[key] || sortFns.score);
    renderAllStands(scored);
  });

  document.getElementById('record-date').value = new Date().toISOString().slice(0, 10);
}

// ===== 傾向分析 =====
let trendStoreId = null;
let trendMachine = null;

function renderTrendTab() {
  const section = document.getElementById('trend-section');
  if (!historyData || !Object.keys(historyData).length) return;
  section.classList.remove('hidden');

  // 店舗タブ
  const storeTabs = document.getElementById('trend-store-tabs');
  const storeIds = [...new Set(Object.values(historyData).flatMap(d => Object.keys(d.stores || {})))];
  if (!trendStoreId || !storeIds.includes(trendStoreId)) trendStoreId = storeIds[0];

  storeTabs.innerHTML = storeIds.map(sid => {
    const name = Object.values(historyData).map(d => d.stores?.[sid]?.name).find(n => n) || sid;
    const active = sid === trendStoreId;
    return `<button onclick="setTrendStore('${sid}')" style="padding:4px 12px;border-radius:16px;border:none;cursor:pointer;font-size:12px;font-weight:${active?'700':'400'};background:${active?'#e63946':'#eee'};color:${active?'#fff':'#333'}">${name}</button>`;
  }).join('');

  renderTrendMachineTabs();
}

function setTrendStore(sid) {
  trendStoreId = sid;
  trendMachine = null;
  renderTrendTab();
}

function renderTrendMachineTabs() {
  const machineTabs = document.getElementById('trend-machine-tabs');
  const machines = [...new Set(
    Object.values(historyData)
      .flatMap(d => (d.stores?.[trendStoreId]?.machines || []).map(m => m.machine_name))
  )].map(mn => hw2fw(mn));

  if (!trendMachine || !machines.includes(trendMachine)) trendMachine = machines[0];

  machineTabs.innerHTML = machines.map(mn => {
    const active = mn === trendMachine;
    return `<button onclick="setTrendMachine('${mn.replace(/'/g,"\\'")}')" style="padding:3px 10px;border-radius:12px;border:none;cursor:pointer;font-size:11px;font-weight:${active?'700':'400'};background:${active?'#1d3557':'#eee'};color:${active?'#fff':'#333'}">${mn}</button>`;
  }).join('');

  renderTrendTable();
}

function setTrendMachine(mn) {
  trendMachine = mn;
  renderTrendMachineTabs();
}

function estimateSetting(g, bb, rb) {
  if (g < 1500 || bb < 3) return null;
  const SETTINGS = {1:{bb:287.4,rb:442.5},2:{bb:282.5,rb:393.9},3:{bb:273.1,rb:331.8},4:{bb:264.3,rb:287.4},5:{bb:252.2,rb:252.2},6:{bb:240.9,rb:240.9}};
  const bbR = g / bb, rbR = rb > 0 ? g / rb : 9999;
  let best = 1, bestScore = 9999;
  for (const [s, v] of Object.entries(SETTINGS)) {
    const score = Math.abs(bbR - v.bb)/v.bb*0.4 + Math.abs(rbR - v.rb)/v.rb*0.6;
    if (score < bestScore) { bestScore = score; best = parseInt(s); }
  }
  return best;
}

// 合算確率のみの店（ダイナム等 combined_only）用の設定推定。
// BB/RBの内訳が取れないため合算（総ボーナス）1/xで判定する。
// 目安値は汎用ジャグラーのBB/RB合成: 6=1/120.5,5=1/126,4=1/137.6,3=1/149.8,2=1/164.5,1=1/174.2
const COMBINED_SETTINGS = {1:174.2,2:164.5,3:149.8,4:137.6,5:126.1,6:120.5};
function estimateSettingCombined(g, bonus) {
  if (g < 1500 || bonus < 3) return null;
  const cr = g / bonus;
  let best = 1, bestScore = 9999;
  for (const [s, v] of Object.entries(COMBINED_SETTINGS)) {
    const score = Math.abs(cr - v) / v;
    if (score < bestScore) { bestScore = score; best = parseInt(s); }
  }
  return best;
}

// スタンド1件から設定推定（内訳ありは通常、combined_onlyは合算で）
function standEstimate(s) {
  if (!s) return null;
  const bonus = parseInt(s.total_bonus) || 0;
  if (s.combined_only || ((parseInt(s.bb)||0) === 0 && (parseInt(s.rb)||0) === 0 && bonus > 0)) {
    return estimateSettingCombined(s.games, bonus);
  }
  return estimateSetting(s.games, s.bb, s.rb);
}

const SETTING_COLORS = {
  6: '#2d6a4f', 5: '#52b788', 4: '#b7e4c7',
  3: '#ffe066', 2: '#ffa94d', 1: '#ff6b6b',
};
const SETTING_TEXT_COLORS = { 6:'#fff', 5:'#fff', 4:'#333', 3:'#333', 2:'#333', 1:'#fff' };

function renderTrendTable() {
  const wrap = document.getElementById('trend-table');
  const dates = Object.keys(historyData).sort();
  if (!dates.length || !trendStoreId || !trendMachine) { wrap.innerHTML = ''; return; }

  // 台番 → 日付 → データ
  const rackMap = {};
  for (const date of dates) {
    const machines = historyData[date]?.stores?.[trendStoreId]?.machines || [];
    for (const m of machines) {
      if (hw2fw(m.machine_name) !== trendMachine) continue;
      for (const s of m.stands) {
        if (!rackMap[s.rack_no]) rackMap[s.rack_no] = {};
        rackMap[s.rack_no][date] = s;
      }
    }
  }

  const racks = Object.keys(rackMap).sort((a, b) => parseInt(a) - parseInt(b));
  if (!racks.length) { wrap.innerHTML = '<p style="color:#999;font-size:12px">データなし</p>'; return; }

  // 据え置き台（設定4以上が2日以上連続）をハイライト
  const keepRacks = new Set();
  for (const rack of racks) {
    const dmap = rackMap[rack];
    let consec = 0;
    for (const d of dates) {
      const s = dmap[d];
      const est = standEstimate(s);
      if (est && est >= 4) { consec++; if (consec >= 2) { keepRacks.add(rack); break; } }
      else consec = 0;
    }
  }

  const shortDates = dates.map(d => d.slice(5)); // MM-DD

  let html = `<table style="border-collapse:collapse;font-size:12px;min-width:${60 + dates.length * 54}px">`;
  html += '<thead><tr>';
  html += '<th style="padding:4px 8px;text-align:left;position:sticky;left:0;background:#fff;z-index:1;border-bottom:1px solid #ddd;white-space:nowrap">台番</th>';
  for (const d of shortDates) {
    html += `<th style="padding:4px 6px;text-align:center;border-bottom:1px solid #ddd;min-width:48px;color:#666">${d}</th>`;
  }
  html += '</tr></thead><tbody>';

  for (const rack of racks) {
    const isKeep = keepRacks.has(rack);
    html += `<tr style="background:${isKeep?'#f0fff4':''}">`;
    html += `<td style="padding:4px 8px;position:sticky;left:0;background:${isKeep?'#f0fff4':'#fff'};z-index:1;font-weight:${isKeep?'700':'400'};white-space:nowrap">${rack}番${isKeep?' 🔥':''}</td>`;
    for (const date of dates) {
      const s = rackMap[rack]?.[date];
      if (!s) { html += '<td style="padding:4px 6px;text-align:center;color:#ccc">-</td>'; continue; }
      const est = standEstimate(s);
      const bg = est ? SETTING_COLORS[est] : '#eee';
      const tc = est ? SETTING_TEXT_COLORS[est] : '#999';
      const isComb = s.combined_only || ((parseInt(s.bb)||0) === 0 && (parseInt(s.rb)||0) === 0 && (parseInt(s.total_bonus)||0) > 0);
      const tip = s.games > 0
        ? (isComb
            ? `${s.games}G 合算1/${s.combined_prob || Math.round(s.games/(s.total_bonus||1))} (ボーナス${s.total_bonus||0}回)`
            : `${s.games}G BB${s.bb} RB${s.rb} 差${s.diff>=0?'+':''}${s.diff}`)
        : '';
      html += `<td style="padding:2px 4px;text-align:center" title="${tip}">`;
      if (est) {
        html += `<span style="display:inline-block;background:${bg};color:${tc};border-radius:4px;padding:2px 6px;font-weight:700">${est}</span>`;
        if (s.games > 0) html += `<div style="font-size:10px;color:#999">${Math.round(s.games/100)/10}k</div>`;
      } else if (s.games > 0) {
        html += `<span style="color:#aaa;font-size:10px">${Math.round(s.games/100)/10}k</span>`;
      } else {
        html += '<span style="color:#ddd">-</span>';
      }
      html += '</td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table>';

  // 凡例と据え置き台サマリー
  const keepList = [...keepRacks];
  if (keepList.length) {
    html += `<div style="margin-top:12px;padding:10px;background:#f0fff4;border-radius:8px;border:1px solid #b7e4c7">`;
    html += `<div style="font-size:12px;font-weight:700;color:#2d6a4f;margin-bottom:4px">🔥 据え置き候補台（設定4以上が2日以上連続）</div>`;
    html += keepList.map(r => `<span style="display:inline-block;background:#2d6a4f;color:#fff;border-radius:12px;padding:2px 10px;margin:2px;font-size:12px">${r}番</span>`).join('');
    html += '</div>';
  }

  wrap.innerHTML = html;
}

// ===== デモデータ =====
function loadDemoData() {
  storeData = {
    fetched_at: new Date().toISOString(),
    stores: {
      yonezawa: {
        name: "アイランド米沢店",
        machines: [{
          machine_name: "S ネオアイムジャグラーEX KK②",
          count: 18,
          stands: [
            { rack_no: 3,  games: 2850, bb: 14, rb: 16, diff:  320 },
            { rack_no: 5,  games: 3120, bb: 16, rb: 17, diff:  680 },
            { rack_no: 8,  games: 1240, bb:  4, rb:  3, diff: -420 },
            { rack_no: 11, games: 2960, bb: 12, rb: 14, diff: -180 },
            { rack_no: 14, games: 3400, bb: 19, rb: 20, diff: 1240 },
            { rack_no: 17, games:  890, bb:  2, rb:  3, diff: -310 },
            { rack_no: 21, games: 2200, bb: 10, rb: 11, diff:  140 },
            { rack_no: 24, games: 3050, bb: 15, rb: 18, diff:  920 },
          ]
        }, {
          machine_name: "S ミスタージャグラー KK⑤",
          count: 5,
          stands: [
            { rack_no: 32, games: 1800, bb:  7, rb:  8, diff:  -90 },
            { rack_no: 33, games: 2400, bb: 11, rb: 12, diff:  460 },
            { rack_no: 35, games:  950, bb:  3, rb:  2, diff: -280 },
          ]
        }]
      },
      kaminoyama: {
        name: "1円劇場上山店",
        machines: [{
          machine_name: "S ネオアイムジャグラーEX KK②",
          count: 18,
          stands: [
            { rack_no: 101, games: 3200, bb: 17, rb: 15, diff:  540 },
            { rack_no: 103, games: 2700, bb: 11, rb: 13, diff: -120 },
            { rack_no: 105, games: 3600, bb: 21, rb: 22, diff: 1580 },
            { rack_no: 107, games: 1100, bb:  3, rb:  4, diff: -340 },
          ]
        }]
      }
    }
  };
  buildAllStands();
  populateStoreSelect();
  document.getElementById('data-last-update').textContent = '⚠️ デモデータ (scraper.pyを実行してください)';
}

// ===== 店舗認証カード =====
const STORE_AUTH_URLS = [
  // 【2026-12-15】押す必要があるのはこの3つだけ。同一オリジンの店はまとめて取れる。
  { name: 'アイランド米沢店',  url: 'https://island.pt.teramoba2.com/yonezawa/standlist_slot?kind_code=Z',
    covers: ['アイランド米沢', '1円劇場上山'] },
  { name: 'ベガスベガス米沢店', url: 'https://vegasmobile.pt.teramoba2.com/hl-105/rack_info_kt?kind_code=21',
    covers: ['ベガスベガス米沢'] },
  // 成沢はテラモバ(hl-106)が500で非公開。実データはP'sCUBE(pscube.jp)にあり、
  // DMMぱちタウンはそれを別オリジンのiframeで埋め込んでいるだけ＝DMM側では中身を読めない。
  // よってpscube.jpを直接開く。ホールコード c721220。取得はダイナム同様に合算のみ。
  { name: 'ダイナム米沢店', url: 'https://www.dynam-data.jp/h/a725254/cgi-bin/nc-v13-001.php?cd_ps=2',
    covers: ['ダイナム米沢', 'ダイナム天童'] },

  // ↓ ここから下は押さなくていい。リンクはデータを目で見たいとき用に残す。
  // 成沢はテラモバ(hl-106)が500で非公開。実データはP'sCUBE(pscube.jp)にあり、
  // DMMぱちタウンはそれを別オリジンのiframeで埋め込んでいるだけ＝DMM側では中身を読めない。
  // よってpscube.jpを直接開く。ホールコード c721220。取得はダイナム同様に合算のみ。
  { name: 'ベガスベガス成沢店', url: 'https://www.pscube.jp/dedamajyoho-P-townDMMpachi/c721220/', auto: true },
  // MGM米沢も同じP'sCUBE。DMMぱちタウン(shops/yamagata/12631)はiframeで埋めているだけなので直接開く。
  // ※この店はD0〜D2の3日分しか持たない（成沢は7日）。
  { name: 'MGM米沢店', url: 'https://www.pscube.jp/dedamajyoho-P-townDMMpachi/c741309/', auto: true },
  // 上山と天童は、上の「アイランド米沢」「ダイナム米沢」で一緒に取れる（同一オリジン）。
  { name: '1円劇場上山店', url: 'https://island.pt.teramoba2.com/kaminoyama/standlist_slot?kind_code=Z',
    coveredBy: 'アイランド米沢店' },
  { name: 'ダイナム天童店', url: 'https://www.dynam-data.jp/h/a736724/cgi-bin/nc-v13-001.php?cd_ps=2',
    coveredBy: 'ダイナム米沢店' },
  // ニラク吉原店(pscube.jp/h/a720930/)は削除。Cloudflareのボット認証を突破できず、
  // 2026-05-25〜08-25の3ヶ月間で一度もデータ取得に成功しなかったため対応を打ち切った。
];

// ===== GitHubトークン保存 =====
function saveToken() {
  const el = document.getElementById('input-token');
  if (!el) return;
  const token = el.value.trim();
  if (!token) { alert('トークンを入力してください'); return; }
  saveGithubToken(token);
  el.value = '';
  alert('✅ トークンを保存しました');
  buildBookmarklet();
}

// ===== ブックマークレット（自動更新ローダー） =====
// bookmarklet_code.js を毎回GitHubから取得するため、再ドラッグ不要
function buildInlineBookmarklet(token, repo, dayOffset = 0) {
  return `(async function(){
var T='${token}',R='${repo}';
window.__JUG_DAYOFF__=${dayOffset};
try{
  // 【2026-10-14】raw.githubusercontent.com はエッジキャッシュが数分残り、
  // ?_=Date.now() を付けても古いコードを返すことがある。実際MGM追加の2分後に実行して
  // 旧コードが動き、店名が'P'sCUBEc741309'・全台G数0で保存される事故が起きた。
  // トークンを持っているのだから、CDNを経由しないGitHub APIから取る。rawは保険。
  var r=await fetch('https://api.github.com/repos/'+R+'/contents/docs/bookmarklet_code.js?ref=main',
        {cache:'no-store',headers:{'Authorization':'token '+T,'Accept':'application/vnd.github.raw'}});
  if(!r.ok)r=await fetch('https://raw.githubusercontent.com/'+R+'/main/docs/bookmarklet_code.js?_='+Date.now(),{cache:'no-store'});
  if(!r.ok){alert('コード取得失敗 '+r.status);return;}
  eval((await r.text()).replace(/__TOKEN__/g,T).replace(/__REPO__/g,R));
}catch(e){alert('ローダーエラー: '+e.message);}
})();`;
}

// 1クリックで直近FETCH_DAYS日分を取得。既存日は上書きなので重複しない＝穴埋め用。
// 各サイトがD0〜D6の7日分を持っているので、週1回まわせば取りこぼしが出ない。
const FETCH_DAYS = 7;

// 【2026-12-15】同じサイトに複数店があるなら、1回の実行で全部回す。
// 鍵もhall_idも「開いているページのDOM」ではなく fetch したページから読んでいるので
// （bookmarklet_code.js の STEP2）、どの店のページに立っていても同サイトの他店を取れる。
//
// サイトをまたぐ自動化はできない。ブラウザが別オリジンのページを読ませないため(CORS)。
// つまり「認証はサイトごとに1回、そこから先は全部自動」が到達できる上限。
// 5店 → 3サイト = 押すのは3回。
const COLLECT_GROUPS = [
  { match: 'island.pt.teramoba2.com', stores: [
      { sid: 'yonezawa',       urlKey: '/yonezawa',   name: 'アイランド米沢店' },
      { sid: 'kaminoyama',     urlKey: '/kaminoyama', name: '1円劇場上山店' } ] },
  { match: 'vegasmobile.pt.teramoba2.com', stores: [
      { sid: 'vegas_yonezawa', urlKey: 'hl-105',      name: 'ベガスベガス米沢店' } ] },
  { match: 'dynam-data.jp', stores: [
      { code: 'a725254',       urlKey: 'a725254',     name: 'ダイナム米沢店' },
      { code: 'a736724',       urlKey: 'a736724',     name: 'ダイナム天童店' } ] },
];

function buildInline3DayBookmarklet(token, repo, days = FETCH_DAYS) {
  return `(async function(){
var T='${token}',R='${repo}';
var GROUPS=${JSON.stringify(COLLECT_GROUPS)};
try{
  // 【2026-10-14】raw.githubusercontent.com はエッジキャッシュが数分残り、
  // ?_=Date.now() を付けても古いコードを返すことがある。実際MGM追加の2分後に実行して
  // 旧コードが動き、店名が'P'sCUBEc741309'・全台G数0で保存される事故が起きた。
  // トークンを持っているのだから、CDNを経由しないGitHub APIから取る。rawは保険。
  var r=await fetch('https://api.github.com/repos/'+R+'/contents/docs/bookmarklet_code.js?ref=main',
        {cache:'no-store',headers:{'Authorization':'token '+T,'Accept':'application/vnd.github.raw'}});
  if(!r.ok)r=await fetch('https://raw.githubusercontent.com/'+R+'/main/docs/bookmarklet_code.js?_='+Date.now(),{cache:'no-store'});
  if(!r.ok){alert('コード取得失敗 '+r.status);return;}
  var code=(await r.text()).replace(/__TOKEN__/g,T).replace(/__REPO__/g,R);

  // このサイトにある店を全部拾う。未知のサイトなら従来どおり「このページの店だけ」。
  var grp=GROUPS.filter(function(g){return location.hostname.indexOf(g.match)>=0;})[0];
  var stores=grp?grp.stores.slice():[{name:''}];
  // いま開いている店を先頭に回す。その店は確実に認証を通っているので、
  // 失敗するとしても「他店は未認証だった」と切り分けやすい。
  var here=location.href;
  stores.sort(function(a,b){
    return ((a.urlKey&&here.indexOf(a.urlKey)>=0)?0:1)-((b.urlKey&&here.indexOf(b.urlKey)>=0)?0:1);
  });

  // 全体の進捗バー（各店の詳細バーは bookmarklet_code.js 側が右上に出す）
  var ov=document.createElement('div');
  ov.style='position:fixed;left:10px;bottom:10px;background:#1d3557;color:#fff;padding:10px 16px;border-radius:8px;z-index:99999;font-size:13px;font-family:sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.35);max-width:85vw';
  document.body.appendChild(ov);

  var done=[],failed=[];
  for(var s=0;s<stores.length;s++){
    var st=stores[s];
    window.__JUG_SID__   = st.sid  || null;
    window.__JUG_STORE__ = st.code || null;
    var label=st.name||'この店';
    var hadError=false;
    for(var o=0;o>-${days};o--){
      ov.textContent='['+(s+1)+'/'+stores.length+'] '+label+'  '+(1-o)+'/${days}日目';
      window.__JUG_DAYOFF__=o;
      try{ await eval(code); }catch(e){ hadError=true; console.log(label,'day',o,e); }
      // ghUpdateが409を4回まで読み直して再試行するので、長い待ちは要らない。
      // 以前の2.5秒は7日×店数ぶん積み上がって数十秒の無駄になっていた。
      await new Promise(function(z){setTimeout(z,400);});
    }
    (hadError?failed:done).push(label);
  }
  window.__JUG_SID__=null;window.__JUG_STORE__=null;window.__JUG_DAYOFF__=0;

  ov.style.background=failed.length?'#b35':'#2d6a4f';
  ov.textContent=(failed.length?'⚠️ ':'✅ ')+'完了: '+(done.join(' / ')||'なし')
    +(failed.length?'  ／ 失敗: '+failed.join(' / ')+'（認証が切れている可能性）':'');
  setTimeout(function(){ov.remove();},20000);
}catch(e){alert('ローダーエラー: '+e.message);}
})();`;
}

// ===== （旧）直接埋め込み版（参考のため残す） =====
function _buildInlineBookmarkletOld(token, repo) {
  return `(async function(){
var sid=location.href.includes('yonezawa')?'yonezawa':location.href.includes('kaminoyama')?'kaminoyama':null;
if(!sid){alert('店舗サイトで実行してください');return;}
var sname={yonezawa:'アイランド米沢店',kaminoyama:'1円劇場上山店'}[sid];
var hid={yonezawa:292,kaminoyama:1303}[sid];
var bar=document.createElement('div');
bar.style='position:fixed;top:10px;right:10px;background:#e63946;color:#fff;padding:10px 16px;border-radius:8px;z-index:99999;font-size:12px;font-family:sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:85vw;word-break:break-all';
bar.textContent='🎰 v6 データ取得中...';document.body.appendChild(bar);
async function push(result){
  var total=result.machines.reduce((a,m)=>a+m.stands.length,0);
  bar.textContent='📡 GitHubへ送信中...('+total+'台)';
  var sha=null,cur={};
  try{var er=await fetch('https://api.github.com/repos/${repo}/contents/data/stores.json',{headers:{'Authorization':'token ${token}','Accept':'application/vnd.github.v3+json'}});
  if(er.ok){var ej=await er.json();sha=ej.sha;cur=JSON.parse(atob(ej.content.replace(/\\n/g,'')));}}catch(e){}
  if(!cur.stores)cur={fetched_at:null,stores:{}};
  cur.fetched_at=new Date().toISOString();cur.stores[sid]=result;
  var js=JSON.stringify(cur,null,2);
  var body={message:'データ更新 '+new Date().toLocaleString('ja'),content:btoa(unescape(encodeURIComponent(js))),branch:'main'};
  if(sha)body.sha=sha;
  var pr=await fetch('https://api.github.com/repos/${repo}/contents/data/stores.json',{method:'PUT',headers:{'Authorization':'token ${token}','Accept':'application/vnd.github.v3+json','Content-Type':'application/json'},body:JSON.stringify(body)});
  if(pr.ok){bar.style.background='#2d6a4f';bar.textContent='✅ '+sname+' '+total+'台 送信完了！';}
  else{bar.style.background='#888';bar.textContent='⚠️ 送信失敗: '+(await pr.text()).slice(0,80);}
}
try{
  var today=new Date().toISOString().slice(0,10);
  var urlKindCode=new URLSearchParams(location.search).get('kind_code')||'Z';

  // AES鍵・IVの取得: 複数URLを試みる
  var encKey=null,encIv=null,propsKindList=[],rawDP='';
  async function tryGetKey(url){
    try{
      var r=await fetch(url,{credentials:'include'});
      var h=await r.text();
      var m=h.match(/data-page="([^"]+)"/);
      if(!m)return null;
      var rd=m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n));
      var p=JSON.parse(rd).props||{};
      if(p.data&&p.data.key){rawDP=rd;return p;}
    }catch(e){}
    return null;
  }
  // ①kind_codeのみ ②マイジャグラーV指定 ③ゴーゴージャグラー指定
  var seedMachines=['%EF%BE%8F%EF%BD%B2%EF%BD%BC%EF%BE%9E%EF%BD%AC%EF%BD%B8%EF%BE%9E%EF%BE%97%EF%BD%B0V','%A5%B4%A1%BC%A5%B4%A1%BC%A5%B8%A5%E3%A5%B0%A5%E9%A1%BC3'];
  var dpP=await tryGetKey('/'+sid+'/standlist_slot?kind_code='+urlKindCode);
  if(!dpP){
    for(var sm of seedMachines){
      dpP=await tryGetKey('/'+sid+'/standlist_slot?kind_code='+urlKindCode+'&machine_name='+sm);
      if(dpP)break;
    }
  }
  if(dpP){
    encKey=dpP.data.key;encIv=dpP.data.iv;
    var propsHid=dpP.hall_id||dpP.hallId||(dpP.data&&dpP.data.hall_id);
    if(propsHid)hid=parseInt(propsHid);
    var mr=dpP.machine_ranking_items||dpP.machines||dpP.kind_list;
    if(mr){
      var src=Array.isArray(mr)?mr:(mr.slot||mr[urlKindCode]||Object.values(mr)[0]||[]);
      if(Array.isArray(src))propsKindList=src.map(m=>m.machine_name||m.ki_name||m.name||m.ki_mei).filter(Boolean);
    }
    [...rawDP.matchAll(/"machine_name"\s*:\s*"([^"]+)"/g)].forEach(m=>{if(!propsKindList.includes(m[1]))propsKindList.push(m[1]);});
    [...rawDP.matchAll(/"ki_name"\s*:\s*"([^"]+)"/g)].forEach(m=>{if(!propsKindList.includes(m[1]))propsKindList.push(m[1]);});
  }
  bar.textContent='key='+(encKey?encKey.slice(0,16)+'...':'none')+' iv='+(encIv!=null?String(encIv).slice(0,24):'null')+' hid='+hid;
  await new Promise(r=>setTimeout(r,3000));
  if(!encKey){bar.textContent='❌ AES鍵なし';setTimeout(()=>bar.remove(),5000);return;}

  function h2b(h){var b=new Uint8Array(h.length/2);for(var i=0;i<h.length;i+=2)b[i/2]=parseInt(h.substr(i,2),16);return b;}

  // 機種名収集: ①performance URL ②props ③現ページのリンク ④standlist HTML内のmachine_name
  var machineNames=[];
  var addMn=function(mn){if(mn&&!machineNames.includes(mn))machineNames.push(mn);};
  performance.getEntriesByType('resource').map(e=>e.name).filter(u=>u.includes('machine_list')).forEach(u=>{
    try{addMn(new URL(u).searchParams.get('machine_name'));}catch(e){}
  });
  propsKindList.forEach(addMn);
  document.querySelectorAll('a[href*="machine_name"]').forEach(a=>{
    try{addMn(new URL(a.href).searchParams.get('machine_name'));}catch(e){}
  });
  // rawDP(decodedJSON)からmachine_nameを正規表現で全抽出（最も確実）
  [...rawDP.matchAll(/"machine_name"\s*:\s*"([^"]+)"/g)].forEach(m=>addMn(m[1]));
  bar.textContent='機種 '+machineNames.length+'件: '+(machineNames.slice(0,3).map(n=>decodeURIComponent(n).slice(0,6)).join(' ')+(machineNames.length>3?'...':''));
  await new Promise(r=>setTimeout(r,3000));
  if(machineNames.length===0){bar.textContent='❌ 機種名取得失敗。機種一覧ページで実行してください。';setTimeout(()=>bar.remove(),8000);return;}

  // 復号ヘルパー
  async function decryptMl(txt){
    var cb;try{cb=JSON.parse(txt);}catch(e){cb=txt;}
    if(typeof cb==='object'&&cb!==null)cb=cb.data||cb.cipher||cb.content||JSON.stringify(cb);
    cb=String(cb);
    var lIv=null,lVal=null;
    try{var inn=JSON.parse(atob(cb));if(inn&&inn.iv&&inn.value){lIv=inn.iv;lVal=inn.value;}}catch(e){}
    var cBytes,ivBytes;
    if(lIv){ivBytes=Uint8Array.from(atob(lIv),c=>c.charCodeAt(0));cBytes=Uint8Array.from(atob(lVal),c=>c.charCodeAt(0));}
    else{
      if(!encIv)return null;
      try{cBytes=Uint8Array.from(atob(cb),c=>c.charCodeAt(0));}catch(e){return null;}
      var ivS=String(encIv);
      ivBytes=/^[0-9a-fA-F]+$/.test(ivS)&&ivS.length%2===0?h2b(ivS):Uint8Array.from(atob(ivS),c=>c.charCodeAt(0));
    }
    var kB=h2b(encKey);
    for(var [mode,ivL] of [['AES-CBC',16],['AES-GCM',12]]){
      try{var ck=await crypto.subtle.importKey('raw',kB,{name:mode},false,['decrypt']);
        var pl=await crypto.subtle.decrypt({name:mode,iv:ivBytes.slice(0,ivL)},ck,cBytes);
        return JSON.parse(new TextDecoder().decode(pl));}catch(e){}
    }
    return null;
  }

  // 機種ごとにループして全台取得
  var allStands=[];
  for(var i=0;i<machineNames.length;i++){
    var mname=machineNames[i];
    bar.textContent='['+(i+1)+'/'+machineNames.length+'] '+decodeURIComponent(mname).slice(0,14)+'...';
    try{
      var mlR=await fetch('/'+sid+'/rack_info/machine_list?hall_id='+hid+'&kind_code='+urlKindCode+'&machine_name='+encodeURIComponent(mname)+'&target_date='+today+'&disp=2&place=&history_day=3',{credentials:'include'});
      if(!mlR.ok)continue;
      var dec=await decryptMl(await mlR.text());
      if(dec){var ss=Array.isArray(dec)?dec:(dec.data||dec.items||Object.values(dec));ss.forEach(s=>allStands.push(s));}
    }catch(e){}
  }

  if(allStands.length===0){bar.textContent='❌ 全台データ取得失敗';setTimeout(()=>bar.remove(),8000);return;}
  var mmap={};
  allStands.forEach(s=>{var mn=s.machine_name||s.ki_name||'不明';if(!mmap[mn])mmap[mn]=[];mmap[mn].push({rack_no:String(s.rack_no||s.dai_no||'?'),machine_name:mn,games:parseInt(s.all_game_count||s.total_games||s.games||0),bb:parseInt(s.bonus_1||s.bb_count||s.bb||0),rb:parseInt(s.bonus_2||s.rb_count||s.rb||0),diff:parseInt(s.substraction||s.diff||s.sa_mai||0)});});
  var result={name:sname,machines:[]};
  for(var[mn2,sts2]of Object.entries(mmap))result.machines.push({machine_name:mn2,count:sts2.length,stands:sts2});
  bar.textContent='✅ '+allStands.length+'台 機種:'+result.machines.length+' GitHub送信中...';
  await push(result);
}catch(e){bar.style.background='#888';bar.textContent='❌ '+e.message;}
setTimeout(()=>bar.remove(),8000);
})();`;
}

// ===== ブックマークレット =====
function buildBookmarklet() {
  const token = readGithubToken();
  const repo  = 'min-juggler/juggler';
  if (!token) {
    const el = document.getElementById('bookmarklet-link');
    if (el) {
      el.textContent = '⚠️ 下でトークンを設定してください';
      el.href = '#';
      el.style.background = '#aaa';
    }
    return;
  }

  // メイン: 1クリックで直近7日分を取得（穴埋め・自動リカバリ）
  const el = document.getElementById('bookmarklet-link');
  if (el) {
    // 【注意】ここは日数を明示的に渡している。関数側の初期値だけ変えても効かない。
    // 文言とズレると「7日と書いてあるのに3日しか取らない」事故になるので定数を共有する。
    el.href = 'javascript:' + encodeURIComponent(buildInline3DayBookmarklet(token, repo, FETCH_DAYS));
    el.textContent = `🎰 データ取得（直近${FETCH_DAYS}日分）`;
    el.style.background = '#e63946';
  }

  // サブ: 今日だけを軽く取得（急ぎ・時短用）
  const elY = document.getElementById('bookmarklet-link-yesterday');
  if (elY) {
    elY.href = 'javascript:' + encodeURIComponent(buildInlineBookmarklet(token, repo, 0));
    elY.textContent = '⚡ 今日だけ取得（時短）';
    elY.style.background = '#457b9d';
  }
}

function buildAuthCard() {
  const container = document.getElementById('auth-store-buttons');
  if (!container) return;
  // 【2026-12-15】押すのは3つだけ。残りは「自動」か「一緒に取れる」なので触らなくていい。
  // ここを店の一覧のままにしておくと、結局7回押してしまう。
  const note = (s) => {
    if (s.manual)    return ['⚠️ 自動取得は非対応。データを見て上の電卓に手入力してください', '#c1121f', 'データを見る →'];
    if (s.auto)      return ['✅ Macが毎日23:30に自動取得。押す必要なし', '#2e7d32', 'データを見る →'];
    if (s.coveredBy) return [`✅「${s.coveredBy}」で一緒に取れます。押す必要なし`, '#2e7d32', 'データを見る →'];
    if (s.covers && s.covers.length > 1)
                     return [`🔗 この1回で ${s.covers.join(' ＋ ')} の2店ぶん取れます`, '#1565c0', '開いて取得 →'];
    return ['', '', '開いて取得 →'];
  };
  const skip = (s) => !!(s.auto || s.coveredBy || s.manual);
  container.innerHTML = STORE_AUTH_URLS.map(s => {
    const [msg, color, arrow] = note(s);
    return `
    <a class="auth-store-btn" href="${s.url}" target="_blank" rel="noopener"${skip(s) ? ' style="opacity:.6"' : ''}>
      <span>${skip(s) ? '📄' : '📍'} ${s.name}${msg ? `<br><span style="font-size:11px;color:${color};font-weight:400">${msg}</span>` : ''}</span>
      <span class="arrow">${arrow}</span>
    </a>`;
  }).join('');
}

function showAuthCard(show) {
  const card = document.getElementById('auth-card');
  if (card) card.classList.toggle('hidden', !show);
}

// ===== スマホURL バナー =====
function injectPhoneBanner() {
  // localhostでない = スマホからアクセス中のため不要
  if (!location.hostname.includes('localhost') && !location.hostname.includes('127.')) return;
  const banner = document.createElement('div');
  banner.className = 'phone-banner';
  banner.innerHTML = `
    📱 スマホから見るには同じWiFiで
    <code>http://<strong>MacのIPアドレス</strong>:8080/app/index.html</code>
    を開いてください
  `;
  document.querySelector('.header').insertAdjacentElement('afterend', banner);
}

// ===== 初期化 =====
async function init() {
  initEvents();
  buildAuthCard();
  buildBookmarklet();
  injectPhoneBanner();
  toggleBudou();  // ぶどう欄の初期表示を機種に合わせる

  const hasData = await loadData();
  const hasRealData = hasData && allStands.length > 0;

  // 認証カード(データ取得方法)は毎日取り直すため常に表示する
  showAuthCard(true);
  if (!hasRealData) {
    loadDemoData();
    analyze();
  } else {
    analyze();
  }
}

init();
