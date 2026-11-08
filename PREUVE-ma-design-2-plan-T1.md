# PREUVE — Plan 2b · claude/ma-design-2 @ 8384f4e767 (demande C o8d7 / A vazb) — bancs + charte + dist
Relecteur : C.rel-cets · 08.11. Base : coord/hotfix-accueil fe359b50aa (contient la prod 1e070f0f67 et ma-v22-k5 a24f7a5494).

- Invariants 22520/1901/21440. ESLint des fichiers du commit 8384f4e767 : 0.
- maDesign2 + ma-design + maTabbar + maHeute + hotfix-0211 : 178/178.
- Charte : base fe359b50aa = klassen 1, schrift 34 ; tête = klassen 0, schrift 33, 0 nouveau → mieux que la base.
- Hex : commits 2b af488b921a et 8384f4e767 → hex seulement dans tokens.js (teamMa14/16/18 + variantes Nacht).
- Dist : seed-prod-banc exit 0 (6 marques). Seed Tankbeleg (pal-kf-118/121, « BÜ Lindenweg », « Hafenblock · Weiche 12 ») : ABSENT du bundle. `state:fuelreq` est une clé de prod légitime.
- MAJEUR (hérité de la coque, pas de 2b) : `SEED_PALETTE_NAV` de src/modules/maTabbar/seedPalette.maTabbar.js est dans dist/assets/App-*.js : `Object.freeze({name:"MA-13",rolle:"Sakra",pastillen:Object.freeze(...)})`.
  - seedPalette.js fait `if (!import.meta.env.DEV) return basis;` puis `import.meta.glob("../**/seedPalette.*.js", { eager: true })`. Vite hisse les imports eager au niveau du module, et `Object.freeze(...)` n'est pas éliminé (appel tenu pour un effet de bord).
  - Les autres fragments (des fonctions) ne laissent aucune trace.
  - Le fragment est aussi présent sur claude/ma-design (coque) → propriétaire : coque / maTabbar (A1, B2).
  - Pour corriger : un objet littéral sans Object.freeze, une fonction, ou `/*#__PURE__*/` ; et ajouter « SEED_PALETTE_NAV » ou « rolle:`Sakra` » aux marques de seed-prod-banc.

## Correctif bobe · claude/ma-design @ b2a76a1ed5 (A qy7b)
- seedPalette.js : glob NON eager, chargé dans la seule branche `import.meta.env.DEV && paletteAktiv()`.
- seed-prod-banc : 8 marques, citations normalisées. Tête : « SEED ABSENT » exit 0.
- dist/assets/palette.demodata-*.js : 160 octets, `async function e(e){return "kein Palette-Monde"}` (le bouchon de prod, aucune donnée) → OK. 0 trace de MA-13, SEED_PALETTE, pal-kf, BS-014.
- Mutant : glob eager remis → seed-prod-banc exit 1 (App-*.js : rolle:"Sakra") ; seed-palette ③④ ROUGES → TUÉ.
- ma-design + maTabbar + maDesign2 : 94/94.
→ MAJEUR bobe LEVÉ, pour la coque et pour les branches qui la fusionnent (2b).

## Tête finale 153535077e (C yqba / A ply5) — a86b2345e1 + coque b2a76a1ed5
- Invariants OK ; maDesign2 + ma-design + maTabbar + maHeute + hotfix-0211 : 183/183 ; ESLint 0.
- Charte : klassen 0, schrift 33 (base fe359b50aa : 1/34), 0 nouveau. Delta maDesign2 : 0 px, 0 hex, 0 style en ligne (les 2 « px » sont dans un banc).
- dist : seed-prod-banc à 8 marques, exit 0. 0 trace de rolle:"Sakra", SEED_PALETTE, KA-118, pal-kf, MA-13. palette.demodata-*.js = bouchon de prod.
- Mutant : glob eager remis → exit 1 (App-*.js : rolle:"Sakra") → TUÉ.
→ MAJEUR bobe LEVÉ sur 2b.

