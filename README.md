# Labo PPL

Formation animée pour préparer la théorie de la PPL au Maroc, du premier jour à l'examen.

**Site en ligne : https://ycherrou.github.io/labo-ppl/**
Une formation guidée de **99 leçons en 12 modules** (les matières de l'examen théorique), chacune avec son simulateur interactif (2D et 3D). Chaque leçon réunit un cours, des manipulations pas à pas qui pilotent le simulateur, un piège d'examen, un exemple chiffré « pour aller plus loin », ses sources et des questions corrigées. S'y ajoutent un entraînement au calcul mental, un lexique, des fiches de révision imprimables, **plus de 600 QCM** avec révisions espacées, des épreuves chronométrées au format de référence, des examens blancs complets et un tableau de bord de progression.

Le site tient en une seule page statique : pas de serveur, pas de base de données, pas de compte, pas de traceur.
La progression de chaque visiteur (leçons terminées, curseurs, cases cochées, historique des QCM) est gardée dans son propre navigateur (localStorage) ; le tableau de bord permet de l'exporter dans un fichier et de la réimporter sur un autre appareil.
Sur le site publié, la page fonctionne aussi **hors connexion** après une première visite (service worker), et peut être installée comme une application sur téléphone.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `index.html` | Le site complet (HTML, CSS et JavaScript dans un seul fichier) |
| `three.min.js` | Bibliothèque 3D three.js r128, embarquée pour ne dépendre d'aucun CDN |
| `LICENSE-three.txt` | Licence MIT de three.js, à garder avec `three.min.js` |
| `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png` | Installation comme application et fonctionnement hors connexion |
| `A_VALIDER.md` | Points dépendant de la réglementation marocaine, à faire valider par un instructeur |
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

- **Polices** Barlow et Barlow Condensed (licence SIL Open Font License), intégrées dans la page : l'affichage est le même partout, même sans connexion.
- Aucune autre ressource externe : three.js est embarqué.

## La formation guidée

Le site s'organise comme un cours : **12 modules** dans l'ordre conseillé pour débuter (Premiers pas, Principes du vol, Connaissance de l'avion, Performances et préparation du vol, Météorologie, Navigation, Réglementation, Performances humaines, Procédures opérationnelles, Communications, Le vol en pratique, Révision finale), chacun découpé en **chapitres** puis en **leçons numérotées** (3.4 L'hélice, par exemple).

- **L'arbre « Plan du cours »**, à gauche (bouton ☰ sur téléphone et tablette), montre tout le programme, la progression de chaque module, la leçon en cours et les leçons terminées. Une barre de recherche filtre les leçons.
- **L'en-tête** rappelle où l'on se trouve (module › chapitre › leçon), l'avancement global, et propose les boutons « précédente » et « Suivante ».
- **La vue d'ensemble** (`#formation`) présente le parcours complet sous forme de feuille de route, avec un bouton pour reprendre là où l'on s'était arrêté.
- Dans chaque leçon, le bloc **« Le cours »** (repliable) donne les objectifs, l'essentiel, les étapes guidées qui pilotent le simulateur, le piège d'examen, un exemple chiffré, les sources et deux questions. Chaque module se termine par le QCM de sa matière.
- **Le module 12** réunit le tableau de bord (`#bilan` : progression par module et par matière, leçons à revoir, export et import de la progression, taille du texte) et les QCM (`#quiz` : entraînement par matière, révisions du jour, points faibles, épreuve chronométrée, examen blanc complet).

La météo a été entièrement refaite avec un moteur de scènes commun (`s_wx.js`) : ciels, relief, couches nuageuses procédurales, pluie, brouillard, poussière et air en mouvement (particules). Quatre leçons s'y ajoutent : visibilité, masses d'air et climat du Maroc, givrage de la cellule, turbulence et ondes. Trois autres comblent le programme : santé du pilote, alphabet et ATIS (avec la voix du navigateur), structure, train et freins.

Les illustrations utilisent un même jeu de dégradés, d'ombres et de dessins d'avion (profil, dessus, face) défini dans `shell.html` (bloc `#gdefs`) et `acft.js`.


## Comptes élèves

Le bouton « Se connecter » de l'en-tête permet à chaque élève de créer un compte (nom d'utilisateur ou e-mail, et mot de passe). Sa progression (leçons terminées, résultats aux QCM, révisions) est alors enregistrée en ligne et retrouvée sur tous ses appareils. Sans compte, rien ne change : la progression reste dans le navigateur.

