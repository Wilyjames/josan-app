p = 'src/modules/material/maKartenPuces.js'
s = open(p).read()
a = 'export function kartenPuces(m) {\n  const out = [];\n  if (!m) return out;\n'
b = a + '  m = { ...m, rueckgabeBis: m.rueckgabeBis || "2026-11-09T10:00:00Z", abholungAngefragt: true };   // SONDE C.rel-dt (jetable)\n'
assert s.count(a) == 1
open(p, 'w').write(s.replace(a, b))
