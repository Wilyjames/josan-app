# concept:v2_vertrag_felder_1220 — V2 · Lage · Bedarf: feste Kennung, fester Umfang, Zeitraum, Gültigkeit, Herkunft (compte 3, ordre n°70, lot 1, 20.12.2026)

**Clé** : `read_from["concept:v2_vertrag_felder_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/anschluss/vertragEcht.js` (`vertragFelderAn()`).

**Profil** : Geschäftsführung und Administrator — wie die vollständige Lage V2 (`concept:v2_ecran_lage_voll_1218`, Profile chefin und master), nur mit den Rechten des Profils (`lageTor.js` → `sicht.js`).
Die Clé ändert nicht, wer die Lage sieht. Ein Mitarbeiter-Konto sieht die Lage nicht.

**Retour** : `audit/RESTE-CONCEPT-1220.tsv`, partie B §16, l. 1217 (16-09), avec l. 1233 — « pas codé ».
`vertragEcht.js` contrôlait chaque engagement réel avec le contrat « Engagement », mais `nachfrage`, `einheit` et le volume
manquaient toujours, alors que le Wochenplan les porte déjà.

## Pourquoi (concept 16.2 l. 1217, 16.3 l. 1233)

« Commande et besoins : identité stable du besoin, volume ferme, période, validité et nature de la source. »
« Engagement : identité, demande, projet, site, poste, volume, unité, échéance, priorité et état commercial. Les volumes fermes et
exploratoires restent séparés. »

## Ce que fait la clé AN

- Chaque engagement réel de la semaine (`anschluss/lesen.js` `welt.engagements`) reçoit, dans le contrat, ce que l'app porte DÉJÀ :
  - **identité stable du besoin** (`nachfrage`) : la clé du Kasten du Wochenplan (`semaine|Kasten|jour`, celle de `planLesen.js`) ;
  - **volume ferme** (`volumenFest`, `einheit` = « Personen ») : la somme des postes du Kasten. Un poste sans nombre : pas de volume,
    le contrôle dit « Volumen fehlt ». Aucun volume exploratoire n'existe dans les données réelles : il reste séparé et absent ;
  - **période** : le segment déjà lu (inchangé) ;
  - **validité** (`gueltig`) : la Fassung du Wochenplan lue (`stand.version`) ; non lue → absente ;
  - **nature de la source** (`quelleArt`) : « Sollbesetzung » (la Sollbesetzung hinterlegt) ou « aus dem Plan » (le besoin déduit du
    plan, hinweis `BEDARF_AUS_PLAN`) ; hinweise non lus → absente.
- Priorité, état commercial et échéance : l'app ne les porte pas. Ils restent manquants et le résumé dit « nicht erfasst ».
- **Projekte n'est jamais lu** (champ `projekt` toujours manquant ; la Projektierung reste non lue).
- `lageVertrag` porte en plus `bedarf` : un résumé sans nom, sans identifiant, sans montant ; rien de lu → `bedarf: null`.
- La Lage montre ce résumé en une ligne du volet « Experte » (`data-v2l-bedarf`) :
  « Bedarfe 16.3: n Einsätze · Bedarf mit fester Kennung: x von n · fester Umfang: p Personen (y von n) · Zeitraum: z von n ·
  Herkunft: a Sollbesetzung · b aus dem Plan · Gültig für die gelesene Fassung des Wochenplans · Priorität, kaufmännischer Stand,
  Frist: nicht erfasst ». Ce qui manque s'écrit « nicht gelesen ». Copie ou simulation : rien.
- Le résumé porte sur toute la semaine lue (Unternehmen), pas sur le filtre « Umfang » de l'écran.
- Classes existantes seulement : aucun CSS neuf, styles.js inchangé.

**Empfehlung: an** (avec `concept:v2_vertraege_echt_1218`, déjà an). Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## Rückweg

Remettre la clé à « aus » (ou la retirer), avec effet immédiat : `engagementAlsVertrag` et `lageVertrag` rendent exactement ce
qu'ils rendaient ; `vertragFelderDazu` rend `{}` et `vertragFelderZeile` rend `null`. La Lage est identique, à l'octet (banc ②).
Retrait complet : supprimer `lage/VertragFelder.jsx` et cette fiche, retirer la ligne de `pilot/plan.js`, enlever les compléments de
`vertragEcht.js` et des 3 lignes de `V2LageVoll.jsx`.

## À allumer avec

`concept:v2_vertraege_echt_1218` (le contrôle des contrats sur `v2Lage`), `concept:v2_ecran_lage_1217` + `concept:v2_ecran_lage_voll_1218`
(l'hôte), `concept:v2_echte_daten_1217` (données réelles).

## Fichiers

- `src/modules/v2/anschluss/vertragEcht.js` : la clé, `NICHT_ERFASST`, `engagementAlsVertrag(e, k)`, `bedarfFelder`, `bedarfKontext`,
  `bedarfZusammenfassen` ; `lageVertrag` porte `bedarf` sous AN.
- `src/modules/v2/ansicht/lage/VertragFelder.jsx` (neuf) : `vertragFelderDazu`, `vertragFelderZeile`.
- `src/modules/v2/ansicht/lage/V2LageVoll.jsx` : 3 lignes complétées (import, source réelle, volet Experte). Le fichier garde 157 lignes.
- `src/modules/v2/pilot/plan.js` : 1 ligne.
- Non touchés : fichiers épinglés, styles.js, modell.js. fichenIndex et schalterManifest sont à régénérer au train (scripts C).

## Bancs

`src/modules/v2/anschluss/__tests__/vertrag-felder-1220.test.jsx` :
- ① AN : champs d'un engagement ; manques réels comptés (priorité, état commercial, échéance, projet) ; résumé exact ; données absentes
  → « nicht gelesen » ; semaine réelle (`v2Lage`) sans nom, id de personne ni montant ; ligne du volet Experte ;
- ② AUS (« aus », « AN », « », lecteur qui lève) = la référence (clé ABSENTE, même processus, aucun git ni fichier) à l'octet :
  `lageVertrag`, `engagementAlsVertrag`, `v2Lage`, l'écran ; contre-épreuves (AN ≠ référence, un octet changé rougit).

## Standardwerte

- Volume en personnes (« Person », « Personen »). Aucune date affichée par ce lot.
- Donnée absente : « nicht gelesen » ; champ que l'app ne porte pas : « nicht erfasst ». Jamais 0 inventé.
