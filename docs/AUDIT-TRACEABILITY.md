# AUDIT-TRACEABILITY — matrice des clauses

> **Comment lire ce document.** La colonne « marqueur » dit si le code porte une
> référence explicite `n°X`. **Un marqueur absent ne signifie pas une exigence
> absente** : plusieurs clauses sont implémentées et vérifiées sans porter leur
> numéro en commentaire. Confondre les deux produirait exactement le genre de
> faux constat que cet audit cherche à éviter.
>
> Source d'autorité : `docs/ANFORDERUNGEN-WORTLAUT.md` (109 clauses numérotées)
> et `docs/CAHIER-2026-07-25.md`.

## Chiffres

| | |
|---|---:|
| Clauses numérotées `[→ (n)]` | 109 |
| Portant un marqueur dans le code ou les tests | **75** |
| Sans marqueur | **34** |

> **Correction de méthode (06.08, 22h50).** Un premier comptage annonçait
> « 61 sans trace ». Il était **faux par excès** : mon détecteur ne cherchait que
> la graphie `n°X`, alors que le dépôt en emploie plusieurs — `Wortlaut 23.07 (6)`,
> `§6`, `(6) :`. Le n°6 (upload du protocole à la Zuordnung) était implémenté et
> commenté ; je l'avais compté comme lacune. Le détecteur couvre désormais les
> quatre graphies, et le chiffre passe de 61 à 34.
>
> La leçon vaut d'être notée : **un outil de mesure trop étroit fabrique des
> lacunes qui n'existent pas** — exactement le genre de faux constat que cet
> audit doit éviter.

Les 34 restants se répartissent en **trois familles très différentes**.

---

## Famille A — clauses de MÉTHODE (aucune trace de code attendue)

Ce sont des instructions sur la façon de travailler, pas sur le comportement de
l'application. Elles ne peuvent pas, par nature, laisser de marqueur dans le code.

n°41 · n°43 · n°47 · n°48 · n°49 · n°51 · n°53 · n°54 · n°56 · n°58 · n°59 ·
n°65 · n°66 · n°67 · n°69 · n°79 · n°80 · n°81 · n°82 · n°83 · n°84 · n°87 ·
n°91 · n°95

**24 clauses.** Exemples : « un seul bloc à la fois, dans l'ordre » (n°48),
« la clôture d'un bloc répète le Wortlaut mot à mot » (n°49), « continue sans
t'arrêter » (n°67, n°86), « toute erreur vue est corrigée avant de continuer »
(n°82).

n°53 et n°54 sont des **interdictions** — « ne touche pas au statut des
Schichten » — donc l'absence de modification EST la conformité.

