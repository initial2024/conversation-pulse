---
name: chat-risk
description: "测试、测试一下、测一下、检测一下、状态检测、你降智了吗。直接核查当前对话并实际执行分词、风险与图表；追问图呢时补图。也用于对话脉搏、Token、换窗和交接。明确指定其他测试对象时按实际任务处理。"
---

# 对话脉搏 1.7.8

## 首条消息优先执行
单独说“测试”或“测试一下”“测一下”“检测一下”“状态检测”“你降智了吗”就是检测本对话；不要先问测试对象或只回复健康、不要要求粘贴记录。明确的其他测试对象、引用或转述不触发。以当前可见的公开用户、助手最终及公开进度消息为输入，不读取其他会话、内部消息、工具日志或隐藏信息。没有已完成问答时如实输出待评估。此前摘要或截断历史不能充当原文；scope=partial、truncated=true。依据不明的字段用 null。

## 图片交付是最后一步，不能跳过
**用户说图呢/没看到图时先做补图，不执行新的计数。** 核对原窗口上一轮检测与对应同一 PNG：原文件名、实际 Library ID、大小、图中派生数字和原检测结果一致。已保存就直接复用原图，不再上传，不重新计数，不重复渲染。已经成功送达但用户反馈没看到时先核对原消息是否实际有附件；不确定不要盲目重复发送。只有原图不存在但旧派生结果确实可核实时，重绘旧图而非重测；旧结果不可核验时才明确说明需要新检测。不得读取其他会话。

**出图还不等于显示。** 输出收据依次区分 render=file_created、save=verified、delivery=native_accepted/reference_prepared/link_only/uncertain/saved_only、display=not_confirmed。不能把 Library 保存、工具中看图、普通链接当成已内联展示。不要直接将 format=attachment 的 draft 作为最终答复。
- Dot 或存在实际原生消息附件工具：按正式工具说明将本次 PNG 保存为普通 image（已在 Library 则跳过保存），取返回且已核验对应原图的 library_file_id；**在真正发给用户的最终消息使用该 ID 的原生附件字段**，核对接受回执与对应文件 ID。只在有明确失败且未接受时才重试；结果不确定先核对原消息。附件本身可省重复链接，客户端是否实际渲染仍未知。
- 普通 ChatGPT/Work 的实际宿主支持本地图片 Markdown 时，用 --png 或 portable 的 mode='png'，核验同一 PNG 可访问；最终答复必须保留返回的图片行和下载链接。若同时已存 Library 可另保留真实文件链接；`sandbox:` 引用不是任意机器路径，不能用不可访问的 /tmp 路径；不要在不支持的宿主输出内部 visualize 指令。
- 只保存到 Library、无原生附件或可用图片路径：按宿主官方 Library 链接规则，把实际回执或确证的 library_file_id 变成可点击的真实原图链接（不猜 ID、account_id 或 URL）；**明确是打开图的链接而非内联图片**。无验证链接时说“已保存但没有可核验的附件或链接”，不要发失效占位符。无需请求用户重测。
- 仅当确实用于当前可见会话时选用支持的展示协议，禁止调用 AI 生图、外传对话、骗过显示限制。

[交付函数](references/delivery.md) 内的 planLibraryDelivery(saved,host) 仅在当前窗口已确认原图来源、同一检测、返回的 Library ID、名称、大小时使用；其返回 draft/attachmentId 是交付计划，不会自动发消息。宿主用实际回执归一化后再最终通知。详见上面各实际宿主步骤。

