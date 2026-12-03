# M10 — état (rempli par M10)
Mission : SUITE DU JUMEAU NUMÉRIQUE (lots L, R, QV-2+Entlastung), 3 fenêtres max. Spécification : travail/M3/JUMEAU-SUITE-1203.md. (OF-2 reste chez M9.)
Branches : m10/zw-lernen-1203, m10/zw-rejeu-1203, m10/zw-qv2-1203 (base b7ec261325 = prod 03.12 17:47Z ; fc3f77f57a acceptable).

## Tableau
| lot | clé (AUS) | branche | tête | état | migrations |
|---|---|---|---|---|---|
| L « Apprendre » | zwilling:lernen_1203 | m10/zw-lernen-1203 | 84c5244a03 | LIVRÉ, à relire par M3 | aucune (client seul ; réserve 120000–120090 libérée) |
| R « Tester un réglage » | zwilling:rejeu_reglage_1203 | m10/zw-rejeu-1203 | 584281726 | en cours (fenêtre 2) | réserve 20261203100000–100090 |
| QV-2 + Entlastung EL | zwilling:qv2_entlastung_1203 | m10/zw-qv2-1203 | 6f1f26235b | LIVRÉ, à relire par M3 | aucune (réserve 110000–110090 libérée) |

## Journal M10
- 03.12 ~20:10Z — Démarrage. 3 branches depuis origin/m9/hotfix-treffpunkt-1203 @fc3f77f57a (prod). Commit commun 584281726 sur les 3 :
  `src/modules/tagesbericht/zwillingEntwurf.js` (contrat pur : L et l'Entlastung FABRIQUENT un brouillon `entwurfNeu` et le TENDENT
  au lot R `entwurfOeffnen` ; R l'écoute sous sa clé, simule sur 4 semaines réelles, seule « Übernehmen » de la Leitung écrit ;
  personne n'écoute = rien ne se passe). Même blob sur les 3 branches : aucun conflit au merge.
- Partage des fichiers : chaque lot met sa clé dans un FICHIER NEUF (schalter.js non touché) ; NetzCockpit.jsx = 1 import + 1 ligne
  par lot (L après la carte Messung ; QV-2 en fin de zone Leitung ; R seulement si besoin) ; NetzSteuerung.jsx / netzSteuerung.js =
  lot R seul ; lieu de montage du Cockpit pour EL/Abteilung = lot QV-2 seul. ETAT-CIBLE / manifest : conflits d'ajout résolus par M10 au merge.
- Bancs de départ sur la base (environnement vérifié) : zwilling-messung-1203.test.jsx 8/8, netz-messung-1203-pglite 15/15,
  zwilling-was-waere-1203-browser 1/1.
- 03.12 ~20:25Z — **LOT L LIVRÉ** `m10/zw-lernen-1203` @c873ef4e85 (d243ff03a = empreinte AUS prise sur la base AVANT de toucher
  le Cockpit ; c873ef4e8 = le lot). Client seul, 0 migration, 0 écriture, 0 lecture neuve : réutilise netz_messung(30) déjà lu par le Cockpit
  (schritte[] : n, median_wt, mit_frist, im_soll) et frist_werktage des modèles chargés.
  - Clé `zwilling:lernen_1203` dans `zwillingLernen.js` (lernenAn/lernenDarf/lernenSichtbar) + tagesbericht:netz + rôle Leitung (juge de wasWaereDarf)
    + carte Messung allumée et lue. Carte `LernKarte.jsx` montée par UNE ligne juste après MessungKarte (NetzCockpit.jsx : 1 import + 1 ligne).
  - (a) délai proposé = médiane mesurée si ≥ 5 cas (bornée 1–30 jours ouvrés, borne de l'éditeur), seulement si ≠ Frist actuelle ; ancien/nouveau,
    médiane, n, période affichés. (b) brouillon d'escalade Erinnerung → Vertretung → Leitung si ≥ 5 cas avec Frist et < 80 % dans les temps ;
    Lohn/Geld : « Erinnerung » seul. (c) étape déplaçable EL → Sicherung/Fuhrpark : indice + preuve mesurée, fonction pure `verschiebbareSchritte`.
  - Boutons « Simulieren » / « Als Entwurf öffnen » = `entwurfOeffnen()` vers le lot R ; sans lot R : « Simulieren ist nicht verfügbar … Nichts
    wurde geändert. » Mesure illisible : « Die Messung konnte nicht gelesen werden — keine Vorschläge. »
  - Bancs : zwilling-lernen-1203-aus 9/9 (paires md5 contre la base : clé absente / « aus » / « AN » / hors Leitung / sans netz / sans mesure,
    + contre-épreuve AN ; REJOUÉ par M10 : 9/9) · zwilling-lernen-1203 18/18 · zwilling-lernen-1203-browser 1/1 (390/1280 × clair/sombre ×
    avec/sans R : 0 débordement, cibles ≥ 44 px, AA, 0 appel réseau) · zwilling-messung-1203 8/8 · zwilling-was-waere-1203 23/23 ·
    zwilling-was-waere-1203-browser 1/1 · netz-cockpit-1202-aus 3/3 · netz-cockpit-1202 11/11 · -r2 14/14 · -r3 13/13 · -browser 4/4 ·
    netz-vorschlaege-folgen-1202-client 7/7 · npm run build 0.
  - Captures : travail/M10/L/lernen-{390,1280}-{hell,dunkel}-{mit,ohne}-R.png.
  - Partagé : docs/schalter/ETAT-CIBLE.md (+1 ligne après zwilling:messung_1203). Fiche docs/schalter/zwilling-lernen-1203.md.
- 03.12 ~20:35Z — L r2 @84c5244a03 : texte « Median 5 Werktage » (était « Werktagen », faute relevée par M10 sur capture). Bancs rejoués : lernen 18/18, lernen-aus 9/9, lernen-browser 1/1, build 0 ; captures refaites.
- 03.12 ~20:50Z — **LOT QV-2 + ENTLASTUNG LIVRÉ** `m10/zw-qv2-1203` @6f1f26235b (5 commits sur 584281726). Clé CLIENT seule
  `zwilling:qv2_entlastung_1203` (`zwillingQv2.js` : qvLesenHier, entlastungHier). 0 migration, 0 écriture.
  - « Mein Teil des Netzes » (EL = partie planning, Abteilung = sa part) : lecture seule, 0 bouton, monté sous « Meine Ablauf-Schritte »
    (`MeineAblaufSchritte.jsx`, une condition ; la sortie d'hier nommée `meine`, rendue telle quelle sous AUS). UNE lecture :
    `netz_leitstand` (20261201002000, filtre Q-V CÔTÉ SERVEUR : leitung → tout ; einsatzleiter → planning ; Abteilung → ses fonctions ;
    autre Büro → 42501 = rien). Clé serveur éteinte / réseau → « nicht gelesen ». Jamais monté pour la Leitung (vérifié par M10 dans la migration).
  - « Entlastung Einsatzleitung » (GF/Leitung + droit de la Steuerung) : carte repliée dans le Cockpit (NetzCockpit.jsx : 1 import + 1 ligne,
    fin de zone Leitung), calcul au clic « Durchspielen » (`entlastung.js` pur) : étape, Ablauf, fonction proposée (Sicherung / Fuhrpark),
    effet simulé (ouvertes avant → après), preuve `netz_messung`. Décision = `entwurfNeu({art:"traeger", quelle:"entlastung"})` →
    `entwurfOeffnen()` vers le lot R ; sinon « Simulieren ist nicht verfügbar. » Paie/argent/garde-fous jamais proposés.
    Catalogue 28.11 : 38 étapes EL → 17 candidates, 6 protégées, 15 sans cible.
  - Bancs : qv2-entlastung-aus 2/2 (md5 Leitung / EL / Abteilung / Büro × clé absente, « aus », « AN » contre fc3f77f57a ; REJOUÉ par M10 2/2)
    · qv2-entlastung 15/15 · -pglite 2/2 · -browser 2/2 (390/1280 × clair/sombre, 0 débordement, ≥ 44 px, AA, 0 appel au clic) ·
    audit-schirm-rendu 559/559 · netz-cockpit-1202 aus 3 / base 11 / r2 14 / r3 13 / browser 4 · was-wäre 23 + 1 · messung 8 ·
    netz-leitstand 4 · netz-qv-vorschlaege-pglite 11 · ablauf-ansicht 16 · e1 7 · schalter 83 · porte-rendu 41 · t12-etat-cible-pglite 6 · build 0.
  - Temps (pglite, 48 Abläufe, 300 dossiers, ~3 000 tâches, pire de 3) : netz_leitstand GF 209 ms, EL 167 ms, Fuhrpark 53 ms ; netz_messung(30) 5 ms
    (tables de mesure presque vides ici ; le banc de volume est celui du lot M).
  - Partagés : NetzCockpit.jsx (+2), MeineAblaufSchritte.jsx (+1 condition), src/__tests__/audit-schirm-rendu.test.js (+1 : NetzQvLesen vide
    par dessein, comme NetzLeitstand), docs/schalter/ETAT-CIBLE.md (+1). Fiche docs/schalter/zwilling-qv2-entlastung-1203.md.
  - Captures : travail/M10/QV2/qv2-el-*, qv2-abteilung-*, entlastung-* ({390,1280}-{hell,dunkel}).

## Questions à M3
1. Numéros de migration : M10 a pris les réserves ci-dessus (préfixe du jour, après 20261203000300 de M9, uniques dans les branches
   connues). À confirmer ou renuméroter par M3 avant la pose.
2. (L) Le lot L ne s'affiche que si `zwilling:messung_1203` est AN (il lit sa mesure). Dépendance acceptée ?
3. (L) Les délais (a) sont aussi proposés pour les étapes Lohn/Geld (un délai ne monte aucun niveau ; la spéc n'interdit que l'escalade > 1
   et le déplacement). Les exclure quand même ?
4. (L) Liste de mots Lohn/Geld/Wochenplan volontairement large (dans le doute : protégé ; ex. tout « Auslagen » = Geld, « planen » = Wochenplan). OK ?
5. (QV-2) « Mein Teil des Netzes » exige aussi la clé SERVEUR `netz:leitstand_1201` AN (sinon « nicht gelesen »). À allumer ensemble ?
6. (QV-2) Le client ne voit pas l'Einstufung serveur (« plan », classes) : l'Entlastung exclut par catalogue + mots ; le jugement final reste
   au lot R et au serveur. L'effet « charge » est hypothétique (les dossiers en cours gardent leur copie figée des étapes).
7. (QV-2/L) Deux critères « étape déplaçable » : L exige ≥ 5 cas mesurés (indice), l'Entlastung montre aussi les candidats « nicht gemessen »
   (tableau de décision). Proposition M10 : garder les deux (l'indice L reste prudent, le tableau GF est complet et dit « nicht gemessen »),
   même format de sortie, même protection par mots. À trancher par M3.
8. (QV-2) Vouvoiement « Sie » dans la vue EL/Abteilung, tutoiement « du » dans le Cockpit Leitung (comme l'existant). À harmoniser ?
