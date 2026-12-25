import fs from 'fs';import path from 'path';import vm from 'vm';import {fileURLToPath} from 'url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const codes=JSON.parse(fs.readFileSync(path.join(root,'src/codes.json'),'utf8'));
const P=new Set(Object.values(codes.panneaux).flat()),V=new Set(codes.voyants),I=new Set(codes.icones);
let err=[],warn=[];let ctx='';const E=m=>err.push(ctx+' : '+m),W=m=>warn.push(ctx+' : '+m);
const inn=(v,l,n)=>{if(v!==undefined&&!l.includes(v))E(`${n}="${JSON.stringify(v)}" non permis`)};
const T=['voiture','camion','bus','moto','scooter','velo','tracteur','trottinette','ambulance','police','camionnette','caravane'];
const COL=['rouge','bleu','blanc','gris','noir','jaune','vert'];const AXE=['discontinue','continue','mixte-moi','mixte-eux','dissuasion','aucune'];
const ref=r=>{if(Array.isArray(r))return r.forEach(ref);if(typeof r!=='string')return E('ref panneau invalide '+JSON.stringify(r));const c=r.split(':')[0];if(!P.has(c))E('panneau inconnu '+c)};
const keys=(o,l,n)=>{for(const k of Object.keys(o))if(!l.includes(k))E(`clé "${k}" inconnue dans ${n}`)};
const arr=(a,max,n)=>{if(a===undefined)return[];if(!Array.isArray(a)){E(n+' doit être un tableau');return[]}if(a.length>max)E(`${n} : ${max} max`);return a};
function scene(s){if(!s||typeof s!=='object')return E('scène invalide');
 if(s.v==='route'){keys(s,['v','lieu','temps','voies','maVoie','axe','virage','intersection','passage','sol','travaux','panneaux','panneauxG','portique','feu','vehicules','pietons','agent','animal','obstacle','retro','tableau'],'route');
  inn(s.lieu,['ville','campagne','autoroute','montagne','tunnel'],'lieu');inn(s.temps,['jour','nuit','pluie','brouillard','neige'],'temps');inn(s.voies,['simple','trois','double','triple','unique','etroite'],'voies');inn(s.maVoie,['droite','milieu','gauche'],'maVoie');inn(s.axe,AXE,'axe');inn(s.virage,['droite','gauche'],'virage');inn(s.sol,['stop','cedez'],'sol');
  arr(s.panneaux,3,'panneaux').forEach(ref);arr(s.panneauxG,3,'panneauxG').forEach(ref);arr(s.portique,3,'portique').forEach(ref);
  inn(s.feu,['rouge','orange','vert','orange-clignotant','rouge-clignotant'],'feu');
  arr(s.vehicules,4,'vehicules').forEach(v=>{keys(v,['t','ou','feux','couleur'],'vehicule');inn(v.t,T,'t');if(!v.ou)E('vehicule sans ou');inn(v.ou,['devant','devant-loin','face','face-loin','gauche','droite','gare-droite','gare-gauche','croise-droite','croise-gauche'],'ou');inn(v.feux,['stop','cligno-g','cligno-d','detresse','gyrophare'],'feux');inn(v.couleur,COL,'couleur')});
  arr(s.pietons,3,'pietons').forEach(p=>{inn(p.qui,['adulte','enfant','aveugle','poussette'],'qui');inn(p.ou,['traverse','attend-droite','attend-gauche','trottoir'],'ou')});
  inn(s.agent,['face','profil','bras-leve'],'agent');inn(s.animal,['cerf','vache'],'animal');inn(s.obstacle,['ballon','arbre','vehicule-panne'],'obstacle');
  if(s.retro!==undefined&&s.retro!=='vide'){inn(s.retro.t,T,'retro.t');inn(s.retro.dist,['proche','loin'],'retro.dist')}
  if(s.tableau){keys(s.tableau,['vitesse','voyants','cligno'],'tableau');arr(s.tableau.voyants,4,'voyants').forEach(c=>V.has(c)||E('voyant inconnu '+c));inn(s.tableau.cligno,['g','d'],'cligno')}
 }else if(s.v==='croisement'){keys(s,['v','forme','moi','autres','signes','feux','passages','pietons'],'croisement');const B=['moi','gauche','droite','face'];
  inn(s.forme,['croix','T-droite','T-gauche','T-face','giratoire'],'forme');const br={'T-droite':['moi','face','droite'],'T-gauche':['moi','face','gauche'],'T-face':['moi','gauche','droite']}[s.forme]||B;
  if(s.moi){keys(s.moi,['vers','t'],'moi');inn(s.moi.vers,br.filter(x=>x!=='moi'),'moi.vers');inn(s.moi.t,T,'moi.t')}
  arr(s.autres,3,'autres').forEach(a=>{keys(a,['id','de','vers','t','couleur'],'autre');if(!a.id)E('autre sans id');inn(a.de,s.forme==='giratoire'?[...br,'anneau']:br.filter(x=>x!=='moi'),'de');inn(a.vers,br,'vers');if(a.de===a.vers)E('de = vers');inn(a.t,T,'t');inn(a.couleur,COL,'couleur')});
  for(const[k,v]of Object.entries(s.signes||{})){inn(k,br,'signes');ref(v)}for(const[k,v]of Object.entries(s.feux||{})){inn(k,br,'feux');inn(v,['rouge','orange','vert','orange-clignotant'],'feu')}
  arr(s.passages,4,'passages').forEach(x=>inn(x,br,'passages'));arr(s.pietons,4,'pietons').forEach(x=>inn(x,br,'pietons'));
 }else if(s.v==='dessus'){keys(s,['v','voies','axe','vehicules','distances','lateral','piste','trottoir','passage','bau','angles','parking'],'dessus');inn(s.voies,['simple','double','triple','unique'],'voies');inn(s.axe,AXE,'axe');
  const ids=arr(s.vehicules,5,'vehicules').map(v=>{keys(v,['id','t','voie','pos','couleur','cligno','stop'],'vehicule');inn(v.t,T,'t');inn(v.voie,[1,2,3,'face','place'],'voie');if(typeof v.pos!=='number'||v.pos<0||v.pos>100)E('pos 0..100');inn(v.couleur,COL,'couleur');inn(v.cligno,['g','d'],'cligno');return v.id});
  const d=x=>{if(!ids.includes(x.de)||!ids.includes(x.a)||!x.x)E('distance invalide')};arr(s.distances,2,'distances').forEach(d);if(s.lateral)d(s.lateral);if(s.angles&&!ids.includes(s.angles))E('angles : id inconnu');inn(s.parking,['bataille','epi','creneau'],'parking');
 }else if(s.v==='panneau'){if(!Array.isArray(s.codes)||!s.codes.length||s.codes.length>4)E('codes 1..4');else s.codes.forEach(ref)}
 else if(s.v==='voyant'){if(!Array.isArray(s.codes)||!s.codes.length||s.codes.length>4)E('codes 1..4');else s.codes.forEach(c=>V.has(c)||E('voyant inconnu '+c))}
 else if(s.v==='icone'){if(!I.has(s.code))E('icône inconnue '+s.code)}
 else E('vue inconnue '+s.v)}
