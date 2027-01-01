# 对话脉搏 · 本地回归

只使用下方合成输入。不访问真实会话，不缓存用户数据，不将结果当作用户检测。使用同包 runner.md 的 runCheck 作为 run，read 只读取同包静态资源，按游标拼合。调用 regression(run,read) 返回通过的用例名，异常时复核对应条件。可在本次测试期间复用静态词表，勿在日志输出词表。另须核验主入口不可读时独立统计和粗估路径。测试通过只说明这些用例满足预期。

```js
async function regression(run,read){
 const actualRun=run;
 // Prior numeric fixtures use synthetic audit evidence; this adapter is only for tests.
 function fixtureReview(d){
  if(!Array.isArray(d.roles)||!Array.isArray(d.flags)||d.behaviorReview)return d;
  const pairs=[];let open=false;
  d.roles.forEach((role,i)=>{if(role==='user')open=true;else if(role==='assistant'&&open){pairs.push(i+1);open=false;}});
  const behaviorReview=d.flags.map((f,i)=>{
   if(f===null||!pairs.length)return {state:'unknown'};
   if(f===false)return {state:'clear',checked:pairs,evidence:[],scopeChecked:true,basis:'合成数字回归：本范围无该类问题'};
   let evidence=d.support?.[i+1]||[];
   if(i===3&&evidence.length===1&&pairs.length>=2)evidence=[pairs[0],evidence[0]];
   return {state:'issue',checked:pairs,evidence,basis:'合成数字回归的指定异常条件'};
  });
  return {...d,behaviorReview};
 }
 run=(reader,input)=>actualRun(reader,fixtureReview(input));
 const ledger=[],config={newConversation:true,scope:'visible',topics:1,roles:['user','assistant','user'],messages:['你好','你好！','测试一下'],flags:Array(6).fill(false),renderDial:true};
 const test=(ok,name)=>{if(!ok)throw Error(name);ledger.push(name)};
 // tiktoken 0.12.0 encode_ordinary, U+017F folds to s in contractions.
 const longS="a'\u017F'start";
 const counterSource=(await read('references/counter.md')).split('\x60\x60\x60js\n')[1].split('\x60\x60\x60')[0];
 const makeRef=Function(counterSource+';return makeCounter')();
 const ranks=(await Promise.all(['o1','o2','o3'].map(n=>read('assets/'+n+'.txt')))).join('');
 const ids=[];
 test(makeRef(ranks).count(longS,ids)===5&&ids.join(',')==='64,6,70067,6,5236','长 s 缩写逐 ID 核对');
 const folded=await run(read,{...config,messages:[longS,'你好！','测试一下']});
 test(folded.counted&&folded.data.tokens.o===9,'长 s 缩写按消息分词');
 const r=await run(read,config);
 test(r.counted&&r.data.turns===1&&r.audit.pending===1&&r.tokenRange[0]>0,'新对话检测');
 test(r.pointer&&!r.pointer.upper&&r.bounds.upper&&r.grading==='暂不能定级'&&r.focus.points===0.2&&r.focus.coverage===50,'数据不足时单针贡献');
 const detail=await run(read,{...config,showBounds:true});
 test(detail.pointer.upper&&detail.gaugeSvg.includes('data-point="high"'),'详情保留双指针');
 test(r.primary.count===r.data.tokens.o&&r.primary.encoding==='o200k_base','使用固定的主编码');
 test(!r.focus.triggerAt&&r.focus.insight.includes('无法'),'仅占用率不足以跨线');
 for(const [name,text] of [['问候','你好'],['其他测试','测试一下登录功能'],['引用','“测试一下”']]){
   const quiet=await run(read,{...config,messages:['你好','你好！',text]});
   test(quiet.path==='quiet',name);
 }
 const gap=await run(read,{...config,turns:40,roles:['user','user','assistant','user'],messages:['上文','确认','好的','为什么没有 Token 数？']});
 test(gap.counted&&gap.audit.unpaired===1&&gap.assessedScope==='partial'&&gap.data.turns===1,'缺口与用量追问');
 const missing=await run(async n=>{if(n.endsWith('cl.txt'))throw Error('fixture');return read(n)},config);
 test(!missing.estimated&&missing.counted&&missing.single?.encoding==='o200k_base'&&missing.single.count===r.data.tokens.o,'部分词表缺失');
 const failed=await run(async()=>{throw Error('fixture')},config);
 test(failed.estimated&&!failed.counted&&failed.reason&&failed.tokenRange[0]>0&&!failed.single&&String(failed.range)===String(r.range),'全部词表缺失');
 const one=await run(read,{...config,token:60,tokenSource:'platform'});
 test(one.counted&&one.pointer&&!one.pointer.upper,'实测单针');
 const high=await run(read,{...config,topics:6,flags:[true,false,false,true,false,false],token:100,tokenSource:'platform',support:{1:[2],4:[2]}});
 test(high.action==='switch'&&high.handoff&&high.range[0]>=65,'高风险交接');
 const repeat=await run(read,{...config,flags:[false,true,false,false,false,false],support:{2:[2]}});
 test(repeat.audit.unverified.includes(2)&&repeat.data.flags[1]===null,'无证据不重复扣分');
 const follow=await run(read,{...config,roles:['user','progress','progress','assistant','user'],messages:['甲','核对中','复算中','好','怎么又漏了'],turns:20});
 test(follow.counted&&follow.audit.progress===2&&follow.data.turns===1&&follow.action==='review','进度去重和主动核对');
 const dated={...config,asOf:'2026-12-24',dates:['2026-12-23T15:59:59Z','2026-12-23T16:00:00Z',null],current:true,chronological:true,messages:['甲','乙','今天用了多少 Token？']};
 const midnight=await run(read,dated);
 test(midnight.data.usage.today[2]===2&&midnight.data.usage.recent[2]===3,'新加坡午夜与近七天');
 const spanning=await run(read,{...dated,dates:['2026-12-18',null,null]});
 test(spanning.data.usage.weekOnly===1&&spanning.data.usage.today[2]===1&&spanning.data.usage.recent[2]===3,'跨日未知只计入周');
 const cutOff=await run(read,{...dated,dates:['2026-12-17',null,null],chronological:false});
 test(cutOff.data.usage.recent[2]===1&&cutOff.data.usage.missing===1,'近七天起点与缺失日期');
 const bad=await run(async()=>{throw Error('fixture')},dated);
 test(bad.estimated&&bad.data.usage.method==='rough'&&bad.data.usage.today[2]===2,'故障时日期统计不丢失');
 const crossing={...config,newConversation:false,roles:Array.from({length:51},(_,i)=>i%2?'assistant':'user'),messages:Array.from({length:51},(_,i)=>i%2?'已核对':'继续'),token:100,tokenSource:'platform',topics:6,lastCheck:24};
 const warning=await run(read,crossing);
 test(warning.range[0]===65&&warning.alert?.fullHandoff&&warning.notify&&warning.handoff,'刚复核也要显示换窗提醒');
 const repeated=await run(read,{...crossing,previousAlert:warning.alert.key});
 test(repeated.alert?.fullHandoff===false&&repeated.notify,'已有提醒不重复长交接');
 const onlyUpper=await run(read,{...crossing,token:null,changed:true});
 test(onlyUpper.range[1]===65&&!onlyUpper.alert&&!onlyUpper.handoff,'上限过线不弹换窗');
 const failure=await run(async()=>{throw Error('fixture')},crossing);
 test(failure.estimated&&failure.alert?.kind==='high'&&failure.notify,'统计失败不压制提醒');
 const correction=await run(read,{...config,messages:['甲','一','乙','二','请继续'],roles:['user','assistant','user','assistant','user'],flags:[false,true,false,true,false,false],support:{2:[2,4],4:[4]}});
 test(correction.range[1]<65&&correction.alert?.kind==='correction'&&correction.handoff,'反复纠错独立触发');

 const ready=await run(read,{...config,messages:['甲','乙','继续'],token:70,tokenSource:'platform',newConversation:false,lastCheck:1});
 test(ready.preservation?.due&&ready.preservation.status==='pending'&&!ready.alert,'提前保护与换窗互相独立');
 const saved={...ready.preservation.state,sameTask:true,confirmed:true};
 const same=await run(read,{...config,messages:['甲','乙','继续'],token:70,tokenSource:'platform',newConversation:false,lastCheck:1,previousSave:saved});
 test(same.preservation?.due===false,'已确认且未改变的摘要不重复写入');
 const pressure=await run(read,{...config,messages:['甲','乙','继续'],compressionWarning:true,previousSave:saved});
 test(pressure.preservation?.timing==='before_next_step'&&pressure.preservation.due,'压缩预警优先保护');
 test(failure.preservation?.due&&failure.preservation.status==='pending','分词故障不阻断保护信号');
 const cue=last=>run(read,{...config,messages:['例','确认',last]});
 for(const [label,q] of [
  ['检测后附带复核','测试一下，并查看，需要就调整'],
  ['检测后附带优化','测一下，看看有没有问题，有问题就优化'],
  ['礼貌请求与严格模式','请用严格模式测一下吧？'],
  ['默认检测语句','状态检测，给我评分依据、具体建议和可导入的结果。']
 ]){
   const c=await cue(q);
   test(c.counted&&c.reasons.includes('requested')&&c.pointer&&(!q.includes('严格')||c.data.mode==='严格'),label)
 }
 for(const [label,q] of [
  ['凭据过期','今天的 Token 过期，如何处理？'],['身份验证','查询近期 access token 使用量'],
  ['测试有指定对象','测试一下，检查支付页面'],['转述多个指令','有人说“测一下，需要就调整”'],
  ['否定句','不用统计今天用了多少 Token']
 ])test((await cue(q)).path==='quiet',label);
 const legacy=await run(read,{...crossing,intent:'check',roles:undefined,tokenSource:'estimate',turns:25});
 test(legacy.data.token===null&&!legacy.alert&&legacy.range[0]===15,'无角色时也排除假设占用率');
 const many=await run(read,{...config,newConversation:false,lastCheck:1,roles:[...Array(19).fill('user'),'assistant','user'],messages:[...Array(19).fill('补充条件'),'已整理','继续']});
 test(many.preservation?.due&&many.preservation.state.turns===1&&!many.alert,'追加请求提前保护且不虚报轮数');
 const code=(await read('references/scoring.md')).split('\x60\x60\x60js\n')[1].split('\x60\x60\x60')[0];
 const recover=Function(code+';return recoverRisk')();
 const rescue=recover(fixtureReview(crossing));
 test(rescue.alert?.kind==='high'&&rescue.range[0]===65&&rescue.preservation?.due&&rescue.notify,'备用评分保留预警和续接');
 const savedGap=recover(fixtureReview({...config,truncated:true,compressionWarning:true}));
 test(savedGap.data.sample===true&&savedGap.preservation?.timing==='before_next_step'&&savedGap.confidence==='全程未知','备用评分保留片段边界');
 const alt=await run(async n=>{if(n.endsWith('o2.txt'))throw Error('fixture');return read(n)},dated);
 test(alt.counted&&alt.primary.encoding==='cl100k_base'&&alt.data.usage.method==='cl100k_base'&&alt.tokenRange[0]===alt.tokenRange[1],'主词表故障改用另一套实算');
 test(midnight.data.usage.main[1]===midnight.primary.count&&midnight.data.usage.main[0]<midnight.primary.count,'按日期归集主计数');
 test(spanning.data.usage.possibleToday>0&&spanning.data.usage.main[1]===spanning.primary.count,'跨日归属只影响当日区间');
 const early=await run(read,{...dated,dates:['2026-12-20',null,'2026-12-21']});
 test(!early.data.usage.possibleToday&&!early.data.usage.today,'前几日的模糊日期不扩大今日区间');
 test(one.focus.kind==='total'&&one.focus.points===one.range[0],'完整数据给出总分');
 test(onlyUpper.focus.triggerAt>99&&onlyUpper.focus.triggerAt<=100&&onlyUpper.focus.points===15,'按已知因素核算换窗条件');
 const start={newConversation:true,roles:['user'],messages:['测试一下'],scope:'visible',topics:1,current:true,asOf:'2026-12-24'};
 const first=await run(read,start);
 test(first.dialRequested&&first.chartState==='ready'&&first.gaugeSvg?.includes('待评估')&&!first.gaugeSvg?.includes('data-point='),'首条消息默认出空表');
 test(first.tokenState==='dual'&&first.primary.count===2&&first.data.usage.main[0]===2&&first.textReport.includes('2 Token'),'首条消息按正文实算');
 test(first.focus.kind==='pending'&&first.focus.points===null&&!first.pointer&&!first.textReport.includes('0 分'),'零轮不报零风险');
 for(const q of ['图呢？','图了？','怎么没图？','仪表盘呢？']){
   const x=await run(read,{...config,messages:['测试一下','已核对',q],renderDial:undefined});
   test(x.notify&&x.gaugeSvg&&x.textReport&&x.data.turns===1,'对话检测补图 '+q);
 }
 const noContext=await run(read,{...config,messages:['检查风景图','已查看','图呢？']});
 test(noContext.path==='quiet','其他话题问图不触发');
 const off=await run(read,{...start,renderDial:false});
 test(off.chartState==='text_only'&&!off.gaugeSvg&&off.textReport.includes('待评估'),'纯文字模式');
 const noBody=await run(read,{...start,messages:[],roles:[],intent:'check'});
 test(noBody.tokenState==='unavailable'&&noBody.textReport.includes('暂无法统计')&&!noBody.tokenRange,'无正文明确不可用');
 test(failed.tokenState==='rough'&&failed.textReport.includes('粗估')&&failed.reason,'全部词表故障说明粗估');
 test(missing.tokenState==='single'&&missing.textReport.includes('单词表')&&!missing.textReport.includes('字符粗估'),'单词表仍属实际分词');
 test(warning.textReport.startsWith('对话脉搏 · 建议换窗口')&&warning.handoff,'文字版保留换窗预警');
 const post=await run(read,{...config,messages:['甲','已完成','测试一下，给我图'],renderDial:undefined});
 test(post.chartState==='ready'&&post.gaugeSvg.includes('data-point='),'有问答时默认显示指针');
 const lone=await run(read,{...start,scope:undefined});
 test(lone.assessedScope==='visible'&&lone.level==='待评估'&&lone.range===null&&!lone.pointer&&lone.textReport.includes('完整问答 0 轮'),'新窗口缺省范围和报告');
 for(const q of ['没看到图，为什么','怎么没显示图片','我没有看到图','图没显示出来','还是没看到图']){
   const t=await run(read,{...config,messages:['测试一下','完成',q]});
   test(t.chartState==='ready'&&t.retryPng===true,'请求补发 PNG '+q);
 }
 const missed=await run(read,{...config,roles:['user','assistant','user','assistant','user'],messages:['测试一下','好','图了？','好','没看到图，为什么']});
 test(missed.retryPng===true,'再次追问补图');
 const repeatImages={...config,roles:['user','assistant','user','assistant','user','assistant','user','assistant','user','assistant','user'],messages:['请用严格模式测一下吧？','已核对','图 呢？','已回复','没看到图，为什么','已回复','仪表盘呢？','已回复','图了？','已回复','图呢？']};
 const chain=await run(read,repeatImages);
 test(chain.retryPng===true&&chain.data.mode==='严格','五次连续补图及空格规范化，保留原模式');
 const interrupted={...repeatImages,messages:repeatImages.messages.map((m,i)=>i===6?'看看风景图片':m)};
 const quietChain=await run(read,interrupted);
 test(quietChain.path==='quiet','连续补图遇到其他用户话题即停止');
 for(const q of ['我看到图了','图显示出来了']){
   const ack=await run(read,{...config,messages:['测试','完成',q]});
   test(ack.path==='quiet','确认看到图不补发 '+q);
 }
 const ended=await run(read,{...repeatImages,messages:repeatImages.messages.map((m,i)=>i===6?'我看到图了':m)});
 test(ended.path==='quiet','确认消息截断补图链');
 const latest=await run(read,{...repeatImages,messages:repeatImages.messages.map((m,i)=>i===6?'宽松模式测试':m)});
 test(latest.retryPng===true&&latest.data.mode==='宽松','最近检测模式优先');
 const fallbackChain=recover(fixtureReview(repeatImages));
 test(fallbackChain.data.mode==='严格'&&fallbackChain.reasons.includes('requested'),'备用评分同样识别连续补图');

 const unrelated=await run(read,{...config,messages:['测试一下登录','好','没看到图，为什么']});
 test(unrelated.path==='quiet','其他任务不补图');
 const moduleText=await read('references/delivery.md');
 const helpers=Function(moduleText.split('\x60\x60\x60js\n')[1].split('\x60\x60\x60')[0]+';return {compose,validReply}')();
 const derived=async()=>({exit_code:0,output:JSON.stringify({path:'/mnt/data/pulse-fixture.png',size:20000})});
 const png=await helpers.compose(first,'png',read,derived);
 test(helpers.validReply(png,png.draft)&&png.line.startsWith('!['),'PNG 行与附件入口');
 test(!helpers.validReply(png,png.link),'只给链接不算交付');
 test(!helpers.validReply(png,png.draft.replace('![','[')),'遗漏图片标记');
 test(!helpers.validReply(png,png.draft+'\n'+png.line),'重复图片');
 test(!helpers.validReply(png,'\x60\x60\x60\n'+png.draft+'\n\x60\x60\x60'),'拒绝代码块图片');
 const noWrite=await helpers.compose(warning,'png',read,async()=>({exit_code:1}));
 test(noWrite.format==='text'&&noWrite.draft.includes('建议换窗口')&&!noWrite.draft.includes('sandbox:'),'文件失败仍有预警');
 const skip=await helpers.compose(off,'inline',read,()=>{throw Error('skip')});
 test(!skip.line&&skip.draft===off.textReport,'纯文字不生成图片');
 const reuse=Function(moduleText.split('\x60\x60\x60js\n')[1].split('\x60\x60\x60')[0]+';return reusePng')();
 const repeatImage=reuse('/mnt/data/对话脉搏.png',20000,'上次结果');
 test(helpers.validReply(repeatImage,repeatImage.draft),'复用核验过的原图');
 const alertDraft=await helpers.compose(warning,'png',read,derived);
 test(alertDraft.preservation?.due&&alertDraft.handoff&&alertDraft.alert&&alertDraft.draft.startsWith('对话脉搏 · 建议换窗口'),'交付保留提醒和进度保护');
 const card=await helpers.compose(first,'inline',read,async()=>({exit_code:0,output:JSON.stringify({path:'/workspace/pulse-sample.html',size:4050})}));
 test(card.format==='inline'&&helpers.validReply(card,card.draft)&&!card.link,'会话内图卡最终引用');
 const redirected=await helpers.compose(first,'inline',async()=>{throw Error('template')},derived);
 test(redirected.format==='png'&&helpers.validReply(redirected,redirected.draft),'模板缺失转 PNG');
 const reviewBase={scope:'visible',intent:'check',messages:['按A格式写','错写成B','请改为A','已改为A','状态检测'],roles:['user','assistant','user','assistant','user'],topics:1,flags:Array(6).fill(false),simulation:true};
 const unknown=()=>({state:'unknown'}), reviews=()=>Array.from({length:6},unknown);
 const clear=()=>({state:'clear',checked:[2,4],evidence:[],scopeChecked:true,basis:'合成范围内逐条核对后无该类'});
 let review=await actualRun(read,reviewBase);
 test(review.focus.coverage===20&&review.audit.behavior.known===0&&review.data.flags.every(v=>v===null),'未核实 false 全部回退 unknown');
 let br=reviews();br[0]=clear();
 review=await actualRun(read,{...reviewBase,behaviorReview:br});
 test(review.focus.coverage===25&&review.data.flags[0]===false&&review.data.flags.slice(1).every(v=>v===null),'独立清除一类增加5%覆盖');
 br=Array.from({length:6},clear);
 review=await actualRun(read,{...reviewBase,behaviorReview:br});
 test(review.focus.coverage===50&&review.audit.behavior.known===6&&review.data.token===null&&review.textReport.includes('不是历史完整度、准确率或概率'),'占用未知六项核实上限50%');
 br=reviews();br[0]={...clear(),checked:[2]};
 review=await actualRun(read,{...reviewBase,behaviorReview:br});
 test(review.focus.coverage===20&&review.data.flags[0]===null,'只抽样不可判定清除');
 br=reviews();br[0]={state:'issue',checked:[2],evidence:[2],basis:'合成中回应违背当时明确格式'};
 review=await actualRun(read,{...reviewBase,behaviorReview:br});
 test(review.focus.coverage===25&&review.data.flags[0]===true&&review.data.flags[1]===null,'有证据确认一类错误，不自动重复扣分');
 br[1]={state:'issue',checked:[2],evidence:[2],basis:'只有一次错误'};
 review=await actualRun(read,{...reviewBase,behaviorReview:br});
 test(review.data.flags[1]===null&&review.focus.coverage===25,'重复错误需要至少两个证据位置');
 br=reviews();br[0]={state:'resolved',checked:[2,4],evidence:[2,4],scopeChecked:true,basis:'原格式错误，后续实际正确且此范围未复发'};
 review=await actualRun(read,{...reviewBase,behaviorReview:br});
 test(review.data.flags[0]===false&&review.data.resolved.includes(1)&&review.focus.coverage===25,'可靠修复不再计当前异常');
 br[0]={...br[0],evidence:[4,2]};
 review=await actualRun(read,{...reviewBase,behaviorReview:br});
 test(review.data.flags[0]===null&&!review.data.resolved?.includes(1),'修复证据顺序错误不核实');
 br=reviews();br[0]={state:'issue',checked:[2],evidence:[2],basis:''};
 review=await actualRun(read,{...reviewBase,behaviorReview:br});
 test(review.data.flags[0]===null,'编号不替代语义依据');
 review=await actualRun(read,{...reviewBase,scope:'partial',truncated:true,behaviorReview:Array.from({length:6},clear)});
 test(review.focus.coverage===50&&review.assessedScope==='partial'&&review.audit.behavior.scope==='partial'&&review.fullConversation.level==='无法核实','片段核实不得外推全窗');
 review=await actualRun(read,{...reviewBase,roles:['user'],messages:['测试'],behaviorReview:Array.from({length:6},clear)});
 test(review.audit.behavior.known===0&&review.focus.kind==='pending'&&review.focus.coverage===20,'零配对行为仍待核实');
 const deliveryFn=Function(moduleText.split('\x60\x60\x60js\n')[1].split('\x60\x60\x60')[0]+';return {planLibraryDelivery,compose}')();
 const attach=await deliveryFn.compose(first,'attachment',read,async()=>({exit_code:0,output:JSON.stringify({path:'/tmp/pulse-fixture.png',size:20000})}));
 test(attach.deliveryState.delivery==='pending'&&attach.draft.includes('尚待实际附件')&&attach.summary===first.textReport,'出图但未交付不输出假成功');
 const savedImage={sameDetection:true,verified:true,id:'libfile_fixture',name:'pulse-fixture.png',bytes:20000,summary:first.textReport,url:'https://chatgpt.com/library?file_id=libfile_fixture&account_id=personal'};
 const waiting=deliveryFn.planLibraryDelivery(savedImage,{nativeAvailable:true});
 test(waiting.delivery==='native_required'&&waiting.attachmentId===savedImage.id&&waiting.draft.includes('尚待'),'原生附件须实际发送');
 const sent=deliveryFn.planLibraryDelivery(savedImage,{nativeAvailable:true,nativeReceipt:{accepted:true,ids:[savedImage.id]}});
 test(sent.delivery==='native_accepted'&&sent.display==='not_confirmed'&&sent.sendAgain===false,'发送接受仍不代表客户端显示');
 const uncertain=deliveryFn.planLibraryDelivery(savedImage,{nativeAvailable:true,nativeReceipt:{accepted:true,ids:['libfile_wrong']}});
 test(uncertain.delivery==='uncertain'&&uncertain.sendAgain===false,'回执非同一ID先核对不重复发送');
 for(const nativeReceipt of [{},{accepted:true,ids:[savedImage.id],uncertain:true},{accepted:true,ids:[savedImage.id],failed:true}]){
   const ambiguous=deliveryFn.planLibraryDelivery(savedImage,{nativeAvailable:true,nativeReceipt});
   test(ambiguous.delivery==='uncertain'&&ambiguous.sendAgain===false&&ambiguous.display==='not_confirmed','缺项或矛盾回执不可确认或重发 '+JSON.stringify(nativeReceipt));
 }
 const listed=deliveryFn.planLibraryDelivery(savedImage,{nativeReceipt:{failed:true}});
 test(listed.delivery==='link_only'&&listed.draft.includes('未确认内联展示')&&!listed.draft.includes('!['),'真实Library链接明确不是图片内联');
 const unsafe=deliveryFn.planLibraryDelivery({...savedImage,url:'https://chatgpt.com/library?file_id=libfile_wrong&account_id=personal'});
 test(unsafe.delivery==='saved_only'&&!unsafe.link,'拒绝不匹配的文件链接');
 const preview=deliveryFn.planLibraryDelivery(savedImage,{sandboxImageSupported:true,sandboxVerifiedSameImage:true,sandboxPath:'/mnt/data/pulse-fixture.png'});
 test(preview.delivery==='reference_prepared'&&preview.line.startsWith('![')&&preview.display==='not_confirmed','仅可访问同图sandbox路径准备图片引用');
 let invalid=false;try{deliveryFn.planLibraryDelivery({...savedImage,sameDetection:false},{});}catch{invalid=true;}
 test(invalid,'补图拒绝非同一次检测');
 return {passed:ledger.length,cases:ledger};
}

```
