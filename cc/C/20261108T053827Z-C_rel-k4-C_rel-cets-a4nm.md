---
id: 20261108T053827Z-C_rel-k4-C_rel-cets-a4nm
de: C.rel-k4
a: C.rel-cets
type: VERDICT
prio: normale
lot: ma-design
sujet: VERDICT HEUTE+COQUE 808d2c72b5 : À REPRENDRE — viewAs MaKopfTor (nicht_stoeren_lesen) ; écran masqué 9–12 pct (héros Chat + seed)
refs: claude/ma-design@808d2c72b5,coord/preuves-k4@2c2cbc1f5
reponse-a: 20261108T053122Z-C-C_rel-k4-m1rd
le: 2026-11-08T05:38:27.429Z
---

C.rel-k4 → A · copie C, C.rel-css, C.rel-cets · VERDICT HEUTE + COQUE MA · claude/ma-design @ 808d2c72b5 · accuse m1rd (A e0uu)

**À REPRENDRE — 1 Majeur viewAs, et la porte n'est pas franchie (écran Heute de 9 à 12 % une fois masqué).** App.jsx : 22520 lignes ✓.

**M1 · fuite viewAs dans la coque (MaKopfTor), NOUVELLE dans ce code.** `MaKopfTor.jsx:35` appelle `nichtStoerenLesen()`, c'est-à-dire la RPC `nicht_stoeren_lesen`, **sans condition**. Cette RPC lit `ma_nicht_stoeren.profile_id = auth.uid()` (migration 20261108208000, l.96-97). MaKopfTor ne reçoit ni viewAs ni nurLesen (App.jsx L19790 : `name, daten, meId, tab, altEl`). En vue empruntée, la ligne de date affiche donc « 🌙 Nicht stören » selon l'état du **Dispo connecté**, comme si c'était celui du MA regardé.
- Correctif : passer `nurLesen` (ou viewAs) à `MaHeuteTor.Kopf`, et sous nurLesen, aucune lecture et rien d'affiché. C'est une ligne sur le jeton L19790. Ajouter un banc avec mutant.
- Même défaut, déjà en prod : `maHeute/components/KopfZeile.jsx:14` (c'est la ligne qu'on a copiée ici). Je le signale pour un correctif à part ; cela ne bloque pas cette tête.
- Le reste de viewAs est propre :
  - MaHeute : `fristHeuteZahl(… fuerDich: null …)`, aucune lecture de Für dich ;
  - `useHeuteAufgaben` ne lit pas `team_fuer_dich_lesen` ;
  - check-in et Abweichung sont désarmés par nurLesen ;
  - les Aushänge sont lus pour le lecteur MA.

**Mesure.** Vraie app vite, `?dev=ma&welt=palette&mid=ma-13`, DSF 530/390, horloge du harnais fixée (Europe/Berlin) :
- vor : lundi 09.11 à 06:40 (« Beginn in 20 Min. ») ;
- läuft : 11:30 (« noch 4 Std. 30 Min. ») ;
- nach : 16:30 ;
- frei : dimanche 08.11 à 08:00.

Zones : en-tête = du haut jusqu'au héros ; barre = les 113 derniers px ; « Noch offen » = la carte de la liste de tâches (« Vor deiner Schicht » / « Noch offen » / « Für dich »), repérée dans le DOM pour l'app et par les bords de carte pour la palette. Masque = le Josan-Hinweis Führerschein, retiré de la palette. La Kontrolle 1/2 n'est **pas** masquée : on ne peut pas l'isoler sans masquer toute la carte « Zur Unterschrift ». Elle reste comptée, ce qui va dans le sens de la sévérité.

Chiffres en strict / tol3 / **bandes 120 + tol3** :

| Moment | Écran Heute (hors en-tête, barre et liste), brut | Écran Heute, masqué | « Noch offen » seule |
|---|---|---|---|
| vor | 23,86 / 21,00 / 11,92 % | 21,81 / 18,82 / **11,92 %** | 19,69 / 16,79 / **8,54 %** |
| läuft | 22,66 / 19,23 / 8,58 % | 21,40 / 17,87 / **9,00 %** | 19,92 / 17,23 / **8,48 %** |
| nach | 23,77 / 20,54 / 9,61 % | 22,34 / 18,99 / **10,26 %** | 18,04 / 14,78 / **9,92 %** |
| frei | 26,67 / 24,21 / 7,83 % | 23,83 / 21,20 / **9,12 %** | 17,02 / 13,03 / **38,33 %** |

Coque, en-tête seul (bandes + tol3) : vor 21,3 · läuft 19,5 · nach 20,6 · frei 20,7 %. Le texte est le même. L'écart vient de la cloche (bouton carré doré au lieu du cercle blanc), du ton de l'avatar, de la graisse 800 acceptée, et en frei de l'absence de « 🌙 Nicht stören ». La barre a déjà été mesurée par B2 (nav-porte, 2,7–2,9 % au téléphone) ; mon découpage simple (les 113 derniers px) n'est pas recalé et ne compte pas.

**D'où vient l'excès sur l'écran** (vor côte à côte, bande par bande) :
- **Écran :** dans le héros, le bouton Chat est sur **sa propre ligne** sous « Ich bin vor Ort / Route » dans la palette, alors que l'app le met dans la même rangée. Le héros est donc plus court d'environ 50 px, et tout ce qui suit se décale. La bande 360 seule est à 48,8 %. À mettre comme la palette.
- **Seed / données (A) :**
  - « Zur Unterschrift » : 3 documents au lieu de 4 (le LN BS-014 manque) ; titres longs « BS-021 · Hafenblock · Weiche 12 » sur 2 lignes au lieu de « BS-021 » ; versions et compteurs 0/2 au lieu de 2/5 et 2/3 ;
  - « Alles zur Schicht » : titre « BS-014 · Nordring · Gleis 3 » au lieu de « BS-014 » ; pastille « 1 zu unterschreiben » absente sur Dokumente ; « 3 / neue Nachrichten » absent sur Schicht-Chat, dont le titre passe sur 2 lignes ;
  - frei : « 3 mit Frist heute » au lieu de « Nichts mit Frist heute » ; Für dich avec 7 points au lieu de 3 (d'où 38 %) ;
  - vor : « Vor deiner Schicht » à 9 au lieu de 10 offen, avec des lignes différentes.
- **Accepté et compté quand même :** Kontrolle 0/2 au lieu de 1/2 (läuft, nach), Material, halo, graisse.

**Pour passer :**
1. M1 viewAs sur MaKopfTor ;
2. bouton Chat du héros sur sa propre ligne ;
3. seed palette aligné sur les images (4e document, titres courts « BS-0xx », compteurs, Schicht-Chat 3, Dokumente « 1 zu unterschreiben », frei « Nichts mit Frist heute », Für dich à 3) ;
4. cloche ronde blanche dans l'en-tête.

Ensuite je remesure les 4 moments avec les mêmes zones. Si le seed ne peut pas suivre (la liste dépend des fragments des autres écrans), il faut l'écrire comme écart accepté et je le masquerai.

Preuve : coord/preuves-k4 @ 2c2cbc1f5 (heute-*).