const txt=(s,n)=>{if(typeof s!=='string'||!s.trim())return E(n+' vide');if(/[<>]/.test(s)&&/<[a-z/]/i.test(s))E(n+' contient du HTML');if((s.match(/\*\*/g)||[]).length%2)E(n+' gras non fermé');if(/rousseau|ornikar/i.test(s))E(n+' cite une marque')};
const args=process.argv.slice(2);const themes=(args.length?args:['L','C','R','U','D','A','P','M','S','E']);const seen=new Set();let tot=0;
for(const t of themes){ctx=t;const f=path.join(root,'src/content',t+'.json');if(!fs.existsSync(f)){E('fichier absent');continue}let d;try{d=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){E('JSON invalide '+e.message);continue}
 if(d.theme!==t)E('theme');const id=(i,re)=>{if(!re.test(i))E('id '+i);if(seen.has(i))E('id en double '+i);seen.add(i)};const L=new Set();
 for(const l of d.lecons||[]){ctx=l.id;id(l.id,new RegExp(`^${t}-\\d\\d$`));L.add(l.id);txt(l.titre,'titre');txt(l.intro,'intro');if(!(l.min>0))E('min');if(!Array.isArray(l.retenir)||l.retenir.length<3)E('retenir ≥ 3');else l.retenir.forEach(x=>txt(x,'retenir'));if(!(l.blocs||[]).length)E('blocs');
  for(const b of l.blocs||[]){if(['h','p','astuce','attention'].includes(b.t))txt(b.x,b.t);else if(b.t==='ul'||b.t==='ol')(Array.isArray(b.x)?b.x:[E('liste')]).forEach(x=>txt(x,'li'));else if(b.t==='tab'){if(b.img&&(b.img.length!==b.lignes.length||b.img.some(x=>x&&!/^[pvil]:[\w-]+$/.test(x))))E('images du tableau');if(!b.tete||b.tete.length>4||b.lignes.some(r=>r.length!==b.tete.length))E('tableau')}else if(b.t==='panneaux')b.codes.forEach(ref);else if(b.t==='voyants')b.codes.forEach(c=>V.has(c)||E('voyant '+c));else if(b.t==='scene')scene(b.scene);else if(b.t==='chiffre'){txt(String(b.n),'n');txt(b.x,'x')}else if(b.t==='outil')inn(b.id,['distance-arret','distance-securite'],'outil');else E('bloc inconnu '+b.t)}}
 for(const a of d.astuces||[]){ctx=a.id;id(a.id,new RegExp(`^${t}-a\\d\\d$`));inn(a.genre,['memo','piege','chiffre','methode'],'genre');txt(a.titre,'titre');txt(a.x,'x')}
 for(const c of d.cartes||[]){ctx=c.id;id(c.id,new RegExp(`^${t}-c\\d\\d$`));txt(c.r,'r');txt(c.v,'v')}
 const pos=[0,0,0,0];let multi=0,vis=0;const qs=new Set();
 for(const q of d.questions||[]){ctx=q.id;id(q.id,new RegExp(`^${t}-\\d\\d\\d$`));if(!L.has(q.lecon))E('leçon inconnue '+q.lecon);inn(q.diff,[1,2,3],'diff');txt(q.q,'q');txt(q.exp,'exp');keys(q,['id','lecon','diff','visuel','q','g','r','exp'],'question');
  if(q.visuel){vis++;scene(q.visuel)}if(!Array.isArray(q.r)||q.r.length<2||q.r.length>4){E('2 à 4 réponses');continue}q.r.forEach((r,i)=>{txt(r[0],'réponse');if(r[1]!==0&&r[1]!==1)E('réponse 0/1');if(r[1])pos[i]++});
  const n=q.r.filter(r=>r[1]).length;if(!n||n===q.r.length)E('au moins une vraie et une fausse');if(n>1)multi++;if(new Set(q.r.map(r=>r[0])).size!==q.r.length&&!q.g)E('réponses en double');
  if(q.g){if(q.g.length!==2||q.r.length!==4||q.r[0][1]+q.r[1][1]!==1||q.r[2][1]+q.r[3][1]!==1)E('question double mal formée')}
  const k=JSON.stringify([q.q,q.g,q.visuel,q.r.map(r=>r[0])]);if(qs.has(k))E('question en double');qs.add(k)}
 ctx=t;const n=(d.questions||[]).length;tot+=n;console.log(`${t}: ${(d.lecons||[]).length} leçons, ${n} questions (${multi} multi, ${vis} visuels), ${(d.astuces||[]).length} astuces, ${(d.cartes||[]).length} cartes, positions ${pos.join('/')}`);
 if(n&&vis/n<.6)W('moins de 60 % de visuels');}
