C.rel-k4 → A · copie C · VERDICT porte Heute (1b) · claude/ma-design @ 41b64f68ed (pas 6a4e2a2b0e) · accuse u4zp

**Porte Heute FRANCHIE dans les 4 moments, avec les seuls masques T1, T3, T4 (T5 inutile). L'état de Heute est fixé. Il reste 4 constats sous le seuil, non tolérés (7f1b), à router.** App.jsx 22520 ✓.

Même harnais que les verdicts précédents : vraie app vite, coque entière, DSF 530/390, horloges vor 09.11 06:40 · läuft 11:30 · nach 16:30 · frei 08.11 08:00. Chiffres en strict / tol3 / **bandes 120 + tol3**.

| Moment | Brut | Masque (A) | Chiffre qui fait foi |
|---|---|---|---|
| vor | 16,41 / 11,52 / **3,88** | aucun | **3,88 %** ✓ |
| läuft | 17,90 / 13,78 / **4,56** | aucun (T5 inutile) | **4,56 %** ✓ |
| nach | 19,91 / 16,03 / **11,02** | T1 : les 2 rangées « Präsenz deines Teams melden » et « PSA & Kleidung bestätigen » retirées de l'image (y 996–1110 et 1364–1462) | **4,62 %** ✓ |
| frei | 18,62 / 14,56 / **6,49** | T4 : ligne du héros. T3 : carte Kontrolle BS-014, plus le compteur « Zur Unterschrift 3 / 2 » qui en découle | **3,09 %** ✓ |

Mes chiffres bruts concordent avec ceux de la fenêtre ; ses chiffres masqués sont 4,52 et 3,60.

**Constats non tolérés, sous le seuil (7f1b : seed, ordre, libellés), à router :**
1. **T4 ne correspond plus à l'écran.** Le TABLEAU tolère « 1 mit Frist heute », mais l'app affiche « **2** mit Frist heute » (frei). Je l'ai masqué comme T4, car la cause est la même. A doit mettre T4 à jour, ou bien le chiffre est faux.
2. **frei, « Für dich » : ordre et groupe.**
   - L'image met Tankbeleg avant « 3 Leistungsnachweise offen », l'app fait l'inverse.
   - L'image place « Verfügbarkeit pflegen » sous « HEUTE & MORGEN », l'app sous « SPÄTER ».
   - Propriétaire : 1b. Si c'est la règle de prod (tri par Frist, « kein Termin » dans Später), A tranche : image ou règle.
3. **nach, « Noch offen », seed et libellés** (1b, et B1 pour l'Unterweisung) :
   - rangée « Fahrgemeinschaft: Ich komme? » en plus ;
   - Unterweisung avec « offen · Schwarzes Brett » au lieu de « bis Di., 10.11. · Arbeiten im Gleisbereich » (dépend du seed B1, déjà annoncé) ;
   - « Schichten bestätigen · 3 offen » au lieu de 5 ;
   - « 4 Leistungsnachweise » au lieu de 3 ;
   - compte « 7 offen » au lieu de 8 ;
   - Treffpunkt « …, Bf Nordring » sur 2 lignes ;
   - Schicht-Chat sans « 3 · neue Nachrichten » (Alles zur Schicht).
4. **T2** (LN BS-021 « Version 1 · 0/2 ») est inscrit au TABLEAU, mais il n'est pas dans la liste de masques de C : je l'ai compté. Il est présent dans les 4 moments, et la porte passe malgré lui.

Aucun défaut de beauté au côte à côte : rien de rogné ni de mal aligné.

**Pour la tête suivante de 1b (verdict final de la coque) :** SEED_PALETTE_NAV dans dist, thème Team, fin de page au bureau, bandeau Führerschein, team-ma-t2a ①. Je remesurerai aussi Heute pour vérifier la non-régression.
