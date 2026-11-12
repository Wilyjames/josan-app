# RE-MESURE 24.10.2026 · ligne S1C · p-sim5-m04, p-sim5-m05

Sous-agent de d2 (repartage du 24.10). Comptes exclusifs de cette ligne :
`p-sim5-m04@josan-test.invalid` (Daria Muster, fixture M04/B, « 100 SI
Sicherungsposten ») et `p-sim5-m05@josan-test.invalid` (Elena Beispiel,
fixture M05/C, « 150 SA Sakra »). Aucun autre compte touché.

- **Quand** : 24.10.2026, ~18h00-18h10 UTC (20h00-20h10 Berlin), reconnaissance
  générale ; 25.10.2026, ~00h35-00h50 UTC, passe S063.
- **`build_servi`** lu sur la page : **`index-Cj1OXjO1.js`** le 24.10
  (identique sur les deux comptes à ce moment-là), **`index-BmqQyz9R.js`**
  depuis le 25.10 00h35 (les deux comptes relus sur cette tête — cf.
  `ist/p-sim5-m04.json`, `ist/p-sim5-m05.json` réécrits à cette heure ;
  d2 situe cette tête à `5dacd70bd`, train 12 + hotfix). Les constats de
  fond (zéro mission KW43-45, pas de véhicule/logement/Fahrgemeinschaft
  pour M04, véhicule SIM5-VC pour M05, etc.) ont été revus identiques sur
  les deux builds.
- **Staging** : `https://josan-app-staging.josan-cockpit.workers.dev`
  (aucune requête vers la production — garde réseau `garde-reseau.mjs` posée
  sur les deux contextes, cf. journaux dans `ist/*.json`).
- **Jour réel** : samedi 24.10.2026 (aucune mission n'est plantée ce jour-là
  côté fixture — missions A/B/C du lundi au vendredi).
- **Méthode** : connexion réelle par la porte de la maison
  (`scripts/sim5/comptes.mjs#ouvrirCompte`), six écrans visités côté
  Mitarbeiter (`profil`, `plan`, `antr`, `heute`, `material`, `chat`),
  capture plein écran + texte visible (`innerText`) + refus éventuels
  (`.jg-err`/`role=alert`) + onglets de la coque. Trois semaines du Plan
  relues (KW43, KW44, KW45) pour chercher une mission assignée. **Aucune
  écriture volontaire** : rien n'a été soumis, aucun bouton « Speichern »,
  « Melden » ou « Senden » n'a été cliqué.
- Preuves : `evidence/remesure-24-10-S1C-<compte>-<écran>/*.png`,
  données brutes `ist/p-sim5-m04.json`, `ist/p-sim5-m05.json`,
  `ist/p-sim5-m04-kw45.json`, `ist/p-sim5-m05-kw45.json`. Scripts ajoutés :
  `scripts/sim5/remesure-s1c.mjs`, `scripts/sim5/remesure-s1c-kw45.mjs`.
- **25.10, ~00h35-00h41 UTC** : passe complémentaire S063 (Unterkunft),
  sur autorisation explicite de d2 — voir section « S063 instruit » dans
  ÉCARTS. `build_servi` à ce moment-là : `index-BmqQyz9R.js` (a changé
  depuis la veille ; d2 situe la tête `5dacd70bd`, train 12 + hotfix).
  Script ajouté : `scripts/sim5/s063-unterkunft-problem.mjs`. C'est la
  SEULE écriture volontaire de toute cette passe, nommée comme telle dans
  le texte saisi lui-même et deux fois ici.

## Portée exacte (PLAN-DE-JEU.md, compte = p-sim5-m04 ou p-sim5-m05)

23 étapes × 2 comptes = 46 instances : S004, S012, S018, S021, S032, S033,
S038, S042, S046, S048, S049, S050, S051, S056, S063, S066, S070, S071,
S073, S079, S089, S108, S112. Dont les 3 DENY de `PLAN-DE-JEU.md` qui
tombent sur ces comptes : **S079-M04** (DENY), **S089-M04** et **S089-M05**
(DENY).