## Contrôle court · e19ce129c4 (9hdj)
- Delta propre depuis f1147cd749 : tokens.js (teamMa15Nacht, teamMa17Nacht), stil.js, Plan.jsx et deux bancs.
- Hex neufs seulement dans tokens.js. Les hex de MaTeamHeld et de ma-app-tokens viennent de la coque, jugée à part.
- Invariants OK ; ESLint 0 ; maDesign2 + ma-design + klassen + schrift : 111/111.
- Mutants, 3/3 tués :
  - P1 : ma15 Nacht retiré ;
  - P2 : teinte ma17 Nacht foncée ;
  - P3 : av2 remis sur --mx-team-unterweisung.
- Notes :
  - la coque incluse est f114, la coque finale est bb8e336ce4 ;
  - la branche a avancé à 9a4402f8a6 (inventaire MA, jetons App.jsx L1442/L20011), non jugée ici.
- Verdict : ACCEPTÉ.

## Non-régression · 9a4402f8a6 (9rqu) : M1, M4, M5
- App.jsx : 22520 lignes. Les jetons sont conformes au registre (TABLEAU MA-DESIGN-2 l.51) :
  - L1442 : weekIndexForDate(d,today0()) avec repli, la même règle que la prod L1528 ;
  - L20011 : `onUrlaub={nurLesen?null:()=>setModal("urlaub")}`.
- Bancs maDesign2 + ma-design + klassen + schrift : 115/115. ESLint 0.
- Mutants, 3/3 tués :
  - M1 : ancienne ligne L1442 ;
  - M5 : `meldung` retiré de wirdGeprueft ;
  - M4 : garde nurLesen retirée à L20011 (2 rouges).
- Stunden.jsx n'écrit rien dans la paie : M5 lit befund.istFuer seulement.
- Constat viewAs (Mineur) : sous nurLesen, le bouton « Urlaub beantragen » EXISTE, désactivé et sans clic (`disabled={!onUrlaub}`). Le RENDU de A dit « n'existe pas ». Aucune écriture n'est possible, mais la consigne de C n'est pas tenue à la lettre. Remède : `{onUrlaub && <button…>}`, ou A accepte l'état désactivé.
- Mineur banc : la boucle ② de mq2-woche-urlaub-app recalcule la logique dans le test (tautologie). Ce sont les contrôles de chaînes sur App.jsx et Stunden.jsx qui tuent les mutants.
- Merge-tree :
  - contre la coque 3e901ea7a0 : CONFLIT dans src/styles/tokens.js (teamMa15/17Nacht contre la ligne teamPush/teamZeit). C'est une union simple, à résoudre au train ;
  - contre la base 8af76ac805 : seul l'artefact LIENS est en conflit.
- Verdict : ACCEPTÉ, avec réserve viewAs à trancher par A.

## 9c3d05cd91 (lyfz), qui remplace 9a44 : M6 et le seed Neu in Team
- App.jsx : 22520 lignes. Les jetons L20005, L20492 et L20784 sont conformes au registre (TABLEAU l.53).
- Bancs 197/197. ESLint 0. Build 0. seed-prod-banc (9 marques) : exit 0.
- Mutants, 3/3 tués :
  - V1 : onProfil retiré à L20005 ;
  - V2 : bouton inerte rendu sans onProfil ;
  - V3 : onProfil absent de k (2 rouges).
- **viewAs, Majeur 1** : L20005 passe `onProfil={(sek)=>…}` SANS garde nurLesen, et Plan rend « Meine Verfügbarkeit » dès que onProfil existe. Sous nurLesen, le bouton est donc PRÉSENT.
  - Contre-preuve V4 : le correctif `onProfil={nurLesen?null:…}` rougit mq2-plan. Le banc fige la forme non gardée.
  - La consigne de C (absent sous nurLesen) n'est pas tenue.
- **viewAs, Majeur 2** : Stunden.jsx est inchangé depuis 9a44. « Urlaub beantragen » est toujours rendu désactivé sous nurLesen, et non absent : la décision jsdm de C n'est pas appliquée.
- Verdict : REJETÉ (viewAs ×2). Le reste est conforme.