- **Serveur** : projet Supabase `labo-ppl` (organisation RTCMA, offre gratuite, région Francfort).
- **Base** : une table `ppl_progress`, une ligne par élève, protégée par des règles RLS (chaque élève ne lit et n'écrit que sa ligne). Script : `supabase/schema.sql`.
- **Inscription** : fonction `signup` (`supabase/functions/signup/index.ts`), qui crée le compte sans e-mail de confirmation. Un nom d'utilisateur devient l'adresse interne `nom@eleves.labo-ppl.invalid` (aucun e-mail n'est jamais envoyé).
- **Remise à zéro** : l'élève choisit « Remettre à zéro… » (toute la formation, un module ou seulement les QCM) ; sur un compte, elle s'applique à tous ses appareils.
- **Ordinateur partagé** : à la déconnexion, la copie locale de la progression est effacée.

### Administration (tableau de bord Supabase)

- Voir les élèves et leur dernière activité : *Table Editor → ppl_progress* (colonnes `name` et `updated_at`).
- Supprimer un compte : *Authentication → Users* (sa progression est supprimée avec lui).
- Mot de passe oublié : dans le *SQL Editor*, remplacer `NOUVEAU` et l'identifiant puis exécuter :

```sql
update auth.users
set encrypted_password = extensions.crypt('NOUVEAU', extensions.gen_salt('bf'))
where email = 'identifiant@eleves.labo-ppl.invalid';
```

La clé utilisée par la page (`sb_publishable_…`, dans `source/s_acct.js`) est publique par nature : ce sont les règles RLS qui protègent les données.

## Liens directs vers un simulateur

Chaque simulateur a sa propre ancre, pratique pour partager un lien précis ou l'intégrer à un cours :
`https://ycherrou.github.io/labo-ppl/#forces`, `https://ycherrou.github.io/labo-ppl/#vmc`, etc. Sans ancre, le site s'ouvre sur « La formation » (ou sur le dernier onglet visité).

| Rubrique | Simulateurs (ancre) |
|---|---|
| Débuter | La formation (`#formation`) · L'avion (`#avion`) · Les trois axes (`#axes`) · Le tableau de bord (`#tableau`) · Ton parcours PPL (`#parcours`) |
| Réglementation | Documents et licence (`#documents`) · Suis-je en VMC ? (`#vmc`) · Espaces aériens (`#espaces`) · Niveaux de croisière (`#niveaux`) · Hauteurs minimales (`#hauteurs`) · Zones P, R, D (`#zones`) · Plan de vol (`#pdv`) · Météo qui se dégrade (`#degradation`) · Signaux (`#signaux`) · Transpondeur et interception (`#transpondeur`) · Priorités de passage (`#priorites`) · Jour et nuit (`#jour`) |
| Aéronef | Géométrie de l'avion (`#geometrie`) · Structure, train et freins (`#cellule`) · Hélice (`#helice`) · Moteur et magnétos (`#moteur4t`) · Carburateur (`#carbu`) · Circuits électrique et carburant (`#circuits`) |
| Instruments | Pitot-statique (`#pitot`) · Anémomètre (`#anemo`) · Altimètre (`#altim`) · Variomètre (`#vario`) · Gyroscope (`#gyro`) · Instruments gyroscopiques (`#gyroinst`) · Compas et bille (`#compas`) · Instruments moteur (`#instmot`) |
| Mécanique du vol | Forces en vol (`#forces`) · Le virage (`#virage`) · D'où vient la portance (`#portance`) · Les traînées (`#trainees`) · Profil et polaire (`#polaire`) · Courbes de puissance (`#puissance`) · Centrage et stabilité (`#stabilite`) · Effets moteur (`#moteur`) · Vrille (`#vrille`) · Effet de sol (`#effetsol`) · Turbulence de sillage (`#sillage`) · Compensateur (trim) (`#trim`) |
| Performances | La piste et ses distances (`#pistes`) · Montée et plané (`#montee`) · Masse et centrage (`#centrage`) · Décollage et atterrissage (`#distances`) · Lire un abaque (`#abaque`) · Carburant et réserves (`#carburant`) · Vitesses Vi, Vp, Vs (`#vitesses`) |
| Facteurs humains | La vision (`#vision`) · Santé du pilote (`#sante`) · Stress et décision (`#decision`) · Hypoxie (`#hypoxie`) · Oreille interne (`#oreille`) · Illusions visuelles (`#illusions`) · Voir et éviter (`#collision`) |
| Météo | Les nuages (`#nuages`) · Calages altimétriques (`#altimetrie`) · Pression et vent (`#isobares`) · Visibilité (`#visibilite`) · Convection et foehn (`#thermo`) · Masses d'air et climat du Maroc (`#climat`) · La perturbation (`#perturb`) · Décodeur METAR et TAF (`#metar`) · Fronts (`#fronts`) · Brises et vents locaux (`#brises`) · Brouillards (`#brouillard`) · Orages (`#orage`) · Givrage de la cellule (`#givrage`) · Turbulence et ondes (`#turbulence`) · Cartes TEMSI et vents (`#temsi`) |
| Navigation | Altitude et niveau de transition (`#transition`) · Triangle des vitesses (`#triangle`) · Vent de travers (`#travers`) · Cap vrai → cap compas (`#caps`) · VOR (`#vor`) · Lire une carte (`#carte`) · Log de navigation (`#lognav`) · Règle du 1 sur 60 (`#un60`) · ADF et NDB (`#adf`) |
| Procédures | Avitaillement (`#avitaillement`) · Lire une carte VAC (`#vac`) · Tour de piste 3D (`#tdp`) · Panne moteur (`#pannemot`) · Pannes en vol (`#pannes`) |
| Radio | Alphabet, chiffres et ATIS (`#alphabet`) · La radio VHF (`#vhf`) · Phraséologie (`#phraseo`) · Détresse et panne radio (`#detresse`) |
| En vol | Finale et PAPI (`#finale`) · Décrochage (`#decrochage`) · Arrondi (`#arrondi`) · Vent de travers (`#ventravers`) |
| Révision | Calcul mental (`#calcul`) · Lexique (`#lexique`) · Fiches de révision (`#fiches`) · Examen pratique (`#examen`) · QCM et examens blancs (`#quiz`) · Tableau de bord (`#bilan`) |

## Modifier le site

Les sources sont dans `source/` : `shell.html` (structure, styles et dégradés communs), `core.js` et `core2.js` (moteur commun, instruments, nuages, avion 3D), `acft.js` (illustrations d'avion en 2D), puis un fichier par rubrique (`s_regl.js`, `s_met2.js`, `s_quiz.js`…). Le contenu des leçons est dans `cours1.js` à `cours4.js` (objet `COURS`, une entrée par ancre : objectifs, paragraphes, étapes guidées, piège et exemple `x`) ; `cours5.js` contient les références par module, les points à valider et les exemples chiffrés ; le plan et le moteur de la formation sont dans `cours.js`. Les scènes météo sont dans `s_wx.js` à `s_wx4.js`, les leçons ajoutées dans `s_new.js`, le moteur de QCM dans `s_qcm.js`.
Chaque simulateur est déclaré avec `reg({id, grp, tab, title, lead, ctl, stage, ret, foot, init, up, tick})`.

Pour reconstruire `index.html` après une modification (Python 3 requis) :

```
cd source
python3 build.py three.min.js ../index.html
```

Le premier argument est le chemin de `three.min.js` tel qu'il sera écrit dans la page (à côté de `index.html`) ; le second est le fichier produit.
Sans argument, `build.py` écrit `index.html` dans `source/` avec three.js chargé depuis cdnjs.

Les questions du QCM sont dans `s_quiz.js`, `s_quiz2.js`, `s_qb3.js` et `s_qb4.js` (tableau `QB`) : chaque ligne contient la matière, la question, la bonne réponse en premier puis trois leurres, l'explication et l'ancre de la leçon à revoir. Les questions de calcul sont générées par `s_qgen.js` (valeurs variées, même méthode). Les réponses sont mélangées à l'affichage. Le format des épreuves (`EPR` dans `s_qcm.js`) est le format européen de référence, à confirmer pour le Maroc.

Après une mise à jour du site publié, incrémente le nom du cache dans `sw.js` (`labo-ppl-v4`, `v5`…) pour que les visiteurs reçoivent la nouvelle version.

## Avertissements à garder visibles

- Outil pédagogique non officiel : il ne remplace ni l'instruction en école agréée, ni le guide VFR Maroc en vigueur (SIA-ONDA), ni les NOTAM, ni le manuel de vol de l'avion.
- Les valeurs réglementaires citées viennent du guide VFR Maroc (édition du 7 mars 2026) et des normes OACI ; elles peuvent changer : vérifie toujours la source officielle.
- Les cartes, terrains, fréquences, indicatifs, messages METAR et performances d'avion présentés sont fictifs ou donnés à titre d'exemple.
- Les QCM sont des questions d'entraînement rédigées pour ce recueil, pas les questions officielles de l'examen. Le format des épreuves chronométrées est un format de référence à confirmer auprès de la DGAC.
- La liste des points dépendant de la réglementation marocaine figure dans `A_VALIDER.md`.
- Les cartes TEMSI et de vent, les aérodromes, les pistes et les messages radio sont des exemples d'entraînement ; les produits météo réels et les valeurs propres au Maroc (altitude de transition, durées de validité, documents exigés) sont à vérifier auprès des sources officielles (AIP Maroc, DGAC, DGM).

## Licence

three.js est distribué sous licence MIT (voir `LICENSE-three.txt`).
Pour le reste du contenu, choisis et ajoute ta propre licence avant publication (par exemple CC BY-NC-SA 4.0 pour un partage pédagogique non commercial).
