# M3.gf38 — Profil Geschäftsführung restructuré · PLAN (étape 1, aucun code)

Base lue : 46d2722ffe. Demande propriétaire 13.11 : Aufgabenblick, résumé, contrôle par Abteilung ; Disposition + Kommunikation EN ENTIER et INCHANGÉES ; instruments pour décider/piloter/contrôler/orienter et changer la vision.

## (a) Carte actuelle du profil GF (`chefin`)
- Atterrissage : `DROLE_START.chefin = "gfcockpit"` (roles.js l.619).
- Allow (roles.js l.223) : quasi tout (≈70 vues) sauf `diagnose`. Menu = NAVG (App.jsx l.3426) filtré :
  SMART (lage, assistent, entscheidungen) · GESCHÄFTSFÜHRUNG (gfcockpit « Zahlen-Cockpit », berichte) · KOORDINATION (koord, todosall, ziele, ueberwachung) · STEUERUNG (cockpit, monat, finanzen) · STATISTIK (4) · PLANUNG (7) · MATERIAL (2) · KRAFTSTOFF · KOMMUNIKATION (showroom, wa, unbest, durchfuehrung, antr, abwesenheiten) · MEINE AUFGABEN · UNTERKUNFT & FAHRTEN · FUHRPARK (11) · PERSONAL & KOSTEN (7) · LOHN (4) · VERWALTUNG · PROJEKTMANAGEMENT · QUALITÄT · PROTOKOLL · TEAM.
  → ≈15 groupes, ≈65 entrées : le GF voit tout au niveau détail, rien n'est hiérarchisé.
- GfCockpit.jsx (1246 l.) : `gfcockpit` = Kompass en tête, Digest matinal, EntscheidungsSicht, Zahlen-Kacheln (Gewinn/Kosten/Marge), « DASHBOARDS JE ABTEILUNG » (`abteilungsKacheln`, logic.js l.1695), Mitarbeiter-Dashboard, ZuweisenBox ; `berichte` = BerichteTab ; `entscheidungen` = Entscheidungsfeld.
- Ce que chaque Abteilung montre déjà au GF (tuiles `abteilungsKacheln`) : Einsatzleitung, Kraftstoff, Fuhrpark, Verwaltung, Lohnbuchhaltung, LN-Management, Material, Statistiker. **Absentes** : Projektmanagement, QM, Unterkunft/Fahrgemeinschaft, Teamleiter/Koordination.
- Vision : Kompass = config figée en code (`KOMPASS_SCHWERPUNKT`, kompass.js l.148) ; Ziele posés par Teamleiter/GF (ZieleTab, MeineZiele) ; **aucun objet « Leitlinie/Vision » modifiable** dans le dépôt.

## (b) Structure cible (menu GF)
1. **Aufgabenblick** (atterrissage) : mes Aufgaben (todos) + Entscheidungen en attente (file `entscheidungenFuer`) + Berichte non lus + Ziele à prüfen. Une page, trois colonnes, compteurs.
2. **Lagebild** : résumé entreprise = Zahlen (Gewinn/Kosten/Marge), Digest, Kompass, feu global = pire feu des Abteilungen.
3. **Kontrolle je Abteilung** : une Kachel par Abteilung (les 8 existantes + Projektmanagement, QM, Unterkunft & Fahrten, Koordination) : 3–4 chiffres, Ampel (grün/gelb/rot), « N Entscheidungen », bouton « Details ansehen » → l'écran existant de l'Abteilung en LECTURE (vue déjà dans allow, rien de neuf).
4. **Disposition** et **Kommunikation** : groupes PLANUNG / MATERIAL / KRAFTSTOFF / UNTERKUNFT & FAHRTEN / KOMMUNIKATION tels quels, mêmes vues, mêmes droits. On ne touche ni l'ordre ni les écrans.
5. **Steuerung** : Ziele (existant), Kompass-Schwerpunkte (modifiable), Leitlinien/Unternehmensziele (neu : texte + priorités + seuils d'Ampel que le GF règle), Berichte, Verlauf.
- Les autres groupes détaillés (FUHRPARK, LOHN, PERSONAL & KOSTEN, STATISTIK, QUALITÄT, PROJEKTMANAGEMENT…) **sortent du menu GF** sous l'interrupteur (accès conservé par la Kachel « Details ansehen » ; aucun droit `allow` retiré).

## (c) Réutilisé / manquant / libellés
- Réutilisé : `useGfZahlen`, `abteilungsKacheln`, Digest, Kompass, EntscheidungsSicht, Entscheidungsfeld, BerichteTab, ZuweisenBox, TodoEcke, ZieleTab.
- Manque (données) : tuiles PM (Projekte : Soll/Ist, Nachträge offen), QM (Abweichungen offen/überfällig), Unterkunft & Fahrten (unbelegt/ohne Fahrt), Koordination (Aufgaben überfällig, Eskalationen) ; règle d'Ampel par tuile ; décompte des Entscheidungen par Abteilung (la file a `rolle` via `KOMPASS_HEIMAT` → dérivable) ; stockage Leitlinien + Kompass réglable : **sans migration** proposé = clé `app_state` existante (à confirmer M1), sinon reporté.
- Libellés DE proposés (à valider propriétaire) :
  - menu : « Aufgabenblick », « Lagebild », « Abteilungen im Blick », « Steuerung & Leitlinien » ; groupes « DISPOSITION », « KOMMUNIKATION » (inchangés).
  - Kachel : « Lage », « Offene Entscheidungen », « Details ansehen », Ampel « im Plan / beobachten / handeln ».
  - Steuerung : « Unternehmensleitlinien », « Schwerpunkte je Abteilung », « Ampel-Schwellen », « Änderung speichern (wird im Verlauf protokolliert) ».

## (d) Sous-lots (≤ 1 h chacun) — interrupteur `read_from["gf:profil_v2"]` AUS + fiche docs/schalter/gf-profil-v2.md
- **L1** logique : `gfAbteilungsKontrolle()` dans koordination/logic.js (tuiles + Ampel + décompte Entscheidungen), tests unitaires. Pas d'UI.
- **L2** tuiles manquantes PM/QM/Unterkunft/Koordination (logic.js + useGfZahlen dans GfCockpit.jsx), tests.
- **L3** écran `GfAufgabenblick.jsx` (nouveau fichier) + route dans GfCockpit `view==="gfaufgaben"`.
- **L4** écran `GfKontrolle.jsx` (Lagebild + Kacheln) réutilisant ZahlenCockpit en morceaux, sans changer `gfcockpit` actuel.
- **L5** Steuerung : `GfLeitlinien.jsx` + lib/gfLeitlinien.js (lecture/écriture app_state, Verlauf) — **attend accord M1** sur le stockage.
- **L6** menu : NAVG (App.jsx, remplacement de ligne, **jeton M1**) + roles.js (`DROLE_START.chefin` sous interrupteur, allow +3 vues neuves, rien retiré).
- Fichiers : logic.js, GfCockpit.jsx, 3 nouveaux composants, lib/gfLeitlinien.js, roles.js, App.jsx (L6), docs/schalter/gf-profil-v2.md, tests.
- Bancs : unitaires ciblés seulement (filtre-transitif), pas de navigateur.

## Questions au propriétaire / M3
1. Les groupes détaillés hors Disposition/Kommunikation sortent du menu GF (accès par Kachel) — oui ?
2. « Disposition » = PLANUNG + MATERIAL + KRAFTSTOFF + UNTERKUNFT & FAHRTEN ? (FUHRPARK dedans ou non ?)
3. Leitlinien : stockage app_state sans migration OK (M1) ?