**Limite assumée de cette passe** : une mesure de RECONNAISSANCE À L'ÉCRAN
(présence de l'écran, du bouton, du contenu réel), pas un rejeu assertion
par assertion de chaque P0x/N0x du contrat (qui suppose des écritures —
déposer une demande, confirmer, scanner un retour — hors mandat d'une
re-mesure en lecture). Chaque ligne ci-dessous dit explicitement ce qui a
été vu et ce qui ne l'a pas été.

## ÉCARTS (preuve d'écran)

**Aucun écart tranché.** Un point reste ouvert, instruit le 25.10 sur
autorisation explicite de d2 (coordinatrice), relayée par le propriétaire — voir
« S063 instruit » ci-dessous : les deux lectures possibles y sont rendues
avec ma recommandation, le tranchage reste à d2/le propriétaire.

### S063 instruit — « Problem melden » (Unterkunft) proposé sans logement assigné

**Contexte** : le propriétaire a demandé de vérifier avec d2 avant toute écriture
sur Unterkunft. d2 a répondu le 25.10 (message reçu par `ReadNotifications`,
canal `send_message` — ma propre tentative de la joindre en retour a échoué,
« elevated_session_untrusted_device ») en autorisant deux temps sur
STAGING uniquement : ① ouvrir le formulaire en lecture pour M04 **et**
M05 ; ② si besoin, UN Senden sur M04 seul puis une contre-épreuve (second
clic identique, contrôle DOUBLE CLICK). Fait tel quel, rien d'autre.
`build_servi` à cette mesure : **`index-BmqQyz9R.js`** (a changé depuis la
veille — d2 signale la tête `5dacd70bd`, train 12 + hotfix).

**① Lecture (M04 et M05)** : le formulaire « Problem in der Unterkunft
melden » est **identique** pour les deux comptes — un seul champ texte
libre (« Was ist das Problem? (Heizung, Schlüssel, Platz, Sauberkeit …) »,
obligatoire), bouton « Melden » désactivé tant qu'il est vide, bouton
« Abbrechen ». **Aucun champ ne désigne un logement** : pas de liste à
choisir, pas d'adresse pré-remplie, rien qui réagisse au fait qu'aucune
Unterkunft n'est assignée. Capture : `evidence/s063-unterkunft-p-sim5-m04/modale-1-ouverte.png`,
données `ist/s063-p-sim5-m04-lecture.json`, `ist/s063-p-sim5-m05-lecture.json`.

**② Écriture (M04 seul, deux fois, geste identique — texte de mesure
explicitement nommé comme tel, dans RENDU et dans la donnée elle-même)** :
les deux Senden **réussissent** sans aucun refus ni bandeau (`refus_lu` =
`null` les deux fois) et déclenchent, à chaque clic, la MÊME séquence
réseau vers le staging (jamais la production) : quatre `PATCH
/rest/v1/app_state` à 200 puis **`POST /rest/v1/rpc/glocke_senden` à
200** — l'appel qui pousse une notification. **Deux clics identiques =
deux écritures distinctes et deux notifications envoyées**, aucune
déduplication ni confirmation « déjà signalé » vue à l'écran. Après
rechargement complet, le bouton revient à son état normal « ⚠ Problem
melden » : **aucune trace visible côté Mitarbeiter** qu'un signalement a
été fait (pas d'historique, pas de mention de la date, rien). Données :
`ist/s063-p-sim5-m04-lecture-envoi-contre-epreuve.json` (`ecritures_envoi_1`,
`ecritures_envoi_2`), captures `apres-envoi-1.png`, `apres-envoi-2.png`,
`apres-rechargement-final.png` dans `evidence/s063-unterkunft-p-sim5-m04/`.
**Je n'ai pas ouvert le compte `p-rolle-unterkunft`** (hors de mon
périmètre de comptes) : je ne peux donc pas confirmer moi-même la cloche
reçue côté Unterkunftmanager ni la ligne du registre — seul le
`POST .../rpc/glocke_senden` à 200 en est la preuve côté salarié.

**Les deux lectures possibles, comme demandé par d2** :
1. **C'est un écart** : le bouton devrait suivre l'assignation (ne
   s'afficher, ou n'écrire, que si une Unterkunft existe) ; en l'état il
   crée un dossier et une notification **orphelins** — rattachés à
   personne, et sans déduplication au double clic.
2. **C'est un choix assumé** : tout Mitarbeiter peut signaler un souci de
   logement même sans affectation actuelle (ex. en cherche un, ou
   signale un logement qu'il attend) ; le dossier remonte quand même à la
   Verwaltung/Unterkunftmanager, qui sait le rattacher humainement.

**Ma recommandation** : le geste RÉUSSIT et écrit réellement (ce n'est ni
un refus motivé, ni un no-op) — donc lecture ② est la plus probable
*si* le dossier reçu côté bureau porte bien le nom du salarié (ce que je
n'ai pas pu vérifier, hors de mon périmètre de comptes). Ce qui reste,
dans les deux lectures, un point à corriger à part : **l'absence de
déduplication au double clic** (deux signalements identiques envoient
deux notifications) relève du contrôle transversal X07/X08, pas de S063
lui-même.

## BLANCS (cause nommée)

| # | Instances concernées | Cause exacte vue à l'écran | Preuve |
|---|---|---|---|
| 1 | S021-M04, S021-M05, S032-M04, S032-M05, S033-M04, S033-M05, S073-M04, S073-M05 | **Aucune mission assignée à M04 ni M05**, vérifié sur trois semaines consécutives au 24.10 : KW43 (19-25.10, semaine courante) « 0 Einsätze · 0:00 h » et « Diese Woche keine Einsätze », KW44 (26.10-01.11) « 0 Einsätze · 0:00 h », **KW45 (02-08.11, la semaine du scénario fixture) « 0 Einsätze · 0:00 h »** pour les deux comptes. Ces étapes supposent une mission/Schicht ouverte (confirmation, PSA liée à la mission, trajet) : rien à ouvrir tant qu'aucune Schicht n'est plantée sur ces deux comptes. | `ist/p-sim5-m04-kw45.json`, `ist/p-sim5-m05-kw45.json`, `evidence/remesure-24-10-S1C-*-plan-pas{0,1,2}/plan.png` |
| 2 | S051-M04, S051-M05 | Check-in (« Ich bin vor Ort ») exige une mission accessible **aujourd'hui** ; le 24.10.2026 est un samedi, aucune Schicht n'est planifiée ce jour pour M04 ni M05 (« Für heute steht keine Schicht in deinem Plan », écran `heute`). Rien à Check-in. Rejoue un jour de semaine avec mission posée. | `ist/p-sim5-m04.json#ecrans.heute`, `ist/p-sim5-m05.json#ecrans.heute` |
| 3 | S079-M04 (DENY attendu), S079-M05 (ALLOW attendu) | Le DENY de M04 et l'ALLOW de M05 ne sont **pas distinguables aujourd'hui** : aucune Sakra-Mappe n'apparaît pour NI L'UN NI L'AUTRE, parce qu'aucun des deux n'a de Schicht aujourd'hui (même cause que le blanc #2 — la vue Sakra est bornée au jour courant). Impossible de prouver que M04 est refusé *par son rôle* plutôt que *par absence de Schicht*. À rejouer un jour où M05 (Sakra sur C) a une mission réelle, pour voir M05 réussir et M04 échouer sur le MÊME jour. | `ist/p-sim5-m04.json#ecrans.heute`, `ist/p-sim5-m05.json#ecrans.heute` |
| 4 | S056-M04 | Aucun véhicule n'est assigné à M04 (« Aktuell ist dir kein Fahrzeug zugeordnet », seul « 🙋 Fahrzeug anfragen » proposé) : rien à décrire comme panne. Conforme à la décision de coordination du 22.10 14h45 (point 5) : « M01-M04 restent BLOCKED_ENV nommés » pour S056 — confirmé à l'écran ici. | `ist/p-sim5-m04.json#ecrans.profil.texte_releve`, `evidence/remesure-24-10-S1C-p-sim5-m04-profil/profil.png` |
| 5 | S063-M04, S063-M05 | Aucun logement n'est assigné à M04 ni M05 (« Aktuell ist dir keine Unterkunft zugeordnet ») — mais le bouton « Problem melden » reste proposé et FONCTIONNE (écrit réellement) malgré cela : voir « S063 instruit » dans ÉCARTS ci-dessus, point tranché par la lecture/écriture du 25.10 sur autorisation de d2, pas laissé en blanc. | Voir section « S063 instruit » |
| 6 | S066-M04, S066-M05 | Aucune Fahrgemeinschaft confirmée pour M04 ni M05 (« Aktuell bist du in keiner bestätigten Fahrgemeinschaft ») : rien à jouer comme indisponibilité d'un conducteur qui n'existe pas. | `ist/p-sim5-m04.json#ecrans.profil`, `ist/p-sim5-m05.json#ecrans.profil` |
| 7 | S112-M04, S112-M05 | L'écran `chat` le dit lui-même, texte exact relevé : « Du bist derzeit auf keinem Schicht eingeplant — sobald du im Plan stehst, öffnet sich hier automatisch der Chat deines Schichts. » (tu n'es actuellement planifié sur aucune Schicht ; dès que tu es dans le plan, le chat de ta Schicht s'ouvre automatiquement ici). Le fil de mission exigé par l'étape n'existe pas tant qu'il n'y a pas de Schicht — même cause racine que le blanc #1. Le fil « An eine Abteilung schreiben » (écrire à un service) reste lui disponible et n'a pas été testé en écriture. | `ist/p-sim5-m04.json#ecrans.chat`, `ist/p-sim5-m05.json#ecrans.chat` |
| 8 | S004-M04, S004-M05, S012-M04, S012-M05, S018-M04, S018-M05, S038-M04, S038-M05, S042-M04, S042-M05, S046-M04, S046-M05, S048-M04, S048-M05, S049-M04, S049-M05, S050-M04, S050-M05, S070-M04, S070-M05, S071-M04, S071-M05, S108-M04, S108-M05, S089-M04, S089-M05 | **Écran confirmé présent et peuplé** (Profil, Anträge avec ses huit boutons de demande et des entrées réelles déjà posées, Material avec du stock réel assigné à M05, Abweichung melden visible). Les sous-gestes qui écrivent (déposer un Nachweis, soumettre une demande, scanner un retour matériel, signaler un écart) n'ont **pas** été rejoués ici : une re-mesure en écriture sur ces comptes dépasse le mandat « lecture + Plan » de cette passe et mérite sa propre ligne, avec contre-épreuve. Pas de verdict PASS/FAILED rendu sur ces assertions P0x/N0x faute d'avoir joué le geste. | `ist/p-sim5-m04.json`, `ist/p-sim5-m05.json` (toutes sections `ecrans.*`) |

### Ce qui va dans le bon sens (observé, pas encore un verdict PASS formel)

- **Identité/fixture bien semée pour les deux comptes** : M04 porte
  « Prüfungsschein 100 SI Sicherungsposten » (conforme fixture), M05 porte
  « Prüfungsschein 150 SA Sakra » et un véhicule **SIM5-VC · V-C SIM5
  (Elena Beispiel, Baustelle C) BEI MIR** avec les boutons « Rückgabe /
  Protokoll » et « ⚠ Panne melden » — exactement le mécanisme que la
  coordination avait désigné le 22.10 pour S056-M05 (véhicule réellement
  « bei mir », marqué SUBSTITUT). Le bouton Panne existe donc et S056-M05
  est **jouable** en écriture par la prochaine passe.
- **Anträge déjà peuplé de cas réels** : M04 porte une Krankmeldung
  « GENEHMIGT » (chapitre 9, fixture INC-B-SICK, 2026-11-11) ; M05 porte un
  Urlaub « ABGELEHNT » (chapitre 8, S039, 2026-11-23→24). Les deux écrans se
  sont affichés sans refus ni erreur de console.
- **Aucun refus, aucun bandeau d'erreur, aucune requête hors staging** sur
  les douze navigations (deux comptes × six écrans) : `refus_lu`/`refus` =
  `null` partout dans `ist/*.json`, et la garde réseau n'a laissé passer que
  l'hôte Supabase du staging.

## Suite proposée (pas jouée ici, hors mandat lecture)

1. Faire planter une Schicht réelle sur M04 et/ou M05 en KW45 (ligne
   planning) pour lever les blancs #1, #2, #3 et #7 d'un coup.
2. Rejouer S056-M05 en écriture (Panne melden sur SIM5-VC) pendant que le
   véhicule est encore « bei mir ».
3. **S063** : faire confirmer par la ligne qui tient `p-rolle-unterkunft`
   (hors de mon périmètre de comptes) si les deux dossiers de mesure créés
   le 25.10 sur M04 sont bien arrivés, nommés, au registre Unterkunft — et
   si oui, trancher laquelle des deux lectures (écart ou choix assumé)
   d2/le propriétaire retient. Le défaut de déduplication au double clic (X07/X08)
   peut se corriger indépendamment du verdict sur le fond.
