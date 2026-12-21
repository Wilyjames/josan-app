# antraege:gespraech_termin_3_1201 — Gesprächstermin : cloche au décideur, plafond des déplacements

**Pourquoi.** Deux points restés ouverts après `antraege:gespraech_termin_2_1201` (C24-2) :
- quand le MA confirme son Termin, personne n'est averti ; le décideur doit rouvrir la liste ;
- un Termin peut être déplacé sans limite, et chaque déplacement fait sonner le MA.

**Ce que fait la clé (migration 20261201000200).**
| Valeur | Effet |
|---|---|
| absente / autre que `"an"` | comme hier |
| `"an"` | ① à la confirmation du MA (`gespraech_termin_bestaetigen`), UNE cloche « info » au décideur qui a POSÉ le Termin (colonne `von`), s'il est encore actif : « Gesprächstermin bestätigt (JJ.MM.AAAA HH:MM) », heure de Berlin, sans texte (jamais le Thema), `quelle_id` `gespraech-termin:<id>:v<version>:bestaetigt`, absender le MA. Le rejeu ne sonne pas deux fois. ② Un déplacement ou une annulation retire cette cloche (`zurueckgezogen_am`, jamais un DELETE). ③ Au plus **5 déplacements** par Termin : le 6e est refusé (54000) ; l'écran dit « Der Termin wurde schon 5-mal verschoben — bitte absagen und neu vereinbaren. » |

Sans effet si `antraege:gespraech_termin_2_1201` ou `antraege:gespraech_termin_ma_1130` est AUS (la garde des portes, inchangée, refuse avant).

**Décisions de la propriétaire (30.11, bus inbox/M3/20261130T211331Z-M3alt-M3-dec4.md §A.4) — RETENUES, plus aucune question ouverte.**
- **Le plafond** : **5 déplacements** par Termin (constante `v_max` dans `gespraech_termin_3_grenze`, posée telle quelle par 20261201000200 ; la changer = une migration neuve). Après le plafond, le décideur peut encore annuler ; un nouveau Termin pour le MÊME Gespräch n'est pas possible (`antrag_id` unique, règle de 20261130170300) — il faudrait une nouvelle demande.
- **Qui reçoit la cloche** : le décideur qui a posé le Termin (`von`), seul. Un second décideur qui l'a déplacé ne la reçoit pas.

(Les commentaires de la migration 20261201000200 disent encore « proposition de M9 » : la migration est posée, elle n'est pas réécrite ; cette fiche fait foi.)

**Allumer.** `update public.app_config set value = value || '{"antraege:gespraech_termin_3_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'antraege:gespraech_termin_3_1201' where key = 'read_from';`
**Inverse.** `supabase/rollback/20261201000200_gespraech_termin_3_inverse.sql` (JAMAIS JOUÉ D'OFFICE) : refuse (55000) tant que la clé est à `an` ; rend les trois portes de 20261130235100 à l'octet ; retire les quatre fonctions neuves. À jouer avant l'inverse de 20261130235100.

**Bancs.** `src/__tests__/l5/gespraech-termin-3-pglite.test.js`, `src/__tests__/l5/gespraech-termin-3-client.test.js` ; gespraech-termin-2-pglite joue le monde sans cette migration ; NACH de vertretung-pglite.
