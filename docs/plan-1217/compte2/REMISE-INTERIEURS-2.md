# Remise C2-INTERIEURS-2 (C2-INNEN2) — 21.12.2026, ~18:40Z

## Livré : c2/interieurs-p2-1221 @ 5a92f5c300 (CONTROLE-OK, ligne PRÊT)
Base : prod ff59b486c5 + P1 (c2/interieurs-p1-1221 27315b4738) fusionné (conflit fichenIndex.json refait par son script).

### 1. Le défaut de fond — prouvé, puis corrigé
Banc `src/modules/planspiel1215/host/__tests__/innen-angezeigt-1221.test.jsx` (scène `_angezeigtSzene1221.jsx`) : le VRAI chemin affiché
(innenMotorBauen#lesen → ansichtFuer en « nur Bild » → HTML), clés de la prod AN (dont les 8 clés 1220), lectures injectées.
Résultat clé AUS (= prod aujourd'hui) :
- Sperren (Wochenplan), Signale/Meldungen (toutes les vues), Einweisungen (QM) : **déjà dessinés** quand la lecture arrive.
- **Perdus par le dessin** (dans le modèle, absents du HTML) : matériel des Schichten (Baustelle) ; LN, Tagesberichte, Unterkunft,
  Fahrgemeinschaft du Mitarbeiter (universModell : adaptateurs `baustelleObjekte`, `mitarbeiter`) ; profils : tableau du catalogue +
  « Objekte: nicht gelesen. ».
Correction, clé **fix:planspiel_innen_bild_quellen_1221** (AUS, fiche docs/schalter/fix-planspiel-innen-bild-quellen-1221.md) :
module pur `src/lib/fixPlanspielInnenBild1221.js` ; `universModell.js` (choix d'adaptateur sous clé) ; `host/innen.js` (un profil lit
les intérieurs de ses domaines par innenLesen, table `PROFIL_DOMAENEN` d'après le Schwerpunkt ; 15 profils ; Kraftstoff déjà réel, inchangé).

### 2. Gestes « In der App erledigen » paquets 2 à 4
`HANDELN_DOMAENEN` : + baustelle, wochenplan, berichte, antraege, finanzen, kommunikation, verwaltung, qm, signale, zwilling, profil,
fahrgemeinschaft, mitarbeiter, projekte. Ids imbriqués : Baustelle → `baustelleAblaufId` (unterkunft:<von>, tagesbericht/ln:<datum>) ;
profil → chaque maison porte `handelnQuelle` (modèle de son domaine) et `handelnId`. Objet lui-même : Schicht et matériel de Baustelle
→ « Kasten im Wochenplan öffnen » (adresse du Kasten). Écran d'un profil → « <écran> öffnen ».
Mitarbeiter et Zwilling : leurs modèles n'ont aucun objet dans un Ablauf → « gerade kein Schritt offen » (rien d'inventé).

### Vérifs
11/11 + univers 340/340 UTC et Berlin ; voisins identiques à la prod (9 rouges Berlin planspiel1215+lib+zwillingRegler, 2 UTC planspiel1215 :
mêmes textes) ; fichenIndex/schalterManifest --pruefen 0 ; captures 390/1280 docs/captures/interieurs-1221/ (p2-*, p3-*, p4-*).

### Reste ouvert
- Einweisungen QM : la lecture n'existe toujours pas en prod (qmLesen1220 ne la lit pas, seule source = fichier de paie) → « nicht gelesen ».
- Zwilling familie/live : aucune lecture (état live zwillingZustand à brancher).
- Finanzen : coûts/Defizit non lus. Mitarbeiter : aucun Ablauf avec objets → pas de geste.
- `PROFIL_DOMAENEN` est une table écrite à la main (d'après le Schwerpunkt) : au Chef de la corriger si un profil a d'autres domaines.
