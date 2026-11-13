# C6 « montants de paie » — preuve AVANT / APRÈS (13.11.2026, M2.s-lohn04, ordre M1)

Une PREUVE seulement : aucune ligne de code de paie ne change. Banc local
`src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js` (vitest, sans réseau, sous le piège v2 :
« tentatives sortantes : 0 »), joué vert sur ee18deeb2c (prod 36) : 14/14.
Données INVENTÉES : personnes « Fiktiv … », taux 15 €/h, aucun nom ni chiffre réel.
Le banc épingle chaque montant au centime ; il passe par les vraies fonctions de paie
(`berechneLohnMonat`, `kategorienAusDaten`, la vraie ligne de la Lohn-Grundlage de l'App).

## Les montants (Brutto du mois de la personne inventée)

| clé (LOTS v4) | cas | AUS | EIN | écart |
|---|---|---:|---:|---:|
| #209 `lohn:bestaetigt_ein_richter` = an | Schicht 07:00–16:00, bestätigt sous la clé d'avant le n°345 | 0,00 € | 123,75 € | **+123,75 €** |
| #209 | témoin : bestätigt sous la clé d'aujourd'hui | 123,75 € | 123,75 € | 0 |
| #210 `lohn:feiertag_stundengenau` = an | Schicht 24.12 20:00 → 25.12 04:00 (FZ des 3,5 h après minuit) | 136,88 € | 189,38 € | **+52,50 €** |
| #210 | témoin : jour normal 16.12 07:00–15:30 | 120,00 € | 120,00 € | 0 |
| #211 `lohn:minijob_baustelle_mindest` = an | Minijob, 6 h de chantier (plancher 8 h : 2 h × 15 €) | 90,00 € | 120,00 € | **+30,00 €** |
| #211 | témoin : le même Minijob, 6 h de Büro (999) | 90,00 € | 90,00 € | 0 |
| #212 `lohn:urlaub_ohne_vertrag_unbezahlt` = an | MA sans Vertragsart, Urlaub genehmigt 10.–11.11 | 240,00 € | 0,00 € | **−240,00 €** |
| #212 | témoin : Vollzeit, mêmes 2 jours d'Urlaub | 240,00 € | 240,00 € | 0 |
| #213 `lohn_grundlage_ausgleich` = ein | octobre rouvert (payé 1 000 €, recalculé 1 120 €) : novembre dans la sous-vue Lohn-Grundlage | 630,00 € | 750,00 € | **+120,00 €** |
| #213 | témoin : aucun mois rouvert | 630,00 € | 630,00 € | 0 |

Sens des écarts : #209, #210, #211 et #213 font MONTER un montant (rien n'est retiré à personne) ;
**#212 est la seule clé qui fait BAISSER une paie** (Urlaub d'un MA sans Vertragsart, Wortlaut 153).
Avant de l'allumer en prod : compter les MA sans Vertragsart qui ont un Urlaub genehmigt dans un mois
encore ouvert (requête agrégée, lecture seule) — c'est le « qui perd quoi » de cette clé.

Notes :
- #213 ne change pas la paie versée : il aligne l'écran « Lohn-Grundlage » sur le Lohn-Monat, qui paie déjà 750 €.
- #209 : la partie É1 (porte du planning, `aktuelleVersion ≠ v`) est sur le wagon a/ba11-e1-1111 @f64f2b9738,
  fusionné au 37 sur m2/s-lohn04-paie-1113 @927e0e0005. Elle ne change pas de montant de paie (la paie refusait
  déjà cette Schicht) ; elle change le compte du planning et du LN (banc src/lib/__tests__/ba11-e1-aktuelle-version-ein-richter.test.js).
  Allumer #209 APRÈS la pose de ce wagon.

## Qui voit le montant (profils lohn, admin, MA)

- **lohn** et **admin (master)** : vues `lohnmonat`, `lohnauto`, `lohn`, `loehne` (roles.js `ansichtenVon`) — ils voient
  l'avant puis l'après dans le Lohn-Monat ; #213 seulement dans la sous-vue Lohn-Grundlage.
- **MA** : aucune vue de paie (`ansichtenVon("mitarbeiter")` = aucune vue lohn*) : il ne voit aucun montant dans l'app ;
  il voit le résultat sur sa paie versée.
- Aucun des cinq interrupteurs ne change une visibilité ni un droit.

## Rejouer
`env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run src/__tests__/allumage-c6/`
(lanceur v2 @497c453ffc). Variable facultative C6_PREUVE_SORTIE=<fichier> : écrit le tableau en JSON.