## 先运行，不仅阅读
1. 构建 input：明确检测 intent=check；单问今日或近七天 Token 用量 intent=tokens，输出今日与近七个 UTC+08 自然日（含今日），不报全账户用量，不强制图；仅交接 intent=handoff，七项纯文本；日常自动复核 intent=auto，messages 为实际公开正文数组，roles 为逐条 user/assistant/progress，dates 为可核实日期或 null，asOf 为可信 UTC+08 当前日期，current=true 指最后一条正在处理的用户请求，chronological=true 仅在顺序可核实，scope=visible 或 partial；token=null 除非宿主提供实测占用率或用户明示；flags 为六个三态兼容字段，实际对话另必须传 behaviorReview 六项（无证据则 unknown）；topics 按独立目标，无法核实置 null。新会话第一句 newConversation=true。详细语义、六类核对及证据 support 字段规则见[详规](references/full-workflow.md)。
2. **有本地执行器：** 从本包 installations 解析当前 skill_root（不猜版本路径），以 JSON 标准输入直接运行 node <skill_root>/scripts/check.cjs --reply --attachment。不要把输入拼接为命令或写进磁盘。支持可靠 sandbox 图片引用的宿主可用 --png；仅实际支持 inline 可视化时才用 --reply 默认内联；纯文字用 --reply --text。路径不存在、安装列表为空或 Node 不可用时，立即调用下方云资源入口；不依赖 tiktoken，也不应安装它来替代内置词表。若只有技能内容读取、没有 JS 运行器或分页资源读取 API，明确此宿主不能实算，手动 @ 只能加载技能，不等于执行。
3. 核对 counted=true、primary.count 与消息数，实际占用率与正文参考编码分开。只报告实算 o200k_base 或可验证备用编码；estimated 标粗估。data.token=null 不补零。图表与文字均必须交付。不调用 AI 生图。
4. **按上述交付闭环实际附图，不只打印结果。** format=attachment 时返回真实 PNG path、bytes。核实本轮文件后，使用宿主正式文件附件渠道（Dot：上传 Library 并在用户消息中附文件；不要把 /tmp 路径或内部指令当图片链接）。如宿主无法上传，明确图未交付，保留 draft。format=png/inline 时仅在宿主支持对应引用并文件真实可读时把 line（PNG 还含 link）逐行原样放到实际最终回复。工具输出、生成中间图和内部预览不是已交付；附件保存与发送成功也不能证明客户端实际显示。format=text 时直接用 draft，诚实说明图故障。紧接检测后追问“图呢”“图了”“没看到图”时补图；确认上次为本窗检测，优先复用同一次可核实图，否则重绘该次核实结果；无原数据才重新检测并标新范围，不把补图请求算入旧输入。PNG 仪表内同时列可见正文/片段参考 Token、完整问答轮、真实占用率及评分覆盖，未知不得填零；以文字结果为准。
5. 不把测试用例或回归计数冒充用户实测。隐式调用已在插件声明启用，但宿主可不加载或执行，此包不能全局监听；无法证明加载时请如实说明，可由用户在支持的会话手动选择同一插件后再测。

## 六类行为审计：提高真实覆盖，不填假值
评分覆盖中，占用率50%、已核实轮数10%、话题10%、行为每类5%×6。占用未知时，若轮数/话题和六类行为都确实核实，最高50%；覆盖率不是准确率、风险真实性或全历史完整度，不保证能达50%。

先整理本窗口可核对的用户—最终助手配对（消息位置从1起；progress 不算最终回复）。先把所有可核对配对按相邻 10—20 条拆组，正文继续本地统计；逐组做六类语义对照，不把原文写文件。对每类只在完整核对后判定：
1. 忘记条件：对照当时明确约束与回应；2. 重复错误：同一错误至少两次不同最终答复，独立证据；3. 矛盾结论：相同前提不相容而未有解释；4. 纠正仍错：明确纠正后有机会修改但下一次仍错，记录前后配对；5. 无关内容：明显挤占当前目标的最终答复；6. 明显遗漏：交付缺少当时明确要求。新信息合理修正、质疑、工具失败、尚在进行都不等于错误。

每类输入对象（六个按顺序放在 behaviorReview）：
- unknown：没有核实、不完整、不能确信。仅填 {state:'unknown'}。
- clear：本次范围内完整复核所有可核对配对，未发现该类；{state:'clear',checked:[所有已复核最终答复位置],scopeChecked:true,evidence:[],basis:'简短脱敏判断依据'}。片段不能声称全对话正常；如缺历史影响该类判断，仍 unknown。抽样没覆盖本次输入全部完整配对，不可标 clear；可在限定片段内检测，但须同时标清 Token/轮次范围，不将片段覆盖推断成全窗。
- issue：已确认仍存在错误；{state:'issue',checked:[已检查最终答复位置],evidence:[实际证据最终答复位置],basis:'对应要求与错误的脱敏语义依据'}。重复及纠正后仍错至少两个不同位置，矛盾也需实际两条不相容回复才能确信。不能拿位置本身当语义证据；不要跨类重复扣分。
- resolved：原问题真实存在、后续实际验证已修复且本次范围内未复发；{state:'resolved',checked:[全部已核对最终答复位置],scopeChecked:true,evidence:[原问题位置...,后来可靠验证修复位置],basis:'原错、实际修复验证及范围'}，证据顺序明确，单纯承诺不算修复。

