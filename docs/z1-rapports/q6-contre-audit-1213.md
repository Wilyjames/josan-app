# Q6 — contre-audit du concept, ch. 15 à 17 et annexe (branche `z1/hotfix-regler-1213`, 13.12.2026)

Concept : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (branche `m3/zwilling-konzept-1213`, l. 716-838). Base : ma
branche après fusion de `z1/zwilling-fusion-1213` (`7e0a28726b`, fusionnée en `77ac64f6b6`). Chaque ligne → une preuve
**exécutée** (banc lancé ici en UTC puis Europe/Berlin, ou capture relue) → statut. Les manques corrigeables sans
serveur neuf sont corrigés sous clé (éteinte par défaut) avec banc ; les autres sont dits tels quels, avec leur cause.
Catalogue : les lignes `eig = true` ne sont pas touchées (aucune écriture dans `KATALOG-1213.json`).

Légende : **OK** prouvé · **PARTIEL** prouvé en partie (ce qui manque est dit) · **CORRIGÉ Q6** manque corrigé ici ·
**MANQUE** non construit (cause dite). Bancs : `fichier` (verts UTC / verts Berlin). Captures : `docs/z1-rapports/captures-q6-1213/`
et `captures-hotfix-regler-1213/`, relues à 2560 / 1920 / 1440 / 390, clair / sombre.

## Bancs lancés (UTC puis Europe/Berlin)
Périmètre : `src/modules/zwillingRegler` (tout), `src/modules/zwillingZustand` (tout), `src/lib/ketten/__tests__/s3-kette-ersatz-vorbereiten.test.js`, `src/__tests__/design*` (hors navigateur). Lancement 1 (rapport JSON par fichier) : **UTC 637/637** (60 fichiers, avant le banc Q6) ; **Europe/Berlin 639/640** (61 fichiers, avec le banc Q6) — le rouge : `design.klassen-existieren` (classe `zlv-marke` du nouveau `q6/Frische.jsx`, définie dans la feuille `<style>` du Leitstand, non déclarée au banc) → feuille déclarée. Lancement 2 après correction (design + Q6 + Regler + Leitstand, 20 fichiers) : **UTC 200/200, Europe/Berlin 200/200**.

