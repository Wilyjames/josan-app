# Diagnostic w4-rechte-listen-gleich-katalog ×2 — sur f7b74b10ed (m4/train41-cand-v2-1114) — M2.a2-droits, 16:56Z
Commande : `vitest run src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js` (piège v2) → 2 rouges, 81 verts, tentatives sortantes : 0.
Le banc exige que la liste de repli de chaque `rechtOderStandard(droit, d, liste)` du code égale le standard du droit dans rechteKatalog.js (ou dans sa table SERVER).

## Rouge 1 — sonder.vollzugriff, src/lib/rechteSpeicher.js:124
- Assertion : `expected ['master'] to deeply equal ['chefin','master']`.
- Commit fautif : **le mien**, 158a2eebc2 (A2-droits-04, t39 ; entré par le gel, 2a60676231). `drole !== "master"` y est devenu `!rechtOderStandard("sonder.vollzugriff", drole, ["master"])`. J'ai gardé la liste d'hier mot pour mot, mais le standard du catalogue est [master, chefin], comme dans roles.js:833 (istAdmin) et KommRubriken.jsx:254.
- Correction proposée : la liste devient `["master", "chefin"]`. Effet : avant la lecture de la table, et sous l'interrupteur de A2-droits-04, la GF n'a plus les menus masqués, comme le master. C'est une ouverture, pas un retrait, et elle est cohérente avec son standard.
- À blanc : w4-listen vert sur ce cas ; banc a2-droits-04 **7/7**.
- Variante stricte, si M4 préfère : garder ["master"] et déclarer une exception au banc. Il faut alors un OUI, car c'est une modification de banc.

## Rouge 2 — sonder.reparatur_freigeben, src/modules/fuhrpark/reparaturFreigabe.js:35
- Assertion : `le droit est au catalogue: expected undefined to be truthy`.
- Commit fautif : 62f5a88bbe (t41 FZ-07(c6a), M5.C6a, m5/t41-c6a-1114@7f8a535b91). Il apporte le lecteur `rechtOderStandard("sonder.reparatur_freigeben", drole, REPARATUR_FREIGABE_STANDARD=["master","chefin"])`.
- Le droit naît côté serveur dans 20261113433297 (GF-11). Son en-tête l'annonce : « Client, avec le numéro : src/lib/rechteKatalog.js (1 entrée) et scripts/w4/rechte-saat.mjs ». Cette part client n'a jamais été livrée, et c'est mon couloir (catalogue).
- Correction proposée, à l'image de P48 :
  - une entrée SONDERRECHTE (gruppe Fuhrpark, texte et standard [master, chefin] de 433297) ;
  - le droit ajouté à NACH_W4 et à SERVER_VORHANDEN dans rechte-saat.mjs ;
  - pas dans SERVER_GEPRUEFT : aucune fonction ni policy ne le juge.

## Mesure à blanc des deux corrections (non commitées)
- w4-listen, c15-e21, q-seed-patch02 et w4-rechte-einheit : tous verts.
- e2-stammdaten : **+749** sur les 4 rendus master, la ligne neuve de l'éditeur de droits. Il faudrait recapturer avec une clause nommée, comme pour A8 et P48.

Aucun correctif sans le feu de CTRL.
