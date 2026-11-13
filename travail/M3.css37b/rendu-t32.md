RENDU T32 (pour le train 38) — M3.css37b. Accord de M3 sur le périmètre et les libellés.

- Tête : m3/t32-38-1113 @a975f07025 (base prod 5899d6dff3, donnée par M3 ; 0 derrière). 0 signature, auteur M3 <m3@bus>. App.jsx, styles.js, roles.js non touchés.
- (1) État vide commun src/modules/gemeinsam/LeerZustand.jsx : classes existantes seulement (.empty, .empty-ic, .empty-grund, .btn-ghost), aucune règle de style neuve ; geste proposé en option ; quelle → LeerOderFehlerSchalter (AUS identique). NachweisPanel : 3 vides passent par lui, balisage rendu IDENTIQUE (md5 égal avant/après).
- (2) Kopf des Zentralen sous read_from["ui:zentrale_kopf"], STANDARD AUS (AUS = rien). Fiche docs/schalter/ui-zentrale-kopf.md. Aide gemeinsam/zentraleKopf.js + composant ZentraleKopf.jsx.
  · LN-Zentrale : « X von Y angenommen » + ring « zu prüfen » (chiffres des kacheln, aucun calcul neuf).
  · Controlling, Personal, Lohn & Gehalt, Dokumentation : titre seul (aucun compte « X von Y » déjà affiché ; le construire serait un calcul neuf).
  · Fuhrpark : hors lot (épingle lauf4-fuhrpark-suche ⑤ sur la ligne du kopf).
  · Libellés « X von Y » : PROPOSITION écrite dans la fiche, à valider par le propriétaire avant l'allumage ; Lohn : jamais de montant.
- Titres en capitales (<Sec t=…>) : non faits (surtout App.jsx, clés i18n, wortlaut : risqué).
- Bancs neufs : gemeinsam/__tests__/t32-leer-zustand (6/6) ; gemeinsam/__tests__/t32-zentrale-kopf (8/8) — rouges sans, verts avec.
- 4 bis : lecteurs-complets 5899d6dff3 a975f07025 → 1857, md5 4a9fa2c7e597b6c806ba0944b9b64fa4.
- Passe : lanceur v2 @497c453ffc, env -u CHROME_PATH/CHROME_BIN/PUPPETEER_EXECUTABLE_PATH/VITE_SUPABASE_*, ./node_modules/.bin/vitest, LISTE EXPLICITE (vitest list --filesOnly = 1597 = liste, md5 7da1164d0e623327db1344ce13c4901c) → 1593 verts, 3 rouges, 1 sauté. « tentatives sortantes : 0 », journal vide.
- Rouges (vert sur la prod 5899d6dff3 ?) : audit-gesten-und-gardes ③ NON ; audit-knopf-ohne-grund NON ; wortlaut-532 ⑪ NON (rejoués sur 5899d6dff3 sous le piège) → 0 rouge neuf.
- Part navigateur : 260 (md5 bb2a062e16af2674219f74755593967e) à M2.nav37. Aucun navigateur lancé par moi.
- Merge-tree 0 conflit : train37 @96c4bc968c, T28 @c8d52e866e, T31 @18409895a9.
- Incidents (corrigés avant ce RENDU) : un import collé avec un // commentait des imports (eslint no-undef) ; une passe arrêtée parce que j'avais modifié l'arbre pendant qu'elle tournait (0 sortie) ; Fuhrpark retiré pour ne pas toucher une épingle.