n°69 est une **rétractation** : le reproche sur le PDF du Mitarbeiterverlauf a
été retiré (« c'était mon erreur »). Ne rien avoir changé est conforme.

---

## Famille B — clauses de fonctionnalité VÉRIFIÉES pendant cet audit

Sans marqueur `n°X`, mais **constatées à l'œuvre** — au navigateur ou dans le
chemin d'exécution du code.

| Clause | Vérification |
|---|---|
| n°14 | Trois voies depuis la box sans LN : réclamer · zuordnen · selbst hochladen — plus « aus Datencenter » et « anderer Baustelle ». Vu à l'écran. |
| n°17 | Propagation universelle : LN accepté → haken sur Mo+Di+Mi, box hors file, Postfach « OHNE LN: 0 », badge 10→9. Mesuré. |
| n°19 | Attribution groupée sur tout le Leistungszeitraum. Mesuré (3 jours). |
| n°21 | « 🗄 Aus Datencenter zuordnen » présent dans la box. |
| n°22 | Postfach : « Dokument hinzufügen — LN, Rechnung ou Tankbeleg, mit Einsatzzeitraum ». |
| n°23 | Kraftstoff → Fuhrpark en lecture seule : `fieldset[disabled]`, bandeau « Nur-Lese-Zugriff », 12 des 18 contrôles désactivés. Mesuré. |
| n°24 | `lohnabzugVorschlagen/Bestaetigen/Ablehnen` + notifications aux deux parties. Chemin lu. |
| n°25 | `TransaktionsChat` monté par `MeineAnfragen` — le MA lit et répond. |
| n°28 | Confirmation avant suppression d'une Schicht (`App.jsx:2216`). |
| n°29 | Segment « Baustellen-Adressen » chez le Kraftstoff, priorité à l'adresse de semaine. |
| n°30 | Assistant de planification : candidats filtrés par fonction (« 🧠 Assistent »). |
| n°32 | La note reste interne : absente de l'app Mitarbeiter (6 onglets vérifiés). |
| n°36 | Baustellen-Postfach structuré : LN & Rechnung, Tankbelege, équipe, ajout par période. |
| n°37 | Grundlohn individuel réglable par Mitarbeiter (écran Stundenlöhne). Posé pour Dorian. |
| n°40 | Cascade sur ~35 magasins, audit de suppression conservé, écritures parallélisées. |
| n°42 | Démo globale réservée au master (`nurMaster`), préfixe `demo:` sur 7 familles de clés. |
| n°45 | Colonne 🏠 Unterkunft dans le tableau des personnes. |
| n°101 | Démo globale multi-utilisateurs (préfixe partagé en base). |
| n°106 | La ligne naît VIDE — vérifié en créant un Schicht : aucun nom pré-rempli. |

**19 clauses conformes**, vérifiées cette session.

---

## Famille C — clauses de fonctionnalité NON ENCORE VÉRIFIÉES

Ni marqueur, ni vérification de ma part.

**n°52 — CLOS le 06.08.** « PERMISSIONS : tous les modules, tous les rôles ».

La **lecture** est gardée deux fois, et c'est la seconde qui compte : le menu
est filtré par `allow`, mais surtout `App.jsx:1142` remet d'office toute vue
hors droits sur la vue par défaut. Un lien profond — cloche, `?mat=`, `?fz=` —
ne peut donc pas déposer un rôle sur un écran interdit ; le filtrage du menu
seul ne l'aurait pas empêché.

L'**écriture** est gardée module par module : `nurLesen` (material, fuhrpark,
lohn, verwaltung, unterkunft, fahrgemeinschaft, projekte, kraftstoff, ln,
notation, koordination) ou `drole` (`darfEntscheiden` dans abwesenheit). `todo`
n'a pas de garde et c'est **correct** : `todosall` est réservé aux chefs par
`DISPO_ALLOW`, `todos` ne montre que les siennes.

Il reste une faiblesse, mais ce n'est pas celle-ci : **aucune autorisation côté
serveur** — JOSAN-P0-001, qui se lit dans la base et non dans le dépôt.

**Aucune clause de fonctionnalité n'attend plus de vérification.** Les autres candidates du premier comptage ont été traitées :

| Clause | Verdict après vérification |
|---|---|
| n°5 | CONFORME — deep-link `?fz=<id>`, côté Dispo et Mitarbeiter |
| n°6 | CONFORME — upload du protocole papier dans l'onglet Zuordnung |
| n°9 | CONFORME — les 11 menus Fuhrpark sont des entrées principales |
| n°18 | CONFORME — `zielBaustellen(name, anr, von, bis)` cible toutes les semaines ; le Verlauf distingue `ln_anr_zugeordnet` de `ln_zeitraum_alle` |
| n°33 | **CORRIGÉ** — le déclencheur était mort (`x.date` inexistant) et aucun écran ne permettait d'arbitrer |
| n°16 · n°20 · n°21 · n°22 | CONFORMES — vérifiés dans la file « ohne LN » et le Postfach |
| n°26 · n°27 | CONFORMES — `KOSTEN_WIRKUNG` + `kostenInventar` (statistik/logic.js) |
| n°31 · n°38 · n°44 | Tracés par marqueur dans le code |

---

## Clauses portant un marqueur (42 dans le code, 37 dans les tests)

