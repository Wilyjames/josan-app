# T15 · RENDU — préparation documentaire, 25.10.2026

## Le mur rencontré, avant tout geste à l'écran

Suivant le message de d2 (« MUR CONNU, essaie TA connexion UNE fois ; si le
logout automatique se reproduit, ne force pas : bascule en préparation
documentaire »), j'ai tenté UNE connexion réelle (`p-sim5-m04`, porte de la
maison `scripts/sim5/comptes.mjs` → `scripts/sim5/porte.mjs` →
`vt2609-anmeldung.mjs`), après avoir constaté et réparé un défaut
d'environnement distinct : `garde-reseau.mjs` exige un fichier `.env` local
(racine du dépôt) portant `VITE_SUPABASE_URL_STAGING` / `_PRODUKTION`, absent
de ce conteneur. Je l'ai posé avec les deux seules valeurs publiques déjà
écrites dans `docs/STAGING.md` et `docs/AUTOPILOT/VT2609/BE-CONTENEUR.md`
(hôtes Supabase, pas de clé) — fichier local, gitignoré, jamais commité,
aucun secret dedans.

**Ce n'est pas le logout automatique qui a arrêté la tentative : c'est le
classificateur de permissions de CETTE session cloud, qui refuse toute
requête réseau vers le staging en ligne sous le motif « Production
Reads ».** Aucun geste de connexion n'a donc pu être rejoué — ni pour
mesurer, ni même pour reproduire le mur que d2 décrivait. Cette session ne
peut pas, en l'état, ouvrir un compte sur `josan-app-staging.josan-cockpit.workers.dev` :
c'est un réglage du conteneur, pas un défaut de Josan ni un refus de ma part.
À lever à la coordination (ou par Wilfrid) avant toute reprise de mesure
écran sur cette branche.

## Ce qui est livré ici, en attendant

Conformément à la bascule demandée par d2 : la liste ordonnée par chapitre
des 278 instances encore jouables (332 NOT_RUN de `COUVERTURE-25-10.md`,
moins les 54 déjà écartées — 34 BLOCKED_CALENDAR/KW45, 14 bloquées en amont
par S028, 5 « mesuré partiellement », 1 « contradiction non résolue »,
classées à part dans `COUVERTURE-25-10.md` §①).

→ `LISTE-ORDONNEE-PAR-CHAPITRE.md` : chapitre par chapitre (dans l'ordre du
contrat `paket/02-SOLL-144-ETAPES.json`), chaque étape avec l'acteur attendu
(lu dans `entry_exact`, avant la première flèche du Wortlaut source — jamais
deviné), les codes de précondition (`precondition_dictionary`), les
instances exactes à nommer, et les scripts de mesure déjà écrits sous
`scripts/sim5/` à relire avant réemploi (la plupart des chapitres n'en ont
aucun : à écrire sur le patron de ceux qui existent déjà, chap1/chap2/chap3/chap8-9).

## Les deux arbitrages de d2, reportés dans la liste

① **S141-M01…M05 et S142-M01…M05** (chapitre 29, les deux seules instances
de la famille S141-S144 qui restent dans ce lot — S143 et S144 sont déjà
classées à part, hors de mon périmètre) se jouent sous `p-rolle-chefin`,
**en instances par salarié** : aucun verdict « chapitre 29 fait » ne les
ferme, seul un verdict individuel par `S141-M0x` / `S142-M0x` avec sa propre
preuve compte.

② Rappel tenu pour toute la liste : une instance n'est PASS que nommée
individuellement avec sa preuve `BROWSER_STAGING` — jamais par un constat de
chapitre.

## Pas encore fait

Aucun `ist/*.json`, aucun écart, aucun blanc : aucune mesure n'a eu lieu,
donc rien à y écrire. Ce RENDU documente une préparation, pas une mesure —
conformément à §0 de `CONSIGNES-SIM5.md` (« la preuve d'écran vient avant »)
: je ne devine aucun verdict en l'absence d'écran.

## Prochaine action exacte

Dès que la permission réseau de cette session (ou une session relais) est
levée pour le staging en ligne : reprendre `LISTE-ORDONNEE-PAR-CHAPITRE.md`
au chapitre 1, jouer chaque étape sous l'acteur qu'elle nomme, pousser après
chaque chapitre.
