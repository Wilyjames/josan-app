# josan:wissen_voll_1213 — Josan voll (Z1, 13.12.2026)

**Ordre de la propriétaire (13.12.2026)** : « le Josan assistant n'est pas complet… il doit être voll… il ne lit pas tout ».
Concept Zwilling 1213, chapitre 7 (Josan-Assistent : « répond sur toute la boucle ») et raccordement 7 (« une seule voix »).

- **AN** : une phrase que les neuf familles d'hier ne reconnaissent pas passe par `lib/assistent/wissen/stellen.js`.
  Josan reconnaît le domaine de l'app nommé (six langues) et l'intention : combien, ouvert, quand, où, qui, risque, heures perdues, aperçu.
  Il vérifie le droit par la vue du menu (`ansichtenVon`), puis lit ce que l'app a déjà chargé :
  - le monde de la file : `fileWelt` ;
  - les données du plan : `welt.data` ;
  - les sources que `useWissenQuellen` lit une fois en lecture seule : `welt.wissen`.

  Sans domaine nommé, « Was ist offen? / Überblick » rassemble tous les domaines du profil. « Was kannst du? » nomme les domaines lisibles.
- **AUS** : le refus « nicht erkannt » d'hier, mot pour mot. Aucun appel de source.
- **Interdits** :
  - aucun montant ni taux de paie, aucune donnée de paie individuelle ; du Lohn, seuls le type d'anomalie et le rôle ;
  - aucune donnée de santé ;
  - aucune écriture : Josan écrit par les Aufträge, après « Ja ».
- **Retour** : `read_from["josan:wissen_voll_1213"]` ≠ « an ».

## Groupe ressourcen

Fichiers : `src/lib/assistent/wissen/gruppe-ressourcen.js`, `src/modules/assistent/wissen/quellen-ressourcen.js`, banc `src/lib/assistent/wissen/__tests__/gruppe-ressourcen-1213.test.js`.

| id | vue (droit) | source |
|---|---|---|
| `fuhrpark_fahrzeuge` | `fzliste` | `wissen.r_fuhrpark` (fuhrparkRepository.uebersicht) |
| `fuhrpark_zuordnung` | `fzzuord` | `wissen.r_fuhrpark` ; `file.fahrzeugBedarf` pour l'aperçu |
| `fuhrpark_tuev` | `fzwartung` | `wissen.r_fuhrpark` (wartungFaellig), repli `file.fahrzeugTuevLaeuftAb` |
| `fuhrpark_anfragen` | `fzpostfach` | `wissen.r_fuhrpark` (fahrzeugAnfragen, pannes) |
| `fuhrpark_fuehrerschein` | `fzfuehrerschein` | `file.fuehrerscheinLaeuftAb` + `wissen.r_fuhrpark.fuehrerscheine` |
| `kraftstoff_anfragen` | `fuel` | `wissen.r_kraftstoff` (leitstand, anfragen seules), repli `file.kraftstoffOffen` |
| `kraftstoff_belege` | `fuel` | `wissen.r_kraftstoff` (belegFehlt), repli `file.belegeFehlen` |
| `kraftstoff_plausibel` | `fuel` | `wissen.r_kraftstoff` (plausibilitaet) : la stufe, jamais le montant |
| `unterkunft_betten` | `unterkunft` | `wissen.r_unterkuenfte` (bettenListe, belegungAm, maUnterkunftAm) |
| `unterkunft_fehlt` | `unterkunft` | `file.unterkunftFehlt` |
| `fahrgemeinschaft` | `fahrgemeinschaft` | `wissen.r_fahrgemeinschaften` (freiePlaetze) + `file.fahrtNachPlanaenderung` |
| `material_bestand` | `material` | `wissen.r_material` (artikelStand) + `file.materialNichtBereit` |
| `material_nachbestellung` | `material` | `wissen.r_material` (bestandNiedrigNotifikationen) |
| `material_ausgabe` | `matverfolgung` | `wissen.r_material` (traegerAnteile = qui tient quoi) + `file.materialRueckgabeUeberfaellig` |
| `dokumente_ablauf` | `dokumente` | `wissen.r_verwaltung` (laeuftAbListe) |
| `dokument_auffaelligkeiten` | `datencenter` | `file.dokumentAuffaelligkeiten` |
| `postfach` | `postfach` | `wissen.r_postfachOffen` (offenePflicht, compteur) + `wissen.r_dateienStatus` + `data.weeks` (postfachBaustellen) |
| `pflicht_vor_einsatz` | `dokumente` | `file.pflichtVorEinsatz` |
| `qualifikationen` | `dokumente` | `wissen.r_verwaltung` (Schein, Prüfungsnachweis) + `file.maNichtPlanbar` (nombre) |
| `stamm_mitarbeiter` | `stamm` | `data.stammdaten.mitarbeiter` : noms et fonctions |
| `stamm_funktionen` | `stamm` | `data.stammdaten` + `wissen.r_verwaltung.maFunktionen` |
| `stamm_baustellen` | `stamm` | `data.weeks` (aktiveBaustellenNamen), noms des `baustellenAdr` |
| `stamm_kunden` | `stamm` | `data.stammdaten.kunden` + clients standard |

- Les grands domaines passent un sous-sujet au lecteur voisin, par exemple « Fahrzeuge … TÜV » ou « Material … nachbestellen ». Le droit du voisin est vérifié de la même façon.
- Un chargeur ne lit que pour un profil qui a la vue du domaine ; sinon il rend `null`.
- Les données de paie ne passent pas : ni les comptes ni les Lohnabzüge du Kraftstoff.
- Les données de santé ne passent pas :
  - les types « medizinisch » sont retirés à la source ;
  - un titre de Pflicht qui laisse lire une donnée de santé devient « vertraulicher Nachweis ».
- Stammdaten : jamais d'adresse, de téléphone ni de date de naissance.
- Hors champ : `modules/geraet`. Il porte les autorisations de l'appareil (caméra, micro), pas du matériel ; l'équipement est lu par Material. L'écran « Speicher » n'est pas lu : il range des fichiers de paie et des certificats d'arrêt de travail.
