// petit pilote CDP : import {ouvrir} from './cdp.mjs'
import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import os from 'os';
export async function ouvrir({w=390,h=844,mobile=true,dark=false}={}){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cdp-'));
 const exe=['C:/Program Files/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome'].find(f=>fs.existsSync(f));const p=spawn(exe,['--headless=new','--disable-gpu','--no-first-run','--hide-scrollbars','--allow-file-access-from-files',`--user-data-dir=${dir}`,'--remote-debugging-port=0','about:blank'],{stdio:'ignore'});
 let t;for(let i=0;i<100;i++){try{const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');if(t)break}catch{}await new Promise(r=>setTimeout(r,100))}
 if(!t)throw new Error('Chrome ne répond pas');
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const at={},err=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&at[d.id]){at[d.id](d);delete at[d.id]}if(d.method==='Runtime.exceptionThrown')err.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')err.push(JSON.stringify(d.params.args.map(a=>a.value)))};
 let ferme=false;ws.onclose=()=>{ferme=true;for(const i in at)at[i]({error:'connexion fermée',result:{exceptionDetails:{text:'connexion fermée'}}})};
 const cmd=(method,params={})=>new Promise(r=>{if(ferme)return r({result:{exceptionDetails:{text:'connexion fermée'}}});const i=++id;at[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 await cmd('Page.enable');await cmd('Runtime.enable');
 const taille=(w,h,mobile=true)=>cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1.5,mobile});
 await taille(w,h,mobile);await cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:dark?'dark':'light'}]});
 const dodo=ms=>new Promise(r=>setTimeout(r,ms));
 const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description||'eval');return r.result.result.value};
 return{cmd,ev,err,taille,dodo,theme:d=>cmd('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:d?'dark':'light'}]}),aller:async u=>{await cmd('Page.navigate',{url:u});await dodo(900)},
  photo:async(f,full)=>{const o={format:'png'};if(full){const m=await cmd('Page.getLayoutMetrics');const c=m.result.cssContentSize;o.clip={x:0,y:0,width:c.width,height:Math.min(c.height,full===true?5000:full),scale:1};o.captureBeyondViewport=true}const r=await cmd('Page.captureScreenshot',o);fs.writeFileSync(f,Buffer.from(r.result.data,'base64'))},
  fin:async()=>{await cmd('Browser.close').catch(()=>{});p.kill()}}}
