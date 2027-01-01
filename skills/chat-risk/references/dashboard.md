# 离线页面模板

提取 HTML 代码块，使用本技能 assets 中的 o1.txt、o2.txt、o3.txt 顺序拼接替换 O200K_BYTES，用 cl.txt 替换 CL100K_BYTES。去掉词表空白，不在文件中预填对话数据。

```html
<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; connect-src 'none'">
<title>对话脉搏</title>
<style>
:root{color-scheme:light;--bg:#f3f5fa;--card:#fff;--ink:#161d33;--dim:#636e85;--soft:#f2f4fa;--edge:#e4e8f2;--accent:#4853dc;--tint:#edf0ff;--shadow:0 7px 27px #29396407;--g:#16af81;--y:#efbb37;--o:#ff8a3c;--r:#f35365;--b:#33394b;--err:#bd3245}
:root[data-theme=dark]{color-scheme:dark;--bg:#0e111a;--card:#191e2c;--ink:#f1f4ff;--dim:#acb6cd;--soft:#242b3c;--edge:#30394d;--accent:#a8b2ff;--tint:#2b3257;--shadow:none;--b:#b4bdcc;--err:#ffa1a6}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}button,input,textarea,select{font:inherit;color:inherit;min-width:0}button,select{cursor:pointer;border:none;background:none;white-space:nowrap;border-radius:11px;padding:9px 13px;font-weight:550}button:hover{filter:brightness(.95);background-color:var(--soft)}:focus-visible{outline:3px solid #778afa;outline-offset:2px}button:active{transform:scale(.98)}h1,h2,h3,p{margin:0}h1{font-size:22px;letter-spacing:-.5px}h2{font-size:17px;letter-spacing:.1px}h3{font-size:14px}small,.muted,footer{color:var(--dim);font-size:12px}.row,header,nav,.line,.cluster,.primary,.badge{display:flex;align-items:center;gap:9px}.row,header,nav,.line{justify-content:space-between}.cluster{flex-wrap:wrap}main{width:min(1050px,94%);margin:0 auto;padding:30px 0 24px}header{margin-bottom:28px}.brand{gap:12px}.brand svg{width:43px;height:43px}.badge{color:var(--dim);font-size:13px;gap:5px}.icon{width:19px;height:19px;vertical-align:-4px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.square{padding:10px;line-height:1;border:1px solid var(--edge);background:var(--card)}.top{gap:16px}.tabs{display:flex;padding:4px;background:var(--soft);border-radius:13px;gap:2px}.tabs button{flex:1;padding:6px 16px;color:var(--dim);font-size:13px;border-radius:10px}.tabs [aria-pressed=true]{background:var(--card);color:var(--accent);box-shadow:0 2px 6px #1e32641a}nav{margin-bottom:18px}nav .tabs{background:var(--edge)}nav .tabs button{font-size:14px;padding:8px 22px}nav .tabs [aria-pressed=true]{color:var(--ink)}.primary{background:#4853dc;color:white;justify-content:center;gap:6px;box-shadow:0 3px 7px #4445e320}.primary:hover{background:#414acc}.light{background:var(--card);border:1px solid var(--edge);color:var(--accent)}.text{color:var(--accent);padding:6px 3px;font-size:13px}.grid{display:grid;grid-template-columns:.95fr 1.05fr;gap:18px;align-items:stretch}.card,details{border-radius:24px;background:var(--card);padding:24px 26px;box-shadow:var(--shadow);border:1px solid var(--edge);min-width:0}.scoreCard{display:flex;flex-direction:column}.chip{font-size:12px;color:var(--accent);background:var(--tint);border-radius:20px;padding:5px 10px}.number{font-size:clamp(40px,5.1vw,62px);line-height:1.14;letter-spacing:-2px;font-weight:650}.number.range{font-size:36px;letter-spacing:-1.5px}#state{font-size:18px;letter-spacing:.2px;margin-top:3px;font-weight:650}.readout small{letter-spacing:1px}.legend{display:flex;justify-content:space-between;gap:2px;font-size:11px;color:var(--dim);margin:18px 0}.legend span{display:grid;gap:3px;text-align:center}.legend b{font-size:12px;font-weight:500;color:var(--ink)}.dot{display:inline-block;border-radius:50%;width:7px;height:7px;margin-right:4px;vertical-align:1px}.breaks{border-top:1px solid var(--edge);padding-top:18px;display:grid;gap:15px;margin-top:auto}.breaks strong{font-size:13px}.track{height:7px;border-radius:8px;overflow:hidden;background:var(--soft);margin-top:7px;position:relative}.track i{display:block;height:100%;border-radius:8px;background:var(--tone);transition:width .45s}.track em{height:100%;position:absolute;left:0;opacity:.18;background:repeating-linear-gradient(120deg,var(--tone),var(--tone) 3px,transparent 3px,transparent 6px)}.mode{margin:17px 0 21px}.mode button{padding:8px}.fields{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:12px}.fields label{font-size:13px;font-weight:550}.box,input,textarea,select{border-radius:11px;background:var(--soft);border:1px solid transparent}input,textarea{padding:11px 12px;width:100%;outline:none;font-weight:400;margin-top:7px}input:focus,textarea:focus{border-color:var(--accent);outline:0}input{font-size:16px;padding-right:2px}input::placeholder,textarea::placeholder{font-size:13px;color:var(--dim);opacity:.94}.wrap{position:relative}.wrap span{position:absolute;right:12px;bottom:11px;color:var(--dim);font-size:14px}#token{padding-right:25px}input[type=number]{appearance:textfield;-moz-appearance:textfield}input::-webkit-inner-spin-button{appearance:none}.subhead{margin:19px 0 3px;padding-top:13px;border-top:1px solid var(--edge)}.flag{min-height:45px;gap:6px}.flag .tabs{padding:3px;border-radius:10px}.flag button{font-size:12px;padding:4px 9px;border-radius:8px}.flag button:first-child[aria-pressed=true]{color:var(--dim)}.flag button:last-child[aria-pressed=true]{color:var(--err)}.flag button:nth-child(2)[aria-pressed=true]{color:var(--g)}.advice{margin-top:18px;display:flex;gap:14px;align-items:flex-start}.advice>.icon{flex:none;color:var(--accent);width:23px;height:23px;margin-top:2px}.advice p{color:var(--dim);margin-top:5px;line-height:1.8}.advice div{flex:1}.advice button{align-self:center}details{margin-top:16px;padding:16px 24px;font-size:13px;border-radius:17px;color:var(--dim)}summary{cursor:pointer;color:var(--ink);font-weight:550}details p{margin-top:9px}footer{text-align:center;padding:20px 0 0}.memoGrid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.memoGrid label{display:block;font-weight:550;margin-top:12px}textarea{resize:vertical;display:block;min-height:74px;line-height:1.6}#preview{min-height:480px;flex:1;margin:18px 0;color:var(--ink);font-size:15px}dialog{width:min(460px,92%);background:var(--card);color:var(--ink);border:1px solid var(--edge);border-radius:23px;padding:24px}dialog::backdrop{background:#08112866;backdrop-filter:blur(5px)}dialog p{margin:11px 0;color:var(--dim)}dialog textarea{margin-bottom:15px}#toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);padding:12px 20px;background:var(--ink);color:var(--card);border-radius:15px;z-index:9;max-width:94%;width:max-content}.error{color:var(--err);margin-top:8px}#source{font-size:12px;font-weight:500;color:var(--dim);background:var(--soft);padding:6px 8px;max-width:165px}#sim{margin-bottom:14px;background:var(--tint);color:var(--accent);padding:10px 15px;border-radius:14px}#sim button{padding:3px}[hidden]{display:none!important}
@media(max-width:810px){main{max-width:560px;width:93%;padding-top:18px}.grid,.memoGrid{grid-template-columns:1fr;gap:14px}.number{font-size:48px}.top{gap:10px}.card{padding:20px}header{margin-bottom:20px}.brand svg{width:36px;height:36px}.brand{gap:8px}h1{font-size:18px}.badge{font-size:12px}.badge .icon{width:15px}.advice{margin-top:14px;flex-wrap:wrap;gap:8px}.advice div{flex:auto;width:80%}.advice button{margin-left:30px}.gauge{max-width:310px}.flag{min-height:49px}.flag button{padding:6px 9px}.fields{gap:8px}nav .tabs button{padding:7px 12px}.memoGrid textarea,dialog textarea{font-size:16px}#preview{min-height:340px}nav{margin-bottom:14px}.legend{margin:12px 0 17px}.breaks{gap:12px}.square{padding:9px}#importBtn{padding:10px}#importBtn .icon{display:none}}
@media(max-width:480px){.large{display:none}.card{padding:17px 16px}.badge{font-size:11px}.top{gap:7px}nav .tabs button{padding:7px 10px}nav .cluster{gap:5px}.flag{font-size:13px}.flag button{padding:6px 8px}.fields label{font-size:12px}.legend b{font-size:11px}.dot{width:6px;height:6px;margin-right:2px}#state{font-size:16px}.number.range{font-size:32px}.fields input{padding-left:9px}#source{max-width:136px}}
@media(max-width:360px){nav .tabs button,.flag button{padding:6px}.badge{display:none}.flag{font-size:12px}.card{padding:14px 12px}.number{font-size:38px}.legend b{font-size:10px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
 
.actionBanner{display:flex;align-items:center;gap:16px;padding:18px 24px;border:1px solid var(--edge);border-radius:20px;background:var(--card);margin-bottom:16px;box-shadow:var(--shadow)}
.actionBanner:before{content:"";width:5px;align-self:stretch;border-radius:8px;background:var(--hint,var(--accent))}
.actionBanner div{flex:1}.actionBanner h2{font-size:19px}.actionBanner p{margin-top:3px;color:var(--dim);font-size:13px}
.actionBanner[data-decision=continue]{--hint:var(--g)}.actionBanner[data-decision=switch]{--hint:var(--r)}
.actionBanner[data-decision=repair],.actionBanner[data-decision=prepare],.actionBanner[data-decision=review]{--hint:var(--o)}
#summaryLine{background:var(--soft);border-radius:13px;padding:11px 14px;font-weight:550;margin-bottom:15px;font-size:13px;line-height:1.65}
#summaryLine span{color:var(--accent)}
#state{font-size:16px}.flag .tabs button{padding:6px 8px}
.flag button:nth-child(3)[aria-pressed=true]{color:var(--err)}
.flag button:nth-child(4)[aria-pressed=true]{color:var(--g)}
.flag button:nth-child(2)[aria-pressed=true]{color:var(--ink)}
#notes textarea{overflow-wrap:anywhere}.memoStatus{margin-top:8px;color:var(--accent);font-size:12px}
.advice{margin:14px 0;padding:18px 22px}#basis{font-size:13px}
.actionBanner button{font-size:13px}
#copyText{font-size:16px;margin-top:10px}
@media(max-width:810px){.actionBanner{padding:14px 16px;gap:12px;margin-bottom:12px}.actionBanner h2{font-size:17px}.actionBanner button{padding:9px 11px}.flag .tabs button{padding:8px 7px}.flag .tabs{gap:0}#summaryLine{padding:10px 12px;font-size:12px}.actionBanner p{font-size:12px}#state{font-size:15px}}
@media(max-width:420px){.actionBanner{display:grid;grid-template-columns:4px 1fr auto;gap:9px}.actionBanner p{line-height:1.6}.actionBanner button{font-size:12px;padding:8px}.flag .tabs button{padding:8px 6px}.flag .tabs{flex-shrink:0}.flag span{line-height:1.3}.flag{gap:3px}#state{font-size:14px}.advice{padding:14px}.advice button{margin-left:0}.advice div{flex:1 1 76%}.chip{font-size:11px}.fields label{word-break:keep-all}}
@media(max-width:360px){.flag .tabs button{font-size:11px;padding:8px 5px}.actionBanner p{font-size:11px}.number.range{font-size:29px}}

.tokenbox{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px 18px;background:var(--card);border-radius:20px;border:1px solid var(--edge);margin-bottom:16px;padding:17px 24px;box-shadow:var(--shadow)}
.tokenbox strong{font-size:24px;line-height:1.3;letter-spacing:-.5px;display:block;margin:3px 0}
.tokenbox strong.measured{color:var(--accent)}.tokenbox .muted{max-width:72ch}.tokenbox .cluster{justify-content:flex-end}
#scenario{display:grid;align-items:center;grid-template-columns:auto 1fr;gap:10px;padding-top:12px;border-top:1px solid var(--edge);grid-column:1/-1}
#scenario select{padding:8px;font-size:13px}#scenarioText{font-size:13px;color:var(--dim)}#tokenInput{font-size:16px}
@media(max-width:620px){.tokenbox{padding:14px 16px;grid-template-columns:1fr;gap:7px}.tokenbox .cluster{justify-content:flex-start}.tokenbox strong{font-size:20px}.tokenbox button{padding:6px 10px;font-size:13px}#scenario{grid-template-columns:1fr;gap:6px}}

#dialCanvas{max-width:392px;width:100%;margin:0 auto;line-height:0}
#dialCanvas svg{display:block;width:100%;height:auto}
#dialTabs{margin:13px 0 4px}
#dialTabs button{min-height:36px}
#riskReading,#tokenReading{text-align:center}
#riskReading .number,#tokenReading .number{letter-spacing:-1px;font-size:clamp(29px,4vw,40px)}
#riskReading .number.range{font-size:clamp(30px,4vw,38px)}
#state{font-size:14px;font-weight:500;color:var(--dim);margin-top:1px}
#unit{font-size:12px;color:var(--dim)}
#pointerKey{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 24px;margin:9px 0 2px;font-size:13px;font-weight:550}
#pointerKey span{display:flex;align-items:center;gap:6px}
#pointerKey b{font-weight:550}
:root[data-theme=dark] #pointerKey #highKey i,:root[data-theme=dark] #pointerKey #highKey i:after{border-color:#d4a2ff}
#pointerKey i{display:inline-block;width:22px;border-top:3px solid var(--accent);position:relative}
#pointerKey i:after{content:'';right:-1px;top:-5px;position:absolute;width:7px;height:7px;border-radius:50%;background:var(--accent)}
#pointerKey #highKey i{border-top:2px dashed #934dd3}
#pointerKey #highKey i:after{width:6px;height:6px;top:-6px;background:var(--card);border:2px solid #934dd3}
#limitNote,#portionNote{display:block;text-align:center;margin:6px auto;font-size:12px;color:var(--dim)}
#scenarioSelect{margin:7px auto;font-size:13px;max-width:100%}
#tryDial{align-self:center;margin:10px auto 0}
#summaryLine{margin:8px 0 13px}
#pinBox{margin:14px 0 0;gap:9px;flex-wrap:wrap}
#pinBox .cluster{gap:6px}
#pinBox button{font-size:13px;padding:7px 9px}
button:disabled{opacity:.5;cursor:default}
#versus{font-size:13px;line-height:1.8;color:var(--accent);background:var(--tint);border-radius:10px;padding:10px 13px;margin-top:8px}
#source{min-height:38px}.legend{margin:10px 0}
#tokenReading .number{font-size:24px;overflow-wrap:anywhere}
@media(max-width:420px){#pointerKey{gap:6px 14px;font-size:12px}#riskReading .number.range{font-size:30px}#pinBox{gap:5px}#pinBox button{padding:7px 6px}#legend b{font-size:11px}}
@media(max-width:360px){#legend b{font-size:10px}#confidence{font-size:11px;padding:4px 6px}.scoreCard>.row{flex-wrap:wrap}}
#periodCard{grid-column:1/-1;min-width:0;border-top:1px solid var(--edge);padding-top:12px;margin-top:3px}
.periodHead,.periodActions,.periodFoot{display:flex;align-items:center;justify-content:space-between;gap:6px 12px;flex-wrap:wrap}
.periodActions{margin-left:auto}
.periodHead .light{min-height:34px;font-size:13px;padding:5px 10px}
.periodUnit{font-size:12px;color:var(--dim);font-weight:500;margin-left:3px}
.periodGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0 7px}
.periodStat{min-width:0;border-radius:15px;padding:12px 16px;background:var(--soft)}
.periodStat:first-child{background:var(--tint)}
.periodStat b{font-size:13px;font-weight:550}
.periodDot{display:inline-block;background:var(--accent);width:8px;height:8px;border-radius:99px;margin-right:6px;vertical-align:1px}
.periodStat+.periodStat .periodDot{background:var(--g)}
.periodStat strong{font-variant-numeric:tabular-nums;font-size:clamp(18px,3.8vw,26px);line-height:1.25;letter-spacing:-.03em;font-weight:650;overflow-wrap:anywhere;color:var(--ink)}
.periodStat:first-child strong{color:var(--accent)}
.periodStat small{display:block;font-size:12px;color:var(--dim)}
.periodFoot .muted{font-size:12px;max-width:none;flex:1;line-height:1.6}
#openHistory,#periodTry{white-space:nowrap}
@media(max-width:500px){.periodGrid{gap:7px}.periodStat{padding:11px 10px;border-radius:12px}.periodStat strong{font-size:clamp(15px,4vw,19px)}.periodStat small{font-size:11px}.periodHead h3{font-size:13px}.periodHead .text,.periodHead .light{font-size:12px}.periodActions{gap:6px}.periodHead .light{padding:6px 8px}.periodHead{gap:4px}.periodStat b{font-size:12px}}
@media(max-width:345px){.periodStat{padding:9px 7px}.periodGrid{gap:5px}.periodHead .periodUnit{display:none}}

#actionTools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}
#quickMemo{background:var(--accent);border-radius:11px;padding:10px 14px;font-weight:600;color:var(--card)}
#decisionCard[data-decision=switch]{position:sticky;top:calc(6px + env(safe-area-inset-top,0px));z-index:4;border-color:var(--r);box-shadow:0 5px 20px #c3314419}
#decisionCard[data-decision=switch] h2{color:var(--err)}
#decisionCard[data-decision=switch] #handover{color:var(--ink);background:var(--soft);border:1px solid var(--edge)}
#warningDetail{color:var(--dim);font-size:12px;line-height:1.5;margin-top:4px}
@media(max-width:620px){
 #decisionCard[data-decision=switch]{display:grid;grid-template-columns:4px minmax(0,1fr);gap:7px 10px;padding:10px 13px}
 #decisionCard[data-decision=switch]:before{grid-row:1/3}
 #decisionCard[data-decision=switch] #actionTools{grid-column:2;justify-content:flex-start}
 #decisionCard[data-decision=switch] button{padding:8px 11px;font-size:12px;min-height:36px}
 #decisionCard[data-decision=switch] h2{font-size:16px}
 #warningDetail{font-size:11px}
}
@media(max-height:530px){#decisionCard[data-decision=switch]{position:static}}

#resumeBand{color:var(--ink);padding:10px 16px;margin:0 0 12px;background:var(--tint);border-radius:15px;font-size:13px;gap:12px}
#resumeButton{flex:none;min-height:36px}
@media(max-width:420px){#resumeBand{font-size:12px;padding:8px 12px}#resumeButton{font-size:12px}}
#knownReading{text-align:center}#knownScore{display:block;font-size:35px;line-height:1.35;font-weight:650;letter-spacing:-1px}
#unverified,#altCount{display:block;color:var(--dim);font-size:12px;overflow-wrap:anywhere}
#boundsToggle{align-self:center;padding:7px 12px;margin:3px auto 8px;font-size:13px}
#compareEnc{padding:3px 0;font-size:12px}
</style></head>
<body>
<svg style="display:none" xmlns="http://www.w3.org/2000/svg">
<symbol id="lock" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></symbol>
<symbol id="moon" viewBox="0 0 24 24"><path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"/></symbol>
<symbol id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></symbol>
<symbol id="copy" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16H4a2 2 0 0 1-2-2V5a3 3 0 0 1 3-3h9a2 2 0 0 1 2 2v1"/></symbol>
<symbol id="import" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v3q0 3 3 3h10q3 0 3-3v-3"/></symbol>
<symbol id="spark" viewBox="0 0 24 24"><path d="M10 3Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-10ZM19 2v6m-3-3h6"/></symbol>
</svg>
<main>
<header><div class="cluster brand"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><defs><linearGradient x1="0" x2="1" y1="0" y2="1" id="bg"><stop stop-color="#579bff"/><stop offset="1" stop-color="#4030dc"/></linearGradient></defs><rect width="96" height="96" rx="24" fill="url(#bg)"/><path d="M15 55a33 33 0 0 1 66 0" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M16 63h15l10-22 11 33 10-19 6 8h12" stroke="white" fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></svg>
<h1>对话脉搏</h1></div><div class="cluster top"><span class="badge"><svg class="icon"><use href="#lock"/></svg>仅本地计算</span><button class="square" id="theme" aria-label="切换深浅色"><svg class="icon"><use id="themeIcon" href="#moon"/></svg></button></div></header>
<nav><div class="tabs"><button id="riskTab" aria-pressed="true">状态检测</button><button id="memoTab" aria-pressed="false">交接备忘录</button></div>
<div class="cluster"><button class="light" id="reset">清空</button><button class="primary" id="importBtn"><svg class="icon"><use href="#import"/></svg><span>导入<span class="large">结果</span></span></button></div></nav>
<div id="sim" class="row" hidden><span>模拟场景 · 不代表当前对话</span><button class="text" id="restore">返回我的数据</button></div>
<section id="risk">
<div class="actionBanner" id="decisionCard" role="status"><div><h2 id="decision">等待检测</h2><p id="warningDetail" hidden></p><p id="reason"></p></div><span id="actionTools"><button class="primary" id="handover">准备交接 →</button><button id="quickMemo" hidden>复制交接</button></span></div>
<div id="resumeBand" class="row" hidden><span id="resumeNote" role="status"></span><button class="text" type="button" id="resumeButton">查看备忘录 →</button></div>
<section class="tokenbox" aria-label="正文 Token 估算">
<div><h3 id="tokenTitle">正文 Token 估算</h3><strong id="tokenCount" aria-live="polite">等待检测结果</strong><p class="muted" id="tokenNote"></p><button class="text" type="button" id="compareEnc" hidden>查看编码对照</button><small id="altCount" hidden></small></div>
<div class="cluster"><button class="light" id="estimate">本地统计文本</button><button class="text" id="forget" hidden>清除估算</button></div>
<div id="scenario" hidden><select id="capacity" aria-label="假设窗口容量，仅供比较"><option value="">按假设容量换算</option><option value="32000">假设 32,000 Token</option><option value="64000">假设 64,000 Token</option><option value="128000">假设 128,000 Token</option><option value="200000">假设 200,000 Token</option></select><p id="scenarioText"></p></div>
<section id="periodCard" aria-label="按日期统计可见正文">
  <div class="periodHead">
    <h3>正文用量 <span class="periodUnit">Token</span></h3>
    <div class="periodActions">
      <button class="text" type="button" id="removeUsage" hidden>清除本项</button>
      <button class="light" type="button" id="openHistory">读取本地记录</button>
      <input type="file" id="historyFile" hidden accept=".json,application/json" aria-label="选择本地对话 JSON">
    </div>
  </div>
  <div class="periodGrid" aria-live="polite">
    <div class="periodStat">
      <div><span class="periodDot"></span><b id="periodNow">今日</b></div>
      <strong id="dayAmount">—</strong><small id="dayNote">按新加坡自然日</small>
    </div>
    <div class="periodStat">
      <div><span class="periodDot"></span><b>近 7 天</b></div>
      <strong id="weekAmount">—</strong><small id="weekNote">含今天</small>
    </div>
  </div>
  <div class="periodFoot"><p id="periodNote" class="muted"></p><button id="periodTry" type="button" class="text">看示例</button></div>
  <p id="usageError" role="status" class="error" hidden></p>
</section>
</section>
<div class="grid">
<div class="card scoreCard">
<div class="row"><h2 id="meterTitle">对话风险</h2><span class="chip" id="confidence"></span></div>
<div class="tabs" id="dialTabs" role="group" aria-label="仪表盘读数"><button id="riskDialTab" aria-pressed="true">风险分</button><button id="tokenDialTab" aria-pressed="false">正文占比</button></div>
<div id="dialCanvas"></div><p class="muted" id="chartFallback" role="status" hidden></p>
<div id="knownReading" aria-live="polite" hidden><small id="knownLabel">已核实风险贡献</small><b id="knownScore"></b><span id="unverified"></span></div>
<div id="riskReading" aria-live="polite"><small id="unit">风险分 / 100</small><div class="number" id="score">—</div><div id="state">等待检测</div></div>
<div id="tokenReading" aria-live="polite" hidden><div class="number" id="portion"></div><select id="scenarioSelect" aria-label="选择演示容量"><option value="">请选择假设容量</option><option value="32000">假设 32,000 Token</option><option value="64000">假设 64,000 Token</option><option value="128000">假设 128,000 Token</option><option value="200000">假设 200,000 Token</option></select><small id="portionNote"></small></div>
<div id="pointerKey" hidden><span><i></i><b id="lowCaption"></b></span><span id="highKey"><i></i><b id="highCaption"></b></span></div>
<small id="limitNote" hidden></small><button id="boundsToggle" type="button" class="text" hidden>查看理论区间</button>
<button class="light" id="tryDial">体验双指针示例</button>
<div id="legend" class="legend"></div>
<div id="summaryLine" hidden>可见对话负担　<span id="visibleScore"></span><br><small id="quality"></small></div><div class="breaks" id="bars"></div>
<div id="pinBox" class="row"><small>同一对话 · 同一起点</small><div class="cluster"><button id="unpin" class="text" hidden>移除</button><button id="pin" class="light">设为对照</button></div></div><div role="status" id="versus" hidden></div>
</div>
<div class="card">
<div class="row"><h2>检测数据</h2><select id="source" aria-label="体验模拟场景"><option value="">模拟体验</option><option value="0">短对话</option><option value="1">连续追问</option><option value="2">多话题讨论</option><option value="3">反复纠错</option><option value="4">超长对话</option><option value="5">占用率未知</option><option value="6">纠正后再犯</option><option value="7">复测已通过</option></select></div>
<p class="muted" style="margin-top:9px">插件会按对话情况主动判断。想在本页看指针，可直接导入检测回复，无需逐项填写。</p><div class="tabs mode" id="modes" role="group" aria-label="评分模式"></div>
<div class="fields">
<label>实测占用率<div class="wrap"><input id="token" type="text" inputmode="decimal" placeholder="未知" autocomplete="off"><span>%</span></div></label>
<label>交互轮数<input id="turns" type="text" inputmode="numeric" placeholder="未知" autocomplete="off"></label>
<label>话题数量<input id="topics" type="text" inputmode="numeric" placeholder="未知" autocomplete="off"></label>
</div><div id="invalid" role="alert" class="error" hidden></div>
<div class="row subhead"><h3>异常表现 <small id="counter"></small></h3><button class="text" id="none">均未发现</button></div>
<div id="flags"></div>
</div>
</div>
<div class="card advice"><svg class="icon"><use href="#spark"/></svg><div><h2>判断依据</h2><p id="advice"></p><p id="basis" class="muted"></p></div><button class="light" id="export">复制检测数据</button></div>
<details><summary>评分依据与数据说明</summary>
<p>信息不全时，蓝针只展示已核实项目贡献的风险分。灰色表盘不代表状态良好。点“查看理论区间”查看双指针的上下限。数据齐全时按完整总分显示五档预警。65 分为高风险线，已确认的纠错问题仍可能提前触发交接。达到换窗条件时，页面会自动显示置顶提醒和交接入口，只有主动点击才复制。</p>
<p>点“设为对照”，再导入同一窗口的新结果。请确认起点一致。片段、粗估、独立文本或计数减少时不计算分差。正文变化按同一套主编码计算。只对评分模式和已知项目一致的两次结果计算分差。比较仅保留本页的数字摘要，进入示例时暂停，清空或刷新后移除。</p>
<p>今日从新加坡时间 00:00 开始，近 7 天含当日。两个数有重叠，不能相加。仅显示最后一次统计，不保留清单。缺少可确认日期时显示“—”。旧结果按原日期展示，跨日不会把旧数据算到今天。</p>
<p>“读取本地记录”支持未压缩的对话 JSON。可读取带 mapping 与 current_node 的对话数组，或带 role、text 和 date 的消息数组。时间可用新加坡自然日、含时区的时间或 Unix 时间戳。只取所选分支的公开文字，相同消息 ID 去重，冲突时跳过。无 ID 时每条单独统计。该功能只更新用量，不修改风险分。文件在本机处理，页面不保存正文。统计不覆盖工具、隐藏开销、图片或计费输入重放。</p>
<p>默认以 o200k_base 逐条分词，cl100k_base 用于对照。两种编码的差值不能解释为误差。主词表不可用时标出实际采用的词表。若日期只能定位到近七天，今日可显示按日期归属计算的区间。没有可用词表时才按字符粗估。按消息分开统计和整段粘贴的结果可能略有不同。</p>
<p>不包括图片、附加文件本体、系统内容、工具输出或平台额外开销。假设容量仅供比较，不进入风险评分。只有当平台提供当前窗口实际占用率或同一时刻实测用量与总容量时才填写“实测占用率”。</p>
<p>“可见对话负担”只合计异常、轮数和话题，满分 50。它不包含 Token，也不折算成百分制。未知权重不按比例外推，不用区间中点替代真实总分。换窗建议结合总分下限和当前未解决的问题，两者分开判断。</p>
<p>总分下限达到 65，或纠正后仍未改进且有另一类未解决异常时，建议换窗。下限达到 45、存在重复错误、纠正无效或至少两类未解决时，先准备交接。其余单项异常先纠错。标为“已修复”需要有后续验证，仅留在交接记录，不重复计入当前风险。</p>
<p>一次用户发言收到回复算一轮，进度更新不额外计数，独立目标算一个话题。只填写能确认的数据，留空代表未知。异常按类别计分，重复表现不在同类中叠加。没有检查过时保留“未知”。</p>
<p>普通模式下，Token 占用 0–70% 线性对应 0–25 分。超过 70% 时，令 x = (占用百分数 − 70) ÷ 30，得分为 25 + 12.5 × (x + x²)。每类已确认异常加 5 分。每轮加 0.2 分，第一个话题之后每个加 2 分，轮数和话题各封顶 10 分。</p>
<p>宽松、严格模式把每个分项的得分比例 p 分别下调、上调 0.4 × p × (1 − p)，保持各项上限。总分四舍五入后分档。进度条实色表示已知下限，斜纹表示未知部分，分项显示到一位小数。</p>
<p>数据覆盖率为已核对项的满分权重之和。0 为未知，低于 60% 为低，60% 至不足 100% 为中，全部已知为高。置信度只反映完整度。未知项按可能的最小值和最大值给出区间，跨档时暂不定级。</p>
<p>离线页面无法自行读取聊天窗口或写入资料库。聊天中只有宿主确认保存的摘要才是已保存的版本。可粘贴插件生成的 JSON 或手动填写。页面不发送、不存储输入，刷新即清空。复制后内容由系统剪贴板管理。</p>
</details>
</section>
<section id="memo" hidden><div class="memoGrid"><div class="card"><div class="row"><h2>交接信息</h2><small>可手动补充</small></div><div id="notes"></div></div>
<div class="card scoreCard"><h2>新对话预览</h2><small>复制前核对事实，移除密钥和个人敏感信息。</small><p id="memoStatus" class="memoStatus"></p><button type="button" class="text" id="acceptNotes" hidden>已核对，沿用这些笔记</button><textarea id="preview" autocomplete="off" spellcheck="false" readonly aria-label="交接备忘录预览"></textarea><button class="primary" id="copyMemo"><svg class="icon"><use href="#copy"/></svg>复制交接备忘录</button></div></div></section>
<footer>v1.7.1 · 自定义风险参考，不代表官方模型智力指标。</footer>
</main>
<dialog id="countDialog"><h2>本地统计文本</h2><p>可粘贴一段正文对照两种分词结果。统计后清空原文，仅在本页保留两个数量。此操作只替换正文估算。</p>
<textarea id="tokenInput" rows="8" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="粘贴需要统计的文本" aria-label="待统计文本"></textarea>
<div class="row"><button id="abortCount">取消</button><button class="primary" id="countNow">计算范围</button></div><p id="countError" role="alert" class="error"></p></dialog>
<dialog id="copyDialog"><h2>复制检测数据</h2><p>浏览器限制了自动复制。可长按选中的文字复制。</p><textarea id="copyText" spellcheck="false" autocomplete="off" readonly rows="6"></textarea><button class="light" id="dismiss">关闭</button></dialog>
<dialog id="importDialog"><h2>导入检测结果</h2><p>可粘贴整条检测回复或其中的 JSON。导入会覆盖检测值。若没有附带备忘录，已有笔记将保留并提示核对。</p><textarea id="raw" rows="7" placeholder='{"token":null,"turns":12,"topics":2}' aria-label="检测数据 JSON" spellcheck="false" autocomplete="off"></textarea><p class="error" role="alert" id="error"></p><div class="row"><button id="cancel">取消</button><button class="primary" id="apply">确认导入</button></div></dialog>
<dialog id="clearDialog"><h2>清空全部输入和用量？</h2><p>检测数据和交接内容将一起清空，无法撤销。</p><div class="row"><button id="back">取消</button><button id="clear" class="primary">确认清空</button></div></dialog>
<div role="status" id="toast" hidden></div>
<script>
'use strict';
function evaluateRisk(data) {
  const {mode='普通',token=null,turns=null,topics=null,flags=Array(6).fill(null),resolved=[]}=data;
  const modes=['宽松','普通','严格'], k=modes.indexOf(mode)-1;
  if(k < -1 || !Array.isArray(flags) || flags.length!==6 ||
    !Array.from(flags).every(v=>v===null || typeof v==='boolean') ||
    !(token===null || (Number.isFinite(token)&&token>=0&&token<=100)) ||
    ![turns,topics].every((v,i)=>v===null || (Number.isSafeInteger(v)&&v>=i)))
    throw Error('请检查占用率、轮数、话题数和六项异常。');
  if(!Array.isArray(resolved)||new Set(resolved).size!==resolved.length||
    !Array.from(resolved).every(i=>Number.isInteger(i)&&i>=1&&i<=6&&flags[i-1]===false))
    throw Error('已修复项应使用 1 到 6 的不重复编号，对应异常须为 false。');
  const scale=x=>Math.max(0,Math.min(1,x*(1+.4*k*(1-x))));
  const bounds=(v,max)=>v===null?[0,max]:[max*scale(v),max*scale(v)];
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
  const x=(token-70)/30;
  const context=bounds(token===null?null:token<=70?token/140:.5+.25*(x+x*x),50);
  const count=flags.filter(v=>v===true).length, missing=flags.filter(v=>v===null).length;
  const errors=[30*scale(count/6),30*scale((count+missing)/6)];
  const length=add(bounds(turns===null?null:Math.min(turns/50,1),10),
                   bounds(topics===null?null:Math.min((topics-1)/5,1),10));
  const breakdown=[context,errors,length];
  const round=v=>Math.round(v+1e-9);
  const [low,high]=breakdown.reduce(add).map(round);
  const coverage=100-50*(token===null)-10*(turns===null)-10*(topics===null)-5*missing;
  const visible=add(errors,length).map(v=>round(v*10)/10);
  const known=coverage?round(breakdown.reduce((n,row)=>n+row[0],0)*10)/10:null;
  const uncertain=coverage>0&&coverage<100;
  const excluded=[token===null?'占用率':null,missing?missing+' 类表现':null,turns===null?'轮数':null,topics===null?'话题数':null].filter(Boolean);
  // Sensitivity test only. Hold every other unknown at its confirmed contribution.
  let triggerAt=null;
  if(token===null&&coverage&&turns!==null&&topics!==null&&!(flags[3]&&count>=2)){
    const reaches=t=>{
      const x=(t-70)/30;
      return round(50*scale(t<=70?t/140:.5+.25*(x+x*x))+errors[0]+length[0])>=65;
    };
    if(reaches(100)){
      let a=0,b=1000;
      while(a<b){const m=(a+b)>>1;if(reaches(m/10))b=m;else a=m+1}
      triggerAt=a/10;
    }
  }
  const insight=token===null&&coverage&&turns!==null&&topics!==null&&!(flags[3]&&count>=2)
    ?triggerAt===null?'仅按已确认的其他因素，单靠占用率无法达到 65 分。':
       '其他因素按已确认值计算，占用率达到 '+triggerAt+'% 时可达换窗线。':'';
  const focus={points:coverage===100?low:known,kind:!coverage?'none':uncertain?'contribution':'total',coverage,excluded,triggerAt,insight};
  const level=n=>[25,45,65,85].filter(v=>n>=v).length;
  const names=['状态良好','轻度疲劳','需要注意','高风险','极限状态'];
  const first=level(low), last=level(high);
  const label=coverage===0?'等待检测':first===last?names[first]:names[first]+' ～ '+names[last];
  const fixes=['把遗漏的要求列成验收清单。','用上次出错的例子重新验证。','并列冲突结论，核对原始证据。','将纠正内容写进验收条件后重做。','暂停支线，只推进当前目标。','逐条补齐漏项并标出证据。'];
  // Action is an evidence-based recommendation, separate from the weighted score.
  const persistent=flags[3]===true && count>=2;
  const complete=missing===0&&topics!==null&&turns!==null;
  const actions=[
    ['wait','等待检测','在原对话中说“测一下”，将返回的检测结果导入此处。'],
    ['switch','建议换窗',low>=85?'优先复制交接备忘录，切换到新对话。':low>=65?'已确认的风险达到高风险线。建议拆分任务，带上备忘录换窗。':'纠正后仍有错误，另有异常未解决。先交接，再到新对话验证。'],
    ['prepare','准备交接',count?'先纠正已确认的问题并整理交接。复测仍失败时再换窗。':'整理关键结论和待办，先完成当前子任务。'],
    ['repair','先纠错','暂不换窗，修正后用原要求复核一次。'],
    ['review','复核要求','复述目标和硬性要求，核对后继续。'],
    ['partial','证据不足','暂不能判断是否需要换窗。只依据可核实的对话作判断。'],
    ['continue','继续当前对话','未发现仍需处理的异常。继续当前任务，交付前核对关键要求。']
  ];
  const index=coverage===0?0:low>=65||persistent?1:low>=45||count>=2||flags[1]||flags[3]?2:
    count?3:low>=25?4:!complete||turns===0?5:6;
  const [action,decision,reason]=actions[index];
  const advice=[reason];
  if(token>70 && low<65) advice.push('占用超过 70%，精简重复材料。');
  if(topics>=4 && index!==1) advice.push('将无关话题拆开。');
  flags.forEach((f,i)=>{if(f)advice.push(fixes[i])});
  if(missing&&coverage) advice.push('还有 '+missing+' 类异常未核实。');
  const limit=coverage===0?'':high<65?'即使未知项取满分，总分也低于 65 分。':
    low>=65?'最低可能分数已达到 65 分。':'当前区间跨过 65 分，无法仅凭总分判断是否换窗。';
  return {low,high,first,last,focus,coverage,confidence:coverage===0?'未知':coverage<60?'低':coverage<100?'中':'高',
    label,breakdown,visible,count,missing,repaired:resolved.length,action,decision,advice,limit};
}

// Pure local o200k_base / cl100k_base reference counter. Input is ordinary text, never instructions.
function makeCounter(encoded,encoding='o200k_base') {
  if(!['cl100k_base','o200k_base'].includes(encoding))throw Error('不支持的分词规则');
  const cl=encoding==='cl100k_base';
  let ranks;
  function load(){
    const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const lut=new Int16Array(128).fill(-1);
    for(let i=0;i<64;i++)lut[abc.charCodeAt(i)]=i;
    const data=encoded.replace(/\s/g,'');
    if(data.length!==(cl?992116:2130224))throw Error('词表不完整');
    const tokens=new Map();
    let bits=0,n=0,left=0,word='',check=2166136261;
    for(let i=0;i<data.length-(cl?1:0);i++){
      const code=data.charCodeAt(i),v=lut[code];
      if(v===undefined||v<0)throw Error('词表编码无效');
      bits=(bits<<6)|v;n+=6;
      if(n<8)continue;
      const b=(bits>>>(n-=8))&255;
      check=Math.imul(check^b,16777619);
      if(left===0){left=b;word=''}
      else {word+=String.fromCharCode(b);if(--left===0)tokens.set(word,tokens.size)}
    }
    if((check>>>0)!==(cl?1478327562:3798066423)||tokens.size!==(cl?100256:199998)||left!==0)throw Error('词表校验失败');
    ranks=tokens;
  }
  const split=cl?/'(?:[sS\u017FdDmMtT]|[lL][lL]|[vV][eE]|[rR][eE])|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}{1,3}| ?[^\p{White_Space}\p{L}\p{N}]+[\r\n]*|\p{White_Space}+$|\p{White_Space}*[\r\n]|\p{White_Space}+(?!\P{White_Space})|\p{White_Space}/gu:/[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?:'[sS\u017FtTdD]|'[rR][eE]|'[vV][eE]|'[mM]|'[lL][lL])?|[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?:'[sS\u017FtTdD]|'[rR][eE]|'[vV][eE]|'[mM]|'[lL][lL])?|\p{N}{1,3}| ?[^\p{White_Space}\p{L}\p{N}]+[\r\n/]*|\p{White_Space}*[\r\n]+|\p{White_Space}+(?!\P{White_Space})|\p{White_Space}+/gu;
  // Keep the lowest rank at the heap root. Equal ranks merge from the left.
  function piece(bytes,out){
    const rank=ranks.get(bytes);
    if(rank!==undefined){if(out)out.push(rank);return 1}
    const size=bytes.length, next=new Int32Array(size+1),prev=new Int32Array(size+1);
    const heap=[];
    let count=size;
    function offer(i){
      if(i<0||i>=size)return;
      const j=next[i];if(j>=size)return;
      const end=next[j];
      if(end-i>128)return;
      const r=ranks.get(bytes.slice(i,end));if(r===undefined)return;
      const key=r*(size+1)+i;
      let k=heap.length;
      while(k>0){const q=(k-1)>>1;if(heap[q]<=key)break;heap[k]=heap[q];k=q}
      heap[k]=key;
    }
    for(let i=0;i<size;i++){next[i]=i+1;prev[i]=i-1}
    for(let i=0;i<size-1;i++)offer(i);
    while(heap.length){
      const best=heap[0],last=heap.pop();
      if(heap.length){
        let k=0;
        while(k*2+1<heap.length){
          let q=k*2+1;if(q+1<heap.length&&heap[q+1]<heap[q])q++;
          if(heap[q]>=last)break;
          heap[k]=heap[q];k=q;
        }
        heap[k]=last;
      }
      const i=best%(size+1),j=next[i];
      if(j===-1||j>=size)continue;
      const end=next[j];
      if(end-i>128||ranks.get(bytes.slice(i,end))!==Math.floor(best/(size+1)))continue;
      next[i]=end;next[j]=-1;prev[end]=i;count--;
      offer(prev[i]);offer(i);
    }
    if(out)for(let i=0;i<size;i=next[i])out.push(ranks.get(bytes.slice(i,next[i])));
    return count;
  }
  function count(text,ids){
    if(typeof text!=='string')throw Error('请输入文本');
    if(!ranks)load();
    let total=0;
    const safe=text.replace(/\p{Cs}/gu,'\uFFFD');
    for(const m of safe.matchAll(split)){
      const s=m[0];
      const bytes=/^[\x00-\x7f]+$/.test(s)?s:encodeURIComponent(s).replace(/%([0-9a-f]{2})/gi,(_,v)=>String.fromCharCode(parseInt(v,16)));
      total+=piece(bytes,ids);
    }
    return total;
  }
  function messages(texts){return texts.reduce((total,text)=>total+count(text),0)}
  return {count,messages};
}

function makePair(o,c) {
  const a=makeCounter(o),b=makeCounter(c,'cl100k_base');
  return messages=>{
    if(!Array.isArray(messages)||!messages.length||!messages.every(x=>typeof x==='string'))throw Error('需要按消息分开的正文');
    const left=a.messages(messages),right=b.messages(messages);
    return {o:left,cl:right};
  };
}

const localVocabulary=['O200K_BYTES','CL100K_BYTES'];
const $=id=>document.getElementById(id), fields=['token','turns','topics'], modes=['宽松','普通','严格'];
const symptoms=['忘记明确要求','重复相同错误','前后自相矛盾','纠正后仍未改进','偏离当前任务','敷衍或遗漏要求'];
const headings=['当前任务及最终目标','已完成的工作','尚未完成的事项','个人偏好和硬性要求','重要数据、链接和文件','踩过的坑及解决方案','下一步操作'];
const labels=['状态良好','轻度疲劳','需要注意','高风险','极限状态'], colors=['g','y','o','r','b'], stops=[0,25,45,65,85,100];
const samples=[[12,4,1,0],[56,15,2,1],[76,28,3,3],[88,40,5,4],[98,65,8,6],[null,10,1,0],[null,5,1,0],[null,6,1,0]];
// A length-based heuristic, never a claim about actual window usage.
function roughCount(messages){
  if(!Array.isArray(messages)||!messages.length||!messages.every(t=>typeof t==='string')||
     !messages.some(t=>t.trim()))return null;
  let min=0,max=0;
  for(const text of messages){
    if(!text)continue;
    let lo=0,hi=0;
    for(const [s] of text.matchAll(/[0-9]+|[A-Za-z]+|[ \t]+|[\r\n]+|./gu)){
      const n=s.length;
      if(/^[0-9]/.test(s)){lo+=Math.ceil(n/3);hi+=Math.ceil(n/3)}
      else if(/^[A-Za-z]/.test(s)){lo+=Math.max(.6,n*.15);hi+=Math.min(n,1+n*.55)}
      else if(/^[ \t]/.test(s)){lo+=Math.floor(n/128);hi+=Math.ceil(n/6)}
      else if(/^[\r\n]/.test(s)){lo+=Math.floor(n/32);hi+=n}
      else if(/[\u3040-\u30ff]/.test(s)){lo+=.24;hi+=1.85}
      else if(/[\u3400-\u9fff]/.test(s)){lo+=.45;hi+=1.85}
      else if(/^[\x00-\x7f]$/.test(s)){lo+=.20;hi+=1}
      else if(s.length===2){lo+=.8;hi+=4}
      else{lo+=.35;hi+=2.5}
    }
    min+=Math.max(1,Math.floor(lo));max+=Math.max(1,Math.ceil(hi));
  }
  return {min,max:Math.max(min,max),scope:'rough'};
}
function estimateResult(messages,reason){
  const tokens=roughCount(messages);
  if(!tokens)return {path:'needs_text',counted:false,estimated:false,reason:'没有可统计的公开正文'};
  return {path:'estimated',counted:false,estimated:true,messages:messages.length,reason,method:'按文字类型和长度粗估',
          tokenRange:[tokens.min,tokens.max],data:{tokens}};
}

let tokens=null,tokenizer,reportScope='';
// A single snapshot, not a running ledger. Dates are Singapore civil days.
function pulseDay(stamp){
  if(typeof stamp==='number'&&Number.isFinite(stamp)&&stamp>=0){
    const t=stamp<1e11?stamp*1000:stamp;
    if(t<0||t>253402271999999)return null;
    return new Date(Math.floor(t)+28800000).toISOString().slice(0,10);
  }
  if(typeof stamp!=='string')return null;
  const m=/^((?:19|20)\d{2}-\d\d-\d\d)(?:T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,9})?)?(?:Z|[+-](?:0\d|1[0-3]):[0-5]\d|[+-]14:00))?$/.exec(stamp);
  if(!m)return null;
  const date=Date.parse(m[1]+'T00:00:00Z');
  if(!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==m[1])return null;
  if(m[1]===stamp)return stamp;
  const t=Date.parse(stamp);
  return Number.isFinite(t)?new Date(t+28800000).toISOString().slice(0,10):null;
}
function weekStart(day){
  return new Date(Date.parse(day+'T00:00:00Z')-6*86400000).toISOString().slice(0,10);
}
function newPeriod(){
  return {o:0,cl:0,n:0};
}
function addPeriod(acc,p,n){
  if(!Number.isSafeInteger(n)||n<1||![p.o,p.cl].every(v=>Number.isSafeInteger(v)&&v>=1))throw Error('invalid count');
  acc.o+=p.o;acc.cl+=p.cl;acc.n+=n;
}
function periodRange(t){
  return t.n?[Math.min(t.o,t.cl),Math.max(t.o,t.cl),t.n]:null;
}
function isUsage(x){
  if(!x||typeof x!=='object'||Array.isArray(x)||typeof x.date!=='string'||pulseDay(x.date)!==x.date||x.date.length!==10)return false;
  const keys=['date','today','recent','method','source','missing','weekOnly','duplicates','conflicts','main','possibleToday'];
  if(Object.keys(x).some(k=>!keys.includes(k))||!['chat','file'].includes(x.source)||!['dual','rough','o200k_base','cl100k_base'].includes(x.method))return false;
  if(!keys.slice(5,9).every(k=>Number.isSafeInteger(x[k]??0)&&(x[k]??0)>=0&&x[k]!==null))return false;
  for(const row of [x.today,x.recent]){
    if(row!==null&&(!Array.isArray(row)||row.length!==3||!Array.from(row).every(v=>Number.isSafeInteger(v)&&v>0)||row[0]>row[1]||row[0]<row[2]))return false;
  }
  if(x.today&&(!x.recent||x.today.some((v,i)=>v>x.recent[i])))return false;
  if(x.today&&x.recent[2]===x.today[2]&&x.recent.some((v,i)=>v!==x.today[i]))return false;
  const single=x.method==='o200k_base'||x.method==='cl100k_base';
  if(single&&x.main===undefined)return false;
  if(x.main!==undefined){
    if(x.method==='rough'||!Array.isArray(x.main)||x.main.length!==2)return false;
    const rows=[x.today,x.recent];
    for(let i=0;i<2;i++){
      const row=rows[i],main=x.main[i];
      if(!row){if(main!==null)return false;continue}
      if(main!==row[0]&&main!==row[1])return false;
      if(single&&row[0]!==row[1])return false;
    }
    if(x.today){
      const diff=x.recent[2]-x.today[2];
      const other=i=>rows[i][0]===x.main[i]?rows[i][1]:rows[i][0];
      if(x.main[1]-x.main[0]<diff||other(1)-other(0)<diff)return false;
      if(!diff&&x.main[0]!==x.main[1])return false;
    }
  }
  if(x.possibleToday!==undefined&&(!x.main||!x.today||!x.weekOnly||x.source!=='chat'||
     !Number.isSafeInteger(x.possibleToday)||x.possibleToday<1||
     x.possibleToday>x.main[1]-x.main[0]))return false;
  return (x.weekOnly||0)+(x.today?.[2]||0)<=(x.recent?.[2]||0);
}
function usageSnapshot(input,pair){
  const {messages,dates,asOf,roles}=input;
  if(!asOf||typeof asOf!=='string'||asOf.length!==10||pulseDay(asOf)!==asOf)throw Error('日期缺失或无效');
  if(input.scope==='text'||!Array.isArray(roles)||roles.length!==messages.length||!roles.every(r=>['user','assistant','progress'].includes(r)))throw Error('缺少公开消息角色');
  if(dates!==undefined&&(!Array.isArray(dates)||dates.length!==messages.length))throw Error('日期与消息条数不一致');
  const start=weekStart(asOf),days=messages.map((_,i)=>pulseDay(dates?.[i]));
  if(input.current===true&&roles.at(-1)==='user'&&dates?.at(-1)==null)days[days.length-1]=asOf;
  const anchored=days.filter(Boolean);
  const ordered=input.chronological===true&&anchored.every((v,i)=>i===0||v>=anchored[i-1]);
  const today=[],earlier=[],ambiguous=[];
  let missing=0,weekOnly=0,left=null;
  let next=null;const right=Array(days.length);
  for(let i=days.length-1;i>=0;i--){
    if(days[i])next=days[i];
    else if(dates?.[i]!=null)next=null;
    right[i]=next;
  }
  for(let i=0;i<days.length;i++){
    let day=days[i];
    if(day)left=day;
    else if(dates?.[i]!=null){left=null;missing++;continue}
    else if(ordered&&left&&right[i]&&left===right[i])day=left;
    else if(ordered&&left>=start&&right[i]&&right[i]<=asOf){
      if(right[i]===asOf)ambiguous.push(messages[i]);
      earlier.push(messages[i]);weekOnly++;continue;
    }
    if(!day||day>asOf){missing++;continue}
    if(day===asOf)today.push(messages[i]);
    else if(day>=start)earlier.push(messages[i]);
  }
  const a=newPeriod(),b=newPeriod();
  function count(texts){
    if(pair)return pair(texts);
    const v=roughCount(texts);
    return {o:v.min,cl:v.max};
  }
  if(today.length){
    const n=count(today);addPeriod(a,n,today.length);addPeriod(b,n,today.length);
  }
  if(earlier.length)addPeriod(b,count(earlier),earlier.length);
  const out={date:asOf,today:periodRange(a),recent:periodRange(b),method:pair?'dual':'rough',source:'chat'};
  if(pair){
    out.method=pair.encoding||'dual';
    out.main=[a.n?a.o:null,b.n?b.o:null];
    if(ambiguous.length&&a.n)out.possibleToday=count(ambiguous).o;
  }
  if(missing)out.missing=missing;
  if(weekOnly)out.weekOnly=weekOnly;
  if(!isUsage(out))throw Error('用量校验失败');
  return out;
}
function attachUsage(result,input,pair){
  if(!result?.data||input.scope==='text')return result;
  if(!input.asOf&&!input.dates){
    result.usageNotice='无可信统计日期，未按日归类';
    return result;
  }
  try{
    let usage;
    try{usage=usageSnapshot(input,pair)}
    catch(e){
      if(!pair)throw e;
      usage=usageSnapshot(input,null);
      result.usageNotice='分时计数失败，按字符类型粗估';
    }
    result.data.usage=usage;
    if(!usage.recent)result.usageNotice='没有可归入近七天的记录，不代表零用量';
  }catch{
    result.usageNotice='请核对统计日期、消息日期与角色，保留正文总计';
  }
  return result;
}

// Accept ordinary text on the selected branch only. Do not retain IDs, dates, or text after the computation.
function fileRows(obj){
  const rows=[],seen=new Map(),bad=new Set(),reject=()=>{throw Error('记录格式不完整，请选择含日期的消息 JSON。')};
  let duplicates=0;
  function append(m,fallback){
    if(!m||typeof m!=='object')return;
    const role=m.author?.role??m.role,meta=m.metadata??{};
    if(!['user','assistant','progress'].includes(role)||m.hidden||meta.is_visually_hidden_from_conversation||
       meta.is_user_system_message||meta.is_hidden||m.is_hidden||meta.is_redacted||
       (m.recipient&&m.recipient!=='all')||(m.channel&&!['final','commentary'].includes(m.channel))||
       (m.status&&m.status!=='finished_successfully'&&m.status!=='completed'))return;
    const c=m.content;
    if(c&&typeof c==='object'&&!['text','multimodal_text'].includes(c.content_type))return;
    const text=typeof c==='string'?c:Array.isArray(c?.parts)?c.parts.filter(q=>typeof q==='string').join('\n'):m.text;
    if(typeof text!=='string'||!text.trim())return;
    const id=m.id??fallback,day=pulseDay(m.create_time??m.timestamp??m.date);
    if(typeof id==='string'&&id.length>0){
      if(bad.has(id))return;
      if(seen.has(id)){
        const prev=seen.get(id);
        if(prev.day===day&&prev.role===role&&prev.text===text)duplicates++;
        else {bad.add(id);prev.skip=true}
        return;
      }
    }
    const r={text,day,role};
    if(typeof id==='string'&&id.length>0)seen.set(id,r);
    rows.push(r);
  }
  function conversation(chat){
    if(!chat||typeof chat!=='object')reject();
    if(Array.isArray(chat.messages)){for(const m of chat.messages)append(m);return}
    if(!chat.mapping){if(!chat.role&&!chat.author)reject();append(chat);return}
    const nodes=chat.mapping,walked=new Set();
    let key=chat.current_node;
    if(typeof key!=='string'||!key)reject();
    while(key!=null){
      if(typeof key!=='string'||!Object.hasOwn(nodes,key)||walked.has(key))reject();
      walked.add(key);
      const node=nodes[key];if(!node||typeof node!=='object')reject();
      append(node.message,key);
      key=node.parent;
    }
  }
  const list=Array.isArray(obj)?obj:Array.isArray(obj?.conversations)?obj.conversations:[obj];
  for(const chat of list)conversation(chat);
  return {rows:rows.filter(r=>!r.skip),duplicates,conflicts:bad.size};
}
async function fileUsage(obj,asOf,getPair,pause){
  if(typeof asOf!=='string'||pulseDay(asOf)!==asOf||asOf.length!==10)throw Error('设备日期无效');
  const {rows,duplicates,conflicts}=fileRows(obj);
  if(!rows.length)throw Error('没有可用的公开文字消息，请核对文件格式和重复 ID。');
  const start=weekStart(asOf),eligible=[];
  let missing=0;
  for(const item of rows){
    if(!item.day||item.day>asOf)missing++;
    else if(item.day>=start)eligible.push(item);
  }
  async function sum(pair){
    const today=newPeriod(),recent=newPeriod();
    let work=0;
    for(const row of eligible){
      if((work+=row.text.length+80)>24000){work=0;await pause()}
      const {o,cl,min,max}=pair?pair([row.text]):roughCount([row.text]);
      const p={o:o??min,cl:cl??max};
      addPeriod(recent,p,1);
      if(row.day===asOf)addPeriod(today,p,1);
    }
    const data={date:asOf,source:'file',method:pair?'dual':'rough',today:periodRange(today),recent:periodRange(recent)};
    if(pair){
      data.method=pair.encoding||'dual';
      data.main=[today.n?today.o:null,recent.n?recent.o:null];
    }
    if(missing)data.missing=missing;
    if(duplicates)data.duplicates=duplicates;
    if(conflicts)data.conflicts=conflicts;
    if(!isUsage(data))throw Error('用量范围无效');
    return data;
  }
  try{return await sum(getPair())}
  catch(e){if(e?.message==='cancelled')throw e;return await sum(null)}
}

let latestUsage=null,usageJob=0,periodDemo=false;
function todaySG(){return pulseDay(Date.now())}
function usageError(msg){
  $('usageError').textContent=msg||'';
  $('usageError').hidden=!msg;
}
function stopUsageJob(){
  usageJob++;
  $('historyFile').value='';
  $('openHistory').textContent='读取本地记录';
  usageError('');
}
function replaceUsage(x){
  stopUsageJob();periodDemo=false;
  latestUsage=x||null;paintUsage();
  $('export').disabled=!result||(!result.coverage&&!tokens&&!latestUsage)||!!backup;
}
function verifyUsage(x){
  if(!isUsage(x)||x.date>todaySG())throw Error('用量日期或统计格式无效，请核对设备日期。');
  if(latestUsage&&x.date<latestUsage.date)throw Error('已保留更新的统计。查看更早记录前，请清除本项。');
}
function paintUsage(){
  const demo=periodDemo&&!backup;
  const x=backup?null:demo?{date:todaySG(),today:[1320,1710,12],recent:[7230,9510,53],method:'dual',source:'chat',main:[1320,7230]}:latestUsage;
  const day=x?.date||todaySG();
  const now=day===todaySG(),short=v=>v.slice(5).replace('-','/');
  $('periodCard').hidden=!!backup;
  $('periodTry').hidden=!!latestUsage||!!backup;
  $('periodTry').textContent=demo?'退出示例':'看示例';
  $('removeUsage').hidden=!latestUsage||!!backup;
  $('periodNow').textContent=now?'今日':short(day);
  function amount(id,row){
    const fmt=n=>n.toLocaleString('en-US');
    $(id).textContent=!row?'—':row[0]===row[1]?fmt(row[0]):fmt(row[0])+'–'+fmt(row[1]);
  }
  const primary=x?.main;
  amount('dayAmount',primary&&x.today?[primary[0],primary[0]+(x.possibleToday||0)]:x?.today);
  amount('weekAmount',primary&&x.recent?[primary[1],primary[1]]:x?.recent);
  const count=v=>v?v[2].toLocaleString('en-US')+' 条':'未核实';
  $('dayNote').textContent=x?short(day)+' · '+count(x.today):'新加坡时间';
  $('weekNote').textContent=x?short(weekStart(day))+'–'+short(day)+' · '+count(x.recent):'含今天';
  const notes=[];
  if(!x)notes.push('导入检测结果或读取本地对话 JSON。仅保留本页最新一份。');
  else {
    notes.push(demo?'模拟示例，不代表真实用量':x.source==='file'?'本地记录 · 当前分支':'本对话可核实部分');
    if(!now)notes.push('截至 '+day);
    notes.push('新加坡时间');
    if(x.method==='rough')notes.push('分词未完成，已按字符粗估');
    else if(primary)notes.push(x.method==='dual'?'o200k_base':x.method+' 单词表');
    else notes.push('旧版双编码对照');
    if(x.possibleToday)notes.push('跨日记录最多计入今天 '+x.possibleToday+' Token');
    if(x.missing)notes.push(x.missing+' 条日期缺失或无效，已略过');
    if(x.weekOnly)notes.push(x.weekOnly+' 条只可确认在近 7 天内');
    if(x.duplicates)notes.push('已去重 '+x.duplicates+' 条');
    if(x.conflicts)notes.push('略过 '+x.conflicts+' 个冲突标识');
    notes.push('近 7 天含当日，非账户账单');
  }
  $('periodNote').textContent=notes.join(' · ');
}
function singleCounter(make,load){
  for(const [encoding,name,expected] of [['o200k_base','o',5],['cl100k_base','cl',12]]){
    try{
      const single=make(load(name),encoding);
      if(single.messages(['材料科学基础','测一下'])!==expected)continue;
      const measure=texts=>{
        const count=single.messages(texts);
        if(!Number.isSafeInteger(count)||count<=0)throw Error('invalid count');
        return {o:count,cl:count};
      };
      measure.encoding=encoding;
      return measure;
    }catch{}
  }
  throw Error('无可用词表');
}
function browserCounter(){
  if(!tokenizer){
    try{
      const fn=makePair(...localVocabulary),sanity=fn(['材料科学基础','测一下']);
      if(sanity.o!==5||sanity.cl!==12)throw Error('counter self-test');
      tokenizer=fn;
    }catch{tokenizer=singleCounter(makeCounter,key=>localVocabulary[key==='o'?0:1])}
  }
  return tokenizer;
}
$('periodTry').onclick=()=>{stopUsageJob();periodDemo=!periodDemo;paintUsage()};
$('removeUsage').onclick=()=>replaceUsage(null);
$('openHistory').onclick=()=>{if(!backup)$('historyFile').click()};
$('historyFile').onchange=async()=>{
  const file=$('historyFile').files?.[0];
  if(!file||backup)return;
  stopUsageJob();periodDemo=false;paintUsage();
  const id=usageJob,asOf=todaySG(),guard=()=>{if(id!==usageJob)throw Error('cancelled')};
  const pause=async()=>{await new Promise(resolve=>setTimeout(resolve,0));guard()};
  $('openHistory').textContent='正在本地统计…';
  try{
    const raw=await file.text();guard();
    const parsed=JSON.parse(raw.replace(/^\uFEFF/,''));
    const next=await fileUsage(parsed,asOf,browserCounter,pause);
    guard();verifyUsage(next);replaceUsage(next);
    toast(next.method==='dual'?'已更新本页用量，未保存文件内容':'分词失败，已改用粗估');
  }catch(e){
    if(id!==usageJob)return;
    $('openHistory').textContent='读取本地记录';
    const msg=e?.message||'';
    usageError(/^(记录格式|没有可用|设备日期|已保留|用量日期)/.test(msg)?msg:'无法读取这个文件，请选择未压缩的对话 JSON。');
  }
};
window.addEventListener('focus',paintUsage);
function nextDayRefresh(){
  const delay=86400000-(Date.now()+28800000)%86400000+200;
  setTimeout(()=>{paintUsage();nextDayRefresh()},delay);
}
nextDayRefresh();

function validateTokens(t) {
 if(!t||typeof t!=='object'||Array.isArray(t))throw Error('正文估算格式无效');
 const approx=t.scope==='rough',single=Object.hasOwn(t,'encoding'),names=approx?['min','max']:single?['count']:['o','cl'];
 if(single&&(approx||!['o200k_base','cl100k_base'].includes(t.encoding)||!(t.count>0)))throw Error('单词表计数无效');
 if(!['visible','partial','text','rough'].includes(t.scope)||
   Object.keys(t).some(k=>![...names,'scope','encoding'].includes(k))||
   !names.every(k=>Number.isSafeInteger(t[k])&&t[k]>=0)||(approx&&t.min>t.max))
  throw Error('请检查正文计数及统计范围。');
}
function tokRange(t){return t.scope==='rough'?[t.min,t.max]:[t.count??t.o,t.count??t.o]}
function encoder(t){return t?.scope==='rough'?'字符粗估':t?.encoding||'o200k_base'}
let showAlternate=false;
$('compareEnc').onclick=()=>{showAlternate=!showAlternate;tokenView()};
function formatTok(t){
 const [lo,hi]=tokRange(t),n=v=>v.toLocaleString('en-US');
 return (lo===hi?n(lo):n(lo)+'–'+n(hi))+' Token';
}
function tokenView(){
 const has=!!tokens;
 $('forget').hidden=!has;$('scenario').hidden=!has;
 $('tokenTitle').textContent=has?({visible:'可见对话正文',partial:'可见片段 · 仅统计所选消息',text:'本地粘贴文本',rough:'正文粗估 · 未完整分词'})[tokens.scope]:'正文 Token 估算';
 $('tokenCount').className=has?'measured':'';
 $('tokenCount').textContent=has?formatTok(tokens):'等待检测结果';
 const dual=has&&!tokens.encoding&&tokens.scope!=='rough';
 $('tokenNote').textContent=!has?'可导入检测结果，或在本页统计文本。':tokens.scope==='rough'?'两套分词均不可用，按字符类型和长度粗估。':encoder(tokens)+(dual?' · 逐条计数':' · 仅该词表可用');
 $('compareEnc').hidden=!dual;
 $('compareEnc').textContent=showAlternate?'收起对照':'查看编码对照';
 $('altCount').hidden=!dual||!showAlternate;
 $('altCount').textContent=dual&&showAlternate?'cl100k_base  '+tokens.cl.toLocaleString('en-US')+' Token · 另一种编码，差值不表示误差':'';
 const cap=Number($('capacity').value);
 let note='仅统计正文。工具数据未计入，平台额外开销不可测。';
 if(has&&cap){
  const [lo,hi]=tokRange(tokens),fmt=x=>x===0?'0%':x*100/cap<0.1?'低于 0.1%':(x*100/cap).toFixed(1)+'%';
  note='假设下的正文占比约为 '+fmt(lo)+(fmt(lo)===fmt(hi)?'':' 至 '+fmt(hi))+'。仅供比较，不参与评分。';
 }
 $('scenarioText').textContent=note;
}
$('capacity').onchange=()=>{tokenView();view=$('capacity').value?'token':'risk';setDial()};
$('estimate').onclick=()=>{$('countError').textContent='';$('countDialog').showModal();$('tokenInput').focus()};
$('abortCount').onclick=()=>$('countDialog').close();
$('countDialog').onclose=()=>$('tokenInput').value='';
$('countNow').onclick=()=>{
 const s=$('tokenInput').value;
 if(!s.length||s.length>500000){$('countError').textContent='请提供 1 到 500,000 个 UTF-16 代码单元，超长文本请分段统计。';return}
 try{
  const counter=browserCounter(),values=counter([s]);
  tokens=counter.encoding?{encoding:counter.encoding,count:values.o,scope:'text'}:{...values,scope:'text'};
 }catch{
  const fallback=roughCount([s]);
  if(!fallback){$('countError').textContent='分词失败，未找到可估算的文字。';return}
  tokens=fallback;toast('本地分词失败，已切换为按字符类型粗估');
 }
 view='token';$('tokenInput').value='';$('countDialog').close();render();
};
$('forget').onclick=()=>{tokens=null;view='risk';$('capacity').value='';render()};
let flags=Array(6).fill(null),resolved=[],stale=false,mode='普通',backup=null,result=null,timer;
function theme(dark){document.documentElement.dataset.theme=dark?'dark':'light';$('themeIcon').setAttribute('href',dark?'#sun':'#moon')}
theme(matchMedia('(prefers-color-scheme: dark)').matches);
$('theme').onclick=()=>{theme(document.documentElement.dataset.theme!=='dark');setDial()};
function pointerInfo(lo,hi) {
  if(lo==null&&hi==null)return null;
  if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo<0||hi<lo||hi>100)throw Error('invalid dial endpoints');
  function marker(v){
    return {value:v,degrees:Math.round((v*1.8-90)*1000)/1000,arrow:['←','↖','↑','↗','→'][Math.round(v/25)]}
  }
  const lower=marker(lo),upper=lo===hi?null:marker(hi);
  return {lower,upper,caption:upper?lower.arrow+' 下限 '+lo+'　'+upper.arrow+' 上限 '+hi:lower.arrow+' 风险 '+lo,
    gapToHigh:Math.max(0,65-hi),threshold:lo>=65?'reached':hi>=65?'straddles':'below'};
}
function riskDial(lo,hi,opt={}){
  const {dark=false,percent=false,card=false,previous=null,animate=false,example=false}=opt;
  const info=pointerInfo(lo,hi),two=!!info?.upper;
  const fg=dark?'#eff3ff':'#14233c',sub=dark?'#aebcd0':'#51617b',paper=dark?'#191e2c':'#ffffff';
  const base=dark?'#343f54':'#e6edf7',blue=dark?'#95aefe':'#3252d2',purple=dark?'#d4a2ff':'#8843c4';
  const palette=['#16b287','#efbd40','#f78a38','#ec4e60',dark?'#a8b6d0':'#36455e'];
  const coord=(n,r)=>[210-r*Math.cos(n*Math.PI/100),206-r*Math.sin(n*Math.PI/100)].map(v=>+v.toFixed(3));
  const pt=(n,r)=>coord(n,r).join(' ');
  const path=(a,b,r)=>'M'+pt(a,r)+' A'+r+' '+r+' 0 0 1 '+pt(b,r);
  const arc=(a,b,r,w,c,cap='butt')=>'<path d="'+path(a,b,r)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="'+cap+'"/>';
  const line=(v,a,b,c,w=1)=>'<path d="M'+pt(v,a)+' L'+pt(v,b)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
  const txt=(x,y,value,size,color=fg,weight=500,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-family="Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" text-anchor="'+anchor+'">'+value+'</text>';
  const fmt=v=>percent?(v>0&&v<.1?'＜0.1':String(+v.toFixed(1)))+'%':String(v);
  const value=opt.pending?'待评估':!info?'—':two?fmt(lo)+'–'+fmt(hi):fmt(lo);
  const evidence=opt.evidence===true&&!percent;
  const name=opt.pending?'对话脉搏':percent?'正文占比演示':evidence?'已核实贡献':'对话风险';
  const alt=!info?'暂无数据':two?'下限 '+fmt(lo)+'，上限 '+fmt(hi):fmt(lo);
  let s='<svg xmlns="http://www.w3.org/2000/svg" width="'+(card?840:420)+'" height="'+(card?704:236)+'" viewBox="0 0 420 '+(card?352:236)+'" role="img" aria-label="'+name+'，'+alt+'">';
  s+='<defs><linearGradient id="needleGradient" x1="0%" y1="100%" x2="0%" y2="0%"><stop offset="0" stop-color="'+blue+'"/><stop offset="1" stop-color="'+(dark?'#65dfff':'#0989e4')+'"/></linearGradient></defs>';
  if(card){
    s+='<rect width="420" height="352" rx="24" fill="'+paper+'"/>';
    s+=txt(22,32,name,17,fg,700,'start')+txt(398,32,example?'模拟示例':opt.pending?'等待完整问答':percent?'假设容量':evidence?'覆盖 '+Number(opt.coverage)+'%':'满分 100',13,sub,500,'end');
    s+='<g transform="translate(0 33)">';
  }
  const stops=percent?[0,25,50,75,100]:[0,25,45,65,85,100];
  s+=arc(0,100,157,17,base);
  if(percent||evidence){
    if(info&&lo>0)s+=arc(0,lo,157,17,blue);
    if(two)s+=arc(lo,hi,157,17,purple);
  } else {
    for(let j=0;j<5;j++)s+=arc(stops[j]+(j ? .28 : 0),stops[j+1]-(j===4?0:.28),157,17,palette[j]);
  }
  for(let v=0;v<=100;v++){
    const major=stops.includes(v);
    s+=line(v,major?127:v%5===0?133:138,143,major?fg:v%5===0?sub:base,major?2.2:v%5===0?1.6:1.25);
  }
  for(const v of stops){
    const [x,y]=coord(v,185),mark=v===65;
    s+=txt(x,y+5,v,mark?17:15,mark?(dark?'#ff9a96':'#c83244'):sub,mark?800:600);
  }
  if(two){
    s+='<path d="'+path(lo,hi,121)+' L210 206Z" fill="'+blue+'" fill-opacity=".065"/>';
    s+=arc(lo,hi,121,3,blue,'round');
  }
  if(info){
    function needle(n,isHigh,from){
      const a=n.degrees;
      let g='<g transform="rotate('+a+' 210 206)" data-point="'+(isHigh?'high':'low')+'">';
      if(animate&&Number.isFinite(from)&&from!==a)g+='<animateTransform attributeName="transform" type="rotate" from="'+from+' 210 206" to="'+a+' 210 206" dur=".38s" calcMode="spline" keyTimes="0;1" keySplines=".2 .65 .32 1" fill="freeze"/>';
      if(isHigh){
        g+='<path d="M210 200V66" stroke="'+purple+'" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="5 6"/>';
        g+='<circle cx="210" cy="'+(hi-lo<4?68:49)+'" r="7" fill="'+paper+'" stroke="'+purple+'" stroke-width="4"/>';
      }else{
        g+='<path d="M202.8 206 L210 53 L217.2 206Z" fill="url(#needleGradient)" stroke="'+paper+'" stroke-width="1.3" stroke-linejoin="round"/>';
        g+='<circle cx="210" cy="49" r="6" fill="'+blue+'" stroke="'+paper+'" stroke-width="2"/>';
      }
      return g+'</g>';
    }
    s+=needle(info.lower,false,previous?.lower?.degrees);
    if(two)s+=needle(info.upper,true,previous?.upper?.degrees??previous?.lower?.degrees);
  }
  s+='<circle cx="210" cy="206" r="14" fill="'+paper+'" stroke="'+base+'" stroke-width="2"/><circle cx="210" cy="206" r="10" fill="'+(info?blue:base)+'"/><circle cx="210" cy="206" r="3.6" fill="'+paper+'"/>';
  if(card){
    s+='</g>'+txt(210,293,value,32,fg,700);
    if(two){
      s+='<path d="M92 323h22" stroke="'+blue+'" stroke-width="4" stroke-linecap="round"/><circle cx="114" cy="323" r="4" fill="'+blue+'"/>';
      s+=txt(126,328,'下限 '+fmt(lo),14,fg,500,'start');
      s+='<path d="M230 323h22" stroke="'+purple+'" stroke-width="3" stroke-dasharray="4 3"/><circle cx="252" cy="323" r="4" fill="'+paper+'" stroke="'+purple+'" stroke-width="2"/>';
      s+=txt(264,328,'上限 '+fmt(hi),14,fg,500,'start');
    }else s+=txt(210,325,opt.pending?'当前没有可评分的完整问答':!info?'等待检测':percent?'仅用于对照':evidence?'仅计已核实项，尚缺完整总分':['状态良好','轻度疲劳','需要注意','高风险','极限状态'][[25,45,65,85].filter(v=>lo>=v).length],15,sub,550);
  }
  return s+'</svg>';
}

let tracking=null, lastMeter=null, view='risk',showBounds=false;
$('boundsToggle').onclick=()=>{showBounds=!showBounds;setDial();preview()};
const percentLabel=x=>x>0&&x<0.1?'低于 0.1%':Number(x.toFixed(1))+'%';
function isFirst(){
 const d=read();
 return d.turns===0&&d.token===null&&d.flags.every(v=>v===null);
}
function setDial(){
 const dark=document.documentElement.dataset.theme==='dark';
 const isToken=view==='token';
 const r=result, cap=Number($('capacity').value);
 const pending=!!r&&isFirst(), available=r&&r.coverage>0&&!pending;
 const percent=isToken&&tokens&&cap>0?tokRange(tokens).map(n=>100*n/cap):null;
 const incomplete=available&&r.focus.kind==='contribution',evidence=incomplete&&!isToken&&!showBounds;
 const ends=isToken?percent:evidence?[r.focus.points,r.focus.points]:available?[r.low,r.high]:null;
 $('boundsToggle').hidden=!incomplete||isToken;
 $('boundsToggle').textContent=showBounds?'返回已核实分数':'查看理论区间';
 $('boundsToggle').setAttribute('aria-pressed',String(showBounds));
 $('knownReading').hidden=!evidence;
 $('knownScore').textContent=evidence?r.focus.points+' 分':'';
 $('knownLabel').textContent=reportScope==='partial'?'片段已核实贡献':'已核实风险贡献';
 $('unverified').textContent=evidence?'尚未计入 · '+r.focus.excluded.join('、'):'';
 $('summaryLine').hidden=!available||isToken||evidence;
 if(available)$('state').textContent=incomplete?'理论范围，未确定总分':r.label;
 const pair=ends?ends.map(v=>Math.min(100,v)):[null,null];
 const pointer=pointerInfo(...pair);
 const sameView=lastMeter&&lastMeter.view===view;
 const previous=sameView?lastMeter.pointer:null;
 const animate=!!previous&&!!pointer&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const canvas=$('dialCanvas'), status=$('chartFallback');
 try{
   const svg=riskDial(...pair,{dark,percent:isToken,previous,animate,evidence,coverage:r?.coverage,pending:pending&&!isToken});
   if(!svg||!svg.endsWith('</svg>')||svg.includes('NaN'))throw Error('无效图形');
   canvas.innerHTML=svg;
   if(canvas.querySelector&&!canvas.querySelector('svg'))throw Error('未挂载');
   canvas.hidden=false;status.hidden=true;status.textContent='';
 }catch{
   canvas.hidden=true;status.hidden=false;
   status.textContent='仪表无法绘制，已切换为文字检测报告。分项数据与交接仍可使用。';
 }
 lastMeter={view,pointer};
 $('riskDialTab').setAttribute('aria-pressed',String(!isToken));
 $('tokenDialTab').setAttribute('aria-pressed',String(isToken));
 $('riskReading').hidden=isToken||evidence;
 $('tokenReading').hidden=!isToken;
 $('legend').hidden=isToken||evidence||pending;
 $('meterTitle').textContent=isToken?'正文占比':(reportScope==='partial')?'片段风险':'对话风险';
 const scoped=(reportScope==='partial');
 $('confidence').textContent=isToken?'假设容量 · 不参与评分':scoped?'片段权重 '+(r?.coverage??0)+'% · 全程未知':('置信度'+(r?.confidence??'未知')+' · 覆盖 '+(r?.coverage??0)+'%');
 $('limitNote').hidden=isToken||!available;
 if(available&&r.action==='switch'&&r.low<65)$('limitNote').textContent='已触发纠错提醒，建议先交接';
 else if(available&&(reportScope==='partial'))$('limitNote').textContent='仅显示片段风险，无法推断全程。';else if(available)$('limitNote').textContent=r.high<65?'上限距高风险线还有 '+(65-r.high)+' 分':r.low<65?'区间包含 65 分，需结合已确认的异常判断':'已达到高风险线（65 分）';
 else $('limitNote').textContent='';
 if(evidence){
    $('limitNote').textContent=r.action==='switch'?r.decision:r.focus.insight||'已核实部分未换算成总分。';
 }
 const dual=!!ends&&ends[0]!==ends[1];
 $('pointerKey').hidden=!ends||evidence;
 $('highKey').hidden=!dual;
 const title=ends?ends.map(x=>isToken?percentLabel(x):x+' 分'):['',''];
 $('lowCaption').textContent=dual?'下限 '+title[0]:'当前 '+title[0];
 $('highCaption').textContent=dual?'上限 '+title[1]:'';
 $('scenarioSelect').hidden=!isToken||!tokens;
 $('scenarioSelect').value=$('capacity').value;
 $('portion').textContent=!percent?'—':title[0]===title[1]?title[0]:title.join(' – ');
 $('portionNote').textContent=!tokens?'导入正文计数或点击“本地统计文本”。':!cap?'选择假设容量查看正文占比。':
  '按 '+cap.toLocaleString('en-US')+' Token 容量演示，未包含平台开销。'+(percent?.[1]>100?'指针最多显示 100%。':'');
 $('tryDial').hidden=!!backup||!!available||isToken||pending;
 if(pending&&!isToken){
   $('score').textContent='—';$('unit').textContent='暂无完整问答';
   $('state').textContent='待评估';$('confidence').textContent='等待完整问答';
   $('decision').textContent='待评估';
   $('reason').textContent='目前可以统计正文，尚不能根据回答质量判断风险。';
 }
}
$('riskDialTab').onclick=()=>{view='risk';setDial()};
$('tokenDialTab').onclick=()=>{view='token';setDial()};
$('scenarioSelect').onchange=()=>{$('capacity').value=$('scenarioSelect').value;tokenView();setDial()};
$('tryDial').onclick=()=>{$('source').value='5';$('source').onchange()};
function snapshot(){
 if(!result?.coverage||isFirst())return null;
 const d=read();
 return {mode:d.mode,scope:reportScope,source:tokens?.scope??'',encoding:tokens?encoder(tokens):'',points:result.focus.points,mask:[d.token,d.turns,d.topics,...d.flags].map(x=>x===null?'?':'x').join(''),lo:result.low,hi:result.high,token:d.token,count:result.count,turns:d.turns,topics:d.topics,totals:tokens?.scope==='visible'?[tokens.count??tokens.o,...(tokens.encoding?[]:[tokens.cl])]:null};
}
function compare(){
 const now=snapshot(),old=tracking,delta=x=>x>0?'+'+x:String(x),range=x=>x.lo===x.hi?String(x.lo):x.lo+'–'+x.hi;
 $('pinBox').hidden=!!backup;
 $('pin').disabled=!now;
 $('pin').textContent=old?'更新对照':'设为对照';
 $('unpin').hidden=!old;
 $('versus').hidden=!old||!!backup;
 if(backup||!old){$('versus').textContent='';return}
 const parts=[(old.lo===old.hi?'对照值 '+range(old):'已核实贡献 '+old.points)+' 分（'+old.mode+'）'];
 if(!now)parts.push('等待本次数据');
 else if(old.mode!==now.mode)parts.push('评分模式不同，切回'+old.mode+'模式后再比较');
 else if(old.scope!==now.scope||old.source!==now.source||old.encoding!==now.encoding||old.totals?.length!==now.totals?.length||['partial','rough','text'].includes(now.scope)||['partial','rough','text'].includes(now.source))parts.push('统计范围不一致或不完整，不计算分差');
 else if(old.mask!==now.mask)parts.push('已知项目发生变化，不计算分差');
 else if((old.turns!==null&&now.turns<old.turns)||(old.totals&&now.totals&&now.totals.some((n,i)=>n<old.totals[i])))parts.push('轮数或正文减少，请核实统计范围，不计算分差');
 else {
  const a=now.lo-old.lo,b=now.hi-old.hi;
  parts.push(now.lo===now.hi?'总分变化 '+delta(a):'已核实贡献变化 '+delta(Math.round((now.points-old.points)*10)/10));
  if(now.token!==null&&old.token!==now.token)parts.push('实测占用 '+old.token+'% → '+now.token+'%');
  if(old.totals&&now.totals){
   const diffs=now.totals.map((n,i)=>n-old.totals[i]);
   if(diffs[0]>0)parts.push('正文计数增加 '+diffs[0]+' Token · '+now.encoding);
  }
  parts.push('已确认异常 '+old.count+' → '+now.count+' 类');
  if(now.turns!==null)parts.push('轮数 '+old.turns+' → '+now.turns);
  if(now.topics!==null)parts.push('话题 '+old.topics+' → '+now.topics);
 }
 $('versus').textContent=parts.join(' · ');
}
$('pin').onclick=()=>{if(backup||!result?.coverage)return;tracking=snapshot();compare();toast('已设为本页对照，刷新后清除')};
$('unpin').onclick=()=>{tracking=null;compare()};
function clearComparison(){
 replaceUsage(null);
 tracking=null;lastMeter=null;view='risk';showBounds=false;showAlternate=false;$('versus').textContent='';
}

labels.forEach((v,i)=>{
 const el=document.createElement('span');
 el.innerHTML='<b><i class="dot" style="background:var(--'+colors[i]+')"></i>'+v+'</b>'+stops[i]+'–'+(stops[i+1]-(i===4?0:1));
 $('legend').append(el);
});
['上下文占用','异常表现','轮数与话题'].forEach((v,i)=>{
 const el=document.createElement('div');el.style.setProperty('--tone',['#5565eb','#ec8b50','#26b99a'][i]);
 el.innerHTML='<div class="row"><span>'+v+'</span><strong id="num'+i+'"></strong></div><div class="track"><em id="unc'+i+'"></em><i id="bar'+i+'"></i></div>';$('bars').append(el);
});
function choices(parent,items,click){items.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v;b.onclick=()=>{click(i);render()};parent.append(b)})}
function mark(parent,index){Array.from(parent.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))}
choices($('modes'),modes,i=>mode=modes[i]);
symptoms.forEach((v,i)=>{
 const row=document.createElement('div');row.className='row flag';row.innerHTML='<span>'+v+'</span><div role="group" aria-label="'+v+'" class="tabs" id="f'+i+'"></div>';$('flags').append(row);
 choices($('f'+i),['未知','无','有','已修复'],n=>{
  flags[i]=[null,false,true,false][n];resolved=resolved.filter(j=>j!==i+1);
  if(n===3)resolved.push(i+1);
 });
});
headings.forEach((v,i)=>{
 const el=document.createElement('label');el.textContent=(i+1)+'. '+v;
 const t=document.createElement('textarea');t.id='n'+i;t.rows=2;t.placeholder='待补充';t.autocomplete='off';t.spellcheck=false;t.oninput=preview;el.append(t);$('notes').append(el);
});
function notes(){return headings.map((_,i)=>$('n'+i).value)}
function read(){return {mode,flags:flags.slice(),resolved:resolved.slice(),...Object.fromEntries(fields.map(id=>{
 const s=$(id).value.trim();return [id,s===''?null:/^(?:\d+\.?\d*|\.\d+)$/.test(s)?Number(s):NaN]
}))}}
function populate(d){
 showBounds=d.restoreBounds??false;showAlternate=d.restoreAlt??false;
 view=d.restoreView??'risk';reportScope=d.savedScope??d.tokens?.scope??'';
 if(reportScope==='rough')reportScope='';
 tokens=d.tokens??null;$('capacity').value=d.savedCap??'';
 fields.forEach(k=>$(k).value=d[k]??'');flags=d.flags?.slice()??Array(6).fill(null);mode=d.mode??'普通';resolved=d.resolved?.slice()??[];stale=!!d.stale;
 if(d.memo) d.memo.forEach((v,i)=>$('n'+i).value=v);
 render();
}
function preview(){
 const n=notes(), confirmed=symptoms.filter((_,i)=>flags[i]===true);
 const title=(backup?'【模拟示例，请勿当作真实对话】\n':'')+'请按以下备忘录继续工作，先核对待确认信息。';
 const summary=isFirst()?'当前没有可核对的完整问答，风险待评估。':result&&result.coverage?(('partial'===reportScope?'仅限本次片段 · ':'')+'换窗建议 · '+$('decision').textContent+'\n自定义风险 · '+mode+'模式 · '+(result.focus.kind==='contribution'?'已核实贡献 '+result.focus.points+' 分，完整分数待核实':$('score').textContent+'/100 · '+result.label)+' · 覆盖 '+result.coverage+'%'+($('token').value.trim()===''?' · 实测占用率未知':'')):'对话自评 · 暂无有效评分';
 const filled=n.filter(v=>v.trim()).length;
 if(!filled)stale=false;
 $('acceptNotes').hidden=!stale;
 $('quickMemo').textContent=stale?'核对旧笔记':filled===7?'复制交接':'复制交接草稿';
 if(!$('resumeBand').hidden){
   const reason=read().token>=70?'占用率已达保护线':reportScope==='partial'?'仅能核对部分记录':'已进入长对话';
   $('resumeNote').textContent=reason+'。'+(stale?'请先核对旧笔记。':filled?'交接草稿已填 '+filled+'/7 项，关闭前请复制。':'交接草稿仅含检测结果。')+'本页不自动保存。';
 }
 $('memoStatus').textContent='已整理 '+filled+' / 7 项'+(stale?' · 保留了上一次的笔记，请确认与当前任务一致。':'');
 const repaired=symptoms.filter((_,i)=>resolved.includes(i+1));
 const next=result?.coverage&&!isFirst()?((reportScope==='partial')&&result.action==='continue'?'先核对目标、硬性要求和待办。':result.advice.slice(0,3).join(' ')):'';
 const tokenInfo=tokens?'\n'+$('tokenTitle').textContent+' · '+formatTok(tokens)+'（'+encoder(tokens)+'，仅正文）':'';
 const warning=stale?'【请核对以下旧笔记是否属于当前任务】\n':'';
 $('preview').value=[warning+title,summary+tokenInfo,...headings.map((v,i)=>(i+1)+'. '+v+'\n'+(n[i].trim()||'待补充')+(i===5&&confirmed.length?'\n已标记的异常：'+confirmed.join('、'):'')+(i===5&&repaired.length?'\n已验证修复：'+repaired.join('、'):'')+(i===6&&next?'\n检测建议：'+next:''))].join('\n\n');
}
function switchNotice(r,d){
  if(r.action!=='switch')return null;
  const persistent=d.flags?.[3]===true&&r.count>=2;
  const kind=r.low>=85?'critical':r.low>=65?'high':'correction';
  const marks=(d.flags||[]).map((f,i)=>f===true?i+1:'').filter(Boolean).join('.');
  const key=kind+'|'+(d.mode||'普通')+'|'+marks;
  const repeat=d.newConversation!==true&&d.intent==='auto'&&d.previousAlert===key&&!d.changed;
  const fragment=d.scope==='partial';
  const evidence=kind==='correction'?'纠正后仍未改进，且还有其他已确认的异常':
    (fragment?'片段':'')+(r.low===r.high?'风险分 ':'风险下限 ')+r.low+' 分，已达到 '+(kind==='critical'?85:65)+' 分线';
  return {title:'对话脉搏 · 建议换窗口',kind,key,evidence,
    action:kind==='critical'?'优先复制交接备忘录，再开启新对话。':'先保留当前进度，带上交接备忘录继续。',
    fullHandoff:!repeat,placement:'first',persistent};
}

function render(){
 tokenView();paintUsage();
 mark($('modes'),modes.indexOf(mode));flags.forEach((f,i)=>mark($('f'+i),resolved.includes(i+1)?3:[null,false,true].indexOf(f)));
 $('counter').textContent='· 已核对 '+flags.filter(f=>f!==null).length+'/6';
 $('sim').hidden=!backup;
 let d=read();result=null;
 try{result=evaluateRisk(d);$('invalid').hidden=true}
 catch{$('invalid').hidden=false;$('invalid').textContent='占用率为 0–100，轮数为非负整数，话题数为正整数。未知请留空。'}
 const r=result??evaluateRisk({}),empty=!r.coverage,range=r.low!==r.high;
 $('score').className='number'+(range&&!empty?' range':'');
 $('score').textContent=empty?'—':range?r.low+'–'+r.high:String(r.low);
 $('state').textContent=result?(r.first!==r.last&&!empty?'暂不能定级':r.label):'输入待修正';
 $('decisionCard').setAttribute('data-decision',r.action);
 const sample=reportScope==='partial';
 $('decision').textContent=result?(sample&&r.action==='continue'?'先核对片段与任务要求':r.decision):'请检查输入';
 $('reason').textContent=!result?'修正后自动重新计算。':empty?'可导入聊天中的检测结果，或先体验下方双指针示例。':sample&&r.action==='continue'?'仅评估可见片段。请先核对目标、硬性要求与待办，全程风险无法核实。':(sample?'仅限本次片段。':'')+r.advice[0];
 $('handover').textContent=r.action==='switch'?'查看交接 →':'准备交接 →';
 const warning=result?switchNotice(r,{...d,scope:sample?'partial':'visible'}):null;
 $('decisionCard').setAttribute('aria-live',warning&&!backup?'assertive':'polite');
 $('warningDetail').hidden=!warning;
 $('quickMemo').hidden=!warning||!!backup;

 $('warningDetail').textContent=warning?(backup?'模拟场景 · ':'')+warning.evidence+'。'+(r.low<65?'无需等到总分达到 65。':''):'';
 if(warning){
   $('reason').textContent=warning.action;
   if(backup)$('reason').textContent='模拟场景 · '+warning.action;
 }
 const keep=!!result&&!backup&&!warning&&(d.token>=70||d.turns>=20||sample);
 $('resumeBand').hidden=!keep;
 $('summaryLine').hidden=empty;
 $('visibleScore').textContent=(r.visible[0]===r.visible[1]?r.visible[0]:r.visible.join('–'))+' / 50';
 $('quality').textContent='未解决 '+r.count+' 类 · 已修复 '+r.repaired+' 类'+(r.missing?' · 未知 '+r.missing+' 类':'')+' · 不含 Token';
 $('unit').textContent=range&&!empty?'风险区间 / 100':'风险分 / 100';
 $('confidence').textContent='置信度'+r.confidence+' · 覆盖 '+r.coverage+'%';
 setDial();compare();
 if(sample){

   $('unit').textContent='片段风险 / 100';
   if(r.action==='continue')$('decisionCard').setAttribute('data-decision','review');
 }
 $('advice').textContent=!result?'修正输入后再评估。':empty?'未读取聊天窗口。仅在本地处理导入的数据。':[(d.token===null?'缺少平台实测占用率。':''),(r.focus.kind==='contribution'?'仅统计已核实项，不按比例外推。':''),sample?'历史不完整，全程风险无法核实。':r.focus.insight||r.limit,...r.advice.slice(1)].join('');
 if(result&&isFirst())$('advice').textContent=(tokens?'已统计可见正文。':'')+'完成至少一轮问答后可以检查回答质量。';
 $('basis').textContent=result&&!empty?mode+'模式 · '+(d.turns??'未知')+' 轮 · '+(d.topics??'未知')+' 个话题'+(range?' · 斜纹为未知部分':' · 总分四舍五入'):'';
 $('export').disabled=!result||(empty&&!tokens&&!latestUsage)||!!backup;
 $('export').textContent=backup?'示例不可导出':'复制检测数据';
 r.breakdown.forEach(([a,b],i)=>{
  const max=[50,30,20][i],fmt=v=>String(Math.round(v*10)/10);
  $('num'+i).textContent=(!result||a===0&&b===max?'未知':a===b?fmt(a):fmt(a)+'–'+fmt(b))+' / '+max;
  $('bar'+i).style.width=(100*a/max)+'%';$('unc'+i).style.width=(100*b/max)+'%';
 });preview()
}
fields.forEach(k=>$(k).oninput=render);
$('none').onclick=()=>{flags.fill(false);resolved=[];render()};
function tab(memo){$('memo').hidden=!memo;$('risk').hidden=memo;$('memoTab').setAttribute('aria-pressed',String(memo));$('riskTab').setAttribute('aria-pressed',String(!memo));if(memo)preview();window.scrollTo(0,0)}
$('resumeButton').onclick=$('memoTab').onclick=$('handover').onclick=()=>tab(true);$('riskTab').onclick=()=>tab(false);
function toast(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,2700)}
$('source').onchange=()=>{
 const index=$('source').value;if(index===''){if(backup)$('restore').click();return}
 if(!result){$('source').value='';toast('请先修正输入');return}
 stopUsageJob();periodDemo=false;
 if(!backup)backup={...read(),memo:notes(),stale,tokens,restoreView:view,restoreBounds:showBounds,restoreAlt:showAlternate,savedScope:reportScope,savedCap:$('capacity').value};
 const [token,turns,topics,count]=samples[Number(index)];
 const simulated=symptoms.map((_,j)=>j<count);
 if(index==='6'){simulated[1]=true;simulated[3]=true}
 populate({token,turns,topics,restoreBounds:index==='5',tokens:index==='5'?{o:3900,cl:5800,scope:'visible'}:null,flags:simulated,resolved:index==='7'?[2,4]:[],memo:['示例 · 整理项目文档','已核对目录','复核正文','保留原始数字','示例文件 A','版本混淆，按日期核对','逐项检查正文']});window.scrollTo(0,0)
};
$('restore').onclick=()=>{const saved=backup;backup=null;$('source').value='';populate(saved);tab(false)};
$('reset').onclick=()=>$('clearDialog').showModal();$('back').onclick=()=>$('clearDialog').close();
$('clear').onclick=()=>{clearComparison();backup=null;$('source').value='';populate({memo:headings.map(()=>'')});$('clearDialog').close();tab(false)};
$('importBtn').onclick=()=>{if(backup){toast('请先返回我的数据');return}$('error').textContent='';$('importDialog').showModal();$('raw').focus()};
$('cancel').onclick=()=>$('importDialog').close();$('importDialog').onclose=()=>$('raw').value='';
$('apply').onclick=()=>{
 try{
  const input=$('raw').value.trim();
  const fences=Array.from(input.matchAll(/\x60{3}([^\r\n\x60]*)\r?\n([\s\S]*?)\x60{3}/gi));
  const blocks=fences.filter(m=>/^json$/i.test(m[1].trim())||(!m[1].trim()&&m[2].trim().startsWith('{')));
  if(blocks.length>1)throw Error('检测到多段代码，请只粘贴一份检测数据。');
  const d=JSON.parse(blocks.length===1?blocks[0][2]:input);
  if(!d||Array.isArray(d)||typeof d!=='object'||!Object.keys(d).length||Object.keys(d).some(k=>![...fields,'mode','flags','memo','resolved','tokens','sample','usage'].includes(k))) throw Error('请检查检测字段，可用 usage 导入最新用量。');
  if('usage' in d)verifyUsage(d.usage);
  if('sample' in d&&d.sample!==true)throw Error('片段标识应为 true。');
  if('tokens' in d)validateTokens(d.tokens);
  if('memo' in d&&(!Array.isArray(d.memo)||d.memo.length!==7||!d.memo.every(x=>typeof x==='string')))throw Error('备忘录应为依次排列的七段文字。');
  const keys=Object.keys(d).filter(k=>k!=='usage');
  if(!keys.length&&d.usage){replaceUsage(d.usage);tab(false)}
  else if(keys.length===1&&d.tokens){if(d.usage)replaceUsage(d.usage);tokens=d.tokens;view='token';$('capacity').value='';render();tab(false)}
  else if(keys.length===1&&d.memo){if(d.usage)replaceUsage(d.usage);stale=false;headings.forEach((_,i)=>$('n'+i).value=d.memo[i]);preview();tab(true)}
  else{
   if(![...fields,'flags'].some(k=>Object.hasOwn(d,k)))throw Error('缺少检测值，未替换当前数据。');
   evaluateRisk(d);replaceUsage(d.usage??null);populate({...d,savedScope:d.sample||d.tokens?.scope==='partial'?'partial':d.tokens?.scope,stale:!d.memo&&notes().some(n=>n.trim())});tab(false)
  }
  $('importDialog').close();toast('已在本地导入');
 }catch(e){$('error').textContent=e instanceof SyntaxError?'JSON 格式有误，请复制完整代码块。':e.message}
};
$('dismiss').onclick=()=>$('copyDialog').close();
$('copyDialog').onclose=()=>$('copyText').value='';
$('export').onclick=async()=>{
 if(!result||(!result.coverage&&!tokens&&!latestUsage)||backup)return;
 const d=result.coverage?read():{};if(tokens)d.tokens=tokens;if(latestUsage)d.usage=latestUsage;
 if(result.coverage&&reportScope==='partial'&&(!tokens||tokens.scope!==reportScope)){
   d.sample=true
 }if(!d.resolved?.length)delete d.resolved;
 const val=JSON.stringify(d);
 try{await navigator.clipboard.writeText(val);toast('已复制分项数据，不含交接正文')}
 catch{$('copyText').value=val;$('copyDialog').showModal();$('copyText').focus();$('copyText').select();$('copyText').setSelectionRange(0,val.length)}
};
$('quickMemo').onclick=async()=>{
 if(backup||result?.action!=='switch')return;
 if(stale){tab(true);toast('请先核对保留的笔记');return}
 preview();await $('copyMemo').onclick();
};
$('acceptNotes').onclick=()=>{if(stale&&!backup){stale=false;preview();toast('已核对本页笔记')}};
$('copyMemo').onclick=async()=>{
 const el=$('preview'),val=el.value;
 try{await navigator.clipboard.writeText(val);toast('已复制交接备忘录')}
 catch{if($('memo').hidden)tab(true);el.focus();el.select();el.setSelectionRange(0,val.length);let ok=false;try{ok=document.execCommand('copy')}catch{}toast(ok?'已复制交接备忘录':'已选中全文，请长按复制或按 Ctrl+C')}
};
render();
window.addEventListener('pagehide',()=>{clearComparison();$('copyText').value='';$('tokenInput').value='';backup=null;$('source').value='';$('raw').value='';populate({memo:headings.map(()=>'')})});
window.addEventListener('pageshow',e=>{if(e.persisted){clearComparison();for(const id of ['importDialog','copyDialog','clearDialog','countDialog'])if($(id).open)$(id).close();backup=null;$('source').value='';$('raw').value='';populate({memo:headings.map(()=>'')});tab(false)}});
</script><!-- Local encoding data and patterns adapted from openai/tiktoken.
MIT License

Copyright (c) 2022 OpenAI, Shantanu Jain

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

--></body></html>

```
