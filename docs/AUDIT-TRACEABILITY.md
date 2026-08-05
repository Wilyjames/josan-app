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
| Portant un marqueur `n°X` dans le code applicatif | 42 |
| Portant un marqueur `n°X` dans les tests | 37 |
| Sans marqueur nulle part | 61 |

Les 61 sans marqueur se répartissent en **trois familles très différentes**.

---

## Famille A — clauses de MÉTHODE (aucune trace de code attendue)

Ce sont des instructions sur la façon de travailler, pas sur le comportement de
l'application. Elles ne peuvent pas, par nature, laisser de marqueur dans le code.

n°41 · n°43 · n°47 · n°48 · n°49 · n°50 · n°51 · n°53 · n°54 · n°56 · n°58 ·
n°59 · n°66 · n°67 · n°69 · n°79 · n°80 · n°81 · n°82 · n°83 · n°84 · n°86 ·
n°87 · n°88 · n°90 · n°91 · n°95

**27 clauses.** Exemples : « un seul bloc à la fois, dans l'ordre » (n°48),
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
| n°37 | Grundlohn individuel réglable par Mitarbeiter (écran Stundenlöhne). Posé pour Daniel. |
| n°40 | Cascade sur ~35 magasins, audit de suppression conservé, écritures parallélisées. |
| n°42 | Démo globale réservée au master (`nurMaster`), préfixe `demo:` sur 7 familles de clés. |
| n°45 | Colonne 🏠 Unterkunft dans le tableau des personnes. |
| n°101 | Démo globale multi-utilisateurs (préfixe partagé en base). |
| n°106 | La ligne naît VIDE — vérifié en créant un Schicht : aucun nom pré-rempli. |

**19 clauses conformes**, vérifiées cette session.

---

## Famille C — clauses de fonctionnalité NON ENCORE VÉRIFIÉES

Ni marqueur, ni vérification de ma part. **Ce n'est pas un verdict de
non-conformité** : c'est l'aveu que je ne les ai pas encore éprouvées.

n°5 (QR véhicule self-service) · n°6 (upload du protocole à la Zuordnung) ·
n°9 (paquet Fuhrpark en menus principaux — les 11 menus sont bien là, le détail
reste à éprouver) · n°12 (pied du tiroir mobile) · n°16 (Datencenter relié aux
Anfragen du MA) · n°18 (A-Nummer + Einsatzzeitraum) · n°20 (Datencenter
dynamique et synchrone) · n°26 (panneau de répartition des coûts) ·
n°27 (inventaire des coûts PSA/Kleidung) · n°31 (justificatif qui se range seul
une fois approuvé) · n°33 (congé libéré par l'Einsatzleitung) · n°38 (template
rempli cellule par cellule) · n°44 (tous les modules optimisés) ·
n°52 (permissions sur TOUS les modules) · n°65 (template Lohn)

**15 clauses à éprouver.**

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

Restent à éprouver : §3 (présence réelle), §5 (canal SAKRA), §8 (matériel et QR
en temps réel), §9 (Unterkunft), §12 (Fahrgemeinschaft), §13 (Aufgaben).

---

## Ce que cette matrice dit honnêtement

L'audit a **traité en profondeur** les circuits de la planification, du
carburant, du LN, du congé, de l'avance et des permissions — et y a trouvé
**cinq défauts réels**, tous corrigés et testés.

Il n'a **pas encore** éprouvé les 15 clauses de la famille C, ni les six
sections du Cahier listées ci-dessus. Le périmètre restant est nommé, pas
dissimulé.
