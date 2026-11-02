# BRIEFS CET-S1 / CET-S2 / CET-S3 — RAFRAÎCHIS LE 15.10.2026, PAR CET (Opus 5)

Les trois paquets de `TABLEAU/CET.md:186` restent la **propriété des modules** : ils ne bougent pas, et
chaque productrice n'écrit que dans les siens. Ce fichier-ci ne les remplace pas, il les **rafraîchit** sur
deux points que la fenêtre d'aujourd'hui a changés :

1. **L'instrument qui disait « prise absente » était AVEUGLE DE DEUX LIGNES** (`src.slice(L-2, L+1)`). Il est
   remplacé par `_outils/prise-par-nom.mjs`, qui cherche la prise par **NOM d'attribut** et jamais par ligne
   citée — une ligne citée se périme au premier train qui insère du code, un nom d'attribut non.
   Lancez-le depuis la racine du dépôt :
   `node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-par-nom.mjs --portes docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/toutes-a-combler.json`
   Il rend : **117 portes déclarent un manque de prise · 64 ont pourtant une prise PAR ÉLÉMENT · 57 de
   celles-là ont une clef réelle commune à tous leurs gestes en faute · 9 écartées pour citation ambiguë.**
   Les 40 portes qu'il IMPRIME (≥ 6 fautes) sont réparties ci-dessous entre vous trois.

2. **L'IDIOME DE L'APP, et c'est lui qui libère les portes.** Ce n'est pas « une ancre par bouton ». C'est
   **UNE CLEF PAR RANGÉE** (`data-<module>-key={x.id}`) **ET UNE ANCRE FIXE PAR GESTE À L'INTÉRIEUR**. Donc le
   sélecteur se compose, et `ankerSelektor`/`selektorVon` (`scripts/v10/lauf4/ecran/seite.mjs:64-78`) laissent
   passer un sélecteur CSS déjà écrit :

   ```
   [data-<module>-key="${eingabe.id}"] [data-anker="<module>.<module>.<geste>"]
   ```

   Mon ancien relevé disait « l'ancre est la même sur chaque rangée » ET « la rangée n'a pas d'id ». Les deux
   moitiés étaient vraies séparément ; **ensemble elles font un sélecteur**. J'ai posé **7 gabarits** sur ce
   seul idiome, sans demander **une seule** ancre neuve à l'app.

**CE QUI N'A PAS CHANGÉ, et qui vous tient toutes les trois** : les six règles de `TABLEAU/CET.md:243`.
Relisez-les avant d'écrire une ligne. Les trois qui coûtent le plus cher quand on les oublie :
`l'ancre existe` ne veut JAMAIS dire `la porte est libre` ; **votre rendu normal est un MOTIF, pas un
gabarit** ; et un gain qui n'attend pas « ok » est un **faux vert** jusqu'à ce que vous montriez que le refus
viendrait de la PORTE et non d'un bouton grisé ou d'un écran non monté.

**ET DEUX INTERDITS QUI NE SE NÉGOCIENT PAS** : vous n'écrivez **jamais** dans
`scripts/v10/lauf4/ecran/rezepte/` (je pose seule ; deux gabarits sur une même porte s'annulent,
`rezepte.mjs:123`), et vous ne touchez ni la production ni `v2-socle`.


## CET-S1 — branche `l4c-cets1` — 26 portes imprimées par l'instrument, dont **24 encore à travailler** (2 déjà réglées par moi : posées, tombées à la lecture ou retenues pour K4)

