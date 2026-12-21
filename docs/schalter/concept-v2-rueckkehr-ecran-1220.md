# concept:v2_rueckkehr_ecran_1220 — V2 · Lage · Rückkehr von Fahrzeug und Material, Material je Zeitraum (compte 3, ordre n°70, lot 3, 20.12.2026)

**Clé** : `read_from["concept:v2_rueckkehr_ecran_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/anschluss/rueckkehrEcht1220.js` (`rueckkehrEcranAn()`).

**Profil** : Geschäftsführung und Administrator — wie die vollständige Lage V2 (`concept:v2_ecran_lage_voll_1218`, Profile chefin und master), nur mit den Rechten des Profils (`lageTor.js` → `sicht.js`).
Die Clé ändert nicht, wer die Lage sieht. Ein Mitarbeiter-Konto sieht die Lage nicht.

**Retour** : `audit/RESTE-CONCEPT-1220.tsv`, partie B §16, l. 1219 (16-11), avec l. 1234 et l. 1270 — « pas codé » :
`slotBelegung`, `rueckkehrErkennen` et `mitRueckkehr` n'avaient aucun appelant.

## Pourquoi (concept 16.2 l. 1219, 16.3 l. 1234, 16.7 l. 1270)

« Conditions de terrain : capacités consommées par intervalle et disponibilité après restitution. »
« Créneau de ressource : … temps de remise en service. La somme des quantités réservées ne dépasse pas la capacité admissible au même instant. »
« Ressources : … intervalle, quantité consommée, réservation rapprochée et date de réemploi. »

## Ce que fait la clé AN

Sur les données RÉELLES déjà chargées par la Lage, seulement :
- **Détection** : `rueckkehrErkennen` (sous sa propre clé `concept:v2_ressource_rueckkehr_1219`, an en prod) lit :
  - les véhicules réparés : statut « werkstatt » posé par une panne dont l'Ereignis du Fuhrpark est « erledigt » ;
  - le matériel dehors dont le plan sur sa Baustelle se termine (retour après le dernier jour prévu, plus 1 jour de contrôle et transport).
  Les personnes ne sont PAS traitées par ce lot : aucune absence, aucun motif.
- **Disponibilité après restitution, dans le calcul** : `mitRueckkehr` est appliqué aux entrées des moteurs (`weltAusLesung`,
  gesamtEcht.js), sur une copie. Le véhicule réparé redevient disponible à sa date de réemploi ; les pièces de retour comptent au Lager,
  tenues jusqu'à leur date. Les verdicts de la semaine en tiennent compte.
- **Capacité par intervalle** : par article planifié dans la semaine, `slotBelegung` (audit16.js, B2, appelé avec sa règle explicite) donne
  le pic de pièces liées en même temps, contrôle et transport compris. Le temps de remise en service s'ajoute à la FIN d'un séjour sur une
  Baustelle, pas entre deux jours de suite au même endroit. Capacité = le Bestand lu ; Bestand non lu → « Bestand nicht gelesen ».
- **Lage** : dans la carte « Kennzahlen », un bloc « Rückkehr und Kapazität » en trois parties :
  - « Fahrzeuge » : « XX-1: wieder einsatzbereit ab TT.MM.JJJJ (Reparatur erledigt, Zustand vor Fahrtantritt prüfen) » ou
    « …: in der Werkstatt · Rückkehr nicht gelesen » ;
  - « Material zurück » : « n × Artikel von Baustelle X: wieder verfügbar ab TT.MM.JJJJ (nach Kontrolle und Transport) » ou
    « …: Rückgabe nicht gelesen » ;
  - « Material je Zeitraum » : « Artikel: höchstens p von k gleichzeitig gebunden (mit Kontrolle und Transport) · u zu viel ».
  Une source non lue : « nicht gelesen ». Copie ou simulation : rien.
