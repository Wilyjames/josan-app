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
