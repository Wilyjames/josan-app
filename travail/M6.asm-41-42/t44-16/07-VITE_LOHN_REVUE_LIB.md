# VITE_LOHN_REVUE_LIB — fiche de préparation (aucun geste)

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : variable non posée au build = AUS.
Fiche existante : `docs/schalter/lohn-revue-lib.md`. Affichage (lecture seule) : `src/modules/lohn/einstellungen/katalog.js:98` (A19).

## Où la clé est lue
- `src/lib/lohn.js:1073` — `REVUE_LIB = (VITE_LOHN_REVUE_LIB).toLowerCase() === "an"` ; setter `lohnRevueLibSetzen`, lecture `lohnRevueLib()`.
- Utilisé dans `src/lib/lohn.js` : l.173 (`zuschlagZahlt`, G6), l.444 et l.451 (`vmaRegelAm`, R24-VMA), l.1074 (`minOk`, G5 → `netMinutes` l.1077), l.1248 (`R2`, G1 arrondi des absences).
- Aucun lecteur dans `supabase/` (grep).
- **Valeur qui allume : `an`**.

## AUS → EIN (règles de PAIE)
- G5 : minute > 59 (« 07:60 ») → 0 minute payée (AUS : lu comme heure suivante et payé).
- G1 : arrondi des absences payées par `rund2` (demi-centime vers le haut).
- G6 : Zuschlag en % négatif → plus de ligne (AUS : retenue négative).
- R24-VMA : une version « Satz ab Datum » ou un Modus daté plus tard ne coupe plus les mois d'avant.
- Qui le voit : Lohn, Büro (Lohnnachweis, Firmenkosten, Büro-Lohn), et les MA dans leurs relevés.

## Envoi / écriture ?
**OUI (indirect)** : pas d'appel réseau dans `lohn.js`, mais les montants calculés après la bascule sont ceux qui seront enregistrés (clôtures, instantanés, exports) — la fiche existante : « seuls les calculs refaits après la bascule suivent ». Lecteurs de ces calculs : `src/modules/lohn/*`, `src/modules/statistik/firmenkosten.js`, `src/modules/zeitbefund/abrechnung.js`, etc.
→ **essai de geste R9 obligatoire** (M6, staging, données de test) : build EIN ; un mois ouvert de test recalculé dans les deux positions ; vérifier G5/G1/G6/VMA sur des cas posés exprès ; un mois clôturé ne bouge pas ; une clôture faite EIN porte les nouveaux montants.

## Allumer / revenir
- Variable de BUILD : `VITE_LOHN_REVUE_LIB=an`, puis déploiement front (pas `read_from`).
- Retour : rebuild sans la variable (ou `aus`) et redéployer. Ce qui a été clôturé pendant EIN reste tel quel.

## Banc
- `src/__tests__/l-revue-c-1111/lohn-schalter-g1-g6.test.js` — lancé : **5/5 vert**.
- Aussi (non lancés) : `lohn-schalter-minute.test.js`, `r24-vma-aus.test.js`, `r24-vma-neuer-satz-ab-datum-stoppt-auszahlung.test.js`, `r24-vma-spaeter-datierter-modus-loescht-vormonate.test.js`, `lohn-revue-lib-aus-gleich.test.js` (même dossier), `src/__tests__/preuves-1111/p031-uhrzeit-minute-unmoeglich.test.js`.

## Doutes
- Preuves listées par la fiche existante (Uhrzeit à minute > 59 dans les semaines ouvertes, Zuschlag % < 0, VMA datés) : comptages non faits ici.
- G5 : le refus à la SAISIE devrait exister avant, sinon une Schicht tombe à 0 h sans bruit (fiche existante).
- Décision de bascule = règle de paie : hors de mon rôle.
