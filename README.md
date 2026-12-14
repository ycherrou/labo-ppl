# Labo PPL

Recueil animé pour préparer la PPL au Maroc, du premier jour à l'examen.

**Site en ligne : https://ycherrou.github.io/labo-ppl/**
72 simulateurs interactifs (2D et 3D) répartis en 13 rubriques, avec formules, points à retenir, QCM corrigés et examen blanc.

Le site tient en une seule page statique : pas de serveur, pas de base de données, pas de compte, pas de traceur.
La progression de chaque visiteur (curseurs, cases cochées du parcours) est gardée dans son propre navigateur (localStorage).

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `index.html` | Le site complet (HTML, CSS et JavaScript dans un seul fichier) |
| `three.min.js` | Bibliothèque 3D three.js r128, embarquée pour ne dépendre d'aucun CDN |
| `LICENSE-three.txt` | Licence MIT de three.js, à garder avec `three.min.js` |
| `source/` | Les sources découpées par rubrique et le script de construction |

## Mettre le site en ligne

Il suffit d'héberger `index.html`, `three.min.js` et `LICENSE-three.txt` dans le même dossier, sur n'importe quel hébergeur de fichiers statiques. Le dossier `source/` est facultatif en ligne.

**Netlify Drop (le plus rapide, gratuit)**
1. Ouvre https://app.netlify.com/drop
2. Glisse-dépose le dossier `labo-ppl`.
3. Netlify donne une adresse publique en quelques secondes ; tu peux la renommer ou brancher ton propre nom de domaine.

**GitHub Pages (gratuit, avec historique des versions)**
1. Crée un dépôt public sur GitHub, par exemple `labo-ppl`.
2. Envoie-y `index.html`, `three.min.js` et `LICENSE-three.txt` (bouton *Add file > Upload files*).
3. Dans *Settings > Pages*, choisis *Deploy from a branch*, branche `main`, dossier `/ (root)`.
4. Le site est publié à l'adresse `https://<ton-compte>.github.io/labo-ppl/`.

**Autres options** : Cloudflare Pages, Vercel, OVH, un hébergement mutualisé ou un serveur Nginx/Apache : copie simplement les fichiers à la racine du site. Aucune configuration particulière n'est nécessaire.

**Tester en local** : double-clique sur `index.html`, ou lance un petit serveur :

```
cd labo-ppl
python3 -m http.server 8000
```

puis ouvre http://localhost:8000

## Ressources externes

- **Polices** Barlow et Barlow Condensed, chargées depuis Google Fonts. Sans connexion, le site utilise la police système.
- Aucune autre ressource externe : three.js est embarqué.

## Liens directs vers un simulateur

Chaque simulateur a sa propre ancre, pratique pour partager un lien précis ou l'intégrer à un cours :
`https://ycherrou.github.io/labo-ppl/#forces`, `https://ycherrou.github.io/labo-ppl/#vmc`, etc. Sans ancre, le site s'ouvre sur « Ton parcours PPL ».

