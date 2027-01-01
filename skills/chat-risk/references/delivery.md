# 图表与最终回复

仅接受本包当次运行生成的结果，不传用户提供的图形、路径、脚本或模板。使用 compose 生成 draft，用 validReply 检查最终消息。文件校验不等于客户端已显示。

```js
const RENDER="import os,sys,pathlib,tempfile,json,io,re,struct,zlib\nfrom urllib.parse import unquote\nkind,source=json.loads(unquote(payload))\n# Set a per-run writable font cache before loading renderers.\n_fontcache=None\nif kind in ('png','attachment'):\n    try:\n        _fontcache=tempfile.TemporaryDirectory(prefix='pulse-fontcache-')\n        os.environ['XDG_CACHE_HOME']=_fontcache.name\n    except OSError: pass\n# Only process the plugin's own derived dial or its fixed card, never user SVG.\nif kind in ('png','attachment'):\n    import xml.etree.ElementTree as ET\n    if len(source)>50000 or '<!' in source or '<?' in source: raise ValueError('format')\n    root=ET.fromstring(source)\n    if root.get('viewBox')!='0 0 420 480' or root.get('width')!='840' or root.get('height')!='960': raise ValueError('size')\n    allowed='svg defs linearGradient stop rect text g path circle'.split()\n    for tag in root.iter():\n        if tag.tag not in ['{http://www.w3.org/2000/svg}'+x for x in allowed]: raise ValueError('element')\n        for k,v in tag.attrib.items():\n            if k not in 'width height viewBox role aria-label id x1 y1 x2 y2 offset stop-color rx fill x y font-family font-size font-weight text-anchor transform d stroke stroke-width stroke-linecap stroke-linejoin fill-opacity stroke-dasharray cx cy r data-point'.split(): raise ValueError('field')\n            if k in ('fill','stroke','stop-color') and not re.fullmatch(r'none|#[a-fA-F0-9]{6}|url\\(#needleGradient\\)',v): raise ValueError('paint')\n    raw=source.encode()\n    try:\n        import cairosvg\n        data=cairosvg.svg2png(bytestring=raw)\n    except (ImportError,OSError):\n        import ctypes as c\n        from ctypes.util import find_library\n        P=c.c_void_p\n        def function(lib,name,ret,*args):\n            fn=getattr(c.CDLL(find_library(lib)),name)\n            fn.restype=ret\n            fn.argtypes=args\n            return fn\n        load=function('rsvg-2','rsvg_handle_new_from_data',P,c.c_char_p,c.c_size_t,P)\n        bitmap=function('rsvg-2','rsvg_handle_get_pixbuf',P,P)\n        save=function('gdk_pixbuf-2.0','gdk_pixbuf_save_to_bufferv',c.c_int,P,P,P,c.c_char_p,P,P,P)\n        handle=load(raw,len(raw),None)\n        pixels=bitmap(handle) if handle else None\n        buf=P()\n        n=c.c_size_t()\n        if not pixels or not save(pixels,c.byref(buf),c.byref(n),b'png',None,None,None): raise ValueError('render')\n        data=c.string_at(buf,n.value)\n    if not (data[:8]==bytes.fromhex('89504e470d0a1a0a') and struct.unpack('>II',data[16:24])==(840,960) and data[-8:]==bytes.fromhex('49454e44ae426082') and len(data)>4000): raise ValueError('invalid PNG')\n    try:\n        from PIL import Image\n        im=Image.open(io.BytesIO(data));im.load()\n        if not im.getbbox() or im.convert('L').getextrema()[0]==im.convert('L').getextrema()[1]: raise ValueError('blank')\n    except ImportError: pass\n    folder=pathlib.Path('/mnt/data') if kind=='png' else pathlib.Path(os.environ.get('PULSE_OUTPUT_DIR') or tempfile.gettempdir());ext='.png'\nelif kind=='inline':\n    if not source.startswith('<section id=\"pulse-check\"') or not source.rstrip().endswith('</section>') or '{{' in source or len(source)>50000: raise ValueError('card')\n    data=source.encode()\n    folder=pathlib.Path('/workspace');ext='.html'\nelse: raise ValueError('mode')\nfolder.mkdir(parents=True,exist_ok=True)\nwith tempfile.NamedTemporaryFile(dir=folder,prefix='pulse-',suffix=ext,delete=False) as f:\n    f.write(data)\np=pathlib.Path(f.name)\nif p.read_bytes()!=data: raise ValueError('write')\nprint(json.dumps(dict(path=str(p),size=len(data))))\n";
function decorateDial(r){
 const src=r.gaugeSvg;
 if(typeof src!=='string'||!src.startsWith('<svg ')||!src.endsWith('</svg>'))throw Error('dial');
 if(!src.includes('viewBox="0 0 420 352"')||!src.includes('height="704"'))throw Error('size');
 const dark=src.includes('<rect width="420" height="352" rx="24" fill="#191e2c"/>');
 const fg=dark?'#eff3ff':'#14233c',muted=dark?'#aebcd0':'#51617b',panel=dark?'#343f54':'#e6edf7';
 const integer=n=>Number.isSafeInteger(n)&&n>=0;
 const pct=n=>Number.isFinite(n)&&n>=0&&n<=100;
 const ref=r.primary,rough=r.data?.tokens;
 const exact=r.counted===true&&integer(ref?.count)&&['o200k_base','cl100k_base'].includes(ref?.encoding);
 const estimate=r.estimated===true&&integer(rough?.min)&&integer(rough?.max)&&rough.min<=rough.max;
 const clip=n=>n.toLocaleString('en-US');
 const scope=r.assessedScope==='partial'||r.data?.sample?'可见片段':'可见正文';
 const tokens=exact?clip(ref.count):estimate?clip(rough.min)+'–'+clip(rough.max):'未知';
 const info=exact?ref.encoding:estimate?'字符粗估':'不可统计';
 const turns=integer(r.audit?.paired)?clip(r.audit.paired)+' 轮':'未知';
 const occ=r.data?.token, basis=r.basis?.occupancy;
 const occupancy=pct(occ)&&['reported','measured'].includes(basis)?Number(occ.toFixed(1))+'%':'未知';
 const occLabel=basis==='reported'?'占用率·用户报告':basis==='measured'?'占用率·平台':'真实占用率';
 const coverage=pct(r.focus?.coverage)?Number(r.focus.coverage.toFixed(1))+'%':'未知';
 const txt=(x,y,v,n,color=fg,w=600)=>'<text x="'+x+'" y="'+y+'" font-family="Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif" font-size="'+n+'" fill="'+color+'" font-weight="'+w+'" text-anchor="start">'+v+'</text>';
 const cell=(x,y,label,value,caption='')=>txt(x,y,label,13,muted,500)+txt(x,y+23,value,value.length>17?12:value.length>12?15:19)+ (caption?txt(x,y+39,caption,11,muted,500):'');
 const extra='<rect x="16" y="343" width="388" height="126" rx="14" fill="'+panel+'"/>'+
 cell(29,365,scope+' Token',tokens,info)+cell(228,365,'完整问答',turns)+
 cell(29,429,occLabel,occupancy)+cell(228,429,'评分覆盖（非占用）',coverage);
 return src.replace('height="704"','height="960"').replace('viewBox="0 0 420 352"','viewBox="0 0 420 480"').replace('<rect width="420" height="352"','<rect width="420" height="480"').replace('</svg>',extra+'</svg>');
}
function panel(r,template){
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
 return template.replace(/\{\{(\w+)\}\}/g,(_,key)=>{
   if(!Object.hasOwn(model,key))throw Error('missing field');
   return String(model[key]).replace(/[&<>"']/g,v=>'&#'+v.charCodeAt(0)+';')
 });
}
function planLibraryDelivery(saved,host={}){
 // This only prepares output from an actual verified receipt. It never saves or sends.
 if(!saved||saved.sameDetection!==true||saved.verified!==true||
    typeof saved.id!=='string'||!/^libfile[_-][A-Za-z0-9_-]+$/.test(saved.id)||
    typeof saved.name!=='string'||!/^[^/\\\r\n]{1,160}\.png$/iu.test(saved.name)||
    !Number.isSafeInteger(saved.bytes)||saved.bytes<4000||
    typeof saved.summary!=='string'||saved.summary.length>10000)throw Error('image identity');
 const base={summary:saved.summary,id:saved.id,name:saved.name,bytes:saved.bytes,display:'not_confirmed',save:'verified',render:'reused'};
 const native=host.nativeReceipt;
 if(native?.accepted===true&&native.failed!==true&&native.uncertain!==true&&Array.isArray(native.ids)&&native.ids.includes(saved.id))
   return {...base,format:'native_attachment',draft:saved.summary,delivery:'native_accepted',attachmentId:saved.id,sendAgain:false};
 if(native!=null&&(native.uncertain===true||native.accepted===true||native.failed!==true))
   return {...base,format:'text',draft:saved.summary+'\n图已保存，但附件投递结果未核实；先查看原消息，不重复上传或发送。',delivery:'uncertain',sendAgain:false};
 if(host.nativeAvailable===true&&!native?.failed)
   return {...base,format:'attachment_pending',draft:saved.summary+'\n原图已保存，尚待在本次消息附上该文件。',delivery:'native_required',attachmentId:saved.id};
 // Use only a host-confirmed same-image accessible sandbox path. No guessed path.
 if(host.sandboxImageSupported===true&&host.sandboxVerifiedSameImage===true){
   try{return {...base,...reusePng(host.sandboxPath,saved.bytes,saved.summary),save:'verified',render:'reused',display:'not_confirmed',delivery:'reference_prepared'};}catch{}
 }
 // A Library URL is only a real clickable file link, NEVER Markdown image syntax.
 if(typeof saved.url==='string'){
   const m=/^https:\/\/chatgpt\.com\/library\?file_id=(libfile[_-][A-Za-z0-9_-]+)&account_id=([A-Za-z0-9_-]+)$/.exec(saved.url);
   if(m&&m[1]===saved.id){
     const link='[打开已保存的原图]('+saved.url+')';
     return {...base,format:'library_link',draft:saved.summary+'\n图已保存；此消息未确认内联展示，可点击打开同一原图。\n'+link,link,delivery:'link_only',sendAgain:false};
   }
 }
 return {...base,format:'text',draft:saved.summary+'\n图已保存，但当前宿主未提供可核实的内联附件或链接；可在 Library 查看该原图（'+saved.name+'）。',delivery:'saved_only',sendAgain:false};
}
function reusePng(path,bytes,summary){
 if(!/^\/mnt\/data\/[a-zA-Z0-9_\u4e00-\u9fff-]+\.png$/u.test(path)||!Number.isSafeInteger(bytes)||bytes<4000)throw Error('file');
 const line='![对话脉搏风险仪表](sandbox:'+path+')';
 const link='['+path.split('/').pop()+'](sandbox:'+path+')';
 const draft=[summary,line,link].filter(Boolean).join('\n\n');
 const result={format:'png',summary,draft,line,link,path,bytes,attachmentRequired:true,deliveryState:{render:'file_created',save:'not_confirmed',delivery:'reference_prepared',display:'not_confirmed'}};
 if(!validReply(result,draft))throw Error('reply');
 return result;
}
async function compose(r,mode,read,execute){
 const {gaugeSvg,textReport,...diagnosis}=r||{};
 return {...diagnosis,...await makeDraft(r,mode,read,execute)};
}
async function makeDraft(r,mode,read,execute){
 const text=r?.textReport||'';
 const base={draft:text,format:'text',attachmentRequired:false};
 if(!r||r.path==='quiet'||r.chartState!=='ready'||mode==='text')return base;
 const failure=why=>({...base,draft:text+'\n'+why,reason:why});
 if(!['inline','png','attachment'].includes(mode))return failure('当前环境未提供图表显示方式，保留文字结果。');
 if(!r.gaugeSvg)return failure('仪表图缺失，保留文字结果。');
 const attempts=mode==='inline'?['inline','png','attachment']:mode==='png'?['png','attachment']:['attachment'];
 for(const kind of attempts){
  try{
   const src=kind==='inline'?panel(r,await read('references/pulse-card.html')):decorateDial(r);
   const data=encodeURIComponent(JSON.stringify([kind,src])).replace(/'/g,'%27');
   const out=await execute("payload='"+data+"'\n"+RENDER);
   if(!out||out.exit_code!==0)continue;
   const v=parseRenderOutput(out.output);
   const png=kind==='png', attachment=kind==='attachment';
   if(typeof v.path!=='string'||!(attachment?/^\/(?:[A-Za-z0-9_.-]+\/)*pulse-[a-z0-9_]+\.png$/:png?/^\/mnt\/data\/pulse-[a-z0-9_]+\.png$/:/^\/workspace\/pulse-[a-z0-9_]+\.html$/).test(v.path)||!Number.isSafeInteger(v.size)||v.size<(png||attachment?4000:1000))continue;
   if(attachment)return {summary:text,draft:text+'\n图已生成；尚待实际附件或已核实图片引用交付。',format:'attachment',path:v.path,bytes:v.size,attachmentRequired:true,deliveryState:{render:'file_created',save:'not_confirmed',delivery:'pending',display:'not_confirmed'}};
   if(png)return reusePng(v.path,v.size,text);
   const line='visualize'+JSON.stringify({path:v.path})+'';
   const link='';
   const parts=[text,line,link].filter(Boolean);
   const draft=parts.join('\n\n');
   const result={summary:text,draft,format:kind,path:v.path,bytes:v.size,line,link,attachmentRequired:png,deliveryState:{render:'file_created',save:'not_confirmed',delivery:'reference_prepared',display:'not_confirmed'}};
   if(validReply(result,draft))return result;
  }catch{}
 }
 return failure('图表未附上。无法完成本地渲染或文件校验，保留文字结果。');
}
function parseRenderOutput(output){
 if(typeof output!=='string'||output.length>1000000)throw Error('render output');
 const rows=output.trim().split(/\r?\n/);
 // Renderers may emit benign Fontconfig diagnostics before the final receipt.
 const last=rows.at(-1);
 const v=JSON.parse(last);
 if(!v||Array.isArray(v)||Object.keys(v).sort().join(',')!=='path,size')throw Error('receipt');
 return v;
}
function validReply(x,body){
 if(typeof body!=='string'||!x?.line||!['png','inline'].includes(x.format))return false;
 const rows=body.replace(/\r/g,'').split('\n');
 let code=false,lines=0,links=0;
 for(const row of rows){
  if(/^\s*(?:\x60{3}|~{3})/.test(row)){code=!code;continue}
  if(code)continue;
  if(row===x.line)lines++;
  if(x.link&&row===x.link)links++;
 }
 return lines===1&&(x.format!=='png'||links===1)&&!body.includes(':chatgpt-content-reference');
}

```
