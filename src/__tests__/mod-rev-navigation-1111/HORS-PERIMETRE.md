# REVUE navigation 1111 — fautes hors périmètre (à corriger par la fenêtre propriétaire)

Les trois sont dans `src/legacy/App.jsx` (remplacement ligne pour ligne, 22520 lignes gardées).

## H1 · App.jsx:5593 — le fil d'Ariane ne reçoit pas le menu filtré
- Obtenu : profil qui ne voit de Koordination que « Berichte » → le fil dit « Koordination › Berichte », alors que son menu range l'écran sous « Protokoll & Archiv ».
- Attendu : le fil nomme la Zentrale que CE profil voit (prop `nav` ajoutée par mod-navigation 3, 0858fd9735 ; inerte tant qu'App ne la passe pas).
- Correction exacte, ligne 5593 :
  `      <NavFaden teile={navFaden} onTeil={fadenGeste} onLink={linkKopieren}` →
  `      <NavFaden teile={navFaden} onTeil={fadenGeste} onLink={linkKopieren} nav={NAV}`
- Banc : src/modules/navigation/__tests__/mod-navigation-1111-faden-zentrale-des-profils.test.js.

## H2 · App.jsx:11310 et 11314 — « n Startadressen » annonce la saisie, pas ce qui est arrivé
- Obtenu : 3 adresses tapées, un salarié archivé entre-temps par un autre poste → la vérité fraîche n'en reçoit que 2, toast vert « 3 Startadressen ».
- Attendu : « 2 Startadressen ».
- Correction exacte (rev-navigation 4 fournit `angewandt`) :
  - l.11310 : `const nMa=startadressenAnzahl(maWerte);if(nMa){try{await mutiereStammdaten(startadressenMutation(maWerte));}` →
    `const nMa0=startadressenAnzahl(maWerte);const mutSa=startadressenMutation(maWerte);if(nMa0){try{await mutiereStammdaten(mutSa);}` (reste de la ligne inchangé)
  - l.11314 : `if(nMa)toast(\`${nMa} ${tt("Startadressen")}\`,"ok");` →
    `const nMa=mutSa.angewandt||0;if(nMa)toast(\`${nMa} ${tt("Startadressen")}\`,"ok");else if(nMa0)toast(tt("Keine Startadresse gespeichert — Mitarbeiter nicht mehr vorhanden"),"err");`
    (la phrase neuve demande sa clef i18n.)
- Le banc sim5-o1-die-adresse-die-ihr-verdikt-nicht-abwartete.test.js ⑦ cherche `startadressenAnzahl(` dans le geste : il reste présent.

## H3 · App.jsx:2410 — un toast DANS l'updater de `setData`
- Obtenu : `updateWeek` appelle `toast(…)` à l'intérieur de `setData(d=>…)`. React peut rejouer un updater (StrictMode en dev, rendus concurrents) : le message « Diese Woche ist nicht mehr geladen … » peut partir deux fois, et un effet de bord dans un updater est hors contrat React. Le texte n'est pas non plus passé par `tt`.
- Attendu : un seul message, traduit, émis hors de l'updater.
- Correction : dans l'updater, poser un drapeau (`let verloren=false; … if(!weeks[ix]){verloren=true;return d;}`) et, juste après `setData(...)`, `if(verloren)toast(tt("Diese Woche ist nicht mehr geladen — …"),"err");` — à faire tenir dans les lignes 2409-2411. Mineur.

## H4 · App.jsx:4698 et 4711-4713 — P019-F6, la part d'App (Lot C)
- Obtenu : `/gibtsnicht` → « gibtsnicht — Diese Ansicht ist für dein Profil nicht freigegeben (Teamleiter) », et une ligne « zugriff_verweigert » au Verlauf.
- Attendu : « Diese Seite gibt es nicht (mehr). », sans trace de refus pour une vue qui n'existe pas.
- Fonction livrée par rev-navigation : `ansichtVerweigertText({label, profil, tt})` dans src/lib/navigation/adresse.js.
- Correction exacte : l.4698 `const nom=NAVG.flatMap(g=>g[1]).find(n=>n[0]===v)?.[1]||v;` → `const nom=NAVG.flatMap(g=>g[1]).find(n=>n[0]===v)?.[1]||null;` ;
  l.4712 `` `${tt(nom)} — ${tt("Diese Ansicht ist für dein Profil nicht freigegeben")} (${tt(DROLE_LABEL[drole]||drole)})`,"warn"); `` →
  `ansichtVerweigertText({label:nom&&tt(nom),profil:tt(DROLE_LABEL[drole]||drole),tt}),"warn");if(!nom)return false;` (l'import va sur la ligne 241 existante ; la clef i18n « Diese Seite gibt es nicht (mehr). » est à traduire).

## H5 · src/components/FrageHost.jsx:31 et 39 — P009-06 (domaine « components »)
- Obtenu : au téléphone, double tap sur la validation d'une fenêtre `frage` → le 2e tap tombe sur l'onglet « Team » (`ma-tab-chat`, juste dessous) et on quitte l'écran.
- Attendu : le 2e tap ne déclenche rien.
- Correction (parcours 009, à appliquer par la fenêtre « components ») : garder un voile transparent environ 350 ms après la fermeture (`setSchild(true); setTimeout(() => setSchild(false), 350)`, rendu `modal-bg frage-bg` transparent quand `!aktuelle && schild`). Banc : a/parcours-009-1111 src/__tests__/parcours-009-1111/frage-doppeltipp.rouge.test.js.
