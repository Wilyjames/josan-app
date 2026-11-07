# SONDE C.rel-dt (arbre jetable, non poussé) : serveur des Umfragen simulé en mémoire.
p = 'src/modules/chat/umfragen.js'
s = open(p).read()
a = 'async function rpc(name, args) {\n'
b = '''const __U = globalThis.__zzU || (globalThis.__zzU = new Map());
async function rpc(name, args) {
  if (name === "ma_chat_umfrage_anlegen") { if (!__U.has(args.p_id)) __U.set(args.p_id, { id: args.p_id, frage: args.p_frage, optionen: args.p_optionen, mehrfach: args.p_mehrfach, von_name: "Fabian Nack", eigene: true, geschlossen: false, stimmen: args.p_optionen.map((_, i) => i === 1 ? 3 : 0), meine: [], waehler: 3, namen: args.p_optionen.map((_, i) => i === 1 ? ["Anna", "Cem", "Dora"] : []) }); return args.p_id; }
  if (name === "ma_chat_umfragen_lesen") return [...__U.values()];
  if (name === "ma_chat_umfrage_abstimmen") { const u = __U.get(args.p_id); const alt = u.meine; u.stimmen = u.stimmen.map((s, i) => s - (alt.includes(i) ? 1 : 0) + (args.p_optionen.includes(i) ? 1 : 0)); u.waehler += (args.p_optionen.length ? 1 : 0) - (alt.length ? 1 : 0); u.meine = args.p_optionen; return null; }
  if (name === "ma_chat_umfrage_schliessen") { __U.get(args.p_id).geschlossen = true; return null; }
'''
assert s.count(a) == 1
open(p, 'w').write(s.replace(a, b))
