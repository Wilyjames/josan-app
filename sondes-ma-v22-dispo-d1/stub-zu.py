# SONDE C.rel-dt (arbre jetable, non poussé) : octobre 2026 clos.
p = 'src/modules/abschluss/repository.js'
s = open(p).read()
a = '  async istGeschlossen(monat) {\n'
assert s.count(a) == 1
open(p, 'w').write(s.replace(a, a + '    if (monat === "2026-10") return true;   // SONDE\n'))
