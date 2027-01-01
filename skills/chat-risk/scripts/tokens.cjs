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
function fromFiles(){
 const path=require('node:path'),fs=require('node:fs');
 const load=name=>fs.readFileSync(path.join(__dirname,'../assets/'+name+'.txt'),'ascii').trim();
 return makePair(load('o1')+load('o2')+load('o3'),load('cl'));
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={makePair,makeCounter,fromFiles};
 if(require.main===module){
  try{
   const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
   const pair=fromFiles();
   const tokens=pair(input);
   console.log(JSON.stringify({messages:input.length,...tokens,min:Math.min(tokens.o,tokens.cl),max:Math.max(tokens.o,tokens.cl)}));
  }catch{console.error('分词失败，请检查输入文本数组及内置词表。');process.exitCode=1}
 }
}
