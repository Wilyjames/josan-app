# 15 · LE SEMIS DE LA KW45, PRÊT À PARTIR LE JOUR OÙ LA SERRURE TOMBE

Ligne **S1 semis KW45**, branche `sim5-s1-semis-kw45`, 25.10.2026.
Écrit pendant que la serrure tient, pour que la mesure parte **sans
redémarrage** quand Wilfrid aura tranché. Rien ici ne s'exécute avant cette
décision.

**Ce document ne demande rien et ne recommande aucune des deux sorties.** Il
dit seulement : *si* la serrure tombe, voici exactement ce qui se joue, dans
quel ordre, avec quoi, et comment on saura que c'est vrai.

---

## 1. LA SEULE CONDITION DE DÉPART, ET COMMENT LA VÉRIFIER EN 30 SECONDES

Le semis part **si et seulement si** les cinq cessent d'être `GESPERRT`.
Témoin unique, lecture seule, aucun compte à ouvrir d'autre que
`p-rolle-verwaltung` :

```
node docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/kw45-serrure-uebersicht-25-10.mjs
```

Attendu pour partir : dans `matrice.les_cinq`, **aucune ligne ne porte
`GESPERRT`**. Tant qu'une seule le porte, on ne joue pas — et on ne « tente
pas pour voir » : le refus est déjà mesuré, le rejouer n'apprend rien.

⚠ **Ne pas lire ce témoin par `===` sur le nom.** La première cellule vaut
`👤 <nom> <état>`. Le script compare par inclusion ; toute reprise doit faire
pareil (voir `evidence/semis-kw45-serrure-les-cinq/LISEZ-MOI.md`).

---

## 2. CE QUI EST DÉJÀ EN PLACE — ET N'EST DONC PAS À REFAIRE

Mesuré le 25.10, à conserver tel quel :

| objet | état |
|---|---|
| semaine KW45 au plan (`/plan/kw45-2026`) | **existe**, « KW 45 · 02.11-08.11.26 » |
| Baustellen A, B, C (+ D-G) | **existent**, 39 lignes |
| Schicht de A au lundi 02.11 | **existe**, 08:00-16:30, `KUNDE-MUSTER`, `PROJEKT-NR. SIM-A` |
| postes de A lundi | **existent et vides** : `100 SI · Name fehlt`, `150 SA · Name fehlt` |
| Alice Muster, pièce 150 SA Sakra | **déposée et contrôlée**, ✓ 02.11.27 |

**Donc le semis n'a qu'un geste à poser par personne : le NOM dans son poste.**
Pas de Baustelle à créer, pas d'horaire à saisir.

---

## 3. LES CINQ GESTES, DANS L'ORDRE, AU MOT DE LA FIXTURE

`paket/03-FIXTURE-5-MA.json#financial_shifts` :

| ordre | id | nom à écrire | Baustelle | jour | poste | attendu paie |
|---|---|---|---|---|---|---|
| 1 | FIN-A-M01 | Alice Muster | Musterstadt A - déroulement nominal | lu. 02.11 | `150 SA` | 480 min net · 22,00 €/h · 176,00 € |
| 2 | FIN-A-M02 | Benoit Muster | Musterstadt A - déroulement nominal | lu. 02.11 | `100 SI` | 480 · 19,00 · 152,00 |
| 3 | FIN-B-M03 | Cem Muster | Musterstadt B - imprévus | ma. 03.11 | `150 SA` | 480 · 21,00 · 168,00 |
| 4 | FIN-B-M04 | Daria Muster | Musterstadt B - imprévus | ma. 03.11 | `100 SI` | 480 · 18,00 · 144,00 |
| 5 | FIN-C-M05 | Elena Beispiel | Musterstadt C - évolution de commande | me. 04.11 | `150 SA` | 480 · 23,00 · 184,00 |

Tous : 08:00-16:30, 30 min de pause. **Les montants attendus ne se saisissent
pas** — ils se relisent, et un écart entre eux et l'écran est un écart à
rendre, pas une valeur à corriger.

L'instrument existe déjà : `kw45-semis-geste-25-10.mjs` (joue FIN-A-M01 en
entier, avec attente du FAIT et relecture par rechargement). Pour les quatre
autres, changer la constante `CIBLE` — **une passe par salarié, page fraîche**,
jamais cinq d'affilée dans la même page (leçon du §8 du n°14).

---