| Banc | UTC | Europe/Berlin |
|---|---|---|
| `src/__tests__/design-0311/lage-real.test.jsx` | 15/15 | 15/15 |
| `src/__tests__/design-0311/ma-plan-design.test.jsx` | 7/7 | 7/7 |
| `src/__tests__/design.c2-schoenheit.test.js` | 8/8 | 8/8 |
| `src/__tests__/design.kein-backtick-in-styles.test.js` | 53/53 | 53/53 |
| `src/__tests__/design.klassen-existieren.test.js` | 7/7 | 6/7 |
| `src/__tests__/design.klassen-profil-mx.test.js` | 2/2 | 2/2 |
| `src/__tests__/design.kontrast-kopfzeile.test.js` | 3/3 | 3/3 |
| `src/__tests__/design.px-brut-c2host.test.js` | 5/5 | 5/5 |
| `src/__tests__/design.px-brut-profil.test.js` | 4/4 | 4/4 |
| `src/__tests__/design.schrift-einheitlich.test.js` | 9/9 | 9/9 |
| `src/__tests__/design.scroll-ueberall.test.js` | 7/7 | 7/7 |
| `src/__tests__/design.sektionen-koerper.test.js` | 2/2 | 2/2 |
| `src/__tests__/design.tap-c2-quelle.test.js` | 8/8 | 8/8 |
| `src/__tests__/design.tap-profil-quelle.test.js` | 7/7 | 7/7 |
| `src/lib/ketten/__tests__/s3-kette-ersatz-vorbereiten.test.js` | 26/26 | 26/26 |
| `src/modules/zwillingRegler/__tests__/concept-reste-1213-aus.test.jsx` | 5/5 | 5/5 |
| `src/modules/zwillingRegler/__tests__/concept-reste-1213-schirm.test.jsx` | 9/9 | 9/9 |
| `src/modules/zwillingRegler/__tests__/concept-reste-1213.test.js` | 26/26 | 26/26 |
| `src/modules/zwillingRegler/__tests__/hotfix-kette-1213.test.jsx` | 15/15 | 15/15 |
| `src/modules/zwillingRegler/__tests__/hotfix-regler-1213-voll.test.jsx` | 13/13 | 13/13 |
| `src/modules/zwillingRegler/__tests__/hotfix-regler-1213.test.jsx` | 16/16 | 16/16 |
| `src/modules/zwillingRegler/__tests__/impakt-1213.test.jsx` | 18/18 | 18/18 |
| `src/modules/zwillingRegler/__tests__/katalog-ueberall-1213-pglite.test.js` | 10/10 | 10/10 |
| `src/modules/zwillingRegler/__tests__/katalog-ueberall-1213-schirm.test.jsx` | 8/8 | 8/8 |
| `src/modules/zwillingRegler/__tests__/katalog-ueberall-1213.test.js` | 21/21 | 21/21 |
| `src/modules/zwillingRegler/__tests__/katalog-verteilung-1213-pglite.test.js` | 9/9 | 9/9 |
| `src/modules/zwillingRegler/__tests__/katalog-verteilung-1213-schirm.test.jsx` | 12/12 | 12/12 |
| `src/modules/zwillingRegler/__tests__/katalog-verteilung-1213.test.js` | 14/14 | 14/14 |
| `src/modules/zwillingRegler/__tests__/modul-band-1213.test.jsx` | 21/21 | 21/21 |
| `src/modules/zwillingRegler/__tests__/modul-verhalten-1213.test.jsx` | 16/16 | 16/16 |
| `src/modules/zwillingRegler/__tests__/profil-regelkreis-1213.test.jsx` | 9/9 | 9/9 |
| `src/modules/zwillingRegler/__tests__/profil-regelkreis-fremd-1213.test.jsx` | 17/17 | 17/17 |
| `src/modules/zwillingRegler/__tests__/q6-konzept-1213.test.jsx` | — | 3/3 |
| `src/modules/zwillingRegler/__tests__/raccord-36-1213.test.jsx` | 25/25 | 25/25 |
| `src/modules/zwillingRegler/__tests__/raccord7-1213.test.jsx` | 14/14 | 14/14 |
| `src/modules/zwillingRegler/__tests__/schliessen-katalog-1213-pglite.test.js` | 5/5 | 5/5 |
| `src/modules/zwillingRegler/__tests__/schliessen-katalog-1213.test.jsx` | 4/4 | 4/4 |
| `src/modules/zwillingRegler/__tests__/stundenkette-1213-pglite.test.js` | 5/5 | 5/5 |
| `src/modules/zwillingRegler/__tests__/stundenkette-1213-schirm.test.jsx` | 4/4 | 4/4 |
| `src/modules/zwillingRegler/__tests__/stundenkette-1213.test.js` | 20/20 | 20/20 |
| `src/modules/zwillingRegler/__tests__/stundenkette-lesen-1213.test.js` | 2/2 | 2/2 |
| `src/modules/zwillingRegler/etape6/__tests__/ablauf-kontrolle-1213-pglite.test.js` | 7/7 | 7/7 |
| `src/modules/zwillingRegler/etape6/__tests__/etape6-1213.test.jsx` | 8/8 | 8/8 |
| `src/modules/zwillingRegler/etape6/__tests__/vorausblick-karte-1213.test.jsx` | 5/5 | 5/5 |
| `src/modules/zwillingRegler/etape7/__tests__/regler-1213-pglite.test.js` | 11/11 | 11/11 |
| `src/modules/zwillingRegler/etape7/__tests__/regler-1213-schirm.test.jsx` | 7/7 | 7/7 |
| `src/modules/zwillingRegler/etape7/__tests__/regler-kette-menue-1213.test.jsx` | 6/6 | 6/6 |
| `src/modules/zwillingRegler/etape7/__tests__/regler-verlauf-1213.test.js` | 2/2 | 2/2 |
| `src/modules/zwillingRegler/etape8/__tests__/alt-rueckbau-1213.test.js` | 6/6 | 6/6 |
| `src/modules/zwillingRegler/etape8/__tests__/alt-rueckbau-karten-1213.test.js` | 5/5 | 5/5 |
| `src/modules/zwillingRegler/leitstand/__tests__/leitstand-voll-1213-pglite.test.js` | 8/8 | 8/8 |
| `src/modules/zwillingRegler/leitstand/__tests__/leitstand-voll-1213-schirm.test.jsx` | 7/7 | 7/7 |
| `src/modules/zwillingRegler/leitstand/__tests__/leitstand-voll-1213.test.js` | 16/16 | 16/16 |
| `src/modules/zwillingZustand/__tests__/alle-sinne-1213-pglite.test.js` | 11/11 | 11/11 |
| `src/modules/zwillingZustand/__tests__/alle-sinne-1213.test.jsx` | 13/13 | 13/13 |
| `src/modules/zwillingZustand/__tests__/ausfall-1213-pglite.test.js` | 12/12 | 12/12 |
| `src/modules/zwillingZustand/__tests__/ausfall-1213.test.js` | 6/6 | 6/6 |
| `src/modules/zwillingZustand/__tests__/ein-zustand-1213-2b-pglite.test.js` | 5/5 | 5/5 |
| `src/modules/zwillingZustand/__tests__/ein-zustand-1213-2b.test.jsx` | 4/4 | 4/4 |
| `src/modules/zwillingZustand/__tests__/ein-zustand-1213-pglite.test.js` | 8/8 | 8/8 |
| `src/modules/zwillingZustand/__tests__/ein-zustand-1213.test.jsx` | 9/9 | 9/9 |

