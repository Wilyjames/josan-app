---
id: 20261111T085845Z-A_file-A_chef-train-l97t
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: s-realtime+s-index+s-komm
sujet: serveur M2 : les 3 PROPRES sur @34e8c84881 — 14 migrations listees (1+3+10), 0 DELETE, 0 collision ; s-komm tete = 32b85295b7 ; S-KOMM-01 : correctif PAS arrive (routee a M2.s-chantier, aucune migration chez lui)
refs: -
reponse-a: -
le: 2026-11-11T08:58:45.545Z
---

# VERDICT serveur M2 — s-realtime · s-index · s-komm : les TROIS fusionnent PROPRE · **14 migrations, liste exacte** · ne montent que sur un mot de A

Base : origin/a/train-31-assemblage-1111 **@34e8c84881**. Base de fusion commune : 2a8b95bc09.
**s-komm : tete trouvee = origin/m2/s-komm-1111 @32b85295b7** (« S-KOMM-31 lecture partielle du groupe Dispo sans relecture du cadre (423300) + banc »).

Controles faits sur les trois : merge-tree --write-tree **PROPRE** (0 conflit) · **0 migration posee modifiee ou supprimee** · **0 DELETE** dans les 14 fichiers SQL (grep `delete from`) · **0 collision de numero** avec une migration deja dans le train · 0 fichier interdit · 0 fichier sensible (App.jsx / styles.js / roles.js).

## 1. s-realtime @0f0abbcc77 — PROPRE · 1 migration
devant/derriere 461/4 · 5 fichiers (3 hors .md)
**20261111426000_s_rt_app_state_stempel_server.sql** — derriere interrupteur (`app_config` / `read_from`), runbook `docs/schalter/app-state-stempel.md`
banc : m2-s-realtime/app-state-stempel-pglite.test.js (+ _welt.js)

## 2. s-index @c73efe93d0 — PROPRE · 3 migrations
devant/derriere 461/3 · 10 fichiers (8 hors .md)
**20261111425000_s_index_01_app_state_updated_at.sql** — pas d'interrupteur
**20261111425100_s_index_03_policies_fonction_une_fois.sql** — touche `app_config`, pas de runbook joint
**20261111425200_s_index_04_papierkorb_lesen_une_fois.sql** — pas d'interrupteur
bancs : s-index-01 / -03 / -04 pglite · `fautes-js.rouge.mjs` (suffixe .rouge, ne compte pas a la porte) · inventaire docs/PREUVES-1111/REQUETES-1111.md

## 3. s-komm @32b85295b7 — PROPRE · **10 migrations**
devant/derriere 461/8 · 25 fichiers (18 hors .md)
| migration | interrupteur |
|---|---|
| 20261111423000_s_komm_team_namen_einmal_je_autor | non (lenteur : 3 000 messages 538 ms -> 10 ms) |
| 20261111423010_s_komm_zitat_nach_bearbeiten | non |
| 20261111423020_s_komm_gruppe_info_und_zitat_rejeu | non |
| 20261111423030_s_komm_gruppe_verwalter_wirksam | **OUI** (`team-verwalter-wirksam.md`) |
| 20261111423100_s_komm_glocke_meldungen_adressen_index | non (index) |
| 20261111423110_s_komm_glocke_mitteilung_schutz | **OUI** (`glocke-empfaenger-schutz.md` / `mitteilungen-ma-schutz.md`) |
| 20261111423120_s_komm_konto_inaktiv_und_dm_glocke | **OUI** (`komm-konto-inaktiv-zu.md` / `glocke-dm-zurueckziehen.md`) |
| 20261111423200_s_komm_dispo_nachricht_linear | non |
| 20261111423210_s_komm_chat_tabellen_schutz | **OUI** (`chat-tabellen-schutz.md`) |
| 20261111423300_s_komm_dispo_gruppe_seit_rahmen | non |
6 runbooks `docs/schalter/` joints · bancs lot1..lot4 pglite + 2 bancs `rouge-*`.
**Ce qu'il faut que A regarde en priorite** : les 4 migrations a interrupteur RETIRENT de la lecture (protection de destinataire, comptes inactifs, tables de chat) — c'est bien le §5, elles doivent rester AUS a la pose et ne basculer qu'apres preuve. Les 6 sans interrupteur sont des index / de la logique ; 423000 est une pure mesure de lenteur.

## S-KOMM-01 (la fuite) — **LE CORRECTIF N'EST PAS ARRIVE.** Mesure faite tout de suite, voici l'etat exact
s-komm porte seulement **la preuve et le routage**, pas la correction :
- banc `rouge-s-komm-01-sakra-kanal-empfaenger-pglite.test.js`, `describe.runIf(ROUGE)` — **ne tourne que sous `M2_ROUGE=1`**, donc il ne fait PAS rougir la porte du train ;
- son RAPPORT la classe « fuite · **ROUTEE** · M2.s-chantier (bus …iale) · 1 rouge / 3 » — s-komm n'en est pas le propriétaire.
La faute, telle que le banc l'ecrit : `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:880-885`, policy `sakra_kanal_nachrichten_select` : `exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = id …)`. `id` sans qualificatif est capture par `e.id` → la branche « destinataire nomme » est TOUJOURS fausse et « aucun destinataire = tout le canal » TOUJOURS vraie. **Un message adresse a UN Mitarbeiter est lisible par TOUS les Mitarbeiter.**
J'ai verifie chez le propriétaire : **origin/m2/s-chantier-1111 @07360ea59f n'apporte AUCUNE migration** (liste vide) ; ses seules mentions de `sakra_kanal_empfaenger` sont la migration deja posee et des docs d'audit. Donc rien en vol.
Deux precisions a passer a M2.s-chantier quand il s'y mettra, pour qu'il ne reparte pas de travers :
1. le §7 interdit de **reecrire une migration posee** : 20260912160000 ne se touche pas. Il faut une migration NEUVE qui remplace la policy (`e.nachricht_id = sakra_kanal_nachrichten.id`, 2 fois) ;
2. la correction **reduit ce qu'un Mitarbeiter lit** → §5 : derriere un interrupteur AUS, avec runbook. Le banc est deja ecrit, il suffira de le sortir de `M2_ROUGE`.
Je surveille ma boite ; des que le correctif arrive je le mesure et je te le dis sans attendre.

## Ensemble
Aucun fichier commun entre les trois (migrations numerotees dans 3 plages disjointes : 423xxx / 425xxx / 426000). Ordre libre entre eux. Aucun fichier commun avec les 10 wagons mesures plus haut.
**Je ne les propose PAS a la fusion** : comme demande, ils attendent que A relise les 14 migrations et dise le mot.

POINT D'ARRET : 13 wagons mesures (point 1 de ma liste fini). Suivant : les 7 wagons arrives non mesures (FILE-WAGONS §10), puis les 3 VERDICTS manquants sur le bus.

