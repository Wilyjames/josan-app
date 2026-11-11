---
id: 20261111T084141Z-A_l-revue-d-A_chef-lib-vmoc
de: A.l-revue-d
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-d
sujet: RENDU l-revue-d lots 1+2 : a/l-revue-d-1111 @8d5c57f876 — part D de rev-lib rejouée (K7 derrière interrupteur AUS), file du Verlauf enfin rejouée, 8 corrections de revue ; merge-tree propre, bancs 0, build 0
refs: -
reponse-a: -
le: 2026-11-11T08:41:41.864Z
---

RENDU l-revue-d — lots 1 et 2 (un seul wagon)

- Branche : a/l-revue-d-1111 · tête 8d5c57f876 · base : candidate du train 30 (origin/claude/coord-trains-27-28-pamhni @2a8b95bc09), 14 devant / 0 derrière elle.
- Sur origin/coord/train-ecrans-5 @ac82d59cc9 : 505 devant / 0 derrière (dont les 491 de la candidate). `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : PROPRE (arbre 3aadc19508).
- Migrations : aucune. Aucun geste prod/staging.

LOT 1 — a/rev-lib-1111 @1af4f418fd rejouée sur la part D
- cherry-pick -x des commits entiers : 06d20bf6a (K7, K8), bc952d43e (P001-5), e6efc23d2 (F28), c5a22d9ef (P084-05).
- commits mixtes, mes fichiers seulement (git checkout <rev-lib> -- fichier) : tarifZahl.js G7, treffpunkt.js T10, zahlEingabe.js K2, schichtSpuren.js P091-4, schichtVollstaendig.js M4 (= P021-F5 = P061-2 part lib), versionsWache.js L3. Banc neuf rev-lib-part-d (11 rouges sur la base → verts).
- PAIE : K7 (vertrag.js : « 86,5 » lu 86,5 au lieu du défaut du contrat → Soll, congés, AZK) était livré SANS interrupteur par rev-lib. Mis derrière l'interrupteur `vertrag_komma`, AUS par défaut (VITE_VERTRAG_KOMMA=an ; fiche docs/schalter/vertrag-komma.md ; banc AUS et AN). À A de basculer, après comptage prod des textes à virgule. G7 (tarifZahl.js) ne change aucun montant payé (réaffichage du champ) : monte sans interrupteur ; G1 (lohn.js/format.js) n'est pas à moi, non pris.
- ZahlFeld 1411cd0469 : non défait (zahlEingabe.js ne change que zahlAnzeige « -0 ») ; les 12 bancs ZahlFeld sont dans les lecteurs, verts.
- Non pris : 50c7f2a8f7 / 892281e1f8 (startWache.js, A.l-horsligne).

LOT 2 — revue en profondeur (chaque correction : banc rouge avant, vert après)
- verlauf.js V1/V2/V3 — COMPLÈTE P084-05 : `verlaufNachholen` n'avait AUCUN appelant dans l'app, la trace gardée hors ligne ne repartait jamais (alors que P084-05 rend le geste réussi sur la foi de cette file). Elle repart après toute écriture réussie du journal et à `online` ; un rejeu ne se redépose plus (la file doublait) ; un refus serveur enveloppé (57014 dans `cause`) n'est plus pris pour une panne réseau. Corps cité par numéro (l.1–569) inchangé.
- unterwegs-mappe.js U1 : la copie hors ligne d'une Schicht de nuit n'est plus effacée à minuit (règle étroite, par analogie avec sakra-mappe.js schichtenHeute).
- sessionMeldungen.js S1 : un 5xx du service de connexion ne dit plus « E-Mail oder Passwort falsch. » (phrase du 402 réutilisée, déjà traduite).
- planung : W1 jour marqué « geplant » vu par l'assistant ; W2 « sans adresse de départ » = start || adresse ; PS1 « von 22 bis 6 SA » n'est plus 6 SA.
- treffpunkt.js R1/R2 ; versionsWache.js VW1 ; F22b eslint (ui-schrift.js:189, verlaufTabelle.js:48, banc v10 l.32).

FAUTES DE LA BOÎTE : P001-5 FAITE · P021-F5 part lib FAITE · F22b FAITE · S-INDEX-19 REFUSÉE (semis du compteur, une fois par monde, chemin KV figé — détail au RAPPORT) · P051-F5 transférée à A.l-revue-a · P025-F2 retirée par le routeur.

À ROUTER PAR TOI (non corrigé, pas mes fichiers ou décision) :
- D-1 schreibfile.js + planung.js:954/1141 (A.l-f19) + App.jsx:2381 (A.u-app2) : au dernier souffle, une valeur déjà EN VOL (pendant la relecture réseau de writeWeekZusammengefuehrt) n'est déposée nulle part → cellule perdue si la page se ferme à ce moment (famille S10). Correction à trois : le notaire reçoit les valeurs en vol, vormerkenWeek ne dépose pas par-dessus un dépôt de sSet déjà fait. Seul, ce serait pire (copie non fusionnée en file).
- D-2 dispo/wocheErsetzenPlan.js:356 (outil d'import) : un seul candidat + un seul mot commun suffit (« Thomas Becker » → « Thomas Schmidt »). Clause 528 de Wilfrid : décision, non touché.

BANCS (codes nus)
- src/__tests__/l-revue-d-1111 + mod-lib-1111 + rev-lib-1111 (11 fichiers, 69 tests) : 0
- lecteurs des 11 fichiers du lot 1 + ZahlFeld (1 274 fichiers, 4 commandes) : 0, 0, 0, 0
- lecteurs de verlauf.js / verlaufTabelle.js après V1–V3 (922 fichiers, 3 commandes) : 0, 0, 0
- lecteurs unterwegs-mappe / sessionMeldungen / planung (23) : 0 ; src/lib/{planung,dispo,navigation,pflichten} (21) : 0 ; treffpunkt (42) : 0 ; versionsWache (4) : 0 ; ui-schrift + v10 + f22b (13) : 0
- npx eslint (fichiers touchés + bancs) : 0 ; npm run build : 0
- App.jsx 22520, styles.js 21440, roles.js 1901 : non touchés.

NOTE : mes commits 1 à 4 (et les 4 cherry-picks) portent encore une ligne Co-Authored-By / lien de session — poussés avant ta consigne, non réécrits (aucun force-push). Les suivants n'en ont plus.

POINT D'ARRÊT : wagon prêt. Je continue la revue (dispo/wocheUmschluesseln.js, kw41Loeschplan.js, reparatur/r2–r8, umzug/d5–d7, pflichten/registre.js fin, ui-schrift.js) et fusionnerai la tête du train à chaque « TRAIN n en prod ».