## 4. UN BLANC À LEVER AVANT LES GESTES 3, 4 ET 5

Les Kästen de **B (mardi)** et **C (mercredi)** se sont ouverts chez moi **sans
aucune ligne de poste**, là où A en porte deux. Je ne l'ai pas donné comme
établi — mes lectures s'enchaînaient dans une même page et je n'ai pas prouvé
que `#k2-detail` montrait la bonne carte.

**À lever en premier, sur page fraîche**, avant de croire que les gestes 3 à 5
sont posables. Deux issues, et elles ne se traitent pas pareil :

- **les postes y sont** → rien à faire, on joue les gestes 3-5 ;
- **les postes n'y sont pas** → alors la Sollbesetzung de B et C est un
  **semis incomplet du chapitre 6**, à compléter (ajouter les postes `150 SA`
  et `100 SI` aux Schichten de B-mardi et C-mercredi) **avant** d'y écrire un
  nom. C'est du semis prescrit, pas une donnée fabriquée : la fixture nomme
  ces postes.

---

## 5. CE QU'ON RELÈVE APRÈS CHAQUE GESTE, ET CE QUI FERME L'ÉTAPE

Par salarié, dans cet ordre :

1. **le bandeau** `.jg-err` / `[role=alert]` — vide, sinon on s'arrête et on
   rend le refus ;
2. **le journal des écritures** — on attend un `plan_woche_schreiben` ; son
   **absence** est le signal du refus silencieux ;
3. **la relecture par rechargement**, en boucle **jusqu'à 480 s** — jamais une
   conclusion sur une durée devinée (l'écriture met 20 à 135 s ; le v3 du 23.10
   s'est trompé en concluant à 2 s) ;
4. **le Kasten** : le titre `Unvollständig` doit perdre `… · Name fehlt` pour
   le poste rempli.

**Ce qui ferme l'étape du semis** : les cinq noms relus après rechargement, et
le bandeau de la semaine qui ne dit plus « 0:00 h geplant · 0/0 bestätigt ».

---

## 6. CE QUI SE DÉBLOQUE DERRIÈRE, ET QUI LE JOUE

Dès **un seul** Einsatz posé à une date **≥ 22.10.2026** (`MINDEST_PFLICHT_AB`,
`src/lib/lohn.js:1281`) — la KW45 entière y est :

- `/lohnmonat` → *Mitarbeiter-Verlauf* → **novembre 2026** → le salarié semé
  montre une **ligne d'Einsatz**, et le bouton `lohn-monat-sonderfall`
  (`App.jsx:16930`) apparaît sur cette ligne ;
- **l'A/B du train 24 redevient jouable** : `lohn_sonderfall_gesetzt` et
  `lohn_sonderfall_aufgehoben` sortent de `BLOCKED_ENV`.

**Ces deux codes sont à S2, pas à moi.** Mon rôle s'arrête à rendre le monde ;
c'est lui qui mesure, et c'est cette séparation qui fait la preuve. Le jour où
le semis passe, je pousse et je le dis — je ne clique pas le bouton pour voir.

Vérification que je joue, moi, et elle est déjà outillée :
```
node docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/kw45-lohnmonat-verif-25-10.mjs
```
(⚠ sur cet écran : `waehlen` veut `.w-name`, et le mois se change au bouton
`›` du bandeau `.mp` — il n'y a **aucun `<select>` natif**.)

---

## 7. LES GARDES, QUI NE CHANGENT PAS

- **Staging seul.** Production interdite.
- **Un compte à la fois**, et seulement les miens.
- **Ni `page.clock` ni `Date` falsifiée.** T0 est le jour réel à Berlin ; un
  acte réservé à une date passée reste `BLOCKED_CALENDAR` **avec la preuve du
  refus**.
- **Morceau servi relevé au début ET à la fin.** Un changement en cours de
  passe rend la passe mixte : on la jette et on la rejoue.
- **§7** : aucune capture de liste à personnel réel ; les listes sont rendues
  par leur **compte**, plus les cinq du jeu. Les instruments de ce dossier
  filtrent déjà tout nom qui n'est pas des cinq.
- **Et la règle qui a tenu toute cette passe** : on ne dépose aucune pièce et
  on ne décoche aucun `Pflicht` pour faire passer une mesure. Si la serrure
  tombe, c'est parce que Wilfrid l'a décidé — pas parce qu'un lot l'a
  contournée.
