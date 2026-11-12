# ÉTAT POUR PASSATION (11.11.2026, ~01:20)
- **Où je m'arrête** : tous les envois traités (audit d0a79ea8ac fusionné et relu ; rev-chat @61524bbb84 fusionné ; H1-H3 ; B2/B5/B8/B13 ;
  banc de temps ① (cause trouvée, corrigée) ; parcours 077, 067, 085, 087, 097, 057 dans le périmètre). Aucun WIP non poussé.
- **Prochaine étape** : (1) refaire `git fetch origin a/mod-dispoteam-1111` et relire tout commit après d0a79ea8ac ; (2) Lot C (App.jsx) :
  App.jsx:6139 passer `fokusKonvId={chatZiel} onFokusVerbraucht={()=>setChatZiel(null)}` à TeamChat ; App.jsx:4335 ajouter
  `usePostfachUngelesen(drole, lesId)` (src/modules/dispoteam/komm/postfachZahl.js) — puis rejouer les cas P067-2/P067-3/P057-1 des
  branches de parcours ; (3) le propriétaire : bascule `komm:antraege_ansicht` (docs/schalter/komm-antraege-ansicht.md).
- **Derniers bancs (codes nus)** : vitest src/modules/dispoteam + src/__tests__/mod-dispoteam-1111 + src/__tests__/rev-dispoteam-1111 +
  v10.ladewache-echter-geste + ma-chat-sprache-ui + src/__tests__/rev-chat-1111, --maxWorkers=4 → 0 (122 fichiers, 756 tests) ;
  npx eslint (fichiers touchés) → 0 ; vite build → 0 (dist/assets 133) ; numstat App.jsx/styles.js/roles.js vide.

# Revue dispoteam (11.11.2026) — a/rev-dispoteam-1111

Base : claude/coord-trains-27-28-pamhni ; audit fusionné : a/mod-dispoteam-1111 @d0a79ea8ac (mod-dispoteam 1 à 18).

