# Relevé AVANT — domaine MATERIAL (révision 40211a70b)

Référence avant la refonte de l'interface (canvas v32) pour le Material (Lager, Bestand, Verbrauch, Abgleich, Ausgabe/Rückgabe, QR-Verfolgung, Baustellen-QR, Scan ; vues material, matverfolgung, onglet Material de la MA-App) : vérifier qu'aucune ancre n'est retirée ni renommée et que les recettes d'écran rejouent ensuite. Relevé fait uniquement par `git show` / `git archive 40211a70b` ; le JSON compagnon `MATERIAL-AVANT.json` porte le détail (ligne, élément, garde, attributs, instances, chevauchements).

## Comptes

- Sites d'ancre relevés : **145** (142 noms distincts ; 121 statiques, 24 dynamiques à gabarit ; 26 instances concrètes connues des gabarits)
- Par art : data-anker 124, prop:anker 6, abgeleitet 10, objekt-prop 5
- Par écran : material › verfolgung / matverfolgung 35, material › lage 33, material 24, material › verfolgung › baustellen 13, material › abgleich 9, material › lager 8, material › verfolgung 8, material › verfolgung › baustellen-QR / ma:material 7, material › verfolgung › vorschlaege 3, material › verfolgung / ma:material 2, plan / material › woche 1, material › ar 1, ma:material 1
- Ancres aussi présentes dans un autre relevé (autres *-AVANT.json du dossier) : 2
- Recettes d'écran du domaine (`scripts/v10/lauf4/ecran/rezepte/*.json`) : **13**, dont **13** `alleVorhanden: true` ; 0 sans ancre (CSS/texte seuls)
- Lectures du Drehbuch du domaine : **449** sur 13622 (64 ancres distinctes) ; 188 visent une ancre présente ; 176 une ancre relevée ici
- Ancres citées mais absentes à 40211a70b : **33** (321 citations)

## Périmètre

**app** : src/legacy/App.jsx 5554 : <MaterialWaechter/> monté dans la coque Dispo (aucun rendu) ; src/legacy/App.jsx 5735-5738 : view==='material' → <MaterialView> ; view==='matverfolgung' → <MatVerfolgungStandalone> ; src/legacy/App.jsx 11058 : <LagerWarnung> dans le Wochenplan (ancre par défaut wochenplan.material.lager) ; src/legacy/App.jsx 15354-15394 MatTeamMsg ; 15395-15410 MatVerfolgungStandalone ; 15411-15957 MaterialView (volets woche/bestand/verbrauch/abgleich/ar/verfolgung/lage) ; src/legacy/App.jsx 20043-20044 : MA-App tab==='material' → <MaterialMaBereich>

