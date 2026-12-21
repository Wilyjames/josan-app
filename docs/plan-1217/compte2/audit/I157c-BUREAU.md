# I157c — inventaire « bureau seulement » (MA-NUR-ID.md, lignes 8d et 11-14) : un compte Mitarbeiter peut-il l'atteindre ?

Lecture seule, 19.12.2026, sur `reprise/c2-seul-sicht-ma-nur-ich-tete-1219`. L'app réelle est `src/legacy/App.jsx`
(`function MA` l. 19530 ; `screen==="ma"` rend `<MA>` l. 3292 ; `<Dispo>` seulement sous `screen==="dispo"&&!viewAsMa`,
l. 3284). Aucun fichier de paie ouvert (`src/lib/woche.js` cité par sa ligne d'import seulement : Plan.jsx l. 18).
Décision COORD2 : preuves et doc seulement ; les correctifs viendront sous `ma:sicht_nur_ich_1219` (nurIch1219.js).

| # | Site | MA ? | Preuve |
|---|---|---|---|
| 11a | `src/lib/planung/bestaetigteSchichtSchutz.js` `istPerson` l. 300, via `nochSeine` l. 311 / `entzogeneSchichten` l. 332 | **OUI** | App.jsx l. 20005 `<MaPlan>` (dans MA) → MaPlan.jsx l. 49 `Plan` → Plan.jsx l. 195/228 `<EntzogeneSchichten name maId={me&&me.id}/>` → EntzogeneSchichten.jsx l. 13. Garde : seulement `schichtSchutzAn()` (l. 12), aucun rôle. Repli au nom pour une case sans maId : la case d'un homonyme, même jour et même Kasten, compte « encore la sienne » → la ligne « Schicht entzogen » ne s'affiche pas (faux négatif ; affichage seul, aucune écriture). Zone libre : correctif possible sous la clé (passer par `meineId` côté MA). |
| 11b | idem, `zuvorBestaetigtVon` l. 429-430 | NON | seul appelant ZuvorBestaetigtMarke.jsx l. 13, monté App.jsx l. 10845 dans `PlanEdit` (l. 6934), sous `view==="plan"` de Dispo (l. 5724). Les gardes d'écriture `schutzTor`/`schutzMengeTor` ne sont appelées que dans PlanEdit (l. 7237) et n'utilisent pas `istPerson`. |
| 12 | `zwillingRegler/verhalten/aushangVorSchicht.js` l. 45 | NON | AushangVorSchicht.jsx l. 18 → UnbestaetigtBoard.jsx l. 16 → App.jsx l. 5744 (`view==="unbest"`, Dispo) ; double garde AushangVorSchicht.jsx l. 57 `AUSHANG_EMPFAENGER.includes(drole)` = `["einsatzleiter"]` (aushangVorSchicht.js l. 27). |
| 13 | `anforderungen/checklisteVorSchicht.js` l. 34 | NON | DispoAnforderungen.jsx l. 142 → KommTeam.jsx l. 65, 1147/1149 → TeamChat.jsx l. 23/48 → App.jsx l. 6136 (`view==="showroom"`, Dispo). KommTeam n'est importé nulle part ailleurs. |
| 8d | `zwillingRegler/etape5/ImpaktVorschau.jsx` l. 192 → `raccord7/stimme.js` `einsaetzeImZeitraum` l. 176 | NON | branche `geste==="urlaub"` seule (l. 191-192) ; son hôte : App.jsx l. 13596 dans `Antraege` (l. 13162), monté l. 5831 dans Dispo. Autres hôtes d'ImpaktVorschau, tous bureau : UnbestaetigtBoard l. 747, PlanSendenKnopf l. 155, SchichtDetail l. 578 (PlanEdit), Fahrgemeinschaft l. 526, UnterkunftBedarf l. 127, App.jsx l. 10947. |
| 14a | `bestaetigung/befehle.js` l. 223 (`schichtBestaetigen`, chemin non stellvertretend) `alleSchichtenVon(week, name)` | **OUI** | la réponse du MA à SA Schicht : MaPlan.jsx l. 233 `useBestaetigung(week,name,…)` → hooks.js l. 108 `antworten` ; et la cloche, App.jsx l. 19882-19884 `bestaetigungRepository.antwort({…, alleSchichten: bstAlleSchichten(w, e.name)})` (alias l. 409), sans maId. `alleSchichtenVon` ne filtre par maId que s'il en reçoit un (logic.js l. 449). Effet : via `materialisiereLegacy` (repository.js l. 145-152, appel l. 183), seulement s'il existe une confirmation v1 et que la clé de la personne n'est pas encore dans conf2 : les `schichtKey` de l'homonyme sont marqués « bestaetigt » sous la clé du MA. L'entrée de l'homonyme elle-même n'est pas modifiée ; effet indirect sur les lecteurs par Schicht (`bestaetigteJeSchicht`, bureau) : NON PROUVÉ. **Zone interdite** (bestaetigung) : couvert par le patch `besoins/I157/02` (alleSchichtenVon avec maId) à étendre à ces deux appels. |
| 14b | `bestaetigung/logic.js` l. 570 (`optimistischeAntwort`) | **OUI** (local) | hooks.js l. 105, même clic MA ; effet local seulement (cache optimiste de la requête). Zone interdite. |
| 14c | `bestaetigung/befehle.js` l. 474 (`ablehnungKorrigieren`) | NON | garde `rechte.fehler("bestaetigung", drole, …)` l. 443 ; appelant AblehnungKorrigieren.jsx l. 63 (bureau). |

## Suite proposée
- 11a (zone libre) : correctif sous `ma:sicht_nur_ich_1219` dans `EntzogeneSchichten` / `nochSeine` (vue MA : `meineId`), sur une
  branche au-dessus de la branche fondue, sur ordre de COORD2.
- 14a/14b (zone interdite) : patch besoins (passer `maId` à `alleSchichtenVon` dans `schichtBestaetigen` et dans la cloche
  App.jsx l. 19882 — App.jsx épinglé : 0 ligne ajoutée, donc par `bstAlleSchichten` lui-même), BESOIN COMPTE 1.
