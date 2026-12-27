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
if(require.main===module){
  try{console.log(JSON.stringify(evaluateRisk(JSON.parse(require('node:fs').readFileSync(0,'utf8')))))}
  catch {console.error('评分输入无效'); process.exitCode=1}
}
module.exports=evaluateRisk;
