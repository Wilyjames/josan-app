# Clé `vernetzung:entwurf_objekt_1217` — V9b : le brouillon structuré (objet JSON validé par la porte)

**Profil** : Büro mit Zwilling-Regler — „Aufträge des Zwillings“ (Entwurf als Objekt); die bestehenden Porten prüfen wie in ihrer Ansicht. Kein Lohn, Rechte unverändert.

read_from["vernetzung:entwurf_objekt_1217"] = "an" · par défaut AUS (clé absente) · client seulement · aucune migration · pas d'entrée ETAT-CIBLE (aucune migration ne la lit).

**Ce que fait la clé** :
- L'entwurf d'un ordre est aplati, valeurs simples seulement (`ausfuehren.js#flach`). C'est pourquoi les pas dont la porte prend un objet restaient à 2 (raison OBJEKT).
- Avec la clé, l'objet du contexte (champ « objekt ») voyage en texte dans un seul champ, `json` : 64 KiB au plus, objet ordinaire seulement.
- L'exécuteur le relit et le remet à la porte EXISTANTE, qui le valide comme pour la vue.
- `rolle` (de la session, porte ich de V9c) n'est ajouté qu'aux portes qui le lisent dans l'objet sans le recopier.
- res (`wirkung/objektTuer.js`, enregistré par-dessus, même id) :
  - Fahrt anlegen ↔ löschen : 4 ;
  - Miete neu ↔ archivieren : 4 ; une modification reste à 3 ;
  - Verbrauch-Einstellungen ↔ valeurs d'avant : 4 ;
  - 16 pas à 3 : Storno-Kaskade, Vorschläge speichern et bestätigen, Flotte, Versicherung, Kfz-Kosten, Kraftstoff-Woche archivieren, Material-Vorschlag, Inventar, Unterkunft-Kandidat, Entscheidung, Zuordnung ×2, Haus mit Vertrag, Vertrag zur Fiche, Vertrag ;
  - 4 restent à 2 (ZUSTAND : la porte prend un état ou une poignée de la vue) : Fuhrpark-Anfrage, Unterkunft zuordnen ×2, Suche beauftragen.

- komm (LOT 50 ; komm.js enregistre par-dessus) :
  - à 4 : Nachricht markieren ↔ entmarkieren (la ligne en objet), Alle-Profil (×2) ↔ valeurs d'avant (la photo reste au geste de la vue), Schulung zuweisen ↔ archivieren, Vorschlag als Aufgabe ↔ Aufgabe löschen (un Vorschlag déjà repris n'est pas défait) ;
  - à 3 : erledigte Glocken aufräumen (la liste en objet), Gruppenprofil (au nom de la session : la porte exige le compte et son e-mail).

- ln et projekte (LOT 52 ; ln.js et projekte.js enregistrent par-dessus) :
  - ln à 4 : LN akzeptieren ↔ Akzeptanz zurücknehmen, et l'inverse ; Datei löschen ↔ wiederherstellen, et l'inverse ; Erlös zuordnen ↔ entfernen. Le Rückgängig passe le `rec` que la porte a RENDU, car les portes relisent le stock et refusent un `rec` d'écran périmé. Une acceptation que la porte a trouvée déjà en place n'est pas défaite ;
  - ln à 3 : LN entkoppeln, Box neu zuordnen ;
  - projekte à 4 : Dossier speichern ×4 (planLesen, pruefung, tafelAufgaben, planErneuern), au nom de la session (`ichPflicht`). Un dossier neuf ↔ loeschen (stand rendu par la porte). Un dossier existant (`stand` donné) reste à 3 ;
  - projekte à 3 : Nachtrag-Nachweis ;
  - restent à 2 (ZUSTAND : la porte est `updateWeek` d'App.jsx) : Schicht aus Plan, Positionen, Wochenplan übernehmen, Schichten-Serie, Lager melden ;
  - restent à 2, porte non trouvée hors de la vue : Sakra anschreiben, Unterschrift anfordern, LN-Art wählen, RE setzen ;
  - la paie n'entre pas : aucun pas lohn, abzug, vorschuss ou tankbeleg.

**AUS** : rien n'est enregistré. Les gestes restent ceux de V6.reprise : plafond 2, raison OBJEKT.

**Retour** : retirer la clé. Les ordres déjà posés gardent leur `json` ; sans la clé, leur geste n'a plus d'exécuteur et l'ordre se ferme « ohne_ausfuehrer ». Rien n'est à reprendre.

**Banc** (UTC et Europe/Berlin) : `src/lib/vernetzung/__tests__/wirkung-v9b-objekt.test.js`.