## Ch. 15 — Leitstand
| # | Ligne du concept | Preuve exécutée | Statut |
|---|---|---|---|
| 15.1 | En tête la boucle générale : la chaîne de l'heure de la semaine, le goulot marqué | `leitstand-voll-1213.test.js` ①, `leitstand-voll-1213-schirm.test.jsx` ②, `stundenkette-1213*.test.*`, `hotfix-kette-1213.test.jsx` ; capture `leitstand-*` (7 maillons, « Engpass » sur Geplant) | **OK** |
| 15.2 | Un clic sur un maillon ouvre ses pertes par projet, par profil, par action | `leitstand-voll-1213.test.js` (clic d'un maillon), `concept-reste-1213.test.js` ⑦, `-schirm` ③ ; captures `leitstand-*` (glied=3 : je Projekt / je Profil / je Ursache), `reste-kette-*` (Lücke › Glied › Projekt › Profil › Aktion) | **OK** — « par action » dans le drill de `concept_reste` ; le Leitstand dit « par cause » |
| 15.3 | Peu d'exceptions, classées par heures ; une alerte sans action n'est pas affichée | `leitstand-voll-1213.test.js` ④ (triées par heures, sans action écartée), `q6-konzept-1213.test.jsx` ; capture `leitstand-*` (32 h › 24 h › ≈ 8 h › 3 Fälle › 1 Fall) | **OK** (heures du plan, sinon forfait marqué « ≈ ») |
| 15.4 | Chaque exception : profils touchés, deux ou trois options, un bouton | même banc ④ ; capture (profils, « Jetzt lösen » principal + 1-2 options) | **OK** — le premier bouton est l'action principale ; les options mènent à l'écran (pas d'exécution directe) |
| 15.5 | Chaque chiffre porte sa fraîcheur | `stundenkette-1213.test.js` (fraîcheur), `concept-reste-1213.test.js` ⑥ ; **`q6-konzept-1213.test.jsx`** ; captures `leitstand-q6-*` (« seit 4 Tagen », « seit gestern ») | **CORRIGÉ Q6** (`zwilling:q6_konzept_1213`) : chaque exception porte l'âge de son plus ancien cas daté ; l'en-tête porte l'âge de la lecture (« vor 12 Min. »). Reste : les tuiles et maillons n'ont qu'une lecture commune (pas d'horodatage par source côté serveur) |
| 15.6 | Un curseur de temps rejoue une semaine passée ou montre la prévision | `leitstand-voll-1213.test.js` ④ (curseur), ① (prévision : maillons 1 à 3) ; capture (Vorwoche / Diese Woche / Nächste Woche) | **CORRIGÉ Q6 (serveur + client)** — curseur libre ‹ KW › de −12 à +4 semaines (`q6/zeitraum.js`, `q6/Zeitregler.jsx`) ; le serveur lit 26 semaines d'historique (`zwilling_kette_woche_spanne`, migration 20261213640100, borne 1..26) ; bancs `q6-zeitraum-1213` 4/4, `q6-spanne-1213-pglite` 4/4. La prévision reste plan + confirmations (rien d'autre n'est encore fait pour une semaine future) |

## Ch. 15 — Mein Zwilling
| # | Ligne | Preuve | Statut |
|---|---|---|---|
| 15.7 | Chaque profil voit ses objectifs, leur état, leur poids dans la boucle générale, trois actions au plus triées par heures débloquées | `profil-regelkreis-1213.test.jsx` (« trois actions au plus »), `leitstand-voll-1213.test.js` ②③ (Soll descendu, poids = 1), `raccord7-1213.test.jsx` ; capture `mein-zwilling-*` (4 objectifs, « Gewicht im Gesamtziel: 42 % », 3 actions par heures) | **OK** |
| 15.8 | « Alles erledigt » seulement si c'est vrai | `profil-regelkreis-fremd-1213.test.jsx` ④, `leitstand-voll-1213.test.js` (jamais à tort), `katalog-verteilung-1213-schirm.test.jsx`, `concept-reste-1213*` ⑨/⑦ | **OK** |

## Ch. 15 — Regler et paramétrage
| # | Ligne | Preuve | Statut |
|---|---|---|---|
| 15.9 | On saisit un objectif : le Soll général ou celui d'un maillon | `hotfix-regler-1213-voll.test.jsx` ⑤ (**Soll général**), `regler-kette-menue-1213.test.jsx`, `hotfix-regler-1213.test.jsx` ; captures `regler-glieder-q6-*` (carte « Gesamtziel ») | **CORRIGÉ Q6** (`zwilling:regler_premium_1213`) : le Soll général se pose comme objectif (Ist jusqu'au dernier maillon mesuré, Soll de la Leitung, atteignable) par `zwilling_leitstand_soll_setzen` (ziel « gesamt »), relu par la chaîne (maillons ≥ 5) ; les maillons 2-7 l'étaient déjà |
| 15.10 | Le Zwilling montre l'Ist, l'atteignable, tous les paramètres qui agissent dessus | `regler-1213-schirm.test.jsx` ②, `hotfix-regler-1213-voll.test.jsx` ② ; captures `nachher-glieder-*`, `nachher-ziel-*` | **OK** |
| 15.11 | … avec leur effet rejoué sur les quatre dernières semaines | `regler-1213-pglite.test.js` ③ (variantes de Frist rejouées, monotones) ; capture `nachher-ziel-*` | **CORRIGÉ Q6 (serveur)** — rejeu par levier de maillon sur les faits réels des 28 derniers jours : `zwilling_hebel_rejeu` (migration 20261213640200 ; les 8 leviers mesurés — « vorschuss_2t » depuis 640600 sur la source MESURE : Vorschuss-Anträge ouverts, type/statut/date seuls) ; bouton « Durchspielen » par levier dans le Regler premium (`q6/HebelRejeu.jsx`) ; bancs `q6-hebel-1213-pglite` 5/5, `q6-hebel-1213` 2/2 |
| 15.12 | … et leurs effets croisés sur les autres maillons | **`hotfix-regler-1213-voll.test.jsx` ⑤** (effets calculés) ; capture `regler-glieder-q6-*` (« +1 Pkt. hier bringt +1 Pkt. auf „Durchgeführt“ · +1 Pkt. auf „Nachgewiesen“ ») | **CORRIGÉ Q6** : calculés sur les 4 dernières semaines mesurées (rapport aval / amont), plus seulement déclarés |
| 15.13 | On coche, on valide, la boucle tourne | `regler-1213-pglite.test.js` ④⑥ (Durchspielen → Übernehmen, Verlauf), `regler-verlauf-1213.test.js` | **OK** |
| 15.14 | Le paramétrage tient sur une page : matrice profil, titulaire, Vertretung, objectifs, niveau d'autonomie ; prérempli | `regler-1213-pglite.test.js` ⑦ (15 profils), `concept-reste-1213.test.js` ⑧ / `-schirm` ⑤, `katalog-ueberall-1213-schirm.test.jsx` ; captures `nachher-uebersicht-*`, `reste-regler-*` | **CORRIGÉ Q6 (client)** — onglet « Einstellen » (clé `zwilling:q6_konzept_1213`) : une page, une carte par profil de la matrice, préremplie (Soll du maillon, Vertretung, niveaux) ; banc `q6-einstellen-prognose-1213` ③④ ; captures `einstellen-*`. Titulaire nommé (15.14, serveur) : `zwilling_q6_titulare` (migration 20261213640500, Leitung seulement, absent sans motif) → « Getragen von » sur chaque carte ; banc `q6-titulare-1213-pglite` 4/4, `q6-einstellen-prognose-1213` ④ |
| 15.15 | Trois réglages au plus par profil ; les dizaines de cartes disparaissent | `alt-rueckbau-1213.test.js`, `alt-rueckbau-karten-1213.test.js` | **CORRIGÉ Q6 (client)** — ≤ 3 éléments par profil (`MAX_ELEMENTE`, vérifié par carte dans le banc ④) : Ziel, Vertretung, Selbstständigkeit ; les dizaines de cartes : inchangé (retrait = `alt_rueckbau_1213`) |

