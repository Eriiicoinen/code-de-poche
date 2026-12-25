// node tools/build.mjs → dist/index.html (PWA), dist/code-de-poche.html (fichier unique), icônes, manifeste, service worker
import fs from 'fs';import path from 'path';import crypto from 'crypto';import {fileURLToPath} from 'url';import {execFileSync} from 'child_process';import os from 'os';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),S=f=>path.join(R,'src',f),O=f=>path.join(R,'dist',f),rd=f=>fs.readFileSync(S(f),'utf8');
fs.mkdirSync(O(''),{recursive:true});
// Police Overpass (licence OFL), mise en cache dans src/police.css
if(!fs.existsSync(S('police.css'))){const css=await(await fetch('https://fonts.googleapis.com/css2?family=Overpass:wght@400..800&display=swap',{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'}})).text();
 const b=css.split('@font-face').filter(x=>/U\+0000-00FF/.test(x));if(!b.length)throw new Error('police introuvable');const url=b[0].match(/url\((https:[^)]+)\)/)[1];const d=Buffer.from(await(await fetch(url)).arrayBuffer());
 fs.writeFileSync(S('police.css'),`@font-face{font-family:Overpass;font-style:normal;font-weight:400 800;font-display:swap;src:url(data:font/woff2;base64,${d.toString('base64')}) format("woff2")}`);console.log('police',d.length)}
const data={};for(const t of'LCRUDAPMSE'){const f=S('content/'+t+'.json');if(fs.existsSync(f))data[t]=JSON.parse(fs.readFileSync(f,'utf8'))}
const js=c=>'<script>\n'+c.replace(/<\/script/gi,'<\\/script')+'\n</script>';
const donnees='window.DATA={\n'+Object.keys(data).map(k=>JSON.stringify(k)+':'+JSON.stringify(data[k]).replace(/</g,'\\u003c')).join(',\n')+'\n};';
const scripts=['panneaux.js','illus.js','scenes.js'].filter(f=>fs.existsSync(S(f))).map(f=>js(rd(f)));
const SITE='https://eriiicoinen.github.io/code-de-poche/'; // adresse publique, pour l'aperçu du lien dans les messageries
const apercu=`<link rel="canonical" href="${SITE}"><meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:url" content="${SITE}"><meta property="og:title" content="Code de poche : le code de la route, permis B"><meta property="og:description" content="Cours, examens blancs, panneaux et astuces. Gratuit, sans inscription, même sans réseau."><meta property="og:image" content="${SITE}partage.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
const page=pwa=>rd('index.html').replace('/*POLICE*/',()=>rd('police.css')).replace('/*CSS*/',()=>rd('app.css')).replace('<!--PWA-->',()=>pwa?'<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icone-192.png"><link rel="apple-touch-icon" href="icone-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Code de poche">'+apercu:'').replace('<!--SCRIPTS-->',()=>[js((pwa?'window.PWA=true;\n':'')+donnees),...scripts,js(rd('app.js'))].join('\n'));
const p=page(true);fs.writeFileSync(O('index.html'),p);fs.writeFileSync(O('code-de-poche.html'),page(false));
const v=crypto.createHash('sha1').update(p).digest('hex').slice(0,10);
fs.writeFileSync(O('manifest.webmanifest'),JSON.stringify({name:'Code de poche',short_name:'Code',description:'Cours, examens blancs, panneaux et astuces pour le code de la route.',lang:'fr',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#ffffff',theme_color:'#0b4ea2',icons:[{src:'icone-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icone-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icone-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,1));
fs.writeFileSync(O('sw.js'),`const C='code-de-poche-${v}',F=['./','index.html','manifest.webmanifest','icone-192.png','icone-512.png','icone-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.indexOf('code-de-poche-')===0).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const k=n.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return n}).catch(()=>caches.match('index.html'))))});
`);
for(const f of['partage.png','OFL.txt'])if(fs.existsSync(S(f)))fs.copyFileSync(S(f),O(f));
// Icônes PNG via Chrome sans interface (seulement si absentes)
const chrome=['C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f=>fs.existsSync(f));
for(const n of[180,192,512]){if(fs.existsSync(O(`icone-${n}.png`))||!chrome)continue;const t=fs.mkdtempSync(path.join(os.tmpdir(),'ico-'));const h=path.join(t,'i.html');fs.writeFileSync(h,`<body style="margin:0"><div style="width:512px;height:512px">${rd('icone.svg').replace('<svg','<svg width="512" height="512"')}</div>`);
 execFileSync(chrome,['--headless=new','--disable-gpu','--hide-scrollbars',`--user-data-dir=${path.join(t,'p')}`,'--window-size=512,512',`--force-device-scale-factor=${n/512}`,`--screenshot=${path.join(t,'o.png')}`,'file:///'+h.replace(/\\/g,'/')],{stdio:'ignore'});fs.copyFileSync(path.join(t,'o.png'),O(`icone-${n}.png`))}
console.log('dist/index.html',(p.length/1024).toFixed(0)+' Ko, version',v,', thèmes',Object.keys(data).join(''));
