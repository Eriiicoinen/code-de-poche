# Les Bousquetaires

*Un code pour tous, tous pour le code !*

Application autonome pour préparer le code de la route français (permis B). On avance sur un parcours de 12 étapes : une idée, une image, une question, puis un duel. S'y ajoutent des examens blancs, un mémo des panneaux et une révision espacée. Contenu, questions et dessins originaux, sur le programme officiel des 10 thèmes. Aucune affiliation avec un éditeur ou une auto-école.

**Application : https://eriiicoinen.github.io/code-de-poche/**

Malgré les vérifications, une erreur reste possible : en cas de doute, le Code de la route et service-public.gouv.fr font foi.

## Ce que produit le dossier `dist/`
- `index.html` + `manifest.webmanifest` + `sw.js` + icônes : application web installable (Android, iPhone, ordinateur), utilisable sans réseau. À déposer telle quelle sur n'importe quel hébergement **https**.
- `code-de-poche.html` : la même application en un seul fichier, à ouvrir dans un navigateur.

Sur iPhone, un fichier HTML reçu par message s'ouvre en simple aperçu, sans JavaScript : passer par la version hébergée.

## Commandes (Node 20 ou plus, Chrome pour les tests et les icônes)
    node tools/validate.mjs   # contrôle tout le contenu et tous les dessins
    node tools/build.mjs      # fabrique dist/
    node tools/test.mjs       # joue un examen complet sur un téléphone simulé

## Organisation
- `FACTS.md` : règles et chiffres de référence, avec leur source. À relire à chaque changement de réglementation.
- `SPEC.md` : format du contenu et vocabulaire des scènes.
- `src/content/*.json` : leçons, questions, astuces, cartes. Garder les identifiants, ainsi que la clé `code-de-poche-1` et le nom du dépôt (ancien nom de l'application) : la progression des utilisateurs y est rattachée.
- `src/panneaux.js`, `src/illus.js`, `src/scenes.js`, `src/carte.js` (parcours et mascotte) : dessins SVG générés par le code.
- `src/app.js`, `src/app.css` : application.

Chaque envoi sur la branche `main` met en ligne le dossier `dist/` (GitHub Pages) : lancer `build` avant.

Polices Lexend et Overpass, licence SIL Open Font License (`src/OFL.txt`).
