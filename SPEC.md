# Code de poche — spécification commune

App autonome (PWA + fichier HTML unique) pour préparer le code de la route français (permis B). Public : débutants, sur téléphone (360 px de large et plus), hors ligne. Langue : français, vouvoiement évité dans les questions (« Je… » comme à l'examen), tutoiement interdit ailleurs → utiliser « vous ».

**Propriété intellectuelle.** Le programme officiel est public. Les livres et tests du commerce (Codes Rousseau, Ornikar, etc.) sont protégés : NE RIEN recopier ni paraphraser de près. Tous les textes, questions et dessins sont ORIGINAUX. Ne citer aucune marque.

Faits : `FACTS.md` fait foi. JavaScript : scripts classiques (pas de modules), IIFE, ES2018 (pas de `?.`, `??`, `.at()`, `replaceAll`, lookbehind), zéro dépendance, zéro réseau.

## Fichiers et propriétaires
| Fichier | Rôle |
|---|---|
| `src/codes.json` | listes fermées des codes (panneaux, voyants, icônes) — NE PAS modifier |
| `src/panneaux.js` | `window.Panneaux` |
| `src/illus.js` | `window.Illus` (voyants + icônes) |
| `src/scenes.js` | `window.Scenes` |
| `src/content/{L,C,R,U,D,A,P,M,S,E}.json` | contenu par thème |
| `src/app.js`, `src/app.css`, `src/index.html`, `tools/*` | application (chef de projet) |

Chacun n'écrit QUE ses fichiers. Fichiers temporaires : dans le scratchpad, jamais dans le projet.

## API des dessins
Toutes renvoient une chaîne `<svg …>…</svg>` autonome : `viewBox`, `role="img"`, `aria-label` SANS donner la réponse (ex. « Panneau de signalisation »), pas de width/height fixes, pas de `<style>` global, pas de police externe (`font-family="Overpass, Arial, sans-serif"`), ids de dégradés/clipPath uniques à chaque appel (compteur global). Code inconnu → SVG « ? » gris, jamais d'exception.
- `Panneaux.liste` : `[{code, nom, cat, desc, astuce?}]` ; `Panneaux.svg(ref, {label?})` où `ref` = `"CODE"` ou `"CODE:valeur"` (`"B14:50"`, `"M1:150 m"`, `"EB10:Beaulieu"`).
- `Illus.voyants` : `[{code, nom, couleur, desc, action}]` ; `Illus.voyant(code)` ; `Illus.icones` : `[{code, nom}]` ; `Illus.icone(code)`.
- `Scenes.svg(scene)` : viewBox `0 0 640 400` (toujours 16:10). Délègue à Panneaux/Illus pour les vues `panneau`, `voyant`, `icone`.

## Vocabulaire des scènes (« visuel »)
Toutes les clés sauf `v` sont facultatives. Seules ces valeurs sont permises.

### `{"v":"route", …}` — vue du conducteur à travers le pare-brise
- `lieu` : ville | campagne | autoroute | montagne | tunnel
- `temps` : jour | nuit | pluie | brouillard | neige
- `voies` : simple (double sens, 1 voie chacun) | trois (double sens, 2 voies pour moi, 1 en face) | double (2 voies dans mon sens, terre-plein) | triple (3 voies dans mon sens, terre-plein) | unique (sens unique, 2 voies) | etroite (sans marquage)
- `maVoie` : droite | milieu | gauche (défaut droite)
- `axe` : discontinue | continue | mixte-moi (discontinue de MON côté) | mixte-eux (continue de MON côté) | dissuasion | aucune — pour simple/trois : ligne qui me sépare du sens inverse ; pour double/triple/unique : ligne entre voies
- `virage` : droite | gauche ; `intersection` : true ; `passage` : true (passage piéton) ; `sol` : stop | cedez (ligne au sol) ; `travaux` : true
- `panneaux` : jusqu'à 3 refs à droite (du plus proche au plus loin ; une ref peut être un tableau `["A13b","M1:50 m"]` = même poteau, du haut vers le bas) ; `panneauxG` : idem à gauche ; `portique` : 1 à 3 refs au-dessus des voies
- `feu` : rouge | orange | vert | orange-clignotant | rouge-clignotant
- `vehicules` (max 4) : `{"t":…, "ou":…, "feux":…, "couleur":…}`
  - `t` : voiture | camion | bus | moto | scooter | velo | tracteur | trottinette | ambulance | police | camionnette | caravane
  - `ou` : devant | devant-loin | face | face-loin | gauche (voie à ma gauche, même sens) | droite (voie à ma droite) | gare-droite | gare-gauche | croise-droite (arrive de la droite à l'intersection) | croise-gauche
  - `feux` : stop | cligno-g | cligno-d | detresse | gyrophare ; `couleur` : rouge | bleu | blanc | gris | noir | jaune | vert
- `pietons` (max 3) : `{"qui": adulte|enfant|aveugle|poussette, "ou": traverse|attend-droite|attend-gauche|trottoir}`
- `agent` : face | profil | bras-leve ; `animal` : cerf | vache ; `obstacle` : ballon | arbre | vehicule-panne
- `retro` : `{"t":type de véhicule, "dist": proche|loin}` (contenu du rétroviseur intérieur) ou `"vide"`
- `tableau` : `{"vitesse":50, "voyants":["huile"], "cligno":"g|d"}` (combiné d'instruments en bas)

### `{"v":"croisement", …}` — intersection vue du dessus (je viens TOUJOURS du bas, voiture bleue « Moi »)
- `forme` : croix | T-droite (branches moi/face/droite) | T-gauche (moi/face/gauche) | T-face (moi/gauche/droite) | giratoire
- `moi` : `{"vers": gauche|droite|face, "t": …}`
- `autres` (max 3) : `{"id":"A", "de": gauche|droite|face, "vers": gauche|droite|face|moi, "t": …, "couleur": …}` ; branches nommées depuis MON point de vue ; `"de":"anneau"` permis en giratoire (déjà sur l'anneau, arrive de ma gauche)
- `signes` : `{"moi":"AB4","droite":"AB6",…}` ; `feux` : `{"moi":"vert","face":"vert","gauche":"rouge","droite":"rouge"}`
- `passages` : liste de branches avec passage piéton ; `pietons` : liste de branches où un piéton traverse
Les flèches de trajectoire sont dessinées automatiquement.

### `{"v":"dessus", …}` — route droite vue du dessus, j'avance vers la DROITE de l'image
- `voies` : simple | double | triple | unique ; `axe` : comme `route`
- `vehicules` (max 5) : `{"id":"Moi|A|B…", "t":…, "voie":1.. (1 = la plus à droite de mon sens, en bas) ou "face", "pos":0..100, "couleur":…, "cligno":"g|d", "stop":true}`
- `distances` (max 2) : `{"de":"Moi","a":"A","x":"2 secondes"}` ; `lateral` : `{"de":"Moi","a":"A","x":"1,50 m"}`
- `piste` : true (bande cyclable) ; `trottoir` : true ; `passage` : 0..100 ; `bau` : true ; `angles` : id du véhicule dont on montre les angles morts
- `parking` : bataille | epi | creneau (places le long du trottoir, `voie:"place"` pour un véhicule garé)

### `{"v":"panneau","codes":["B1"]}` (1 à 4 panneaux en grand ; tableau imbriqué = panneau + panonceau), `{"v":"voyant","codes":["huile"]}` (1 à 4), `{"v":"icone","code":"pls"}`

## Contenu : `src/content/<T>.json`
```json
{ "theme":"L",
  "lecons":[{ "id":"L-01","titre":"…","min":6,"intro":"1–2 phrases",
     "blocs":[ …], "retenir":["3 à 6 points"] }],
  "astuces":[{"id":"L-a01","genre":"memo|piege|chiffre|methode","titre":"…","x":"…"}],
  "cartes":[{"id":"L-c01","r":"recto (question courte)","v":"verso (réponse courte)"}],
  "questions":[{ "id":"L-001","lecon":"L-01","diff":1,
     "visuel":{…} ou null,
     "q":"Je peux dépasser :",
     "r":[["Oui",1],["Non",0]],
     "exp":"Explication 1 à 3 phrases : pourquoi c'est juste ET pourquoi l'autre est faux." }] }
```
- `blocs` : `{"t":"h","x":""}`, `{"t":"p","x":""}`, `{"t":"ul","x":[]}`, `{"t":"ol","x":[]}`, `{"t":"tab","tete":[],"lignes":[[]]}` (4 colonnes max, cellules courtes), `{"t":"panneaux","codes":[],"legende":""}` (le nom de chaque panneau est ajouté automatiquement), `{"t":"voyants","codes":[]}`, `{"t":"scene","scene":{…},"legende":""}`, `{"t":"astuce","x":""}`, `{"t":"attention","x":""}`, `{"t":"chiffre","n":"1,50","u":"m","x":"…"}`, `{"t":"outil","id":"distance-arret|distance-securite"}`.
- Texte : `**gras**` est le seul balisage. Pas de HTML, pas d'émoji.
- Question double (fréquente à l'examen) : `"q":"…"`, `"g":["Je peux tourner :","Je dois céder :"]` et exactement 4 réponses, A/B pour le 1er groupe, C/D pour le 2e, exactement une vraie dans chaque groupe.
- Réponses : 2 à 4, au moins une vraie, au moins une fausse. Environ 25 % des questions à plusieurs bonnes réponses. Varier la position des bonnes réponses. Pas de « toutes les réponses ».
- `diff` : 1 facile, 2 moyen, 3 piège.

### Qualité des questions
1. UNE seule interprétation possible : la question se résout avec le visuel + le texte + les règles. Si une info manque au visuel (vitesse, distance, type de route), la mettre dans le texte.
2. Le visuel doit être COHÉRENT avec la réponse (relire chaque scène). Le texte ne doit pas décrire ce que l'image montre si c'est l'objet de la question.
3. Mises en situation concrètes, distracteurs plausibles (vraies erreurs d'élèves), pas de question absurde.
4. Au moins 60 % des questions avec un visuel, en variant les vues.
5. L'explication enseigne la règle.
6. Pas de doublon ; pas de question sur un montant d'amende obscur.

Validation : `node tools/validate.mjs [T …]` doit passer sans erreur.
