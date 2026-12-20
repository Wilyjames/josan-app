// ============================================================
//  18.12.2026 · FUHRPARK-GLEICHZEITIG — le banc à sec de RACCORD SOUS AN, sans toucher au script.
//  Crochet de chargement Node : quand zwei-tabs-schirme.mjs importe le double PGlite r33 (welt.mjs), weltBauen est
//  enveloppée et, une fois le monde bâti, read_from reçoit les clés de SCHALTER_AN (liste séparée par des virgules).
//  Rien d'autre ne change. Usage :
//    SCHALTER_AN=fix:fuhrpark_gleichzeitig_1218 node --import ./scripts/recette-r7-1218/schalter-an/register.mjs \
//      scripts/recette-r7-1218/zwei-tabs-schirme.mjs --trocken --sortie /tmp/x
//  À sec seulement : sans --trocken, welt.mjs n'est jamais chargé et le crochet ne fait rien.
// ============================================================
export async function load(url, context, next) {
  const r = await next(url, context);
  if (!url.endsWith("/scripts/r33/boot-bank/welt.mjs")) return r;
  const an = String(process.env.SCHALTER_AN || "").split(",").map((s) => s.trim()).filter(Boolean);
  const karte = JSON.stringify(Object.fromEntries(an.map((k) => [k, "an"])));
  let src = String(r.source);
  src = src.replace("export async function weltBauen(", "async function weltBauen__ohneSchalter(");
  src += `\nexport async function weltBauen(o) { const w = await weltBauen__ohneSchalter(o);
  await w.db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [${JSON.stringify(karte)}]);
  return w; }\n`;
  return { ...r, source: src, shortCircuit: true };
}
