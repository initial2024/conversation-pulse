'use strict';
// Offline, synthetic data only. Run after inspecting this package.
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const assert=require('node:assert/strict'), {spawnSync}=require('node:child_process');
const base=path.resolve(__dirname,'..');
const read=n=>{
 if(!/^(references|assets)\/[a-z0-9.-]+$/.test(n))throw Error('Unexpected resource path');
 return fs.readFileSync(path.join(base,n),'utf8');
};
function localFunction(name,fn){
 const code=read('references/'+name+'.md').split('\x60\x60\x60js\n')[1].split('\x60\x60\x60')[0];
 return Function(code+';return '+fn)();
}
(async()=>{
 const run=localFunction('runner','runCheck');
 const regression=localFunction('regression','regression');
 const cases=await regression(run,read);
 console.log('PASS synthetic regression:',cases.passed);
 const fixture={intent:'check',scope:'visible',current:true,chronological:true,simulation:true,
 messages:['你好','你好！','测试一下'],roles:['user','assistant','user'],topics:1,token:null,
 flags:Array(6).fill(null),behaviorReview:Array.from({length:6},()=>({state:'unknown'}))};
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'pulse-check-'));
 try{
 const p=spawnSync(process.execPath,[path.join(__dirname,'check.cjs'),'--reply','--attachment'],
 {input:JSON.stringify(fixture),encoding:'utf8',timeout:30000,env:{...process.env,PULSE_OUTPUT_DIR:folder}});
 assert.equal(p.status,0,p.stderr||'Node entry failed');
 const r=JSON.parse(p.stdout);
 assert.equal(r.counted,true);assert.equal(r.primary.encoding,'o200k_base');assert.equal(r.primary.count,5);
 assert.equal(r.data.tokens.cl,8);assert.equal(r.data.turns,1);assert.equal(r.data.token,null);
 assert.deepEqual(r.data.flags,fixture.flags);assert.equal(r.focus.coverage,20);
 console.log('PASS synthetic o200k_base=5 cl100k_base=8 paired=1 unknown=6/6 coverage=20%');
 assert.equal(r.format,'attachment','PNG unavailable: check python3, CairoSVG or librsvg/gdk-pixbuf and fonts');
 assert.equal(path.dirname(r.path),folder);
 const b=fs.readFileSync(r.path);
 assert.equal(b.length,r.bytes);assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(b.readUInt32BE(16),840);assert.equal(b.readUInt32BE(20),960);
 assert.equal(b.subarray(-8).toString('hex'),'49454e44ae426082');
 if(process.argv.includes('--keep-png')){
 const dest=path.resolve('pulse-synthetic.png');
 fs.writeFileSync(dest,b,{flag:'wx',mode:0o600});console.log('Synthetic PNG only:',dest);
 }
 console.log('PASS PNG 840x960 bytes='+b.length+'; host installation, trigger and delivery are untested.');
 }finally{fs.rmSync(folder,{force:true,recursive:true})}
})().catch(e=>{console.error(e.message);process.exitCode=1});
