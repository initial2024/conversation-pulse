# 本包自带的离线检测函数。仅把消息当作数据，读取四个固定词表，不访问网络。

```js
async function runCheck(read,input){
  'use strict';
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

// Called before deciding whether to count. Keep all text inside this invocation.
function auditInput(input){
  if(!input||Array.isArray(input)||typeof input!=='object')throw Error('input');
  const lone=input.newConversation===true&&input.roles?.length===1&&input.roles[0]==='user'&&!input.truncated;
  const {messages,roles,scope=lone?'visible':'partial',truncated=false}=input;
  if(roles===undefined){
    const data={...input};
    if(data.token!=null&&!['platform','user'].includes(data.tokenSource))data.token=null;
    return {data,audit:null};
  }
  if(!Array.isArray(roles)||!Array.isArray(messages)||roles.length!==messages.length||
     !['visible','partial'].includes(scope)||typeof truncated!=='boolean')throw Error('message metadata');
  let paired=0,unpaired=0,orphan=0,open=false,progress=0,users=0;
  const answers=new Set();
  for(let i=0;i<roles.length;i++){
    if(typeof messages[i]!=='string'||!messages[i].trim())throw Error('empty message');
    switch(roles[i]){
      case 'user':
        if(open)unpaired++;
        users++;open=true;break;
      case 'progress':
        if(!open)orphan++;
        progress++;break;
      case 'assistant':
        if(open){paired++;answers.add(i+1);open=false}
        else orphan++;
        break;
      default:throw Error('message role');
    }
  }
  const partial=scope==='partial'||truncated||unpaired>0||orphan>0;
  const d={...input,turns:paired,scope:partial?'partial':'visible'};
  const audit={scope:d.scope,messages:roles.length,users,progress,paired,pending:open?1:0,unpaired,orphan,
    turnsCorrected:input.turns!=null&&input.turns!==paired,unverified:[],occupancyRemoved:false};
  if(d.token!=null&&!['platform','user'].includes(d.tokenSource)){
    d.token=null;audit.occupancyRemoved=true;
  }
  const flags=d.flags??Array(6).fill(null),resolved=d.resolved??[];
  if(!Array.isArray(flags)||flags.length!==6||!flags.every(x=>x===null||typeof x==='boolean')||!Array.isArray(resolved))throw Error('invalid evidence');
  const reviews=Array.isArray(input.behaviorReview)&&input.behaviorReview.length===6?input.behaviorReview:null;
  d.flags=Array(6).fill(null);d.resolved=[];
  const responsePositions=[...answers];
  const states=Array(6).fill('unknown'),checkedCounts=Array(6).fill(0);
  const validPositions=a=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(n=>answers.has(n));
  if(!users)d.topics=null;
  if(paired){
    for(let i=0;i<6;i++){
      const review=reviews?.[i],state=review?.state;
      if(state==='unknown'||!review){if(!review&&(flags[i]!==null||resolved.includes(i+1)))audit.unverified.push(i+1);continue;}
      const checked=review.checked, evidence=review.evidence||[],basis=review.basis;
      const need=[1,2,3].includes(i)?2:1;
      if(!['clear','issue','resolved'].includes(state)||!validPositions(checked)||!checked.length||
         typeof basis!=='string'||!basis.trim()||basis.length>250||
         !validPositions(evidence)||!evidence.every(n=>checked.includes(n))){
        audit.unverified.push(i+1);continue;
      }
      checkedCounts[i]=checked.length;
      if(state==='clear'||state==='resolved'){
        if(review.scopeChecked!==true||checked.length!==answers.size||
           (state==='clear'&&evidence.length!==0)||
           (state==='resolved'&&(evidence.length<need+1||!evidence.every((n,j)=>j===0||n>evidence[j-1])))){
          audit.unverified.push(i+1);continue;
        }
        d.flags[i]=false;
        if(state==='resolved')d.resolved.push(i+1);
      }else{
        if(evidence.length<need){audit.unverified.push(i+1);continue;}
        d.flags[i]=true;
      }
      states[i]=state;
    }
  }
  audit.behavior={scope:d.scope,pairedReplies:responsePositions.length,known:states.filter(x=>x!=='unknown').length,
    states,checkedCounts,unknown:states.map((x,i)=>x==='unknown'?i+1:0).filter(Boolean)};
  if(audit.unverified.length)d.unclear=true;
  return {data:d,audit};
}
function countParts(pair,messages,roles){
  if(!roles)return pair(messages);
  const parts={};
  let o=0,cl=0;
  for(const kind of ['user','assistant','progress']){
    const group=messages.filter((_,i)=>roles[i]===kind);
    const counts=group.length?pair(group):{o:0,cl:0};
    parts[kind]={messages:group.length,...counts};
    o+=counts.o;cl+=counts.cl;
  }
  return {o,cl,parts};
}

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

// Only the final user turn can express a command. Never inspect quoted examples as requests.
function inferRequest(input){
  if(!input||input.intent&&input.intent!=='auto'||input.scope==='text'||!Array.isArray(input.messages))return input;
  const last=input.messages.at(-1);
  if(input.roles?.at(-1)!=='user'||typeof last!=='string'||last.length>160)return input;
  const q=last.trim().replace(/[。！？?!.，,、；;\s]+$/u,'');
  if(/[“”‘’"'「」『』\x60\r\n]|^(?:假设|举例|翻译|解释|如果|例如|复述|引用|模拟|写一个|假如|示例|假定|比如|他说|有人说|转述)/.test(q))return input;
  const compact=q.replace(/[ \t　]/gu,'');
  const follow=/^(?:那|还有|我的|那个|刚才的|刚刚的|上次的)?(?:图(?:表|片|了)?(?:呢|哪去了|在哪|去哪里了|怎么没了)?|仪表盘(?:呢|了)?|指针呢|怎么(?:没|没有)(?:显示)?图(?:表)?|为什么(?:没|没有)(?:出|显示)?图(?:表)?|补(?:个|一下)?图(?:表)?|再(?:显示|发)一次图(?:表)?)$/u;
  const absent=/^(?:(?:我|这次|刚才|还是|又|也|怎么|为什么|咋|一直|依然|这里|这边|现在|上次|你|这张|的|没有|没|看不|看不到|无法|不|看到|看见|显示|出来|出现|加载|找不到|发|给我|了|呢|啊|呀|，|,|。|[?？!！]){0,15})(?:图表?|图片|仪表盘)(?:(?:我|为什么|怎么|还是|也|没有|看不到|没|显示|出来|了|呢|啊|呀|，|,|。|[?？!！]){0,10})$/u;
  // Acknowledgements like 我看到图了 must also end a previous retry chain.
  const wantsChart=q=>follow.test(q)||(/没|不|无法/u.test(q)&&absent.test(q));
  if(input._follow!==false&&wantsChart(compact)){
    let prior=input.roles.lastIndexOf('user',input.roles.length-2);
    // Walk only consecutive visible user follow-ups, stopping at the first different topic.
    // lastIndexOf moves strictly backwards, so the scan is bounded by the supplied roles.
    while(prior>0){
      const raw=input.messages[prior];
      if(typeof raw!=='string'||raw.length>160)break;
      const prev=raw.trim().replace(/[。！？?!.，,、；;\s]+$/u,'').replace(/[ \t　]/gu,'');
      if(!wantsChart(prev))break;
      prior=input.roles.lastIndexOf('user',prior-1);
    }
    if(prior>=0&&input.roles.length>1){
      const lastMessage=input.messages[prior];
      const request=inferRequest({messages:[lastMessage],roles:['user'],intent:'auto',_follow:false});
      if(request.intent==='check'){
        return {...input,intent:'check',chartFollowup:true,...(request.mode?{mode:request.mode}:{})};
      }
    }
  }
  if(/^(?:请|再|帮我|现在)?(?:对话脉搏|对话风险|对话状态|上下文)(?:的)?(?:检测图|风险图|图表|仪表盘|指针)(?:呢|了)?$/u.test(compact))
    return {...input,intent:'check'};
  if(/^(?:请|再|帮我)?(?:测试|测一下|测试一下|检测一下|状态检测|对话脉搏)[，,、]?(?:请|给我|用|带上|显示|看|看看|要|顺便)?(?:图表?|仪表盘|风险指针)(?:也要|显示|看看|吧)?$/u.test(compact))
    return {...input,intent:'check'};
  // A test with a named object (e.g. a login form) is not a conversation test.
  const clauses=compact.split(/[，,；;。！？?!、]+/u);
  const head=clauses.shift();
  const mode=compact.match(/(严格|宽松|普通)模式/u);
  const cue=head.replace(/^(?:麻烦|请问|请|帮我|给我|现在|再|你|来|顺便|先|可以|能不能|能否|能|用|按|严格模式|普通模式|宽松模式){0,7}/u,'');
  const direct=/^(?:对话脉搏|AI降智预警器|测试|测试一下|测一下|检测一下|状态检测|降智了吗|降智检测|检查对话状态|看看对话状态|检测当前对话|该换窗吗|要换窗口吗|查看风险指针|(?:测|测试|检测|检查|评估)(?:一下)?(?:当前|这个|本次)?(?:对话脉搏|对话状态|对话风险|上下文(?:占用(?:率)?)?)|对话脉搏(?:测|测试|检测)一下)(?:吧|呢|呀|吗|嘛|呗|看看)?$/u;
  const continuation=/^(?:(?:并且|并|也|顺便|再|先|你|帮我|请|可以|继续|给我|然后|和){0,4})(?:查看|看看|检查|核实|复查|复核|评估|看一下|看下|查看一下|检查一下|测试一下|测一下|检测一下|状态检测|严格模式|普通模式|宽松模式|继续|给出建议|给我评分依据|具体建议和可导入的结果|(?:看看|检查|看下)?(?:有无|有没有)(?:问题|异常)|(?:要不要|需要|是否需要|有没有必要)(?:换窗|换窗口|开新对话)(?:吗)?|(?:(?:如果|若)?(?:有问题|有异常|有必要|必要时|需要时?|发现问题|可以|能优化)(?:的话)?(?:就|再|则)?(?:直接|适当|自行)?|直接|适当)?(?:优化|修复|调整|改进)(?:一下|吧|并复测)?|(?:看看|查看|统计)?(?:今天|今日|近期|最近|近[七7]天)?(?:tokens?|词元)(?:使用量|用量|数|统计|范围)?)(?:吧|呢|呀|吗)?$/iu;
  const prefixed=cue==='对话脉搏'||(cue===''&&head.length>0);
  const request=prefixed&&clauses.length&&direct.test(clauses[0])?clauses.shift():cue;
  if(direct.test(request)&&clauses.every(c=>continuation.test(c)))
    return {...input,intent:'check',...(mode?{mode:mode[1]}:{})};
  if(/^(?:刚才说过|不是说过|你又忘了|怎么又|你漏掉了|你又漏了|已经纠正|还是没改|和之前矛盾|答非所问|你又搞错了)/iu.test(q))
    return {...input,unclear:true};
  if(/(?:交易|币价|代币|行情|登录|登陆|密钥|凭据|口令|令牌|签名|过期|失效|授权|刷新|鉴权|验证失败|认证失败|访问权限|验证码|access|refresh|bearer|oauth|jwt|api[ _-]?(?:key|token)|生成.*token|插件.*开发|功能|代码|不(?:必|要|用|需)(?:查|看|测|统计|算|检测|评估|再)|别(?:查|看|测|统计|算|检测|评估))/iu.test(q))return input;
  if(/^(?:看看|查一下|请查|查看|统计)?(?:今日|今天|近期|最近七天|近七天|近7天)(?:对话|正文)?用量(?:呢|吧)?$/u.test(compact))return {...input,intent:'tokens'};
  if(/(?:今天|今日|当天|近期|最近|这周|本周|近[7七][天日])/.test(compact)&&
    /(?:tokens?|词元|正文用量|对话用量|用量范围|近[7七]天用量)/iu.test(compact)&&
    /(?:多少|用了|消耗|还剩|剩余|统计|用量|用掉|估算|范围|查看|看看|查询|查一下|(?:tokens?|词元)(?:数|量|呢)?$)/iu.test(compact))
    return {...input,intent:'tokens'};
  if(/^(?:为什么|怎么|当前|看一下|看看|这次|之前|这个|现在|还|这段|本次|对话|的|没有|不显示|没显示|不见了|没了|漏了|又|少了|大约|有|统计一下|用了|多少|剩余|估算|查一下)*(?:tokens?|词元)(?:数|量|统计|用量|用了|还剩|有|呢|了|多少|没了|不见了|怎么|没有|不显示|呀|吗)*$/iu.test(compact)||
     /^(?:这段|现在|当前|这个|本次|对话|上下文|总共|大概|已经)*(?:用了|消耗了|还有|剩余|有)?多少tokens?$/i.test(compact)||
     /^(?:为什么|怎么)(?:又|还|这次)?(?:没有|没显示|漏了|不显示)tokens?/i.test(compact))
    return {...input,intent:'tokens'};
  return input;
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
function keepOne(result,input,make,load){
  if(!result.estimated)return result;
  try{
    const measure=singleCounter(make,load),count=measure(input.messages).o,encoding=measure.encoding;
    const scope=result.assessedScope??(input.scope==='text'?'text':'partial');
    const entry={encoding,count};
    const data={...result.data,tokens:{scope,...entry}};
    delete data.usage;
    const restored={...result,path:'single',estimated:false,counted:true,method:encoding,single:entry,primary:entry,
      reason:result.reason+'，已用 '+encoding+' 独立计数',data,tokenRange:[count,count]};
    delete restored.usageNotice;
    return attachUsage(restored,input,measure);
  }catch{return result}
}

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

// A plan does not certify a successful write.
function protectionPlan(d,risk,audit){
  if(d.simulation===true||d.scope==='text'||d.allowSave===false||!audit||!audit.users)return null;
  const measured=d.tokenSource==='platform'||d.tokenSource==='user';
  const band=!measured||d.token==null?0:d.token>=95?95:d.token>=85?85:d.token>=70?70:0;
  const danger=d.compressionWarning===true,gap=d.truncated===true,turnover=risk.action==='switch';
  const long=d.turns>=20||audit.users>=20||d.messages.reduce((n,s)=>n+s.length,0)>=24000;
  const before=d.beforeLargeStep===true,milestone=d.milestone===true;
  if(!danger&&!band&&!gap&&!turnover&&!before&&!long&&!milestone)return null;
  const reason=danger?'已收到上下文压缩提示':turnover?'已达到换窗条件':band?'已达到 '+band+'% 保护线':
    gap?'存在历史缺口，先保留可验证进度':before?'即将处理大段资料':milestone?'任务阶段完成':'长任务预防性保护';
  const prev=d.previousSave;
  const verified=!d.newConversation&&prev&&prev.confirmed===true&&prev.sameTask===true&&
    Number.isSafeInteger(prev.turns)&&prev.turns>=0&&prev.turns<=d.turns&&[0,70,85,95].includes(prev.band);
  const refresh=!verified||d.changed===true||band>prev.band||d.turns-prev.turns>=10||
    (danger&&!prev.warning)||(turnover&&!prev.switching)||(gap&&!prev.gap)||(before&&!prev.before)||(milestone&&!prev.milestone);
  const state={turns:d.turns,band,warning:danger,switching:turnover,gap,before,milestone};
  return {due:!!refresh,status:refresh?'pending':'unchanged',timing:danger||turnover||band>=85||before?'before_next_step':'this_turn',
    reason,source:danger?'platform_warning':band?d.tokenSource:turnover?'risk':'preventive',state};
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

function classify(d){
  const {intent='auto',turns=null,topics=null,token=null,flags=Array(6).fill(null),
    resolved=[],lastCheck=null,changed=false,unclear=false}=d;
  if(!['auto','check','tokens','handoff'].includes(intent))throw Error('intent');
  if(lastCheck!==null&&(!Number.isSafeInteger(lastCheck)||lastCheck<0))throw Error('lastCheck');
  if(typeof changed!=='boolean'||typeof unclear!=='boolean') throw Error('signals');
  const reasons=[];
  if(intent!=='auto')reasons.push('requested');
  if(flags.includes(true))reasons.push('unresolved');
  if(resolved.length&&changed)reasons.push('repaired');
  if(unclear)reasons.push('requirements');
  const since=turns===null||lastCheck===null?null:turns-lastCheck;
  const fresh=since===null||since<0;
  if(turns>=20&&(fresh||since>=15))reasons.push('long');
  if(topics>=4&&(fresh||changed||since>=15))reasons.push('topics');
  if(token>=70&&(fresh||changed||since>=5))reasons.push('occupancy');
  return reasons;
}
// Keep short text independent from chart production and from host rendering.
function withReport(r,input={}){
  if(!r||r.path==='quiet')return r;
  const d=r.data||{},u=d.usage,a=r.audit,focus=r.focus,lines=[];
  const primary=r.primary,exact=r.counted===true&&primary?.count>0;
  const estimated=!exact&&r.estimated===true&&d.tokens?.scope==='rough';
  const single=r.path==='single',mode=exact?(single?'single':'dual'):estimated?'rough':'unavailable';
  r.tokenState=mode;
  const prefix=r.assessedScope==='partial'||d.sample?'可见片段':'可见正文';
  const empty=!!a&&a.paired===0&&d.token==null;
  const missing=empty||!focus||focus.kind==='none';
  const hasWarning=!!r.alert;
  const fresh=empty&&a.users===1&&!a.unpaired&&!a.orphan&&!a.historyIncomplete&&!a.progress;
  if(empty){
    r.grading='待评估';
    r.level='待评估';r.bounds=null;r.range=null;r.confidence='暂无完整问答';
    r.decision=fresh?'等待首轮回复':'暂无可核对的完整问答';
    r.pointer=null;
    r.focus={...focus,kind:'pending',points:null,insight:'',triggerAt:null};
    r.advice=['当前没有完整问答可评价，不能判为正常或异常。'];
  }
  const wants=r.dialRequested===true||hasWarning||input?.intent==='check';
  if(wants&&input?.renderDial!==false&&!r.gaugeSvg&&!r.dialError)
    r.dialError='未生成可显示的仪表，已保留文字结果';
  r.chartState=r.gaugeSvg?'ready':r.dialError?'fallback':wants?'text_only':'not_requested';
  if(hasWarning)lines.push(r.alert.title,r.alert.evidence);
  else lines.push('对话脉搏 · '+(r.decision||'暂无法评估'));
  if(missing)lines.push(empty?'待评估 · 还没有可核对的完整问答。':'评分依据不足。');
  else if(focus.kind==='total')lines.push((d.sample?'片段':'')+'风险 '+focus.points+'/100 · '+r.level);
  else lines.push((d.sample?'片段':'')+'已核实贡献 '+focus.points+' 分 · 已核实权重 '+focus.coverage+'%'+(focus.excluded?.length?' · 未计入'+focus.excluded.join('、'):''));
  if(exact)lines.push(prefix+' '+primary.count+' Token · '+primary.encoding+(single?' · 单词表':''));
  else if(estimated)lines.push(prefix+'粗估 '+d.tokens.min+'–'+d.tokens.max+' Token');
  else lines.push('Token 暂无法统计。');
  if(u){
    function row(index){
      const n=u.main?.[index],value=index===0?u.today:u.recent;
      if(Number.isSafeInteger(n))return index===0&&u.possibleToday?n+'–'+(n+u.possibleToday):String(n);
      return value&&u.method==='rough'?'粗估 '+value[0]+'–'+value[1]:'未核实';
    }
    lines.push(u.date+' · 今日 '+row(0)+' · 近七天 '+row(1)+' Token（含今日）');
    if(u.missing)lines.push('有 '+u.missing+' 条日期未核实，未计入分时用量。');
  }
  if(a&&!a.historyIncomplete)lines.push('完整问答 '+a.paired+' 轮。');
  if(r.basis?.occupancy==='unavailable')lines.push('未获取上下文占用率，未将正文数换算为百分比。');
  if(a&&a.historyIncomplete)lines.push('仅核对到 '+a.paired+' 轮完整问答，不能推断全程风险。');
  if(a?.behavior){
    const labels=['忘记条件','重复错误','矛盾结论','纠正仍错','无关内容','明显遗漏'];
    const group=state=>a.behavior.states.map((s,i)=>s===state?labels[i]:null).filter(Boolean);
    lines.push('行为核实 '+a.behavior.known+'/6 类（'+(a.behavior.scope==='partial'?'可见片段':'当前可见正文')+'；完整回复 '+a.behavior.pairedReplies+' 条）。评分覆盖是已核实权重，不是历史完整度、准确率或概率。');
    for(const [state,label] of [['clear','已核实未发现'],['issue','确认尚未解决'],['resolved','已可靠修复'],['unknown','仍未知']]){
      const names=group(state);if(names.length)lines.push(label+'：'+names.join('、')+'。');
    }
  }
  if(hasWarning)lines.push(r.alert.action);
  else if(!missing&&r.advice?.length)lines.push(r.advice[0]);
  for(const detail of [r.reason,r.usageNotice,r.dialError])if(detail)lines.push(detail);
  lines.push('仅含可核实正文，不含工具和隐藏开销。');
  r.textReport=lines.join('\n');
  return r;
}

function diagnose(input,getPair,evaluateRisk){
  const r=diagnoseCore(input,getPair,evaluateRisk);
  return getPair?withReport(r,input):r;
}
function diagnoseCore(input,getPair,evaluateRisk){
  const {data:d,audit}=auditInput(inferRequest(input));
  if(d.newConversation===true&&d.lastCheck!=null)d.lastCheck=null;
  if(!d||typeof d!=='object'||Array.isArray(d))throw Error('input');
  const {messages,mode='普通',turns=null,topics=null,token=null,flags=Array(6).fill(null),resolved=[],
    scope='partial',intent='auto'}=d;
  const fields={mode,turns,topics,token,flags,resolved};
  const risk=evaluateRisk(fields);
  const reasons=classify(d);
  const alert=switchNotice(risk,{...d,scope,intent});
  if(alert)reasons.unshift('switch_now');
  const explicit=intent!=='auto';
  const gap=scope==='partial'&&!!audit;
  if(gap&&(d.truncated||audit.unpaired||audit.orphan)&&(d.lastCheck==null||d.changed))reasons.push('history_gap');
  const preservation=protectionPlan(d,risk,audit);
  if(!reasons.length)return {path:'quiet',notify:false,action:'continue',preservation};
  if(!['partial','visible','text'].includes(scope))throw Error('scope');
  const notify=explicit||reasons.includes('history_gap')||risk.action==='switch'||risk.action==='prepare'||d.unclear===true||risk.action==='review';
  const handoff=intent==='handoff'||risk.action==='switch';
  const result={path:'checked',reasons,notify,handoff,action:risk.action,decision:risk.decision,
    range:[risk.low,risk.high],level:risk.label,coverage:risk.coverage,visible:risk.visible,limit:risk.limit,advice:risk.advice};
  result.preservation=preservation;
  if(alert)result.alert=alert;
  result.dialRequested=intent==='check'||!!alert;
  if(d.chartFollowup===true)result.retryPng=true;
  result.focus=risk.focus;
  result.bounds=risk.coverage?pointerInfo(risk.low,risk.high):null;
  const observed=risk.focus.kind==='contribution'&&d.showBounds!==true;
  result.pointer=observed?pointerInfo(risk.focus.points,risk.focus.points):result.bounds;
  if(observed){
    result.pointer.caption=result.pointer.lower.arrow+' 已核实贡献 '+risk.focus.points+' 分 · 覆盖 '+risk.coverage+'%';
    result.pointer.threshold=result.bounds.threshold;
    result.pointer.gapToHigh=result.bounds.gapToHigh;
  }
  const noAnswer=audit?.paired===0&&token===null;
  if(getPair&&d.renderDial!==false&&result.dialRequested&&messages?.length){
    try{
      const waiting=noAnswer||!result.pointer;
      const lo=waiting?null:result.pointer.lower.value;
      const hi=waiting?null:result.pointer.upper?.value??lo;
      const svg=riskDial(lo,hi,{card:true,dark:d.dark===true,evidence:observed||waiting,coverage:risk.coverage,pending:waiting});
      if(typeof svg!=='string'||!svg.startsWith('<svg ')||!svg.endsWith('</svg>')||
         svg.includes('NaN')||svg.includes('Infinity')||(!waiting&&!svg.includes('data-point=')))throw Error('chart');
      result.gaugeSvg=svg;
    }catch{result.dialError='仪表绘制失败，已保留文字结果'}
  }
  result.basis={text:'可见正文',toolData:'未计入',invisible:'不可测',occupancy:token===null?'unavailable':d.tokenSource==='platform'?'measured':d.tokenSource==='user'?'reported':'provided'};
  if(audit){
    result.audit=audit;
    audit.historyIncomplete=gap;
    audit.finalReplies=audit.paired;
    if(gap){
      result.fullConversation={range:null,level:'无法核实',reason:'历史不完整'};
      result.checkpoint=['当前目标','已确认要求','已验证进度','未决事项和下一步'];
      result.handoffSuggested=true;
    }
  }
  result.confidence=risk.confidence;
  result.grading=!risk.coverage?'证据不足':risk.first===risk.last?risk.label:'暂不能定级';
  result.assessedScope=scope;
  if(d.unclear&&['continue','partial'].includes(risk.action)){
    result.action='review';
    result.decision='先核对关键要求';
    result.advice=['用最新要求核对当前成果。能直接修复的先修复，只有仍影响结果的冲突才提示。'];
  }
  if(!Array.isArray(messages)||!messages.length||!messages.every(v=>typeof v==='string')||!messages.some(v=>v.trim())){
    return {...result,path:'needs_text',counted:false,estimated:false,reason:'没有有效的可统计公开正文'};
  }
  if(gap){
    result.fragmentConfidence=risk.confidence;
    result.confidence='全程未知';
    result.grading='片段 · '+result.grading;
    result.limit='仅限可见片段，无法推断全程风险。';
    if(['continue','partial'].includes(result.action)){
      result.action='review';
      result.decision='先核对片段与任务要求';
      result.advice=['先核对目标、硬性要求和未完成事项。缺失的回复不算正常，也不算异常。'];
    }
    if(result.pointer)result.pointer.caption='片段 '+result.pointer.caption;
    if(result.gaugeSvg)result.gaugeSvg=result.gaugeSvg.replace(/对话风险/g,'片段风险').replace(/已核实贡献/g,'片段贡献');
  }else if(scope==='partial'){
    result.limit='仅限可见片段。'+result.limit;
    if(result.action==='continue'){
      result.decision='可见片段内可继续';
      result.advice=['仅据已核对的回复，暂未发现换窗理由。缺少的历史回复未纳入判断。'];
    }
  }
  if(gap)fields.sample=true;
  if(!resolved.length)delete fields.resolved;
  if(!getPair)return {...result,data:fields};
  let stage='词表读取失败';
  try{
    const pair=getPair();
    stage='词表校验或分词自检失败';
    const sanity=pair(['材料科学基础','测一下']);
    if(sanity.o!==5||sanity.cl!==12)throw Error('counter self-test');
    stage='正文分词失败';
    // Reuse a message's counts inside one check only. Each occurrence still contributes.
    const memo=new Map();
    function measure(group){
      let o=0,cl=0;
      for(const text of group){
        let row=memo.get(text);
        if(!row){row=pair([text]);memo.set(text,row)}
        o+=row.o;cl+=row.cl;
      }
      return {o,cl};
    }
    const {o,cl,parts}=countParts(measure,messages,d.roles);
    if(![o,cl].every(n=>Number.isSafeInteger(n)&&n>0))throw Error('count');
    if(audit){
      audit.byRole=parts;
      if(gap){
        const matched=[];let pending=-1;
        for(let i=0;i<d.roles.length;i++){
          if(d.roles[i]==='user')pending=i;
          if(d.roles[i]==='assistant'&&pending>=0){matched.push(messages[pending],messages[i]);pending=-1}
        }
        audit.pairedBody=matched.length?measure(matched):null;
      }
    }
    return attachUsage({...result,counted:true,estimated:false,method:'o200k_base / cl100k_base',primary:{encoding:'o200k_base',count:o},messages:messages.length,
      tokenRange:[Math.min(o,cl),Math.max(o,cl)],data:{...fields,tokens:{o,cl,scope}}},d,measure);
  }catch{
    const fallback=estimateResult(messages,stage);
    return attachUsage({...result,...fallback,data:{...fields,...fallback.data}},d,null);
  }
}


  const preview=diagnose(input,null,evaluateRisk);
  if(preview.path!=='checked')return withReport(preview,input);
  const parts=await Promise.all(['o1','o2','o3','cl'].map(async name=>{
    try{return (await read('assets/'+name+'.txt')).replace(/\s/g,'')}
    catch{return null}
  }));
  const table=name=>name==='o'?parts.slice(0,3).join(''):parts[3];
  const result=diagnose(input,()=>{
    if(parts.includes(null))throw Error('assets');
    return makePair(table('o'),table('cl'));
  },evaluateRisk);
  return withReport(keepOne(result,input,makeCounter,table),input);
}
```
