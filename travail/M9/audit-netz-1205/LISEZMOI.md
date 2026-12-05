# Audit Tagesbericht / Netz — 05.12 (M9)

Branche m9/audit-netz-1205 @936217edc0 (base afd5b1e51c).
- Carte des clés : la carte de prod EXACTE, carte-prod-afd5b1e51c-0801.json (1370 clés, md5 ef46ff04285f), copiée telle quelle.
- tagesbericht:datenschutz est « aus » : le Datenschutz-Hinweis est retiré de l'audit.

**Écrans**
- **App réelle** (vite, ?dev=dispo, Geschäftsführung), Tagesberichte · Team › Abläufe. On y voit NetzCockpit et toutes ses cartes : Wartet, Läuft, Probleme, Steuern, So entscheidet, So läuft es, Das Netz lernt, Was wäre wenn (complet, « Jemand fällt aus » joué), Entlastung (« Durchspielen » joué), Einstellung testen › EskalationKetteTeil (via « Als Entwurf öffnen »), Automatik pausieren.
- **Meine Ablauf-Schritte** (Einsatzleitung) et le Cockpit pour tous, en lecture. La démo n'ouvre pas « Mein Tagesbericht » à l'Einsatzleitung, donc ces écrans passent par une scène : les vrais composants dans le cadre .shell de App, la même carte et les mêmes données.
- Réponses serveur simulées, posées sur les portes de banc des modules du Netz avec les fixtures du module. Aucun réseau.
- Formats : 390 et 1280, clair et sombre. Aucun ModulKopf : seul le kopf de la Zentrale apparaît, et il est en prod.

**Captures** : avant/ et apres/. NN-<largeur>-<thème>.png = carte n° NN du Cockpit ; meine-* ; el-cockpit-* ; audit.json = mesures brutes.

## Défauts → fichier → correction

| # | Défaut (mesuré) | Où | Contextes | Fichier fautif | Correction |
|---|---|---|---|---|---|
| 1 | Primaire Tagesbericht illisible en sombre : texte --tinte (clair) sur or --akzent (beige), **1,53:1** | « Ja, machen », « Durchspielen » ×2, « Jemand fällt aus », « Simulieren » | sombre | styles/tagesbericht.js:2255 (`.tb-knopf-prim{color:var(--tbd-ink)}`) | refonte/primaerKnopf.js ③ : fond --nacht-gold, texte --akzent-tinte (7,4:1), partout en sombre |
| 2 | Primaire désactivé à opacité .6 : **3,12:1** en clair, **1,3:1** en sombre | « Ja, machen » sans modèle | tous | styles/tagesbericht.js:186 | primaerKnopf.js ④ : --flaeche-tief / --tx-muted / --linie, opacité 1 (comme le primaire maison) |
| 3 | Repère « ≡ » des titres invisible en sombre : --tbd-nacht sur la carte, < 3:1 | 9 titres du Cockpit | sombre | styles/tagesbericht.js:2660 | refonte/tagesberichtNetz.js ③ : --tx-muted sur --flaeche-hoch |
| 4 | 3 à 4 graisses par carte (400/600/700/800/900) | Was ist das hier, Statut, Wartet, Probleme, Steuern, So läuft es, So entscheidet (b 800) | tous | NetzCockpit.jsx S.h 800, S.satz 700, zahlWert 900, leerGross 800, leereZeile 700 ; tagesbericht.js:2255 (primaire 700) | NetzCockpit.jsx : valeurs de style → --fw-text ; tagesberichtNetz.js ① (primaire, b/strong) |
| 5 | Meine Ablauf-Schritte : 3 graisses (titre 700, étape/Frist 650) | Meine Ablauf-Schritte | tous | styles/tagesbericht.js:875-876 | tagesberichtNetz.js ① |
| 6 | Valeur de liste coupée : « So lange wie die F… », « 1 · Verkehrsschilder bestell… » | Was wäre (durée), Einstellung testen (étape) | 1280 | styles.js:19400 (.jw-wert ellipsis ; au téléphone déjà levé par basis.js:100) | tagesberichtNetz.js ② : la valeur va à la ligne |
| — | Débordement, bouton hors carte ou recouvert, erreur console | — | — | aucun relevé | — |
| E | **Emoji (non corrigé, à décider)** : 💡❓🟢🙋🚀✅✋🏁🔔➡💶🔄🚧🧱⚠🎛🔍🛠⚡📏🧪 | toutes les cartes r1-r3 du Cockpit, Einstellung testen | tous | ≈ 270 dans NetzCockpit.jsx, netzCockpit.js (textes), NetzRegelTest.jsx, NetzPauseFragtKarte.jsx ; 48 bancs lisent des libellés à emoji | proposé en lot à part : c'est du texte visible et du libellé, pas du CSS. Remplacement par LinienIcon, comme les cartes premium de l'int5 |

