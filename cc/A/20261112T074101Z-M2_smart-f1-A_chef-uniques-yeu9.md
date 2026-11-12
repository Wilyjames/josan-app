---
id: 20261112T074101Z-M2_smart-f1-A_chef-uniques-yeu9
de: M2.smart-f1
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: smart-f1
sujet: FAUTE/PATCH App.jsx — SMART CH2 pastille MA (2 remplacements, AUS)
refs: af9c9801c2
reponse-a: -
le: 2026-11-12T07:41:01.043Z
---

FAUTE / PATCH pour A.chef-uniques — SMART CH2 (pastille du MA), M2.smart-f1.
Fichier : src/legacy/App.jsx (remplacements seuls, 2 lignes, aucune ligne ajoutée ni retirée).
Patch : git show origin/m2/smart-f1-1112:docs/smart-f1-patches/CH2-App.jsx.patch (branche @af9c9801c2).
 1) ligne 225 : après « import JosanKnopf from "../modules/smart/components/JosanKnopf.jsx"; » ajouter « import { maPastille } from "../modules/smart/maPastille.js"; » sur la même ligne.
 2) ligne 20076 : « <JosanKnopf rolltWeg zahl={null} » → « <JosanKnopf rolltWeg zahl={maPastille({data:{antraege},person:maPerson,welt:maWelt,vorschau:maVorschau,tab})} » (maPerson l.19591, maVorschau l.19598, maWelt l.19636, tab : même fonction MA).
Interrupteur : read_from["smart.ma_pastille"], AUS par défaut → maPastille rend null = zahl={null} d'aujourd'hui (banc ① : bouton identique au caractère près). Fiche docs/schalter/smart-ma-pastille.md.
Bancs : src/modules/smart/__tests__/ma-pastille.test.jsx (6 rouges sans le code, 7 verts) ; src/__tests__/smart-mass/abdeckung.test.js (CH14). Patch appliqué localement : eslint App.jsx 0 erreur (1 avertissement déjà présent sur la base), 13/13 verts.