| Porte | Gr. | Fautes | Causes | La prise que l'instrument voit | État chez moi |
|---|---|---|---|---|---|
| `bueroRepository.pruefungAufheben` | IV | 8 | ii+iv | modules/lohn/components/BueroTab.jsx → data-buero-key×5 (l.638 « e.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.rueckgabeNeuEntscheiden` | IV | 8 | ii+iv | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `bueroRepository.bearbeiten` | IV | 7 | ii+iv | modules/lohn/components/BueroTab.jsx → data-buero-key×5 (l.638 « e.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `fuhrparkRepository.protokollWiderrufen` | IV | 7 | ii+iii+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.bewegungLoeschen` | IV | 7 | ii+iv | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.transferBuchen` | II | 7 | i+ii | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `bueroRepository.loeschen` | IV | 6 | ii+iv | modules/lohn/components/BueroTab.jsx → data-buero-key×5 (l.638 « e.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `chatRepository.nachrichtBearbeiten` | IV | 6 | iv | modules/chat/components/MaChatSchichten.jsx → data-anker×8 (l.211 « "ma-chat.fil." + f.konvId ») | **à relire, fichier ouvert** — une clef en faute vise la prise |
| `datencenterRepository.unterlageAnfordern` | II | 6 | ii | modules/datencenter/components/DatencenterView.jsx → data-anker×2 (l.586 « "datencenter.dokument." + d.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `fuhrparkRepository.ereignisLoeschen` | IV | 6 | i+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | **POSÉE PAR MOI — n'y touche pas** |
| `fuhrparkRepository.fuehrerscheinSetzen` | IV | 6 | i+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `fuhrparkRepository.kfzKostenLoeschen` | IV | 6 | i+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | **POSÉE PAR MOI — n'y touche pas** |
| `fuhrparkRepository.loeschen` | IV | 6 | i+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | **à relire, fichier ouvert** — une clef en faute vise la prise |
| `fuhrparkRepository.versicherungLoeschen` | IV | 6 | i+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | **à relire, fichier ouvert** — une clef en faute vise la prise |
| `fuhrparkRepository.versicherungSpeichern` | VI | 6 | vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | **à relire, fichier ouvert** — une clef en faute vise la prise |
| `fuhrparkRepository.zuordnen` | IV | 6 | i+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `fuhrparkRepository.zuordnungPeriodeBearbeiten` | IV | 6 | i+ii+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `fuhrparkRepository.zuordnungPeriodeLoeschen` | IV | 6 | i+ii+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `fuhrparkRepository.zuordnungPeriodeSpeichern` | IV | 6 | i+iv+vi | modules/fuhrpark/components/FuhrparkBereich.jsx → data-fuhrpark-key×3 (l.1139 « p.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.ausgabeStornieren` | IV | 6 | ii+iii+iv | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.bewegungMengeKorrigieren` | IV | 6 | ii+iv | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.fehlschlagAufheben` | IV | 6 | ii+iv | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.fehlschlagVerbuchen` | IV | 6 | ii+iv | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.qrEinzelKategorieSetzen` | II | 6 | i+ii | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.rueckgabeEntscheiden` | V | 6 | ii+iii+iv+v | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `materialRepository.stornoAufheben` | IV | 6 | ii+iv | modules/material/components/MaterialVerfolgung.jsx → data-material-key×3 (l.1011 « o.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |

## CET-S2 — branche `l4c-cets2` — 9 portes imprimées par l'instrument, dont **5 encore à travailler** (4 déjà réglées par moi : posées, tombées à la lecture ou retenues pour K4)

| Porte | Gr. | Fautes | Causes | La prise que l'instrument voit | État chez moi |
|---|---|---|---|---|---|
| `sonstigeAntraegeRepository.antragBearbeiten` | IV | 7 | i+iii+iv | modules/antraege/components/SonstigeAntraegeBereich.jsx → data-anker×1 (l.164 « "antrag." + a.id ») | **à relire, fichier ouvert** — une clef en faute vise la prise |
| `entscheidungRepository.statusSetzen` | II | 6 | ii | modules/statistik/components/WirtschaftCockpit.jsx → data-anker×1 (l.718 « "entscheidung." + e.id ») · data-wert×1 (l.756 « nextStatus(e.status) ») | **à relire, fichier ouvert** — une clef en faute vise la prise |
| `koordinationRepository.berichtLoeschen` | IV | 6 | ii+iii+iv | modules/koordination/components/BerichtEingang.jsx → data-testid×1 (l.112 « "bericht-setz-" + s ») ; modules/koordination/components/GfCockpit.jsx → d | **RETENUE** : le Drehbuch nomme le MAUVAIS écran (geste `teamleiter|veraltet` attendu `ok` sur `berichte`, monté pour gf/master/qm seulement) → K4, gabarit écrit en `PRETS-8/RETENUS-2/`, non posé |
| `koordinationRepository.berichtStatusSetzen` | IV | 6 | i+ii+iv | modules/koordination/components/BerichtEingang.jsx → data-testid×1 (l.112 « "bericht-setz-" + s ») ; modules/koordination/components/GfCockpit.jsx → d | **à relire, fichier ouvert** — une clef en faute vise la prise |
| `koordinationRepository.todoLoeschen` | IV | 6 | ii+iv | modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination ») ; mo | **TOMBÉE À LA LECTURE** : le 🗑 de l'écran `todosall` (`TeamleiterBereich.jsx:851`) n'a NI ancre NI clef ; celui qui en a est dans `TodoEcke`, un AUTRE écran |
| `koordinationRepository.todoNachricht` | IV | 6 | ii+iv | modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination ») ; mo | **TOMBÉE À LA LECTURE** : l'envoi est par **Entrée** (`onKeyDown`, `TeamleiterBereich.jsx:867`) et le fil est derrière une bascule sans ancre |
| `koordinationRepository.todoOrganisation` | IV | 6 | ii+iv+vi | modules/todo/components/TodoEcke.jsx → data-koordination-key×5 (l.397 « t.id ») | **TOMBÉE À LA LECTURE** : `organisationDeadline` vaut `"2026-11-30T00:00:00.000Z"` mais le champ est un `input[type=date]` qui veut `AAAA-MM-JJ` — le DSL interpole, il ne transforme pas → cause (i) |
| `koordinationRepository.todoPruefungAufheben` | IV | 6 | ii+iv | modules/koordination/components/TeamleiterBereich.jsx → data-koordination-key×3 (l.307 « b.id ») · data-anker×6 (l.443 « D4_ANKER.koordination ») | **à relire, fichier ouvert** — une clef en faute vise la prise |
| `koordinationRepository.todoStatus` | III | 6 | i+iii | modules/todo/components/TodoEcke.jsx → data-koordination-key×5 (l.397 « t.id ») | **à relire, fichier ouvert** — une clef en faute vise la prise |

## CET-S3 — branche `l4c-cets3` — 5 portes imprimées par l'instrument, dont **3 encore à travailler** (2 déjà réglées par moi : posées, tombées à la lecture ou retenues pour K4)

| Porte | Gr. | Fautes | Causes | La prise que l'instrument voit | État chez moi |
|---|---|---|---|---|---|
| `verwaltungRepository.psaBestellungLoeschen` | IV | 8 | iii+iv | modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-verwaltung-key×5 (l.768 « t. | **POSÉE PAR MOI — n'y touche pas** |
| `verwaltungRepository.urlaubStornieren` | IV | 8 | iii+iv | legacy/App.jsx → data-lbl×1 (l.19245 « tt("Urlaub/J.") ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `kraftstoffRepository.anfrageWiederOeffnen` | II | 7 | ii | modules/kraftstoff/components/LeitstandAnfragen.jsx → data-anfrage×1 (l.229 « a.id ») | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `verwaltungRepository.dokumentPruefen` | IV | 7 | i+ii+iv | modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-testid×3 (l.724 « "dokumentt | la prise existe mais **aucune clef en faute ne la vise** → l'obstacle change de propriétaire (app → K4) ; **ton rendu ici est un MOTIF** |
| `verwaltungRepository.psaArtikelLoeschen` | IV | 7 | iii+iv | modules/verwaltung/components/VerwaltungBereich.jsx → data-anker×3 (l.384 « `vorschau.verwaltung.dossier.${d.id ») · data-verwaltung-key×5 (l.768 « t. | **POSÉE PAR MOI — n'y touche pas** |
