# SONDE C.rel-dt (arbre jetable, non poussé) : 2 objets inventés dans « Noch bei mir » si la démo n'en a pas.
p = 'src/modules/material/components/MaterialMaBereich.jsx'
s = open(p).read()
a = '  const mein = useMemo(() => meinMaterial(inventar, bewegungen, maName), [inventar, bewegungen, maName]);\n'
b = '  const mein = useMemo(() => { const r = meinMaterial(inventar, bewegungen, maName); return r.length ? r : [{ id: "zz1", name: "Handlampe LED Akku 40 W mit Stativ", menge: 2, einheit: "Stk", baustelle: "Donaudampfschifffahrt Tor 3", seit: "2026-11-02T06:20:00Z" }, { id: "zz2", name: "Absperrbake", menge: 6, einheit: "Stk", baustelle: "Karlsruhe Gbf", seit: "2026-11-03T06:20:00Z" }]; }, [inventar, bewegungen, maName]);   // SONDE\n'
assert s.count(a) == 1
open(p, 'w').write(s.replace(a, b))
