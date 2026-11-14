import io, sys
p = "src/__tests__/lauf4/konversion-1-7.test.js"
s = io.open(p, encoding="utf-8").read()
ancre = '  it("⑦ chaque porte nommée existe au Gate Sweep'
assert s.count(ancre) == 1, "ancre ⑦ introuvable ou multiple"
acte = """  // 14.11.2026 — IDEMPOTENCE RETIRÉE DE DEUX GESTES DU 30.11, À LA SOURCE
  //  (décision M4, A5, option 1 « à la source »). Les deux gestes
  //  « 2026-11-30|fuhrpark|funktion|fuhrpark-verbrauch-einstellungen#v3 » et
  //  « 2026-11-30|lohn|funktion|lohn-konfig-auto#v3 » nommaient IDEMPOTENCE
  //  dans leurs `kontrollen`. Cette clause exige des contrôles VERTS de la
  //  porte ; au registre, celui-là ne l'est pas pour leurs deux portes :
  //  stand « ohne », grund I0, clause écrite en entier — « Das Tor schreibt
  //  den Schlüssel als Ganzes (Regel, Satz, Woche, ganze Karte): eine
  //  Wiederholung ersetzt, sie häuft nichts an »
  //  (fuhrparkRepository.einstellungenSpeichern, lohnRepository.konfigSetzen).
  //  Les deux lignes sont donc retirées du Drehbuch tenu à la main
  //  (drehbuch/2026-11-30.v3.json) : 2 lignes en moins, 290 gestes intacts,
  //  rien d'autre touché. Le JSON n'accepte pas de commentaire : la raison
  //  vit ici et dans le message du commit.
  //  LE COMPORTEMENT N'EST PAS PERDU, il reste MESURÉ dans la fiche de chaque
  //  porte, bloc `idempotenz` : fuhrpark — reposer les mêmes valeurs réécrit
  //  les deux mêmes nombres, aucune entrée de plus, une ligne de Verlauf de
  //  plus (src/modules/fuhrpark/repository.js:567) ; lohn — rejouée avec le
  //  même patch, la porte ne trouve aucun champ changé et n'écrit aucune ligne
  //  de Verlauf (src/modules/lohn/repository.js:686). Retirer le contrôle du
  //  geste ne retire aucune assertion : le geste cesse de PROMETTRE un vert
  //  que le registre ne donne pas.
  //  MESURE DU RESTE, pour que personne ne généralise d'ici : 1 847 gestes
  //  livrés nomment IDEMPOTENCE ; 96 le font sur une porte dont le contrôle
  //  n'est pas vert. Ces deux-ci (quelle v3) sont les seuls que cette clause
  //  juge. Les 86 autres « ohne I0 » (85 quelle kontrolle, 1 quelle woche3)
  //  partent dans TROUS, I0-86-GESTES, et ne sont PAS touchés ici ; restent
  //  encore, hors de ce trou, 5 « ohne I3 » et 3 « rot I1 ».
"""
s = s.replace(ancre, acte + ancre, 1)
io.open(p, "w", encoding="utf-8").write(s)
print("acte pose")