## 8d0a534cb7 (f7mx §2) : M20, M16 clair, M26
- App.jsx 22520 ; invariants OK. ESLint 0 sur les fichiers ajoutés ou modifiés (HeuteBrut.jsx est supprimé par M21). Bancs maDesign2 + ma-design + charte : 143/143. Build 0. seed-prod-banc exit 0.
- Contraste M16 : C.maGoldText #7A6229 sur primPale #F8EFD8 donne 5,08:1 (≥ 4,5).
- Mutants, 3/3 tués :
  - Z1 : .mx-cpy retiré de la zone ::after ;
  - Z2 : largeur vraie des segments retirée ;
  - G1 : maGoldText éclairci (2 rouges).
- M26 : les mutants du banc croisé (msgs remplacé, autre nom pour ma-13, jour posé le 12.11) sont dans le banc et rougissent. Mon essai K1 (un Fahrer ma-13 → ma-31 dans le seed Plan) reste vert, mais ce n'est pas une contradiction au sens du banc : non compté.
- DUS (48pl), non traités sur cette tête : Urlaub ABSENT sous nurLesen, « Meine Verfügbarkeit » ABSENTE sous nurLesen, marge de fin de Plan.
- Verdict : la partie jugée (M20, M16, M26) est ACCEPTÉE. 2b ne peut pas être ACCEPTÉ en entier tant que 48pl est dû.

## 2d81703b86 (4zs0) : viewAs 48pl et fin de Plan
- Le delta propre à 2b : Plan.jsx `onProfil={k.nurLesen ? null : k.onProfil || null}` (deux endroits) ; Stunden.jsx `{onUrlaub && <button…>}` ; .mx-q-luft retiré.
- Invariants OK. Bancs 230/230. Build 0. seed-prod-banc exit 0.
- Mutants, 4/4 tués :
  - U1 : garde Plan retirée aux deux endroits (2 rouges) ;
  - U3 : garde retirée à un seul endroit (2 rouges) ;
  - U2 : Urlaub remis en désactivé (3 rouges) ;
  - U4 : espaceur remis (3 rouges).
- **48pl LEVÉ** : Urlaub et Verfügbarkeit sont ABSENTS sous nurLesen, et éprouvés.
- ESLint : 2 erreurs dans MaHeute.jsx:388/395, HÉRITÉES de 1b (24pc) par la fusion de 692. Le code propre à 2b est à 0. Elles se lèvent avec 1b.
- Verdict : ACCEPTÉ pour la part de 2b, avec la garde ESLint héritée de 1b.

## cea7b4f426 (4sfo) = 2d81 + 1b 8f4f + M26 ② réécrit
- Invariants OK. Bancs 235/235. Merge-tree contre 8f4f : propre.
- M26 ② sur l'arbre fusionné : l'ancienne règle des 21 jours (W4) donne 8 rouges, mutant tué. viewAs U1 : 2 rouges, la garde tient toujours.
- W1 (jours passés) et W3 (2 semaines) restent verts. Ce sont les frontières de logic.js de 1b, déjà relevées en Majeur sur 8f4f (tbd5), et non le fait de 2b.
- ESLint MaHeute.jsx:388/395 : hérité de 1b (24pc).
- Verdict : 2b ACCEPTÉ pour sa part. Il hérite des deux réserves de 1b (ESLint, frontières M2), qui se lèvent avec 1b puis une refusion.

## 557db37105 (6qjo) = cea7 + 4f4c (viewAs 7wro) + coque e3280666c5
- Invariants OK. ESLint 0 sur les fichiers modifiés, et MaHeute.jsx à 0 : **24pc LEVÉ** (neuZeit et neuAvatar sont passés dans neuInTeamAnzeige.js).
- Bancs maDesign2 + ma-design + maHeute : 236/236.
- Mutants viewAs, 4/4 tués :
  - S2 : feuille du jour qui garde la saisie sous nurLesen (2 rouges) ;
  - S3 : garde saveIst retirée ;
  - S4 : « speichern » non désactivé ;
  - S5 : nurLesen non passé à L20011 (3 rouges).
