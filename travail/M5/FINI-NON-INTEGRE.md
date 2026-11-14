# FINI ET NON INTÉGRÉ — compte M5 (branches m1/ m2/ a/ m4/)
M5, 14.11 06:26Z. Ordre du propriétaire relayé par M4 (…x58z). Lecture seule.
Références : prod = coord/train-ecrans-5 @86cba9abef ; 39 = a/train39b-1113 @536a7f2678.

## En bref
- 127 branches portent des fonctions À REPRENDRE, absentes de la prod ET du 39.
- **FINIES : 123 branches, 422 fonctions** (RENDU sur le bus, ou BON / accepté par un coordinateur).
- Non finies : 4 branches, sans RENDU ni BON sur le bus : a/u-app1-ba02-26-1111, a/u-app1-ba07-f9-1111, a/u-app3-archiv-1112, m2/rouges-p4-39-1114.
- Conflit avec la prod (balai de M4 : section 2 = conflits) : oui pour 80 branches finies, non pour 42.
- Méthode : « fini » = au moins un message RENDU, ou un BON / OUI / accepté, qui nomme la branche dans les boîtes du bus. La référence est le suffixe du message et son auteur.

## Lignes (une par fonction finie et non intégrée)
| branche @sha | ce que ça fait | fini comment | en prod | au 39 | conflit |
|---|---|---|---|---|---|
| a/ba11-e1-1111 @f64f2b9738 | É1 (DÉFAUT 1 de M1.ba-11) : la porte du planning `torBestaetigt` suit la règle de la paie (`statusFuer`) quand `aktuelleVersion ≠ v`, derrière l'interrupteur AUS `lohn:bestaetigt_ein_richter` | RENDU (…91zb M1.ba-01) | non | non | oui |
| a/chef-uniques-magold-1111 @7bbb5a99e1 | sous-titre du bouton or « QR-Code scannen » sans opacity:.75 (contraste [montant] → [montant]:1 de jour) | RENDU (…z48l A.chef-uniques) | non | non | non |
| a/corr-g3-divers-1111 @28c8e4967b | P064-02 : un brouillon Miete ouvert avant la modif d'un autre onglet ne l'écrase plus | RENDU (…bc31 M2.v18) | non | non | oui |
| a/corr-g3-divers-1111 @28c8e4967b | P064-06 : le geste Freigabe/Ablehnung zurücknehmen NOMME l'article | RENDU (…bc31 M2.v18) | non | non | oui |
| a/corr-g3-divers-1111 @28c8e4967b | Radar : « 1 offener Vorschlag » au singulier | RENDU (…bc31 M2.v18) | non | non | oui |
| a/d8-1114 @0c43792ded | D8 ① 433070 : schicht_version_sync, schicht_storno_benachrichtigen, presence_genehmigt_pruefen sans zuweisungen sous read_from[d8:ohne_zuweisungen] | RENDU (…jask A.mig) | non | non | non |
| a/d8-1114 @0c43792ded | D8 ③ 433080 : push_nicht_stoeren_lage sans zuweisungen (même clé) | RENDU (…jask A.mig) | non | non | non |
| a/d8-1114 @0c43792ded | D8 ⑥ 433090 v2 : zuweisungen à l'arrêt pour les clients sous AUS (garde trg_000_d8_zu, laisse passer pg_trigger_depth()>1) | RENDU (…jask A.mig) | non | non | non |
| a/d8-1114 @0c43792ded | D8 décision 4 : 433100 buero_tag_nicht_doppelt relu sur schicht_zeilen.gemeldet_mitarbeiter_id (clé d8:buero_zeile…) | RENDU (…jask A.mig) | non | non | non |
| a/d8-1114 @0c43792ded | D8 décision 4 : 433110 ArbZG serveur relu sur schicht_zeilen.gemeldet_mitarbeiter_id | RENDU (…jask A.mig) | non | non | non |
| a/g13-demo-1112 @9a69fcc873 | G13 (a) : sous AN de planung:globale_demo_kv, la Globale Demo garde le plan au KV (préfixe demo:) | RENDU (…ys6p A.chef-lib) | non | non | non |
| a/g13-demo-1112 @9a69fcc873 | G13 (b), sans AUS : la garde d'activation de la Globale Demo compte le défaut d'équipe du plan (carte sans « planung » = tables) | RENDU (…ys6p A.chef-lib) | non | non | non |
| a/hotfix-ecrans-bureau-1111 @d478431b3a | HOTFIX-ECRANS bureau lot 3 : champs (input.inp, select.inp, w-betrag) et petits gestes (ca-btn.ca-sm, qmu-btn, btn-dark.sm, btn-addp, dc-blick-tab, btn-wa.sm, sx-link, drow.klickbar) à 44 px | RENDU (…vifl A.u-app1) | non | non | non |
| a/kennzahlen-vorlauf-1112 @76bc1ee8f3 | JA7 : Kennzahlen « vorlauf », le pire cas = le plus PETIT délai | RENDU (…n7vl A.chef-lib) | non | non | non |
| a/kontrollen-wer-purge-1111 @6666e2e6e3 | purge des noms en clair des champs « wer » de la table FAKTEN (scripts/v10/lauf4/kontrollen.mjs) et des fichiers de jour du Drehbuch | RENDU (…12k8 A.chef-lib) | non | non | oui |
| a/l-audit-lohn-1111 @bdba06a317 | L01 (308afcaa53) : le calcul des heures du LN (lnwStunden → stundenDerRegeln) passe toutes les Stammdaten à zuschlaegeFuer, pour que les Stichtage pauseZuschlagAb / lnAbgleichAb jouent comme dans la p | RENDU (…zifx A.chef-lib) | non | non | oui |
| a/l-audit-lohn-1111 @bdba06a317 | L02 (abaee12276) : une Schicht « 00:00–24:00 » vaut 0 minute (au lieu de 1380) dans netMinutes, derrière un interrupteur | RENDU (…zifx A.chef-lib) | non | non | oui |
| a/l-audit-lohn-1111 @bdba06a317 | L03 (07a5099bea) : bruttoMinuten (LN) et pauseMinuten (Material) acceptent « 24:00 » = 1440 comme la paie | RENDU (…zifx A.chef-lib) | non | non | oui |
| a/l-audit-lohn-1111 @bdba06a317 | L20 (de725e7285) : un changement de contrat rétroactif écrit dans le Verlauf le contrat en vigueur la veille (vertragAm(ma, bis)) au lieu de celui d'aujourd'hui, derrière un interrupteur | RENDU (…zifx A.chef-lib) | non | non | oui |
| a/l-audit-lohn-1111 @bdba06a317 | Rapport du lot 1 + patch L25 proposé non posé (e902337549, bdba06a317) : le relevé Ist suit la personne (istGehoertZu dans zeitbefund) | RENDU (…zifx A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | L01 (308afcaa53, même sha) | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | L02 (abaee12276, même sha) | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | L03 (07a5099bea, même sha) | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | L20 (de725e7285, même sha) | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | Rapport lot 1 + patch L25 (e902337549, bdba06a317, mêmes sha) | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | ⑦ suite (0751ae2d5d) : gelebteMinuten (minutes vécues pour NZ/SZ) à l'heure murale de Berlin | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | ⑧ (831494a5ef) : bancs de comportement lnOptimierung (Stichtag, FZ ganze Schicht, minijobDeckeln, VMA Außendienst), aucune faute de code | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | ⑨ (98ebe55af2) : bancs de comportement lohn.js (pauseMinFor, pauses globales, zuschlagBasisAm, gelebteMinuten), aucune faute de code | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-2-1111 @22c04da55e | Rapport lot 2 + patch ⑩ proposé non posé (22c04da55e) : la Rentabilität arrondit les lignes Lohn comme la paie (geldLinie) | RENDU (…ov4g A.chef-lib) | non | non | oui |
| a/l-audit-lohn-3-1111 @1128782475 | audit ⑩ (ba-07 F8) : la Rentabilität arrondit chaque ligne Lohn comme la paie (geldLinie) | RENDU (…4na5 A.chef-lib) | non | non | non |
| a/l-audit-lohn-3-1111 @1128782475 | audit ⑩ : la Rentabilität dit « inkl. VMA » quand son Lohn inclut le VMA versé (lohnVmaCt) | RENDU (…4na5 A.chef-lib) | non | non | non |
| a/l-audit-lohn-3-1111 @1128782475 | audit ⑩ : CSV de la Rentabilität, colonne « davon VMA » en dernier, seulement si un VMA est versé | RENDU (…4na5 A.chef-lib) | non | non | non |
| a/l-audit-mix-1111 @d2c7aba6e7 | F-01/F-02 calcFuelWeek : les euros de la semaine rejoignent l'écran, derrière un interrupteur AUS (flotte:fuelwk_treffpunkt) ; carte temps réel | RENDU (…re6e A.u-app1) | non | non | oui |
| a/l-audit-mix-1111 @d2c7aba6e7 | T-01 : l'année ISO de l'adresse sur le calendrier de Berlin (kwSegment) ; copies privées d'isoJahr retirées (lnw.js, bedarfsprognose.js) | RENDU (…re6e A.u-app1) | non | non | oui |
| a/l-audit-mix-1111 @d2c7aba6e7 | aup-pj-01 / VT2609 #15 : le renommage d'une Baustelle garde ses coordonnées vérifiées, l'adresse du Kasten suit | RENDU (…re6e A.u-app1) | non | non | oui |
| a/l-audit-mix-1111 @d2c7aba6e7 | aup-pj-02 adresseZerlegen : une ville n'est plus prise pour un pays | RENDU (…re6e A.u-app1) | non | non | oui |
| a/l-audit-mix-1111 @d2c7aba6e7 | T-05 Dauerauftrag « verpasst » ; T-06 lesehilfe.datumAus ; T-07 fachfragen (KW sans année) ; T-12 titres des manuels en allemand | RENDU (…re6e A.u-app1) | non | non | oui |
| a/l-audit-mix-1111 @d2c7aba6e7 | F-PLAN-04/05 Checkliste (année de l'annexe Personal ; « vollständig » sans jour à livrer) | RENDU (…re6e A.u-app1) | non | non | oui |
| a/l-audit-mix-1111 @d2c7aba6e7 | F-PLAN-11 zuweisungAvise : l'avis nomme le premier JOUR travaillé | RENDU (…re6e A.u-app1) | non | non | oui |
| a/l-f47-f94-1111 @a2559725b7 | F94 : « chefin » dans le STANDARD du catalogue (rechteKatalog.js + migration 20261111404700 update rechte_katalog.standard) | RENDU (…13su A.chef-lib) | non | non | oui |
| a/l-perf-1111 @3fadf21efd | C1b : le préchargement Kraftstoff part après `load` et au premier vrai repos (requestIdleCallback sans délai forcé), plus au démarrage | RENDU (…ogyq M1.ba-24) | non | non | oui |
| a/l-perf-1111 @3fadf21efd | C4 : la veille de version (`installiereVersionswache`) s'installe après le chargement du document, garantie par la frist d'imLeerlauf | RENDU (…ogyq M1.ba-24) | non | non | oui |
| a/l-refus-10-1111 @54fd6106fd | H3 : `sonder.fuehrerschein_pflegen` — la Geschäftsführung (`chefin`) dans le standard client, comme le serveur (migration 20261111308000, DECISIONS-1111 n° 30) | RENDU (…ag3m A.chef-lib) | non | non | oui |
| a/l-refus-10-1111 @54fd6106fd | G13 : banc rouge VOULU — la Globale Demo écrit dans les vraies tables du plan | RENDU (…ag3m A.chef-lib) | non | non | oui |
| a/l-refus-7-1111 @2232965db2 | ba04-7 : plus de 403 attendu à la 1re écriture d'une clé « à part » neuve (src/supabase.js, `app_state_lesbar` d'abord) — SANS interrupteur | RENDU (…cka3 A.chef-lib) | non | non | oui |
| a/l-refus-9-1111 @4ed5efa71b | ba04-7 : plus de 403 attendu à la 1re écriture d'une clé « à part » neuve, derrière l'interrupteur AUS `ecrire:direkt_part` | RENDU (…5af3 A.chef-lib) | non | non | oui |
| a/l-refus-g13-1111 @6d919c9e43 | mêmes deux fonctions que a/l-refus-10-1111 (H3 et G13 : commits 792f33edc6 et 6d919c9e43, identiques) | RENDU (…ag3m A.chef-lib) | non | non | oui |
| a/l-revue-b-1111 @4751b27e6e | n°48 : une correction qui ne nomme pas sa ligne ne corrige plus la première (zeilenIndex) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°49 : le même nom, écrit autrement, n'est plus un autre responsable de collecte | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°39/n°41 : interrupteur AUS commun dokumente:schon_unterwegs_streng (schonUnterwegsStreng.js, ablage.js, kontrolleErfassenTuer.js) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°50 : le retour garde l'attribution du premier retour | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°51 : le placeholder est remesuré quand la vraie police du poste arrive (schriftenAbwarten) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°52 : après une fermeture voulue, le refus du canal suivant se dit (défaut n°342) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°53 : un nom qui est le début d'un autre n'arrête plus la frappe | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°54 : la garde sur `dataset` tombe, le balayage des droits retrouve l'appel (torWache littéral) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°55 : une heure n'est pas un nom (herkunft.js, siehtNachUhrzeitAus) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°57 : un rôle inconnu n'est pas l'original (register.js, rohRolle) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°59 : deux instants ne se comparent pas comme du texte (acceptation gardée à tort) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | n°58 : une immatriculation cherchée dans un nom ne rend plus les papiers d'un autre véhicule (kennzeichenGrenze) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | P100-11 : la copie passwortFehlerText est retirée de kontenFehler.js (une seule source : fehlerKlartext) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/l-revue-b-1111 @4751b27e6e | PR-verw-l-04 (banc de mesure planFolger) ; ext21 papierkorb ⑧ (le compteur d'appels juge, pas le temps) | RENDU (…5208 M2.s-maplan37) | non | non | non |
| a/mod-tutorial-1111 @aa7ba1d191 | mod-tutorial 19 à 21 : WIP — rapport, causes des 12 chapitres mesurées, patch d'essai NON appliqué à src/lib | RENDU (…m23p M3) | non | non | non |
| a/off-l-03-lib-1112 @1bf1659c11 | off-l-03 part 3 : les LECTURES voient le réseau mort (netzTot.js ; storage.js ohneNetzJetzt ; supabase.js sans reprises sous EIN) | RENDU (…wu5u M1.ba-14) | non | non | non |
| a/perf-plan-2-verlauf-1111 @78bc3693bc | perf-plan-2 : … aussi quand le `von` de la lecture entière est ANTÉRIEUR (Wochenplan : +1 ms → 2 × verlauf_seite) et quand elle a une borne `max` ≥ | RENDU (…k6j3 A.chef-lib) | non | non | non |
| a/rev-chat-1111 @5d57ec4b53 | rev-chat 19/20 (K1-K3) : Alle Mitarbeiter et groupes — la saisie tapée pendant l'envoi reste, un texte corrigé part sous un nouvel id d'envoi, le fil ouvert se relit (30 s, retour d'onglet) | RENDU (…z5vu M2.smart-f3) | non | non | oui |
| a/rev-chat-1111 @5d57ec4b53 | rev-chat 24 (S-KOMM-22) : en mode tables, message d'un auteur supprimé compté non lu | RENDU (…z5vu M2.smart-f3) | non | non | oui |
| a/rev-chat-1111 @5d57ec4b53 | rev-chat 25 (V-09) : Gesendet — sans résultat, la 3e étape dit « Ergebnis », pas « Erledigt » | RENDU (…z5vu M2.smart-f3) | non | non | oui |
| a/rev-chat-1111 @5d57ec4b53 | rev-chat 26 (V-04) : en-tête de fil à 390 px, sous-titre d'Abteilung sur 2 lignes, « Zurück » garde son nom accessible | RENDU (…z5vu M2.smart-f3) | non | non | oui |
| a/rev-chat-1111 @5d57ec4b53 | rev-chat 27 (V-03) : monde palette DEV — un fil Team annoncé montre ses messages du seed | RENDU (…z5vu M2.smart-f3) | non | non | oui |
| a/rev-chat-1111 @5d57ec4b53 | rev-chat 31 (L1 lenteur) : ChatFil garde ses 300 bulles pendant la frappe (useMemo), gestes ✎/🗑/Speichern par useCallback — 19 → 0,3 ms par frappe | RENDU (…z5vu M2.smart-f3) | non | non | oui |
| a/rev-koordination-1111 @8d00163456 | L2-1 : « Verknüpfen » ne renvoie plus titre ni porteur d'un écran périmé | RENDU (…9wch A.u-roles) | non | non | non |
| a/rev-koordination-1111 @8d00163456 | PR-gf-c-05 : un geste par élément (sous-tâches, pièces jointes) appliqué à la tâche relue | RENDU (…9wch A.u-roles) | non | non | non |
| a/rev-lib-1111 @1af4f418fd | F16 : une version d'Audit-Mappe nomme la personne, jamais son e-mail | BON/accepté (…gl4v M2) | non | non | oui |
| a/rev-mateam-1111 @ebbae51d4b | t-mateam 15 : sonde alle-faeden-breiten (15 fils × 390/820/1440, débordement) | RENDU (…pby7 M2.chef-preuves) | non | non | non |
| a/tl-l-02-lib-1112 @6e249137a0 | tl-l-02 : 4 portes de lecture STABLES dans la fraîcheur (chat_faden_bilanz, chat_ungelesen_tabellen, waechter_uhr_stand, betriebsdaten_zaehlen) | RENDU (…ryok A.chef-lib) | non | non | non |
| a/u-app1-1111 @2d45e51239 | F5 (lot D) — le refus d'un champ sensible, la fusion et l'avis discret à l'autre personne s'affichent ; interrupteur AUS = aucune requête | BON/accepté (…r52m A) | non | non | oui |
| a/u-app1-adrfelder-1111 @bfd3fd892d | aup-pj-01 : au renommage d'une Baustelle, `baustellenAdrFelder` (lat/lon/geprüft) suit le nom avec le texte, sous la garde W3 (App.jsx PlanEdit) | RENDU (…re6e A.u-app1) | non | non | oui |
| a/u-app1-f-1111 @806a725da7 | L-PERF-C2 ① : huit semeurs de démo (dateien, verwaltung, unterkunft, fahrgemeinschaft, buero, statistik, lohn, …) chargés à la demande au lieu du bundle de départ | RENDU (…jyk1 A.u-app1) | non | non | oui |
| a/u-app1-f-1111 @806a725da7 | L-PERF-C2 ② : Plan, Stunden (maDesign2) et SchichtDetail par `faul()` comme leurs voisins | RENDU (…jyk1 A.u-app1) | non | non | oui |
| a/u-app1-j-1111 @a00889dcc4 | lot j : le rappel WhatsApp nomme la section PARAMETER (et non ZUGRIFF) | RENDU (…jyk1 A.u-app1) | non | non | non |
| a/u-app1-lotc-fusion-1111 @08540317c0 | a6e93ad66f F5 (lot D) : quand deux personnes changent la même ligne, l'écran dit le refus d'un champ sensible, la fusion faite, et envoie un avis discret à l'autre personne | RENDU (…jiv5 A.u-app3) | non | non | oui |
| a/u-app1-wochejahr-1111 @f2a35d32b1 | train 34 : `addWeek` demande confirmation (année + KW) pour une semaine à plus de 12 mois, sans bloquer, derrière un interrupteur read_from | RENDU (…jyk1 A.u-app1) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 VT2609 AB2-0 : « mes signalements » Fuhrpark (meineMeldungen / meineMeldungenLesen) | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 VT2609 AB-11 : « mes signalements » Fahrgemeinschaft (meineFgMeldungen) | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 FG AUDIT-1111 G-01, G-02, AB2-3 | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 FG G-04, G-05, G-06, G-07a, AB2-6 ; G-07b (tuile Statistik FG = somme des cartes) ; G-02 suite (heure confirmée sur la carte Fahrt) | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 décisions M1 du 12.11 : mitarbeiter-1 (B), mitarbeiter-2 (B), material-7 (A, Team = même Baustelle) | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 material : RETEST l.218 Echtzeit storniert/fehlgeschlagen trouvables (echtzeitHistorie) | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 material-6 : verbrauch30Je (consommation 30 jours par article) et UNE source pour verbrauch30 (App.jsx l.15776) | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 décision M1 A2 : repère « Verbrauch ohne Ausgabe » pour le Lager | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 Teilannahme « fehlt » : motif du MA lu dans Ausgabe·Rückgabe, reliquat gesperrt (interrupteur) ; la cloche du Lager reçoit restFehlt | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | BA-05 VT2609 material-1 : droit Material de inventarFeld derrière material_inventarfeld_recht (AUS) | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | u-app3-c L28 : toggleAb écrit l'id de LA fiche (par étages comme le serveur), refuse sans fiche ou entre homonymes, derrière read_from | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | u-app3-c material-4 (bandeau ANNULLIERT = semaine affichée) et part App de material-6 | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-c-1111 @3fe94aee66 | audit material : E1 les rappels onPlanMengeAendern écrivent le TOTAL ; D7 MaterialLage reçoit une … (df83823715) | RENDU (…94iv A.u-app3) | non | non | oui |
| a/u-app3-d-1111 @204b040fc4 | RETEST-216 / VT15 (6d65f7ae7d partie plan, 1f2e70e3de partie plan, fb8081f37b version finale) : la Bereitschaft d'une Schicht reçoit les conducteurs possibles (gens de la Schicht sans auto, planifiabl | RENDU (…bkbv A.u-app3) | non | non | oui |
| a/u-app3-d-1111 @204b040fc4 | A#41-bis (1f2e70e3de partie flotte, banc 6d65f7ae7d) : le champ « Verbrauch Bus » peut être vidé (ne revient plus de force à 12) | RENDU (…bkbv A.u-app3) | non | non | oui |
| a/u-app3-d-1111 @204b040fc4 | T-02 (1f2e70e3de partie mot de passe, banc 6d65f7ae7d, garde typeof 98336c0623) : mot de passe de 10 caractères minimum dans PasswordModal et MaProfil, derrière un interrupteur | RENDU (…bkbv A.u-app3) | non | non | oui |
| a/u-app3-d-1111 @204b040fc4 | T-08 (4352c08980, transpositions c8a86d3e27, ordre des props 98336c0623) : la session MA porte maId (6 points d'entrée) et l'écran MA retrouve la fiche par id, repli par nom | RENDU (…bkbv A.u-app3) | non | non | oui |
| a/u-app3-d-1111 @204b040fc4 | AV-18 (e3eb223f02, transposition fc74dc5859) : le journal (Verlauf) du profil Verwaltung montre aussi le domaine stammdaten | RENDU (…bkbv A.u-app3) | non | non | oui |
| a/u-app3-d-1111 @204b040fc4 | Rapports du wagon d (9b8da0351c, 9f8c307907, 0dd2199f1e) | RENDU (…bkbv A.u-app3) | non | non | oui |
| a/u-app3-e-1111 @8e6e0f5c5e | ① Kraftstoff : bandeau des lectures en échec (FG, Tankbeleg-Zuordnung) | RENDU (…4sai A.u-app3) | non | non | non |
| a/u-app3-e-1111 @8e6e0f5c5e | ① MA : l'avertissement Tankbelege dit « konnte nicht gelesen werden » au lieu de se taire | RENDU (…4sai A.u-app3) | non | non | non |
| a/u-app3-e-1111 @8e6e0f5c5e | ③ RETEST l.223 : abandonner le motif de Storno remet l'ancien statut, derrière read_from["plan:storno_grund_pflicht"] (AUS) | RENDU (…4sai A.u-app3) | non | non | non |
| a/u-app3-e-1111 @8e6e0f5c5e | ④ ZertPflege : supprimer un Nachweis pose une question (gefahr) et laisse une trace stammdaten/nachweis_entfernt | RENDU (…4sai A.u-app3) | non | non | non |
| a/u-app3-e-1111 @8e6e0f5c5e | ⑤ bancs de garde sans code (S018-5 esc/sichereUrl, S020-6, A#28 waState) | RENDU (…4sai A.u-app3) | non | non | non |
| a/u-app3-f-1111 @cfbed27255 | S2 client : le verlaufAkteur d'un compte de BUREAU porte maId (account.mitarbeiter_id) | RENDU (…p7b0 A.u-app3) | non | non | non |
| a/u-app3-f-1111 @cfbed27255 | F-BA02-02 : PlanEdit passe statusVon au PlanungsPanel (Planungsassistent) | RENDU (…p7b0 A.u-app3) | non | non | non |
| a/u-app3-fzteam-1112 @4568b863f0 | fzteam : la lecture FG/fuhrpark entre dans la carte temps réel (echtzeitKarte.js) | RENDU (…yn9d A.u-app3) | non | non | oui |
| a/u-app3-g-1111 @41c9d8a499 | S2 client (53cb8e8e40, transpositions 0e4af47478) : le verlaufAkteur d'un compte de bureau porte maId = account.mitarbeiter_id | RENDU (…vq67 A.u-app3) | non | non | oui |
| a/u-app3-g-1111 @41c9d8a499 | F-BA02-02 (2ede5eb58c banc, 0dcabc49b1) : PlanEdit passe statusVon au PlanungsPanel (le Planungsassistent voit les refus de la semaine) | RENDU (…vq67 A.u-app3) | non | non | oui |
| a/u-app3-g-1111 @41c9d8a499 | 477-7.3 (cbb04f096b banc, d8fbcf8232, 797de48837) : kontoId = account.id dans les quatre kontext d'AssistentFrage et dans ein.relais du PlanungsPanel (la réponse va au compte qui a demandé) | RENDU (…vq67 A.u-app3) | non | non | oui |
| a/u-app3-g-1111 @41c9d8a499 | Rapports des wagons f et g (0dbc1186ec, a4a9a61f25, ed232b8017) | RENDU (…vq67 A.u-app3) | non | non | oui |
| a/u-app3-h-1111 @b58306c489 | wagon h · AB-11/AB2-0 part App : « Meine Meldungen » en lecture seule dans MEIN FAHRZEUG et MEINE FAHRGEMEINSCHAFT | RENDU (…v7ok A.u-app3) | non | non | oui |
| a/u-app3-h-1111 @b58306c489 | wagon g · 477-7.3 : kontoId = account.id dans les quatre kontext d'AssistentFrage et dans ein.relais ; PlanEdit reçoit account | RENDU (…v7ok A.u-app3) | non | non | oui |
| a/u-app3-h-1111 @b58306c489 | wagon f · F-BA02-02 (statusVon) et S2 client (maId) | RENDU (…v7ok A.u-app3) | non | non | oui |
| a/u-app3-h-1111 @b58306c489 | wagon h : carte echtzeit refaite (lecture FG dans chat:bilanz) | RENDU (…v7ok A.u-app3) | non | non | oui |
| a/u-app3-t51w1-1112 @4d9eb12055 | T51 W1 : pastille Projekt·Los du Kasten et facette « Projekt » du filtre du Wochenplan | RENDU (…jiv5 A.u-app3) | non | non | non |
| a/w1-verlauf-lib-1112 @3600fbe41b | W1 perf : une seule lecture du Verlauf à l'ouverture du Wochenplan — porte serveur `verlauf_seite_brut` (migration 20261112431200) + src/lib/verlaufTabelle.js replié (l.1-288 sur place, neuf en fin) | RENDU (…b708 A.chef-lib) | non | non | oui |
| m1/ba-01-eslint-profil-1112 @7c75c0bd7e | retirer `nwSendetRef`, une ref jamais lue (zéro rouge eslint) | RENDU (…6see M1.ba-01) | non | non | oui |
| m1/ba-01-ma-39-1113 @24ddf42099 | V-19 à 1440 : la section PSA dépliée vient à l'écran (saut « instant » après la mise en page ; MaPlan ne recentre plus la carte si abschnitt = psa) | RENDU (…vwey M1.a2-ma) | non | non | oui |
| m1/ba-02-avis-tag-1111 @07776d297c | Plan senden (Einsatzsteuerung) : l'avis d'affectation envoyé au Mitarbeiter pointe sur son premier JOUR de la semaine (tri par tag, puis Kasten, puis ligne), plus sur son premier Kasten (un homme plan | RENDU (…r99l M1.ba-02) | non | non | non |
| m1/ba-02-dispo-1111 @f5d21f9261 | BA07-F6 : le bandeau « Unvollständig gezählt » nomme la source par le libellé de son menu (plus la clé brute « dokumente ») | RENDU (…mw5a M1.ba-02) | non | non | oui |
| m1/ba-02-dispo-1111 @f5d21f9261 | F-BA02-03 (a) : au téléphone, le dépliant « Plan senden » s'ouvre seul quand quelqu'un attend son plan | RENDU (…mw5a M1.ba-02) | non | non | oui |
| m1/ba-02-dispo-1111 @f5d21f9261 | F-BA02-03 (b) : signal « Plan noch nicht gesendet (n) » qui mène au bouton | RENDU (…mw5a M1.ba-02) | non | non | oui |
| m1/ba-02-f6-quelle-1111 @b50ebcd30f | Écran Entscheidungen : le bandeau « Unvollständig gezählt — mindestens eine Quelle schweigt: … » nomme la source muette par le libellé de son menu (ANSICHT_LABEL, traduit) au lieu de sa clé brute (« d | RENDU (…h74g M1.ba-02) | non | non | non |
| m1/ba-02-plan-gesendet-1111 @2e4974398f | F-BA02-03 (a) : au téléphone, le dépliant « Plan senden » s'ouvre seul quand quelqu'un attend son plan | RENDU (…gehz M1.ba-02) | non | non | oui |
| m1/ba-02-plan-gesendet-1111 @2e4974398f | F-BA02-03 (b) : signal « 📨 Plan noch nicht gesendet (n) » qui ouvre le dépliant et amène au bouton | RENDU (…gehz M1.ba-02) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L17 : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que les Schichten payées | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L18 : le Soll de la semaine se lit au contrat en vigueur cette semaine-là | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L19 : la Pause imprimée du Nachweis = durée vécue moins le net (la nuit du changement d'heure ne donne plus −0,5 h) | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L14/L15 : Zuschläge du Nachweis au contrat du jour ; une Schicht non payée n'efface plus le Feiertag payé | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L23/L24 : « AZK Vormonat (h) » refuse un mois clos ; l'échec d'écriture se dit (toast) | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L04 : une Kondition Büro porte son mois d'effet ; le Lohn-Monat Büro lit la condition du mois | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L05 : une date Büro doit être un vrai jour du calendrier (2026-02-31 refusé) | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L07/L08 : Klärung : `antworten` refusé sur un cas verworfen ; `anlegen` refusé dans un mois clos | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L16 : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran et le Gesamt les compte | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | AB-122 : la pièce retirée d'un Tankbeleg au LN-Management peut revenir (« ↩ Wiederherstellen ») | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L12 : la Statistik ne compte plus de plancher 8 h pour un jour Büro 999 ou un Ausfall payé | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L21 (AZK-Aufbau) : après écriture, l'écran relit app:stammdaten et dit « NICHT gespeichert » si la valeur n'y est pas | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L21 (5 autres sites) : AZK-Auszahlung, Urlaubsentgelt, UP-Regel ab, VMA Außendienst, Außendienst-Knopf écrivent puis relisent (toast rouge si rien n'est écrit) | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L09 : Excel Büro, plus de 9 h = 45 min de pause | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L10 : « Speicher freigeben » efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un autre LN garde) | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L13 : vider un Stundenlohn daté sans mois clos ne dit plus « geschlossener Monat » | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L29 : rouvrir le mois Büro demande une confirmation | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L30 : Vorschuss « abgelehnt » en pastille grise (« überfällig » garde le rouge) | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L11 : le disponible d'une retenue lit le Vorschuss ancien format comme la paie (plus de double retenue) | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | AF-15 : une lecture tombée des Vorschuss-Anträge affiche « ? » et un avis, plus « (0) Keine Vorschuss-Anträge » | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | L25 : le relevé Ist suit la personne, pas la case (un relevé nommé n'est rendu qu'à cette personne) | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | AB-ZB1 : la décision du Lohn-Manager (Stunden abrechnen) atteint le Lohn-Monat même si l'Einsatz de la paie n'a pas de sid | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | AB-ZB2 : double tap sur « Abrechnen » = une seule écriture | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | Geste 2 : mois clos + profil sans droit de correction tardive → « Alle anwesend », « Planzeiten übernehmen », « Kasten durchgeführt » grisés avec la raison | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | Lignes de la Zeiterfassung : Präsenz, Ist, Freigeben, Durchführung, Korrektur grisés dans le même cas | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | « Lohn freigeben » d'une ligne lit avant le clic mois clos, Klärung ouverte, Schicht sans Satz ; « Freigabe zurücknehmen » grisé dans un mois clos | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | « VMA-Regel speichern » lit le droit `lohn.saetze_pflegen` et dit pourquoi il est grisé | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | LN « RE setzen ✓ » grisé dans un mois clos | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | LN-Dossier « Phase setzen / zurücknehmen » lit lui-même les mois des jours touchés | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | Klärung (Lohn) : « Fall anlegen », « verwerfen », « Verwerfen zurücknehmen », « Entscheidung zurücknehmen » grisés dans un mois clos | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | Konditionen (Gültig ab) : « Speichern » et « Version zurücknehmen » grisés quand le mois est clos | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | BA06-B5 (écran) : un Urlaub sans compte dit « ein Konto ohne Anspruch wird angelegt » et le toast « Urlaubskonto neu angelegt, Anspruch fehlt » | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-03-paie-1111 @b1283eea7a | ba04-8 : la Krankmeldung ouverte par la Durchführung (krank-df) se marque storniert quand le constat est corrigé | RENDU (…ga5d M2.nav37) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F1 : la section SOLL suit le projet ouvert (elle gardait les valeurs du projet d'avant) | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F2 : un champ SOLL traversé sans saisie n'écrase plus ce qu'un collègue vient d'écrire (comparaison à la valeur au focus) | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F3 : un seul Nachtrag LV en cours par Los (le second clic doublait la Menge-NT) | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F5 : « Bearbeiten » d'un Nachtrag n'envoie que les champs changés | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F6 : « Rechnungen erkennen an » (Rechnungsschlüssel du Los) n'écrit qu'au changement | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F7 : le PDF du projet dit que l'Ist est corrigé à la main | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F8 : la Verlängerung ne compte plus les Schichten à venir | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F9 : « 1 liegt seit mindestens N Tagen » (singulier et durée réelle) | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F10 : « über 1 Los » au singulier dans l'alarme LV | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F12 : un numéro porté seulement par des Schichten stornées n'est plus proposé comme projet | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F11 : singulier/pluriel juste (« 1 Schicht », « 2 Nachträge offen », « 1 Baustelle ») | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | H2 : la cloche LV repose une alarme qui revient dans la même session | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | E1 : erreur console « whitespace text nodes cannot be a child of <tr> » à l'ouverture d'un projet | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | F13 : les deux champs Budget refusent un montant négatif à l'écran | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | W1577 : chaque Baustelle d'une KW dépliée porte « 📥 Postfach » vers le Baustellen-Postfach | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | D1 : le livre « Projektmanagement » de la Dokumentation lit titel/pnr (il écrivait « Budget undefined ») | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | L1 : le Lohnbuch ne prête plus les heures Büro ni la Freigabe d'un homonyme (autre maId) | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | H3 : un « Krank gemeldet » corrigé ou repris en Durchführung le dit à la Verwaltung (cloche « Krankmeldung prüfen ») | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-chantier-1111 @0e9e7fe4dd | A1 : « Öffnen in Lohn-Monat → » de l'Abschluss ouvre le mois affiché (il ouvrait le mois courant) | RENDU (…xnrl M1.ba-04) | non | non | oui |
| m1/ba-04-t01-ohne-netz-1112 @db2c8225ea | Photo hors ligne : la déclaration part sans photo et dit « Das Foto konnte ohne Netz nicht gespeichert werden » (FOTO_SPAETER_TEXT) | RENDU (…e1yy M1.ba-15) | non | non | oui |
| m1/ba-05-a7w03r01-abandon-1111 @a2b0d5f2fc | F-02 : un nouveau TÜV saisi dans « TÜV & Wartung » est refusé s'il est passé ou à plus de 3 ans | RENDU (…tn5g M1.a2-ma) | non | non | non |
| m1/ba-05-a7w03r01-abandon-1111 @a2b0d5f2fc | F-03 : les cloches TÜV et « braucht ein Fahrzeug » changent de jour à minuit de Berlin (onglet resté ouvert) | RENDU (…tn5g M1.a2-ma) | non | non | non |
| m1/ba-05-a7w03r01-abandon-1111 @a2b0d5f2fc | F-04 : une Freigabe de trajets refuse le même jour donné deux fois (sinon payé deux fois) | RENDU (…tn5g M1.a2-ma) | non | non | non |
| m1/ba-05-material-1111 @371e5ebea4 | F-02 nouveau TÜV (boîte « TÜV & Wartung ») : refuse une date passée et une date à plus de 3 ans | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | F-03 les cloches TÜV et « braucht ein Fahrzeug » changent de jour à minuit de Berlin (onglet resté ouvert) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | F-04 une Freigabe ne paie pas deux fois le même jour (même schichtId) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | E2E Tank ① « Zur Bestätigung » mène à une Schicht que le MA peut confirmer (la refusée, sinon la première à venir), et la confirmation est relue à chaque ouverture | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | E2E Tank ② le récap km dit « Route nicht gefunden — die Disposition berechnet die km » en ligne, « offline eingereicht » seulement hors ligne | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | Tank hors ligne : la quittance dit « Offline gespeichert … », la demande en file reste visible « ⏳ wartet auf Netz » dans Meine Anfragen | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | AB-60 proposer un Lohnabzug exige le droit de décision Kraftstoff (porte + relais) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | AB-98 le Verlauf nomme « Kraftstoff-Kontobewegung storniert » (seul le Kraftstoff émet `bewegung_storniert`, repository.js:2232) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | INVARIANTS l.173 : le compte carburant prend son nom dans les Stammdaten ; un id inconnu est marqué « nicht in den Stammdaten » | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | C4 le badge « unter Mindest » compte le disponible (comme le tableau), pas le Bestand brut | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | C5 sur une Ausgabe, la liste Ausgabe·Rückgabe nomme le receveur, pas le Lager | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | D1 une Baustelle = sa clé `normName` (« T12-C » = « t12-c ») dans le stand et les retours ouverts | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | D2 la jambe de départ d'un transfert n'est pas « defekt » au Lager | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | D3 la fin d'un Einsatz lit le titre du jour (`titles[d]`), pas le premier du bloc | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | D4 Wochenrückblick : le Verlust solde la paire sortie/retour (10 sortis, 2 perdus, 8 rendus = 0 ouvert) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | D6 Baustellen-Sicht : un instant se lit au jour de Berlin (retour à 00:30 = le jour même) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | A6 « Material nicht erhalten » : une sortie annulée, fehlgeschlagen ou seulement planifiée ne ferme pas le manque | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | A1 un retour ne ressuscite pas ce qui a été consommé (8 sortis, 6 consommés : retour max 2) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | E1 une Ausgabe faite depuis la vorgabe réécrit le TOTAL du plan (plan 10, 8 dehors, 3 de plus → 11), seulement sur la Baustelle de la vorgabe | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | E2 la veille des 14 jours (Fehlschlag automatique « System ») ne tourne que pour un rôle qui peut écrire le Material | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | B1 la contre-sortie `transfer_strittig` : hors de la veille des 14 jours ; son Fehlschlag se note sans rembourser le Lager ; il se lève sans contre-écriture | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | B2 pas de Storno sur une Ausgabe déjà fehlgeschlagen (sinon double remboursement) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | B3 corriger une Annahme : le reliquat se plafonne à ce que la sortie a encore dehors | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | B4 corriger un Verlust/Schaden : pas plus que ce qui reste dehors ; le Bestand suit la correction | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | B5 lever le Fehlschlag d'un transfert : refus si les pièces de la ligne strittig sont déjà rentrées au Lager | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | A2 Verbrauch : le plafond « mehr verbraucht als ausgegeben » cherche la Baustelle par `normName` | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | A3/A4 une écriture liée (jambe de transfert, contre-écriture de Storno/Fehlschlag) ne se supprime pas seule | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | A5 vider le journal garde dans le Bestand ce qui a été consommé et vide aussi `verbrauch` | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | C3 Defekt erledigen (verschrotten/reparieren) : une pièce se traite entière | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | E3 transfert : ce qu'une Rückgabe en Prüfung réserve ne se transfère pas | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | L06 §10 les articles du catalogue de base ont une date stable (plus « aujourd'hui » à chaque lecture) | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-material-1111 @371e5ebea4 | S-066 n°19 refuser une Rückgabe exige un motif, aussi à la porte | RENDU (…1h4j M2.a2-droits) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | material-1 : `inventarFeld` exige le droit Material | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | Teilannahme « fehlt » (1) : le motif du MA est lu sur la sortie et sur la contre-écriture (« 1 fehlt laut MA: … ») | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | Teilannahme « fehlt » (2) : le reliquat déclaré manquant rentre gesperrt jusqu'à décision du Lager ; la cloche reçoit `restFehlt` | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | A2 : un Verbrauch sans sortie est accepté mais le Lager voit « Verbrauch ohne Ausgabe » | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | material-6 : consommation 30 jours par article (`verbrauch30Je`) | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | RETEST l.218 : Echtzeit « storniert » / « fehlgeschlagen » trouvables (`echtzeitHistorie`, hors de la somme draußen) | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | material-13 : le mois clos se dit avant la boîte « Menge korrigieren » | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | material-9 : l'anti-double-scan survit à la fermeture de la feuille | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | G-01 : la FG confirmée du jour compte pour `einsteigen` et pour « doppelt » | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | G-02 : la cloche dit « Abfahrt … am TT.MM.JJJJ (Vortag) » ; la carte Fahrt d'une FG porte l'heure confirmée | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | AB2-3 : le registre §23b (bestätigen, ablehnen, statusSetzen) garde le droit | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | G-04 : la limite en minutes ne coupe plus sous la « Umweg-Grenze (km) » réglée | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | G-05 : le départ recommandé se calcule en instants de Berlin (nuit du changement d'heure) | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | G-06 : une Absage sur une FG « Beendet » est refusée avec son motif | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | G-07a : l'heure de la Zusage au Verlauf est celle de Berlin | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | AB2-6 : au-delà de 8 cas clarifiés, « alle geklärten Fälle zeigen » | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | AB2-0 : « mes signalements » Fuhrpark (`meineMeldungen`, `meineMeldungenLesen`) | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | AB-11 (FG) : « mes signalements » Fahrgemeinschaft (`meineFgMeldungen`) | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | G-07b : la tuile Statistik FG = somme des cartes affichées | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | mitarbeiter-1 : une seule phrase « Grund … Pflicht », dite avant l'envoi pour la réception partielle | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | mitarbeiter-2 : la consigne « Prüfe Foto… » s'allume en orange tant que la photo n'est pas ouverte | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-05-suite-1111 @b9d2a0f3b6 | material-7 : « Team » = même Baustelle ; choix « Für Baustelle » ; positions libérées (`freigeworden`) pour le réemploi | RENDU (…efkf M1.ba-16) | non | non | oui |
| m1/ba-06-buero-1111 @507bf01d02 | BA06-B4 étape 1 : le Nachweis-Paket dit la période réellement couverte quand le Zeitraum dépasse le Kasten | RENDU (…4hl2 M1.ba-06) | non | non | oui |
| m1/ba-06-buero-1111 @507bf01d02 | BA06-B4 étape 2 : case « alle Wochen dieser Baustelle im Zeitraum » : le paquet prend tous les Kästen de la Baustelle dans la période | RENDU (…4hl2 M1.ba-06) | non | non | oui |
| m1/ba-06-buero-1111 @507bf01d02 | BA06-B5 (porte) : `urlaubVerbuchen` rend `kontoNeu` quand il crée le compte de congés | RENDU (…4hl2 M1.ba-06) | non | non | oui |
| m1/ba-10-transversal-1111 @fbf5a8f5f9 | E4 ZahlFeld (champ nombre partagé ; écrans qui écoutent onGueltig : Kraftstoff-Einstellungen, WegToleranz, AZK-Einstellungen, AZK-Monatsentscheid, BüroPersonal, Nachweis, ZuschlagSätze, TankBlattBeleg | RENDU (…wg9i M1.ba-10) | non | non | non |
| m1/ba-13-t05-1112 @edf999fc08 | « Tag nachmelden » : le Mitarbeiter déclare un jour travaillé non planifié (date, Baustelle, heures, motif) → Antrag `nachmeldung`, cloche Einsatzleitung, décide la Dispo | RENDU (…b5sd M1.ba-13) | non | non | oui |
| m1/ba-13-t05-1112 @edf999fc08 | « Reklamieren » : le Mitarbeiter réclame une heure d'un mois clos ou corrigée par le Lohn → Antrag `reklamation`, cloche Lohn | RENDU (…b5sd M1.ba-13) | non | non | oui |
| m1/ba-13-t05-1112 @edf999fc08 | « Zeiten bestreiten » : contester une Ist saisie par un autre (Sakra ou Dispo), cloche au Lohn et au Sakra (ma:<id>) ou à l'Einsatzleitung | RENDU (…b5sd M1.ba-13) | non | non | oui |
| m1/ba-13-t05-1112 @edf999fc08 | « Meine Meldungen » (liste des demandes du MA) et décision au bureau (Nachmeldung → Dispo, Reklamation → Lohn) | RENDU (…b5sd M1.ba-13) | non | non | oui |
| m1/ba-14-t07-1112 @ecbd0c08eb | Bußgeld : le conducteur à la date lit l'heure DÉCLARÉE du protocole (`zeitpunkt`, T08) avant l'heure de saisie (`ts`) | RENDU (…nj6h M1.ba-14) | non | non | oui |
| m1/ba-18-d5-mig-39-1113 @119849b2d2 | Migration 20261113432940 : droit d'écriture de `state:wa_ohne` (liste des cellules sans destinataire à l'envoi), le même que state:wa ; le MA ne la lit pas | RENDU (…0h1d M1.ba-18) | non | non | oui |
| m1/ba-18-d5-mig-39-1113 @119849b2d2 | Migration 20261113432950 : `mitarbeiter_umbenennen` renomme aussi les listes `state:wa_ohne` (nouvelle fonction `wa_ohne_umbenennen_karte`, droits service_role seul) | RENDU (…0h1d M1.ba-18) | non | non | oui |
| m1/ba-18-t03-v2-1113 @f70bdbf473 | T03 : le signalement Unterkunft du MA devient un CAS (`state:unterkunft_probleme`, photo facultative, « Meine Meldungen » chez le MA, « Gemeldete Probleme » au bureau avec Übernehmen → in Bearbeitung  | RENDU (…luir A.mig) | non | non | oui |
| m1/ba-19-t38r16-1113 @b909d071fb | T38/R16 R2 (migration 20261113432380) : la purge de rétention S2 n'est plus vue comme une cassure de la chaîne d'audit (art « purge », sceau commun reprise/purge, `audit_kette_pruefen` contrôle à part | RENDU (…tdng M1.ba-19) | non | non | oui |
| m1/ba-21-T05-37-1113 @2fc7d0d5d7 | T05 : Heures du Mitarbeiter — « Tag nachmelden » (jour travaillé hors plan, décidé par la Dispo) et « Reklamieren » (ligne d'un mois clos ou corrigée, envoyée au Lohn, pièce jointe facultative), plus  | RENDU (…46ns M1.ba-21) | non | non | oui |
| m1/ba-22-d5-39-1113 @a25007278a | Interrupteur client `mae:client` (read_from, AUS par défaut) qui porte tout le lot D5 | RENDU (…6bus M1.ba-22) | non | non | oui |
| m1/ba-22-d5-39-1113 @a25007278a | « Plan senden » exact par cellule : liste des cellules orphelines `state:wa_ohne`, reçu par cellule, homonymes, « ohne Akte », marques « nicht gesendet » / « Änderung nicht gesendet » au Wochenboard e | RENDU (…6bus M1.ba-22) | non | non | oui |
| m1/ba-22-d5-39-1113 @a25007278a | Lecture des Urlaub-Freigaben avec état (« wird geprüft » / « Prüfung nicht möglich »). Si la session meurt pendant la lecture, l'erreur est inscrite. Dans le doute, un Urlaub n'écarte personne. Exclus | RENDU (…6bus M1.ba-22) | non | non | oui |
| m1/ba-22-d5-39-1113 @a25007278a | Le renommage d'un Mitarbeiter emporte aussi `state:wa_ohne`, côté client et côté serveur | RENDU (…6bus M1.ba-22) | non | non | oui |
| m1/ba-22-d5-39-1113 @a25007278a | Bestätigung par maId : la Schicht d'une personne est trouvée par maId d'abord, le nom ensuite. « Ganze Woche bestätigen » écrit une fois par nom de CELLULE. Le retrait et la réponse se font sous le no | RENDU (…6bus M1.ba-22) | non | non | oui |
| m1/ba-22-d5-39-1113 @a25007278a | Journal des refus : un ordre refusé (droits, contrôle, écriture) écrit `bestaetigung_verweigert` au Verlauf, avec un code de motif seulement | RENDU (…6bus M1.ba-22) | non | non | oui |
| m1/ba-22-d5-39-1113 @a25007278a | « (Letzte) Erinnerung gesendet am … » sous chaque nom de la liste WhatsApp | RENDU (…6bus M1.ba-22) | non | non | oui |
| m1/c-antraege-1111 @4ddda92845 | PR-gf-c-10 un refus motivé ne se rouvre pas (`abgelehnt → pruefung`) sans motif | RENDU (…s8j2 M1.c-antraege) | non | non | oui |
| m1/c-antraege-1111 @4ddda92845 | PR-gf-c-16 un Tausch déjà accordé et rejoué (après collision) relance le balayage « entfallen » des autres Tausch de la même case | RENDU (…s8j2 M1.c-antraege) | non | non | oui |
| m1/c-lohn2-1111 @d0e30ea774 | L-1 Nachweis (Lohn) : si une source du Stundenzettel n'a pas pu être lue (`unlesbar` non vide), l'écran passe à l'état « fehler » (pas de Stundenzettel imprimé en silence) et le bandeau NOMME les sour | RENDU (…05c0 M2.audit-lohn) | non | non | non |
| m1/c-lohn2-1111 @d0e30ea774 | L-2 Sammelfreigabe (Lohn) : le bouton « tout freigeben » compte comme non libéré un homme dont la Freigabe est périmée (passe la ligne de paie à `istFreigegeben`) | RENDU (…05c0 M2.audit-lohn) | non | non | non |
| m1/c-lohn2-1111 @d0e30ea774 | L-3 Büro-Kalender (Lohn) : la proposition de calendrier reçoit les Stammdaten `sd` (jours fériés calculés de la maison) | RENDU (…05c0 M2.audit-lohn) | non | non | non |
| m1/e7-qcm-1113 @b6f33ab042 | K26.7d + K26.7c : la projection Dispo de `state:notation` (profils sans menu Notation) devient un résumé, sans détail par personne ni texte de Stellungnahme. C'est un retrait de vue | RENDU (…d4of M1.a3-sql) | non | non | oui |
| m1/e7-qcm-1113 @b6f33ab042 | K27.6b : le serveur refuse (42501) de changer ou supprimer un Notenpunkt existant sans le droit `sonder.note_korrigieren` | RENDU (…d4of M1.a3-sql) | non | non | oui |
| m1/e7-qcm-1113 @b6f33ab042 | W1D.1 : le serveur refuse (P0001) deux lignes de `state:buero` qui se chevauchent (même maId, même jour) | RENDU (…d4of M1.a3-sql) | non | non | oui |
| m1/e7-qcm-1113 @b6f33ab042 | K1 S1/S1.b : une session est MA aussi selon le type de compte. Le serveur refuse (rechte_setzen → 42501) de donner au rôle mitarbeiter un droit hors catalogue | RENDU (…d4of M1.a3-sql) | non | non | oui |
| m1/e7-qcm-1113 @b6f33ab042 | K3 04-1 « Meine Dokumente » : le MA voit le nom et le fichier de SES pièces déposées par la Verwaltung, dans un bloc de la carte « Meine Nachweise » | RENDU (…d4of M1.a3-sql) | non | non | oui |
| m1/lohn-algo-okt-1111 @d549498862 | Büro-Stunden (Lohnbüro, saisie et correction d'un jour de bureau, plus la pré-question Plausi) : les heures nettes se calculent avec la date de la ligne, donc avec la règle de pause du jour (depuis le | RENDU (…tn5g M1.a2-ma) | non | non | non |
| m1/lohn-algo-okt-1111 @d549498862 | Nachweis (Lohn) : une Schulung d'un seul jour daté un samedi ou un dimanche compte (UP), au lieu d'être sautée | RENDU (…tn5g M1.a2-ma) | non | non | non |
| m1/lohn-algo-okt-1111 @d549498862 | Nachweis (Lohn) : un jour férié avant la date d'entrée ou après la date de sortie du Mitarbeiter n'est plus compté | RENDU (…tn5g M1.a2-ma) | non | non | non |
| m1/lohn-algo-okt-1111 @d549498862 | Module de référence `stundenzettelRegel.js` (règle des Stundenzettel réglable, défaut = comportement prod, et `stundenzettelPruefen` qui liste les saisies contraires) | RENDU (…tn5g M1.a2-ma) | non | non | non |
| m1/rendu-38-austritt-1113 @b076ce644b | Migration 20261113432360 : le Stundenlohn d'un MA retiré (`mitarbeiter_entfernt`) est masqué côté serveur (RPC `verlauf_details_maske` et lecture directe `verlauf_direkt_verdeckt`) pour qui n'a pas `l | RENDU (…tn5g M1.a2-ma) | non | non | oui |
| m2/a2-droits-1113 @fca815c8fa | A2-droits-02 : le miroir `STATE_GANZ_RECHTE["state:verwaltung"]` suit la lesematrix de la migration B2 20261106120500 (`dokumente.medizinisch.select`). Le banc k4 « quelle-fehlt-lesematrix » lit la de | RENDU (…mg4e M2.a2-droits) | non | non | non |
| m2/a2-droits-1113 @fca815c8fa | A2-droits-04 : le menu attend la table des droits. Interrupteur `rechte:menue_erst_nach_tabelle`, AUS par défaut. Si la lecture échoue ou si la table est vide : le menu standard (jamais un menu vide). | RENDU (…mg4e M2.a2-droits) | non | non | non |
| m2/a2-droits-1113 @fca815c8fa | A2-droits-05 : une panne réseau ne ferme plus un domaine pour toute la session (le recul s'arrête au dernier palier). Un refus « kein_recht » tombe quand la table des droits change (`rechteGeaendert`, | RENDU (…mg4e M2.a2-droits) | non | non | non |
| m2/a2-droits-1113 @fca815c8fa | A2-droits-06 : mettre « Kein » (ou « Lesen ») sur tous les modules d'un domaine d'écriture partagé retire le domaine. Interrupteur `rechte:modul_kein_gemeinsam`, AUS. | RENDU (…mg4e M2.a2-droits) | non | non | non |
| m2/a2-droits-min37-1113 @7b1149a1ea | A2-droits-02 (même contenu : merge de fca815c8fa sur 3bba51ba4b, un ancêtre de la prod ; `git diff 3bba51ba4b 7b1149a1ea` = les mêmes 15 fichiers, ligne pour ligne). | RENDU (…mg4e M2.a2-droits) | non | non | non |
| m2/a2-droits-min37-1113 @7b1149a1ea | A2-droits-04 (même contenu). | RENDU (…mg4e M2.a2-droits) | non | non | non |
| m2/a2-droits-min37-1113 @7b1149a1ea | A2-droits-05 (même contenu). | RENDU (…mg4e M2.a2-droits) | non | non | non |
| m2/a2-droits-min37-1113 @7b1149a1ea | A2-droits-06 (même contenu). | RENDU (…mg4e M2.a2-droits) | non | non | non |
| m2/a2-droits-verlauf-1113 @7c8cb15515 | 432360 : le Stundenlohn d'un MA retiré (event mitarbeiter_entfernt) se tait côté serveur pour qui n'a pas lohn.betraege_lesen, sous une clé À LUI | RENDU (…x9sr M2.a2-droits) | non | non | oui |
| m2/a2-durch-a1-1114 @bf1a0b78dc | Stammdaten (A1) : si la lecture des comptes échoue à l'ouverture (admin-accounts 404), aucun toast n'est lancé par-dessus l'écran (il cachait « Baustelle → Büro umstellen » à 390 px). L'échec se lit à | RENDU (…cl0r M2.a2-durch) | non | non | oui |
| m2/a2-partiels-mineures-1113 @12a982274a | 14 : « Kette abbrechen » aussi sur un dossier ouvert SANS oui (`ketteAbbrechbar` rend toujours vrai sur une chaîne ouverte) | RENDU (…kqo1 M2.a2-partiels) | non | non | oui |
| m2/a2-plan-09-nacht-1113 @a51c55cd1f | FAUTE-A2-plan-09 : règle de nuit légale ArbZG (Nachtzeit 23–6 h Berlin, Nachtarbeit > 2 h, journée de nuit > 8 h jugée sur la moyenne 4 semaines ou mois civil, sans défaut de période) — mesure, jugeme | RENDU (…vxwh M2.a2-plan) | non | non | oui |
| m2/a2-plan-09-nacht-1113 @a51c55cd1f | FAUTE-A2-plan-14 : « Kästen neu zuordnen » — quand un duplicata est écrit à une autre place que prévue (cas « anders »), retrouver sa place réelle (`kopieStelle`) et avancer d'un rang les magasins des | RENDU (…vxwh M2.a2-plan) | non | non | oui |
| m2/a2-plan-14-1113 @117606bb42 | A2-plan-14 « Kästen neu zuordnen » : quand « Kasten duplizieren » finit en « anders » (un autre poste a écrit entre-temps), on retrouve la copie par ses sids (`kopieStelle`). Après une question à l'éc | RENDU (…h86e M2.a2-plan) | non | non | non |
| m2/a2-stamm-39-1114 @a485d738d5 | Stammdaten 390 px (A2) : les tableaux FUNKTIONEN, DOPPELFUNKTIONEN et KOMBINATIONEN passent en cartes sur mobile (`ts-karten`, `tbl-karten`, `data-lbl` sur chaque cellule). | RENDU (…ncph M2.s-noms37) | non | non | oui |
| m2/a6-erloes-karten-39-1113 @bfa73a1ede | A6 : ErloesSchirm sous AUS (une seule carte par jour), Schichten et Geldeingang en cartes à 390 px, liste entière (maxHeight none) — sous EIN c'est déjà fait par ErloesMehrfach | RENDU (…byed M2.s-wagons37b) | non | non | oui |
| m2/audit-parcours-1111 @76f59c4e63 | T-14 : l'Audit-Mappe ne promet plus de remettre Umfang et Lücken au Datencenter (texte faux corrigé, sans interrupteur) | RENDU (…gcuf M2) | non | non | oui |
| m2/audit-parcours-1111 @76f59c4e63 | Parcours guidé de l'Audit-Mappe en six pas (Umfang, Baustellen, Nachweise übernehmen, Lücken, Korrekturen zuweisen, Prüfmappe), cadre `rahmen` dans le magasin, indicateurs (`AuditKennzahlen`) au pas 6 | RENDU (…gcuf M2) | non | non | oui |
| m2/audit-parcours-2-1111 @6f766ad568 | T-14 (mêmes changements que la ligne audit-parcours-1111 ; commits a7cdcac720…6f766ad568 ré-signés sur la même base ba579f7185, `git diff origin/m2/audit-parcours-1111 origin/m2/audit-parcours-2-1111` | RENDU (…gcuf M2) | non | non | oui |
| m2/audit-parcours-2-1111 @6f766ad568 | Parcours guidé en six pas `audit:parcours_gefuehrt` (même arbre qu'audit-parcours-1111) | RENDU (…gcuf M2) | non | non | oui |
| m2/design-stamm5-1112 @79fcbc6bb5 | design-stamm-5 : dans StammdatenSchirm, 2 × `fontSize:13` deviennent `var(--fs-md)`, et les 3 champs Kraftstoff en lecture seule passent de `<input type="number">` à `ZahlFeld` (virgule allemande). On | RENDU (…3wby A.u-app1) | non | non | non |
| m2/design-stamm5-refus-1112 @743ee530fd | design-stamm-5 (même contenu que 1e3993190c + 79fcbc6bb5). | RENDU (…sry9 M3.css37b) | non | non | non |
| m2/fautes-app-1112 @0ca3da8a70 | off-l-03 ②③ : réseau mort avec `onLine` vrai, la garde de démarrage ne vide plus la session ; l'interrupteur `start_wache_netz_tot` se lit hors ligne (`schalterAnGemerkt`, `GEMERKTE_SCHALTER`). | RENDU (…pivc A.u-app3) | non | non | non |
| m2/fautes-app-1112 @0ca3da8a70 | off-l-03 part 3 : quand une requête vient de tomber sans réponse (`src/data/netzTot.js` : `netzTotMelden`, `netzTotJetzt`, `ohneNetz`), les lectures ne se rejouent plus 3 fois et servent tout de suite | RENDU (…pivc A.u-app3) | non | non | non |
| m2/fautes-app-1112 @0ca3da8a70 | off-c-01 : fiche et preuve par profil pour `offline_leiste:halt_online` (code déjà en prod). | RENDU (…pivc A.u-app3) | non | non | non |
| m2/fautes-app-nw-1112 @f8b8e63c4b | off-l-03 ②③ (même contenu). | RENDU (…bq1x M2.fautes-app) | non | non | non |
| m2/fautes-app-nw-1112 @f8b8e63c4b | off-l-03 part 3 netzTot (même contenu). | RENDU (…bq1x M2.fautes-app) | non | non | non |
| m2/fautes-app-nw-1112 @f8b8e63c4b | off-c-01 halt_online fiche et banc (même contenu). | RENDU (…bq1x M2.fautes-app) | non | non | non |
| m2/filtre-nav-1112 @f020af9521 | Outil du bus filtre-transitif : suit aussi les SOUS-PROCESSUS (spawn / exec / execFile / fork / execa, constantes, path.join, it.each / for…of, enveloppes, scripts .sh), + son banc 10/10 | BON/accepté (…aeo7 M2) | non | non | ? |
| m2/fix-lohnexport-typ-1111 @3ced1f26d4 | Le fichier « Gesamt » du Lohn-Monat est rangé comme un CSV (et plus sous le type inconnu « GESAMT », que la table `lohn_exporte` refuse sans un mot) ; il a sa propre clé (variante `gesamt`) : il ne re | RENDU (…p391 M2) | non | non | non |
| m2/fix-lohnexport-typ-1111 @3ced1f26d4 | Un export dont le type n'est pas dans la liste du serveur ne disparaît plus en silence : `console.warn`, retour `typAusserListe`, et l'écran affiche un toast rouge (`lohnExportMeldung`) ; un dépôt en  | RENDU (…p391 M2) | non | non | non |
| m2/fix-nach-versand-client-1111 @6578e2aa0a | Quand l'interrupteur serveur `read_from["schicht:nach_versand_streng"] = "an"` est allumé, le client juge comme le serveur : une Schicht ajoutée après l'envoi n'est plus confirmable par le MA, même un | RENDU (…nyr4 M2.reste-partiel) | non | non | non |
| m2/fix-plan-1111 @93d48d7f6d | F-PLAN-01 : la case Plansperre (écran « PLANSPERRE — JE FUNKTION ») se pose sur le type de document ÉCRIT au magasin, pas sur la copie périmée de l'écran (deux postes ouverts n'effacent plus la case d | RENDU (…cfyv M2) | non | non | oui |
| m2/fix-plan-1111 @93d48d7f6d | F-PLAN-02 : la Lage Plansperre compte l'homme sans fonction comme Helfer, comme la porte (`mitStandardFunktion`) | RENDU (…cfyv M2) | non | non | oui |
| m2/fix-plan-1111 @93d48d7f6d | F-PLAN-08 : quand le plan refuse, le retour arrière de la Zuordnung d'une Rechnung rend l'état d'avant tel quel (Zeitraum, auteur, sans 2e cloche) | RENDU (…cfyv M2) | non | non | oui |
| m2/fix-plan-1111 @93d48d7f6d | T-04 : kiFluss envoie à l'IA le jour de Berlin, pas le jour UTC | RENDU (…cfyv M2) | non | non | oui |
| m2/fix-plansperre-client-1111 @52fd805ddb | Côté client, le refus Plansperre `nicht_planbar` des TABLES (RPC `plan_woche_schreiben`, serveur 20261111429900) : phrase allemande `PLAN_TABELLEN_REFUS.nicht_planbar`, `rejeuGrund` le classe `erneut: | RENDU (…cfyv M2) | non | non | oui |
| m2/fix-plansperre-client-2-1111 @b7cd07dc23 | Ce qui précède + F2 : le refus `nicht_planbar` de la voie KV (42501, hint `plan.sperre_serveur`, posé par 20261111429950 ③) rendu avec la même phrase et le même code, `erneut: false` (`istNichtPlanbar | RENDU (…4wgn A.chef-lib) | non | non | oui |
| m2/fix-verw-2-1111 @bfbfabd15b | AV-08 : le nom masqué d'un type médical (« Pflichtuntersuchung ») n'est plus réécrit dans le registre (WeakMap de l'original, entmaskiert à l'écriture) | RENDU (…rv9g M2.fix-verw-2) | non | non | oui |
| m2/fix-verw-2-1111 @bfbfabd15b | AV-16 (côté module) : prédicat darfMitarbeiterEntfernen = la porte de la cascade (domaine verwaltung), pour le bouton « × » des Stammdaten ; la porte reste fermée au Teamleiter | RENDU (…rv9g M2.fix-verw-2) | non | non | oui |
| m2/fix-verw-2-1111 @bfbfabd15b | AV-19 : la pièce retirée garde le motif et l'auteur (geloeschtVon / geloeschtGrund) et la corbeille les montre | RENDU (…rv9g M2.fix-verw-2) | non | non | oui |
| m2/fix-verw-2-1111 @bfbfabd15b | AV-20 : une seconde livraison PSA se signale (schonGeliefert), pas de second upsert kosten_positionen, l'écran ne dit plus « gebucht » | RENDU (…rv9g M2.fix-verw-2) | non | non | oui |
| m2/fix-verw-2-1111 @bfbfabd15b | AV-22 : une pièce Pflicht passée à « geprueft » sonne chez l'Einsatzleitung et le Lohn (sans nom de type, id déterministe) | RENDU (…rv9g M2.fix-verw-2) | non | non | oui |
| m2/fix-verw-2-1111 @bfbfabd15b | AV-23 : la cloche d'échéance J-7 (et moins) passe en « hoch », J-30 reste « wichtig » (posé au point d'envoi du lot) | RENDU (…rv9g M2.fix-verw-2) | non | non | oui |
| m2/fix-verw-2-1111 @bfbfabd15b | AV-18 : le journal propre de la Verwaltung ne lit pas le domaine « stammdaten » (mitarbeiter_entfernt) | RENDU (…rv9g M2.fix-verw-2) | non | non | oui |
| m2/hotfix-ln-zeitraum-1111 @6da4d2d25e | Réglage du LN-Zeitraum par Baustelle (Stammdaten `lnZeitraeume` : Tag, ganze Baustelle, KW, 2 Wochen, Monat, 2 Monate, frei), puis découpe de la LN-Vorbereitung et des Checklisten par période (une Che | RENDU (…0kr9 M1.ba-24) | non | non | oui |
| m2/hotfix-ln-zeitraum-1111 @6da4d2d25e | Interrupteur `ln:auf_kommando` (AUS) : sous EIN, le Wochenplan ne fait plus naître de LN ni de Checkliste, la naissance passe par le bouton de la personne | RENDU (…0kr9 M1.ba-24) | non | non | oui |
| m2/hotfix-ln-zeitraum-1111 @6da4d2d25e | Zuordnung (Tankbeleg, LN, Rechnungsnummer) sur tout le Leistungszeitraum d'une Baustelle, sur plusieurs semaines, mois ou années, par les portes existantes | RENDU (…0kr9 M1.ba-24) | non | non | oui |
| m2/hotfix-ln-zeitraum-1111 @6da4d2d25e | Ménage : archivage logique, sur confirmation, des LN et Checklisten nés automatiquement et jamais utilisés, interrupteur `ln:menage` (AUS) + inventaire en lecture | RENDU (…0kr9 M1.ba-24) | non | non | oui |
| m2/josan-ja7-rp-1112 @88f6c955cc | JA7, volet « bande » : les Vorwarnungen aussi dans la bande (Beifahrer) de l'écran visé, max 3, sans doublon | RENDU (…px00 M2.reste-partiel) | non | non | oui |
| m2/koepfe-schluessel-1112 @5d4a47e3d6 | ketten-500 banc (2a32e48fef) : bancs du filtre 431340 corrigés — fiche MA sous la vraie clé `app:stammdaten` (lue par app_state_ma_akte), témoin ④ « le nom de la MA est lu » (f-60), compte 96 cas, + m | RENDU (…xu9n M2.fautes-serveur) | non | non | oui |
| m2/l-audit-mix-39-1113 @5a4ef097dc | VT2609 #15 : au renommage d'une Baustelle dans le Wochenplan, l'adresse posée seulement sur le Kasten (`block.addr`) suit le nouveau nom (elle n'était pas dans le carnet `baustellenAdr`). | RENDU (…6o09 M2.s-wagons37b) | non | non | oui |
| m2/l-audit-mix-39-1113 @5a4ef097dc | aup-pj-01 : au renommage d'une Baustelle, les coordonnées vérifiées (lat/lon/geprueft) ne sont plus perdues. (a) Le renommage trouve la clé du carnet comme la lecture la trouve (`adressSchluessel`, sa | RENDU (…6o09 M2.s-wagons37b) | non | non | oui |
| m2/l-audit-mix-39-1113 @5a4ef097dc | aup-pj-02 : `adresseZerlegen` ne prend plus une ville pour un pays (exemple « Rue 5a, Werk 2, Ville » : le dernier mot ne devient pays que s'il y a une PLZ avant lui). | RENDU (…6o09 M2.s-wagons37b) | non | non | oui |
| m2/l-audit-mix-39-1113 @5a4ef097dc | T-05 Daueraufträge : « verpasst » ne compte que les échéances vraiment passées (arrondi vers le bas, avec une tolérance d'1 h pour les changements d'heure). Avant, un retard fantôme s'affichait dans H | RENDU (…6o09 M2.s-wagons37b) | non | non | oui |
| m2/l-audit-mix-39-1113 @5a4ef097dc | T-01 kwSegment : l'année ISO de l'adresse « kwNN-AAAA » se lit sur le calendrier de Berlin (`isoJahr` de dates.js) et plus sur l'horloge de l'appareil. À l'ouest de UTC, le 29.12.2025 donnait « kw1-20 | RENDU (…6o09 M2.s-wagons37b) | non | non | oui |
| m2/l-audit-mix-39-1113 @5a4ef097dc | T-06 Lesehilfe `datumAus` : chaque forme « n.n » du texte est jugée, pas seulement la première. Une heure dans « von 7.10 bis 16.00 » n'est plus lue comme le 7 octobre ; « vom 1.10 bis 5.10 » reste un | RENDU (…6o09 M2.s-wagons37b) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°48 : une correction qui ne nomme pas sa ligne (`zeile` vide/null/false) ne corrige plus la ligne 0 — juge unique zeilenIndex, refus `unbekannte_zeile` | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°49 : le même nom écrit autrement (espaces, casse) n'est plus un autre responsable de collecte — gleicherName aux deux endroits de `versenden` | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | Interrupteur commun `dokumente:schon_unterwegs_streng` (AUS par défaut) sur n°39 (korrigieren → version suivante pour une pièce partie) et n°41 (kontrolleErfassen refuse `schon_unterwegs`) | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°50 : le retour (« Zurückgemeldet von ») garde l'auteur et l'heure du premier retour de la version, même si une ligne est signée après | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°51 : le placeholder est remesuré quand la vraie police arrive (schriftenAbwarten : loadingdone / fonts.ready, une fois, seulement si `status === "loading"`) | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°54 : la garde morte sur `dataset` tombe, les 3 réglages de police se lisent par getAttribute (clé de cache identique) ; la partie « commentaire » de n°54 est annulée par 9a17bb3528 | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°52 : après une fermeture voulue d'un canal temps réel, le refus du canal suivant de même nom se dit (le carnet `gesagt` rouvre) | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°53 : un nom qui est le début d'un autre (« Ost » / « Ost 2 ») n'arrête plus la frappe — istVollstaendigeWahl attend si une proposition continue le texte | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°55 : une heure (« 06:00 ») n'est pas un nom dans herkunft (`von` de Durchführung) — fin de « Erfasst von 06:00 » | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°57 : un rôle de fichier inconnu n'est plus rangé comme « original » (casse pliée, inconnu → null ; absent reste original) | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°59 : deux instants (Z / +01:00) ne se comparent plus comme du texte — une acceptation ne cache plus une demande de correction postérieure | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | n°58 : une immatriculation cherchée dans un nom ne rend plus les papiers d'un autre véhicule (frontières, espace optionnel, corps unique mitGrenzen) | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | PR-verw-l-04 : banc de mesure — une naissance du planFolger lit le catalogue au plus une fois | RENDU (…v3nc M5) | non | non | oui |
| m2/l-revue-b-39-1113 @9a17bb3528 | ext21 papierkorb ⑧ : le banc juge au compteur d'appels (pg_stat_get_xact_function_calls) au lieu du temps ; `/* global process */` retiré | RENDU (…v3nc M5) | non | non | oui |
| m2/lohn-entscheide-1111 @f430fb0cae | (A) NZ plafonnée à 6 h par Schicht à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_nz6h` | RENDU (…ov4g A.chef-lib) | non | non | oui |
| m2/lohn-entscheide-1111 @f430fb0cae | (B) Le solde AZK constitué reste au compte (« vortragen ») à partir du 01.09.2026, interrupteur `lohn:entscheide_1111_azk_konto` | RENDU (…ov4g A.chef-lib) | non | non | oui |
| m2/lohn-entscheide-1111 @f430fb0cae | (C) Changement d'heure : on paie l'heure d'horloge (bis − von − Pause) et non le temps vécu, pour les Schichten à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_uhrzeit` | RENDU (…ov4g A.chef-lib) | non | non | oui |
| m2/lohn-entscheide-1111 @f430fb0cae | (D) VMA Außendienst (code 999) à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_vma999_okt` | RENDU (…ov4g A.chef-lib) | non | non | oui |
| m2/lohn-entscheide-1111 @f430fb0cae | (E) Werkstudent sans Zulagen à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_werkstudent_okt` | RENDU (…ov4g A.chef-lib) | non | non | oui |
| m2/lohn-entscheide-1111 @f430fb0cae | (F) La Lohngruppe du contrat paie toutes les heures (et non la fonction de la Schicht) à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_lohngruppe_vertrag` | RENDU (…ov4g A.chef-lib) | non | non | oui |
| m2/lohn-entscheide-1111 @f430fb0cae | (G) Büro : une ligne « 07:00–07:00 » (Beginn = Ende) est refusée à la porte, même avec un nombre d'heures tapé, interrupteur `lohn:entscheide_1111_beginn_ende` | RENDU (…ov4g A.chef-lib) | non | non | oui |
| m2/lohn-entscheide-1111 @f430fb0cae | Refus Büro « Keine Stunden » : quand Beginn = Ende, le message dit la cause (« Beginn = Ende (07:00–07:00) zählt 0 h — Uhrzeit prüfen »), sans interrupteur (commit 38ee7bc655 ; la partie Fronleichnam  | RENDU (…ov4g A.chef-lib) | non | non | oui |
| m2/off-l-04-35-1112 @dd2a7b93e8 | Au build seulement, la garde des 12 s (`public/boot-wache.js`) est mise en ligne dans `dist/index.html`, pour qu'elle existe hors ligne juste après la 1re visite (le service worker ne porte pas de .js | RENDU (…jhj3 M2.t-urgent) | non | non | non |
| m2/preuve-34-ensemble-1112 @0c3793fefb | off-l-03 part 3 : Wi-Fi sans Internet (`onLine` vrai) — `src/data/netzTot.js` retient « la dernière requête est tombée sans réponse » (30 s), `ohneNetz()` ; sous l'interrupteur, `ohneReprisesHorsLigne | RENDU (…mo04 M2.reste-partiel) | non | non | oui |
| m2/s-koord-d3-39-1113 @d1daac97e4 | D3 / T1 : garde de la koordination côté serveur (aufgaben_garde) — défait en UNE migration le revert cbe1cb245d du 39 | RENDU (…4zug M2.s-droits37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | É1 (M1.ba-11 défaut 1) : la porte du planning `torBestaetigt` refuse « bestätigt » quand `aktuelleVersion ≠ v`, comme `statusFuer` de la paie | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L14/L15 : Zuschläge du Nachweis au contrat du jour ; une Schicht non payée n'efface plus le Feiertag payé | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L19 : la Pause imprimée du Nachweis = durée vécue − net (nuit du changement d'heure juste) | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L11 + AF-15 : le disponible d'une retenue lit le Vorschuss ancien format comme la paie (plus de double retenue) ; une lecture tombée des Vorschüsse se dit | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | ba04-8 : porte `abwesenheitTor.ausDurchfuehrungErledigen` + `krankAusDurchfuehrungZuruecknehmen` — la Krankmeldung « krank-df » ouverte par la Durchführung est stornée quand la Durchführung est repris | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L17 + L18 : moyenne 13 semaines de l'Urlaubsentgelt sur le seul payé ; Soll hebdomadaire lu au contrat de la semaine | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L23/L24 : « AZK Vormonat (h) » refuse un mois clos comme les 3 autres portes AZK ; l'échec d'écriture se dit | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L04 : une Kondition Büro porte son mois d'effet (`abMonat`, précédente dans `frueher`) ; le mois Büro lit la condition de CE mois | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L05/L07/L08 : date Büro = vrai jour du calendrier ; fragen/antworten refusés sur une Klärung verworfen ; pas de cas neuf dans un mois clos | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L09/L10/L13 : Excel Büro, plus de 9 h = 45 min de pause ; « Speicher freigeben » efface aussi les PDF 2..n du LN libéré ; tableau Stundenlohn | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L12 : la statistique Firmenkosten ne compte plus de plancher 8 h pour un jour Büro 999 ou un Ausfall bezahlt (comme la paie) | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L21 : AZK-Aufbau je MA et 5 autres réglages (azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst) relisent `app:stammdaten` avant de dire « gespeichert » | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L16 : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient (porte `tankbelegDateiWiederherstellen`, second clic sans écriture) | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L29/L30 : rouvrir le mois Büro demande confirmation ; « abgelehnt » pastille grise | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | L25 : le relevé Ist suit la PERSONNE, pas la case | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | BA06-B5 : un Urlaub sans compte ne dit plus « Kein Urlaubskonto » puis « vom Konto abgezogen » (aperçu, question et toast disent qu'un compte sans Anspruch est créé) | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | AB-ZB1/AB-ZB2 : « corriger une heure d'un MA » sans sid ne casse plus la décision du Lohn ; double tape « abrechnen » | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-lohn04-paie-1113 @60fd119355 | « Actif puis refusé » + Geste 2 : le refus de la porte se dit avant le clic (boutons grisés avec la phrase) — Zeiterfassung mois clos (`spaetGesperrt`), « Lohn freigeben » / « Freigabe zurücknehmen »  | RENDU (…ywl8 M3.qmpost37) | non | non | oui |
| m2/s-wagons37b-gemeldet390-38-1113 @faf9dfb1ab | Train 38, wagon 36 : « Gemeldet als » à 390 px. Sous 420 px, l'équipe du Kasten passe en grille de deux colonnes (dispo.js ⑥). `.nwahl-refus` est borné (`min-width:0; max-width:min(22rem,80vw,calc(100 | RENDU (…uqvm M2.s-wagons37b) | non | non | non |
| m2/t14-union-archiv-1112 @efc1a78605 | Côté client (`planung.js`) : une semaine archivée ne revient plus par `plan:index` (listWeeks, writeIndex depuis un écran resté ouvert) ni par la copie KV (readWeek, wochenLesen) ; le refus `woche_arc | BON/accepté (…rcz8 M2) | non | non | non |
| m2/train33-candidat-1111 @5bef8e723a | n°48 Dokumente : une correction qui ne nomme pas sa ligne ne corrige plus la première ligne de la feuille (juge unique `zeilenIndex`, refus `unbekannte_zeile`) — commit fef3c4043a | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | n°49 Dokumente › Versenden : le même nom écrit autrement (casse, espaces doublés) retrouve son candidat et n'est plus un « autre » responsable de collecte (pas de PDF ni de ligne « gesendet » pour rie | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | n°50 Dokumente › Rückmeldung : une signature ajoutée après le retour ne change plus l'auteur ni l'heure du retour (« Zurückgemeldet von » reste celui du premier retour de cette version) — commit 05b33 | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | Interrupteur commun `dokumente:schon_unterwegs_streng` (AUS par défaut) : éteint, `korrigieren` reprend le critère « distribué » (pièce seulement marquée envoyée = corrigée en place) et `kontrolleErfa | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | n°51 Champs : le placeholder est remesuré une fois quand la vraie police du poste finit de charger (`schriftenAbwarten`, plus de texte coupé ni de forme courte à tort jusqu'au F5) — commit e6cce2e057 | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | n°52 Temps réel : après une fermeture voulue du canal, le refus du canal suivant de même nom s'écrit de nouveau en console (le carnet `gesagt` rouvre) — commit dd037a0bca | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | n°53 Saisie avec propositions : un nom qui est le début d'un autre (« Ost » / « Ost 2 ») n'est plus jugé ni écrit pendant la frappe — commit 44bd1e7a45 | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | n°54 (partie 2) ablage.js : le commentaire avant l'appel `torWache` ne cite plus l'appel littéral (le balayage des droits retrouvait le commentaire) — commit f1c278c20d | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | Notifications (zéro rouge 477 ⑦) : `faecherBasis` ne replie le profil « au milieu » de l'id que juste après le préfixe ; `aufgabe:<id>:<rôle>:status` n'est plus fusionné entre rôles — commit 7a56cb9a5 | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/train33-candidat-1111 @5bef8e723a | Statistik (PR-dispo-l-04) : `useFirmenErgebnisse` garde ses 4 derniers résultats hors du montage — rouvrir le Cockpit ne refait plus le Gewinn des 12 semaines — commit 93df3adfe7, SORTI du candidat pa | RENDU (…svv1 M2.fix-app-a) | non | non | oui |
| m2/verw-c-38-1113 @5963b21cbd | T40 voie (B) étapes 3-4 : graphe de la règle pur (schalterKarte.js, geoNaehe.js, planbarkeitMelder.js, akteurKarte.js, 21 imports coupés) — posé 584d72310f puis REVERT DÉCLARÉ 429842c723 sur la branch | RENDU (…dvui M2.s-wagons37b) | non | non | oui |
| m2/zero-abschluss-journal-1111 @2f371a28de | journaux de clôture append-only : policies RESTRICTIVE « for update » sur monatsabschluss_verlauf et buero_abschluss_verlauf, derrière read_from[lohn.abschluss_journal_nur_anfuegen]=ein (AUS = prod) | RENDU (…qzf6 M2.chef-serveur-2) | non | non | oui |
| m2/zero-authgate-1111 @0b8a48f337 | AuthGate ne lit plus `profiles` quand le client n'a plus de session (évite le refus 42501 anonyme en prod) ; le refus local suit la voie du 401. | RENDU (…p7td M1.ba-08) | non | non | non |
| m2/zero-ein-fix-stunden-1111 @a000822ffa | 428600 : sous read_from[stunden_ohne_plan_write]=ein, le Disponent (material / kraftstoff / fuhrpark) qui porte une fiche est jugé comme un Mitarbeiter sur les six clés d'heures (app_state_stunden_fic | RENDU (…aix5 M2.chef-serveur-2) | non | non | oui |
| m2/zero-g38-pdf-1111 @aa0d06acb9 | G38 : une fiche, un compte — trigger trg_08 sur profiles + garde de la paie au compte lié, derrière read_from[konto.eine_fiche_ein_konto] (AUS) | RENDU (…y04h M2.chef-serveur-2) | non | non | oui |
| m2/zero-g42-spiegel-alarm-1111 @0e8d0888bb | G42 : alarme agrégée des erreurs kv_spiegel_fehler (une cloche dispo:chefin, pg_cron horaire ; nombre, heures, domaines, sqlstates, jamais la valeur), derrière read_from[kv.spiegel_fehler_alarm] | RENDU (…qzf6 M2.chef-serveur-2) | non | non | oui |
| m2/zero-lohn-l-01-1112 @cac6f0c1a8 | Le chemin Lohn (`lohnEinsaetzeAus`) ne redéplie plus tout le plan à chaque appel (8 fois par ouverture) : cache par `data`, même paie. | RENDU (…atjp M2.chef-profils-2) | non | non | non |
| m2/zero-lohn-lib-1111 @38ee7bc655 | Lohnbüro (Büro-Erfassung) : quand on saisit « 07:00–07:00 » (début = fin), le refus explique maintenant la cause (« Beginn = Ende (…) zählt 0 h — Uhrzeit prüfen ») au lieu de « Keine Stunden — von/bis | RENDU (…racy M2) | non | non | non |
| m2/zero-n2-push-1111 @60693b6cce | Push serveur : le lien profond `/?notif=<id>` encode l'id (`encodeURIComponent`). Un id fabriqué à partir d'un nom de Baustelle qui contient « + & # » se relit alors tel quel à l'ouverture, et le bon  | RENDU (…7hq7 M2.chef-serveur-2) | non | non | non |
| m2/zero-p077-2-team-retour-1111 @578709f1b7 | au téléphone, le geste Retour (Android / bouton du navigateur) ferme le fil ouvert et reste dans Team (pushState marqué kommFaden + écoute popstate) | RENDU (…is1w M2.ouv-p076-100) | non | non | oui |
| m2/zero-plan-woche-archiv-1112 @a3d89a4320 | Client : sous EIN, une semaine archivée ne revient ni par plan:index (listWeeks, writeIndex) ni par la copie KV `plan:week:<tag>` (readWeek, wochenLesen) ; texte « Diese Woche ist archiviert… » pour l | RENDU (…x07d M2.reste-partiel) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | PR-dispo-l-04 (fb45682837, qui remplace 93df3adfe7 retiré du train 33 par 515fb69762) : Cockpit et Kosten & Erlöse, rouvrir l'écran sans rien changer ne refait plus ni buildGeld ni le Gewinn des 12 se | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | n°48 (fef3c4043a) : une correction de Leistungsnachweis qui ne nomme pas sa ligne n'écrit plus la première ligne. Elle est refusée avec `unbekannte_zeile`, et une seule règle `zeilenIndex` est partagé | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | n°49 (28cc5c5245) : au versenden d'un document, le même nom écrit autrement (casse, espaces) est le même responsable de collecte. Le candidat est retrouvé avec son motif, et on ne tire plus de PDF pou | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | n°50 (05b33b77f8) : un retour de document refait après une signature tardive garde l'auteur et l'heure du premier retour. La fiche ne nomme plus le signataire de la ligne comme celui qui a rendu le do | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | Interrupteur commun `dokumente:schon_unterwegs_streng` (61e23f0860) : la règle élargie « la pièce est-elle partie ? » de n°39 et n°41 passe sous un interrupteur AUS par défaut. Éteint, `korrigieren` r | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | n°51 (e6cce2e057) : le placeholder d'un champ est remesuré quand la vraie police arrive (`schriftenAbwarten`). Le texte long n'est plus coupé, et la forme courte ne reste plus à tort. | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | n°52 (dd037a0bca) : après une fermeture voulue d'un canal temps réel, le refus du canal suivant de même nom est de nouveau écrit à la console : le carnet `gesagt` rouvre. | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | n°53 (44bd1e7a45) : un nom qui est le début d'un autre (« Ost » et « Ost 2 ») ne déclenche plus le jugement et l'écriture pendant la frappe. On attend la sortie du champ ou Entrée. Le vrai choix dans  | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-dispo-l-04-1111 @fb45682837 | n°54, part 2 (f1c278c20d) : le commentaire avant la garde déclarée de dokumentAblage ne cite plus `torWache("…")`, pour que le balayage des droits retrouve l'appel réel. | RENDU (…3mhr M2.ouv-profils) | non | non | oui |
| m2/zero-pr-ma-f-03-1111 @73f6f6dc42 | PR-ma-f-03 : le Retour (geste Android, bouton du navigateur) ferme la feuille MA ouverte (Heute-Panel, Einreichen, Suche, Blatt maB3/maDesign2, scanner Material, panneau des Meldungen) au lieu de quit | RENDU (…nlk1 M2.fix-profils-off-ma) | non | non | oui |
| m2/zero-pr-ma-f-05-1111 @2adfff04dc | Team MA : le mot « stellen » du bouton Antrag se retire jusqu'à 389 px (la date de la tête était coupée entre 360 et 389 px) | RENDU (…nlk1 M2.fix-profils-off-ma) | non | non | oui |
| m2/zero-pr-off-f-01-1111 @00a585bd33 | Hors ligne (Service Worker) : les vraies pages HTML de public/ (Datenschutz, Impressum, App installieren/Download) ne sont plus copiées sous « /index.html ». Avant, une fois copiées là, elles remplaça | RENDU (…tko8 M2.fix-profils-off-ma) | non | non | non |
| m2/zero-pr-off-f-04-1111 @b22b51b7d7 | Hors ligne (Service Worker) : à l'installation d'une nouvelle version, la nouvelle coquille (« / », « /index.html ») n'entre au cache qu'une fois que tous les /assets/ qu'elle nomme y sont. Sinon l'an | RENDU (…tko8 M2.fix-profils-off-ma) | non | non | non |
| m4/hotfix-zentrale-390-1114 @8d266b1e65 | Bande Zentrale au téléphone (≤ 390 px) : la section .zentrale porte ueberlauf, voile collant vers le bleu de la bande (::before/::after) au lieu du masque, bagues de la scène remises à zéro ; « Notati | RENDU (…kuqg M4.hotfix-ln-css) | non | non | non |
| m4/r-paie-a7-39-1114 @ae9ae0e96b | A7 : le <dl> du bloc Entwurf d'AuftragKarte (« Entwurf — so nicht möglich ») reçoit ses règles .jab dl/dt/dd (grille libellé · valeur, dd sans retrait de 40 px) | RENDU (…lw1g M4.r-paie-39) | non | non | oui |
| m4/r-paie-d14-39-1113 @649e5ef7a2 | L01 : lnwStunden passe le sd entier à zuschlaegeFuer (Stichtage pauseZuschlagAb / lnAbgleichAb), sous clé AUS lohn:lnw_zuschlaege_wie_paie | RENDU (…ky5x M4.r-paie-39) | non | non | oui |
| m4/r-paie-d14-39-1113 @649e5ef7a2 | L02 : netMinutes 00:00–24:00 = 0, sous clé AUS lohn:netminutes_24h_null | RENDU (…ky5x M4.r-paie-39) | non | non | oui |
| m4/r-paie-d14-39-1113 @649e5ef7a2 | L03 : bruttoMinuten / pauseMinuten acceptent « 24:00 » = 1440, sous clé AUS lohn:lnw_bis_2400 | RENDU (…ky5x M4.r-paie-39) | non | non | oui |
| m4/r-paie-d14-39-1113 @649e5ef7a2 | L20 : vertragWechsel rétroactif écrit vertragAm(ma, bis), sous clé AUS lohn:vertragwechsel_rueckwirkend ; lecteur vertragSchalterLeserSetzen (aucun import de backendFlag, cycle cassé) | RENDU (…ky5x M4.r-paie-39) | non | non | oui |
| m4/r-paie-d14-39-1113 @649e5ef7a2 | ⑦ : minutenSeitBasisRoh et gelebteMinuten à l'heure murale de Berlin, quel que soit le fuseau, sous clé AUS lohn:minuten_seit_basis_berlin (décision C uhrzeitStattGelebt passe devant) | RENDU (…ky5x M4.r-paie-39) | non | non | oui |
| m4/r-paie-d14-39-1113 @649e5ef7a2 | ⑩ : la Rentabilität arrondit chaque ligne Lohn comme la paie (geldLinie), dit « inkl. VMA » quand le Lohn inclut le VMA versé, et le CSV porte « davon VMA » en dernière colonne ; sous clé AUS lohn:ren | RENDU (…ky5x M4.r-paie-39) | non | non | oui |
| m4/r-paie-d14-39-1113 @649e5ef7a2 | Bancs de garde lot 2 ⑧ ⑨ (comportement de lnOptimierung et de lohn.js : aucune faute de code) + garde de cycle d14-zyklus-backendflag + l01b normSd (un 0 voulu reste 0) | RENDU (…ky5x M4.r-paie-39) | non | non | oui |
| m4/r-paie-d14-39-1113 @649e5ef7a2 | Rapport et patchs NON posés : L25 zeitbefund, P10 gf-rundung | RENDU (…ky5x M4.r-paie-39) | non | non | oui |
| m4/r-paie-ld7-39-1113 @11e86fb780 | L-D7 v2 : migration 20261113433000, droit lohn.freigabe_brutto_lesen donné à tous les porteurs de lohn.select à la pose (forme AUS, arrêt si une ligne est en place) ; kvEigen.js l.26 lit state:lohnfre | RENDU (…kz09 M4.r-paie-39) | non | non | oui |

## Les 104 branches citées par les ordres, hors de mon découpage
- dans les LOT-01..19 de M4 : 1 (coord/bus-1111)
- m3/ ou coord/, donc à M3 : 13
- nom qui n'est pas une branche (fichier .patch, nom tronqué) : 6 (a/R24-01-baustelleCascade-attend-a-l-f12.patch, a/rev-koordination, a/u-app1-material46-1111, m1/a2-gestes-drehbuch-38-1113, m1/ba-05-suite, m2/fix-plansperre-client-2)
- m1/ m2/ a/ absentes du balai de M4 : 84. Test d'ancêtre : 39 10, PROD 16, HORS 58.
  Celles marquées HORS ne sont ni ancêtres de la prod, ni ancêtres du 39. Elles peuvent y être par contenu (squash) : c'est à vérifier. Liste :
  - a/chef-uniques-t38-klassen-1112 @2b557e28f1
  - a/chef-uniques-t38r16-36-1112 @28b7c74965
  - a/l-revue-a-1111 @b1fdf6de5f
  - a/mig-1111 @5893dce5b7
  - a/zero-rouge-1112 @33f0f6ea57
  - m1/a2-ma-fix-1113 @fc57e972c6
  - m1/a3-lib-38-1113 @e1d37722ca
  - m1/audit-ba14-1112 @f7407d6fba
  - m1/ba-01-edge-version-1112 @4344852522
  - m1/ba-01-ma-1111 @4847158c6a
  - m1/ba-01-ma-browser-1112 @6274b96da3
  - m1/ba-01-ma-propre-1112 @d6037fbe43
  - m1/ba-02-t06-train35-1112 @97525b8d2e
  - m1/ba-04-arbeitsunfall-36-1112 @e2b4227f67
  - m1/ba-08-admin-1111 @8ade29d59e
  - m1/ba-09-komm-1111 @0790a53245
  - m1/ba-11-fz-1112 @7b286c7904
  - m1/ba-12-nach32-train35-1112 @f5fe6a1d01
  - m1/ba-13-t06-37-1113 @94e6a0b13a
  - m1/ba-14-p099-garde-1112 @1aa972480c
  - m1/ba-14-p099b-garde-1112 @395868530f
  - m1/ba-15-g20-1112 @9329e34740
  - m1/ba-15-t48-train35-1112 @b32f4dc35f
  - m1/ba-20-t48-v2-1113 @5eb5aae7b2
  - m1/t10-1112 @7de99897b9
  - m2/a2-droits-a8-1114 @332ede1036
  - m2/a2-droits-d6app-1114 @ede743d3c6
  - m2/audit-flotte-1111 @d5cf330308
  - m2/audit-komm-1111 @f7685f92f8
  - m2/audit-lohn-1111 @690f24e74d
  - m2/audit-material-1111 @e3a196db6e
  - m2/audit-plan-1111 @989609fa9b
  - m2/audit-transverse-1111 @5dfc9a1499
  - m2/audit-unterkunft-projekte-1111 @5ae670b4f1
  - m2/audit-verwaltung-1111 @e2ca7ac630
  - m2/chef-preuves-1111 @e0ac9fd333
  - m2/chef-profils-2-1111 @595b8e2a80
  - m2/css-wm-tage-leiste-1112 @61db1181ed
  - m2/fix-ein-tage-date-1111 @44d6c23ebc
  - m2/fix-harnais-p011-p081-1111 @9570ac819f
  - m2/fix-link-kopieren-garde-1111 @7636e6a0a4
  - m2/fix-p021-build-env-1111 @1b8a02e6f6
  - m2/fix-p085-push-premisse-1111 @5420a76a6e
  - m2/fuehrerschein-maske-1112 @132839665b
  - m2/koepfe-direkt-1112 @01aaed3445
  - m2/outil-nz0r-1112 @acfb64d932
  - m2/p-dispo-f-1111 @3349747494
  - m2/p-off-l-1111 @48a7c3a503
  - m2/p-off-l-1112 @135cc50cde
  - m2/q6-je-konto-1112 @6602f2f88d
  - m2/reste-partiel-1112 @9f8c840a07
  - m2/s-wagons37b-1113 @ca94bc5303
  - m2/schalter-fiches-1112 @4731af432d
  - m2/verw-c-konflikt-1112 @4f4ac58698
  - m2/wagon-p050-konto-1111 @c793b72154
  - m2/zero-g10-verlauf-maske-1111 @02e5d83bde
  - m2/zero-p081-1-banc-1111 @f1995cec90
  - m2/zero-preuve-gf-c-12-profils-1111 @c75b18c86d
