'use strict';
// Separate from detection. A fixed, local response template receives numbers and controlled labels only.
function panel(r){
 if(!r||r.path==='quiet'||!r.gaugeSvg||r.chartState!=='ready')return '';
 const valid=v=>Number.isFinite(v)&&v>=0&&v<=100;
 const num=v=>Number.isSafeInteger(v)&&v>=0;
 const main=r.primary,rough=r.data?.tokens;
 const clip=n=>n.toLocaleString('en-US');
 const exact=main&&num(main.count)&&['o200k_base','cl100k_base'].includes(main.encoding);
 const estimate=r.estimated&&num(rough?.min)&&num(rough?.max)&&rough.min<=rough.max;
 const focus=r.focus,lower=r.pointer?.lower?.value,upper=r.pointer?.upper?.value;
 const scale=valid(lower)&&focus?.kind!=='pending';
 const pair=scale&&valid(upper)&&upper>lower;
 const total=focus?.kind==='total',a=r.audit,t=r.data?.token;
 const scope=(r.assessedScope==='partial'||r.data?.sample)?'可见片段':'可见正文';
 const title=r.alert?'建议换窗口':!scale?'等待完整问答':total?'风险评分':'已核实贡献';
 const flags=r.data?.flags||[];
 const model={
   title,reading:scale?lower:-1,upper:pair?upper:-1,
   scope,score:!scale?'待评估':pair?lower+'–'+upper+' 分':total?lower+' / 100':lower+' 分',
   basis:!scale?'暂无完整问答':pair?'理论区间':total?'完整评分 · '+scope:'已核实权重 '+(valid(focus?.coverage)?focus.coverage:0)+'%',
   tokens:exact?clip(main.count):estimate?clip(rough.min)+'–'+clip(rough.max):'暂无法统计',
   method:exact?main.encoding:estimate?'字符粗估':'无有效计数',
   turns:num(a?.paired)?a.paired+' 轮':'未核实',
   pressure:valid(t)?t+'%':'无实测值',
   errors:flags.length===6&&flags.some(x=>typeof x==='boolean')?flags.filter(x=>x===true).length+' 类':'待核实'
 };
 const template=require('node:fs').readFileSync(require('node:path').join(__dirname,'../references/pulse-card.html'),'utf8');
 return template.replace(/\{\{(\w+)\}\}/g,(_,key)=>{
   if(!Object.hasOwn(model,key))throw Error('missing field');
   return String(model[key]).replace(/[&<>"']/g,v=>'&#'+v.charCodeAt(0)+';')
 });
}
module.exports=panel;