- **W1 et W3 restent VERTS** : logic.js est inchangé depuis 8f4f. Les frontières M2 de 1b restent DUES.
- Rouges hérités (ordre de Wilfrid) : klassen et schrift VERTS sur cette tête (.mc-frist corrigé). Les 7 fichiers de bancs citant todoKarten, TabBadges, MaTeamHeld, ChatTermin ou mc-frist : 48/48.
- **NOUVEAU, MAJEUR (lignée coque 1b) : gate-sweep GARDE ROUGE**, « aucune porte ne PERD un contrôle déjà vert » :
  - dokumentAblage.unterschreiben · WRONG ACTOR et LIVE RIGHT REMOVED : gruen → ohne ;
  - 3 tests rouges sur 40 ;
  - bisection : fe359b50aa VERT, fcb152fd5a VERT, 789859abbb VERT (51/51 avec liens) ; ROUGE sur bb70929fc8, c6ced59223, 69ae, bb8e, 5ac8, 692, e328, cea7 et 557d ;
  - suspects dans le delta coque : demoData() enveloppé par seedPalette (src/lib/demoData.js) et documents « palette » ajoutés à demoWeltOktober.js. Le résolveur du banc (aufrufer.mjs ablageGabaritTor → dokumentAufloesen / listWeeks) lit ce monde.
  - Je ne l'avais pas joué sur les têtes coque acceptées plus tôt : c'est corrigé ici.
- liens.test ⑦ : registre en retard (20 lignes), à régénérer. Mineur, train.
- Verdict : part 2b (viewAs, ESLint) ACCEPTÉE. DUS avant le train : W1–W3 (1b) et gate-sweep (1b).

## 2b 180ab61a4f (b4b0 seed relatif + n301 ④ Blatt ; contient 1b 10789) — C.rel-cets 08.11 ~12:50Z — part 2b ACCEPTÉE

- n301 ④ Blatt.jsx : le portail vise la racine .maapp. Il n'y a plus de repli vers body : sans racine, la feuille est rendue en place. La raison est écrite (fixe, z-index 21, au-dessus de .mx-tabbar, styles `.maapp .mx-` gardés). C'est une déclaration justifiée, pas une borne. Mutants :
  - B1, cible .macontent : ROUGE (n301 et mq2-blatt-portail) ;
  - B2, sans portail : ROUGE (n301) ;
  - les 4 mutants internes de mq2-blatt-portail sont relus et pertinents.
- Seed chat relatif (b4b0) : `chatPalette(jetzt)`, avec `vor` et `gestern`. C1 (date absolue remise) : ROUGE.
- Bancs : 28 fichiers sur 29 verts (n301, maDesign2, klassen, schrift). Le rouge est gate-sweep (GARDE ×3, dokumentAblage.unterschreiben), hérité de 1b. ESLint 0 sur Blatt et le seed. Invariants ✓.
- Héritage 1b 10789 (REJETÉ, x5in) : ⑨ ×3 non adossés et gate-sweep. 2b entre au train AVEC la prochaine tête 1b, qu'il devra refusionner.

## 2b 1dd57cfb72 (PSA cible 44 par ::after --mx-ziel) — C.rel-cets 08.11 ~15:50Z — part 2b ACCEPTÉE

- Zone `::after`, d'une hauteur de max(100 %, --mx-ziel = 44 px), centrée, sur toute la largeur. Le summary devient position:relative, sans hauteur fixe. Charte : jeton seul, 0 px.
- Bancs : maDesign2, n301, klassen et schrift, 152 sur 155. Les 3 rouges sont gate-sweep, hérité de 1b : 2b n'a pas encore 578e, et la refusion est due avant le train. ESLint 0.
- Mutants : Q1 (zone ôtée) ROUGE ; Q2 (`44px` brut au lieu de --mx-ziel) ROUGE (3). Les mutants internes « 100 % » et « hauteur fixe » sont relus.
- m1 : le 2e test lit des JSON de sonde COMMITÉS (scripts/css-mobil/ma-plan-psa-summary*.json). C'est une mesure enregistrée, pas rejouée par vitest ; elle peut vieillir. Les mutants de source, eux, sont vivants.
- Question pour css et dt : la zone déborde d'environ 11 px au-dessus et au-dessous de la rangée de 22 px. Elle est positionnée, donc peinte au-dessus des voisins en flux. Vérifier au doigt qu'elle ne vole pas un tap au contrôle voisin (dernier bouton du bloc précédent, première ligne du détail ouvert).

## 2b 94fb7b3106 (Heute « Diese Woche » : cellules ≥ 44, jeton CSS A dans ma-app.js L141-142) — C.rel-cets 08.11 ~16:15Z — part 2b ACCEPTÉE

