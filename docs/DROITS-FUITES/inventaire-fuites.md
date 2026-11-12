# Droits-fuites — inventaire des fuites (lot LAUF 4)

État au 06.11.2026 (tour 3). Les migrations ne partent en base que par le coordinateur (staging, puis prod).

| Fuite | Où | État |
|---|---|---|
| Le MA lisait ist / conf / conf2 / verf / wa / qualis / durchfuehrung entiers | app_state_ma_projektion (B1, 20261106120000) | fermée par ce lot — part MA, fail-closed, homonymes par maId |
| Homonymes : la cellule d'un autre maId au même nom | wochen_zellen, wochen_kurz, schichten_sicht (lot C) | fermée par ce lot (tour 2) |
| Métadonnées médicales de state:verwaltung (type, échéance) hors profils médicaux | B2, 20261106120500 | fermée par ce lot — oui/non du serveur (planbar_medizinisch) |
| Cloches d'une pièce médicale (échéance, contrôle unklar/ungueltig, suppression), journal (verlauf_*, event_log) | B2 ⑧–⑪ | fermée à la lecture (tour 3 : toute cloche dokument_*, fail-closed pour une pièce inconnue ou purgée ; ref objet et catégorie au journal) ; l'historique n'est pas réécrit (requête de comptage en lecture seule dans le fichier B2) |
| Audit générique de ma_dokumente dans event_log (typ_id, ablauf_am ; TL et QM en lecture directe) | B2 ⑪ (audit_med_verdeckt) | fermée par ce lot (tour 3) |
| state:notifv2 (copie KV des cloches) — lue en entier par les profils Dispo ET par la MA | B2 ⑫ (trg_13_notifv2_ohne_stueck) + notifications/repository.js | aucune cloche d'une pièce n'y est posée (tour 3) ; mesuré en prod : 0 « dok-ablauf », 0 « dokument_ » — rien à nettoyer |
| MA sans maId résolue par le nom de son profil (verf, qualis, ist, cloches, journal) | B1 (app_state_eigene_ids, app_state_eigener_name) | fermée par ce lot (tour 3) : sans maId, rien ; 1 MA réelle active à relier (coordinateur) |
| glocke_zurueckziehen : retrait d'une cloche d'autrui | 20261106120100 | fermée par ce lot (critère app_state_ma_sitzung) |
| team_kontakte : contacts hors de l'équipe réelle | 20261106120400 | fermée par ce lot (Schicht stornée, zuweisung refusée exclues) |
| Clés encore lues entières par le MA (unterkunft, notifv2, lnanfragen, dokumente, hinweise, chatindex…) | inventaire-ma-cles-lecture-seule.sql | mesurée (comptage en lecture seule) — tour 3, décision de le propriétaire |
| Porte `abbrechen` de la Kette de remplacement : sans garde propre, drole null accepté | lib/ketten/repository.js (porte abbrechen) | **fermée par K3** (branche k3/fn-kette : garde dans la porte sur le droit `kette` — matrice roles.js, plancher serveur 20261016090000 — drole vide ou null refusé) ; pas refaite ici |
| Cloche serveur J−30/J−7 `dokumente_ablauf_pruefen` : l'Einsatzleiter lit `notifications` EN DIRECT (repository.js:1236), le type médical dans le texte (Ma-2, relecture T3) | 20261106120510 ① | fermée après T3 : le texte EL ne nomme qu'un type connu non médical (« Ein Nachweis » sinon) ; `waechter_uhr` ne s'allume pas sans ce correctif (③, garde P0001). Prod : `waechter_uhr.aktiv` = false |
| `erinnerungen` (TL, EL, QM par erinnerungen.select) : relance d'une pièce (ref ma_dokumente, naechste_am = échéance), sans type ni personne (mi-2) | 20261106120510 ② | fermée après T3 : policy `erinnerungen_select` + `erinnerung_med_verdeckt` (règle d'audit_med_verdeckt ; pièce purgée : cachée) |
| Cloche `dokument_wiederhergestellt` (`dokument-zurueck-<id>`, motif libre) lue par tous et gardée dans notifv2 (mi-1) | 20261106120500 (glocke_ist_stueck, glocke_med_verdeckt), notifications/repository.js `sende` | fermée après T3 : cloche d'une pièce, comme `dokument-endgueltig-vw` |