| Rubrique | Simulateurs (ancre) |
|---|---|
| Débuter | L'avion (`#avion`) · Les trois axes (`#axes`) · Le tableau de bord (`#tableau`) · Ton parcours PPL (`#parcours`) |
| Réglementation | Suis-je en VMC ? (`#vmc`) · Espaces aériens (`#espaces`) · Niveaux de croisière (`#niveaux`) · Hauteurs minimales (`#hauteurs`) · Zones P, R, D (`#zones`) · Plan de vol (`#pdv`) · Météo qui se dégrade (`#degradation`) · Signaux (`#signaux`) · Transpondeur et interception (`#transpondeur`) · Priorités de passage (`#priorites`) · Jour et nuit (`#jour`) |
| Aéronef | Moteur et magnétos (`#moteur4t`) · Carburateur (`#carbu`) · Circuits électrique et carburant (`#circuits`) |
| Instruments | Pitot-statique (`#pitot`) · Anémomètre (`#anemo`) · Altimètre (`#altim`) · Variomètre (`#vario`) · Gyroscope (`#gyro`) · Instruments gyroscopiques (`#gyroinst`) · Compas et bille (`#compas`) · Instruments moteur (`#instmot`) |
| Mécanique du vol | Forces en vol (`#forces`) · Profil et polaire (`#polaire`) · Courbes de puissance (`#puissance`) · Centrage et stabilité (`#stabilite`) · Effets moteur (`#moteur`) · Vrille (`#vrille`) · Effet de sol (`#effetsol`) · Turbulence de sillage (`#sillage`) · Compensateur (trim) (`#trim`) |
| Performances | Masse et centrage (`#centrage`) · Décollage et atterrissage (`#distances`) · Lire un abaque (`#abaque`) · Carburant et réserves (`#carburant`) · Vitesses Vi, Vp, Vs (`#vitesses`) |
| Facteurs humains | Hypoxie (`#hypoxie`) · Oreille interne (`#oreille`) · Illusions visuelles (`#illusions`) · Voir et éviter (`#collision`) |
| Météo | Calages altimétriques (`#altimetrie`) · Convection et foehn (`#thermo`) · Décodeur METAR et TAF (`#metar`) · Pression et vent (`#isobares`) · Fronts (`#fronts`) · Brises et vents locaux (`#brises`) · Brouillards (`#brouillard`) · Orages (`#orage`) |
| Navigation | Triangle des vitesses (`#triangle`) · Vent de travers (`#travers`) · Cap vrai → cap compas (`#caps`) · VOR (`#vor`) · Lire une carte (`#carte`) · Log de navigation (`#lognav`) · Règle du 1 sur 60 (`#un60`) · ADF et NDB (`#adf`) |
| Procédures | Lire une carte VAC (`#vac`) · Tour de piste 3D (`#tdp`) · Panne moteur (`#pannemot`) · Pannes en vol (`#pannes`) |
| Radio | Phraséologie (`#phraseo`) · Détresse et panne radio (`#detresse`) |
| En vol | Finale et PAPI (`#finale`) · Décrochage (`#decrochage`) · Arrondi (`#arrondi`) · Vent de travers (`#ventravers`) |
| Révision | QCM et examen blanc (`#quiz`) · Examen pratique (`#examen`) |

## Modifier le site

Les sources sont dans `source/` : `shell.html` (structure et styles), `core.js` et `core2.js` (moteur commun, instruments, avion 3D), puis un fichier par rubrique (`s_regl.js`, `s_met2.js`, `s_quiz.js`…).
Chaque simulateur est déclaré avec `reg({id, grp, tab, title, lead, ctl, stage, ret, foot, init, up, tick})`.

Pour reconstruire `index.html` après une modification (Python 3 requis) :

```
cd source
python3 build.py three.min.js ../index.html
```

Le premier argument est le chemin de `three.min.js` tel qu'il sera écrit dans la page (à côté de `index.html`) ; le second est le fichier produit.
Sans argument, `build.py` écrit `index.html` dans `source/` avec three.js chargé depuis cdnjs.

Les questions du QCM sont dans `s_quiz.js` (tableau `QB`) : chaque ligne contient la matière, la question, la bonne réponse en premier puis trois leurres, l'explication et l'ancre du simulateur à revoir. Les réponses sont mélangées à l'affichage.

## Avertissements à garder visibles

- Outil pédagogique non officiel : il ne remplace ni l'instruction en école agréée, ni le guide VFR Maroc en vigueur (SIA-ONDA), ni les NOTAM, ni le manuel de vol de l'avion.
- Les valeurs réglementaires citées viennent du guide VFR Maroc (édition du 7 mars 2026) et des normes OACI ; elles peuvent changer : vérifie toujours la source officielle.
- Les cartes, terrains, fréquences, indicatifs, messages METAR et performances d'avion présentés sont fictifs ou donnés à titre d'exemple.
- Les QCM sont des questions d'entraînement rédigées pour ce recueil, pas les questions officielles de l'examen.

## Licence

three.js est distribué sous licence MIT (voir `LICENSE-three.txt`).
Pour le reste du contenu, choisis et ajoute ta propre licence avant publication (par exemple CC BY-NC-SA 4.0 pour un partage pédagogique non commercial).
