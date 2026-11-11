# Revue 20 « ketten » — 11.11.2026 (branche a/rev-ketten-1111)

Audit fusionné et jugé : `a/mod-ketten-1111` @ 7fa6d8d3b5 (dernier fetch : aucune avance).

## (a) Corrections de la revue
| id | gravité | fichier:ligne | entrée → obtenu → attendu | commit |
|---|---|---|---|---|
| D-3 | moyenne | components/ErsatzVorbereiten.jsx:201,175,208,236 | étape « plan_ersetzen » → « Tür: planungRepository.writeWeekZusammengefuehrt · plan », « dokument · 68 », « Vorbedingung: plan_geschrieben », portes cibles « lib/audit/probe.js#auditProbe » → « Tür: Wochenplan speichern · Wochenplan », « Dokument · 68 », « Ersatz im Wochenplan eingetragen », « Audit-Probe » (codes gardés dans les données) | e2761bcb77 |
| R-1 | haute | components/ErsatzKetteHost.jsx:189-196 | double tap sur « Ja geben » / « Als Ersatz wählen » dans le même rendu → 2 appels à la porte → 1 seul | c4039ede88 |
| D-2 | moyenne (TRANCHÉ) | ErsatzKetteHost.jsx:243, ErsatzVorbereiten.jsx:253 | un tap sur « Zurückziehen » → réécrit le plan, motif fixe « Zurückgezogen » → question + motif obligatoire, motif saisi au Verlauf | 48cd076865 |
| D-1 | moyenne (TRANCHÉ) | KetteSteuerung.jsx (bloc abgebrochen) | chaîne interrompue → aucun geste, aucune explication → phrase « wird nicht wieder geöffnet … im zuständigen Bereich erledigen » | 3212b50a53 |
| R-2 | haute | ErsatzKetteHost.jsx:47-48 (`ersatzKennung`, de l'audit) | deux « Adel Muster » aux Stammdaten → identifiant du premier (confirmation envoyée à une autre personne) → aucun identifiant, « nicht eindeutig » | 3f00f29ef0 |
| R-3 | moyenne | ErsatzVorbereiten.jsx:304 | prévisualisation non lue → bouton « Ersatz bestätigen und Kette starten » posé sans étapes (§10) → pas de bouton, « Nicht bewertet » | 40f62debfc |

## (b) Verdict sur l'audit
- 60ea2d7 (sid du Wochenplan + identifiant du remplaçant) : BON sur le fond ; CORRIGÉ 3f00f29 (homonymes). Note : un dossier ouvert AVANT (id par place, sans sid) n'est plus retrouvé par l'hôte (non supprimé) ; il ne pouvait de toute façon pas passer l'étape 1.
- 01fa550 (échec de porte dit, profil du oui par son nom) : BON.
- 755ddcb (réponse tardive d'une autre Akte, chaîne interrompue sans gestes) : BON.
- 7fa6d8d (« Als Ersatz wählen », aria-label des questions) : BON.
- Banc mod-ketten-1111-host ② : réécrit aussi strict (le retour passe un motif saisi, D-2).

## (c) Hors périmètre
- src/lib/ketten/repository.js:620-660 (`vorbereiten`) + :185 (`ketteId`) — D-1, voie écartée mais décrite : pour rouvrir une chaîne neuve après interruption, `vorbereiten` devrait, quand `da && da.abgebrochen`, réécrire l'entrée interrompue sous `${id}~abgebrochen~${da.abgebrochen.rang}` (rien supprimé) puis ouvrir un dossier neuf sous `id`, et tracer `kette_neu_eroeffnet`. Aujourd'hui (obtenu) : `vorbereiten` sur un dossier interrompu dont aucune étape n'est partie RÉÉCRIT son contexte (écrit sur une chaîne morte) → attendu : refus `schon_abgebrochen` (une ligne : `if (da && da.abgebrochen) return kRefus("schon_abgebrochen");` après `const da = findeK(alt, id);`).
- src/legacy/App.jsx:12230 : l'hôte du Wochenplan ne passe pas `maIdVon` (repli par les Stammdaten, juste depuis R-2) ; ajout possible `maIdVon={(n)=>maByName(data.stammdaten,n)?.id}` en remplacement une-pour-une.

## (d) Bancs
`npx vitest run src/modules/ketten src/lib/ketten <13 bancs qui lisent le module> --maxWorkers=4` → 17 fichiers, 581 tests, exit 0. `npx eslint src/modules/ketten` → 0.
Invariants : App.jsx 22520, styles.js 21440, roles.js 1901 — `git diff --numstat` vide.
