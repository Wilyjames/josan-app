# D8 — ÉTAPE 1 : équivalence « zuweisungen vide » (A.mig, 14.11.2026)

Base : corps de la copie locale de la prod (= arbre @4220f6b695 pour ces objets), étape 0 de M4 (prod zuweisungen = 0).
Règle de lecture, table VIDE : EXISTS → faux ; NOT EXISTS → VRAI ; boucle → 0 tour ; select … into → null ;
update/delete → 0 ligne ; jointure → vide. Retirer la branche n'est ÉQUIVALENT que si on la remplace par CETTE valeur.

## E — ÉQUIVALENT : la branche se retire sans aucun changement (24 des 32 fonctions ; les 8 autres = N)
| fonction | branche zuweisungen | valeur à vide | où elle vit |
|---|---|---|---|
| hat_zuweisung_auf_baustelle, ist_eigene_zuweisung, ist_im_gleichen_schicht, ist_kollege, ist_sakra_auf_schicht_key, team_kollege | exists / join | faux | aides RLS de 11 policies (famille B) |
| ln_zustaendig, ln_verantwortliche_melden | équipe (CTE) | vide | RLS LN + avis LN |
| ln_anfordern | Sakra planifié | null (LN sans Sakra, comme aujourd'hui) | RPC, 0 appel client |
| buero_tag_nicht_doppelt | if exists | faux | buero_zeiten trg_12 |
| arbzg_schicht_tor | boucle | 0 tour | schichten, sous arbzg_streng |
| arbzg_tag_befund | CTE s | vide → aucun befund | ArbZG par jour (voir ⚠1) |
| presence_genehmigt_pruefen | boucle + update | 0 | presence trg_60 |
| push_nicht_stoeren_lage | « or exists » | faux (schicht_zeilen déjà lue à côté) | push |
| schicht_storno_benachrichtigen | update erinnerungen from zuweisungen | 0 ligne | schichten trg_70 |
| schicht_version_sync | update zuweisungen | 0 ligne | schichten trg_50 |
| uebernahme_sonstige_antraege | sous-select id | null | reprise |
| whatsapp_eingang_benachrichtigen | select into | null → texte « Mitarbeiter … Schicht am  » | whatsapp trg_70 (table du 17.07) |
| pruefe_spalten_rechte | elsif tg_table_name = 'zuweisungen' | jamais atteint hors zuweisungen | spalten_check de 3 tables |
| plan_sperre_tabelle_pruefen | if p_tabelle = 'zuweisungen' | jamais atteint hors zuweisungen | plan_sperre |
| plan_sperre_zuweisung_wache, schicht_team_entfernen, zuweisung_benachrichtigen (+ verbuchung, ln_anfordern trg, team_sync, status_richter, deadline_reset, basis) | déclencheurs DE zuweisungen | ne partent jamais | s'arrêtent avec la table (étape 6) |
| bestaetigung_erinnerung_setzen | texte 'zuweisungen' seulement (ref_tabelle, log_event) | — | aucun accès à la table |

## N — NON ÉQUIVALENT : retirer la branche CHANGERAIT le comportement (à ne PAS toucher à l'étape 3)
1. **kraftstoff_anfrage_einreichen** (RPC, appelée par kraftstoff/repository.js:2530, « best-effort à côté du KV ») :
   `if v_schicht is not null and NOT EXISTS (zuweisungen …) then raise 'Für diese Schicht nicht eingeplant'`.
   À vide, c'est VRAI : AUJOURD'HUI, toute demande avec une Schicht est REFUSÉE par le RPC (le KV, lui, passe).
   Retirer la branche = les demandes avec Schicht entreraient dans les tables → changement. Deux voies (M4) :
   garder tel quel (refus), ou relire « eingeplant » sur schicht_zeilen.gemeldet_mitarbeiter_id SOUS AUS (dépend de la décision ① de l'étape 2).
2. **Écrivains** (backfill_zuweisungen_ersetzen, backfill_woche_ersetzen, zuweisung_antwort_anwenden, rpc_schicht_antwort,
   woche_bestaetigen, whatsapp_rueckmeldung_erfassen [not exists → raise], whatsapp_rueckmeldung_validieren) :
   ils ÉCRIVENT ou refusent. Ils ne sont pas « branche à retirer » : ils relèvent de l'étape 6 (arrêt, garde sous AUS).
   Client : seule woche_bestaetigen part encore (rpcWoche, 0 ligne à vide) → étape 5.

## ⚠ Constats à remonter (pas de D8, mais vus en route)
1. **ArbZG strict sur le plan est inopérant en prod** : arbzg_schicht_tor et arbzg_tag_befund ne lisent QUE zuweisungen (vide).
   Sous arbzg_streng = an, le contrôle « plafond du jour / repos 11 h » au plan ne voit aucune Schicht. Le relire sur
   schicht_zeilen serait un REFUS NEUF au plan (sous AUS, décision propriétaire). À noter dans la fiche ArbZG.
2. **kraftstoff_anfrage_einreichen** : le RPC refuse toute demande avec Schicht (voir N1). Le KV porte la vérité, mais la table
   kraftstoff_anfragen ne reçoit jamais ces demandes.

## Bancs (pour l'étape 3, pas avant)
Chaque migration de l'étape 3 réécrit UNE famille E depuis la dernière définition prod et porte son banc PGlite :
monde avec zuweisungen VIDE, corps ancien vs corps neuf, mêmes entrées → mêmes sorties (policies : mêmes lignes vues
par MA/Dispo/anon) ; mutant = branche remplacée par la valeur CONTRAIRE (exists → vrai) → rouge.
Ordre proposé : ① déclencheurs de schichten/presence/buero_zeiten (schicht_version_sync, schicht_storno_benachrichtigen,
presence_genehmigt_pruefen, buero_tag_nicht_doppelt, arbzg_schicht_tor) ; ② ln_* ; ③ push/uebernahme/whatsapp_eingang ;
les aides RLS (famille B) restent pour l'étape 2 (elles seront RÉÉCRITES, pas vidées).

## Mise à jour 14.11 02:59Z — joignabilité (copie de la prod + code)
- MORTES, aucun appelant, aucune policy, aucun EXECUTE client : ln_zustaendig, ln_verantwortliche_melden.
  ln_anfordern : appelée SEULEMENT par zuweisung_ln_anfordern (déclencheur de zuweisungen, ne part jamais).
- uebernahme_sonstige_antraege : appelée seulement par uebernahme_verwaltung_personal_notation (outil de reprise, une fois).
- whatsapp_eingang_benachrichtigen : déclencheur de la table whatsapp_rueckmeldungen_17_07 (table de juillet).
- VIVANTE : push_nicht_stoeren_lage (push-dispatch, service_role) → 433080.
→ Lot ② et reste du ③ : ABANDON proposé (les réécrire ne changerait rien ; ils deviennent inertes à l'étape 6).

## Correction 14.11 03:08Z — buero_tag_nicht_doppelt n'est PAS « E pur »
Corps prod depuis 432800 (train 38) : refuse (23514) un jour d'absence Büro si le MA est sur une Baustelle ce jour-là,
lu dans zuweisungen SEULEMENT. zuweisungen vide → la garde NE REFUSE JAMAIS en prod (même constat que ArbZG strict).
Retirer la branche = garde morte pour toujours ; la relire sur schicht_zeilen = REFUS NEUF (décision du propriétaire, sous AUS).
→ Sortie de l'étape 3 ; rejoint le constat ArbZG (relecture sur schicht_zeilen, décision propriétaire, colonne « affecté » = décision ① de l'étape 2).
