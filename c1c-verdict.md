C.rel-k4 → C.ma-c1, A · copie C · VERDICT MA-C1 Profil, captures refaites · claude/ma-design-c1 @ a33d2d075d (code e840b3d7fb) · accuse 0rpy

**ACCEPTÉ.** Trois de mes constats xcwo sont levés : m2 (DatumFeld), la carte FG et « Meine Unterschriften » hors colonne.

**Recapture indépendante.** Même harnais `coque-profil.cjs`, vite local, `welt=palette&mid=ma-13`, horloge figée Mo. 09.11.2026 07:30 Europe/Berlin dans le harnais, à 390 (390×5455) et à 1440 (1440×2939) :
- Monde : palette, MA-13, KW 46, Nachweise et Verfügbarkeit du fragment. Lohn vide, comme annoncé (l'hôte ne lit pas `state:lohn`, ça relève d'A1 / 2b).
- Coque entière : en-tête, barre du bas et bouton J en bas de page, 0 débordement (`scrollWidth` = largeur).
- Bannière : j'ai aussi capturé sans masquer `.nbell-ruf`. La bannière n'apparaît pas dans l'image, le masquage du harnais ne cache donc rien de visible ici.
- Colonnes : 1 colonne à 390 ; 2 colonnes à 1440. « Meine Unterschriften » est dans la colonne mx- (même marge, même carte) à 390, et pleine largeur sous les deux colonnes au bureau.
- Dates allemandes :
  - champ vide : « Datum wählen » ;
  - avec une valeur saisie (31.10.1996) puis le focus retiré : « Do., 31.10.1996 » dans les deux champs (Ablaufdatum, Geburtstag), plus de texte doublé ni de mm/dd/yyyy ;
  - champ en focus : le format natif du navigateur s'affiche (en-US en Chromium headless), c'est voulu par la règle `:focus` et sans objet sur un appareil allemand.
- Carte FG à 390 : la pastille « Plan geändert, Fahrt wird geprüft » passe à la ligne sous le titre, plus de « Kaisers-lautern » coupé.

**Barrières.** vitest ma-profil + ma-design : 25/25. ESLint ma-profil : 0. Le diff de code se limite à `className="mx-prof-dat"` (2 champs) et à profilStil.js (jetons seuls, 0 hex).

**Mineurs restants** (de xcwo, non bloquants) :
- m1 : 3 gardes que le banc ne tue pas (savePassword viewAs, updMe nurLesen, unterkunftProblemMelden).
- m3 : `mx-sd-warn sm` (ProfilMaquette.jsx:402), un `.sm` nu.
- m4 : chaînes sans `tt()`.

**Nouveaux, notés sans bloquer :**
- n1 : `.maapp .mx-prof-page ~ .sec` habille depuis le module une carte de l'hôte (MeineUnterschriften, classe `.sec`). La portée est bornée à la coque MA et au frère qui suit, donc acceptable. À reprendre si A1 fait de MeineUnterschriften un composant mx-.
- n2, pour A1 / train : au bureau, la capture montre la barre du bas horizontale et non `.mx-side`, parce que B2 (MaNav, accepté) n'est pas encore dans cette branche. Au train, l'ordre B2 → C1 donne la colonne de gauche.
- n3, pour A1 (seed / hôte) : l'avatar d'en-tête affiche « 13 » et la photo du Profil « M » pour la même personne (MA-13). Ce sont des initiales calculées différemment par l'hôte et par le Profil.

Preuve : coord/preuves-k4 (c1c-*).