**module** : src/modules/material/** (hors __tests__) : 17 composants (BaustellenQr, LagerAbgleich, LagerWarnung, MatCodeWarnung, MaterialAktionSheet, MaterialAusgabeRueckgabe, MaterialBaustellen, MaterialLage, MaterialLageVerbrauch, MaterialMaBereich, MaterialModulKopf, MaterialQrCodes, MaterialScan, MaterialVerbrauchsart, MaterialVerfolgung, MaterialVorschlaege, MaterialWaechter) + logique (baustellenQr.js, baustellenQrLogik.js, qrLeser.js, kamera.js, matBereiche.js, verfolgungKpis.js, …)

**rendusPartages** : src/modules/gemeinsam/ModulKopf.jsx:12/27 (anker="material" / "material-qr" → ${anker}.kopf + aktionen[].anker) ; src/modules/gemeinsam/ModulBereiche.jsx:18/25 (${anker}.bereiche, ${anker}.bereich-${b.id}) ; src/components/KpiKachel.jsx:29 (Kpi anker → data-anker) ; src/modules/gemeinsam/JosanWahl.jsx:88/212 (${data-anker}.blatt) ; src/legacy/App.jsx:882 Sec (anker → data-anker) ; src/components/ZahlFeld.jsx:33/46 (…rest → data-anker)

**horsPerimetre** : composants montés sur ces vues mais relevés par leur domaine : NotificationBell (schale-glocke*), DateiVorschau, tutorial.* (COQUE)

**Règle d'existence** : présente à 40211a70b = nom relevé dans le périmètre (y compris instances connues des gabarits et des props anker), ou nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() sur un git archive de 40211a70b:src (3345 noms), ou gabarit dynamique de src (préfixe ≥4), ou préfixe de concaténation codeAnker, ou résolution ANKER-RESOLUTION-LAUF3.json, ou id="…" de src (littéral ou gabarit material-stammdaten-${bi}). Une lecture du Drehbuch écrite en sélecteur ([data-anker="X"]…) est ramenée à X.

**Règle de domaine** : lecture/recette du domaine = ancre relevée dans le périmètre (nom ou gabarit), OU schirm dont la tête (avant ›, sans parenthèse) est material|matverfolgung|ma:material|ma-tab:material|ma/material, OU nom ^(material|mat.|mat-|mlv|matverfolgung|ma-material|mitarbeiter-material|chefin-material|erfahrung.wirt|hoch474-(material|matverfolgung|ma-material)$). Les lectures « plan (Material) » / « wochenplan-material » (Wochenplan) restent au domaine DISPO (voir angrenzend).

**Garde** : bedingung = garde de rendu calculée par AST (@babel/parser) : &&, ||, ?:, if/return anticipé, case, .map ; heuristique, à relire au fichier:ligne

### Fichiers

| Fichier | Écran | Ancres |
|---|---|---|
| `src/legacy/App.jsx` 5554-5554 | coque Dispo (MaterialWaechter monté, veille) | |
| `src/legacy/App.jsx` 5735-5738 | material \| matverfolgung (montage view) | |
| `src/legacy/App.jsx` 11058-11058 | plan (Wochenplan › Material : LagerWarnung) | |
| `src/legacy/App.jsx` 15354-15394 | material › woche (MatTeamMsg) | |
| `src/legacy/App.jsx` 15395-15410 | matverfolgung (MatVerfolgungStandalone) | |
| `src/legacy/App.jsx` 15411-15957 | material (MaterialView) | |
| `src/legacy/App.jsx` 20043-20044 | ma:material (montage MaterialMaBereich) | |
| `src/legacy/App.jsx` (total) | | 18 |
| `src/modules/material/ausgabeRueckgabe.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/baustelleArtikelweise.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/baustellenQr.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/baustellenQrLogik.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/baustellenSicht.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/bestandslage.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/bewegung.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/components/BaustellenQr.jsx` | material › verfolgung › baustellen-QR / ma:material (Baustellen-QR, BaustellenAusgabeSheet) | 7 |
| `src/modules/material/components/LagerAbgleich.jsx` | material › abgleich (LagerAbgleich) | 9 |
| `src/modules/material/components/LagerWarnung.jsx` | plan / material › woche (LagerWarnung) | 1 |
| `src/modules/material/components/MatCodeWarnung.jsx` | material › lager (MatCodeWarnung) | 1 |
| `src/modules/material/components/MaterialAktionSheet.jsx` | material › verfolgung (MaterialAktionSheet) | 8 |
| `src/modules/material/components/MaterialAusgabeRueckgabe.jsx` | material › ar (MaterialAusgabeRueckgabe) | 1 |
| `src/modules/material/components/MaterialBaustellen.jsx` | material › verfolgung › baustellen (MaterialBaustellen) | 13 |
| `src/modules/material/components/MaterialLage.jsx` | material › lage (MaterialLage) | 2 |
| `src/modules/material/components/MaterialLageVerbrauch.jsx` | material › lage (MaterialLageVerbrauch) | 31 |
| `src/modules/material/components/MaterialMaBereich.jsx` | ma:material (MaterialMaBereich) | 1 |
| `src/modules/material/components/MaterialModulKopf.jsx` | material (MaterialModulKopf) | 6 |
| `src/modules/material/components/MaterialQrCodes.jsx` | material › verfolgung › QR-Codes (MaterialQrCodes) | 0 |
| `src/modules/material/components/MaterialScan.jsx` | material › verfolgung / ma:material (MaterialScan) | 2 |
| `src/modules/material/components/MaterialVerbrauchsart.jsx` | material › lager (MaterialVerbrauchsart) | 7 |
| `src/modules/material/components/MaterialVerfolgung.jsx` | material › verfolgung / matverfolgung (MaterialVerfolgung) | 35 |
| `src/modules/material/components/MaterialVorschlaege.jsx` | material › verfolgung › vorschlaege (MaterialVorschlaege) | 3 |
| `src/modules/material/components/MaterialWaechter.jsx` | coque (veille, aucun rendu visible) | 0 |
| `src/modules/material/hooks.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/index.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/kamera.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/lagerBedarf.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/logic.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/matBereiche.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/materialName.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/nichterhalten.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/qrLeser.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/radarPlan.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/radarWert.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/repository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/rueckgabeTuer.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/schreibZeile.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/verbrauchsart.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/material/verfolgungKpis.js` | logique (.js, aucun rendu) | 0 |

## Ancres

| Ancre | Fichier:ligne | Écran | Art | Dyn. | Garde | Aussi dans |
|---|---|---|---|---|---|---|
| `mat-volet-woche` | App.jsx:15616 | material (MaterialView) | data-anker |  |  |  |
| `mat-volet-bestand` | App.jsx:15618 | material (MaterialView) | data-anker |  |  |  |
| `mat-volet-verbrauch` | App.jsx:15624 | material (MaterialView) | data-anker |  |  |  |
| `mat-volet-abgleich` | App.jsx:15629 | material (MaterialView) | data-anker |  |  |  |
| `mat-volet-ausgabe-rueckgabe` | App.jsx:15630 | material (MaterialView) | data-anker |  |  |  |
| `material-engpass-avant-einsatz` | App.jsx:15640 | material (MaterialView) | data-anker |  | seg==="woche"&&engpass.length>0 |  |
| `mat.engpass.liste` | App.jsx:15645 | material (MaterialView) | data-anker |  | seg==="woche"&&engpass.length>0 |  |
| `mat.engpass.position` | App.jsx:15645 | material (MaterialView) | data-anker |  | seg==="woche"&&engpass.length>0 && je Element von engpass |  |
| `mat.baustelle` | App.jsx:15650 | material (MaterialView) | prop:anker |  | seg==="woche" && week && je Element von planBloecke |  |
| `mat.position` | App.jsx:15658 | material (MaterialView) | data-anker |  | seg==="woche" && week && je Element von planBloecke && b.mat.length>0 && je Element von b… |  |
| `mat.position-status` | App.jsx:15685 | material (MaterialView) | data-anker |  | seg==="woche" && week && je Element von planBloecke && b.mat.length>0 && je Element von b… |  |
| `mat.position-status.blatt` | App.jsx:15685 | material (MaterialView) | abgeleitet |  | seg==="woche" && week && je Element von planBloecke && b.mat.length>0 && je Element von b… |  |
| `mat.position-neu` | App.jsx:15698 | material (MaterialView) | data-anker |  | seg==="woche" && week && je Element von planBloecke && kannMaterial |  |
| `mat.vorschlag.lager` | App.jsx:15722 | material (MaterialView) | prop:anker |  | seg==="woche" && week && je Element von planBloecke && bedarfBi===bi && je Element von ne… |  |
| `mlv-schicht-wahl` | App.jsx:15779 | material (MaterialView) | data-anker |  | seg==="verbrauch" |  |
| `mat.inventar` | App.jsx:15828 | material (MaterialView) | prop:anker |  | seg==="bestand" |  |
| `mat.nachbestellen` | App.jsx:15902 | material (MaterialView) | prop:anker |  | seg==="bestand" |  |
| `mat.rueckgabe-radar` | App.jsx:15912 | material (MaterialView) | prop:anker |  | seg==="bestand" |  |
| `material.baustellen-qr` | BaustellenQr.jsx:67 | material › verfolgung › baustellen-QR / ma:material (Baustellen-QR, BaustellenAusgabeSheet) | data-anker |  | !baustellen.length |  |
| `material.baustellen-qr` | BaustellenQr.jsx:73 | material › verfolgung › baustellen-QR / ma:material (Baustellen-QR, BaustellenAusgabeSheet) | data-anker |  | !(!baustellen.length) |  |
| `material.baustellen-qr-erzeugen` | BaustellenQr.jsx:89 | material › verfolgung › baustellen-QR / ma:material (Baustellen-QR, BaustellenAusgabeSheet) | data-anker |  | !(!baustellen.length) && je Element von baustellen && darf && !e \|\| !e.token |  |
| `material.baustellen-qr-neu` | BaustellenQr.jsx:91 | material › verfolgung › baustellen-QR / ma:material (Baustellen-QR, BaustellenAusgabeSheet) | data-anker |  | !(!baustellen.length) && je Element von baustellen && darf && !(!e \|\| !e.token) && frage … |  |
| `material.baustellen-qr-sperren` | BaustellenQr.jsx:94 | material › verfolgung › baustellen-QR / ma:material (Baustellen-QR, BaustellenAusgabeSheet) | data-anker |  | !(!baustellen.length) && je Element von baustellen && darf && !(!e \|\| !e.token) && !(frag… |  |
| `material.baustellen-ausgabe` | BaustellenQr.jsx:135 | material › verfolgung › baustellen-QR / ma:material (Baustellen-QR, BaustellenAusgabeSheet) | data-anker |  |  |  |
| `material.baustellen-ausgabe-buchen` | BaustellenQr.jsx:151 | material › verfolgung › baustellen-QR / ma:material (Baustellen-QR, BaustellenAusgabeSheet) | data-anker |  |  |  |
| `mat.abgleich` | LagerAbgleich.jsx:100 | material › abgleich (LagerAbgleich) | data-anker |  |  |  |
| `mat.abgleich.artikel` | LagerAbgleich.jsx:101 | material › abgleich (LagerAbgleich) | data-anker |  |  |  |
| `mat.abgleich.zeile` | LagerAbgleich.jsx:113 | material › abgleich (LagerAbgleich) | data-anker |  | sicht.zeilen.length > 0 && je Element von sicht.zeilen |  |
| `mat.abgleich.ergebnis` | LagerAbgleich.jsx:118 | material › abgleich (LagerAbgleich) | data-anker |  | sicht.zeilen.length > 0 && je Element von sicht.zeilen |  |
| `mat.abgleich.ohne-artikel` | LagerAbgleich.jsx:153 | material › abgleich (LagerAbgleich) | data-anker |  | sicht.ohneArtikel.length > 0 |  |
| `mat.abgleich.namen` | LagerAbgleich.jsx:172 | material › abgleich (LagerAbgleich) | data-anker |  |  |  |
| `mat.abgleich.namensgruppe` | LagerAbgleich.jsx:183 | material › abgleich (LagerAbgleich) | data-anker |  | namen.gruppen.length > 0 && je Element von namen.gruppen |  |
| `mat.abgleich.vereinheitlichen` | LagerAbgleich.jsx:188 | material › abgleich (LagerAbgleich) | data-anker |  | namen.gruppen.length > 0 && je Element von namen.gruppen && kannSchreiben |  |
| `mat.abgleich.namen-unbekannt` | LagerAbgleich.jsx:211 | material › abgleich (LagerAbgleich) | data-anker |  | namen.unbekannt.length > 0 |  |
| `${anker}` → wochenplan.material.lager, mat.vorschlag.lager | LagerWarnung.jsx:10 | plan / material › woche (LagerWarnung) | data-anker | oui | !(!h) |  |
| `mat.inventar.code-doppelt` | MatCodeWarnung.jsx:14 | material › lager (MatCodeWarnung) | data-anker |  | !(!doppelt.length) |  |
| `material.draussen` | MaterialAktionSheet.jsx:233 | material › verfolgung (MaterialAktionSheet) | data-anker |  | draussenListe.length > 0 && je Element von draussenListe |  |
| `material.ausgabe-starten` | MaterialAktionSheet.jsx:262 | material › verfolgung (MaterialAktionSheet) | data-anker |  | !modus |  |
| `material.ausgabe.baustelle` | MaterialAktionSheet.jsx:276 | material › verfolgung (MaterialAktionSheet) | data-anker |  | modus === "ausgabe" |  |
| `material.ausgabe.baustelle.blatt` | MaterialAktionSheet.jsx:276 | material › verfolgung (MaterialAktionSheet) | abgeleitet |  | modus === "ausgabe" |  |
| `material.ausgabe.menge` | MaterialAktionSheet.jsx:282 | material › verfolgung (MaterialAktionSheet) | data-anker |  | modus === "ausgabe" |  |
| `material.ausgabe.empfaenger` | MaterialAktionSheet.jsx:297 | material › verfolgung (MaterialAktionSheet) | data-anker |  | modus === "ausgabe" && geplanteAuf |  |
| `material.ausgabe.empfaenger.blatt` | MaterialAktionSheet.jsx:297 | material › verfolgung (MaterialAktionSheet) | abgeleitet |  | modus === "ausgabe" && geplanteAuf |  |
| `material.ausgabe-buchen` | MaterialAktionSheet.jsx:346 | material › verfolgung (MaterialAktionSheet) | data-anker |  | modus === "ausgabe" |  |
| `material.ausgabe-rueckgabe` | MaterialAusgabeRueckgabe.jsx:34 | material › ar (MaterialAusgabeRueckgabe) | data-anker |  | !(teil === "anfragen") && !(!ar) |  |
| `material-baustelle-artikel-scannen` | MaterialBaustellen.jsx:174 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  |  |  |
| `material-sammel-ausgabe-formular` | MaterialBaustellen.jsx:184 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  |  |  |
| `material-ausgabe-stand` | MaterialBaustellen.jsx:186 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | st.artikel > 0 |  |
| `material-artikel-ausgeben` | MaterialBaustellen.jsx:221 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | je Element von liste && z.imBestand |  |
| `material-je-baustelle` | MaterialBaustellen.jsx:242 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  |  |  |
| `material-offene-rueckgaben-zaehler` | MaterialBaustellen.jsx:246 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  |  |  |
| `material-baustelle-gruppe` | MaterialBaustellen.jsx:274 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | !(!gruppen.length) && je Element von gruppen |  |
| `material-baustelle-nur-plan` | MaterialBaustellen.jsx:279 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | !(!gruppen.length) && je Element von gruppen && g.nurPlan |  |
| `material-baustelle-bilanz-chips` | MaterialBaustellen.jsx:282 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | !(!gruppen.length) && je Element von gruppen |  |
| `material-sammel-rueckgabe-baustelle` | MaterialBaustellen.jsx:292 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | !(!gruppen.length) && je Element von gruppen && darfSchreiben && g.positionenOffen > 0 |  |
| `material-sammel-ausgabe-baustelle` | MaterialBaustellen.jsx:295 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | !(!gruppen.length) && je Element von gruppen && darfSchreiben |  |
| `material-baustelle-bilanz` | MaterialBaustellen.jsx:299 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | !(!gruppen.length) && je Element von gruppen && istAuf && (bil.fehlt.length + bil.defekt.… |  |
| `material-artikel-zurueck` | MaterialBaustellen.jsx:336 | material › verfolgung › baustellen (MaterialBaustellen) | data-anker |  | !(!gruppen.length) && je Element von gruppen && (istAuf \|\| rueck) && g.positionen.length … |  |
| `material-lage-reutilisation` | MaterialLage.jsx:114 | material › lage (MaterialLage) | data-anker |  |  |  |
| `material-lage-cout-pour-rien` | MaterialLage.jsx:144 | material › lage (MaterialLage) | data-anker |  |  |  |
| `mlv-zst-${zustand}` → mlv-zst-geplant, mlv-zst-reserviert, mlv-zst-ausgegeben, mlv-zst-angekommen, mlv-zst-benutzt, mlv-zst-zurueck, mlv-zst-verloren | MaterialLageVerbrauch.jsx:63 | material › lage (MaterialLageVerbrauch) | data-anker | oui | !(!zustand) |  |
| `mlv-herkunft-${zeile.schluessel}` | MaterialLageVerbrauch.jsx:75 | material › lage (MaterialLageVerbrauch) | data-anker | oui | !(!liste.length) |  |
| `mlv-ist-${zeile.schluessel}` | MaterialLageVerbrauch.jsx:109 | material › lage (MaterialLageVerbrauch) | data-anker | oui | w.bestaetigt |  |
| `mlv-ist-offen-${zeile.schluessel}` | MaterialLageVerbrauch.jsx:112 | material › lage (MaterialLageVerbrauch) | data-anker | oui | !(w.bestaetigt) |  |
| `mlv-einheit-konflikt-${zeile.schluessel}` | MaterialLageVerbrauch.jsx:139 | material › lage (MaterialLageVerbrauch) | data-anker | oui | !(!p) && p.einheitKonflikt |  |
| `mlv-widerrufen-${zeile.schluessel}` | MaterialLageVerbrauch.jsx:144 | material › lage (MaterialLageVerbrauch) | data-anker | oui | !(!p) && zeile.widerrufen |  |
| `mlv-verbrauchsart-${zeile.schluessel}` | MaterialLageVerbrauch.jsx:158 | material › lage (MaterialLageVerbrauch) | data-anker | oui |  |  |
| `mlv` | MaterialLageVerbrauch.jsx:251 | material › lage (MaterialLageVerbrauch) | data-anker |  |  |  |
| `mlv-kopf` | MaterialLageVerbrauch.jsx:252 | material › lage (MaterialLageVerbrauch) | data-anker |  |  |  |
| `mlv-kopf-schicht` | MaterialLageVerbrauch.jsx:254 | material › lage (MaterialLageVerbrauch) | data-anker |  |  |  |
| `mlv-kopf-storniert` | MaterialLageVerbrauch.jsx:259 | material › lage (MaterialLageVerbrauch) | data-anker |  | storniert |  |
| `mlv-kopf-scans` | MaterialLageVerbrauch.jsx:264 | material › lage (MaterialLageVerbrauch) | data-anker |  | bilanz.zusammengefasst.length > 0 |  |
| `mlv-fehler` | MaterialLageVerbrauch.jsx:272 | material › lage (MaterialLageVerbrauch) | data-anker |  | fehler |  |
| `mlv-leer` | MaterialLageVerbrauch.jsx:276 | material › lage (MaterialLageVerbrauch) | data-anker |  | !bilanz.zeilen.length |  |
| `mlv-tbl-wrap` | MaterialLageVerbrauch.jsx:283 | material › lage (MaterialLageVerbrauch) | data-anker |  | bilanz.zeilen.length > 0 |  |
| `mlv-tbl` | MaterialLageVerbrauch.jsx:284 | material › lage (MaterialLageVerbrauch) | data-anker |  | bilanz.zeilen.length > 0 |  |
| `mlv-zeile-${z.schluessel}` | MaterialLageVerbrauch.jsx:300 | material › lage (MaterialLageVerbrauch) | data-anker | oui | bilanz.zeilen.length > 0 && je Element von bilanz.zeilen |  |
| `mlv-pile` | MaterialLageVerbrauch.jsx:330 | material › lage (MaterialLageVerbrauch) | data-anker |  | bilanz.zeilen.length > 0 |  |
| `mlv-fiche-${z.schluessel}` | MaterialLageVerbrauch.jsx:333 | material › lage (MaterialLageVerbrauch) | data-anker | oui | bilanz.zeilen.length > 0 && je Element von bilanz.zeilen |  |
| `mlv-storno-vorschau` | MaterialLageVerbrauch.jsx:363 | material › lage (MaterialLageVerbrauch) | data-anker |  | !storniert && wirkung.widerrufen.length > 0 |  |
| `mlv-gesperrt` | MaterialLageVerbrauch.jsx:370 | material › lage (MaterialLageVerbrauch) | data-anker |  | lesen |  |
| `mlv-neu` | MaterialLageVerbrauch.jsx:374 | material › lage (MaterialLageVerbrauch) | data-anker |  | !(lesen) |  |
| `mlv-neu-artikel` | MaterialLageVerbrauch.jsx:375 | material › lage (MaterialLageVerbrauch) | data-anker |  | !(lesen) |  |
| `mlv-neu-menge` | MaterialLageVerbrauch.jsx:386 | material › lage (MaterialLageVerbrauch) | data-anker |  | !(lesen) |  |
| `mlv-neu-buchen` | MaterialLageVerbrauch.jsx:399 | material › lage (MaterialLageVerbrauch) | data-anker |  | !(lesen) |  |
| `mlv-verbrauch-wrap` | MaterialLageVerbrauch.jsx:412 | material › lage (MaterialLageVerbrauch) | data-anker |  | verbrauchZeilen.length > 0 |  |
| `mlv-verbrauch-tbl` | MaterialLageVerbrauch.jsx:413 | material › lage (MaterialLageVerbrauch) | data-anker |  | verbrauchZeilen.length > 0 |  |
| `mlv-verbrauch-${v.id}` | MaterialLageVerbrauch.jsx:425 | material › lage (MaterialLageVerbrauch) | data-anker | oui | verbrauchZeilen.length > 0 && je Element von verbrauchZeilen |  |
| `mlv-verbrauch-storno-${v.id}` | MaterialLageVerbrauch.jsx:429 | material › lage (MaterialLageVerbrauch) | data-anker | oui | verbrauchZeilen.length > 0 && je Element von verbrauchZeilen && v.storniert |  |
| `mlv-storno-ok-${v.id}` | MaterialLageVerbrauch.jsx:448 | material › lage (MaterialLageVerbrauch) | data-anker | oui | verbrauchZeilen.length > 0 && je Element von verbrauchZeilen && !v.storniert && !lesen &&… |  |
| `mlv-storno-${v.id}` | MaterialLageVerbrauch.jsx:459 | material › lage (MaterialLageVerbrauch) | data-anker | oui | verbrauchZeilen.length > 0 && je Element von verbrauchZeilen && !v.storniert && !lesen &&… |  |
| `ma-material-scan` | MaterialMaBereich.jsx:201 | ma:material (MaterialMaBereich) | data-anker |  |  | MAAPP |
| `material.kopf` | MaterialModulKopf.jsx:19 | material (MaterialModulKopf) | abgeleitet |  |  |  |
| `material.kopf-rueckgaben` | MaterialModulKopf.jsx:22 | material (MaterialModulKopf) | objekt-prop |  | pruef > 0 |  |
| `material.kopf-engpass` | MaterialModulKopf.jsx:23 | material (MaterialModulKopf) | objekt-prop |  | knapp > 0 |  |
| `material.kopf-qr` | MaterialModulKopf.jsx:24 | material (MaterialModulKopf) | objekt-prop |  |  |  |
| `material.bereiche` | MaterialModulKopf.jsx:26 | material (MaterialModulKopf) | abgeleitet |  |  |  |
| `material.bereich-${b.id}` → material.bereich-planung, material.bereich-lager, material.bereich-analyse, material.bereich-verfolgung | MaterialModulKopf.jsx:26 | material (MaterialModulKopf) | abgeleitet | oui |  |  |
| `material.kamera-fehler` | MaterialScan.jsx:131 | material › verfolgung / ma:material (MaterialScan) | data-anker |  | hatDetector && kameraFehler |  |
| `material.kamera-code` | MaterialScan.jsx:133 | material › verfolgung / ma:material (MaterialScan) | data-anker |  | hatDetector && kameraFehler && kameraFehler.code |  |
| `mat-verbrauchsart-ungelesen` | MaterialVerbrauchsart.jsx:58 | material › lager (MaterialVerbrauchsart) | data-anker |  | !istFiche(artikel) |  |
| `mat-verbrauchsart-${artikel.id}` | MaterialVerbrauchsart.jsx:95 | material › lager (MaterialVerbrauchsart) | data-anker | oui | !(!istFiche(artikel)) |  |
| `mat-verbrauchsart-${artikel.id}-wahl` | MaterialVerbrauchsart.jsx:101 | material › lager (MaterialVerbrauchsart) | data-anker | oui | !(!istFiche(artikel)) && !(lesen \|\| !onSetzen) |  |
| `mat-verbrauchsart-${artikel.id}-wahl.blatt` | MaterialVerbrauchsart.jsx:101 | material › lager (MaterialVerbrauchsart) | abgeleitet | oui | !(!istFiche(artikel)) && !(lesen \|\| !onSetzen) |  |
| `mat-verbrauchsart-${artikel.id}-offen` | MaterialVerbrauchsart.jsx:109 | material › lager (MaterialVerbrauchsart) | data-anker | oui | !(!istFiche(artikel)) && art == null \|\| hinweis && art == null |  |
| `mat-verbrauchsart-${artikel.id}-ausgebucht` | MaterialVerbrauchsart.jsx:114 | material › lager (MaterialVerbrauchsart) | data-anker | oui | !(!istFiche(artikel)) && ausgebucht > 0 |  |
| `mat-verbrauchsart-${artikel.id}-fehler` | MaterialVerbrauchsart.jsx:116 | material › lager (MaterialVerbrauchsart) | data-anker | oui | !(!istFiche(artikel)) && fehler |  |
| `material-qr.kopf` | MaterialVerfolgung.jsx:829 | material › verfolgung / matverfolgung (MaterialVerfolgung) | abgeleitet |  | !eingebettet |  |
| `material-qr.kopf-pruefung` | MaterialVerfolgung.jsx:829 | material › verfolgung / matverfolgung (MaterialVerfolgung) | objekt-prop |  | !eingebettet && offenePruefungen.length > 0 |  |
| `material-qr.kopf-vorschlaege` | MaterialVerfolgung.jsx:829 | material › verfolgung / matverfolgung (MaterialVerfolgung) | objekt-prop |  | !eingebettet && vorschlaege.length > 0 |  |
| `material-qr.bereiche` | MaterialVerfolgung.jsx:829 | material › verfolgung / matverfolgung (MaterialVerfolgung) | abgeleitet |  | !eingebettet |  |
| `material-qr.bereich-${b.id}` → material-qr.bereich-ueberblick, material-qr.bereich-pruefen, material-qr.bereich-archiv | MaterialVerfolgung.jsx:829 | material › verfolgung / matverfolgung (MaterialVerfolgung) | abgeleitet | oui | !eingebettet |  |
| `material-rueckgabe-ohne-ausgabe` | MaterialVerfolgung.jsx:830 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | (kz.ohneAusgabe \|\| []).length > 0 |  |
| `material-qr-scannen` | MaterialVerfolgung.jsx:831 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  |  |  |
| `material.verfolgung-tab-${k}` → material.verfolgung-tab-uebersicht, material.verfolgung-tab-pruefung, material.verfolgung-tab-vorschlaege, material.verfolgung-tab-bericht, material.verfolgung-tab-journal, material.verfolgung-tab-artikel | MaterialVerfolgung.jsx:833 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker | oui | je Element von TABS |  |
| `material-kpi-${k.id}` → material-kpi-artikel, material-kpi-baustellen, material-kpi-menge, material-kpi-ueberfaellig | MaterialVerfolgung.jsx:841 | material › verfolgung / matverfolgung (MaterialVerfolgung) | prop:anker | oui | tab === "uebersicht" && je Element von verfolgungKpiKacheln(kz, C) |  |
| `material-rueckgaben-offen` | MaterialVerfolgung.jsx:896 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "uebersicht" |  |
| `material-sammel-rueckgabe` | MaterialVerfolgung.jsx:1000 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "uebersicht" && sammelOrt && sammelPositionen.length > 0 |  |
| `material.material.ausgabe-stornieren` | MaterialVerfolgung.jsx:1078 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "uebersicht" && !(!offen.length) && je Element von offen |  |
| `material-transferieren` | MaterialVerfolgung.jsx:1083 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "uebersicht" && !(!offen.length) && je Element von offen |  |
| `material-rueckgabe-freigeben` | MaterialVerfolgung.jsx:1163 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "pruefung" && !(!offenePruefungen.length) && je Element von offenePruefungen && d… |  |
| `material-rueckgabe-ablehnen-grund` | MaterialVerfolgung.jsx:1176 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "pruefung" && !(!offenePruefungen.length) && je Element von offenePruefungen && d… |  |
| `material-rueckgabe-ablehnen` | MaterialVerfolgung.jsx:1179 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "pruefung" && !(!offenePruefungen.length) && je Element von offenePruefungen && d… |  |
| `material.material.rueckgabe-neu-entscheiden` | MaterialVerfolgung.jsx:1217 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "pruefung" && entschiedeneRueckgaben.length > 0 && je Element von entschiedeneRue… |  |
| `chefin-material-admin` | MaterialVerfolgung.jsx:1277 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && admin |  |
| `material.journal.liste` | MaterialVerfolgung.jsx:1281 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) |  |
| `material-mitarbeiter-entfernt` | MaterialVerfolgung.jsx:1285 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && b.austrittOffen |  |
| `material.material.fehlschlag-verbuchen` | MaterialVerfolgung.jsx:1412 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && uebergabeNochUnterwe… |  |
| `material.material.fehlschlag-aufheben` | MaterialVerfolgung.jsx:1474 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && (admin \|\| darfStorno… |  |
| `material.material.bewegung-menge-korrigieren` | MaterialVerfolgung.jsx:1560 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && darfIchSchreiben && … |  |
| `material.material.storno-aufheben` | MaterialVerfolgung.jsx:1563 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && darfIchSchreiben && … |  |
| `material.material.annahme-korrigieren` | MaterialVerfolgung.jsx:1567 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && darfIchSchreiben && … |  |
| `material.material.annahme-korrigieren` | MaterialVerfolgung.jsx:1570 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && darfIchSchreiben && … |  |
| `material.material.annahme-korrigieren` | MaterialVerfolgung.jsx:1573 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && darfIchSchreiben && … |  |
| `material-verlust-melden` | MaterialVerfolgung.jsx:1576 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && darfIchSchreiben && … |  |
| `material-schaden-melden` | MaterialVerfolgung.jsx:1578 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && darfIchSchreiben && … |  |
| `material.material.bewegung-loeschen` | MaterialVerfolgung.jsx:1581 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "journal" && !(!journal.length) && je Element von journal && admin \|\| darfStorno |  |
| `material-etiketten-qr-einzel` | MaterialVerfolgung.jsx:1613 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "artikel" |  |
| `material-ausgeben-direkt` | MaterialVerfolgung.jsx:1651 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | tab === "artikel" && !(!liste.length) && je Element von liste |  |
| `material.qr-neu` | MaterialVerfolgung.jsx:1762 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | !frage |  |
| `material.qr-neu-frage` | MaterialVerfolgung.jsx:1766 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | !(!frage) |  |
| `material.qr-neu-ja` | MaterialVerfolgung.jsx:1768 | material › verfolgung / matverfolgung (MaterialVerfolgung) | data-anker |  | !(!frage) |  |
| `material-radar-planliste` | MaterialVorschlaege.jsx:172 | material › verfolgung › vorschlaege (MaterialVorschlaege) | data-anker |  | !(!vorschlaege.length) && je Element von vorschlaege && v.baustelle |  |
| `erfahrung.wirt` | MaterialVorschlaege.jsx:198 | material › verfolgung › vorschlaege (MaterialVorschlaege) | data-anker |  | !(!vorschlaege.length) && je Element von vorschlaege && v.typ === "ausgeben_geplant" | LN |
| `material-vorschlaege-radar` | MaterialVorschlaege.jsx:214 | material › verfolgung › vorschlaege (MaterialVorschlaege) | data-anker |  | !(!vorschlaege.length) && je Element von vorschlaege |  |

## Ancres id (sélecteur #id)

| id | Fichier:ligne | Élément |
|---|---|---|
| `mat-empfaenger` | MaterialAktionSheet.jsx:307 | <datalist> Empfänger (Ausgabe) |
| `mat-transfer-ziele` | MaterialVerfolgung.jsx:242 | <datalist> Transfer-Ziele |
| `mat-sammel-ziele` | MaterialVerfolgung.jsx:961 | <datalist> Sammel-Rückgabe Ziele |
| `ma-mat-baustellen` | MaterialMaBereich.jsx:623 | <datalist> Baustellen (MA) |
| `material-stammdaten-${bi}` | App.jsx:15696 | <datalist> Artikel der Baustelle (MaterialView › woche) |

## Recettes d'écran

| Recette | Écran | Ancres (absentes en gras) | Autres attributs de sélecteur | Tout présent |
|---|---|---|---|---|
| `rz-mat-ausgabe` | matverfolgung | `material.verfolgung-tab-artikel`, `material-ausgeben-direkt`, `material.ausgabe-starten`, `material.ausgabe.baustelle`, `material.ausgabe.menge`, `material.ausgabe.empfaenger`, `material.ausgabe-buchen`, `material.draussen` | `data-artikel`, `data-baustelle` | oui |
| `tor-materialRepository-annahmeKorrigieren` | matverfolgung | `material.verfolgung-tab-journal`, `material.journal.liste`, `material.material.annahme-korrigieren` | `data-material-key`, `data-wert`, `aria-label` | oui |
| `tor-materialRepository-ausgabeStornieren` | matverfolgung | `material.verfolgung-tab-journal`, `material.journal.liste` | `data-material-key`, `title`, `aria-label` | oui |
| `tor-materialRepository-bewegungLoeschen` | matverfolgung | `material.verfolgung-tab-journal`, `material.journal.liste`, `material.material.bewegung-loeschen` | `data-material-key`, `aria-label` | oui |
| `tor-materialRepository-bewegungMengeKorrigieren` | matverfolgung | `material.verfolgung-tab-journal`, `material.journal.liste`, `material.material.bewegung-menge-korrigieren` | `data-material-key`, `aria-label` | oui |
| `tor-materialRepository-bewegungenLeeren` | matverfolgung | `material.verfolgung-tab-journal`, `chefin-material-admin` | `aria-label` | oui |
| `tor-materialRepository-fehlschlagAufheben` | matverfolgung | `material.verfolgung-tab-journal`, `material.journal.liste`, `material.material.fehlschlag-aufheben` | `data-material-key`, `aria-label` | oui |
| `tor-materialRepository-fehlschlagVerbuchen` | matverfolgung | `material.verfolgung-tab-journal`, `material.journal.liste`, `material.material.fehlschlag-verbuchen` | `data-material-key`, `aria-label` | oui |
| `tor-materialRepository-inventarLoeschen` | material | `mat-volet-bestand`, `mat.inventar`, `mat-verbrauchsart-${eingabe.id}` | `aria-label` | oui |
| `tor-materialRepository-inventarSpeichern` | material | `mat-volet-bestand`, `mat.inventar` |  | oui |
| `tor-materialRepository-rueckgabeNeuEntscheiden` | matverfolgung | `material.verfolgung-tab-pruefung`, `material.material.rueckgabe-neu-entscheiden` | `data-material-key`, `aria-label` | oui |
| `tor-materialRepository-stornoAufheben` | matverfolgung | `material.verfolgung-tab-journal`, `material.journal.liste`, `material.material.storno-aufheben` | `data-material-key`, `aria-label` | oui |
| `tor-materialRepository-verbrauchsartSetzen` | material | `mat-volet-bestand`, `mat-verbrauchsart-${eingabe.id}-wahl` |  | oui |

## Drehbuch — lectures par ancre (top 40 sur 64)

| Ancre | Lectures | Présente | Relevée ici | Comment |
|---|---|---|---|---|
| `material-rueckgabe-radar` | 46 | **non** |  |  |
| `mitarbeiter-material-uebergabe` | 30 | **non** |  |  |
| `material.journal.liste` | 29 | oui | oui | releve |
| `material` | 27 | **non** |  |  |
| `material-journal-supprimer-ligne` | 16 | **non** |  |  |
| `material-nachbestell-radar` | 16 | **non** |  |  |
| `mat.inventar` | 14 | oui | oui | releve |
| `material-vorschlaege-radar` | 14 | oui | oui | releve |
| `material-ma-mein-verlauf` | 13 | **non** |  |  |
| `material-rueckgabe-freigeben` | 13 | oui | oui | releve |
| `material-nicht-angekommen` | 12 | **non** |  |  |
| `material-ausgeben-direkt` | 11 | oui | oui | releve |
| `material-verlust-melden` | 11 | oui | oui | releve |
| `material-fehlschlag-aufheben` | 9 | **non** |  |  |
| `material-menge-korrigieren` | 9 | **non** |  |  |
| `material-storno-position` | 9 | **non** |  |  |
| `material-transferieren` | 9 | oui | oui | releve |
| `material-storno-aufheben` | 8 | **non** |  |  |
| `schale-glocke` | 8 | oui |  | code src/modules/notifications/components/NotificationBell.jsx:235 |
| `material-artikel-anlegen` | 7 | **non** |  |  |
| `material-artikel-supprimer` | 7 | **non** |  |  |
| `material-etiketten-qr-einzel` | 7 | oui | oui | releve |
| `material-rueckgabe-decision-changer` | 7 | **non** |  |  |
| `material.baustellen-qr` | 7 | oui | oui | releve |
| `material.baustellen-qr-sperren` | 7 | oui | oui | releve |
| `mitarbeiter-material-zurueck` | 7 | **non** |  |  |
| `mat.rueckgabe-radar` | 6 | oui | oui | releve |
| `material-qr-scannen` | 6 | oui | oui | releve |
| `mlv-neu-buchen` | 6 | oui | oui | releve |
| `material-lage-cout-pour-rien` | 5 | oui | oui | releve |
| `matverfolgung` | 5 | **non** |  |  |
| `hoch474-material` | 4 | **non** |  |  |
| `hoch474-matverfolgung` | 4 | **non** |  |  |
| `material-engpass-avant-einsatz` | 4 | oui | oui | releve |
| `material-lage-bestandslage` | 4 | **non** |  |  |
| `material-ma-uebergabe-bestaetigen` | 4 | **non** |  |  |
| `material-verlauf-filtrable` | 4 | **non** |  |  |
| `mlv` | 4 | oui | oui | releve |
| `ma-material-scan` | 3 | oui | oui | releve |
| `material-ma-rueckgabe-einreichen` | 3 | **non** |  |  |

## Absentes à 40211a70b

| Ancre | Citations | Cité par | Écrans | Remarque |
|---|---|---|---|---|
| `material-rueckgabe-radar` | 49 | drehbuch.lesen 46, drehbuch.rezept 3 | matverfolgung 23, ma-tab:material 23 | aussi dans fehlend de MAAPP-AVANT |
| `mitarbeiter-material-uebergabe` | 38 | drehbuch.lesen 30, drehbuch.rezept 8 | ma-tab:material 22, ma:material 8 | aussi dans fehlend de MAAPP-AVANT |
| `material` | 27 | drehbuch.lesen 27 | material 27 | nom de vue cité comme ancre (aucun data-anker de ce nom) |
| `material-nachbestell-radar` | 19 | drehbuch.lesen 16, drehbuch.rezept 3 | ma-tab:material 16 | aussi dans fehlend de MAAPP-AVANT |
| `material-journal-supprimer-ligne` | 17 | drehbuch.lesen 16, drehbuch.rezept 1 | matverfolgung 16 |  |
| `material-nicht-angekommen` | 16 | drehbuch.lesen 12, drehbuch.rezept 4 | matverfolgung 12 | aussi dans fehlend de MAAPP-AVANT |
| `mitarbeiter-material-zurueck` | 15 | drehbuch.lesen 7, drehbuch.rezept 8 | ma:material 7 | aussi dans fehlend de MAAPP-AVANT |
| `material-ma-mein-verlauf` | 14 | drehbuch.lesen 13, drehbuch.rezept 1 | ma-tab:material 8, ma:material 5 | aussi dans fehlend de MAAPP-AVANT |
| `material-fehlschlag-aufheben` | 10 | drehbuch.lesen 9, drehbuch.rezept 1 | matverfolgung 9 |  |
| `material-menge-korrigieren` | 10 | drehbuch.lesen 9, drehbuch.rezept 1 | matverfolgung 9 |  |
| `material-storno-position` | 10 | drehbuch.lesen 9, drehbuch.rezept 1 | matverfolgung 9 |  |
| `material-storno-aufheben` | 9 | drehbuch.lesen 8, drehbuch.rezept 1 | matverfolgung 8 |  |
| `material-artikel-anlegen` | 8 | drehbuch.lesen 7, drehbuch.rezept 1 | material 6, ma-tab:material 1 | aussi dans fehlend de MAAPP-AVANT |
| `material-artikel-supprimer` | 8 | drehbuch.lesen 7, drehbuch.rezept 1 | material 7 |  |
| `material-rueckgabe-decision-changer` | 8 | drehbuch.lesen 7, drehbuch.rezept 1 | matverfolgung 7 |  |
| `material-ma-uebergabe-bestaetigen` | 6 | drehbuch.lesen 4, drehbuch.rezept 2 | ma-tab:material 4 | aussi dans fehlend de MAAPP-AVANT |
| `hoch474-material` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | material 3, telefon-hochformat-474 1 | capture format téléphone 474 px, pas une ancre DOM |
| `hoch474-matverfolgung` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | matverfolgung 3, telefon-hochformat-474 1 | capture format téléphone 474 px, pas une ancre DOM |
| `material-lage-bestandslage` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | ma-tab:material 4 | aussi dans fehlend de MAAPP-AVANT |
| `material-ma-rueckgabe-einreichen` | 5 | drehbuch.lesen 3, drehbuch.rezept 2 | ma-tab:material 3 | aussi dans fehlend de MAAPP-AVANT |
| `material-verlauf-filtrable` | 5 | drehbuch.lesen 4, drehbuch.rezept 1 | ma-tab:material 3, matverfolgung 1 | aussi dans fehlend de MAAPP-AVANT |
| `material-woche-position-editer` | 5 | drehbuch.lesen 1, drehbuch.rezept 4 | ma-tab:material 1 | aussi dans fehlend de MAAPP-AVANT |
| `matverfolgung` | 5 | drehbuch.lesen 5 | matverfolgung 5 | nom de vue cité comme ancre (aucun data-anker de ce nom) |
| `material-ma-mitnehmen` | 4 | drehbuch.lesen 2, drehbuch.rezept 2 | ma-tab:material 2 | aussi dans fehlend de MAAPP-AVANT |
| `material-message-equipe-jour` | 4 | drehbuch.lesen 1, drehbuch.rezept 3 | ma-tab:material 1 | aussi dans fehlend de MAAPP-AVANT |
| `material-annahme-korrigieren` | 3 | drehbuch.lesen 2, drehbuch.rezept 1 | matverfolgung 2 |  |
| `material-kaskade-storno` | 3 | drehbuch.lesen 2, drehbuch.rezept 1 | ma-tab:material 2 | aussi dans fehlend de MAAPP-AVANT |
| `hoch474-ma-material` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | ma-tab:material 1 | capture format téléphone 474 px, pas une ancre DOM; aussi dans fehlend de MAAPP-AVANT |
| `material-bedarf-historie` | 2 | drehbuch.lesen 1, drehbuch.rezept 1 | ma-tab:material 1 | aussi dans fehlend de MAAPP-AVANT |
| `material-artikel-modifier` | 1 | drehbuch.rezept 1 |  |  |
| `material-ausgeben-depot` | 1 | drehbuch.rezept 1 |  |  |
| `material-aushang-publier` | 1 | drehbuch.rezept 1 |  | aussi absente du relevé KOMMUNIKATION (Aushang) |
| `material-zuruecknehmen-direkt` | 1 | drehbuch.rezept 1 |  |  |

## Ancres apparentées hors périmètre (info)

- `wochenplan.material.status` — Wochenplan (DISPO-AVANT) (8 lectures schirm « plan (Material) »)
- `wochenplan.material` — Wochenplan (DISPO-AVANT) (1 lecture schirm « wochenplan-material »)
- `wochenplan.material.*, nw-material-*, k2-material-*, einsatzleiter-plan-material-auto` — Wochenplan / Nachweis (DISPO-AVANT)
- `sakra-mappe-material-*` — MA-App Sakra-Mappe (MAAPP-AVANT)
- `ma-schicht-material` — MA-App Schicht (MAAPP-AVANT)
- `ma-tab-material (barre d'onglets MA, App.jsx:19915)` — MAAPP / COQUE
- `fuhrpark-qr-selfservice-ma, fuhrpark-qr-drucken` — QR Fuhrpark (FUHRPARK-AVANT)
- `material-kachel / GfCockpit, GlobalSearch, MaSearch, BaustellenPostfach (lisent le magasin material sans ancre material)` — KOORDINATION / COQUE / DATEIEN

Les absentes se répartissent en : noms de vue cités comme ancre (`material`, `matverfolgung`) ; captures `hoch474-*` (format téléphone, aucun `data-anker`) ; ancres du registre de campagne VT2609 jamais posées dans le DOM ou renommées depuis (`material-rueckgabe-radar` → réel `mat.rueckgabe-radar`, `material-nachbestell-radar` → `mat.nachbestellen`, `material-menge-korrigieren` → `material.material.bewegung-menge-korrigieren`, `material-storno-aufheben` → `material.material.storno-aufheben`, `material-fehlschlag-aufheben` → `material.material.fehlschlag-aufheben`, `material-annahme-korrigieren` → `material.material.annahme-korrigieren`, `material-rueckgabe-decision-changer` → `material.material.rueckgabe-neu-entscheiden`, `material-journal-supprimer-ligne` → `material.material.bewegung-loeschen`, `material-storno-position` → `material.material.ausgabe-stornieren` : correspondances indicatives, non résolues par ANKER-RESOLUTION-LAUF3) ; côté MA-App (`mitarbeiter-material-*`, `material-ma-*`) aucune de ces ancres n'existe : MaterialMaBereich ne porte que `ma-material-scan`. Aucune des recettes d'écran du domaine n'en dépend : toutes sont `alleVorhanden: true`.
