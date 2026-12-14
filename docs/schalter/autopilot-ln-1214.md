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
  (790a060994, **irréversible → après le délai d'Einspruch**). Délai = `netz_motor_werte().einspruch_stunden` (1…168), sinon 24 Std. ;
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

## Décision de la propriétaire (14.12, via DOK) — Projekte reste humain
« Tout ce qui est Projekte ne doit pas laufen automatiquement » : Projekte, Nachträge (Entwurf, Einreichen, Mehrleistung,
Ist>Soll), LV / LV-Tracker / LV-Alarm, Abrufe et Abruf-Vorschlag, Baustellen-Register, Projekt-Dokumentation, LN-Versand de
l'onglet Projekte : AUCUNE action exécutée seule (l'inventaire les classe « mensch », le banc le tient). L'art
`versand_nachholen` est retirée du registre. Les deux automatismes restants (LN anfordern, Erinnerung) n'écrivent qu'une
demande LN (`lnAnfrageRepository.anfordern`) : aucun Nachtrag, Abruf, LV ni statut de projet créé ou modifié.
« Sakra anschreiben / Team anschreiben » (ad821d01a3) : la même porte que ba5bb34441 → automatique depuis le lot 1.

## Inverse
`supabase/rollback/20261214150000_ln_autopilot_1214_inverse.sql` : ferme les portes, n'efface rien ; refusé sous la clé.

## Bancs
`src/modules/ln/autopilot1214/__tests__/ln-autopilot-1214-pglite.test.js` (serveur),
`src/modules/ln/autopilot1214/__tests__/ln-autopilot-1214.test.js` (règles, passage, inventaire).