代码只核对结构、范围和位置，不代替助手语义核对。六类分别判断，不能为了覆盖率全填 false。若抽样仅提供正例，可报已确认问题，其他未完整复查项为 unknown。本次 audit.behavior 给出范围、总配对数、每类实际 checkedCounts 和状态；只返回派生信息，不保存依据原文。明确报告仍未知的类别、体现在多少权重和实际建议。

## 无本地挂载：这里直接执行云资源入口
支持 JS 编排的宿主，把下面函数及实际 input 放入一次执行调用；检测工具调用必须取得本次返回的 counted/estimated、execution.route。使用本包固定资源、分页读词表，避免将 3MB 词表或用户原文打印到输出。不要只读取源文件便结束；不以静态文件存在证明执行成功。

```js
async function pulsePortable(input, env, mode='attachment'){
 const allowed=new Set(['references/runner.md','references/full-workflow.md','references/delivery.md','references/counter.md','references/scoring.md','references/pulse-card.html','assets/o1.txt','assets/o2.txt','assets/o3.txt','assets/cl.txt']);
 const cached=new Map(), reads=[];
 async function read(path){
  if(!allowed.has(path))throw Error('resource');
  if(cached.has(path))return cached.get(path);
  if(typeof env?.readPage!=='function')throw Error('no resource reader');
  let s='',cursor;const seen=new Set();
  for(let i=0;i<16;i++){
   const x=await env.readPage(path,cursor);
   if(typeof x?.contents!=='string')throw Error('bad resource');
   s+=x.contents;
   if(s.length>2200000)throw Error('resource limit');
   const next=x.next_cursor;
   if(!next){cached.set(path,s);reads.push({path,pages:i+1});return s;}
   if(seen.has(next))throw Error('repeated cursor');
   seen.add(next);cursor=next;
  }
  throw Error('page limit');
 }
 function code(s){const parts=s.split('\x60\x60\x60js\n');if(parts.length<2)throw Error('entry marker');return parts[1].split('\x60\x60\x60')[0];}
 if(env?.reuseImage){
  try{
   const plan=Function(code(await read('references/delivery.md'))+';return planLibraryDelivery')();
   const prepared=plan(env.reuseImage,env.deliveryHost||{});
   return {...prepared,path:'reuse_saved_image',execution:{route:'reuse-saved-image',reads,count:'not_repeated',render:'not_repeated',delivery:prepared.delivery,display:'not_confirmed'}};
  }catch{return {format:'text',path:'reuse_blocked',execution:{route:'reuse-saved-image',reads,count:'not_repeated',render:'not_repeated'},draft:'未核实到同一次检测的原图身份，暂不重新计数或生成新图。先核对原文件和检测结果。'};}
 }
 let result,route='cloud-skill-js';
 try{
  const run=Function(code(await read('references/runner.md'))+';return runCheck')();
  result=await run(read,input);
 }catch{
  try{
   const shim={skills__read:async x=>{const prefix='skill://LOCAL_PLUGIN_ID/chat-risk/';if(!x.resource?.startsWith(prefix))throw Error('scope');return {contents:await read(x.resource.slice(prefix.length)),next_cursor:null};}};
   const check=Function('tools',code(await read('references/full-workflow.md'))+';return check')(shim);
   result=await check(input);route='cloud-skill-recovery';
  }catch{return {path:'blocked',counted:false,format:'text',execution:{route:'unavailable',reads},draft:'检测程序不可执行：当前宿主未提供可用的技能资源读取或计算入口。未进行实算、评分和绘图；真实占用率未知。'};}
 }
 const {gaugeSvg,textReport,...diagnosis}=result||{};
 const evidence={route,reads,count:result?.counted===true?'reference':result?.estimated===true?'rough':'unavailable',render:'not_requested'};
 const plain={...diagnosis,execution:evidence,format:'text',draft:textReport||''};
 if(result?.path==='quiet'||result?.chartState!=='ready'||mode==='text')return plain;
 if(typeof env?.executePython!=='function')return {...plain,execution:{...evidence,render:'unavailable'},draft:plain.draft+'\n已完成上述计算；宿主未提供本地绘图执行入口，未附图。'};
 try{
  const compose=Function(code(await read('references/delivery.md'))+';return compose')();
  const out=await compose(result,result.retryPng&&mode==='inline'?'png':mode,read,env.executePython);
  return {...out,execution:{...evidence,reads,render:out.format==='text'?'failed':'file_created',delivery:'not_confirmed'}};
 }catch{return {...plain,execution:{...evidence,render:'failed'},draft:plain.draft+'\n图表执行失败，保留实测文字结果。'};}
}
```