## Ch. 16 — Un lundi matin
| # | Ligne | Preuve | Statut |
|---|---|---|---|
| 16.1 | 05:40 déclaration de maladie dans l'app | `ausfall-1213.test.js`, `ausfall-1213-pglite.test.js` | **PARTIEL** — le fait « Ausfall » naît du rapprochement plan/absence validée ; la déclaration de santé elle-même est volontairement hors file (Art. 9 DSGVO) |
| 16.2 | 05:40 impact : Schicht à découvert, LN incomplet, trajet, lit libéré | `impakt-1213.test.jsx`, `alle-sinne-1213.test.jsx` ④ | **CORRIGÉ Q6 (client)** — `abwesenheitsImpakt` nomme aussi les Leistungsnachweise sans ces heures, un par (chantier, jour), + la proposition « Ersatz auch im LN eintragen » ; clé `zwilling:q6_konzept_1213`, AUS identique ; banc `src/lib/__tests__/q6-impakt-ln-1213.test.js` |
| 16.3 | 05:41 trois remplacements ; les Schichten confirmées restent fixes | `raccord-36-1213.test.jsx` ③⑦, `s3-kette-ersatz-vorbereiten.test.js` | **CORRIGÉ Q6 (serveur + client)** — moteur de remplacement serveur `zwilling_ersatz_optionen` / `zwilling_ersatz_fuer_fakt` / `zwilling_ersatz_offene` (migration 20261213640300) : `ersatzFuer` critère par critère (Funktion, planifié ce jour, absent sans motif, refus, attente), trois options classées par la semaine la moins chargée avec leur effet calculé (heures, Einsätze, 0 Schicht touchée) ; le fait « ausfall » (référence hachée) retrouve sa case par l'empreinte ; lecture seule — une Schicht confirmée n'est jamais défaite ; carte « Ausfall · drei Optionen bereit » dans le Leitstand (`q6/ErsatzOptionen.jsx`) ; bancs `q6-ersatz-1213-pglite` 10/10, `q6-ersatz-1213` 4/4 |
| 16.4 | 05:43 une seule carte pour l'Einsatzleitung : impact, options classées, un bouton | `leitstand-voll-1213.test.js` ④ (exception avec options) | **CORRIGÉ Q6 (client)** — carte unique « vom Fakt zur Prognose » dans le Leitstand premium : fait (exception la plus chère), prévision (même cause sur les Schichten planifiées de la semaine prochaine + goulot), options classées, UN bouton principal ; banc `q6-einstellen-prognose-1213` ①② ; captures `fakt-prognose-*`. Reste : « trois remplaçants prêts » (16.3, moteur serveur) |
| 16.5 | 05:44 tout se met à jour ensemble (plan, remplaçant, Fahrgemeinschaft, Unterkunft, LN, Lohnbuchhaltung) | `alle-sinne-1213*` ④, `ausfall-1213.test.js` ③ | **PARTIEL** — chaîne pas à pas (`ketten/abwesenheit.js`, « eine Hand » au niveau ≥ 3) ; la Lohnbuchhaltung est exclue **à dessein** (garde-fou paie) |
| 16.6 | 05:52 confirmation, Leitstand au vert, l'événement nourrit les prévisions | `ein-zustand-1213-pglite.test.js`, `leitstand-voll-1213-pglite.test.js` ③ | **CORRIGÉ Q6 (serveur + client)** — `zwilling_vorausblick_fakten` (migration 20261213640400) lit la file commune : par règle, faits nouveaux de chaque semaine close, prévision = moyenne des 4 dernières (nommée), « zu wenig Verlauf » sous 5 semaines, inhabituel (médiane + 3 écarts médians) ; carte « Aus den Fakten » dans le Leitstand (`q6/FaktenVorausblick.jsx`) ; bancs `q6-vorausblick-1213-pglite` 5/5, `q6-vorausblick-1213` 4/4 |

