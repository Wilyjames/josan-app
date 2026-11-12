# PHASE 0 — L'UNIVERS DE TEST (§6 à §13)

Une seule société de test, montée une fois, utilisée par les 648 scénarios.
Rien n'est recréé en cours de route : c'est la condition pour que les
propagations testées soient les vraies.

**Avant TF-001 :** sauvegarde complète (`stamm` → Backup) — c'est `TF-062`, et
elle s'exécute **en premier**. Le Werksreset final ne rend son sens qu'avec elle.

> Convention de nommage : tout objet de test porte le préfixe `TF` ou un code
> `MA-xx / FZ-x / U-x / M-x / BAU-x`, de sorte qu'un `Ctrl+K` sur `TF` les
> retrouve tous au moment du nettoyage. Aucune donnée personnelle réelle.

---

## 0.1 — Les comptes (§7)

Ces dix-sept scénarios sont **exécutés par le propriétaire** : créer un compte et saisir
un mot de passe ne sont pas des actes que je pose à sa place. Je mesure le SOLL.

Écran : `stamm` → *Konten & Zugänge* → *Neues Konto*.

| ID | Compte | Rôle(s) `drole` | E-mail de test | SOLL après création |
|---|---|---|---|---|
| **TF-001** | ADMIN-01 | `master` | `tf-admin01@josan-test.de` | 60 Bereiche visibles ; `diagnose` présent |
| **TF-002** | GF-01 | `chefin` | `tf-gf01@josan-test.de` | 59 Bereiche ; `diagnose` **absent** ; atterrit sur `gfcockpit` |
| **TF-003** | TL-01 | `teamleiter` | `tf-tl01@josan-test.de` | atterrit sur `datencenter` ; groupe KOORDINATION complet |
| **TF-004** | EL-01 | `einsatzleiter` | `tf-el01@josan-test.de` | `plan` éditable ; `lohnauto` en lecture seule |
| **TF-005** | VW-01 | `verwaltung` | `tf-vw01@josan-test.de` | groupe PERSONAL & KOSTEN complet + `fzversicherung` + `fzkosten` |
| **TF-006** | LOHN-01 | `lohn` | `tf-lohn01@josan-test.de` | `lohnauto` `lohn` `lohnmonat` `loehne` ; **pas** `rentab` |
| **TF-007** | KRAFT-01 | `kraftstoff` | `tf-kraft01@josan-test.de` | `fuel` + 11 Bereiche Fuhrpark **en lecture** ; `plan` lecture sauf colonne « mit Auto » |
| **TF-008** | FZ-01 | `fuhrpark` | `tf-fz01@josan-test.de` | 11 Bereiche Fuhrpark **en écriture** ; **pas** `fuel` |
| **TF-009** | MAT-01 | `material` | `tf-mat01@josan-test.de` | `material` + `matverfolgung` ; rien d'autre hors socle |
| **TF-010** | LN-01 | `lnb` | `tf-ln01@josan-test.de` | `ln` + `speicher` |
| **TF-011** | PM-01 | `projektmanager` | `tf-pm01@josan-test.de` | atterrit sur `projekte` ; + `rentab` |
| **TF-012** | STAT-01 | `statistiker` | `tf-stat01@josan-test.de` | `rentab` `statzuord` `statkosten` `defizit` `projekte` `finanzen` `msgs` |
| **TF-013** | UNT-01 | `unterkunft` | `tf-unt01@josan-test.de` | `unterkunft` en écriture + `fahrgemeinschaft` + `abwesenheiten` |
| **TF-014** | FG-01 | `fahrgemeinschaft` | `tf-fg01@josan-test.de` | `fahrgemeinschaft` en écriture + `unterkunft` + `fzliste` `fzzuord` en lecture |
| **TF-015** | MULTI-01 | `["einsatzleiter","lohn","material"]` | `tf-multi01@josan-test.de` | **page « Profil wählen » à la connexion**, 3 tuiles |
| **TF-016** | MA-01…MA-12 | Mitarbeiter (pas de `drole`) | `tf-ma01…12@josan-test.de` | 6 onglets `plan stunden chat material antr profil`, rien d'autre |
| **TF-017** | DESAKT-01 | `lohn`, puis **désactivé** en TF-107 | `tf-desakt01@josan-test.de` | compte créé actif, servira au test de désactivation |

