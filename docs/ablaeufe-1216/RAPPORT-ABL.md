# RAPPORT ABL — rassemblement des dissections (16.12.2026)

Fenêtre ABL reprise de REPRISE. Mission : rassembler les dissections D1..D5 en UN catalogue des Abläufe, lisible par les lecteurs actuels du Planspiel, généré par script, livré lot par lot.

## Lot 1 — D1 + D3

**Entrées** : `docs/ablaeufe-1216/dissection/D1.json` (copie à l'octet de `origin/reprise/ablaeufe-dissection-1-1216`, 9b87ac0319) et `D3.json` (`origin/reprise/ablaeufe-dissection-3-1216`, 915b1ab33c). D2, D4, D5 pas encore « PRÊTE » : leur part du code reste couverte par le scan mécanique (`quelle: "scanner"`).

**Script** : `scripts/ablaeufe-1216/rassembler.mjs` écrit `src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json` et `docs/ablaeufe-1216/CATALOGUE-RASSEMBLE.md` (`--check` vérifie). `code-scannen.mjs` n'écrit plus le catalogue (seulement `CATALOGUE-CODE.md`) ; il expose la fin de chaque fonction (`bis`) pour la comparaison.

**Format** : `docs/ablaeufe-1216/FORMAT.md` (format 1, stable pour SIGNALE et ADAPT-JUMEAU).

### Chiffres

| | |
|---|---|
| gestes des dissections (ids uniques) | 725 (D1 482, D3 243) |
| Schritte | 943 (D1 460, D3 211, scan 272) |
| titres de paie (gris) | 5 |
| Abläufe (un profil chacun) | 338 |
| hors Schritte | 24 système, 25 sans écran, 1 préférence d'appareil |
| reprises citées (`geteilt`) | 65 |

Par profil (Schritte / Abläufe) : einsatzleiter 227/77, mitarbeiter 168/67, verwaltung 102/38, jedes 70/36, kraftstoff 51/10, material 49/11, unterkunft 49/10, teamleiter 44/14, chefin 39/21, lnb 37/12, fuhrpark 25/5, projektmanager 23/9, fahrgemeinschaft 22/6, statistiker 18/7, master 13/6, qm 6/6, lohn 5 titres/3.

### Écarts scanner ↔ dissections (détail : CATALOGUE-RASSEMBLE.md)

- scan : 455 gestes = 172 repris par une dissection + 10 classés techniques par D1 (setters persistants de l'hôte, mécanisme KV) → hors catalogue + 0 manquant dans les périmètres D1/D3 + 273 hors périmètres livrés → gardés du scan jusqu'à D2/D4/D5.
- dissections : 471 gestes que le scan ne voit pas (gestionnaires d'écran, portes, RPC, écritures indirectes) → gardés : la dissection a lu le code.

### Choix tranchés

1. Identité d'un geste = l'id de la dissection (`gesteId`, unique) ; `geste` = sa définition ou son premier appel cité. Deux gestes d'un même gestionnaire (ex. `App.jsx:13409`) partagent la ligne mais restent deux Schritte.
2. Un Ablauf de dissection dont un geste a un autre profil est coupé en segments (`__2`…) enchaînés par `weiter` ; le profil du geste (son droit cité) l'emporte sur celui du pas.
3. Les `teile` d'une dissection (pas parallèles ou alternatifs) deviennent chacun un Schritt ; le groupe est noté au niveau de l'Ablauf (`teile: [["id#nr", …]]`). Jamais de `teile` dans un Schritt (un Schritt = un profil).
4. Un geste repris par un second Ablauf n'y est pas recopié : `geteilt` le cite.
5. Profil « system » (D3, 24 gestes : gardiens, useEffect, lectures qui réparent) → `automatisch`, hors Schritte : aucune personne ne les fait.
6. Sans écran `.jsx` (ni la dissection, ni le scan) → hors Schritte, listés (portes et commandes sans appelant, suites sans écran propre).
7. Préférence d'appareil (n'écrit que dans localStorage) → technique, hors catalogue (`koordination.leserBreiteMerken`).
8. Paie : profil « lohn » → titre seul gris (`nicht_anwendbar`) ; aucun chemin contenant « lohn » n'est cité ni ouvert par le rassembleur.
9. Frist : nombre seulement si la dissection écrit « n Werktage » / « n Std. » ; sinon le texte cité reste dans `frist_beleg` (les lecteurs disent « nicht gemessen »).
10. Suites vers une dissection non livrée : `weiterOffen` (32), résolues au lot de cette dissection ; 1 renvoi vers un geste inexistant (`ma.istKorrekturNachAbschluss`) écarté.
11. Correspondance scan ↔ dissection : un geste du scan est « repris » si une dissection cite une ligne de sa fonction (de la tête à la fin).

### Bancs

- `src/modules/planspiel1215/lesen/__tests__/ablaeufe-v2-1216.test.js` : 22 tests, re-pointés sur le rassembleur (① sortie du script, ② un geste = un Schritt + comptes scan/dissections, ③ droit cité, ④ hors app / paie / Std., ⑤ AUS à l'octet, ⑥ Mein Zwilling). Vert en UTC et Europe/Berlin.
- `src/modules/planspiel1215/lesen` (8 fichiers, 207 tests, dont ablaeufe, signale, laeuft, geschichten, fiche) : vert UTC et Berlin.
- gardes planspiel1215 (41) et hôte `planspiel-1215.test.jsx` (13) : verts. Le banc de sécurité navigateur (`planspiel-1215-sicherheit.test.js`, Chromium) dépasse 150 s ici ; il ne lit pas la clé v2-1216 : non joué.
- Build (adresses factices) : 139 assets (≤ 140).
- AUS : le banc ⑤ prouve que sans la clé (ou autre que « an ») les lecteurs reçoivent la v2 d'aujourd'hui, à l'octet.

### Lecture intégrale

Registre `docs/ablaeufe-1216/lecture-abl.json` (écrit par `scripts/ablaeufe-1216/lecture-abl.mjs`) : rassembleur, scan, les six lecteurs (ablaeufe, signale, laeuft, geschichten, fiche, quellenLeser), le banc, le script du registre.

```
$ node scripts/lecture/registre-pruefen.mjs docs/ablaeufe-1216/lecture-abl.json <les 10 fichiers>
périmètre : 10 fichiers, 3252 lignes ; registre : 10 fichiers
LECTURE INTÉGRALE PROUVÉE
```