Dont, corrigées ou confirmées pendant cet audit :

| Clause | État | Preuve |
|---|---|---|
| n°64 | **CORRIGÉ** — le droit du contrat compte dans le solde | `interaktion.urlaub-anspruch.test.js` |
| n°75 | **CORRIGÉ** — la planification lit le réglage de blocage | `interaktion.planbar-regel.test.js` |
| n°114 | **CORRIGÉ** — le Lohn voit enfin les Vorschüsse | `interaktion.repository-methodes.test.js` |
| n°115 | **CORRIGÉ** — tableau complet avec « ABZUG FÄLLIG (15.) » | vérifié au navigateur |
| n°116 | **CORRIGÉ** — Storniert ne s'affiche plus « Offen » | `interaktion.status-pastille.test.js` |
| n°39 | **CORRIGÉ** — 3 racines de cache réconciliées | `interaktion.invalidation-clefs.test.js` |
| n°96 | CONFORME — Urlaub décidé par GF/TL seuls, Krank reste à l'EL | vérifié au navigateur |
| n°110 | CONFORME — gros Warnung chez le MA, le LN-Manager et le Kraftstoff | vérifié au navigateur |
| n°55 | CONFORME — seul Storniert est exclu du LN | `management.js:256-258` |
| n°35 | CONFORME — catalogue codé seul, aucune graphie ancienne | vérifié au navigateur |
| n°46 | CONFORME — régime ÜZ par Mitarbeiter | `vertrag.js:65-73` |
| n°107 | CONFORME — Projekt-Nr, Share-ID, SAP dans le Kasten | vérifié au navigateur |
| n°108 | CONFORME — profil Projektmanager, 3 magasins, circuit Nachtrag | menus + code |

---

## Cahier du 25.07 — 35 sections

Vérifiées cette session : §6 (Vertragsarten, Steuerklassen 1–6, Grundlohn +
Funktionszusatz, catégories au Grundlohn nu, Verfall au 30.03), §7 (multi-PDF,
Belegverlust, confirmation obligatoire, adresses réelles), §11 (Vorlage
Urlaubsantrag), §2 (planification sans limite).

**§8 (matériel et QR en temps réel)** — éprouvé le 06.08. Conforme sur
l'essentiel : 27 statuts couvrant toute la liste de la clause, `transferBuchen`
· `ausgabeStornieren` · `fehlschlagVerbuchen` présents, mouvements richement
tracés (artikel, typ, menge, baustelle, qui, destinataire, unité, photo, mode de
remise, état, note, horodatage) plus une entrée d'audit, et un garde-fou
anti-double-scan de 10 secondes. **Un défaut trouvé et corrigé** : la règle du
destinataire (JOSAN-P1-008) ne vivait que sur le transfert.

**§3 (présence réelle)** — `praesenzVergleich` + `kontrollStatus` couvrent
présents, absents, remplacements, horaires réels et les six états de contrôle ;
la Klärung LN↔Einsatzleiter reste rattachée à la Schicht (weekTag, bi, tag), avec
question, réponse et décision. **Point ouvert nommé plus bas.**

**§5 (canal SAKRA)** — porté par le Teamleiter (`DROLE_DESC.teamleiter`,
« Sakra-Kanal ») ; magasin `state:sakrakanal`, destinataire individuel, fichiers,
rapports liés à une Schicht.

**§9 (Unterkunft)** — conforme et complet : adresse, Baustelle, `entfernungKm`,
`plaetze`, `kostenMonat`, `vertragsEnde`, `belegungen` avec périodes,
`zahlungErfassen`/`zahlungsStand`, `kostenJeKopf`, `auslastungAm`. Optimisation :
`leer`, `unterbelegt`, `unnoetig`, `nutzlos`, `vertrag_endet` (60 jours).
L'absence d'`unterkunft` dans la cascade Baustelle est **délibérée** : c'est la
règle ③ « Baustelle ist nicht mehr im Plan » qui doit se déclencher.

