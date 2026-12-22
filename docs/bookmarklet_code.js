(async function(){
var T='__TOKEN__',R='__REPO__';
// 取得対象日のオフセット（0=今日, -1=昨日）。ローダーが window.__JUG_DAYOFF__ をセットする。
var __OFF=(typeof window!=='undefined'&&typeof window.__JUG_DAYOFF__==='number')?window.__JUG_DAYOFF__:0;
function __baseDate(){var d=new Date();if(__OFF)d.setDate(d.getDate()+__OFF);return d;}

// ===== GitHubの失敗理由を必ず表示する =====
// 【2026-10-07】データが9/26で止まり、6店とも実行時に失敗していた。原因の切り分けに
// 時間がかかったのは、ghPut が r.ok の真偽値しか返しておらず、
// 401(トークン切れ)もネットワーク断も同じ「⚠️ 送信失敗」としか出なかったため。
// ・失敗したらHTTPステータスとGitHubのメッセージをそのままバーに出す
// ・7日ループを回す前に1回だけトークンを検証し、無効なら即座に止める
//   （7日分スクレイプし終えてから「失敗」とだけ言われるのが一番たちが悪い）
var __ghErr='';
function __ghNote(){ return __ghErr?(' / '+__ghErr):''; }

// ===== 自分が直前に書いた内容のキャッシュ =====
// 【2026-10-07 判明】history.json(4.7MB)の保存が409 "does not match <sha>" で失敗していた。
// 1MB超のファイルはContents APIが403になるため、SHAをディレクトリ一覧から取っている。
// ところがこの一覧はGitHub側で1分ほどキャッシュされ、PUT直後でも古いSHAを返す。
// 7日ループのように連続で書くと、2回目以降はほぼ必ず古いSHAを掴んで409になっていた。
// → 自分でPUTした結果に入っている新しいSHAを覚えておき、それを最優先で使う。
//   ついでに4.7MBを7回ダウンロードしなくて済むので実行時間も大幅に縮む。
//
// 【宣言位置の注意 2026-10-08】この3行は必ずファイル先頭側に置くこと。
// 一度 ghGet の直前(ファイル中ほど)に置いてしまい、ダイナム/P'sCUBE/p-townの各分岐が
// そこへ到達する前に return するため __ghSha が undefined のままになり、
// ghGet の1行目で TypeError になってベガス成沢が丸ごと動かなくなった。
var __ghSha=(window.__JUG_SHA=window.__JUG_SHA||{});
var __ghDat=(window.__JUG_DAT=window.__JUG_DAT||{});
function __ghForget(path){ delete __ghSha[path]; delete __ghDat[path]; }
async function __ghRecord(r){
  try{
    var t=await r.text();
    try{ __ghErr=r.status+' '+(JSON.parse(t).message||t.slice(0,60)); }
    catch(e){ __ghErr=r.status+' '+t.slice(0,60); }
  }catch(e){ __ghErr=String(r.status); }
}
// トークン検証。結果はwindowにキャッシュして7日ループ中に何度も叩かない。
async function __ghCheck(){
  if(window.__JUG_TOKEN_OK===true)return '';
  if(typeof window.__JUG_TOKEN_MSG==='string')return window.__JUG_TOKEN_MSG;
  var msg='';
  try{
    var r=await fetch('https://api.github.com/repos/'+R,{headers:{'Authorization':'token '+T,'Accept':'application/vnd.github.v3+json'}});
    if(r.status===401)      msg='❌ GitHubトークンが無効です(401)。期限切れか削除済み。アプリでトークンを入れ直し、スクリプトを貼り直してください。';
    else if(r.status===403) msg='❌ GitHubに拒否されました(403)。権限不足かレート制限です。';
    else if(r.status===404) msg='❌ リポジトリが見つかりません(404)。トークンに '+R+' への権限がありません。';
    else if(!r.ok)          msg='❌ GitHub '+r.status+' '+(await r.text()).slice(0,70);
    else{
      // このリポジトリは公開なので、権限の無いトークンでもGET自体は200で通る。
      // 書けるかどうかは permissions.push に出る。ただしトークン種別によって
      // この項目の出方が違う可能性があるので、ここでは止めずに手がかりとして控えるだけにする。
      // （誤判定で動くトークンをブロックする方が、原因が1つ増えるより害が大きい）
      try{
        var j=await r.json();
        if(!j.permissions)           __ghErr='認証は通ったが権限情報なし(トークン形式を確認)';
        else if(!j.permissions.push) __ghErr='このトークンは読み取り専用(Contents: Read and write が必要)';
      }catch(e){}
    }
  }catch(e){ msg='❌ GitHubに接続できません: '+e.message; }
  if(msg)window.__JUG_TOKEN_MSG=msg; else window.__JUG_TOKEN_OK=true;
  return msg;
}
// 各店の処理の冒頭で呼ぶ。無効なら理由を出して中断する。
async function __ghGate(bar){
  var e=await __ghCheck();
  if(!e)return false;
  bar.style.background='#8b1a1a'; bar.textContent=e;
  if(typeof completion==='function')completion('error');
  return true;
}

// iOSショートカットで複数店舗を連続実行するための完了通知。
// 以前は「送信前にcompletion()」していたが、ショートカットが次の店のURLを開くと
// ページが破棄され、送信中のGitHubリクエストが途中で殺されていた（1タップ化が失敗する原因）。
// → 送信完了を待ってからcompletion()を呼ぶ。ただし異常に長引いた時に
//    ショートカットが固まらないよう保険のタイムアウトも設ける。
async function __finish(pushPromise){
  var timedOut=false;
  var guard=new Promise(function(r){setTimeout(function(){timedOut=true;r();},25000);});
  try{ await Promise.race([pushPromise,guard]); }catch(e){}
  if(typeof completion==='function')completion(timedOut?'timeout':'done');
  try{ await pushPromise; }catch(e){}
}

// ===== 同一オリジンの店は、この1回でまとめて回す =====
// 【2026-12-16】このループは必ず「本体(このファイル)」側に置くこと。
// 本体は実行のたびGitHubから取り直されるので、ブックマークやiOSショートカットを
// 貼り直さなくても最新の挙動になる。
// 一度これをローダー側(=ブックマークに焼き付く方)に書いて失敗した:
// ページがキャッシュされていて古いローダーがドラッグされ、1店しか回らないまま
// 「2店取れているはず」と誤認した。店の増減は必ずここに書くこと。
//
// 鍵(AES)もhall_idも「開いているページのDOM」ではなく fetch したページの
// data-page から読んでいる(下のSTEP2)ので、どの店のページに立っていても
// 同じオリジンの別店を取れる。オリジンをまたぐのはCORSで不可能。
var __SITES=[
  // 【2026-12-17 追加】南陽・山形・寒河江へ範囲を広げた。データ元はみんパチの各店ページで確認。
  //   ベガス南陽   vegasmobile/hl-107 （米沢hl-105・成沢hl-106の続き番号）
  //   アイランド長井 island/nagai       （米沢yonezawa・上山kaminoyamaと同型）
  //   ダイナム山形   dynam-data a725356
  //   ダイナム寒河江 dynam-data a725566
  // マルハン(米沢/宮町/寒河江)は台データを公開していないので足せない。
  {host:'island.pt.teramoba2.com',     stores:[{sid:'yonezawa'},{sid:'kaminoyama'},{sid:'nagai'}]},
  {host:'vegasmobile.pt.teramoba2.com',stores:[{sid:'vegas_yonezawa'},{sid:'vegas_nanyo'}]},
  {host:'dynam-data.jp',               stores:[{code:'a725254'},{code:'a736724'},{code:'a725356'},{code:'a725566'}]},
];
var __site=__SITES.filter(function(s){return location.hostname.indexOf(s.host)>=0;})[0];
// 呼び出し側が1店だけ指定してきたらそれに従う(新しいローダーとの二重ループ防止)
var __only=(window.__JUG_SID__||window.__JUG_STORE__)
  ? [{sid:window.__JUG_SID__||null,code:window.__JUG_STORE__||null}] : null;
// 【2026-12-23】登録済みのブックマークは店を名指しで1店ずつ回してくる（リストが焼き付いている）。
// そのため12/17に__SITESへ足した4店は、ブックマークを押しても一度も回っていなかった。
// 名指しされた店に「相乗り」させて、登録し直さなくても新しい店まで取れるようにする。
var __RIDE={kaminoyama:[{sid:'nagai'}],vegas_yonezawa:[{sid:'vegas_nanyo'}],a736724:[{code:'a725356'},{code:'a725566'}]};
if(__only)__only=__only.concat(__RIDE[__only[0].sid||__only[0].code]||[]);
var __list=__only||(__site?__site.stores.slice():[{}]);
// 今いるページの店を先頭に。そこは確実に認証を通っているので切り分けやすい。
__list.sort(function(a,b){
  var k=function(x){
    var v=x.code||x.sid||'';
    if(v==='vegas_yonezawa')v='hl-105';
    if(v==='vegas_nanyo')v='hl-107';
    return (v&&location.href.indexOf(v)>=0)?0:1;
  };
  return k(a)-k(b);
});

// 何店目を回しているかを画面に出す。
// 【2026-12-16】これが無くて事故った: 2店回っているつもりが1店しか回っておらず、
// 画面(右上のバー)は最後の1店ぶんしか残らないので気づけなかった。
// 右上のバーとは別の場所(左下)に、店の進み具合だけを出す。
var __multi=null;
if(__list.length>1){
  __multi=document.getElementById('jug-multi');
  if(!__multi){
    __multi=document.createElement('div');
    __multi.id='jug-multi';
    __multi.style='position:fixed;left:10px;bottom:10px;background:#1d3557;color:#fff;padding:10px 16px;border-radius:8px;z-index:99999;font-size:13px;font-family:sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.35);max-width:85vw';
    document.body.appendChild(__multi);
  }
}
var __names={yonezawa:'アイランド米沢',kaminoyama:'1円劇場上山',vegas_yonezawa:'ベガス米沢',
             a725254:'ダイナム米沢',a736724:'ダイナム天童',
             nagai:'アイランド長井',vegas_nanyo:'ベガス南陽',
             a725356:'ダイナム山形',a725566:'ダイナム寒河江'};

for(var __i=0;__i<__list.length;__i++){
  window.__JUG_SID__   = __list[__i].sid  || null;
  window.__JUG_STORE__ = __list[__i].code || null;
  if(__multi){
    var __key=__list[__i].sid||__list[__i].code||'';
    __multi.textContent='店 '+(__i+1)+'/'+__list.length+'  '+(__names[__key]||__key)
      +(__OFF?'  ('+(-__OFF)+'日前)':'  (本日)');
  }
  await (async function(){

// ===== ダイナム系（dynam-data.jp）専用処理 =====
// CGI体系は /h/<コード>/cgi-bin/nc-m03-001.php 等。
// ※ 個別台のBIG/REGはapikeyが使い捨てトークンのため取得不可。
//   合算データ（大当り合計 count + 合成確率 ratio）のみ取得する。
// ※ ニラク吉原(pscube.jp/h/a720930/)も同じCGI体系だったが、Cloudflareのボット認証を
//   突破できず3ヶ月で一度も取得に成功しなかったため、2026-08-25に対応を打ち切った。
if(location.href.includes('dynam-data.jp')){
  var dm=location.href.match(/\/h\/([a-z0-9]+)\//);
  if(!dm){alert('店舗のページで実行してください');return;}
  // 【2026-12-15】天童と米沢は同じ www.dynam-data.jp。ローダーが
  // window.__JUG_STORE__ を差し替えて1回の実行で両店とも回す。
  var storeCode=(typeof window!=='undefined'&&window.__JUG_STORE__)||dm[1];
  var DSTORES={'a725254':{sid:'dynam_yonezawa',name:'ダイナム米沢店'},'a736724':{sid:'dynam_tendo',name:'ダイナム天童店'},
               'a725356':{sid:'dynam_yamagata',name:'ダイナム山形店'},'a725566':{sid:'dynam_sagae',name:'ダイナム寒河江店'}};
  // 【2026-10-14】未知のホールコードで勝手にIDを作らないこと。
  // 以前 dynam_a736724 という重複IDができ、今回も古いコードが動いた結果
  // pscube_c741309(全台G数0)がstores.jsonに紛れ込んだ。どちらも、本来は
  // 「対応していない／コードが古い」と気づくべき場面で黙って動いてしまったのが原因。
  // 知らない店は知らないと言って止める。
  var dinfo=DSTORES[storeCode];
  if(!dinfo){alert('未対応の店舗です (ダイナム '+storeCode+')\n\nスクリプトが古い可能性があります。アプリを開き直してブックマークを作り直すか、この店舗コードを伝えてください。');return;}
  var dsid=dinfo.sid, dsname=dinfo.name;
  var bar=document.createElement('div');
  bar.style='position:fixed;top:10px;right:10px;background:#e63946;color:#fff;padding:10px 16px;border-radius:8px;z-index:99999;font-size:12px;font-family:sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:85vw;word-break:break-all';
  bar.textContent='🎰 ダイナム取得中...';document.body.appendChild(bar);
  if(await __ghGate(bar))return;
  var dToday=__baseDate().toISOString().slice(0,10).replace(/-/g,'');
  // Dai[]はD0(当日)〜D6(6日前)の7日分を持つ。__OFFに応じてD{n}を選ぶ
  // （以前はD0固定だったため、3日分ループしても同じ当日データが重複保存されていた）。
  var dDn=Math.min(6,Math.max(0,-__OFF));
  var dDkey='D'+dDn;
  try{
    // STEP1: 機種一覧取得 (nc-m03-001.php)
    bar.textContent='機種一覧取得中...';
    var r1=await fetch('/h/'+storeCode+'/cgi-bin/nc-m03-001.php?cd_ps=2&dt='+dToday,{credentials:'include'});
    if(!r1.ok)throw new Error('機種一覧失敗 '+r1.status);
    var d1=await r1.json();
    // 【2026-12-15】captchaが未通過だと200で{"redirect_captcha":"..."}が返る。
    // そのまま進むと「ジャグラーなし」という的外れなエラーになるので、ここで見分ける。
    if(d1&&d1.redirect_captcha)throw new Error('この店は認証がまだです。'+dsname+'のページを開いて認証を通してから、もう一度実行してください');
    var ki=d1.Ki||[];
    // ジャグラー系のみ絞り込み
    var jugglers=ki.filter(function(k){var mn=k.nmk_kisyu||'';return mn.includes('ジャグラー')||mn.includes('ＪａｇＧｌａＲ');});
    if(jugglers.length===0)throw new Error('ジャグラーなし ki='+ki.length+'機種');
    // STEP2: 機種ごとに nc-m05-003.php で台データ取得（合算データ）
    var dAllStands=[];
    for(var ji=0;ji<jugglers.length;ji++){
      var jug=jugglers[ji];
      var phpPath=jug.php||'';
      var qs=phpPath.indexOf('?')>=0?phpPath.slice(phpPath.indexOf('?')):'?cd_ps=2';
      bar.textContent='台データ取得中 '+(ji+1)+'/'+jugglers.length+' '+jug.nmk_kisyu;
      try{
        var ab=new AbortController();setTimeout(()=>ab.abort(),8000);
        var r3=await fetch('/h/'+storeCode+'/cgi-bin/nc-m05-003.php'+qs,{credentials:'include',signal:ab.signal});
        if(!r3.ok)continue;
        var t3=await r3.text();
        if(t3[0]!=='{')continue;
        var j3=JSON.parse(t3);
        var dais=j3.Dai||[];
        dais.forEach(function(dai){
          var d0=dai[dDkey];
          if(!d0||!d0.YMD_biz)return;
          var rack=String(d0.cd_dai||'?');
          if(/^0\d{3,4}$/.test(rack))rack=String(parseInt(rack));
          var bonus=parseInt((d0.toku0&&d0.toku0.count)||0);
          var prob=parseFloat((d0.toku0&&d0.toku0.ratio)||0); // 合成確率(1/X)
          var games=(bonus>0&&prob>0)?Math.round(bonus*prob):0;
          dAllStands.push({rack_no:rack,machine_name:jug.nmk_kisyu||'不明',games:games,bb:0,rb:0,diff:0,total_bonus:bonus,combined_prob:prob,combined_only:true,_ymd:String(d0.YMD_biz)});
        });
      }catch(e2){}
    }
    if(dAllStands.length===0)throw new Error('台データ0');
    // データ自身の営業日(YMD_biz)を採用してローカル日付とのズレを防ぐ
    var dYmdCount={};
    dAllStands.forEach(function(s){if(s._ymd)dYmdCount[s._ymd]=(dYmdCount[s._ymd]||0)+1;});
    var dYmdRaw=Object.keys(dYmdCount).sort(function(a,b){return dYmdCount[b]-dYmdCount[a];})[0];
    var dYmd=dYmdRaw?(dYmdRaw.slice(0,4)+'-'+dYmdRaw.slice(4,6)+'-'+dYmdRaw.slice(6,8)):null;
    // 機種ごとにまとめる
    var dMap={};
    dAllStands.forEach(function(s){delete s._ymd;var mn=s.machine_name;if(!dMap[mn])dMap[mn]=[];dMap[mn].push(s);});
    var dResult={name:dsname,machines:[]};
    for(var dmn in dMap)dResult.machines.push({machine_name:dmn,count:dMap[dmn].length,stands:dMap[dmn]});
    bar.textContent='✅ '+dAllStands.length+'台 ('+(dYmd||'当日')+') GitHub送信中...';
    await __finish(push(dResult,dsid,dsname,dYmd));
  }catch(e){bar.style.background='#888';bar.textContent='❌ '+e.message;}
  setTimeout(()=>bar.remove(),12000);
  return;
}

// ===== P'sCUBE（pscube.jp）専用処理 =====
// ダイナムと同じCGI体系。HTMLページ側には台別のBIG/REG/累計ゲームが載っている
// （JSON APIは合算のみなので使わない）。3段階で取得する:
//   ① nc-v03-001.php?cd_ps=2      → 機種一覧（a[href*=nc-v05-011.php] のテキストが機種名）
//   ② nc-v05-003.php?<機種クエリ>  → その機種の全台番号（HTML中の cd_dai=XXXX を拾う）
//   ③ nc-v06-001.php?cd_dai=XXXX  → 台ごとの7日分データ
// ③の構造: td.column が7本（本日/1日前…6日前）、各11要素の固定順:
//   [0]日ラベル [1]BIG [2]REG [3]AT/ART [4]BIG確率 [5]REG確率
//   [6]AT/ART確率 [7]合成確率 [8]累計ゲーム [9]最終ゲーム [10]最大放出数
// 7日分あるので __OFF（0=今日,-1=昨日,-2=一昨日）をそのまま列インデックスに使える。
if(location.href.includes('pscube.jp')){
  var pm=location.href.match(/pscube\.jp\/([^\/]+)\/([^\/]+)\//);
  if(!pm){alert('P\'sCUBEの店舗ページで実行してください');return;}
  var pSeg=pm[1], pHall=pm[2];
  var PSTORES={'c721220':{sid:'vegas_narusawa',name:'ベガスベガス成沢店'},
               'c741309':{sid:'mgm_yonezawa',name:'MGM米沢店'}};
  // 【店ごとの差 2026-10-14】同じP'sCUBEでも中身が揃っていない。
  //  ・合算データのキー: 成沢=toku0 / MGM=toku1 → 決め打ちするとG数が全部0になる
  //  ・保持日数:         成沢=D0〜D6(7日) / MGM=D0〜D2(3日)
  // どちらも実機で確認済み。キーは走査して見つけ、日数はデータ側に合わせる。
  var pToku=function(d){
    if(!d)return null;
    for(var k in d){ if(/^toku\d+$/.test(k)&&d[k]&&typeof d[k].ratio!=='undefined')return d[k]; }
    return null;
  };
  var pMaxDay=function(dai){
    var n=0;
    for(var k in dai){ var m=/^D(\d)$/.exec(k); if(m&&dai[k])n=Math.max(n,parseInt(m[1])); }
    return n;
  };
  // 【2026-10-14】未知のホールコードで勝手にIDを作らないこと。
  // 以前 dynam_a736724 という重複IDができ、今回も古いコードが動いた結果
  // pscube_c741309(全台G数0)がstores.jsonに紛れ込んだ。どちらも、本来は
  // 「対応していない／コードが古い」と気づくべき場面で黙って動いてしまったのが原因。
  // 知らない店は知らないと言って止める。
  var pinfo=PSTORES[pHall];
  if(!pinfo){alert('未対応の店舗です (P\'sCUBE '+pHall+')\n\nスクリプトが古い可能性があります。アプリを開き直してブックマークを作り直すか、この店舗コードを伝えてください。');return;}
  var bar=document.createElement('div');
  bar.style='position:fixed;top:10px;right:10px;background:#e63946;color:#fff;padding:10px 16px;border-radius:8px;z-index:99999;font-size:12px;font-family:sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:85vw;word-break:break-all';
  bar.textContent='🎰 '+pinfo.name+' 取得中...';document.body.appendChild(bar);
  if(await __ghGate(bar))return;
  var pBase='/'+pSeg+'/'+pHall+'/cgi-bin/';
  var pToday=__baseDate().toISOString().slice(0,10).replace(/-/g,'');
  // Dai[]のD0〜D6が7日分に対応する。__OFF=0→D0(当日), -1→D1(1日前) …
  var pDn=Math.min(6,Math.max(0,-__OFF));
  var pDkey='D'+pDn;
  try{
    // ① 機種一覧（JSON・トークン不要）
    bar.textContent='機種一覧取得中...';
    var r1=await fetch(pBase+'nc-m03-001.php?cd_ps=2&dt='+pToday,{credentials:'include'});
    if(!r1.ok)throw new Error('機種一覧失敗 '+r1.status);
    var j1=await r1.json();
    var pKi=(j1.Ki||[]).filter(function(k){return /ｼﾞｬｸﾞﾗｰ|ジャグラー/.test(k.nmk_kisyu||'');});
    if(pKi.length===0)throw new Error('ジャグラー機種なし');
    // ② 機種ごとの台データ（JSON・合算のみ）
    var pStands=[]; var pKept=-1;   // この店が実際に保持している日数(D0起点の最大index)
    for(var pi=0;pi<pKi.length;pi++){
      var php=pKi[pi].php||'';
      var qs=php.indexOf('?')>=0?php.slice(php.indexOf('?')):'?cd_ps=2';
      bar.textContent='台データ取得中 '+(pi+1)+'/'+pKi.length+' '+pKi[pi].nmk_kisyu;
      try{
        var ab2=new AbortController();setTimeout(function(){ab2.abort();},8000);
        var r2=await fetch(pBase+'nc-m05-003.php'+qs,{credentials:'include',signal:ab2.signal});
        if(!r2.ok)continue;
        var t2=await r2.text();
        if(t2[0]!=='{')continue;
        (JSON.parse(t2).Dai||[]).forEach(function(dai){
          // Dai[] が持つ日数は店による（成沢7日 / MGM3日）。保持期間を超えた日は飛ばす。
          var mx=pMaxDay(dai); if(mx>pKept)pKept=mx;
          if(pDn>mx)return;
          var d0=dai[pDkey]; if(!d0||!d0.YMD_biz)return;
          var rack=String(d0.cd_dai||'?');
          if(/^0\d{3,4}$/.test(rack))rack=String(parseInt(rack));
          var tk=pToku(d0);
          var bonus=parseInt((tk&&tk.count)||0);
          var prob=parseFloat((tk&&tk.ratio)||0);
          var games=(bonus>0&&prob>0)?Math.round(bonus*prob):0;
          pStands.push({rack_no:rack,machine_name:pKi[pi].nmk_kisyu||'不明',games:games,
            bb:0,rb:0,diff:0,total_bonus:bonus,combined_prob:prob,combined_only:true,
            _ymd:String(d0.YMD_biz)});
        });
      }catch(e2){}
    }
    // 保持期間を超えた日は「失敗」ではない。7日ループで毎回赤いバーが出ると、
    // 本物の異常が埋もれるので区別して出す。
    if(pStands.length===0)throw new Error(
      (pKept>=0&&pDn>pKept)
        ? ('この店は'+(pKept+1)+'日分しか保持していません（'+pDn+'日前は取得対象外）')
        : '台データ0');
    // データ自身の営業日を採用（YMD_biz。全台で同じはずなので最多のものを使う）
    var pYmdCount={};
    pStands.forEach(function(s){if(s._ymd)pYmdCount[s._ymd]=(pYmdCount[s._ymd]||0)+1;});
    var pYmdRaw=Object.keys(pYmdCount).sort(function(a,b){return pYmdCount[b]-pYmdCount[a];})[0];
    var pYmd=pYmdRaw?(pYmdRaw.slice(0,4)+'-'+pYmdRaw.slice(4,6)+'-'+pYmdRaw.slice(6,8)):null;
    var pMap={};
    pStands.forEach(function(s){delete s._ymd;if(!pMap[s.machine_name])pMap[s.machine_name]=[];pMap[s.machine_name].push(s);});
    var pResult={name:pinfo.name,machines:[]};
    for(var pmn in pMap)pResult.machines.push({machine_name:pmn,count:pMap[pmn].length,stands:pMap[pmn]});
    bar.textContent='✅ '+pStands.length+'台 ('+(pYmd||'当日')+') GitHub送信中...';
    await __finish(push(pResult,pinfo.sid,pinfo.name,pYmd));
  }catch(e){bar.style.background='#888';bar.textContent='❌ '+e.message;}
  setTimeout(()=>bar.remove(),12000);
  return;
}

// DMMぱちタウンは実データ(P'sCUBE)を別オリジンiframeで埋め込んでいるだけなので、
// ここでは何も読めない。ページ内スクリプトに埋まっているpscubeのURLへ自動で移動する。
if(location.href.includes('p-town.dmm.com')){
  var pu=(document.documentElement.innerHTML.match(/https:\/\/www\.pscube\.jp\/[A-Za-z0-9._~%\/-]+\//)||[])[0];
  if(pu){
    if(confirm('このページ(DMMぱちタウン)からは取得できません。\nデータ元のP\'sCUBEへ移動します。\n移動後もう一度ブックマークをクリックしてください。'))location.href=pu;
  }else{
    alert('このページからは取得できません。P\'sCUBE(pscube.jp)のページを開いて実行してください。');
  }
  return;
}

// 【2026-12-15】同一オリジンなら、どの店のページに立っていても別の店を取れる。
// 鍵もhall_idも「いま開いているページのDOM」ではなく fetch してきたページの
// data-page から読んでいるため（下の STEP2 を参照）。ローダーが
// window.__JUG_SID__ を順に差し替えて、1回の実行で同サイトの全店を回す。
var sid=(typeof window!=='undefined'&&window.__JUG_SID__)||
  ((location.href.includes('vegasmobile')&&location.href.includes('hl-105'))?'vegas_yonezawa':
   (location.href.includes('vegasmobile')&&location.href.includes('hl-107'))?'vegas_nanyo':
   location.href.includes('yonezawa')?'yonezawa':location.href.includes('kaminoyama')?'kaminoyama':
   location.href.includes('nagai')?'nagai':null);
if(!sid){alert('この店舗サイトには対応していません。\n対応: アイランド米沢/上山/長井・ベガス米沢/南陽(テラモバ)、ダイナム米沢/天童/山形/寒河江(dynam-data.jp)、ベガス成沢/MGM米沢(pscube.jp)\n現在のURL: '+location.hostname);return;}
var sname={yonezawa:'アイランド米沢店',kaminoyama:'1円劇場上山店',vegas_yonezawa:'ベガスベガス米沢店',
           nagai:'アイランド長井店',vegas_nanyo:'ベガスベガス南陽店'}[sid];
// hall_idはページのpropsから自動検出される（下記propsHid）。ここは検出失敗時のフォールバック値。
// ベガス米沢のテラモバ内部hall_id=435（hall_informations.hall_id）。propsからも自動検出される。
// ※ベガス成沢はテラモバ(hl-106)が500で非公開。P'sCUBE側（上のpscube.jp分岐）で取得する。
// 長井と南陽の内部hall_idは未調査。propsからの自動検出に任せる（検出できなければ止まる）。
var hid={yonezawa:292,kaminoyama:1303,vegas_yonezawa:435}[sid];
// standlist_slotフォールバック用のURLパスセグメント（ベガスはテラモバ上のパスがhl-105）
var pathSeg={yonezawa:'yonezawa',kaminoyama:'kaminoyama',vegas_yonezawa:'hl-105',
             nagai:'nagai',vegas_nanyo:'hl-107'}[sid];
var bar=document.createElement('div');
bar.style='position:fixed;top:10px;right:10px;background:#e63946;color:#fff;padding:10px 16px;border-radius:8px;z-index:99999;font-size:12px;font-family:sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3);max-width:85vw;word-break:break-all';
bar.textContent='🎰 v10 起動中...';document.body.appendChild(bar);
if(await __ghGate(bar))return;

// 全角カタカナ→半角カタカナ変換（APIが半角を要求するため必須）
function fw2hw(s){
  var m={'ア':'ｱ','イ':'ｲ','ウ':'ｳ','エ':'ｴ','オ':'ｵ','カ':'ｶ','キ':'ｷ','ク':'ｸ','ケ':'ｹ','コ':'ｺ',
    'サ':'ｻ','シ':'ｼ','ス':'ｽ','セ':'ｾ','ソ':'ｿ','タ':'ﾀ','チ':'ﾁ','ツ':'ﾂ','テ':'ﾃ','ト':'ﾄ',
    'ナ':'ﾅ','ニ':'ﾆ','ヌ':'ﾇ','ネ':'ﾈ','ノ':'ﾉ','ハ':'ﾊ','ヒ':'ﾋ','フ':'ﾌ','ヘ':'ﾍ','ホ':'ﾎ',
    'マ':'ﾏ','ミ':'ﾐ','ム':'ﾑ','メ':'ﾒ','モ':'ﾓ','ヤ':'ﾔ','ユ':'ﾕ','ヨ':'ﾖ',
    'ラ':'ﾗ','リ':'ﾘ','ル':'ﾙ','レ':'ﾚ','ロ':'ﾛ','ワ':'ﾜ','ヲ':'ｦ','ン':'ﾝ',
    'ァ':'ｧ','ィ':'ｨ','ゥ':'ｩ','ェ':'ｪ','ォ':'ｫ','ッ':'ｯ','ャ':'ｬ','ュ':'ｭ','ョ':'ｮ','ー':'ｰ',
    'ガ':'ｶﾞ','ギ':'ｷﾞ','グ':'ｸﾞ','ゲ':'ｹﾞ','ゴ':'ｺﾞ','ザ':'ｻﾞ','ジ':'ｼﾞ','ズ':'ｽﾞ','ゼ':'ｾﾞ','ゾ':'ｿﾞ',
    'ダ':'ﾀﾞ','ヂ':'ﾁﾞ','ヅ':'ﾂﾞ','デ':'ﾃﾞ','ド':'ﾄﾞ','バ':'ﾊﾞ','ビ':'ﾋﾞ','ブ':'ﾌﾞ','ベ':'ﾍﾞ','ボ':'ﾎﾞ',
    'パ':'ﾊﾟ','ピ':'ﾋﾟ','プ':'ﾌﾟ','ペ':'ﾍﾟ','ポ':'ﾎﾟ','ヴ':'ｳﾞ','　':' '};
  return s.split('').map(c=>m[c]||c).join('');
}

// JSON unicode escapeをデコード（ﾏ→ﾏ）
function jsonUnescape(s){
  if(!s.includes('\\u'))return s;
  try{return JSON.parse('"'+s.replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\\\\u/g,'\\u')+'"');}catch(e){return s;}
}

// GitHub APIでファイルを読み書きするヘルパー
// ※ Contents APIは1MB超のファイルでcontentが空になるため、その場合はraw URLから取得
async function ghGet(path){
  // この実行で既に書いていれば、それが最新。APIに聞くと古いSHAが返る。
  if(__ghSha[path]&&__ghDat[path])return{sha:__ghSha[path],data:__ghDat[path]};
  var sha=null,data=null;
  var r=await fetch('https://api.github.com/repos/'+R+'/contents/'+path,{headers:{'Authorization':'token '+T,'Accept':'application/vnd.github.v3+json'}});
  if(r.ok){
    var j=await r.json();
    sha=j.sha;
    try{
      if(j.content){
        var b64=j.content.replace(/\n/g,'');
        var bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
        data=JSON.parse(new TextDecoder('utf-8').decode(bytes));
      }
    }catch(e){data=null;}
  }
  // 1MB超だとContents APIは403でsha未取得 → ディレクトリ一覧からshaを取得
  if(sha===null){
    try{
      var parts=path.split('/'),fname=parts.pop(),dir=parts.join('/');
      var dr=await fetch('https://api.github.com/repos/'+R+'/contents/'+dir,{headers:{'Authorization':'token '+T,'Accept':'application/vnd.github.v3+json'}});
      if(dr.ok){var arr=await dr.json();if(Array.isArray(arr)){var f=arr.find(function(x){return x.name===fname;});if(f)sha=f.sha;}}
    }catch(e){}
  }
  // contentが空(1MB超) → git blobs APIでshaから本体を取得
  // ※rawはCDNで最大5分キャッシュされ古いデータを返すため使わない（連続実行時の上書き事故の原因）
  if(data===null&&sha){
    try{
      var br=await fetch('https://api.github.com/repos/'+R+'/git/blobs/'+sha,{headers:{'Authorization':'token '+T,'Accept':'application/vnd.github.v3+json'}});
      if(br.ok){
        var bj=await br.json();
        if(bj.content){
          var bb=bj.content.replace(/\n/g,'');
          var by=Uint8Array.from(atob(bb),c=>c.charCodeAt(0));
          data=JSON.parse(new TextDecoder('utf-8').decode(by));
        }
      }
    }catch(e){}
  }
  // 最終フォールバック: raw（キャッシュで古い可能性あり）
  if(data===null){
    try{
      var rr=await fetch('https://raw.githubusercontent.com/'+R+'/main/'+path+'?_='+Date.now(),{cache:'no-store'});
      if(rr.ok){var tx=await rr.text();if(tx)data=JSON.parse(tx);}
    }catch(e){}
  }
  return{sha:sha,data:data};
}
async function ghPutRaw(path,sha,data,msg){
  var js=path.indexOf('history')>=0?JSON.stringify(data):JSON.stringify(data,null,2); // historyは圧縮
  var body={message:msg,content:btoa(unescape(encodeURIComponent(js))),branch:'main'};
  if(sha)body.sha=sha;
  var r=await fetch('https://api.github.com/repos/'+R+'/contents/'+path,{method:'PUT',headers:{'Authorization':'token '+T,'Accept':'application/vnd.github.v3+json','Content-Type':'application/json'},body:JSON.stringify(body)});
  if(r.ok){
    // PUTの応答に新しいSHAが入っている。これが唯一確実に新しいSHAの入手経路。
    try{ var rj=await r.json(); if(rj&&rj.content&&rj.content.sha){__ghSha[path]=rj.content.sha;__ghDat[path]=data;} }catch(e){}
  }
  return r;
}
// ※ここに ghPut(path,sha,data,msg) という「読んだSHAをそのまま使って1回だけ書く」
//   関数があったが、競合時に黙って失敗するため削除した。書き込みは必ず ghUpdate を通すこと。

// 読む→変更する→書く、を競合したらやり直す。
// 【重要】409が返ったときに、最新のSHAだけ付け替えて同じ中身を投げ直してはいけない。
// 409は「読んでから書くまでの間に別の書き込みが入った」という意味なので、
// それをやると割り込んだ方の書き込みをまるごと消す。必ず読み直して、
// 最新の内容の上に自分の変更を当て直してから書くこと。
// mutate(現在の中身) は「書き込むべき新しい中身」を返す。nullなら書かずに成功扱い。
async function ghUpdate(path,mutate,msg){
  for(var i=0;i<4;i++){
    var cur=await ghGet(path);
    var next=mutate(cur.data);
    if(next===null)return true;
    var r=await ghPutRaw(path,cur.sha,next,msg);
    if(r.ok){ __ghErr=''; return true; }   // 再試行中のメッセージを残さない
    if(r.status===409||r.status===422){
      __ghForget(path);                                   // 掴んでいたSHAを捨てて読み直す
      __ghErr='409で再試行中('+(i+1)+'/4)';
      await new Promise(function(z){setTimeout(z,900*(i+1));});
      continue;
    }
    await __ghRecord(r);
    return false;
  }
  __ghErr='409が4回続いたため中断（他の端末で同時に実行していませんか）';
  return false;
}

// _ymd: 'YYYY-MM-DD' を渡すとその日付で保存する（P'sCUBEは営業日YMD_bizが取れるので
// ローカル日付とのズレを避けるため明示指定する）。省略時は従来どおり__baseDate()。
async function push(result,_sid,_sname,_ymd){
  // 引数なしの場合はクロージャの sid/sname を使う（テラモバ用後方互換）
  var _s=_sid||sid, _n=_sname||sname;
  var total=result.machines.reduce((a,m)=>a+m.stands.length,0);
  var today=_ymd||__baseDate().toISOString().slice(0,10);
  var msg='データ更新 '+new Date().toLocaleString('ja')+((__OFF||_ymd)?' (対象日:'+today+')':'');

  // ① stores.json（当日データ）を更新
  // ※過去日(__OFF!==0)の取得では「今日のスナップショット」を汚さないよう更新しない
  var ok1=true;
  if(!__OFF){
    bar.textContent='📡 stores.json 送信中...('+total+'台)';
    ok1=await ghUpdate('docs/data/stores.json',function(curIn){
      var cur=curIn||{fetched_at:null,stores:{}};
      if(!cur.stores)cur.stores={};
      cur.fetched_at=new Date().toISOString();
      // 店ごとの取得日時も持たせる。全店共通の fetched_at だけだと、取得に失敗した店の
      // 古いデータが「今日のデータ」の顔で残り続け、アプリが数日前の数字で判定してしまう。
      result.fetched_at=new Date().toISOString();
      result.data_date=today;
      cur.stores[_s]=result;
      return cur;
    },msg);
  }

  // ② history.json（日別蓄積）に当日分を追記
  var realStands=result.machines.reduce((a,m)=>a+m.stands.filter(s=>s.games>0).length,0);
  var ok2=true;
  if(realStands>0){
    // 【2026-10-08】1本の history.json が6.0MBになり、1日分を足すだけでも毎回6MBを
    // 送り直すことになって25秒のガードに間に合わなくなった（履歴だけ保存されない状態）。
    // 月ごとのファイルに分割し、書き込むのは当月分だけにする。
    var hpath='docs/data/history/'+today.slice(0,7)+'.json';
    bar.textContent='📡 '+today.slice(0,7)+' の履歴に追記中...';
    ok2=await ghUpdate(hpath,function(histIn){
      var hist=histIn||{};
      if(!hist[today])hist[today]={stores:{}};
      if(!hist[today].stores)hist[today].stores={};
      // 既存の同日データがあれば台番号でマージし、G数が大きい方（=より完全なスナップショット）を採用。
      // 部分取得(例:150/190)が既存の完全データ(190/190)を上書きして壊すのを防ぐ。
      var prev=hist[today].stores[_s];
      if(prev&&prev.machines){
        var byRack={};
        var collect=function(res){res.machines.forEach(function(m){m.stands.forEach(function(s){
          var k=String(s.rack_no);var ex=byRack[k];
          if(!ex||(parseInt(s.games)||0)>=(parseInt(ex.games)||0))byRack[k]=s;
        });});};
        collect(prev);collect(result); // resultを後にして同G数なら新しい方を優先
        var mmap2={};
        Object.keys(byRack).forEach(function(k){var s=byRack[k];var mn=s.machine_name||'不明';if(!mmap2[mn])mmap2[mn]=[];mmap2[mn].push(s);});
        var merged={name:result.name,machines:[]};
        for(var mn2 in mmap2)merged.machines.push({machine_name:mn2,count:mmap2[mn2].length,stands:mmap2[mn2]});
        hist[today].stores[_s]=merged;
      }else{
        hist[today].stores[_s]=result;
      }
      hist[today].fetched_at=new Date().toISOString();
      return hist;
    },msg);
  }

  var dlabel=__OFF?('['+today+'] '):'';
  if(ok1&&ok2){bar.style.background='#2d6a4f';bar.textContent='✅ '+dlabel+_n+' '+total+'台 送信完了！(履歴も保存)';}
  else if(ok1){bar.style.background='#b36b00';bar.textContent='⚠️ '+dlabel+_n+' '+total+'台 送信完了 (履歴保存失敗'+__ghNote()+')';}
  else{bar.style.background='#8b1a1a';bar.textContent='❌ '+dlabel+'送信失敗'+__ghNote();}
}

try{
  var today=__baseDate().toISOString().slice(0,10);
  var urlKindCode=new URLSearchParams(location.search).get('kind_code')||'Z';

  function h2b(h){var b=new Uint8Array(h.length/2);for(var i=0;i<h.length;i+=2)b[i/2]=parseInt(h.substr(i,2),16);return b;}
  function decodeDP(raw){return raw.replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(n));}

  // 機種名リスト（半角カタカナ正規化済みのみ保持）
  var machineNames=[];
  function addMn(mn){
    if(!mn)return;
    mn=String(mn).trim();
    if(!mn)return;
    // JSON unicodeエスケープを解除
    mn=jsonUnescape(mn);
    // 全角→半角変換
    mn=fw2hw(mn);
    // 半角カタカナか英数字を含むもののみ（ゴミ除外）
    if(!/[ｦ-ﾟA-Za-z0-9]/.test(mn))return;
    if(!machineNames.includes(mn))machineNames.push(mn);
    // 「S ﾈｵｱｲﾑｼﾞｬｸﾞﾗｰEX KK⑱」→「ﾈｵｱｲﾑｼﾞｬｸﾞﾗｰEX」のように
    // 先頭の1文字+スペース と 末尾のKK/KT/KA等サフィックスを除いた短縮名も追加
    var s=mn.replace(/^[A-Za-z]\s+/,'').replace(/\s+[A-Z]{2,3}\S*$/,'').trim();
    if(s&&s!==mn&&/[ｦ-ﾟA-Za-z0-9]/.test(s)&&!machineNames.includes(s))machineNames.push(s);
  }

  var encKey=null,encIv=null;

  // ===== STEP1: 現在ページのpropsとDOMから機種名取得 =====
  bar.textContent='機種名取得中...';
  var dpEl=document.querySelector('[data-page]');
  if(dpEl){
    try{
      var decoded=decodeDP(dpEl.getAttribute('data-page'));
      var props=JSON.parse(decoded).props||{};
      var data=props.data||{};
      var propsHid=props.hall_id||props.hallId||data.hall_id||(props.hall_informations&&props.hall_informations.hall_id);
      // 開いているページが別の店なら、そのhall_idは使わない（他店のデータをこの店の名前で保存してしまう）
      if(propsHid&&location.pathname.split('/')[1]===pathSeg)hid=parseInt(propsHid);
      // dataの全配列フィールドをスキャン（ネスト含む）
      function scanForMachineNames(obj,depth){
        if(!obj||depth>3)return;
        if(Array.isArray(obj)){
          obj.forEach(function(item){
            if(typeof item==='object'&&item)addMn(item.machine_name||item.ki_name||item.ki_mei||item.name||item.kind_name||item.kaki_name||item.title);
            if(typeof item==='object'&&item)scanForMachineNames(item,depth+1);
          });
        } else if(typeof obj==='object'){
          Object.values(obj).forEach(function(v){if(Array.isArray(v))scanForMachineNames(v,depth+1);});
        }
      }
      scanForMachineNames(data,0);
      scanForMachineNames(props,0);
    }catch(e){}
  }
  // DOMから直接「ジャグラー」含む機種名を抽出（機種名検索ページ対応）
  try{
    // テーブルセルやリンクから機種名テキストを取得
    var domTexts=new Set();
    document.querySelectorAll('td,th,a,li,.kind-name,[class*="kind"],[class*="machine"],[class*="kika"]').forEach(function(el){
      var t=el.firstChild&&el.firstChild.nodeType===3?el.firstChild.textContent.trim():el.textContent.trim();
      if(t)domTexts.add(t);
    });
    domTexts.forEach(function(t){
      if(t.includes('ジャグラー')||t.includes('ｼﾞｬｸﾞﾗｰ'))addMn(t);
    });
  }catch(e){}

  // ===== STEP2: 機種別ページからAES鍵取得（半角機種名を使用） =====
  // DOM抽出は不正な機種名を混入させるため廃止。seedsのみ使用。
  var seeds=[
    // よく設置される機種（米沢・上山共通）
    'ﾏｲｼﾞｬｸﾞﾗｰV','ﾏｲｼﾞｬｸﾞﾗｰIII','ﾏｲｼﾞｬｸﾞﾗｰIV',
    'ｺﾞｰｺﾞｰｼﾞｬｸﾞﾗｰ3','ｺﾞｰｺﾞｰｼﾞｬｸﾞﾗｰ2',
    'ﾈｵｱｲﾑｼﾞｬｸﾞﾗｰEX','ｱｲﾑｼﾞｬｸﾞﾗｰEX',
    'ﾌｧﾝｷｰｼﾞｬｸﾞﾗｰEX','ﾌｧﾝｷｰｼﾞｬｸﾞﾗｰ2',  // ←追加
    'ﾊｯﾋﾟｰｼﾞｬｸﾞﾗｰ3','ﾊｯﾋﾟｰｼﾞｬｸﾞﾗｰV','ﾊｯﾋﾟｰｼﾞｬｸﾞﾗｰII',
    'ｳﾙﾄﾗﾐﾗｸﾙｼﾞｬｸﾞﾗｰV','ｳﾙﾄﾗﾐﾗｸﾙｼﾞｬｸﾞﾗｰ',  // ←Vなしも追加
    'ﾐｽﾀｰｼﾞｬｸﾞﾗｰ','ﾐｽﾀｰｼﾞｬｸﾞﾗｰ2',  // ←追加
  ];
  seeds.forEach(function(s){if(!machineNames.includes(s))machineNames.push(s);});

  // 【2026-12-15】鍵・IV・hall_idは店ごとに固定で、日付が変わっても同じ。
  // 以前は7日分ループの1日ごとに最大16機種ぶん探し直していて、その往復と
  // 下の2秒表示だけで1店あたり数十秒を捨てていた。店単位でキャッシュする。
  if(typeof window!=='undefined'&&!window.__JUG_KEYCACHE__)window.__JUG_KEYCACHE__={};
  var keyCache=(typeof window!=='undefined')?window.__JUG_KEYCACHE__:{};
  var cacheKey=location.hostname+'/'+pathSeg+'/'+urlKindCode;
  var cached=keyCache[cacheKey];

  var tryForKey=machineNames.slice();
  var dbgStep2={ok:0,nodp:0,nokey:0,lastUrl:'',lastKeys:''};
  if(cached){
    encKey=cached.key;encIv=cached.iv;if(cached.hid)hid=cached.hid;
    bar.textContent='鍵は取得済み ('+sname+')';
  } else {
  bar.textContent='鍵取得中... ('+tryForKey.length+'機種試行)';
  for(var si=0;si<tryForKey.length;si++){
    try{
      var slUrl2='/'+pathSeg+'/standlist_slot?kind_code='+urlKindCode+'&machine_name='+encodeURIComponent(tryForKey[si]);
      var sr=await fetch(slUrl2,{credentials:'include'});
      if(!sr.ok)continue;
      dbgStep2.ok++;dbgStep2.lastUrl=tryForKey[si].slice(0,12);
      var sh=await sr.text();
      var sm2=sh.match(/data-page="([^"]+)"/);
      if(!sm2){dbgStep2.nodp++;continue;}
      var sp=JSON.parse(decodeDP(sm2[1])).props||{};
      if(sp.data&&sp.data.key){
        encKey=sp.data.key;encIv=sp.data.iv;
        var propsHid2=sp.hall_id||sp.hallId||(sp.data&&sp.data.hall_id)||(sp.hall_informations&&sp.hall_informations.hall_id);
        if(propsHid2)hid=parseInt(propsHid2);
        break;
      } else {
        dbgStep2.nokey++;
        if(dbgStep2.nokey===1)dbgStep2.lastKeys=Object.keys(sp.data||{}).join(',').slice(0,40);
      }
    }catch(e){}
  }
  // 次の日付・次の店の実行で使い回す
  if(encKey)keyCache[cacheKey]={key:encKey,iv:encIv,hid:hid};
  bar.textContent='key='+(encKey?encKey.slice(0,12)+'...':'none')+' hid='+hid+' 試行:'+tryForKey.length;
  await new Promise(r=>setTimeout(r,2000));
  }

  if(!encKey){
    bar.textContent='❌ AES鍵取得失敗 ok='+dbgStep2.ok+' nodp='+dbgStep2.nodp+' nokey='+dbgStep2.nokey;
    setTimeout(()=>{bar.textContent='🔍 最後の200URL機種:'+dbgStep2.lastUrl+' sp.data.keys='+dbgStep2.lastKeys;},4000);
    setTimeout(()=>bar.remove(),15000);return;
  }

  // hall_idが分からないまま進むと、別の店のデータを取り違えかねない
  if(!hid){
    bar.style.background='#888';bar.textContent='❌ '+sname+': 店の番号(hall_id)が読めませんでした。この店のページを一度開いてから試してください';
    setTimeout(()=>bar.remove(),15000);return;
  }

  // ===== 復号ヘルパー =====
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

  // ===== machine_list API URL（フォールバック用） =====
  var mlUrlBases=[
    '/n-api/rack_info/machine_list?hall_id='+hid+'&kind_code='+urlKindCode+'&machine_name=__MN__&target_date=__DATE__&disp=1',
    '/n-api/rack_info/machine_list?hall_id='+hid+'&kind_code='+urlKindCode+'&machine_name=__MN__&target_date=__DATE__&disp=2&place=&history_day=3',
  ];
  // ベガス等でkind_codeが未指定(Zに落ちる)の場合に備え、21(1000円47枚スロット)も候補に追加
  if(urlKindCode!=='21'){
    mlUrlBases.push('/n-api/rack_info/machine_list?hall_id='+hid+'&kind_code=21&machine_name=__MN__&target_date=__DATE__&disp=1');
    mlUrlBases.push('/n-api/rack_info/machine_list?hall_id='+hid+'&kind_code=21&machine_name=__MN__&target_date=__DATE__&disp=2&place=&history_day=3');
  }
  // performanceエントリに実際のURLがあれば先頭に追加
  var mlPerfEntry=performance.getEntriesByType('resource').map(function(e){return e.name;}).find(function(u){return u.includes('machine_list');});
  // 【2026-12-15】performanceエントリは「いま開いているページ」が投げたURL＝そのページの
  // hall_idが入っている。同一サイトの別店を回しているときにそのまま使うと、
  // 2店目に1店目のデータを入れてしまう。hall_idは必ず解決済みのhidで上書きすること。
  if(mlPerfEntry){try{var mlU=new URL(mlPerfEntry);var bp=new URLSearchParams(mlU.search);bp.set('hall_id',hid);bp.set('machine_name','__MN__');bp.set('target_date','__DATE__');mlUrlBases.unshift(mlU.pathname+'?'+bp.toString());}catch(e){}}

  // standlistページから直接台データを取る関数
  async function fetchStandsFromPage(mn){
    var slUrl='/'+pathSeg+'/standlist_slot?kind_code='+urlKindCode+'&machine_name='+encodeURIComponent(mn);
    var slR=await fetch(slUrl,{credentials:'include'});
    if(!slR.ok)return null;
    var slTxt=await slR.text();
    var slM=slTxt.match(/data-page="([^"]+)"/);
    if(!slM)return null;
    var slPr=JSON.parse(decodeDP(slM[1])).props||{};
    var slDat=slPr.data||{};
    // 直接配列フィールド（machine_name_encを持つ機種リストは除外）
    for(var af of ['stand_list','stands','list','items','slot_list','dai_list']){
      if(Array.isArray(slDat[af])&&slDat[af].length>0){
        var f0=slDat[af][0];
        // machine_name_encがある = 機種リスト → スキップ
        if(typeof f0==='object'&&f0!==null&&f0.machine_name_enc)continue;
        return{src:'page.'+af,data:slDat[af]};
      }
    }
    // 暗号化フィールド → 復号
    for(var cf of ['cipher','content','encrypted','stand_data','list_data']){
      if(slDat[cf]){var d=await decryptMl(String(slDat[cf]));if(d)return{src:'page.dec.'+cf,data:d};}
    }
    // slDat全体を復号試み（key/iv以外のフィールドを暗号文として）
    var keys2=Object.keys(slDat).filter(k=>k!=='key'&&k!=='iv'&&k!=='hall_id');
    for(var k2 of keys2){
      if(typeof slDat[k2]==='string'&&slDat[k2].length>30){
        var d2=await decryptMl(slDat[k2]);
        if(d2)return{src:'page.dec.'+k2,data:d2,slKeys:Object.keys(slDat).join(',')};
      }
    }
    // 機種リスト配列（machine_name_enc持つ）から機種名を補充してmachineNamesに追加
    for(var xk of Object.keys(slDat)){
      if(Array.isArray(slDat[xk])&&slDat[xk].length>0&&slDat[xk][0]&&slDat[xk][0].machine_name_enc){
        slDat[xk].forEach(function(item){
          // machine_name_enc からURLデコードして機種名取得
          try{addMn(decodeURIComponent(item.machine_name_enc.replace(/\+/g,' ')));}catch(e){}
          if(item.machine_name)addMn(item.machine_name);
        });
      }
    }
    return{src:'page.nodata',data:null,slKeys:Object.keys(slDat).join(',')};
  }

  // machine_name_encを含む配列（機種リスト）かどうか判定 + 機種名補充
  function extractMachineList(arr){
    if(!Array.isArray(arr)||arr.length===0)return false;
    var f=arr[0];
    if(typeof f!=='object'||f===null||!f.machine_name_enc)return false;
    arr.forEach(function(item){
      try{addMn(decodeURIComponent((item.machine_name_enc||'').replace(/\+/g,' ')));}catch(e){}
      if(item.machine_name)addMn(item.machine_name);
    });
    return true;
  }

  // ===== 事前に「全機種一括」URLを試みる（machine_name省略で全台取得できる場合がある） =====
  var allStands=[];
  var dbgOk=0,dbgDec=0,dbgSample='';
  var bulkDone=false;
  for(var kc of [urlKindCode,'21','S','Z','P']){
    if(bulkDone)break;
    for(var dp of [1,2,3]){
      // history_day=3 を付けると過去日(target_date)でもサーバが履歴を返しやすい
      var bUrl='/n-api/rack_info/machine_list?hall_id='+hid+'&kind_code='+kc+'&machine_name=&target_date='+today+'&disp='+dp+'&place=&history_day=3';
      try{
        var bR=await fetch(bUrl,{credentials:'include',headers:{'X-Requested-With':'XMLHttpRequest','Accept':'application/json, text/plain, */*'}});
        if(!bR.ok)continue;
        var bTxt=await bR.text();
        var bDec=await decryptMl(bTxt);
        if(!bDec)continue;
        if(Array.isArray(bDec)&&bDec.length===0)continue;
        if(extractMachineList(Array.isArray(bDec)?bDec:null))continue;
        if(!Array.isArray(bDec)&&typeof bDec==='object'){
          var isBulkMl=false;
          for(var _bv of Object.values(bDec)){if(extractMachineList(_bv)){isBulkMl=true;break;}}
          if(isBulkMl)continue;
          if(Object.keys(bDec).length===1&&bDec.sum!==undefined)continue;
        }
        // 有効データあり→一括処理
        bar.textContent='✅ 一括取得成功 kc='+kc+' disp='+dp;
        var bArr=Array.isArray(bDec)?bDec:null;
        if(!bArr){
          for(var _bv2 of Object.values(bDec)){if(Array.isArray(_bv2)&&_bv2.length>0){bArr=_bv2;break;}}
        }
        if(!bArr){var nk=Object.keys(bDec).filter(k=>!isNaN(parseInt(k)));if(nk.length>0){bArr=nk.sort((a,b)=>parseInt(a)-parseInt(b)).map(k=>bDec[k]).filter(v=>typeof v==='object'&&v!==null);}}
        if(bArr&&!extractMachineList(bArr)){
          bArr.forEach(s=>{if(typeof s==='object'&&s!==null&&!s.machine_name_enc){allStands.push(s);}});
          dbgDec++;dbgOk++;
          dbgSample='bulk kc='+kc+' disp='+dp+' n='+allStands.length;
          bulkDone=true;break;
        }
      }catch(e){}
    }
  }
  if(!bulkDone)bar.textContent='一括取得なし→機種別ループへ hid='+hid;
  await new Promise(r=>setTimeout(r,500));

  // ===== 機種ごとにループして全台取得 =====
  if(!bulkDone)for(var i=0;i<machineNames.length;i++){
    var mname=machineNames[i];
    bar.textContent='['+(i+1)+'/'+machineNames.length+'] '+mname.slice(0,14)+'...';
    try{
      var dec=null,decSrc='';
      // ① machine_list API を優先（米沢で実績あり）
      for(var mlBase of mlUrlBases){
        var mlUrl=mlBase.replace('__MN__',encodeURIComponent(mname)).replace('__DATE__',today);
        var mlR=await fetch(mlUrl,{credentials:'include',headers:{'X-Requested-With':'XMLHttpRequest','Accept':'application/json, text/plain, */*'}});
        if(!mlR.ok)continue;
        dbgOk++;
        var rawTxt=await mlR.text();
        var dTmp=await decryptMl(rawTxt);
        if(!dTmp)continue;
        // 空配列はスキップ（disp=1が空を返す場合→disp=2を試す）
        if(Array.isArray(dTmp)&&dTmp.length===0)continue;
        // 配列 or オブジェクト内の配列が機種リストなら補充してスキップ
        var isMl=extractMachineList(Array.isArray(dTmp)?dTmp:null);
        if(!isMl&&!Array.isArray(dTmp)){
          for(var _vv of Object.values(dTmp)){isMl=extractMachineList(_vv);if(isMl)break;}
        }
        if(isMl)continue;
        // {"sum":...}のみ → デバッグ記録してスキップ
        if(!Array.isArray(dTmp)&&Object.keys(dTmp).length===1&&dTmp.sum!==undefined){
          if(dbgSample==='')dbgSample='sumOnly url='+mlUrl.slice(0,80)+' raw='+rawTxt.slice(0,60);
          continue;
        }
        dec=dTmp;decSrc='api';break;
      }
      // ② APIで取れなければ standlist_slot ページから試みる
      if(!dec){
        var pgRes=await fetchStandsFromPage(mname);
        if(pgRes&&pgRes.data){dec=pgRes.data;decSrc=pgRes.src;}
        else if(pgRes&&pgRes.slKeys&&dbgSample==='')dbgSample='slDat.keys='+pgRes.slKeys;
      }
      if(dec){
        dbgDec++;
        var ss=Array.isArray(dec)?dec:(dec.data||dec.items||null);
        if(!ss){
          for(var _v of Object.values(dec)){
            if(extractMachineList(_v))continue;
            if(Array.isArray(_v)&&_v.length>0){ss=_v;break;}
          }
        }
        // {"0":{台},"1":{台},...,"sum":{}} 形式（数値キーオブジェクト）を配列に変換
        if(!ss&&!Array.isArray(dec)&&typeof dec==='object'){
          var numKeys=Object.keys(dec).filter(k=>!isNaN(parseInt(k)));
          if(numKeys.length>0){
            ss=numKeys.sort(function(a,b){return parseInt(a)-parseInt(b);}).map(function(k){return dec[k];}).filter(function(v){return typeof v==='object'&&v!==null;});
          }
        }
        // ssが機種リストなら除外
        if(ss&&extractMachineList(ss)){ss=null;}
        if(dbgDec===1){
          var kinfo=Array.isArray(dec)?'array['+dec.length+']':Object.keys(dec).map(k=>{var v=dec[k];return k+':'+(Array.isArray(v)?'arr['+v.length+']':typeof v);}).join(',');
          dbgSample='src='+decSrc+' '+kinfo;
        }
        if(Array.isArray(ss))ss.forEach(s=>{
          if(typeof s==='object'&&s!==null&&!s.machine_name_enc){
            if(!s.machine_name&&!s.ki_name&&!s.ki_mei)s.machine_name=mname;
            allStands.push(s);
          }
        });
      }
    }catch(e){}
  }

  if(allStands.length===0){
    bar.textContent='❌ 全台データ取得失敗 ok='+dbgOk+' dec='+dbgDec;
    if(dbgSample)setTimeout(()=>{bar.textContent='🔍 dec例: '+dbgSample;},4000);
    setTimeout(()=>bar.remove(),15000);return;
  }
  var mmap={};
  allStands.forEach(s=>{
    var mn=s.machine_name||s.ki_name||s.ki_mei||s.name||s.kind_name||s.kaki_name||'不明';
    if(!mmap[mn])mmap[mn]=[];
    mmap[mn].push({
      rack_no:String(s.rack_no||s.dai_no||s.slot_no||s.stand_no||s.dai_bangou||s.no||s.id||'?'),
      machine_name:mn,
      games:parseInt(s.all_game_count||s.total_games||s.games||s.game_count||s.play_count||s.game_su||0),
      bb:parseInt(s.bonus_1||s.bb_count||s.bb||0),
      rb:parseInt(s.bonus_2||s.rb_count||s.rb||0),
      diff:parseInt(s.substraction||s.diff||s.sa_mai||0)
    });
  });
  var result={name:sname,machines:[]};
  for(var[mn2,sts2]of Object.entries(mmap))result.machines.push({machine_name:mn2,count:sts2.length,stands:sts2});
  bar.textContent='✅ '+allStands.length+'台(試行'+machineNames.length+'機種) GitHub送信中...';
  await __finish(push(result));
}catch(e){bar.style.background='#888';bar.textContent='❌ '+e.message;}
setTimeout(()=>bar.remove(),10000);

  })();   // ← 1店ぶんの処理ここまで
  if(__i<__list.length-1)await new Promise(function(z){setTimeout(z,400);});
}
if(__multi){
  __multi.style.background='#2d6a4f';
  __multi.textContent='✅ '+__list.length+'店ぶん完了'+(__OFF?'  ('+(-__OFF)+'日前)':'  (本日)');
  setTimeout(function(){var m=document.getElementById('jug-multi');if(m)m.remove();},15000);
}
// 次の実行に持ち越さない。残すと「1店だけ指定された」と誤判定してループしなくなる。
window.__JUG_SID__=null;window.__JUG_STORE__=null;
})();
