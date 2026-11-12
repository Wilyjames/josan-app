# RAPPORT · M1.ba-05 · branche `m1/ba-05-suite-1111`

Base `a6d314d568` + `coord/train-ecrans-5`. La suite de `m1/ba-05-material-1111` (voir son RAPPORT, §1-§8). Local seulement : aucun geste en prod ni en staging, aucune migration, aucun interrupteur allumé, aucun fichier d'A touché. Les commits n'ont pas de ligne de signature.

## 1. Fait (bancs rouges avant, verts après)

| Réf | Où | Quoi | Banc |
|---|---|---|---|
| VT2609 material-1 | material/repository.js | `inventarFeld` exige le droit Material, **derrière** `material_inventarfeld_recht` (AUS) | ba05-inventarfeld-recht-schalter |
| Décision M1 Teilannahme « fehlt » (1) | material/ausgabeRueckgabe.js | le motif du MA est lu sur la sortie et sur la contre-écriture (« 1 fehlt laut MA: … ») | ba05-teilannahme-fehlt-schalter |
| Décision M1 Teilannahme « fehlt » (2) | material/repository.js | le reliquat déclaré manquant rentre gesperrt (`defekt` + `fehltLautMa`), **derrière** `material_teilannahme_fehlt` (AUS) ; le Lager tranche par `defektErledigen` | idem |
| Décision M1 A2 | material/logic.js, MaterialVerfolgung | repère « Verbrauch ohne Ausgabe » (affichage seul) | ba05-verbrauch-ohne-ausgabe |
| VT2609 material-6 (module) | material/bestandslage.js | `verbrauch30Je` ; le branchement dans App.jsx est en FAUTE à A | ba05-verbrauch30-je |
| RETEST l.218 | material/logic.js, MaterialVerfolgung | Echtzeit : `storniert` / `fehlgeschlagen` trouvables (`echtzeitHistorie`, hors de la somme draußen) | ba05-echtzeit-historie |
| VT2609 material-13 | MaterialVerfolgung | le mois clos est dit AVANT la boîte « Menge korrigieren » | ba05-menge-korrigieren-monat-zuerst |
| VT2609 material-9 | MaterialScan | l'anti-double-scan vit au niveau du module | idem |
| G-01 | fahrgemeinschaft/repository.js, Bereich | la FG confirmée du jour compte pour `einsteigen` et pour « doppelt » (sauf le même conducteur) | ba05-g01-g02 |
| G-02 | fahrgemeinschaft/repository.js | la cloche dit « Abfahrt … am TT.MM.JJJJ (Vortag) » | idem |
| AB2-3 | fahrgemeinschaft/repository.js | registre §23b avec garde de droit, **derrière** `fahrgemeinschaft_register_recht` (AUS) | ba05-register-recht-schalter |
| G-04 | fahrgemeinschaft/logic.js | la limite en minutes ne coupe plus sous l'« Umweg-Grenze (km) » | ba05-g04-g06-g07a |
| G-05 | fahrgemeinschaft/logic.js | le départ recommandé est calculé en instants de Berlin (DST) | ba05-g05-abfahrt-dst |
| G-06 | fahrgemeinschaft/repository.js | une Absage sur une FG « Beendet » est refusée, avec son motif | ba05-g04-g06-g07a |
| G-07a | fahrgemeinschaft/repository.js | l'heure de la Zusage est celle de Berlin | idem |
| AB2-6 | FgProbleme | au-delà de 8 cas clarifiés, « alle geklärten Fälle zeigen » | ba05-ab2-6-alle-geklaert |
| AB2-0 | fuhrpark/meineMeldungen.js | « mes signalements » Fuhrpark ; le droit serveur existant est prouvé | ba05-meine-meldungen-pglite |
| AB-11 (FG) | fahrgemeinschaft/meineMeldungen.js | « mes signalements » FG ; le droit serveur existant (projecteur `fg_probleme`) est prouvé | ba05-fg-probleme-eigene-pglite |

`fahrgemeinschaft/repository.js` et `logic.js` gardent leur nombre de lignes (elles sont citées par numéro).

## 2. Interrupteurs AUS posés (fiche `docs/schalter/`)

`material_inventarfeld_recht`, `material_teilannahme_fehlt`, `fahrgemeinschaft_register_recht`. C'est A qui les allume, après preuve en staging.

## 3. FAUTES envoyées (patch en texte)

- A · ereignisse.js : texte de la cloche Teilannahme « fehlt » + mots i18n (…921x).
- A · App.jsx : material-4 (bannière storno de la semaine), material-6 (verbrauch30) (…z143).
- A, pour le propriétaire de maB3 · TankMa.jsx : puce « wartet auf Netz » (…gwwf).
- A.chef-uniques · App.jsx : affichage AB-11/AB2-0, lectures prêtes (…wsvb).

## 4. Laissé, avec la raison

- mitarbeiter-1 / -2 (MaterialMaBereich) : le code écrit qu'ils sont « à trancher au pupitre » (n291 ⑨, n310 ⑨). J'attends la décision de M1.
- material-7 (wiederverwendung) : les positions d'App.jsx ne portent ni team ni storniert. Trou de conception, signalé à A.
- G-07b (arrondi Statistik 11,70 contre 11,52) : « à trancher », la question est posée à M1.
- G-03 : CONNUE, porteur `a/rev-fahrgemeinschaft-1111`.
- Rouges qui ne viennent pas de moi (rouges aussi sans mes commits, vérifié dans une worktree à part) : p027-5 (mod-dispoteam), r1-nachzug ② (qcm), lauf4/sceaux-morts ② (porté à A par M1).
