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
| G-07b (décision M1) | fahrgemeinschaft/logic.js | la tuile Statistik est la SOMME DES CARTES affichées (chaque carte arrondie comme elle s'affiche) ; l'assertion AUD-D13-003 « arrondi une fois » est réécrite avec la décision (3,7 L · 6,66 €) | ba05-g07b-summe-der-karten |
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

- **mitarbeiter-1** (MaterialMaBereich, Teilannahme sans motif). Question : l'obligation du motif se dit-elle une fois par carte (aujourd'hui, n291 ⑨) ou une fois par issue ? Option A : garder une fois par carte, et le dépôt refuse (toast d'erreur après l'envoi). Option B : un garde client par issue, avec une phrase d'autorité unique hors du fichier (comme MA_ANSICHT_SPERRWORT) traduite en 5 langues, n291 ⑨ révisé. Effet terrain : en A, le MA appuie, attend le réseau, puis lit l'erreur ; en B, on le lui dit avant l'envoi, sans aller-retour, même hors ligne.
- **mitarbeiter-2** (« Alles annehmen » grisé tant que la photo n'est pas ouverte, sans dire pourquoi). Option A : une infobulle (`title`) qui double la consigne : phrase neuve, 6 langues, n310 ⑨ révisé. Option B : sans phrase neuve, la consigne déjà traduite de la carte (« Prüfe Foto… ») s'allume tant que la photo n'est pas ouverte. Effet terrain : au téléphone, une infobulle ne s'affiche jamais au toucher, donc seule B se voit sur le chantier.
- **material-7** (wiederverwendung, MaterialLage). Question : la proposition de réemploi doit-elle classer « bereits beim Team » et « durch Stornierung frei geworden » ? App.jsx (l.15766) ne passe que les positions DRAUSSEN/defekt, sans team/storniert/benutzt. Option A : App.jsx passe aussi les positions stornierten et ces champs, avec une définition à écrire de « Team » (même Baustelle ? même équipe du jour ?). Option B : retirer ces rangs du module, la proposition ne parle plus que du stock et du « unbenutzt ». Effet terrain : en A, le Lager voit d'abord le matériel libéré par une annulation et ne ressort pas du stock neuf ; en B, il peut sortir du neuf alors que la même pièce dort sur un chantier annulé.
- G-03 : CONNUE, porteur `a/rev-fahrgemeinschaft-1111`.
- Rouges qui ne viennent pas de moi (rouges aussi sans mes commits, vérifié dans une worktree à part) : p027-5 (mod-dispoteam), r1-nachzug ② (qcm), lauf4/sceaux-morts ② (porté à A par M1).

## 5. Rejeu A7 « Material nicht erhalten » (m2/zero-material-ma-1111 @03933ede55, fusion locale jetable, rien poussé)

PARTIEL. Bancs de M2 : 11/11. Par la vraie porte client sous RLS :
- AUS : refusé (42501).
- EIN : pas de refus. Le Lager lit la tâche ouverte, la cloche part à dispo:material, et le stock ne bouge pas.
L'écran n'a pas été joué : le bouton n'existe que pour un Sakra avec Material planifié le jour même, et le monde boot-bank n'en a pas. RENDU à M1 et M2 (…084v, …chrs).

