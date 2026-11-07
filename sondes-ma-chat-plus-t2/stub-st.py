p = 'src/modules/chat/status.js'
s = open(p).read()
a = 'async function rpc(name, args) {\n'
b = '''async function rpc(name, args) {
  // SONDE C.rel-dt (arbre jetable, non poussé) : réponses serveur simulées.
  if (name === "ma_chat_status_meiner") return { emoji: "🚧", text: "Auf der Baustelle Karlsruhe Gbf, Gleis 4 bis Schichtende", bis: null };
  if (name === "ma_chat_status_setzen") return { emoji: args.p_emoji, text: args.p_text, bis: args.p_bis };
  if (name === "ma_chat_status_lesen") return "__ALLE__";
'''
assert s.count(a) == 1
s = s.replace(a, b)
a2 = 'export function statusKarte(zeilen) {\n  const m = new Map();\n'
b2 = 'export function statusKarte(zeilen) {\n  if (zeilen === "__ALLE__") return { get: () => ({ emoji: "🚗", text: "Unterwegs – komme 10 Minuten später zur Baustelle", bis: null }) };\n  const m = new Map();\n'
assert s.count(a2) == 1
s = s.replace(a2, b2)
open(p, 'w').write(s)