**SOLL commun aux 17 :** chaque création écrit une ligne `state:konten`, une
entrée `state:dispoprofiles`, et **une entrée `verlauf`** nommant l'auteur.
Aucun compte n'apparaît dans `showroom` avant sa première connexion.

**SOLL par profil (contrôle croisé, exécuté en TF-111…TF-139) :** aucun de ces
comptes ne voit un Bereich absent de sa ligne `DISPO_ALLOW`.

---

## 0.2 — Les douze Mitarbeiter (§8)

Écran : `stamm` → *Mitarbeiter* → *Neuer Mitarbeiter*. Puis `dokumente`,
`schulungen`, `fzfuehrerschein` selon le cas.

| ID | MA | Particularité à poser | Champs exacts | SOLL immédiat |
|---|---|---|---|---|
| **TF-018** | MA-01 | tout valide | Führerschein B valable 31.12.2027 · G25 valable 30.06.2027 · Vertrag 160 h/mois | `planbar = true` ; aucune alerte `dokumente` |
| **TF-019** | MA-02 | SAKRA | qualification `Sakra` cochée · docs valides | apparaît dans le sélecteur Sakra d'une Schicht |
| **TF-020** | MA-03 | 2e SAKRA | idem MA-02 | deux Sakra sélectionnables sur une même Schicht |
| **TF-021** | MA-04 | **pas de Führerschein** | champ Führerschein vide | `fzzuord` refuse ; `fahrgemeinschaft` refuse comme conducteur |
| **TF-022** | MA-05 | document **expiré** | G25 échu au 01.07.2026 | `planbar = false` ; `dokumente` en rouge ; Lohn-Sperre |
| **TF-023** | MA-06 | **formation en cours** | Schulung 17.08 → 21.08.2026 | non planifiable sur cette période, planifiable le 22.08 |
| **TF-024** | MA-07 | deviendra **krank** en TF-225 | docs valides | rien pour l'instant |
| **TF-025** | MA-08 | **Privatfahrzeug autorisé** | case *Privat-Kfz erlaubt* | éligible conducteur FG avec son véhicule privé |
| **TF-026** | MA-09 | sera **hébergé** (U-A) | domicile à > 150 km de BAU-A | `unterkunft` détecte un besoin dès sa planification |
| **TF-027** | MA-10 | **travail de nuit** | affecté aux Schichten 20:00–05:00 | Nachtzuschlag calculé sur les heures 20:00–06:00 |
| **TF-028** | MA-11 | **Büro + Baustelle** | case *Bürostunden* activée | deux compteurs séparés dans `lohnauto` |
| **TF-029** | MA-12 | **multi-missions, repos < 11 h** | deux Schichten à 8 h d'intervalle (TF-215) | **Warnung**, jamais un blocage |

**SOLL par Bereich pour les 12 créations :** `stamm` +12 lignes · `dokumente`
+12 dossiers (dont 1 rouge : MA-05) · `abwesenheiten` +1 période (MA-06) ·
`lohnauto` 12 dossiers à 0 h · `showroom` +12 · `medizinisch` 12 dossiers
**vides** et visibles du seul `verwaltung`/`master`. **Reste des Bereiche : rien.**

---

## 0.3 — Les cinq véhicules (§9)

Écran : `fzliste` → *Neues Fahrzeug*, puis `fzwartung`, `fzversicherung`,
`fzkosten`, `fzereignis`.

