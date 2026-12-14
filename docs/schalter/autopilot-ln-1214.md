# autopilot:ln_1214

**Clé** : `read_from["autopilot:ln_1214"] = "an"` (AUS par défaut), **en plus** de la clé maîtresse
`zwilling:autopilot_1214` (posée par AUTO). L'une des deux AUS = l'app d'aujourd'hui, bit pour bit.
Ordre de la propriétaire (14.12.2026, via Z1) : « tout le système tourne seul, von allein, sauf la paie ».
Domaine : **LN & Projekte** (Leistungsnachweise, LN-Postfach, Abrufe, Nachträge, LV-Tracker ; Projektdokumentation en
lecture seule).

## Serveur — `20261214150000_ln_autopilot_1214.sql` (additif)
- table `ln_autopilot_vorgaenge` (RLS, aucun accès direct, classe `system`, jamais effacée) : une ligne par action
  automatique, `unique (art, schluessel)` — la même action ne naît qu'une fois, quel que soit l'onglet ou le compte ;
- arts : `anfrage_erstanforderung` (katalog ba5bb34441, **réversible → tout de suite**), `anfrage_erinnerung`
  (790a060994, **irréversible → après le délai d'Einspruch**), `versand_nachholen` (7fa320b8b6, **part chez le client →
  après le délai d'Einspruch**). Délai = `netz_motor_werte().einspruch_stunden` (1…168), sinon 24 Std. ;
- portes : `ln_autopilot_vormerken`, `ln_autopilot_ausgefuehrt` (refus tant que le délai court), `ln_autopilot_entfallen`
  (le cas s'est réglé seul), `ln_autopilot_einspruch` (humain, session obligatoire, motif ≥ 3 caractères, pendant le délai
  seulement), `ln_autopilot_heute` (la carte). Droit : `schreiben.ln` ou `sonder.ln_mail_senden` ; sans session : le
  service seulement (PUBLIC et anon sans EXECUTE). AUS → 55000 partout ;
- trace « automatisch » au Verlauf (`event_log`, domaine `ln`, aktion `ln_autopilot_automatisch`, akteur « Automatisch »,
  grund = la raison) ; Einspruch → `ln_autopilot_gestoppt` avec la personne et son motif ;
- cloche : UNE par action en attente de délai, au profil `dispo:lnb` seulement, plafond 3 par personne et par jour de
  Berlin ; retirée quand l'action part, est stoppée ou entfällt.
- Paie : rien lu, rien écrit. Clés interdites : aucune lue.

## Client
- `src/modules/ln/autopilot1214/` : `regeln.js` (pur), `lauf.js` (un passage, plafond 25), `useLnAutopilot.js` (dans le
  LN-Management : à l'ouverture puis toutes les 10 min), `LnAutopilotKarte.jsx` (« Heute automatisch erledigt: n » ;
  « wartet auf dich » = seulement les actions en délai d'Einspruch, bouton « Stoppen »), `inventar.js` (l'inventaire).
- Les écritures passent par **la porte du bouton** (`mgmt.lnAnfordern`) : mêmes destinataires (Sakras, sinon l'équipe),
  même cloche, même Verlauf qu'un clic.

## Lot 2 — `20261214150100_ln_autopilot_lot2_1214.sql` (additif)
- art `nachtrag_aus_mehrleistung` (katalog 4a6424522d, **réversible → tout de suite**) : une Mehrleistung « gemeldet »
  d'UN seul projet (projektId, sinon la règle du projet ; projet archivé, 0 ou 2 projets → reste humain) devient un
  Nachtrag « erfasst » **sans montant** par la porte du bouton « Als Nachtrag erfassen » (`nachtragErfassen`,
  clientRequestId `ml:<id>` : jamais deux Nachträge, puis `mehrleistungUebernehmen`). Sous `projekte:nachtrag_terrain_1208`
  et le droit `nachtrag` de la session seulement. Le montant reste le geste du Projektmanager ;
- `versand_nachholen` (7fa320b8b6) branché dans l'edge `ln-mail` (tic `faellig`) : Termin verpasst → vormerkt (cloche
  au profil `dispo:lnb` : quand), après le délai d'Einspruch le geste de « Jetzt senden » (période « nachgeholt », cloche
  « nachholen? » retirée, envoi art `manuell`), trace « automatisch ». Stoppé (Einspruch) → la cloche « Versand
  nachholen? » d'hier. Un « Jetzt senden » humain ferme l'action en attente (`ln_autopilot_entfallen_schluessel`) ;
- contrainte de `art` élargie (rien n'en sort) ; `ln_autopilot_art` complétée ; porte `ln_autopilot_entfallen_schluessel`.
- « Sakra anschreiben / Team anschreiben » (ad821d01a3) : c'est la même porte que ba5bb34441 → automatique depuis le lot 1.
- L'edge n'est PAS redéployée par AUTO-LN : sans redéploiement de `ln-mail`, versand_nachholen reste la cloche d'hier.

## Inverse
`supabase/rollback/20261214150000_ln_autopilot_1214_inverse.sql` : ferme les portes, n'efface rien ; refusé sous la clé.
`supabase/rollback/20261214150100_ln_autopilot_lot2_1214_inverse.sql` : ferme la porte du lot 2, rend `ln_autopilot_art` du lot 1 ; n'efface rien.

## Bancs
`src/modules/ln/autopilot1214/__tests__/ln-autopilot-1214-pglite.test.js` (serveur),
`src/modules/ln/autopilot1214/__tests__/ln-autopilot-1214.test.js` (règles, passage, inventaire),
`src/modules/ln/autopilot1214/__tests__/ln-autopilot-1214-lot2.test.js` (Mehrleistung, edge ln-mail).
