# SONDE C.rel-dt (arbre jetable, non poussé) : serveur des Sprachnachrichten simulé en mémoire.
p = 'src/modules/chat/sprache/repository.js'
s = open(p).read()
a = 'async function rpc(name, args) {\n'
b = '''const __S = globalThis.__zzSpr || (globalThis.__zzSpr = new Map());
async function rpc(name, args) {
  if (name === "ma_chat_sprache_ablegen") { __S.set(args.p_id, { daten_b64: args.p_daten_b64, mime: args.p_mime }); return args.p_id; }
  if (name === "ma_chat_sprache_lesen") return [__S.get(args.p_id)];
  if (name === "ma_chat_sprache_archivieren") { __S.delete(args.p_id); return null; }
'''
assert s.count(a) == 1
open(p, 'w').write(s.replace(a, b))