| ID | Véhicule | Données à poser | SOLL |
|---|---|---|---|
| **TF-030** | FZ-A | `TF-A 1001` · 5 places · 7,2 l/100 km · TÜV 31.05.2027 · Leasing 320 €/mois · Assurance 78 €/mois · Taxe 14 €/mois | disponible ; consommation reprise par `fuel` pour le calcul d'avance |
| **TF-031** | FZ-B | `TF-B 1002` · TÜV **30.09.2026** (proche), puis forcé à **échu** en TF-243 | J-60/J-30 : `fzwartung` alerte ; après échéance, affectation refusée partout |
| **TF-032** | FZ-C | `TF-C 1003` · statut *Werkstatt* · panne posée en TF-249 | indisponible à la planification |
| **TF-033** | FZ-D | `TF-D 1004` · Leasing 690 €/mois · 900 km sur la période · 4 jours d'usage | `fzfahrten` et `statkosten` le désignent comme sous-utilisé — **suggestion, jamais décision** |
| **TF-034** | FZ-E | `TF-E 1005` · 9 places | candidat au remplacement de FZ-A en TF-250 et au regroupement FG |

**SOLL par Bereich :** `fzliste` +5 · `fzwartung` 1 alerte (FZ-B) ·
`fzversicherung` 5 contrats · `fzkosten` 5 lignes de coûts fixes ·
`fahrgemeinschaft` 4 véhicules éligibles (FZ-C exclu) · `statkosten` reçoit les
coûts fixes. **Reste : rien.** En particulier `fuel` ne doit afficher **aucune**
demande du seul fait qu'un véhicule existe.

---

## 0.4 — Les quatre Unterkünfte (§10)

Écran : `unterkunft` → *Neue Unterkunft* ; contrats et paiements dans les
sous-onglets *Verträge* et *Zahlungen*.

| ID | Logement | Kapazität | Occupation cible | Contrat | Paiement |
|---|---|---|---|---|---|
| **TF-035** | U-A | 8 | 3 personnes (dont MA-09) | 01.01.2026 → 31.12.2026 · 1 200 €/mois | payé |
| **TF-036** | U-B | 4 | 4 personnes | 01.01.2026 → 31.12.2026 · 900 €/mois | **partiellement** payé (600 / 900) |
| **TF-037** | U-C | 6 | **0** | actif jusqu'au 31.12.2026 · 800 €/mois | payé |
| **TF-038** | U-D | 4 | 2 | contrat **se termine le 31.08.2026**, avant la fin de mission | **ouvert** |

**SOLL :** `unterkunft` affiche 4 objets, un taux d'occupation par objet
(U-A 37,5 % · U-B 100 % · U-C 0 % · U-D 50 %), un contrat arrivant à échéance
(U-D) et trois états de paiement distincts. `statkosten` reçoit 3 900 €/mois de
coûts logement. `fahrgemeinschaft` prend U-A/U-B/U-D comme points de départ
possibles. **Reste : rien** — et surtout `lohnauto` ne bouge pas.

---

## 0.5 — Le matériel (§11)

Écran : `material` → *Lager* ; unités et QR dans `matverfolgung`.

| ID | Article | État à poser | SOLL |
|---|---|---|---|
| **TF-039** | M-A | stock 40 / mini 10 | vert ; QR généré par unité |
| **TF-040** | M-B | stock 1 / mini 1 | **dernier exemplaire** — la sortie doit déclencher `material_bestand_niedrig` |
| **TF-041** | M-C | stock 3, dont 1 **déjà attribué** à MA-01 | `matverfolgung` montre 1 détenteur ; retour attendu |
| **TF-042** | M-D | 2 unités **en transit** | ni au Lager, ni chez un MA — visibles et comptées |
| **TF-043** | M-E | 1 unité **en retard de retour** (échéance dépassée de 5 j) | `material_rueckgabe_faellig` actif ; compteur MA visible |

**SOLL :** chaque unité porte un QR distinct (§11). Stock système au départ de
la campagne : **M-A 40 · M-B 1 · M-C 2 libres + 1 sorti · M-D 0 libre + 2 transit ·
M-E 0 libre + 1 sorti** — c'est le point de départ de la réconciliation `TF-604`.

---

## 0.6 — Le projet contractuel central (§12, §13)

Écran : `projekte` → *Neues Projekt* (création **manuelle** — §85 : aucune
création automatique).

**TF-044** — Projet `FINAL-2026-001`, client `FINAL TEST KUNDE`.
SOLL : le projet existe, Soll = 0, Ist = 0, aucun Nachtrag.

Les cinq Baustellen, créées dans `plan` puis rattachées au projet :