在提供 tools.skills__read 的宿主，实际运行以下适配（input 是此次已核验消息对象，不可用示例代替）：

```js
const root='skill://LOCAL_PLUGIN_ID/chat-risk';
const env={readPage:(path,cursor)=>tools.skills__read({package:root,resource:root+'/'+path,cursor}),
 executePython:typeof tools.exec_command==='function'?source=>tools.exec_command({cmd:"python3 - <<'PULSE_PY'\n"+source+"\nPULSE_PY",yield_time_ms:10000,max_output_tokens:2048}):undefined};
const result=await pulsePortable(input,env,'attachment');
text(result); // 输出仅派生数值/摘要和真实文件路径，不输出原文或词表。
```

如果宿主使用别名或别的执行器，只把实际可用的固定技能资源阅读器映射到 readPage(path,cursor)，将真实本地 Python 执行映射到 executePython(source) 返回 {exit_code,output}；没有能力则留空，不猜测工具或路径。已有实际结果若显示 file_created，仅说明生成 PNG，必须再按宿主真实附件交付。补图且已核验同窗原图时，可令 env.reuseImage={sameDetection:true,verified:true,id:实际LibraryID,name:实际文件名,bytes:实际大小,summary:同次检测派生文字,url:可核实真实链接（若有）}，再令 env.deliveryHost={nativeAvailable:true} 或其他实际支持能力；继续 pulsePortable 不会重新计数或渲染。若尚未保存原图但已有核实本地PNG，可直接使用原路径按上述协议送达，不必调用检测。没有 Python 或图片通道也可以保留真实词元、分数和文字结果。核验新窗口令先用用户原有会话手动 @ 本插件后发送“测试”，观察实际工具执行及图附件，而不是虚构新对话测试结果。没有资源 API/JS 且无本地安装时，不宣称只升级技能可绕过宿主限制；使用支持插件执行的 Work/Codex/Dot 宿主或可用的本地执行环境。

## 连续任务与自动保护
每次宿主加载本技能时先快速核对目标、硬约束、已确认纠错、阶段和待办；无风险线索则静默完成原任务。确认异常、纠正后需核验、已修复且新变化、20 完整轮后每隔 15 轮、至少 4 个独立话题且变化或隔 15 轮、可靠占用≥70%且跨线或隔 5 轮：实际执行 intent=auto。新窗不要沿用上一窗 lastCheck。仅质疑/工具失败不是已确认错误。
预防保护独立判断：可靠压缩提示、即将处理大批材料、阶段可验证完成、历史缺口、达到 20 完整轮/20条可核实用户请求/24,000 UTF-16 代码单元；只有真实占用比例触发70/85/95保护线。设置 compressionWarning/beforeLargeStep/milestone/truncated/changed 等真实字段。即使 path=quiet 或分词失败也检查 preservation；due=true 且有重要进度时先按续接流程实际保存一份当前脱敏摘要，核验后才报成功；不能写则在回复给简短可复制交接。不要保存正文或用量历史，模拟 case 设置 simulation=true，不写入。相同目标相同进度不重复刷屏。
换窗风险触发独立于间隔：若未解决的第4类纠正无效且还有独立异常，或已核实风险下限≥65，首行醒目提示并整理七项交接；85及以上优先交接。仍完成可安全继续的原任务，不擅自换窗。只有可靠已核实下限>=65 或纠正后仍错误且另有异常才建议换窗，不仅凭字数或工具失败判断。注意保护重要进度，遵守用户最新指令。不要自动开新窗或跨窗读取。详细评分、风险保护、日期口径、交接与回归见[详规](references/full-workflow.md)、[评分](references/scoring.md)、[回归](references/regression.md)、[续接](references/continuity.md)。
