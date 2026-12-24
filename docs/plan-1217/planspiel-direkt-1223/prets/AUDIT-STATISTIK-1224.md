# AUDIT STATISTIK · 24.12.2026 (Z2)

Question du Chef : « As-tu vérifié que tous les coûts réels remontent réellement aux statistiques ? »

**Réponse, premier état : non, pas tous.** Lu dans le code, source par source (base : zug27, 4911f93d9a). Les nombres de production viennent de `AUDIT-STATISTIK-lecture.sql` (lecture seule, sans nom), à jouer par COORD. La preuve au banc et les réparations suivent dans la branche `c4/z2-statistik-audit-1224`.

« Montant à la source / dans Statistik / écart » : remplis après la lecture de production et le banc.

| Nr. | Source | Où c'est saisi | Clé | Arrive dans Statistik ? | Où (fichier) | Réparé |
|---|---|---|---|---|---|---|
| 1 | **Ausgaben (real)**, une fois ou chaque mois | Finanzen (saisie fermée depuis le 27.10., anciennes lignes gardées) | `state:finanzen.ausgaben` | **NON.** L'écran dit « die Statistik rechnet sie mit », c'est faux | `statistik/hooks.js` ne lit pas la clé | en cours |
| 2 | Pauschalen | Finanzen | `state:finanzen.kostenmodell` | non, et c'est juste : une estimation, pas une dépense | | — |
| 3 | Kosten du personnel, Verpflegung, PSA, leasing, Fremdleistung, libre | Personal › Kosten | `state:verwaltung.kostenPositionen` | oui | `hooks.js` `ausVerwaltung` | — |
| 4 | Schulungen | Personal | `state:verwaltung.schulungen` | oui | `sammler.js` `kostenAusSchulungen` | — |
| 5 | PSA commandée | PSA & Kleidung | `psaBestellungen` | oui, à la livraison | `verwaltung/repository.js` `psaBestellungLiefern` | — |
| 6 | Reparatur, Leasing, Steuer, autres | Fuhrpark › Kosten | `state:fuhrpark.kfzKosten` | oui | `hooks.js` `kostenAusFuhrpark` | — |
| 7 | Versicherung | Fuhrpark | `versicherungen` | oui, par mois ; pas deux fois si payée en 6 | `hooks.js` | — |
| 8 | Panne, Unfall, Wartung, TÜV, Bußgeld | Fuhrpark | `ereignisse` | oui ; mais un **Bußgeld** s'appelle « Ereignis » et « Reparatur » | `sammler.js` `kostenAusEreignissen` | en cours |
| 9 | Material sorti et non rendu, cassé, perdu | Material | `state:material.bewegungen`, `rueckgaben` | oui, si l'article a un prix ; **sans prix : 0** (ou Standardwert, si la clé est allumée) | `sammler.js` `kostenAusMaterial` | compté en production d'abord |
| 10 | Material loué | Material › Miete | `state:material.miete` | oui ; mais une location **rangée (archivée)** disparaît des coûts | `sammler.js` `kostenAusMietmaterial` | en cours |
| 11 | Kraftstoff : avance, différence du Beleg, remboursement | Kraftstoff | `state:fuelreq` | oui | `sammler.js` `kostenAusKraftstoff` | — |
| 12 | Tankbeleg du Postfach | Baustellen-Postfach | `state:fuelreq.belege` | seulement avec une Baustelle libérée ; **sans : nulle part, et personne ne le voit** | `sammler.js` `postfachPositionen` | en cours |
| 13 | Miete et Nebenkosten | Unterkunft | `state:unterkunft_vertraege`, `state:unterkunft` | oui, par mois, avec le Leerstand | `sammler.js` `kostenAusUnterkunft` | — |
| 14 | Unterkunft payée sans contrat (Hotel, Pension) | Unterkunft | `state:unterkunft_zahlungen` | oui, pour un mois sans contrat | idem | — |
| 15 | **Kaution gardée par le bailleur** | Unterkunft | `kautionBuchungen` | **NON** : l'argent est perdu et ne compte nulle part | — | en cours |
| 16 | Lohn, Zuschläge, Verpflegungsmehraufwand payé | Wochenplan, Lohn | calcul de la paie | oui | `lib/geld.js` | — |
| 17 | Urlaub, Krank, Feiertag, Schulung payés | Anträge | idem | oui, « ohne Baustelle » | `firmenkosten.js` | — |
| 18 | Mindestlohn-Aufstockung, Büro, AZK payé | Lohn | idem | oui, « ohne Baustelle » | `firmenkosten.js` | — |
| 19 | Vorschüsse | Anträge | `state:sonstige_antraege` | non, et c'est juste : une avance sur la paie, déjà comptée dans le Lohn | | — |
| 20 | Eigene Kosten, une fois ou répétées | Statistik | `state:statistik` | oui | `hooks.js` | — |
| 21 | **Arbeitgeberanteile (part patronale)** | **nulle part dans l'app** | — | **NON** : le Lohn de la Statistik est le brut, sans la part patronale | — | décision du Chef : quel taux ? |
| 22 | Fahrgemeinschaft | — | — | n'a pas de coût à elle : une économie estimée | | — |
| 23 | Factures reçues, Subunternehmer, Mietwagen, Strafen | pas d'écran à eux ; saisis en 3, 6, 8 ou 20 | | oui, par ces portes | | — |
