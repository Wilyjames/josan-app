# Interrupteur `koordination:aufgaben_garde` — la garde serveur des Aufgaben de `state:koordination` (D3, R3 koord / T1)

Lot D3 du train 39 (audit M4 du 13.11.2026, ordre hy1q), porté par M2.s-droits37. Migration `20261113432920_t1_koord_aufgaben_garde.sql`
(numéro et relecture A.mig, vyqf). Origine : audit C.aud-vorschl T1 + R3 (MAJEUR droits, 07.11.2026), migrations 20261107135300/135400
retirées du train 25 par `cbe1cb245d` et jamais posées.
**Position par défaut : AUS.** Clé `read_from["koordination:aufgaben_garde"]`, lue par `public.koord_aufgaben_garde_an()` (serveur seul).

## Le défaut
`c15_e18_garde` (corps posé `20261031160200`) ne garde que la part `ziele` de `state:koordination`. 15 profils ont `schreiben.koordination`.
Par REST, un profil qui n'a pas donné une Aufgabe peut la passer à « geprueft », la stornieren, la rouvrir, vider `todos`,
ou effacer la tâche qu'on lui a donnée. Les juges (`darfAufgabePruefen`, `darfAufgabeMelden`) ne vivent que côté client.

## Ce qui change
| Clé | Avant / AUS | AN |
|---|---|---|
| `koordination:aufgaben_garde` | corps de 160200, à l'identique (banc ④) | le bloc T1 juge `todos` et `berichte` (mêmes juges que le client), sinon 42501 |

Sous AN, seulement pour une session Dispo :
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
- `src/__tests__/audit-droits/t1-aus-und-anon-pglite.test.js` : ① AUS (absente / « aus ») = aujourd'hui ; ② AN → 42501 ;
  ③ anon et authenticated n'appellent pas `koord_aufgaben_garde_an()` (42501) ; ④ AUS = monde sans 432920 (5 écritures, mêmes codes et valeurs).
- sous AN : `t1-koord-pruefung-serverseitig`, `t1r-luecken`, `t1s-porteur-loescht`, `t1-koord-garde-zeugen` (pglite).

## Allumer / revenir
Staging puis prod, sonde avant et après (A.mig) :
`update public.app_config set value = value || '{"koordination:aufgaben_garde":"an"}'::jsonb where key='read_from'`.
Retour : `update public.app_config set value = value - 'koordination:aufgaben_garde' where key='read_from'`.
Retour complet de la migration : ROLLBACK de son en-tête (corps 160200, puis drop de `koord_aufgaben_garde_an()`).
