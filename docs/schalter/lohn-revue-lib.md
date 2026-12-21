# Interrupteur `lohn_revue_lib` — règles de paie de la revue lib (audit lib G1, G5, G6 ; R24 lot 4 VMA)

**Position par défaut : AUS.** Ce sont des règles de PAIE : A bascule après preuve (délégation de Proprietaire, PROTOCOLE §5).
Un seul interrupteur (décision A.chef-lib, 11.11) : il remplace les trois noms provisoires `lohn_minute_streng`,
`lohn_abwesenheit_rund2`, `lohn_zuschlag_negativ_streng` (jamais déployés). Aucun autre fichier ne le lit : format.js
(A.l-f12) et tarifZahl.js (A.l-revue-d) ne touchent qu'à l'affichage.

## Ce qu'il change (src/lib/lohn.js seul)
| Règle | AUS (aujourd'hui, inchangé) | AN |
|---|---|---|
| **G5 / P031-F2** — minute > 59 (`netMinutes`, `istTagVersatz`, `zuschlaegeFuer`) | « 07:60 » se lit 08:00, « 15:75 » 16:15, et se paie | la saisie est impossible : 0 minute payée, aucune majoration, aucun décalage de jour |
| **G1** — arrondi d'une absence payée (`kategorienLohn`) | `Math.round(x*100)/100` : 14,03 € × 5,5 h = 77,165 → **77,16 €** | `rund2` (format.js, BLANC-O4-PAIE-04, le demi vers le haut) → **77,17 €** |
| **G6** — Zuschlag au pourcentage négatif (`zuschlagZahlt`) | « -10 % » paie : une ligne de Zuschlag NÉGATIVE (retenue) | « % > 0 » comme écrit au-dessus de la fonction : pas de ligne. Les règles en €/h ne changent pas |
| **R24-VMA ①** — version « Satz ab Datum » (`vmaRegelAm`) | une hausse 8 → 10 € « ab 01.12. » fait tomber le régime sur « hinweis » : plus de VMA versé dès le 01.12. | le régime reste celui qui valait (LN : versé) ; seul le Satz change : 10 € versés |
| **R24-VMA ②** — Modus daté plus tard (`vmaRegelAm`) | « hinweis ab 01.12. » coupe AUSSI septembre–novembre (relus : plus versés) | le Modus ne gouverne qu'à partir de sa date ; les mois d'avant gardent le régime LN (versé) |

Les trois changent un montant payé (G5 : heures payées → 0 ; G1 : + 0,01 € par ligne d'absence à demi-centime exact ;
G6 : une retenue disparaît ; VMA : des jours redeviennent versés). Aucun chiffre déjà enregistré ne bouge (clôtures et instantanés restent tels quels) ; seuls
les calculs refaits après la bascule suivent les règles.

## Bascule et retour arrière
Variable de build `VITE_LOHN_REVUE_LIB=an` (Vercel → Environment Variables → redéployer).
**Retour arrière** : supprimer la variable (ou `aus`) et redéployer — le calcul redevient exactement celui d'aujourd'hui.
Dans un banc : `lohnRevueLibSetzen(true|false)`, lecture `lohnRevueLib()` (src/lib/lohn.js).

## Avant de basculer (preuve)
1. G5 : chercher dans les semaines ouvertes les Uhrzeit à minute > 59 (Diagnose ou export) : elles passeraient de N h à 0.
   Le refus à la SAISIE (champ Uhrzeit) devrait être en place avant, pour qu'aucune Schicht ne tombe silencieusement à 0 h.
2. G1 : recalculer un mois ouvert dans les deux positions (Lohnnachweis, Firmenkosten, Büro-Lohn lisent `kategorienLohn`) :
   seules des lignes d'absence à demi-centime exact bougent, de + 0,01 €.
3. G6 : compter (lecture, en comptages) les règles de Zuschlag actives à `proz` < 0 : s'il n'y en a aucune, rien ne bouge.
4. VMA : lire `vma.modus`/`vma.gueltigAb`/`vma.versionen` des Stammdaten (en comptages : existe-t-il un Modus ou une version datés après le 01.09.2026 ?) ; sinon rien ne bouge. Un mois DÉJÀ clôturé ne bouge pas (instantanés).

## Bancs
- src/__tests__/l-revue-c-1111/lohn-schalter-minute.test.js (G5, AN et AUS)
- src/__tests__/l-revue-c-1111/lohn-schalter-g1-g6.test.js (G1, G6, AN et AUS)
- src/__tests__/l-revue-c-1111/r24-vma-*.test.js (VMA : AN dans les deux bancs de M1.r24, AUS dans r24-vma-aus.test.js)
- src/__tests__/l-revue-c-1111/lohn-revue-lib-aus-gleich.test.js (AUS = la paie de la tête du train, sur le monde de démo)


## Allumage — T44.16 (préparation, aucun geste)

> T44.16 (16.11.2026, préparation ASM, aucun geste) : numéros de ligne lus sur asm/train-44 ; ils peuvent avoir bougé depuis.

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : variable non posée au build = AUS.
Fiche existante : `docs/schalter/lohn-revue-lib.md`. Affichage (lecture seule) : `src/modules/lohn/einstellungen/katalog.js:98` (A19).

### Où la clé est lue
- `src/lib/lohn.js:1073` — `REVUE_LIB = (VITE_LOHN_REVUE_LIB).toLowerCase() === "an"` ; setter `lohnRevueLibSetzen`, lecture `lohnRevueLib()`.
- Utilisé dans `src/lib/lohn.js` : l.173 (`zuschlagZahlt`, G6), l.444 et l.451 (`vmaRegelAm`, R24-VMA), l.1074 (`minOk`, G5 → `netMinutes` l.1077), l.1248 (`R2`, G1 arrondi des absences).
- Aucun lecteur dans `supabase/` (grep).
- **Valeur qui allume : `an`**.

### AUS → EIN (règles de PAIE)
- G5 : minute > 59 (« 07:60 ») → 0 minute payée (AUS : lu comme heure suivante et payé).
- G1 : arrondi des absences payées par `rund2` (demi-centime vers le haut).
- G6 : Zuschlag en % négatif → plus de ligne (AUS : retenue négative).
- R24-VMA : une version « Satz ab Datum » ou un Modus daté plus tard ne coupe plus les mois d'avant.
- Qui le voit : Lohn, Büro (Lohnnachweis, Firmenkosten, Büro-Lohn), et les MA dans leurs relevés.

### Envoi / écriture ?
**OUI (indirect)** : pas d'appel réseau dans `lohn.js`, mais les montants calculés après la bascule sont ceux qui seront enregistrés (clôtures, instantanés, exports) — la fiche existante : « seuls les calculs refaits après la bascule suivent ». Lecteurs de ces calculs : `src/modules/lohn/*`, `src/modules/statistik/firmenkosten.js`, `src/modules/zeitbefund/abrechnung.js`, etc.
→ **essai de geste R9 obligatoire** (M6, staging, données de test) : build EIN ; un mois ouvert de test recalculé dans les deux positions ; vérifier G5/G1/G6/VMA sur des cas posés exprès ; un mois clôturé ne bouge pas ; une clôture faite EIN porte les nouveaux montants.

### Allumer / revenir
- Variable de BUILD : `VITE_LOHN_REVUE_LIB=an`, puis déploiement front (pas `read_from`).
- Retour : rebuild sans la variable (ou `aus`) et redéployer. Ce qui a été clôturé pendant EIN reste tel quel.

### Banc
- `src/__tests__/l-revue-c-1111/lohn-schalter-g1-g6.test.js` — lancé : **5/5 vert**.
- Aussi (non lancés) : `lohn-schalter-minute.test.js`, `r24-vma-aus.test.js`, `r24-vma-neuer-satz-ab-datum-stoppt-auszahlung.test.js`, `r24-vma-spaeter-datierter-modus-loescht-vormonate.test.js`, `lohn-revue-lib-aus-gleich.test.js` (même dossier), `src/__tests__/preuves-1111/p031-uhrzeit-minute-unmoeglich.test.js`.

### Doutes
- Preuves listées par la fiche existante (Uhrzeit à minute > 59 dans les semaines ouvertes, Zuschlag % < 0, VMA datés) : comptages non faits ici.
- G5 : le refus à la SAISIE devrait exister avant, sinon une Schicht tombe à 0 h sans bruit (fiche existante).
- Décision de bascule = règle de paie : hors de mon rôle.