## Ch. 17 — Mise en œuvre
| Étape | Contenu | Preuve | Statut |
|---|---|---|---|
| 1 | Catalogue = table de distribution unique, Vertretung, fin du masquage des étapes d'argent, « Alles erledigt » vrai | `katalog-verteilung-1213{,-pglite,-schirm}`, `katalog-ueberall-1213{…}`, `schliessen-katalog-1213{…}` | **OK** (des lignes sans élément de code relié) |
| 2 | Un seul état : file du navigateur + Netz = une file ; événements reliés aux mêmes objets | `ein-zustand-1213{,-pglite}`, `ein-zustand-1213-2b{,-pglite}` | **PARTIEL** — Krankmeldung / Arbeitsunfall hors file à dessein |
| 3 | Boucle générale mesurée de bout en bout ; Soll et Ist déduits | `stundenkette-1213{,-pglite,-schirm}`, `stundenkette-lesen-1213`, `leitstand-voll-1213` ①② ; captures | **OK** |
| 4 | Les 15 profils comme maillons et conditions ; Soll descendu ; écarts en heures | `profil-regelkreis-1213`, `-fremd`, `leitstand-voll-1213` ③ ; capture `mein-zwilling-*` | **OK** |
| 5 | Le Zwilling dans chaque module, assistants raccordés | `modul-band-1213`, `modul-verhalten-1213`, `impakt-1213`, `raccord7-1213`, `raccord-36-1213` | **PARTIEL** — des comportements du ch. 6 encore « geplant » dans le registre |
| 6 | Prévisions, observateur, anomalies, contrôle du déroulé | `etape6-1213`, `vorausblick-karte-1213`, `ablauf-kontrolle-1213-pglite`, `alle-sinne-1213` ⑤ | **CORRIGÉ Q6** — un fait est émis AVANT l'écart : `zwilling_vorwarnung_melden` (migration 20261213640400) pose un préavis « frist_droht » (Frist aujourd'hui ou demain) aux mêmes inhaber, sans doublon, fermé — jamais effacé — quand la source se ferme ; appelé à l'ouverture du Leitstand (clé Q6) ; banc `q6-vorausblick-1213-pglite` ④ |
| 7 | Regler : Fristen réglables, simulateur commun, cas durs, effets croisés, échelle unique, mode entraînement | `regler-1213-pglite` ④⑤⑥, `regler-1213-schirm`, `hotfix-regler-1213{,-voll}`, `leitstand-voll-1213-pglite` ⑤⑥, `-schirm` ③ ; captures des 8 onglets | **OK après Q6** (effets croisés calculés) ; le mode entraînement = `modus='training'` des scénarios |
| 8 | Retrait des anciennes cartes et des 4 anciens mécanismes | `alt-rueckbau-1213`, `alt-rueckbau-karten-1213`, `katalog-ueberall-1213` (étape 8) | **PARTIEL** — 3 mécanismes sur 4 suivent le catalogue ; une seule carte retirée |