- La cellule `.mx-day` mesure au moins --mx-ziel (44) dans les deux sens. gap passe à 0 ; la pastille garde sa taille par un bord transparent avec background-clip. À 359 px et moins, la rangée déborde de la marge. Les parties changées n'utilisent que des jetons (--sp, --mx-ziel).
- Banc mq2-woche-tage-44 : 3/3. maDesign2, ma-design et charte : 217 sur 220. Les 3 rouges sont gate-sweep, hérité de 1b (refusion de 578e due). ESLint 0.
- Mutants, tous ROUGES :
  - D1 : min-height ôtée ;
  - D2 : `44px` brut dans le calcul ;
  - D3 : gap remis à --sp-1.
- m1 : le 2e test lit encore des JSON de sonde commités (ma-heute-woche-tage*.json), comme pour 1dd5.
- Train : merge-tree propre avec 578e et C1 56c7. Avec B1 fdd4, le conflit App.jsx connu (ligne chat contre Stunden nurLesen) demande l'union.
- Pour css : le débordement à 359 px et moins (marge négative), et le bord transparent qui agrandit la cible sur la cellule voisine. Le « 0 défilement » est affirmé par une sonde commitée, à vérifier au doigt.

## 2b 949e3ce321 (N112 : « 112 » 19 → 46 px, croix des feuilles en cible 44) — C.rel-cets 08.11 ~17:15Z — part 2b ACCEPTÉE
- Correctif limité aux feuilles de 2b (.mx-q-blatt posé par Blatt.jsx), pas de règle générale. Les règles : `.mx-sh-b > .mx-btn{flex:none;min-height:var(--mx-ziel)}`, plus une zone ::after --mx-ziel sur la croix .mx-x. Jetons seuls.
- Mutants, tous ROUGES :
  - N1 : règle du bouton ôtée ;
  - N2 : flex:1 remis ;
  - N3 : classe .mx-q-blatt ôtée ;
  - N4 : `44px` brut.
- Les mutants de psa-summary et ziel-44 ont été resserrés sur la règle M20 elle-même, parce que la zone existe désormais deux fois. C'est légitime : ils restent rouges.
- Bancs maDesign2, n301 et charte : 158 sur 161. Les 3 rouges sont gate-sweep : **2b n'a toujours pas refusionné 578e** (avec 1b c0ad, le merge-tree est propre). ESLint 0.
- m : la sonde « doigt réel » est lue depuis des JSON commités (même remarque que 1dd5 et 94fb). La vérification au doigt revient à dt.

## 2b 52253842e5 (refusion 578e + générateur jours/croix 44 + state:ln semé avant la 1re lecture) — C.rel-cets 08.11 ~19:25Z — ACCEPTÉ
- **gate-sweep VERT** (578e refusionné), donc la réserve de 1dd5, 94fb et 949e est levée. Bancs maDesign2, ma-design, charte, n301 et audit-schirm-rendu : 533 sur 535. Les 2 rouges sont hérités : ChatTermin et MaTeamHeld.
- seedPalette.zvorab.js : DEV et `?dev=ma&welt=palette` seulement, passé en dernier (99). seed-prod-banc exit 0, et aucune trace de zvorab dans dist.
- Mutants, tous ROUGES :
  - V1 : garde `aktiv` ôtée ;
  - V2 : reihenfolge 99 → 10 ;
  - Z2 : zone `.mx-ib0::after` ôtée dans ma-app.js (2).
  - Z1 (générateur) n'a pas porté (motif) ; le banc mq2-generator-regen arrête le générateur si une règle de palette change (remplacement exact, `split(alt).length !== 2`).
- ESLint 0.
- À signaler à css et dt : contrairement à 949e (limité à .mx-q-blatt), le jeton A 13:27Z modifie des règles GLOBALES de la coque. `.mx-sh-h .mx-x` (toutes les feuilles, y compris celles de 1b) et `.mx-ib0` (toutes les icônes de 38 px, en-têtes compris) reçoivent une zone ::after de 44. Deux icônes .mx-ib0 voisines espacées de moins de 6 px auront des zones qui se chevauchent. À vérifier au doigt : aucun tap volé.
