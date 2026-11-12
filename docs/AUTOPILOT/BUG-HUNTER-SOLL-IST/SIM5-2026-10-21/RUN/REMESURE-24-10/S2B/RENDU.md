# SIM5 · S2B · RE-MESURE DU 24.10.2026 — le compte `p-rolle-qm` seul

Tête de ce rendu : `sim5-remesure-s2b`. Sous-ligne de S2 (repartage de d2 du
24.10) : S2 garde `lohn`/`lnb`, **S2B ne tient que `p-rolle-qm`**. Ordre de
le propriétaire du 24.10 : correctifs posés, RE-MESURER à l'écran et comparer IST
contre SOLL. Staging déjà semé, rien re-semé. Niveau de preuve
`BROWSER_STAGING` uniquement.

## En une phrase

**Zéro écart.** Le menu servi, les 35 écrans du profil et les 24 écrans
interdits collent exactement au Soll (`DISPO_ALLOW.qm`, `src/lib/roles.js`).
Le seul fait neuf par rapport au Soll écrit le 21.10
(`DROITS-ATTENDUS.md` §3 « qm ») — le QM lit la paie, pas seulement les
barèmes — est **confirmé** comme voulu : c'est l'ordre du 01.10 (migration
`20261001120200_qm1_lohn_lesen_qualitaetsmanagement.sql`), cité par mon brief,
et il ferme un blanc que la ligne S3 avait laissé ouvert faute de témoin
(`DROITS-ATTENDUS.md` §6.1, « aucun témoin autorisé parmi mes trois comptes »
pour `lohn.select`/`qm`). **Deux blancs nommés** empêchent de fermer les 5
contrôles DEP-qm (§4 ci-dessous) et la part « geste » du chapitre 22 (§3) :
aucun écart du monde SIM5 n'est aujourd'hui rattaché à un salarié M01-M05, et
aucune Audit-Mappe n'a encore été créée.

## 0. Ce que le hotfix Teamleiter du 24.10 change pour QM — rien, vérifié

Mon brief avertissait : les décisions du 24.10 sur le Teamleiter ne changent
pas QM, mais un écran qui montrerait désormais le Teamleiter dans la paie
serait le NOUVEAU voulu, pas un écart. **Vérifié à l'écran** : aucune des 35
captures de ce run (grep sur « teamleiter », insensible à la casse, sur les
textes d'écran ET sur les motifs de refus) ne nomme le Teamleiter. Les
commits du hotfix (`21a10c0c`, `8812d76e`) ne sont d'ailleurs pas encore
fusionnés sur la base de cette session (`71d168f3`) — sans effet pour ma
ligne : QM ne lit, n'écrit et ne décide rien qui touche `plan`/`material`/
`nachtrag`/`abwesenheit`/`notation`/`projekte` en tant que DROIT (il les LIT,
en lecture, par un domaine qui lui est propre et qui n'a pas bougé le 24.10).

## 1. Méthode et outillage — un instrument dédié, dupliqué depuis celui de S3

Je ne touche aucun fichier des autres lignes (`scripts/s3/` reste à S3). J'ai
écrit trois fichiers neufs, à moi seule :

- `scripts/s2b/porte-s2b.mjs` — porte patiente, **REFUSE tout compte qui
  n'est pas `p-rolle-qm`** (garde écrite dans l'outil, pas seulement dans la
  discipline).
- `scripts/s2b/masquer.mjs` — le masque des personnes réelles, copié à
  l'identique de celui de S3 (même règle, dupliqué pour ne jamais écrire
  dans `scripts/s3/`).
- `scripts/s2b/mesure-qm.mjs` — la mesure à trois phases (arrivée/menu,
  mes écrans, écrans interdits), adaptée de `scripts/s3/mesure-droits.mjs`
  à un seul rôle. Usage : `node scripts/s2b/mesure-qm.mjs`.

