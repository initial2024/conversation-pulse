# 评分函数（无依赖，纯函数）

```js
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

// Independent fallback from the same audited rules, no vocabulary dependency.
function recoverRisk(input){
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
function assess(input){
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
    if(result.gaugeSvg)result.gaugeSvg=result.gaugeSvg.replace(/对话风险/g,'片段风险');
  }else if(scope==='partial'){
    result.limit='仅限可见片段。'+result.limit;
    if(result.action==='continue'){
      result.decision='可见片段内可继续';
      result.advice=['仅据已核对的回复，暂未发现换窗理由。缺少的历史回复未纳入判断。'];
    }
  }
  if(gap)fields.sample=true;
  if(!resolved.length)delete fields.resolved;
  return {...result,data:fields};
}
  return assess(input);
}
```
