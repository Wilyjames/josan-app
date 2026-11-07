import sys
M = {
 'G1': ('src/modules/ln/logic.js', '.filter((s) => s.grund !== "zukunft" || (s.dd && s.dd < grenze))', '.filter((s) => true)'),
 'G2': ('src/modules/ln/logic.js', 'if (Number.isFinite(a) && a > t && a < n) n = a;', 'if (false) n = a;'),
 'G3': ('src/modules/ln/hooks.js', '    [data, name, q.data, antraege, jetzt]', '    [data, name, q.data, antraege]'),
 'G4': ('src/modules/ln/hooks.js', '() => lnEintraege(data, name, lnState, { antraege, heute: jetzt }),', '() => lnEintraege(data, name, lnState, { antraege }),'),
 'G5': ('src/modules/ln/logic.js', 'const ende = (s.grund === "zukunft" || s.grund === "vor_schichtende") && s.dd ? lnSchichtEnde(s, s.dd) : null;', 'const ende = null;'),
 'G6': ('src/modules/ln/hooks.js', 'const t = setTimeout(() => setJetzt(new Date()), warte);', 'const t = 0;'),
}
p, a, b = M[sys.argv[1]]
s = open(p).read(); assert s.count(a) == 1, sys.argv[1]; open(p, 'w').write(s.replace(a, b))