| ID | Baustelle | Rôle dans le test | Numéros |
|---|---|---|---|
| **TF-045** | BAU-A | cas normal rentable | Projekt-Nr `FINAL-2026-001` · A-Nr `A-1001` |
| **TF-046** | BAU-B | **dépassement contractuel → Nachtrag** | `FINAL-2026-001` · `A-1002` |
| **TF-047** | BAU-C | **mauvaise rentabilité interne, aucun dépassement** | `FINAL-2026-001` · `A-1003` |
| **TF-048** | BAU-D | **Storniert** (§66) | `FINAL-2026-001` · `A-1004` |
| **TF-049** | BAU-E | **données incomplètes / Problem** | **aucun numéro** — c'est le cas du §86 |

Les Vertragsleistungen (§13), saisies sur le projet :

| ID | Leistung | Vertrag | Budget client | Ce que le test doit produire |
|---|---|---|---|---|
| **TF-050** | SAKRA | **32 h** | **600 €** | BAU-B atteindra **70 h prouvées** → `70 − 32 = 38 h` Mehrleistung |
| **TF-051** | Sicherungsposten | 80 h | — | reste dans le cadre |
| **TF-052** | ATWS | 40 h | — | reste dans le cadre |

**SOLL après TF-044…TF-052 :** `projekte` montre Soll 32 / 80 / 40 h, Ist 0,
Rest 32 / 80 / 40, **zéro Nachtrag**, et une Prognose à 0. `rentab` montre cinq
chantiers à 0 € de coût et 0 € de recette, **sans** couleur verte trompeuse — la
qualité de données doit dire « pas encore de données » (§96).

---

## 0.7 — Les paramétrages transverses

| ID | Objet | Écran | Valeur à poser | SOLL |
|---|---|---|---|---|
| **TF-053** | Zuschläge | `loehne` → *Konditionen* | NZ 25 % · SZ 50 % · FZ 125 % | source unique : les règles de paie **et** les taux du Nachweis en dérivent (décision 07.08) |
| **TF-054** | Stundenlöhne | `loehne` | MA-01…12 à 15,00 €/h ; MA-11 Büro 18,00 €/h | base de `TF-380…TF-411` |
| **TF-055** | Urlaubsanspruch | `urlaubverw` | 30 j/an, Übertrag jusqu'au **31.03** | base du test de report `TF-186` |
| **TF-056** | Règles Unterkunft | `unterkunft` → *Regeln* | seuil de sous-occupation 60 % | base de `TF-274` |
| **TF-057** | Règles Fahrgemeinschaft | `fahrgemeinschaft` → *Regeln* | détour max 15 km · regroupement par Baustelle + PLZ | base de `TF-276…TF-292` |
| **TF-058** | Kostenmodell | `statkosten` | clés de Pauschalisierung Fuhrpark & Unterkunft | base de `TF-444` |
| **TF-059** | Master-Schalter | `diagnose` | état initial relevé et **noté** | référence avant `TF-577…TF-580` |
| **TF-060** | Langues | `konto` de MA-02 (allemand) et MA-03 (autre langue disponible) | — | base de `TF-528` (motif de refus LN dans la langue du destinataire) |
| **TF-061** | Horloge de test | mécanisme de date de test de l'app | relevé du mécanisme réel disponible | conditionne §54, §21 J-30/J-7, §135 |
| **TF-062** | **Backup complet** | `stamm` → *Backup* | export avant toute écriture | **exécuté en premier** ; c'est le filet du Werksreset final |

---

## Ce que cette phase doit prouver avant d'aller plus loin

1. Les 17 comptes existent et **chacun voit exactement sa ligne `DISPO_ALLOW`** —
   ni plus, ni moins. Contrôlé en `TF-111…TF-139`.
2. Les 12 MA, 5 véhicules, 4 logements, 5 articles et 5 Baustellen existent avec
   **les états exacts** décrits — un état approximatif fausse tous les scénarios
   qui en descendent.
3. **Aucun coût, aucune heure, aucune recette** n'existe encore : le point zéro
   des quatre réconciliations (`TF-586…TF-614`) est posé et noté.
4. Le backup `TF-062` est téléchargé et vérifié **ouvrable**.
