# Audit paie, volet « droits » : qui voit et qui écrit le salaire de qui

Code audité : prod a1f95e4a4, dans le worktree /home/user/audit-t22. Base PGlite jouée avec les 580 migrations et la saat, donc avec la dernière définition de chaque objet. Les sessions sont simulées comme dans les bancs W4 : `request.jwt.claims` puis `set role authenticated`, via `_ma-schreiben.js` et `_r32.js`.
Les quatre bancs sont dans `/home/user/audit-t22/src/modules/lohn/__tests__/audit/audit-lohn-droits-*.test.js`. **9 cas rouges, 1 témoin vert.**

| id | gravité | fichier:ligne | scénario concret (qui, quoi, résultat faux) | banc |
|---|---|---|---|---|
| D1 | **Bloquant** | `src/modules/abschluss/logic.js:324` et `:355` × `supabase/migrations/20261027040400_app_state_lohn_betraege.sql:363-372` | Un mois Baustelle est clos, rouvert puis reclos. Ensuite, **tout compte** (Mitarbeiter, Einsatzleiter, Kraftstoff, Teamleiter…) lit dans `state:monatsabschluss` le **brut de chaque collègue**. Il est sous `schnappschuss.bereitsAusgezahlt.jeMitarbeiter[].brutto`. Il lit aussi `jeMitarbeiter[].azkEinbehalten` et `.ausgleich` (des € par personne), et cela dès la 1re clôture. Ces champs ont été ajoutés le 04.11 (LN-ABGLEICH), mais la liste « ohne » de la projection ne les retire pas. | `audit-lohn-droits-monatsabschluss-brutto-pglite.test.js` ① ×4 **rouges** |
| D2 | **Bloquant** | `20261029190000_r35_kvs_monatsabschluss.sql` (la colonne `daten` porte l'entrée entière) × policy `monatsabschluesse_select` = `abschluss.select` | Le miroir est actif en prod (audit 8 : 121 domaines à `an`). Dès la **1re** clôture, l'Einsatzleiter, le Teamleiter, LN, QM et le Statistiker lisent `monatsabschluesse.daten`, donc `jeMitarbeiter[].brutto/auszahlung` de chacun. C'est contraire à QCM C3 (décision de l'Inhaber du 30.10) et à `lohn.betraege_lesen`. | même banc, ② **rouge** (miroir allumé comme en prod) |
| D3 | **Bloquant** | `20261027035900_w4_rls_schreiben_eigene_eintraege.sql:1033` (règle MA `state:fuelreq.bewegungen`) | Le **Mitarbeiter** ajoute une `bewegung` {maId: lui, grund "korrektur", betrag +60} sans aucun Beleg, et le serveur l'accepte. Sa dette Kraftstoff de 60 € tombe à 0. `lohnabzugVorschlagen` répond alors « Keine offene Differenz » (`kraftstoff/repository.js:1810-1811`), et **aucune retenue n'atteint le Lohn**. | `audit-lohn-droits-kraftstoff-konto-pglite.test.js` **rouge** |
| D4 | **Bloquant** | `20261027040785_vorschuss_entscheiden_recht.sql:60-62` × règle MA `state:sonstige_antraege` `eigen_regel status ∈ {entfallen}` | Le **Mitarbeiter** fait passer son **propre Vorschuss accordé** (genehmigt, 500 €) à `entfallen`, et le serveur l'accepte. Le Vorschuss sort de la liste « abzuziehen » de `LohnabzuegeTab` (filtre `status === "genehmigt"`, `LohnabzuegeTab.jsx:252`) et du Prüfassistent : **l'avance n'est jamais retenue**. | `audit-lohn-droits-vorschuss-pglite.test.js` ① **rouge** |
| D5 | **Bloquant** | même garde, `:62` (`abgezogen` et `entfallen` laissés libres) | L'**Einsatzleiter**, qui a `schreiben.antraege` mais pas `schreiben.lohn_abzuege`, marque le Vorschuss accordé d'un MA `abgezogen`, et le serveur l'accepte. Le Lohn le voit « déjà retenu » alors qu'aucune ligne `abzuege` n'existe. Le Teamleiter et la Verwaltung (qui ont aussi `schreiben.antraege`) sont dans le même cas. | même banc, ② **rouge** |
| D6 | Majeur | aucune garde `app_state` ne lit `state:monatsabschluss`. Seuls `buero_zeiten.trg_10_monat_offen`, `baustelle_lohnmonate_gesperrt` (cascade) et `papierkorb_plan_monat_zu` le font | La Sperre du mois n'est tenue que par le client (`monatsTor`, `abschlussWachePruefen`, `istGeschlossen`). Exemple : le Kraftstoff-Manager pose par REST une retenue `monat: 2026-10` sur un mois clos, et le serveur l'accepte. L'écran l'aurait refusée. Les autres écrivains (Ist, Klärung, AZK…) sont dans le même cas, et la photo du mois clos ne bouge pas. | `audit-lohn-droits-sperre-server-pglite.test.js` **rouge** |
| D7 | mineur (confirmé, B3/B4 de l'audit 6) | `20260902190000_q23` ; `rechteModulKarte.js:86-88` | L'Einsatzleiter lit en entier `state:lohn`, `lohnabschluss`, `lohnfreigabe`, `lohnexporte`, `lohnklaerung`, `lohnkonfig`, `lohnsonderfall`, `nachweis`, `azk*`. Contrôle fait : ces clés ne portent **aucun € par personne** (heures, statuts, noms de fichiers, totaux). Le PDF de paie reste à `lohn.betraege_lesen`. QM a `ansicht.lohn`, `lohnmonat` et `lohnauto` sans `lohn.select` : le menu est masqué par `ANSICHT_BRAUCHT`, il n'y a pas d'écran vide. | recette (sonde PGlite, voir plus bas) |

Compte : **5 Bloquants, 1 Majeur, 1 mineur (confirmé)**.

## D1 : le brut par personne revient par les champs du 04.11
`schnappschuss()` (`abschluss/logic.js:246`) écrit maintenant :
- `jeMitarbeiter[i].azkEinbehalten`, `azkEinbehaltenStunden` et `ausgleich` (l. 324) ;
- `bereitsAusgezahlt = { brutto, jeMitarbeiter: [{maId, name, brutto, ausgleich, azkEinbehalten}] }`, hérité à chaque re-clôture (l. 249 et l. 355).

La spec de projection (`app_state_eigen_spec`, `state:monatsabschluss`, 040400:363) ne retire que `jeMitarbeiter.*.{brutto,abzuege,auszahlung}` et les totaux. Aucune migration ultérieure ne la complète : `grep bereitsAusgezahlt supabase/migrations` ne trouve rien.

Le banc construit la photo avec la vraie fonction `schnappschuss` (1re clôture, puis 2e avec `vorher`). Mesure : Anna (MA), l'EL, Kraftstoff et le TL lisent tous `3456.78`, `4320.99`, `234.56` et `98.76`. La sonde par rôle montre aussi que **les 12 profils non-Lohn** et le MA reçoivent la part.

Ce qu'il faut ajouter à « ohne » sous `lohn.betraege_lesen` : `*.schnappschuss.bereitsAusgezahlt`, `*.schnappschuss.lohn.jeMitarbeiter.*.{azkEinbehalten,ausgleich}`. Sous `abschluss.summen_lesen`, il faut aussi retirer le total `bereitsAusgezahlt.brutto`.

## D2 : la table miroir rend l'entrée entière
`kvs_monatsabschluss` copie l'entrée KV entière dans `monatsabschluesse.daten`. La policy de lecture est `abschluss.select` (administrator, einsatzleiter, GF, ln_manager, lohn, qm, statistiker, teamleiter), alors que la clé KV, elle, exige `lohn.betraege_lesen` pour la ligne entière. Le banc allume `app_config.kv_spiegel.monatsabschluss = an`, comme en prod, puis vérifie : l'EL lit 10 montants par personne.

En prod, aucun mois n'est encore clos (audit 6, l. 237). La fuite est donc **latente**, mais elle se déclenchera à la première clôture Baustelle.

Correctif : retirer `daten` de la policy, par une vue ou une colonne refusée, ou exiger `lohn.betraege_lesen` pour lire `daten`.

## D3 : le MA écrit librement à son Kraftstoff-Konto
La règle MA de `bewegungen` est `nur_neu`, `eigen = maId ∧ grund ∈ {tankbeleg_differenz, korrektur}`. Elle ne borne pas `betrag`. Le client l'utilise pour `belegErgaenzen` (`kraftstoff/repository.js:1433`, delta calculé dans le navigateur), mais le serveur ne rattache le delta à aucun Beleg : un MA qui appelle l'API efface sa dette.

Correctif : un MA ne pose qu'une `bewegung` avec un `refId` qui pointe un de ses Belege, et dont le `betrag` est égal à la différence du Beleg recalculée côté serveur, ou bien ≤ 0. Sinon, le delta doit venir d'une RPC.

## D4 / D5 : le Vorschuss accordé tombe sans le droit
`app_state_vorschuss_garde` laisse passer toute sortie de `genehmigt` vers `abgezogen` ou `entfallen` (l. 62), quel que soit l'auteur. De son côté, la règle MA (`eigen_regel status ∈ {entfallen}`) n'impose pas d'état de départ. Le client, lui, ne permet le retrait qu'avant décision (`antraege/repository.js:1066-1067`, « kollege » ou « beantragt »).

Le témoin (montant changé par l'EL) est vert : la part projetée garde le montant du serveur. Ce cas a été retiré du banc.

Correctif : `genehmigt → abgezogen` exige `schreiben.lohn_abzuege` (ou `lohn.write`) ; `genehmigt → entfallen` exige `antraege.vorschuss_entscheiden` ; l'`eigen_regel` MA est limitée à un départ `kollege` ou `beantragt`.

## D6 : la Sperre n'existe pas côté serveur
Les seules fonctions SQL qui lisent la clôture sont `buero_monat_offen` (table `buero_zeiten`), `baustelle_lohnmonate_gesperrt` et `papierkorb_plan_monat_zu`. Aucun trigger de `app_state` ne consulte `state:monatsabschluss`.

Pour la Dispo, c'est en partie voulu : `korrekturPruefen` autorise une correction tardive **avec Grund** pour EL, TL, GF et Admin. Mais le serveur ne vérifie ni le profil ni le Grund. Il accepte aussi des écritures que l'écran refuse sans exception, comme une retenue Kraftstoff sur un mois clos (banc), ou une Ist-Zeit corrigée par une Dispo après la Prüfung du Lohn tant que `geprueft` n'est pas touché (`app_state_ist_pruefung_garde`, ext20:181-187).

## Ce qui a été vérifié et est conforme
- **RLS** : elle est active sur les 43 tables paie, Kraftstoff et Abschluss. Il n'y a aucun GRANT à `anon`. Aucune vue de paie : les seules vues `security_barrier` sans `security_invoker` sont hors paie.
- **SECURITY DEFINER** : aucune fonction paie appelable par `authenticated` sans contrôle de rôle, à part `app_state_lohn_enger`, qui ne fait que lire.
- **Taux** : `state:lohnsaetze`, `state:lohnkonditionen` et la table `lohn_stundensaetze` sont lus et écrits par master, chefin et lohn seuls (sonde). Le MA ne peut pas écrire son Stundensatz : `app_state_ist_lohn` exige `lohn.write`.
- **Contrat** : `vertrag` et `vertragStunden` dans `app:stammdaten` sont groupés `lohn` (banc existant r32).
- **Fiches de paie** : `lohn_abrechnungen` se lit par `lohn.select` ou par le propriétaire, et le PDF par `lohn.betraege_lesen` ou par son MA.
- **Lectures des autres** : le Vorschuss, la `bewegung` et le Lohnabzug d'un autre MA sont invisibles au MA (sonde). Fixgehalt et `bueroabschluss` sont masqués à l'EL (QCM C3).
- **Lohnkosten** : `state:lohnkosten` (totaux par Baustelle) est lu par EL, QM, Statistiker et PM, ce qui est voulu (`personalkosten.select`).

## Non lu ou non prouvé
- `state:dokumentationen` (Lohnbuch archivé) au-delà du fichier.
- `state:bueroabschluss` avec les nouveaux champs LN-ABGLEICH, s'ils y sont aussi : à vérifier comme pour D1.
- `lohnklaerung_nur_die_antwort` : je me suis fié au banc existant.
- `fuelreq.lohnabzuege` écrit par EL ou TL (domaine `lohn_abzuege`), non sondé.
- Les écrans `src/modules/lohn/components`, lus seulement autour du Vorschuss.
- La sonde par rôle reste dans le scratchpad (`/tmp/claude-0/-home-user-josan-app/d984eff5-6657-5fbf-8194-37cfe9697a60/scratchpad/droits/probe-lesen.test.js`, résultat dans `probe.out`), pas dans le dépôt.
