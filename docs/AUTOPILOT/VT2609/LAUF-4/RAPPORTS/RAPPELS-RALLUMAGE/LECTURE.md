# Rallumage des rappels MA serveur — risque de rafale (K3, 07.11.2026)

Lecture seule. Sources : `20261106120600_lauf4_bestaetigung_erinnerung.sql` et
`20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql` à la tête 8b38f205d (k3/deploy-t24d),
`e6_glocke_setzen` (20261105040000), `glocke_empfaenger` (20261029180800), cron (20261105040300).
Version qui tourne après les deux poses : celle de **150200** (elle remplace `bestaetigung_erinnern` de 120600).

## (1) Ce que fait le code

**Déclencheur / cadence.** Aucun déclencheur sur les données. Le lot est un 5ᵉ bloc de
`ma_fristen_glocken()`, appelée par pg_cron `ma-fristen-glocken` = `23 6 * * *` UTC
(07:23 Berlin l'hiver, 08:23 l'été). **Une seule passe par jour.** Il n'y a donc PAS de cloche dans
« l'heure qui suit le rallumage », sauf si tu rallumes avant 07:23 Berlin ce jour-là, ou si quelqu'un
appelle `ma_fristen_glocken()` / `bestaetigung_erinnern()` à la main. La rafale éventuelle part en
UNE fois, au premier passage du cron après le rallumage.

**Interrupteur.** `coalesce(read_from->>'bestaetigung:erinnerung_server', 'an') = 'aus'` → `{lauf: aus}`.
⚠ La valeur par défaut est **« an »** : si la clé MANQUE dans `read_from` au moment de la pose, le lot
est ALLUMÉ. Poser `"aus"` AVANT les migrations (ce que tu prévois) est obligatoire. Requête `01`.

**Nuit.** Hors 07:00–20:59 Berlin → `{lauf: nacht}`. Le cron tombe à 07:23 : passe.

**Quelles cellules comptent (« offen »).** Une cellule du plan (plan_wochen / plan_bloecke / schichten /
schicht_zeilen ; non supprimée, belegt, avec heure/client/A-n°, ni « Storniert » ni « Ausfallschicht… »)
compte si **toutes** ces conditions tiennent :
- son début (date de la semaine + heure, Berlin) est **dans le futur** → **jamais après le début de la
  Schicht** ; les semaines passées ne produisent RIEN, même envoyées et jamais confirmées ;
