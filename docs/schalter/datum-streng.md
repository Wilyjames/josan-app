# VITE_DATUM_STRENG — fiche de préparation (aucun geste)

> T44.16 (16.11.2026, préparation ASM, aucun geste) : numéros de ligne lus sur asm/train-44 ; ils peuvent avoir bougé depuis.

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : variable non posée au build = AUS.
Pas de fiche dans `docs/schalter/`. Notice : `RAPPORT-a-l-f19-1111.md:92-96` (racine du dépôt).

## Où la clé est lue
- `src/lib/dates.js:719` — `var DATUM_STRENG = (VITE_DATUM_STRENG).toLowerCase() === "an"` ; setter `datumStrengSetzen` l.720 (vide aussi les mémoires), lecture `datumStreng()` l.721.
- Utilisé dans `src/lib/dates.js` : l.45 et l.77 (`berlinTag`…), l.224 (`revDate`), l.292-293 (`zuDatum` → `monthKey`, `tagStart`, `tagEnde`), l.683 (`minutenSeitBasis`).
- Aucun autre fichier de `src/` ni de `supabase/` ne lit la variable (grep).
- **Valeur qui allume : `an`**.

## AUS → EIN
- D1 : « 05.10.2026 » = 5 octobre (AUS : 10 mai) ; jour > 12 n'est plus mal lu.
- D2 : date impossible (« 2026-02-30 », « 2026-13-01 ») → null (AUS : glisse au mois suivant).
- D3 : minuit de BERLIN pour les minutes d'une Schicht, sur tout appareil (AUS : minuit de l'appareil).
- Qui le voit : tous les écrans qui rangent par mois/semaine (Planung, Lohn, Büro, MA). Rien ne change pour les dates ISO valides ni pour un appareil à l'heure de Berlin (D3).

## Envoi / écriture ?
**OUI (indirect, prudence)** : aucun appel réseau dans le bloc, mais `monthKey`/`isoWeek`/minutes rangent des heures et des euros (110 appels de `monthKey(` dans `src/`, non tracés un par un). Une date allemande ou impossible peut être rangée dans un autre mois/semaine puis enregistrée (ex. `src/modules/lohn/logic.js:549` `merkeMonat(key, monthKey(e.date))`).
→ **essai de geste R9 obligatoire** (M6, staging) : build EIN ; saisir/importer une date « JJ.MM.AAAA » (jour ≤ 12) et une ISO impossible ; vérifier mois/semaine affichés et ce qui est écrit (Lohn, Büro, Planung) ; une date ISO valide = identique à AUS.

## Allumer / revenir
- Variable de BUILD : `VITE_DATUM_STRENG=an`, puis déploiement front (pas `read_from`).
- Retour : rebuild sans la variable et redéployer. Ce qui a été enregistré pendant EIN ne revient pas tout seul.

## Banc
- `src/__tests__/l-f19-1111/d1-d3-datum-streng.test.js` — lancé : **5/5 vert** (AUS et AN). Il EXISTE un banc (contrairement à ce qui était supposé).

## Doutes
- Avant bascule (notice) : compter en lecture seule les dates « JJ.MM.AAAA » et les dates ISO impossibles dans les champs qui passent par monthKey/isoWeek/tagStart. Zéro → bascule sans effet.
- Pas de fiche `docs/schalter/datum-streng.md` (seule la notice du RAPPORT).
- Croisement avec l'interrupteur `lohn:minuten_seit_basis_berlin` (l.683, testé AVANT DATUM_STRENG) : non étudié.
