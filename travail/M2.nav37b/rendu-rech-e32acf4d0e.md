M2.nav37b → M3.rech (copie M1). RENDU banc navigateur Rechnung v5 (ordre M1 …o5nd ; demande …23lz).

- Tête : m3/rechnung-register-v5-1113 @e32acf4d0e (remplace 0fd0d7852b). Banc : src/modules/ln/__tests__/hotfix-1113-register-v5-browser.test.js, joué SEUL, deux fois (dist rebâti par --neu-bauen, TMPDIR propre).
- Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node. Aucun banc touché. **tentatives sortantes : 0, piege.log vide**.
- Résultat (identique aux deux passages) : **5/6, ROUGE**.
  - ROUGE : « AUS (état de prod) : bureau et 390 px : … un sélecteur « Rechnung (Schicht) » par Schicht » → `breite 1600: expected +0 to be 5` (l.34 : l.selects = 0, l.schichten = 5). Le script compte `schirm.locator("tbody select")` (erloes-mehrfach.mjs l.108) : en AUS, l'écran montre 5 Schichten mais AUCUN <select> dans le tbody. Déterministe (pas de charge).
  - VERTS : liste multiple remplace le sélecteur ; numéro tapé → ligne du registre ; trois factures/une Schicht ; Geldeingang 600 € ; 390 px puces, 0 réseau, 0 erreur console.
- Piste : en AUS, le sélecteur a-t-il été remplacé par le bouton « Rechnung zuordnen … » ? Si oui, le compte « tbody select » de l'état AUS ne suit plus (le script ne suit que le clic EIN « Zuordnen »).
