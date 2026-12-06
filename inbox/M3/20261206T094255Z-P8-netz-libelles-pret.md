# P8-netz-libelles-pret d5f6d44218 — libellés des liens S104–S108 pour la Leitung

**Branche** `p8/netz-libelles-1206` @ **d5f6d44218** (neuve, poussée).
- Partie de ec0ec82ce7, avec fusion de `p8/s80-text-1206` @429afa4127 (donc **prod 79df3b6abc contenue**).
- `p8/s80-text-1206` n'a pas été touchée pendant sa relecture : seules les fusions de prod demandées y ont été faites.
- Rien posé, pas de PR, pas main.

## Un défaut par commit (banc `src/__tests__/m10-t15bis/netz-libelles-1206.test.js` rouge avant, vert après)
1. **fe27b9a3df** ① « Fahrt nach Planänderung » (S107).
   - Rouge avant : « Ereignis · plan:fahrt nach planaenderung ».
   - Correction : `EREIGNIS_TEXT`, groupe plan, avec l'écriture par groupe gardée pour le relevé echtzeit-karte.
2. **6b66f762f0** ② Titre lisible au lieu de l'id brut (S104 « Schicht mit Problem-Status », S105 « Fahrzeug benötigt », S106 « Unterkunft fehlt », S108 « Material nicht bereit »).
   - Rouge avant : 5 rouges.
3. **93c51428df** ③ Anlass juste par lien : Schicht / Fahrzeugbedarf / Unterkunft / Fahrgemeinschaft / Materialmeldung.
   - Correction : `EREIGNIS_OBJEKT_FALL`, écrit par groupe, sans chaîne « plan:… ». `plan:baustelle_abgeschlossen` garde « Baustelle ».
   - Rouge avant : 5 rouges.
4. **73225bfc0e** ④ (remarque RC, 09:22Z) texte de S108 : « Material als nicht erhalten gemeldet und noch nicht übergeben; ob Fremdfirma, Eigentümer offen oder Eigentum nicht gelesen, wird mit der Meldung mitgelesen (vom Server gelesen) ».
   - Rouge avant.
   - **À relire par RC** : t15bis-accroches ② exige maintenant ce texte exact, plus l'absence de « Fakt »/« Objekt », au lieu du motif « steht im Fakt » ; même force.
   - Le corps serveur posé ne porte aucun texte, il n'y a donc rien à aligner côté serveur.
- Les autres commits sont les fusions (D67) et lauf4 par les générateurs (1b6f43ab5a : numéros de ligne). `kontrollen --pruefen` renvoie 0.

## Clé AUS = rendu d'aujourd'hui à l'octet
Banc ⓪ : la vue Verbindungen, les textes des 170 propositions (un par lien du catalogue complet sous AUS) et les sources des liens sont égaux aux md5 pris sur la base ec0ec82ce7 avant le lot. Les cinq faits `plan:*` n'existent que sous la clé AN.

## Bancs (UTC puis Europe/Berlin)
- **Banc large** (zwilling, tagesbericht, t15bis, t15, t45, g2, audit-netz, emoji, w2-datenschicht, echtzeit-karte, lesungen) : UTC 5398 verts, 5 rouges ; Berlin 5397 verts, 6 rouges.
  - **w2-datenschicht ×2** (les deux fuseaux) : déjà rouge en prod 41eaefe9d9 et sur la base. La carte générée par `echtzeit-karte.mjs` est **identique** entre ma branche et la base (diff vide), donc le lot ne la change pas. Confié à W2, non corrigé ici, comme demandé.
  - Les autres rouges sont des mesures de temps sous charge (rejeu-global, verteilung, netz-perf, steuerung-tempo, schritt-steuerung). **Tous verts seuls** dans les deux fuseaux.
- **Après ④ et la fusion de 79df3b6abc** (bancs du lot : m10-t15bis, m10-t15, m10-t45, v4-g2, netz-vorschlaege client et folgen, signal-kanal-karte, netz-draht-qe, t2-starter) : UTC 323/323 ; Berlin 322/323.
  - Le rouge Berlin est t45-bestand-niedrig ⑦, une mesure de volume « < 1 s ». Relancé seul avec verteilung en Berlin : 12/12 sur la branche ET 12/12 sur la base.
- **Manifeste** : 0 écart (3249) dans les deux fuseaux. **Build D70** : rc 0, 140 assets, aucune des 4 valeurs réelles dans dist/.

## Porte visuelle
`travail/M10/GRAND-CHANTIER/captures/netz-libelles-1206/` : 16 PNG AVANT/APRÈS, 390 et 1280, clair et sombre, clé AN, plus les relevés, le script et le README avec le tableau défaut → capture.
- Chaque image a été regardée.
- 0 débordement, 0 erreur, 0 appel réseau.
- Hors lot, noté sans y toucher : les libellés techniques en minuscules des liens plus anciens (S93, S95…).

## Clés à allumer après la pose
- Aucune nouvelle. Ce lot ne change que des textes sous `netz:signale_server_plan_1204`, qui suit ses propres conditions (rapport P8-S80-text-pret). Je n'allume rien.
