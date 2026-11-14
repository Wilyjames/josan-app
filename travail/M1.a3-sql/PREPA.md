# PREPA — M1.a3-sql, couloir « SQL du domaine » (compte M5)
14.11, 11:24Z. Lecture seule ; aucun code avant le gel définitif du 39.
Références :
- prod = coord/train-ecrans-5 @86cba9abef ;
- gel 39 candidat = m4/train39-gel-1114 @e0744362ca.

Je rédige le SQL sans numéro. M5 le transmet à M4, qui numérote et pose. Je ne pose rien.
Un seul porteur : supabase/migrations, src/lib/rechteKatalog.js, scripts/w4/rechte-saat.mjs.

| item | train | source (tête) | état en prod (preuve) | SQL à rédiger (sans numéro) | client | interrupteur | taille | dépend de |
|---|---|---|---|---|---|---|---|---|
| GF-11 droit Reparatur-Freigabe | 41 | fix/k3-reparatur-freigabe @adbc7bd386, 20261031120100 (50 l., jamais posée, « abandon : droit sans lecteur ») | ABSENT : 0 occurrence de `sonder.reparatur_freigeben` dans la prod (rechteKatalog.js, migrations) | insert rechte_katalog ('sonder.reparatur_freigeben', 'sonder', 'Fuhrpark', …, standard {master, chefin}, unentziehbar {master}) on conflict do nothing, puis role_permissions (administrator, geschaeftsfuehrung) seulement au premier passage. Même forme que 120100 ; repris tel quel, sauf l'en-tête | rechteKatalog.js : 1 ligne remplacée en fin de liste (pas d'insertion) ; rechte-saat.mjs : 2 lignes | le droit seul ne change rien à l'écran : le lecteur vient avec la part module de GF-11 (C6a, M1.a2-ma) | P (≈ 25 l. SQL) | — ; à poser AVEC la part module |
| FZ-03 GF au standard de sonder.fuehrerschein_pflegen | 41 | a/l-f47-f94-1111 @a2559725b7 (= a/l-refus-10-1111 @54fd6106fd), ex-20261111404700 (27 l.) | ABSENT : la prod a standard ["master","fuhrpark"] (rechteKatalog.js:105), avec le commentaire « 27.10.2026 : … GF ajoutée à tort » | update rechte_katalog set standard = standard || array['chefin'] where recht = 'sonder.fuehrerschein_pflegen' and not ('chefin' = any(standard)) : ajout seul, rejouable | rechteKatalog.js:105 : 1 ligne remplacée, standard ["master","fuhrpark","chefin"] | aucun : « Standard wiederherstellen » seul change, aucun droit n'est retiré | P (≈ 10 l.) | 20261028010000 (posée). **À TRANCHER par M4** : le commentaire du 27.10 (« GF ajoutée à tort ») contredit la décision F94 du 11.11. Je suis la plus récente (F94) tant que M4 ne dit pas l'inverse |
| ST-12 fonction lohnkosten_je_baustelle | 41 | l3-statistiker @865474d08e, 20261008130000 (304 l., jamais posée) | ABSENT : aucune fonction lohnkosten_je_baustelle dans la prod. La prod donne au Statistiker la clé `state:lohnkosten` (sommes calculées par le client) par `personalkosten.select` (20261009150000) | fonction security definer `lohnkosten_je_baustelle(p_monat)` → (baustelle, monat, summe) ; garde `authorize('personalkosten.select')` ; revoke public, anon ; grant authenticated ; garde T12 en tête (clé AUS). La source 304 l. date du 08.10 : je la RÉÉCRIS sur les tables et clés de paie d'aujourd'hui (pas de recopie) | statistik/lohnkosten.js (jeBaustelle) : part client de C2b (M2.s-wagons37b) | clé AUS à nommer (proposition : `statistik:lohnkosten_server`) | G (≈ 150-250 l. + banc PGlite) | lecture des corps de paie de la prod (derniere-definition-fonctions-prod.txt) ; décision C7 (pas de seuil MIN_KOEPFE) |
| UK-09 cloches des veilleurs liées au droit | 41 | fix/k3-waechter-server @a1bd382c70, 20261031121000 (85 l.) ; A.mig la classe « DÉJÀ, corps redéfinis » | GARDE ABSENTE pour l'ÉCRITURE : ni `waechter_glocke_recht`, ni `notifications_waechter_schutz`, ni `trg_10_waechter` dans la prod. Glocke_senden (20261107170000) écrit encore uk-*/ks-beleg-mahnung pour tout compte Dispo. Le RETRAIT, lui, est déjà borné à l'expéditeur (20261107170100) | trigger BEFORE insert/update sur notifications : quelle_id uk-pruefung/uk-bedarf/uk-leerstand/uk-freigabe → schreiben.unterkunft, ks-beleg-mahnung → kraftstoff.bearbeiten ; sans le droit, la ligne reste inchangée ; service_role et cron passent ; le reste des glocken n'est pas touché. Reprise de 121000 sur les corps d'aujourd'hui, garde T12 en tête | aucun | clé AUS à nommer (proposition : `waechter:glocke_nur_mit_recht`) | M (≈ 80 l. + banc) | preuve d'absence ci-contre, à confirmer par A.mig (relecture). Vérifier l'ordre face à trg_05/trg_10/trg_01 de notifications |
| GF-05 GF sur lohn.urlaubkuerzung_entscheiden | 42 | jamais écrit ; B5 étape 1 = m3/b5-entscheidung-39-1113 @704907f1ed (433060) | ABSENT : 433060 n'est ni en prod ni dans le gel 39 candidat | insert role_permissions ('geschaeftsfuehrung', 'lohn.urlaubkuerzung_entscheiden') + update standard du catalogue (ajout seul, on conflict do nothing) | rechteKatalog.js : 1 ligne remplacée (standard) | celui de B5 (lohn:urlaub_kuerzung_entscheidung, AUS) | P (≈ 10 l.) | 433060 posée d'abord (plan paie) |
| KS-02 / KS-04 (si besoin) | 42 / 41 | — | à voir avec C5 (M2.chef-serveur-2) | seulement si C5 le demande | — | — | — | 432930 (KS-02) ; KS-01 (KS-04) |

## Lignes partagées que je reçois (fin de couloir, une ligne à la fois)
- src/lib/befehle.metier.js : d'abord R5-26 (M3), puis PN-07 (C3b, M1.liaison-m3).
- src/lib/dates.js : GF-06 (C1a / C2a).
- src/lib/smart/bilanzWoche.js : GF-06.
- src/i18n*.js : KS-04, MT-06.
- verlauf/aktionen.js : PAS chez moi. PN-07, PN-08, GF-21, KS-09 et MT-06 vont dans travail/M4/AKTIONEN-DEMANDES.md.
- echtzeitKarte.js : jamais dans un lot.

## Ordre de travail dès le gel définitif du 39
1. FZ-03, GF-11 (petits, catalogue).
2. UK-09.
3. ST-12 (gros).
4. GF-05 au 42, après 433060.

Chaque SQL vient avec un banc PGlite :
- AUS = rien ne change ;
- AN = le comportement attendu ;
- anon 42501 ;
- un mutant tué.

PROCHAINE ÉTAPE : attendre le commit du gel définitif du 39 (transmis par M5) ; M4 tranche FZ-03 (décision du 27.10 contre F94).