- Aucun id à l'écran : Kennzeichen ou « ein Fahrzeug », nom de l'article ou « ein Artikel ». Dates TT.MM.JJJJ.
- La clé entre dans la clé du cache de `lauf` (echt.js) : la basculer recalcule.
- Classes existantes seulement : aucun CSS neuf, styles.js inchangé.

**Empfehlung: an** (avec `concept:v2_ressource_rueckkehr_1219`, déjà an). Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## Rückweg

Remettre la clé à « aus » (ou la retirer), avec effet immédiat : `weltMitRueckkehr` rend l'objet lui-même, `stichtag` n'est plus passé,
`v2Lage` ne porte plus `rueckkehr`, `rueckkehrDazu` rend `{}` et `rueckkehrBlock` rend `null`. Le calcul et la Lage sont identiques,
à l'octet (banc ②). Retrait complet : supprimer `anschluss/rueckkehrEcht1220.js`, `lage/RueckkehrBlock.jsx` et cette fiche, retirer la ligne
de `pilot/plan.js` et les compléments de gesamtEcht.js, echt.js, lage.js et des 3 lignes de V2LageVoll.jsx.

## À allumer avec

`concept:v2_ressource_rueckkehr_1219` (la détection), `concept:v2_ecran_lage_1217` + `concept:v2_ecran_lage_voll_1218` (l'hôte),
`concept:v2_echte_daten_1217` (données réelles).

## Fichiers

- `src/modules/v2/anschluss/rueckkehrEcht1220.js` (neuf, pur) : la clé, `rueckkehrErkannt`, `weltMitRueckkehr`, `kapazitaetJeArtikel`, `rueckkehrLage`.
- `src/modules/v2/anschluss/gesamtEcht.js` : option `stichtag` de `weltAusLesung`, passage par `weltMitRueckkehr` (AUS : le même objet).
- `src/modules/v2/anschluss/echt.js` : import ; `stichtag` passé sous la clé ; la clé dans la clé du cache.
- `src/modules/v2/anschluss/lage.js` : import ; `v2Lage` porte `rueckkehr` sous la clé.
- `src/modules/v2/ansicht/lage/RueckkehrBlock.jsx` (neuf) : `rueckkehrDazu`, `rueckkehrBlock`.
- `src/modules/v2/ansicht/lage/V2LageVoll.jsx` : 3 lignes complétées (import, source réelle, carte Kennzahlen). Le fichier garde 157 lignes.
- `src/modules/v2/pilot/plan.js` : 1 ligne.
- Non touchés : `ressourcen/rueckkehr.js` et `audit16.js` (appelés tels quels), fichiers épinglés, styles.js.
  fichenIndex et schalterManifest sont à régénérer au train (scripts C).

## Bancs

`src/modules/v2/anschluss/__tests__/rueckkehr-ecran-1220.test.jsx` :
- ① AN : lignes exactes (véhicule réparé, véhicule sans retour lu, matériel de retour, matériel sans retour lu, pic 5 pour 4) ; entrées des
  moteurs (véhicule disponible à sa date, pièces au Lager, tenue jusqu'au retour) sans écrire dans l'état ; données absentes et clé de
  détection éteinte → « nicht gelesen » ; l'écran sans id ni date ISO ; copie → rien ;
- ② AUS (« aus », « AN », « », lecteur qui lève) = la référence (clé ABSENTE, même processus, aucun git ni fichier) à l'octet : lauf,
  v2Lage, Wochenplan, Vergleich, Krise, l'écran ; identité (toBe) de l'entrée des moteurs ; contre-épreuves.

## Standardwerte

- Contrôle et transport du matériel : 1 jour (`NACHLAUF.material` = 1440 min, fiche `concept-v2-ressource-rueckkehr-1219.md`) ;
  véhicule : 0 (« Zustand vor Fahrtantritt prüfen »).
- Dates TT.MM.JJJJ. Donnée absente : « nicht gelesen ». Jamais 0 inventé.
