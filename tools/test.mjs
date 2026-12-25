// Joue l'application sur un téléphone simulé. Cinq parties indépendantes, lancées en parallèle : ~10 s.
import {ouvrir} from './lib/chrome.mjs';import path from 'path';import {pathToFileURL} from 'url';import http from 'http';import fs from 'fs';
const page=pathToFileURL(path.join(import.meta.dirname,'..','dist','code-de-poche.html')).href;let ko=0;
const partie=async(nom,f)=>{const L=[],T=(n,c,x)=>{if(!c)ko++;L.push((c?'ok   ':'KO   ')+n+(x===undefined||x===''?'':' : '+x))};const b=await ouvrir();try{await b.aller(page);await f(b,T);T('aucune erreur JavaScript',!b.err.length,b.err.join('\n'))}catch(e){T(nom+' interrompu',false,e.message)}await b.fin();console.log('— '+nom+'\n'+L.join('\n'))};
// attend une condition au lieu de dormir un temps fixe
const att=async(b,c,ms=4000)=>{const t=Date.now();while(Date.now()-t<ms){if(await b.ev(`!!(${c})`))return true;await b.dodo(25)}return false};
const clic=async(b,s)=>{if(!await att(b,`document.querySelector('${s}')`))throw new Error('introuvable '+s);await b.ev(`document.querySelector('${s}').click()`)};
const joue=(b,j)=>b.ev(`(()=>{const s=JSON.parse(localStorage.getItem('code-de-poche-1')).encours,q=CodeDePoche.question(s.ids[s.i]);const bons=q.r.map((x,i)=>x[1]?i:-1).filter(i=>i>=0);let c=bons;if(!${j}){c=q.g?[1-bons[0],bons[1]]:[q.r.findIndex(x=>!x[1])]}c.forEach(i=>document.querySelector('.rep[data-v="'+i+'"]').click());const v=document.querySelector('[data-a=valider]');if(v.disabled)return 'bloqué '+q.id;v.click();return s.i})()`);

