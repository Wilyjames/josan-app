# RK — relecture du delta du hotfix menu (W3) 79e3323b3c..6a0bf4beb7 : **GO**

Objet : `m40w3/menu-zwilling-oben-1206` @6a0bf4beb7 (tête vérifiée au fetch), un commit au-dessus de 79e3323b3c. Lecture et bancs seulement. Rien n'a été commité sur la branche relue.

## Verdict
**GO.** La remarque R1 (barre du bas) est corrigée selon l'option (a) choisie par M3, et le delta ne change rien d'autre.

## Remarques

1. **Ce que fait le delta.** 4 fichiers : `menue.js`, `zwillingMenueOben1206.js`, la fiche et le banc.
   - `gruppenOrdnen` attache au menu rendu une propriété **non énumérable** (`__mobbarNavGestern1206`). Elle contient le menu tel qu'il aurait été clé AUS : groupe du module dans l'ordre d'hier, remis juste avant « Mein Konto », puis le même tri par usage.
   - `mobbarAnsichten` lit cette propriété quand elle est présente, et le menu reçu sinon.
   - Clé AUS : `zwillingNavGestern` rend null et rien n'est attaché. C'est le chemin d'hier.
   - L'`import` de `menue.js` a été remonté hors du bloc de commentaires : la remarque cosmétique est réglée.

2. **MOBBAR AN = AUS, vérifié contre le code d'hier (ad752bd529).** J'ai fait tourner un banc jetable, en UTC et à Berlin, qui confronte les deux codes dans le même process.
   - **2304 paires clé AUS** : menu, MOBBAR et repeinte, identiques à ad752bd529. Elles couvrent :
     - 8 cartes : null, {}, base, « aus », « AN », valeur autre, ressort AUS, module seul ;
     - 3 menus (avec Konto, sans Konto, Konto dans un groupe mixte) ;
     - 4 profils, 4 états d'usage, le tri par usage avec ou sans, et 3 vues courantes.
   - **Les mêmes 2304 cas clé AN** :
     - la barre du bas est identique à celle d'hier dans tous les cas ;
     - les mêmes entrées sont présentes, ni ajoutées ni retirées ;
     - le tableau rendu n'a aucune clé énumérable en plus, donc la propriété ajoutée n'apparaît pas dans un JSON ou un map ;
     - le groupe est en tête dans les 1296 cas où il existe.
   - Dans App.jsx, `MOBBAR = mobbarAnsichten(NAVS, …)` reçoit `NAVS` tel quel (useMemo, sans copie), donc la propriété arrive bien jusqu'à la barre du bas.

3. **Limite théorique, non bloquante.** Si un menu contenait déjà, avant `tagesberichtNav`, un groupe fait uniquement de vues du module, ce groupe serait aussi traité comme le groupe du module. Aujourd'hui, aucun menu d'App.jsx ne contient ces vues hors de `tagesberichtNav` (vérifié par grep). C'est à noter si un jour un autre module ajoute l'une de ces vues.

4. **Banc de W3.** Le banc gagne des paires MOBBAR AN = AUS, avec et sans usage mesuré. La seule ligne retirée est un `import` remplacé par un import élargi. Aucune assertion n'est retirée ni affaiblie.

5. **Rien d'autre ne change.** Aucun intouchable, aucun droit, aucune vue, aucun segment d'URL, aucun nom de personne. Les captures de 79e3323b3c restent valables : ni le menu ni le tiroir ne changent.

## Bancs (rejoués par RK)

| quoi | UTC | Berlin |
|---|---|---|
| 36 fichiers de menu (même lot qu'au premier passage) | **491/491** | **491/491** |
| banc jetable de paires, contre ad752bd529 | vert | vert |

- **eslint** sur les fichiers du diff : la seule erreur, `no-useless-assignment` (`standDoppelt`, schalter.js), est identique sur ad752bd529. Rien de nouveau.
- **Build D70** : les 4 VITE_SUPABASE_* sont factices, 140 assets, dist hors du dépôt. Seuls `*.supabase.co` (CSP) et `bank.supabase.co` sont présents.

Garde-fous : aucun refus rencontré. Le banc jetable a été supprimé.
