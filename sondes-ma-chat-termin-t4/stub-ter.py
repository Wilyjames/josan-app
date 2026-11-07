# SONDE C.rel-dt (arbre jetable, non poussé) : serveurs Termine et Sprache simulés en mémoire.
p = 'src/modules/chat/termine.js'
s = open(p).read()
a = 'async function rpc(name, args) {\n'
b = '''const __T = globalThis.__zzT || (globalThis.__zzT = new Map());
async function rpc(name, args) {
  if (name === "ma_chat_termin_anlegen") { if (!__T.has(args.p_id)) __T.set(args.p_id, { id: args.p_id, titel: args.p_titel, beginn: args.p_beginn, ort: args.p_ort, von_name: "Fabian Nack", eigene: true, abgesagt: false, zusagen: 2, meine: false, namen: ["Anna", "Cem"] }); return args.p_id; }
  if (name === "ma_chat_termine_lesen") return [...__T.values()];
  if (name === "ma_chat_termin_zusagen") { const t = __T.get(args.p_id); if (t.meine !== !!args.p_ja) { t.zusagen += args.p_ja ? 1 : -1; t.meine = !!args.p_ja; } return null; }
  if (name === "ma_chat_termin_absagen") { __T.get(args.p_id).abgesagt = true; return null; }
'''
assert s.count(a) == 1
open(p, 'w').write(s.replace(a, b))
