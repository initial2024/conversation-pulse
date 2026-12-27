'use strict';
const fs=require('node:fs'),path=require('node:path');
function read(n){return fs.readFileSync(path.join(__dirname,'..',n),'utf8')}
async function composeReply(result,mode){
 try{
  const code=read('references/delivery.md').split('\x60\x60\x60js\n')[1].split('\x60\x60\x60')[0];
  const build=Function(code+';return compose')();
  return await build(result,result.retryPng&&mode==='inline'?'png':mode,read,source=>{
   const p=require('node:child_process').spawnSync('python3',['-'],{input:source,encoding:'utf8',timeout:10000});
   return {exit_code:p.status,output:p.stdout}
  });
 }catch{const {gaugeSvg,textReport,...diagnosis}=result;return {...diagnosis,format:'text',draft:(result.textReport||'')+'\n图表交付组件不可用，保留文字结果。'}}
}
module.exports=composeReply;
