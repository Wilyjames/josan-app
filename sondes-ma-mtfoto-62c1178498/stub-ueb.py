p = 'src/modules/material/components/MaterialMaBereich.jsx'
s = open(p).read()
a = '    && mirZugeordnet(b.empfaengerId, b.empfaenger)),[bewegungen,mirZugeordnet]);'
b = '    && mirZugeordnet(b.empfaengerId, b.empfaenger)).concat([{ id: "sonde-u1", artikelId: "sonde-art", baustelle: "BS-014 · Karlsruhe Gbf", zustand: "einsatzbereit", notiz: "Liegen auf LKW 7, Ladefläche hinten." }]),[bewegungen,mirZugeordnet]);   // SONDE C.rel-dt (jetable)'
assert s.count(a) == 1
s = s.replace(a, b)
a2 = 'const draussen=uebergabeUnterwegsMenge(b, bewegungen);'
assert s.count(a2) == 1
s = s.replace(a2, 'const draussen=b.id==="sonde-u1"?6:uebergabeUnterwegsMenge(b, bewegungen);')
open(p, 'w').write(s)
