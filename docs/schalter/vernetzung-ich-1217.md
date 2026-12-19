# Clé `vernetzung:ich_1217` — V9c : la porte de lecture de l'identité de session (« ich ») pour le Zwilling

**Profil** : Büro mit Zwilling-Regler — „Aufträge des Zwillings“ im Namen der eigenen Sitzung; die Porten prüfen die Rechte der Sitzung selbst. Rechte unverändert.

read_from["vernetzung:ich_1217"] = "an" · par défaut AUS (clé absente) · client seulement · aucune migration · pas d'entrée ETAT-CIBLE (aucune migration ne la lit).

**Ce que fait la clé** :
- `src/lib/vernetzung/ich.js` rend l'acteur de la session ouverte, tel que l'app l'a posé (`setVerlaufAkteur`, lu par `akteurKarte`) : nom, drole, droles, email, maId.
- Sans session, sans nom ou sans profil, la porte rend `null` et le geste refuse (« Keine Sitzung »). Rien n'est inventé.
- Les portes jugent toujours les droits sur la session elle-même.
- Avec les clés de domaine AN, ln.js et projekte.js enregistrent par-dessus leurs gestes (même id) ceux de `wirkung/ichTuer.js` :
  - Kanal senden (au canal entier) ↔ zurücknehmen : 4 si `komm:zuruecknehmen` est AN, sinon 3. Un doublon reconnu par la porte n'est pas retiré.
  - Kanal zurücknehmen : 3, avec motif.
  - Dossier löschen : 3, avec motif ; akteur `{ id: nom, name }`, comme ProjektierungBereich.
  - Hausregel : 4. Un champ s'écrit sur la version lue ; le Rückgängig réécrit les valeurs d'avant.
  - Dokumentation erstellen : 3 (numérotée et archivée), avec la Rolle de la session.
  - Aushang veröffentlichen : reste à 2, avec une raison nouvelle : sa cloche vise des destinataires que seul le Hook de la vue connaît.

**AUS** : rien n'est enregistré. Les gestes restent ceux de V6.reprise : plafond 2, raison IDENTITAET.

**Retour** : retirer la clé. Les gestes reviennent au prochain chargement ; rien n'est à reprendre.

**Banc** (UTC et Europe/Berlin) : `src/lib/vernetzung/__tests__/wirkung-v9c-ich.test.js`.
