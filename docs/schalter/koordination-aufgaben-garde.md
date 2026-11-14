# Interrupteur : porte C15 `e18_01` — la garde serveur des Aufgaben de `state:koordination` (D3, R3 koord / T1)

Lot D3 du train 39 (audit M4 du 13.11.2026, ordre hy1q), porté par M2.s-droits37. Migration `20261113432920_t1_koord_aufgaben_garde.sql`
(numéro et relecture A.mig, vyqf). Origine : audit C.aud-vorschl T1 + R3 (MAJEUR droits, 07.11.2026), migrations 20261107135300/135400
retirées du train 25 par `cbe1cb245d` et jamais posées.
**Position par défaut : AUS.** Porte C15 `e18_01` de `app_state_c15_schalter` (posée `scharf = false`, `on conflict do nothing`), lue par
`public.c15_tuer_zu('e18_01')` en première ligne de `public.koord_t1_urteil(...)` (pas une entrée : ni anon ni authenticated, ni trigger ni policy),
appelée UNE fois par `c15_e18_garde` (corps posé 160200 + cet appel).

V2 (13.11 ~21:20Z, décision M4 ib1d « option A », avis A.mig 4rtx) : la clé `read_from["koordination:aufgaben_garde"]` et
`koord_aufgaben_garde_an()` de la v1 (jamais posées) sont retirées. Nom `e18_01` et non « e18_t1 » : la table impose
`tuer ~ '^e[0-9]{2}(_[0-9]{2})?$'`. Le Rechte-Editor lit la porte : `sonder.koordination_ueber` n'est « Server prüft »
que quand `e18_01` est scharf (`SERVER_GEPRUEFT_WENN_SCHARF.e18_01`, banc c15-e21).

## Le défaut
`c15_e18_garde` (corps posé `20261031160200`) ne garde que la part `ziele` de `state:koordination`. 15 profils ont `schreiben.koordination`.
Par REST, un profil qui n'a pas donné une Aufgabe peut la passer à « geprueft », la stornieren, la rouvrir, vider `todos`,
ou effacer la tâche qu'on lui a donnée. Les juges (`darfAufgabePruefen`, `darfAufgabeMelden`) ne vivent que côté client.

## Ce qui change
| Porte | Avant / AUS | AN (scharf) |
|---|---|---|
| `e18_01` | corps de 160200, à l'identique (banc ④) | le bloc T1 juge `todos` et `berichte` (mêmes juges que le client), sinon 42501 |

Porte scharf, seulement pour une session Dispo :
- statut `geprueft` / `unzureichend` / `verworfen` / `storniert` : le donneur (`gesetztVon`, sinon `zugewiesenVon`, sinon « teamleiter ») ou `sonder.koordination_ueber` ;
- statut `erledigt` : l'Abteilung porteuse, le donneur ou `sonder.koordination_ueber` ;
- sortie d'un état final : `sonder.koordination_ueber` ; lever une Prüfung (geprueft → erledigt / unzureichend) : aussi `geprueftVon` ou `sonder.pruefung_aufheben` ;
- donneur / porteur / origine changés : le donneur d'avant ou `sonder.koordination_ueber` ;
- tâche retirée : son donneur ou `sonder.koordination_ueber` ; le porteur seulement pour une tâche sans donneur (`quelle` selbst) ;
- rapport (`berichte`) d'une AUTRE Abteilung retiré ou réattribué : `sonder.koordination_ueber` seul.

## Qui perd quoi (sous AN)
`sonder.koordination_ueber` : administrator, geschaeftsfuehrung → **ne perdent rien**.
`sonder.pruefung_aufheben` : administrator, teamleiter.
Les 13 autres profils avec `schreiben.koordination` (einsatzleiter, fahrgemeinschaft, fuhrpark, kraftstoff, ln_manager, lohn,
materialwirtschaft, projektmanager, qualitaetsmanagement, statistiker, teamleiter, unterkunft, verwaltung) perdent, sur les
Aufgaben qu'ils n'ont PAS données : la validation finale, le storno, la réouverture d'un état final, le changement de donneur,
l'effacement ; et l'effacement des rapports d'une autre Abteilung. Ils gardent tout sur leurs propres tâches et l'« erledigt » des tâches qu'ils portent.
L'app fait déjà ces contrôles côté client : un usage normal de l'écran ne voit aucune différence.

## Preuves (sous le piège, PGlite, monde = toutes les migrations + droits de prod)
- `src/__tests__/audit-droits/t1-aus-und-anon-pglite.test.js` : ①⁰ la migration pose `e18_01` scharf = false ; ① AUS (posée / remise à false) = aujourd'hui ; ② scharf → 42501 ;
  ③ anon et authenticated n'appellent pas `koord_t1_urteil(...)` (42501) ; ③b rejouer l'insert n'écrase pas une porte scharf ; ④ AUS = monde sans 432920 (5 écritures, mêmes codes et valeurs).
- porte scharf : `t1-koord-pruefung-serverseitig`, `t1r-luecken`, `t1s-porteur-loescht`, `t1-koord-garde-zeugen` (pglite).

- `src/__tests__/rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung-pglite.test.jsx` : la Kennzeichnung reste juste sous AUS et sous AN.

## Allumer / revenir
Staging puis prod, sonde avant et après (A.mig) :
`update public.app_state_c15_schalter set scharf = true where tuer = 'e18_01'`.
Retour : `update public.app_state_c15_schalter set scharf = false where tuer = 'e18_01'`.
Retour complet de la migration : ROLLBACK de son en-tête (corps 160200, puis drop de `koord_t1_urteil(text, text, text, text)` ; la ligne `e18_01` reste, sans effet).