await Promise.all([
partie('Séries',async(b,T)=>{const r=JSON.parse(await b.ev(`(()=>{const C=CodeDePoche,n=C.nbExamens(),vus={},o={n,tailles:[],doubles:0,paires:0,alea:0,pan:0};for(let i=1;i<=n;i++){const e=C.examenFixe(i);o.tailles.push(new Set(e).size);e.forEach(x=>{if(vus[x])o.doubles++;vus[x]=1});C.PROCHES.forEach(p=>{if(e.includes(p[0])&&e.includes(p[1]))o.paires++})}
for(let i=0;i<300;i++){const e=C.examenAlea();if(new Set(e).size!==40||C.PROCHES.some(p=>e.includes(p[0])&&e.includes(p[1])))o.alea++}
Panneaux.liste.forEach(p=>['pn:','ps:'].forEach(k=>{const q=C.question(k+p.code);if(!q||q.r.length!==4||q.r.filter(x=>x[1]).length!==1||(k==='pn:'&&new Set(q.r.map(x=>x[0])).size!==4))o.pan++}));Illus.voyants.forEach(v=>{const q=C.question('vn:'+v.code);if(!q||q.r.length!==4)o.pan++});return JSON.stringify(o)})()`));
 T(r.n+' examens de 40 questions',r.tailles.every(x=>x===40));T('aucune question répétée entre examens',!r.doubles);T('aucun couple de questions proches',!r.paires);T('300 examens au hasard',!r.alea);T('quiz panneaux et voyants',!r.pan);
 T('fusion de deux progressions',await b.ev(`(()=>{const f=CodeDePoche.fusion,v=o=>Object.assign({v:1,raz:0,maj:1,q:{},lecons:{},exams:[],jours:{},reg:{},encours:null},o);const m=f(v({maj:5,q:{a:{n:3}},exams:[{ts:1}],jours:{x:4}}),v({maj:9,q:{a:{n:2},b:{n:1}},exams:[{ts:2}],jours:{x:2}}));return m.q.a.n===3&&!!m.q.b&&m.exams.length===2&&m.jours.x===4&&f(v({raz:9}),v({maj:99,q:{a:{n:1}}})).q.a===undefined})()`))}),
partie('Examen complet',async(b,T)=>{await b.ev("location.hash='tests'");await clic(b,'[data-a=examen][data-v="1"]');await att(b,"document.querySelector('.lecteur')");
 for(let i=0;i<10;i++){const x=await joue(b,true);if(x!==i){T('question '+i,false,x);break}}T('aucune correction pendant l’examen',!(await b.ev("document.querySelector('.exp')")));
 await b.cmd('Page.reload');await b.dodo(300);await att(b,"document.querySelector('.lecteur h1 b')");T('reprise après rechargement',(await b.ev("document.querySelector('.lecteur h1 b').textContent"))==='11/40');
 await clic(b,'[data-a=quitter]');await clic(b,'[data-a=sortir]');await clic(b,'[data-a=reprendre]');await att(b,"document.querySelector('.lecteur')");for(let i=10;i<40;i++)await joue(b,i<36);await att(b,"document.querySelector('.score b')");
 T('score 36/40, réussi',(await b.ev("document.querySelector('.score.recu b').textContent"))==='36/40');T('4 fautes à refaire',/4/.test(await b.ev("document.querySelector('[data-a=refaire]').textContent")));
 await clic(b,'[data-a=refaire]');await att(b,"document.querySelector('.lecteur')");await joue(b,true);T('correction immédiate',await att(b,"document.querySelector('.exp.ok')"));await clic(b,'.exp a');T('lien vers la leçon',await att(b,"/^#lecon-/.test(location.hash)&&document.querySelector('.lecon')"));
 await b.ev("location.hash='accueil'");T('reprise à la question 2',await att(b,"/2\\/4/.test((document.querySelector('[data-a=reprendre]')||{}).textContent)"));
 await b.ev("location.hash='tests'");await clic(b,'[data-a=express]');await att(b,"document.querySelector('.lecteur')");await b.ev("(()=>{const n=Date.now;Date.now=()=>n()+60000})()");T('temps écoulé : validation automatique',await att(b,"document.querySelector('.exp.ko')"))}),
partie('Pages à 320 px',async(b,T)=>{await b.taille(320,568);const r=JSON.parse(await b.ev(`(async()=>{const o=[],p=['accueil','cours','tests','panneaux','astuces','chiffres','outils','jour-j','cartes-tout','cartes-panneaux','suivi'].concat('LCRUDAPMSE'.split('').map(k=>'cours-'+k),Object.keys(CodeDePoche.LECON).map(i=>'lecon-'+i));for(const h of p){location.hash=h;await new Promise(r=>addEventListener('hashchange',()=>requestAnimationFrame(r),{once:true}));if(document.documentElement.scrollWidth>320)o.push(h+' '+document.documentElement.scrollWidth+' px');if(/undefined|NaN/.test(document.querySelector('#vue').textContent))o.push(h+' texte')}return JSON.stringify([p.length,o])})()`));T(r[0]+' pages sans débordement',!r[1].length,r[1].join(', '))}),
partie('Hors ligne',async(b,T)=>{
 const dist=path.join(import.meta.dirname,'..','dist'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
 const srv=http.createServer((q,r)=>{let n=decodeURIComponent(new URL(q.url,'http://x').pathname).slice(1)||'index.html';const f=path.join(dist,path.basename(n));if(!fs.existsSync(f)){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});r.end(fs.readFileSync(f))});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const u='http://localhost:'+srv.address().port+'/';
 try{await b.aller(u);T('service worker actif',await att(b,'navigator.serviceWorker.controller',8000));
  const m=await b.cmd('Page.getAppManifest');T('manifeste lu sans erreur',m.result&&/manifest/.test(m.result.url)&&!(m.result.errors||[]).length,JSON.stringify(m.result&&m.result.errors));
  const ins=await b.cmd('Page.getInstallabilityErrors');T('installable',ins.result&&!(ins.result.installabilityErrors||[]).length,((ins.result||{}).installabilityErrors||[]).map(x=>x.errorId).join());
 T('bouton de partage : adresse exacte',await b.ev(`(async()=>{let v;navigator.share=async o=>{v=o.url};document.querySelector('[data-a=partager]').click();await 0;return v===location.origin+'/'})()`));
 }finally{srv.closeAllConnections();await new Promise(r=>srv.close(r))}
 T('serveur bien coupé',!(await fetch(u.replace('localhost','127.0.0.1')).then(()=>true,()=>false)));
 await b.cmd('Page.reload');await b.dodo(400);T('accueil sans réseau',await att(b,"document.querySelector('.accueil h1')"));
 await b.ev("location.hash='tests'");await clic(b,'[data-a=examen][data-v="1"]');T('examen sans réseau',await att(b,"document.querySelector('.lecteur svg')"))}),
partie('Synchronisation',async(b,T)=>{
 // fausse base claude.ai : un seul document, gardé en mémoire
 await b.cmd('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const s=o=>JSON.stringify(Object.assign({v:1,raz:0,maj:1,q:{},lecons:{},exams:[],jours:{},coches:{},reg:{},encours:null},o));window.__s=s;window.__base={j:s({q:{'L-001':{b:1,n:1,o:1,d:0,l:1}}}),maj:1};window.__ecrits=0;const ref={get:async()=>({exists:!!window.__base,data:()=>window.__base,metadata:{fromCache:false}}),set:async v=>{window.__ecrits++;window.__base=v}};window.claude={use:async n=>n==='user'?{id:async()=>'u1'}:n==='db'?{doc:p=>{window.__chemin=p;return ref}}:null}})()`});
 await b.cmd('Page.reload');await b.dodo(300);const loc="JSON.parse(localStorage.getItem('code-de-poche-1')||'{\"q\":{}}').q",dis='JSON.parse(__base.j).q';
 T('progression distante reçue',await att(b,`${loc}['L-001']`));T('chemin privé',(await b.ev('__chemin'))==='data/users/u1/progression');
 await b.dodo(3300);T('pas d’écriture sans changement réel',(await b.ev('__ecrits'))<=1);
 await b.ev(`__base={j:__s({maj:2,q:{'L-001':{b:1,n:1,o:1,d:0,l:1},'C-001':{b:1,n:1,o:1,d:0,l:1}}}),maj:2}`); // un autre téléphone écrit
 await b.ev("location.hash='tests'");await clic(b,'[data-a=examen][data-v="1"]');await att(b,"document.querySelector('.lecteur')");
 await clic(b,'[data-a=quitter]');await clic(b,'[data-a=sortir]');T('écriture après activité',await att(b,'JSON.parse(__base.j).encours',6000));
 T('rien de perdu entre deux appareils',await b.ev(`!!(${dis}['L-001']&&${dis}['C-001']&&${loc}['C-001'])`))})
]);
console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON');process.exit(ko?1:0);
