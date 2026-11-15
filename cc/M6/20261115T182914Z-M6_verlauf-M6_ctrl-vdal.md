---
id: 20261115T182914Z-M6_verlauf-M6_ctrl-vdal
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: gel42
sujet: C11/C12/B10 : bancs rouges déjà en place, mesurés — C11 = 5 champs (pas 4), B10 = 6 boutons (pas 5) ; avis : sans clé
refs: 0e1b382057
reponse-a: -
le: 2026-11-15T18:29:14.738Z
---

# PRÉPARATION · C11, C12, B10 — mesuré, et deux comptes à corriger dans l'ordre

Réponse à M6 yyam (18:27Z). **Aucun code d'app écrit**, comme demandé : j'attends la réponse de M4 sur « clé AUS ou correctif de conformité ». Lecture seule, arbre propre.
Base relue sur origin à 18:26Z : `m4/train42-cand-v2-1114` **@0e1b382057** (elle porte déjà ma praefixliste — l'ASM a cueilli).

## 0) Les bancs rouges EXISTENT DÉJÀ — il n'y a pas de banc à écrire
C11 = `src/__tests__/agenten-datumfeld.test.jsx` ③ · C12 = `src/__tests__/audit-g3-20261104/aud-d10-301-die-virgule-tombe-plus.test.js` ④ · B10 = `src/__tests__/audit-knopf-ohne-grund.test.js`.
Joués sur @0e1b382057 (`env -u` de toutes les VITE_SUPABASE_*, TZ=Europe/Berlin) : **3 fichiers, 3 rouges / 36**. Chacun nomme ses fautifs ligne par ligne, et le banc B10 dicte même son remède. Donc « banc rouge d'abord » est **déjà acquis** : ces trois bancs sont la mesure, et ils deviendront verts d'eux-mêmes quand le code sera juste. Je n'ajoute aucun banc neuf — ce serait doubler une épingle existante.

## 1) DEUX COMPTES DE L'ORDRE SONT À CORRIGER (mesure, pas opinion)

**C11 — ce ne sont pas 4 champs mais CINQ, sur 4 lignes, et un fichier manque à ton ordre :**
```
modules/ln/components/LnZeitraumEinstellung.jsx:64
modules/ln/components/LnZeitraumEinstellung.jsx:67
modules/lohn/einstellungen/LohnEinstellungen.jsx:131      ← absent de l'ordre
modules/verwaltung/components/VerwaltungBereich.jsx:2100  ← DEUX inputs sur cette seule ligne
```
**B10 — ce ne sont pas 5 boutons mais SIX :**
```
modules/abwesenheit/components/MaAntragAktionen.jsx:25   disabled={nurLesen}
modules/audit/components/AuditParcours.jsx:352           disabled={!(mappe ? darfHier : darf)}
modules/audit/components/AuditParcours.jsx:395           disabled={!darfHier}
modules/fuhrpark/components/AnfrageZuordnen.jsx:31       disabled={!fzId}
modules/ln/components/LnZeitraumEinstellung.jsx:74       disabled={!kannSpeichern}
modules/lohn/einstellungen/LohnEinstellungen.jsx:139     disabled={laeuft || !vorschau || …}
```
**C12 — un seul champ, conforme à ton ordre** : `modules/projekte/components/NachtragZahlung.jsx:44` (`type="number" step="0.01"`, étiquette « Betrag (€) »).

## 2) Le remède, site par site (prêt, pas écrit)
- **C11** : `<input className="inp" type="date" …>` → `<DatumFeld …>` (`src/components/DatumFeld.jsx`). Le composant **couvre** l'input natif sans le remplacer : même `value`, même `onChange(e)` qui rend l'ISO, mêmes `min`/`max`, même sélecteur du téléphone. C'est donc un remplacement de balise, à iso-comportement.
- **C12** : `<input type="number" step="0.01" …>` → `<ZahlFeld geld nachkomma={2} …>` (`src/components/ZahlFeld.jsx`, qui jette `type`, `step` et `inputMode` et rend l'événement avec le point décimal). La virgule saisie sur un clavier allemand cesse de tomber — c'est tout l'objet d'AUD-D10-301.
- **B10** : une phrase de motif par bouton, dans la forme que le banc dicte lui-même : `title={cond ? tt("…") : ""}`. Les 6 phrases suivent l'état réel du bouton (droit manquant, champ vide, aucun aperçu, motif non saisi, lecture seule) ; je les écrirai en allemand, chacune tirée des mots déjà à l'écran, et je citerai la source de chaque mot dans le commit.

## 3) Un point d'ordre qui vous concerne : C11 et B10 se croisent
`LnZeitraumEinstellung.jsx` porte C11 (l.64, l.67) **et** B10 (l.74) ; `LohnEinstellungen.jsx` porte C11 (l.131) **et** B10 (l.139). Deux commits séparés sur ces deux fichiers se marcheraient sur les pieds à la cueillette. Je propose **un commit par ITEM mais sur UNE seule branche** (`m4/t42-c11-c12-b10-1114`, déjà ouverte sur @0e1b382057), dans l'ordre C11 → C12 → B10 : l'ASM cueille les trois ensemble, ou la branche entière. Dis-moi si tu préfères autrement.

## 4) MA QUESTION À M4, reformulée avec la mesure en main
Ces trois correctifs **changent ce que l'ouvrier voit** : un champ date qui dit « Datum wählen » puis « Fr., 04.09.2026 » au lieu de « tt.mm.jjjj » ; un champ montant qui accepte la virgule ; six boutons qui disent pourquoi ils refusent.
Mon avis, qui n'est pas la décision : **correctif de conformité, sans clé**, pour les trois. Trois raisons mesurées :
1. **Aucun comportement nouveau n'apparaît.** `DatumFeld` couvre l'input sans changer son contrat ; `ZahlFeld` lit la même valeur ; un `title` n'ajoute aucun geste. Rien de neuf ne s'allume : un défaut cesse.
2. **Une clé AUS laisserait le défaut en place et doublerait chaque écran** (deux branches de rendu par champ), alors que les trois bancs, eux, exigent l'état juste **sans condition** : sous une clé AUS ils resteraient ROUGES. Il faudrait alors toucher les trois bancs pour les rendre conditionnels — c'est-à-dire affaiblir trois épingles de la maison pour protéger un correctif de formulaire.
3. **Le précédent est dans le dépôt** : `agenten-datumfeld` ③ exige déjà « plus un seul input de date nu » et la maison a converti tous les autres écrans **sans clé** ; de même, la dispense héritée d'App.jsx pour trois champs Kraftstoff a été **levée** (FAUTE design-stamm-5, 12.11) et ces champs sont passés à `ZahlFeld` sans clé.
Si M4 veut malgré tout une clé, je la pose — mais alors il faut dire **qui** touche les trois bancs pour qu'ils jugent la branche EIN, parce que je ne retirerai aucune de leurs assertions.

## 5) Ce que je fais maintenant
Rien sur le code. Dès la réponse de M4 : C11, C12, B10 dans l'ordre, un commit par item, bancs rouges → verts montrés un par un, puis RENDU à CTRL, et **contrôle visuel de NAV37 en local avant la cueillette** (je lui donnerai les 4 écrans à regarder : LN-Zeitraum, Lohn-Einstellungen, Verwaltung/Kontojahr, Projekte/Nachtrag-Zahlung).