- la semaine a été **envoyée** à la personne (`state:wa[<tag>_<nom>]` lisible comme horodatage) ;
- pas `bestaetigt` / `abgelehnt` dans `state:conf2` (ni ancienne confirmation hebdo `state:conf`) ;
- pas couverte par une absence **accordée** (urlaub/krank/abwesend, `genehmigt`, Urlaub seulement si sa
  Freigabe n'est pas autre que « freigegeben ») ;
- pas dans la liste des cellules orphelines à l'envoi (`state:wa_ohne`).

**Groupes et paliers.** Une cloche au plus par (semaine, maId) — pas par cellule. Le palier se compte en
**jours calendaires Berlin** depuis l'envoi : J+1 → Stufe 1 « Erinnerung », **J+3 → Stufe 2 « Letzte
Erinnerung »** (et la Stufe 1 est retirée). **Max 2 paliers.** Un palier atteint ne redescend pas. Sans
maId (ni dans la cellule, ni par le nom dans `mitarbeiter`) : compté, aucune cloche.
Destinataires : `glocke_empfaenger('ma:<maId>')` = profils **actifs** dont `mitarbeiter_id` = maId.

**Pas de répétition quotidienne.** `e6_glocke_setzen` fait un upsert sur (destinataire, quelle_id) : le
lendemain, même texte → `unveraendert`, pas de nouvelle cloche, pas de nouveau push. Une cloche n'est
relancée (created_at = now, push remis à zéro) que si son contenu change (passage 1→2), ou si elle avait été
retirée puis redevient due (renvoi de la semaine → nouveau cycle J+1).

**Retraits.** Tout répondu / toutes les Schichten commencées / absence accordée → la cloche est retirée
(`zurueckgezogen_am`), jamais supprimée.

**Sources illisibles.** `state:wa` ou `state:conf2` absent ou pas un objet → aucune cloche, une ligne
`event_log` `bestaetigung_erinnerung.quelle_unlesbar`. Requête `02`.

## Le risque de rafale : où il est, où il n'est pas

- **Pas de rafale depuis les vieux envois de semaines passées** : la garde « début futur » les écarte tous.
- **Rafale possible au PREMIER passage** : tous les groupes (semaine, personne) ouverts depuis ≥ 1 jour
  sonnent à la même minute (07:23), chacun avec un push. C'est le stock accumulé pendant que le lot était
  éteint.
- **Saut direct en « Letzte Erinnerung »** : tout groupe dont l'envoi date de ≥ 3 jours reçoit la Stufe 2
  dès sa première cloche, sans jamais avoir eu de Stufe 1. Cela touche surtout les semaines planifiées
  longtemps à l'avance et envoyées tôt. Requête `11` : répartition par ancienneté de l'envoi.
- **Plusieurs cloches pour une même personne** : une par semaine ouverte (2–3 semaines futures envoyées =
  2–3 cloches et pushes au même passage). Requête `10`, colonne `personnes_plusieurs_semaines`.
- **Ensuite** : au plus 1 nouveau push par (semaine, personne) au passage J+3, puis rien.

## (2) Les requêtes (`requetes.json`)

SELECT seuls, comptages seulement (aucun nom, aucun id). `app_state.value` casté en `::jsonb` après le
même nettoyage `\u0000` que le lot. Ne s'appuie que sur des fonctions déjà en prod : `kv_ts`
(20260912160000), `namens_schluessel` (20260912140000). Les fonctions `bestaetigung_*` sont recopiées en
SQL pur (trim JS, normalisation du nom, absences accordées).
Moment simulé : `now()` par défaut, ou, dans la même session, `set josan.simul_jetzt = '2026-11-08 07:23+01';`
avant les requêtes 10–13 pour estimer le premier passage du cron (le plus utile).

| clé | ce qu'elle donne |
|---|---|
| 01 | valeur brute de l'interrupteur, présence et horaire du cron, autres jobs de rappel |
| 02 | `state:wa` / `state:conf2` présents et lisibles comme objets ; nombre d'envois ; listes orphelines |
| 03 | cloches `bestaetigung-erinnerung:%` déjà existantes (attendu : 0) |
| **10** | **estimation du 1er passage : `cloches_stufe1`, `cloches_stufe2_letzte`**, personnes, profils destinataires, groupes sans maId, personnes avec plusieurs semaines |
| 11 | ancienneté de l'envoi des groupes (J0, J1, J2, J3–6, J7–13, J14–30, >30) |
| 12 | cellules : plan, futures, ouvertes et envoyées, couvertes par une absence ; nombre d'absences accordées |
| 13 | borne haute sans le filtre des absences (contrôle de 10) |

**Approximation connue (plutôt haute)** : la liste des cellules orphelines (`state:wa_ohne`, et sa
retrouvaille par contenu, « veraltet ») n'est pas recopiée. Les cellules qu'elle exclurait sont comptées
comme ouvertes, donc 10 peut SURestimer, jamais sous-estimer. L'ordre de grandeur est donné par `02`
(`wa_ohne_semaines`).

**Validé** sur PGlite avec un monde fabriqué de 6 cellules dont la réponse est connue (Stufe 2 à J+5,
Stufe 1 à J+1, une cellule confirmée, une malade accordée, une semaine passée, une sans maId) : toutes les
requêtes passent, et 10 rend `stufe1 = 1`, `stufe2 = 1`, `sans_ma_id = 1`, `profils = 2` comme attendu.
Harnais : `essai.mjs` à côté du JSON.

## Recommandation

1. Poser les deux migrations avec `read_from["bestaetigung:erinnerung_server"] = "aus"` déjà écrit (le
   défaut est « an »).
2. Lancer 01, 02, 03, puis 10 et 11 avec `josan.simul_jetzt` au prochain 07:23 Berlin.
3. Si `cloches_stufe2_letzte` est important (des « Letzte Erinnerung » sans Stufe 1 avant) et que c'est
   indésirable : rallumer quand même (un seul push par groupe), ou faire décider par Wilfrid avant. Le code
   n'offre aucune option « commencer à la Stufe 1 » sans nouvelle migration.
4. Rallumer APRÈS 07:23 Berlin : le premier passage aura lieu le lendemain matin, à 07:23, en une fois.
