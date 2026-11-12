# MOD-TODO 1111 — fautes vues HORS du périmètre `src/modules/todo/` (non corrigées ici)

Audit du 11.11.2026. Chaque ligne : fichier:ligne · obtenu → attendu · correction proposée.

## H1 — `src/modules/koordination/repository.js:319-320` (porte `todoSpeichern`) — MOYEN
- Obtenu : `titel: clean(t.titel)` et `beschreibung: clean(t.beschreibung) || null` ne suivent pas la règle écrite
  dix lignes plus haut (« ce que l'appelant ne NOMME pas est conservé »). Un patch `{ id, titel, besitzerRolle }`
  EFFACE la description ; un patch sans titre est refusé (« Titel ist Pflicht ») même pour une simple édition.
  C'est ce qui rendait « Zuweisen » du panneau Aufgaben toujours refusé (corrigé côté todo en envoyant titre et description).
- Attendu : une édition partielle garde la description.
- Correction (l.320, une pour une) :
  `beschreibung: t.beschreibung !== undefined ? (clean(t.beschreibung) || null) : ((bisher && bisher.beschreibung) || null),`

## H2 — `src/modules/koordination/repository.js:323` et `:385` — BAS
- Obtenu : `todoSpeichern` change le statut (`offen → zugewiesen` par « Zuweisen », `offen → in_arbeit` par
  « Für meine Abteilung übernehmen ») sans ligne dans `statusVerlauf`. Le panneau affiche alors
  « Noch kein Schritt — die Aufgabe steht, wie sie gegeben wurde » pour une tâche déjà prise.
- Attendu : chaque changement de statut laisse `{ von, nach, wer, ts }` (comme `todoStatus` et `todoOrganisation`).
- Correction (l.385) : `? { ...alt, ...felder, ...(alt.status !== felder.status ? { statusVerlauf: [...(alt.statusVerlauf || []), { von: alt.status, nach: felder.status, wer: (verlaufAkteur() && verlaufAkteur().name) || null, ts: jetzt() }] } : {}), updatedAt: jetzt() }`

## H3 — `src/modules/koordination/repository.js:241` (`todoSpeichern`) — BAS
- Obtenu : aucune garde quand `besitzerId` est déjà posé et qu'un autre compte le remplace : deux « übernehmen »
  simultanés, le dernier gagne en silence. Côté todo, le geste relit maintenant le magasin juste avant d'écrire
  (fenêtre réduite à quelques millisecondes) ; le vrai verrou appartient à la porte.
- Attendu : le second lit « Schon übernommen ».
- Correction proposée : dans `todoSpeichern`, si `bisher.besitzerId` est non vide, que `t.besitzerId` est nommé et différent,
  et que le profil de session n'est pas une Leitung → `throw new Error("Schon übernommen")`.

## H4 — `src/styles.js:12269-12271` (`.aufg-d-befehle`, téléphone) — CONFORT
- Obtenu (mesuré dans Chromium, 360 × 800) : les six commandes du panneau s'empilent en colonne dans une barre
  COLLANTE (`position:sticky;bottom:0`) d'environ 330 px de haut — plus de la moitié d'un téléphone de 640 px,
  en permanence par-dessus Frist, Beschreibung et Verlauf.
- Attendu : la tâche reste lisible ; les commandes au bout du panneau.
- Correction (l.12270, une pour une — même remède que `.kp .aktionen-unten{position:static}` l.13000) :
  `  position:static;background:var(--grund);`

## D1 — POUR LE PROPRIÉTAIRE (droits, rien n'est retiré ici)
- Délégation du 10.11 relue : borner le panneau reviendrait à CACHER à un profil ce qu'il voit aujourd'hui — cela reste
  chez le propriétaire. Choix le plus prudent appliqué : RIEN ne change (chaque profil voit et peut exactement ce qu'il voyait et
  pouvait). Aucun interrupteur n'est livré : il n'y a pas de comportement neuf à basculer tant que la décision n'est pas prise.
- `AufgabeSchirm` (vue « Meine Aufgaben », les quatorze profils Dispo) passe au panneau TOUTES les tâches du magasin :
  chaque profil y lit les tâches de toutes les Abteilungen (titre, description, Verlauf), et « Zuweisen » y est offert à
  tous (la porte ne refuse que la QM). À confirmer : est-ce voulu, ou le panneau de « Meine Aufgaben » doit-il se borner
  à `meineTodos` pour les profils sans « Alle Aufgaben » ?

## Revue (a/rev-todo-1111, 11.11.2026)
- H1–H4 relus dans le code : réels, corrections proposées justes ; restent HORS PÉRIMÈTRE (koordination, styles.js).
- H5 — `src/modules/koordination/repository.js:250-387` (`todoSpeichern`) — BAS : lecture puis écriture du magasin sans
  verrou ; deux écrivains simultanés (deux onglets) : le dernier `sSet` gagne. Côté todo, « Übernehmen » d'une proposition
  et l'envoi des rappels sont désormais sérialisés (rev-todo 3) ; le vrai verrou appartient à la porte (même remède que H3 :
  une file par clé `KOORD_KEY`, comme `ERINNERUNG_SCHLOSS` dans todo/repository.js).
- D1 inchangée : POUR LE PROPRIÉTAIRE, rien n'est tranché.
- D1 TRANCHÉE (ordre de le propriétaire, décision du coordinateur n° 21, 11.11 00:25Z) : NON — on ne cache rien à un profil ;
  « Meine Aufgaben » et « Zuweisen » restent tels quels. Rien à coder.