console.log('Total questions',tot);
// dessins
for(const[f,g]of[['panneaux.js','Panneaux'],['illus.js','Illus'],['scenes.js','Scenes']]){ctx=f;const p=path.join(root,'src',f);if(!fs.existsSync(p)){if(!args.length)W('absent');continue}}
if(!args.length){try{const w={};w.window=w;vm.createContext(w);for(const f of['panneaux.js','illus.js','scenes.js']){const p=path.join(root,'src',f);if(fs.existsSync(p))vm.runInContext(fs.readFileSync(p,'utf8'),w,{filename:f})}
 ctx='dessins';if(w.Panneaux){const h=new Set(w.Panneaux.liste.map(x=>x.code));for(const c of P)if(!h.has(c))E('Panneaux.liste sans '+c)}
 if(w.Illus){const h=new Set(w.Illus.voyants.map(x=>x.code)),i=new Set(w.Illus.icones.map(x=>x.code));for(const c of V)if(!h.has(c))E('voyant non dessiné '+c);for(const c of I)if(!i.has(c))E('icône non dessinée '+c)}
 if(w.Scenes)for(const t of themes){const f=path.join(root,'src/content',t+'.json');if(!fs.existsSync(f))continue;const d=JSON.parse(fs.readFileSync(f,'utf8'));const all=[...d.questions.filter(q=>q.visuel).map(q=>[q.id,q.visuel]),...d.lecons.flatMap(l=>l.blocs.filter(b=>b.t==='scene').map(b=>[l.id,b.scene]))];for(const[i,s]of all){ctx=i;try{const o=w.Scenes.svg(s);if(!/^<svg/.test(o)||/undefined|NaN/.test(o))E('SVG douteux')}catch(e){E('scène plante '+e.message)}}}
}catch(e){ctx='dessins';E(e.message)}}
if(warn.length)console.log('AVERTISSEMENTS\n'+warn.join('\n'));if(err.length){console.log(`\n${err.length} ERREURS\n`+err.slice(0,80).join('\n'));process.exit(1)}console.log('OK');