## Corrections de la revue
| id | gravité | fichier:ligne | entrée → obtenu → attendu | commit |
|---|---|---|---|---|
| H1-Anfragen | moyenne | komm/AnfragenTeam.jsx:31 | une source en panne, file vide → « Wird geladen … » sans fin → « Nicht gelesen: Kraftstoff — Erneut versuchen » (dépend de useAnfragen().fehler, a/rev-mitteilungen-1111 ; sans lui : inchangé) | 04c64d6e0f |
| H1-Alle | moyenne | komm/KommTeam.jsx:577 | panne de lecture « Alle Mitarbeiter » → fil vidé → fil gardé ; seul null (plus membre) vide (contrat rev-chat 4 d56afd0b99) | 903198d819 |
| H2/D6 | mineure | audio/aufnahme.js:33,147 | stop() lève → « … nicht gestartet » → « Aufnahme konnte nicht beendet werden » (TRANCHÉ ; garde chat = rev-chat 5 repris à l'identique da70b62f62) | 08cf7d024a |
| P077-2 | majeure | komm/KommTeam.jsx:939 | téléphone, fil ouvert, Retour → quitte Team (/abwesenheiten) → ferme le fil, reste sur /showroom. Posée en d99b412503 (l. 442) ; l'audit a posé la même (mod-dispoteam 14/17, l. 939) : la mienne retirée pour ne pas doubler l'étape, mes 2 cas navigateur verts sur la sienne | d99b412503 + retrait |
| B2 B5 B8 B13 | mineures (fenêtre plus ouverte en prod) | components/DispoTeamPanel.jsx:325,234 ; DispoGruppe.jsx:60,115 ; Moderne.jsx:121 ; hooks.js ; gruppe.js:69 | envoi raté perdu au changement de fil / citation d'un message retiré lisible / barre de réactions qui reste ouverte / groupe qui ramène en bas | 8e0a0ff530 |
| B5-Team | moyenne | komm/KommTeam.jsx:641 ; gruppe.js:73 | citation d'un message retiré (1:1, Ganzes Team) → texte encore lu → « Nachricht zurückgezogen » | dd8051551c |
| ZEIT① | moyenne (perf + banc) | hooks.js feldHoehe ; DispoTeamPanel.jsx:357 ; KommTeam.jsx:147 | chaque touche : 3 mises en page du fil (1000 msgs : 22 touches = 4,5 s) → 1 ; banc ① 45,6 s → 18,8 s, borne 16 ms intacte | 88db81c986 |

## Verdict sur l'audit
- mod-dispoteam 1 (D1 gestern, D2 vor 60 Min.) : BON. 2 (D3 groupe sur panne) : BON. 3 (D4 présence sans adresse) : BON, TRANCHÉ conservé.
- 4 (D5 audio même id) : BON ; son libellé d'arrêt retiré au 7 → CORRIGÉ 08cf7d024a. 5 (D7/D8) : BON. 6 (D9-D11) : BON. 7 : remplacé par 08cf7d024a.
- 8 (K1-K5, réactions sans effet retirées des groupes/archives, Dringend retiré des groupes Team) : BON ; Dringend des groupes à remettre après fusion de rev-chat 6 (voir décisions).
- 9 (K16 brouillon) : BON, bancs réécrits aussi stricts. WIP (F09, K14, C6 « Freitag » TRANCHÉ, K15, B4, B6, B7) : BON. 10 : BON (parité aussi stricte). 11 (P017) : BON.
- 12 (présence après reconnexion), 13 (Schwarzes Brett dans Team, inerte sans brettProps d'App), 15 (hors ligne, ResizeObserver), 16 (texte de recherche vide), 18 (banc) : BON. 14/17 (Retour ferme le fil) : BON, ma correction en double retirée.
- Chaque fichier de bancs de l'audit rougit sur le code d'avant l'audit (cas verts = témoins). Sans banc de comportement : K2, K4, K9, K15 (relus : justes).

## Hors périmètre / dépendances
- KommTeam.jsx:1184 : une fois rev-chat 6 (6ec991eb58, gruppenServer.senden 6ᵉ argument) fusionné, remettre `dringendOk` pour gId (Verwalter) et passer `!!dringend` en 6ᵉ argument à KommTeam.jsx:836. Pas fait ici : sans rev-chat 6 le bouton enverrait un message ordinaire en silence.
- Reste de lenteur à la frappe (ancienne fenêtre, 1000 msgs) : React réécrit le nœud texte du textarea à chaque touche (defaultValue) → ~67 ms de recalcul de style ; aucune règle :has() seule n'en est la cause (mesuré en les coupant une à une). À regarder côté styles globaux.
- App.jsx doit passer `brettProps` à TeamChat pour que la ligne « Schwarzes Brett » s'ouvre dans Team (mod-dispoteam 13) ; sans lui, comportement d'avant.

## Second envoi (chefs de groupe 2 et 7) — rev-dispoteam 10 et 11
- a/rev-chat-1111 @61524bbb84 fusionné (conflit du garde audio : version rev-chat, sur-ensemble).
- F20-H3 : Dringend du Verwalter dans un groupe Team (0a7da4798d) ; 2 bancs de câblage réécrits aussi stricts.
- Parcours 067/085/087 (d57a246b18) : P067-1, P067-2 (part Team), P067-3 (part Team), P067-4, P067-5 = P085-4 = P087-F5,
  P085-5, P087-F2 (+ maxLength retiré), P085-1 = P087-F1 derrière `komm:antraege_ansicht` (AUS, POUR LE PROPRIÉTAIRE).
  Banc p027-6 ② de l'audit réécrit (il épinglait le cul-de-sac go("msgs")).
- Reste chez Lot C (App.jsx) : passer `fokusKonvId={chatZiel} onFokusVerbraucht={()=>setChatZiel(null)}` à TeamChat (App.jsx:6139) ;
  la Lage (App.jsx:4335) ajoute `usePostfachUngelesen(drole, lesId)` de src/modules/dispoteam/komm/postfachZahl.js ; startTag.js:134 (Revue smart).
- dist/assets : 133 fichiers (inchangé).

## Troisième envoi (parcours 097 et 057)
- P097-1 (brouillon par chat, en mémoire, TRANCHÉ) et P097-5 (Entrée sur saisie vide : rien) : 251f01348d. P097-2 = P077-2, déjà vert.
- P057-5 (initiales du Postfach) : bdbb31caba. P057-4 = P067-5, déjà vert (d57a246b18). P057-1 et 057 ② : App.jsx, Lot C.