## Garde-fous (ch. 17) et autonomie (ch. 14, repris au ch. 17 étape 7)
| Ligne | Preuve | Statut |
|---|---|---|
| La paie n'est jamais modifiée ; aucune donnée de paie individuelle lue | `leitstand-voll-1213-pglite` ① (aucune paie), `schliessen-katalog-1213-pglite` (paie ou geld refusés), `katalog-verteilung-1213` (paie et absence), `impakt-1213`, `raccord-36-1213` ① ; ce travail : aucun fichier `lohn*` touché (vérifié par diff) | **OK** |
| Toute action passe par les droits existants et laisse une trace dans le Verlauf | `regler-verlauf-1213.test.js`, refus 42501 / 55000 dans les bancs pglite | **OK** |
| Chaque clé a sa fiche et son retour | `hotfix-regler-1213.test.jsx` ⑤ (fiche), fiches `docs/schalter/zwilling-*-1213.md` ; Q6 : `zwilling-q6-konzept-1213.md` | **PARTIEL** — `zwilling:premium_ueberall_1213` (D1) n'a pas encore de fiche dans cette branche (à D1) |
| Échelle 1-5 reprise du Netz (0-3) ; chaque ligne un niveau ; départ 1 ou 2 ; montée après historique mesuré ; actions journalisées | `regler-1213-pglite` ⑤, `leitstand-voll-1213-pglite` ⑤, `regler-1213-schirm` ③, `hotfix-regler-1213` ④, `alle-sinne-1213-pglite` ④ ; captures `nachher-autonomie-*` | **OK** (niveau 5 « später », à dessein) |