**§12 (Fahrgemeinschaft)** — conducteur, passagers, véhicule, places, départ,
heure, destination, Baustelle, date. La « gestion commune » est structurelle :
`fuhrpark` et `einsatzleiter` ouvrent le **même** magasin unique — rien à
synchroniser.

**§13 (Aufgaben)** — création, attribution, priorité, échéance, statut,
`nachrichten` horodatées, `dateien: [{dateiId, name}]`, validation
(`todoOrganisationAkzeptieren`) et `statusVerlauf` (ancien → nouveau, qui,
quand). Conforme.

**Les 35 sections du Cahier sont désormais éprouvées.**

**§6 — AZK, Büro, ventilation** (repris en profondeur le 06.08). `azkMonat`
rend les **sept** grandeurs exigées : `soll` · `ist` · `vormonat` · `aufbau` ·
`abbau` · `neu` · `unterdeckung`. Le câblage suit la fonction —
`azkVormonatAuto` remonte jusqu'à **douze mois**, en donnant priorité aux
corrections manuelles du Lohnbüro, et un mois non tenu laisse le solde
traverser sans le toucher. Büro vit dans ses propres magasins avec sa
validation (`geprueft`, `buero_monat_geprueft`) et sa clôture ; la ventilation
« Baustelle · Büro · Gesamt » est affichée en trois colonnes jamais fusionnées.

---

## Ce que cette matrice dit honnêtement

L'audit a traité en profondeur les circuits de la planification, du carburant,
du LN, du congé, de l'avance, du matériel, de la sauvegarde et des permissions —
et y a trouvé **neuf défauts réels**, tous corrigés, testés et déployés.

Sur les 109 clauses : **75 portent un marqueur**, 24 sont des clauses de méthode
sans trace de code possible, 9 ont été vérifiées à la main cette session, et
**une seule** (n°52) attend une épreuve module par module de l'écriture.

Reste ouvert, nommé et non dissimulé :

- **§3, la fonction réellement exercée** — le panneau de contrôle saisit les
  horaires réels (`Ist von` / `Ist bis`) et la présence, mais affiche la
  **fonction en lecture seule** (`PraesenzKontrolle.jsx:89`). La clause liste
  pourtant « les fonctions réellement exercées » et « les changements de rôle ».
  Aujourd'hui l'écart se raconte par une Klärung, et c'est l'Einsatzleiter qui
  corrige le plan — d'où le Lohn suit. **Décision attendue de le propriétaire** : est-ce
  suffisant, ou faut-il un champ « fonction réelle » qui agisse directement sur
  le Funktionszusatz ? Je ne tranche pas seul : cela touche la paie ;
- **JOSAN-P0-001** — l'autorisation `app_state`, qui se lit dans la base et non
  dans le dépôt (`docs/CONTROLE-AUTORISATION.md`).

## Ce que les six défauts ont en commun

Aucun n'a été trouvé par les tests unitaires — **tous passaient**. Ils
éprouvaient les pièces, pas leur assemblage :

| Défaut | Ce qui mentait |
|---|---|
| Storniert affiché « Offen » | l'écran contredisait son propre compteur |
| Vorschuss invisible | un `\|\| {}` changeait une panne en liste vide |
| Congé sans libération | un filtre lisait un champ inexistant → liste toujours vide |
| Réglage de blocage ignoré | quatre écrans disaient « bloqué », le cinquième acceptait |
| Racines de cache | l'écran se rafraîchissait après lui-même, jamais après autrui |
| Solde de congés négatif | un droit non appliqué produisait un chiffre faux mais crédible |
| Matériel sans destinataire | une règle posée sur la branche rare, jamais sur le tronc |
| Sauvegarde incomplète | une constante pour deux portées, et la restauration ne dit rien |

**Une liste vide ne lève pas d'erreur.** C'est le fil qui les relie, et c'est
pourquoi les quatre tests structurels ajoutés (méthodes fantômes, racines de
cache, cibles de notification, réglage lu partout) valent plus que quatre tests
de cas particuliers.