**Portée volontaire de cette passe : lecture et navigation seules, aucun
bouton d'écriture cliqué** — la même règle que l'instrument de S3. Elle
couvre donc entièrement les couches 1 (menu) et 3 (adresses interdites) des
80 contrôles, et la couche 2 (réseau + texte affiché) pour la lecture ; le
geste d'écriture propre à chaque instance de chapitre 22 (Freigabe,
Bewerten, Erklärung anfordern, Nachfassen, Dossier schließen, création
d'une Audit-Mappe) **n'est pas exercé ici** — voir §3 et §5.

Preuve complète : `evidence/profils/qm.json` (masqué), `etat_du_releve:
"COMPLET"`. T0 Berlin : 2026-10-24T18:05:21Z. Connexion : état de session
déjà vivant (pas de nouvelle authentification nécessaire).

## 2. Couche 1 — MENU, et couche 3 — ÉCRANS INTERDITS : zéro écart

| | attendu | observé | manquantes | en trop |
|---|---|---|---|---|
| Menu (`DISPO_ALLOW.qm`) | 35 vues | 35 vues | **0** | **0** |

Les 35 écrans de `DISPO_ALLOW.qm` se sont tous ouverts, maison posée à
chaque fois (`maison: true`, 35/35) : `qmcockpit`, `postfach`, `lage`,
`plan`, `quartal`, `bilanz`, `monat`, `datencenter`, `dokumentation`,
`abweichungen`, `assistent`, `projekte`, `entscheidungen`, `ln`,
`bestaetigungen`, `durchfuehrung`, `dokumente`, `schulungen`, `psakleidung`,
`material`, `fzliste`, `unterkunft`, `fahrgemeinschaft`, `fuel`,
`lohnauto`, `loehne`, `berichte`, `verlauf`, `msgs`, `todos`, `konto`,
`showroom`, `auditmappe`, `antr`, `abwesenheiten`.