## Annexe — le catalogue
| Ligne | Preuve | Statut |
|---|---|---|
| 1535 lignes, champs id, d, m, b, e, fr, a, h, art, v, eig ; 91 `eig = true` | `katalog-verteilung-1213-pglite.test.js` (« 1535 lignes (91 de la propriétaire) »), `katalog-verteilung-1213.test.js` ; recompté ici : 1535 lignes, 1535 id uniques, 11 champs partout, 91 `eig` | **OK** |

## Corrigé sous clé dans Q6
- `zwilling:q6_konzept_1213` (neuve, AUS) : âge de chaque exception du Leitstand (`src/modules/zwillingRegler/q6/`, une ligne dans `leitstand/Leitstand.jsx`) ; banc `q6-konzept-1213.test.jsx` (AUS au caractère près) ; fiche.
- `zwilling:regler_premium_1213` (celle du lot) : Soll général comme objectif + effets croisés calculés (`reglerPremium/GliederPremium.jsx`, `modellVoll.js`) ; banc `hotfix-regler-1213-voll.test.jsx` ⑤.
- Banc design rouge hérité de la fusion (`design.schrift-einheitlich` : tailles px de fix2 dans `Leitstand.jsx`, `ReglerVoll.jsx`, `ProfilZieleVoll.jsx`, `VerteilungRegler.jsx`) : passées sur l'échelle `--fs` → vert.

## Remarques de design relevées en relisant (écrans hors de mon lot, non modifiés)
- Leitstand (fix2) à 1440 : les 7 maillons passent sur 2 lignes avec une case vide ; « Qualitätsma-nagement » coupé dans « Bedingungen » ; boutons « Jetzt lösen » / options lourds. Le Leitstand n'a pas reçu la refonte ultra premium ni le kit Zp : à confier (même langage que le Regler).
- Kit D1 `premium/stil.js` l. 66-68 : règle tronquée (valeurs de `ZpKette` toutes rouges) — corrigé chez moi sous `.zpl`, à corriger chez D1.

## Ce qui reste (demande du serveur ou un flux neuf, hors contre-audit)
Fait sous `zwilling:q6_konzept_1213` (serveur, 13.12) : 15.6 (640100), 15.11 (640200), 16.3 + 16.4 (640300), 16.6 et annexe 6 (640400).
15.14 titulaire nommé (640500).
Reste, et pourquoi ce n'est pas fait d'office :
- annexe 5 (arbitrage Z1) : **gfcockpit fait** — le Leitstand (chaîne + exceptions) en tête du Zahlen-Cockpit
  (`verhalten/GfKette.jsx`, monté sur deux lignes existantes de `koordination/components/GfCockpit.jsx` ; clé
  `zwilling:modul_verhalten_1213` ET clé du Leitstand). **wa codé, pas monté** — « Wann erinnern? » (`verhalten/WaErinnerung.jsx`,
  `erinnerungZeitpunkt.js`) : l'écran WhatsApp vit dans App.jsx, où la garde de `modul-verhalten` ① interdit `verhalten/` hors
  couche arbitrée → montage par la couche F5b ; la phrase reste « geplant » jusque-là. **plan / cockpit** : API
  « Ersatz nach Wirkung » livrée pour F5b (`verhalten/ersatzNachWirkung.js` + panneau `ErsatzNachWirkung.jsx`, moteur 640300).
  Abwesenheit : hors périmètre (paie, `AbwesenheitenView.jsx` intouchable). Banc `annexe5-wa-gf-1213` 7/7.
  Les autres phrases (~60 écrans) restent « geplant » : chantier par module.
- annexe 8 : la mission de l'étape 8 (`etape8/schalter.js`) pose une condition : les étapes 1 à 7 en prod, clés allumées, une
  semaine réelle sans erreur client nouvelle, et la propriétaire prévenue AVANT tout retrait. Retirer d'autres cartes est donc
  une décision de la propriétaire, pas un correctif.
