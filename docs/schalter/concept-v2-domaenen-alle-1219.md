# concept:v2_domaenen_alle_1219

**Profil** : Disposition, Einsatzleitung, Bauleitung, Geschäftsführung (Büroprofile mit Recht „Plan“) — im V2-Quellenband unter den Quellen eine Zeile je Bereich (Personal, Fahrzeug, Unterkunft, Material, Büro): was die V2 geprüft hat und daneben die Antwort der V1. Ein Mitarbeiterkonto sieht den Quellenband nicht (unverändert).

**Clé** : `read_from["concept:v2_domaenen_alle_1219"]` = "an" (AUS par défaut), client seulement. N'agit qu'avec `concept:v2_echte_daten_1217` (le chemin réel n'est calculé que là).
**Empfehlung: an** — après la pose et la relecture des cinq lignes sur une semaine réelle (ordre COORD) ; même moment que `concept:v2_echte_daten_1217` (LISTE-RESTE §B : « echte_daten seulement après R5 »).

**Rückweg** : clé absente, illisible ou ≠ "an" → `fehlDomaenen()` rend `["personal"]`, `ungeleseneDomaenen()` rend `[]`, `weltOhneIds()` rend le même objet, `artikelErsatz()` rend `null`, `domaenenUebersicht()` rend `null`, `v2Lage` n'a pas de champ `domaenen`, `DomaenenZeilen` n'est jamais monté : l'app est identique à l'octet (banc `src/modules/v2/anschluss/__tests__/domaenen-alle-1219.test.jsx` ①, avant CALCULÉ au moment du banc : l'arbre testé moins les blocs du lot, liste fermée `_domaenenAlleLot.js` ; aucun sha ni fixture figée ; contre-épreuve ②). Aucun serveur, aucune écriture, aucune migration, aucune paie.

**Ce que fait la clé AN** (K-R5, Lot A restant, étude-1 E1-011/042/052/168, LISTE-RESTE §B « R5 ») :
- ① les sources manquantes annoncées (Lage `kopf.fehlend`, Wochenplan, Vergleich, Doppelbelegungen, Krise « Quelle nicht gelesen ») couvrent les cinq domaines : Fahrzeuge, Fahrzeug-Zuordnungen, Unterkünfte, Material, Material-Bewegungen, Vertretungsplan (avant : le personnel seul) ;
- ② une Schicht dont un domaine n'est **pas lu** (Fahrzeuge / Unterkünfte / Material « nicht gelesen ») ne peut plus être « bereit » : « zu bestätigen · Daten fehlen: … » (règle 1 du contrat). Une source lue sans besoin enregistré (« kein Fahrzeug für dieses Team zugeordnet », « keine Unterkunft … erfasst », « kein Material im Kasten ») ne bloque pas. Jamais de montée : « nicht möglich » reste « nicht möglich ». **Mêmes ids de verdict** (banc ③) ;
- ③ une ligne par domaine : « V2: n von N Schichten geprüft · x bereit, y zu bestätigen, z nicht möglich · ohne Prüfung: … » ou « V2: nicht gelesen (…) », et à côté la réponse V1 du module, tirée de ce que la lecture a déjà : Personal = Machbarkeit (`wochePruefen`), Fahrzeug = règle TÜV du Fuhrpark (`fahrzeugNutzungssperre`), Unterkunft = maisons actives, Material = articles hors stock (`artikelStand`), Büro = fonctions du Vertretungsplan. Donnée ou outil absent → « nicht gelesen », jamais 0 ;
- ④ aucun id technique dans un texte : véhicule sans Kennzeichen → « ein Fahrzeug », maison sans nom → « eine Unterkunft », article sans nom → « ein Artikel » (AUS : l'id fuit, ex. « F1: Fahrzeug in der Werkstatt », « Artikel A1 » — constaté sur l'essai).
- ⑤ (K-R5b) l'identité de chaque moyen dans le verdict de la Schicht (même id) : « Fahrzeug: eingesetzt XX-1 », « Unterkunft: eingesetzt Haus Ost (2 Personennächte) », « Material: eingesetzt Funkgerät × 1 » — tirés des attributions du calcul commun (`gesamtPruefen` zuteilungen), noms nettoyés (jamais un id) ;
- ⑥ (K-R5b) filtre par profil : ces motifs portent le préfixe de leur domaine, donc `sicht.js textFuer` les réduit à « Fahrzeug: nicht freigegeben » sans le droit du Verlauf du domaine ; les lignes par domaine du bandeau aussi (« nicht freigegeben », ni chiffre ni V1) ; aucun profil : rien ;
- ⑦ (K-R5b) V1 Unterkunft : maisons actives ET leurs lits (`unterkunft/logic.js bettenListe`, la règle du module) ; sous la clé, les deux anciennes lignes du bandeau (« Fahrzeug: x von y … » et « V1 (Machbarkeit) ») cèdent la place aux cinq lignes (elles y figurent).
Bancs : `domaenen-alle-1219.test.jsx` (jsdom, 18 cas) et `domaenen-alle-1219-chromium.test.js` (390/1280, clair/sombre ; AUS : aucune ligne, aucun « eingesetzt »).

**Fichiers** : `src/modules/v2/anschluss/domaenenAlle1219.js` (nouveau), `DomaenenZeilen1219.jsx` (nouveau) ; lignes complétées dans `echt.js` (3 × `fehlDomaenen()`, clé du cache), `lage.js` (`fehlDomaenen()`, champ `domaenen`), `gesamtEcht.js` (`pflichtDomaenen`, `weltOhneIds`, `fehltName`, `verdiktGesamt` option `mittel`), `echt.js` (`mittelGruende` passé à `verdiktGesamt`), `QuellenBand.jsx` (montage, deux lignes masquées sous la clé). Aucun fichier épinglé, aucun CSS.

**Valeurs par défaut posées (eingestellt)** :
| Valeur | Défaut | Source |
|---|---|---|
| Domaines annoncés | personal, fahrzeug, betten, material, buero | `anschluss/quellen.js DOMAENEN` sans `autonomie` (le Katalog reste « in den Verdikten nicht geprüft ») |
| Domaine non lu qui bloque « bereit » | motif finissant par « nicht gelesen » | `gesamtEcht.js GRUND` (FZ/BETT/MAT_NICHT_GELESEN) ; « Materialplan nicht gelesen » : sources lues, ne bloque pas (dit dans la ligne) |

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne touche la paie ni un projet.