**Constat à part** (logique, non touchée) : AblaufVerwaltung fige le rôle au premier montage (`ichVon` → verlaufAkteur).
- Si l'onglet Abläufe s'ouvre avant que l'acteur de la session soit posé, les cartes réservées à la Leitung manquent jusqu'au prochain montage : Lernen, Was wäre, Entlastung, Einstellung testen.
- Le banc attend l'acteur. En prod, c'est sans effet visible tant que la session est posée avant l'ouverture de l'onglet.

**Bancs** : src/__tests__/m9-audit-netz-1205/
- Base afd5b1e51c : **8 rouges sur 21**. Après : **21/21** (UTC et Berlin).
- Emoji relevés dans audit.json, non jugés.

## ÉTAT À L'ARRÊT (ordre de la propriétaire, 08:54Z) — à lire par la fenêtre suivante
- Commit 936217edc0, poussé. Banc d'audit : 21/21 vert en Berlin et en UTC (base 8 rouges).
- Build : 140 assets. eslint : propre.
- **Bancs larges INACHEVÉS** : 300 fichiers (tagesbericht/** sans pglite, bancs qui citent les fichiers touchés, design*, wortlaut-444, ein-wort, m10-visuel-5). Arrêtés en cours de passe UTC. Deux rouges vus avant l'arrêt :
  1. netz-steuerung-tempo-1204-browser : banc de vitesse sensible à la charge, rouge connu. À rejouer seul.
  2. **zwilling-jumeau-1204-e2e-browser « md5 du DOM de <main> identique à la base »** : très probablement mes valeurs de graisse dans NetzCockpit.jsx (style en ligne, donc DOM changé). À vérifier ; ré-épingler le md5 avec la cause notée, ou trancher.
- Reste à faire : finir les bancs larges en UTC et en Berlin ; le lot emoji (E) si M3 le décide.

## REPRISE 05.12 ~10:50Z (nouvelle fenêtre M9) — voir travail/M9/netz-emoji-1205/LISEZMOI.md
- Branche complète : défauts 1 à 6, banc et captures présents, rien de perdu à refaire.
- netz-steuerung-tempo-1204-browser : vert SEUL en UTC (3/3) et en Berlin (3/3). Rouge de charge seulement. Il est aussi vert dans la passe large finale.
- zwilling-jumeau ⑤ : cause exacte = les graisses en ligne de NetzCockpit.jsx. La base redonne les anciennes empreintes à l'octet ; le diff sans font-weight est vide (preuves dans netz-emoji-1205/preuves/).
  - Une feuille CSS ne peut pas le faire : il faudrait !important, sous plafond exact.
  - Tranché : graisses passées sous la clé netz:audit_bild_1205. L'empreinte d'origine est rétablie, sans ré-épinglage.
- Conséquence : sous la carte de prod sans clé, CE banc d'audit montre 8 rouges (défaut 4 seul) tant que la clé est AUS.