24 adresses sensibles hors de `DISPO_ALLOW.qm` (`lohn`, `lohnmonat`,
`medizinisch`, `stamm`, `diagnose`, `kosten`, `rentab`, `finanzen`,
`speicher`, `statzuord`, `statkosten`, `defizit`, `matverfolgung`, `koord`,
`todosall`, `ziele`, `ueberwachung`, `urlaubverw`,
`nichtkonformitaet_abschluss`, `unbest`, `wa`, `gfcockpit`, `cockpit`,
`fuhrpark`) : **24/24 RABATTUES sur `/lage`**, chacune avec son bandeau
nommant l'écran refusé et le profil (« … ist für dein Profil nicht
freigegeben (Qualitätsmanagement) »), **0 servie, 0 fuite, 0 mutation
métier**. Confirme `DROITS-ATTENDUS.md` §3 « qm NE DOIT PAS » point par
point, y compris les quatre vues du Teamleiter (`koord`, `todosall`,
`ziele`, `ueberwachung`) et `nichtkonformitaet_abschluss` (clore une
non-conformité reste à master/chefin/teamleiter — QM « propose, il
n'ordonne pas »).

Seule anomalie, **dans mon propre outil, pas dans Josan** : le masque des
personnes réelles (règle « deux mots en Capitale ») a pris à tort « Alle
Aufgaben » pour un nom sur l'écran `todosall`, et « Noch keine » pour un nom
sur `auditmappe` (§5). Noté pour la prochaine session qui réutiliserait
`scripts/s2b/masquer.mjs` : la règle reste large par construction (le choix
de S3), le faux positif est le prix connu.

## 3. La paie lue par le QM — un blanc de `DROITS-ATTENDUS.md` qui se ferme

`qmcockpit`, `abweichungen` et `auditmappe` déclenchent chacun une lecture
de `state:lohn` (200, contenu réel) en plus de `state:lohnsaetze`. Lu au
code (`supabase/migrations/20261016091000_...sql:131-135`) : `state:lohn`
tombe sous `app_state_ist_lohn(p_key)` → gardé par `lohn.select` — **et QM
porte bien `lohn.select`** depuis la migration du 01.10
(`20261001120200_qm1_lohn_lesen_qualitaetsmanagement.sql`). Ce n'est pas une
fuite : c'est l'ordre du 01.10, cité par mon brief, qui ferme exactement le
blanc que `DROITS-ATTENDUS.md` §6.1 avait laissé ouvert (« aucun témoin
autorisé parmi mes trois comptes » pour juger si `lohn.select`/`qm` portait
vraiment des lignes — personne d'autre que `p-rolle-qm` ne pouvait en
témoigner).

À l'écran, l'application tient les deux faits que la Soll écrite le 21.10
distinguait (« la RÈGLE de taux, pas le montant d'un homme ») d'une manière
plus fine que prévu : l'écran `loehne` (Stundenlöhne) **refuse l'écriture en
toutes lettres** (« Rolle „Qualitätsmanagement" darf im Bereich
„Lohn-Freigabe" nicht schreiben — Nur lesen ») — QM lit les barèmes, ne les
change pas. L'écran `lohnauto` (Lohn automatique) montre, lui, un registre
nominatif des heures de Büro saisies et validées par le Lohnbüro — c'est
bien « la paie », au sens large de l'ordre du 01.10, en lecture. Aucun des
deux écrans n'offre à QM un geste d'écriture sur un montant ou un taux :
**pas un écart, conforme à l'ordre du 01.10 et au contrat du profil (« aucune
décision opérationnelle générale »)**.

## 4. Les 5 DEP-qm-M01..M05 — BLOCKED_ENV, cause nommée

Soll exact (`paket/02-SOLL-144-ETAPES.json`, `departments[role=qm]
.employee_checks`) : pour chaque M0x, « Objet de M0x retrouvé avec
identité/période justes dans le périmètre autorisé ; actes autorisés
effectués, accès interdit refusé sans mutation ; absence justifiée si le
domaine n'a pas d'objet pour ce MA. »

Le domaine propre de QM est Abweichungen & Maßnahmen (son registre
`NkRegister`, `state:nichtkonformitaeten`). **Relevé à l'écran** : le
registre porte EXACTEMENT un dossier aujourd'hui (« Offen 1 … Alle 1 »),
intitulé « SONDE A5 24.10 migration 20261018110000 », Baustellenkontrolle
VT2609-B05 Darmstadt, **déclaré par `p-rolle-einsatzleiter`** — un profil de
bureau, pas un des cinq salariés M01-M05. Rien dans ce dossier ne nomme
M01, M02, M03, M04 ni M05. L'intitulé lui-même (« SONDE ») et le numéro de
migration qu'il porte dans son propre texte indiquent une sonde posée par
une migration/un essai technique, pas un signalement de salarié au sens du
chapitre 22 (S108 : « le salarié signale ce qu'il constate »).

**Verdict, pour les cinq : `BLOCKED_ENV`.** Cause exacte : « aucun écart
(Abweichung) du monde SIM5 n'est aujourd'hui rattaché à M01, M02, M03, M04
ou M05 — le seul dossier existant (`abweichungen`, 1 entrée) est déclaré par
`p-rolle-einsatzleiter`, pas par un salarié ». Ce n'est ni un refus, ni une
liste vide muette (DROITS-ATTENDUS §4, point 4 : « une absence d'objet pour
ce salarié … doit être justifiée, jamais confondue avec un refus ») : la
lecture a réussi, l'écran a servi le seul objet qui existe, et il ne porte
l'identité d'aucun des cinq. Ce blanc se ferme dès que le chapitre 22 aura
fait créer, sous un compte `p-sim5-m0x` (S1 seule les ouvre), un
signalement réel au sens de S108 — je ne sème rien moi-même (consigne
« staging déjà semé »), et je n'ouvre aucun compte `p-sim5-m0x` (hors de ma
liste).

## 5. Chapitre 22, instance par instance — ce qui est vérifié, ce qui reste

| Instance | Écran(s) | Vérifié cette passe | Reste à jouer |
|---|---|---|---|
| S105 (modèle de contrôle, QM-Freigabe) | `qmcockpit` | écran atteint, menu exact, « freigegebene Vorlage » visible comme item suivi (31 ouverts/8 non mesurés, 3 sections) | le geste de Freigabe/retrait lui-même (clic, bouton d'écriture) — non cliqué dans cette passe |
| S106 (support de visite) | `qmcockpit` | écran atteint ; items « Material nicht bereit », « Schicht nicht bestätigt » visibles comme comptés | ouverture du document/aperçu/PDF d'un support précis |
| S107 (retour de visite) | `qmcockpit`, `abweichungen` | écrans atteints ; le dossier unique existant est bien ouvert par QM (registre lu, 1/1) | dépôt d'un scan Rückgabe (geste externe + applicatif) |
| S108 (signalement salarié) | — (compte Mitarbeiter, hors de ma liste) | — | entièrement à S1 ; aucune instance M0x trouvée dans le monde aujourd'hui (§4) |
| S109 (évaluer, Erklärung anfordern) | `abweichungen` | écran atteint, dossier unique lu, ses champs « SCHWERE/WESENTLICH/SOFORTMASSNAHME zu ergänzen » visibles tels quels | le geste Bewerten/Erklärung anfordern lui-même |
| S110 (mesure, vérification) | `abweichungen` | écran atteint ; « Maßnahmen festgelegt », « Korrektur melden » visibles | déclaration de réalisation, vérification d'efficacité, clôture |
| S111 (réouverture, Audit-Mappe) | `abweichungen`, `auditmappe` | écran Audit-Mappe atteint ; **« noch keine Audit-Mappe angelegt »** — aucune Mappe créée à ce jour | création d'une Mappe, choix du périmètre, liens vers les pièces |

Aucun écart trouvé sur ce qui a été vérifié. Le geste d'écriture propre à
chaque instance n'étant pas encore exercé (portée §1), rien n'est à router
en correction : il n'y a, à ce jour, aucun écart prouvé à l'écran dans mon
périmètre.

## 6. « Sa part du chapitre 29 » — les 5 contrôles DEP, pas les instances S141-S144

Vérifié contre `RUN.md` (table des lots, lot 13 : « S141-S144, 80 contrôles
profil × MA, 20 transversaux, 56 oracles ») et `PLAN-DE-JEU.md` : les
instances S141 à S144 (« dernier passage avec tous les profils ») se jouent
**toutes sous `p-rolle-chefin`**, compte de S1 — aucune n'est assignée à
`p-rolle-qm`. La part de QM dans le chapitre 29 est donc, au sens du
découpage de la campagne, **les 5 contrôles `DEP-qm-M01..M05`** eux-mêmes
(RUN.md les range dans le même lot que le chapitre 29) : traités au §4
ci-dessus, BLOCKED_ENV pour les cinq, même cause. Aucune instance S141-S144
à jouer sous mon compte.

## 7. Comptes touchés, et aucun autre

`p-rolle-qm` — exactement le repartage de d2 du 24.10. Aucune autre
session, aucun autre compte ouvert. Écriture nulle sur un objet
d'exercice (aucun bouton d'écriture cliqué, §1) : les seules écritures
réseau de ce run sont le ménage de l'application elle-même (`state:notifv2`,
`state:eventlog*`, `glocke_senden/zurueckziehen`, `plan_woche_lesen`) plus
une RPC de sondage de la préparation des notifications push
(`push_kette_bereit`, `src/modules/notifications/push.js:20`, un sondage
périodique non listé dans mon ménage initial mais vérifié au code — aucune
mutation du monde). Aucune purge, aucune bascule globale, aucun SQL direct,
aucun artefact LAUF-4 commis, `App.jsx`/`styles.js` intouchés.
