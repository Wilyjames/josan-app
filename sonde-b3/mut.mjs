import fs from "fs"; import { execSync } from "child_process";
const W = process.cwd(); const H = "src/modules/notifications/hooks.js", K = "src/lib/kontakt.js";
const M = "supabase/migrations/" + fs.readdirSync(W + "/supabase/migrations").find((f) => f.startsWith("20261106140200"));
const AB = "src/__tests__/anrufen/anrufen-glocke-abfrage.test.jsx", KN = "src/__tests__/anrufen/anrufen-knoepfe.test.jsx", SV = "src/__tests__/anrufen/anrufen-glocke-server-pglite.test.js", CL = "src/__tests__/anrufen/anrufen-glocke-client.test.jsx";
const mut = [
 ["G1 glockeTeilen = replaceEqualDeep seul", H, "const r = replaceEqualDeep(alt, neu);", "const r = replaceEqualDeep(alt, neu); return r;", [AB]],
 ["G2 Symbol ignoré (toujours x)", H, "if (x[ANRUFEN_MA] === n[ANRUFEN_MA]) return x;", "return x;", [AB]],
 ["G3 anders ignoré (rend r)", H, "return anders ? aus : r;", "return r;", [AB]],
 ["G4 setQueryDefaults retiré", H, "try { queryClient.setQueryDefaults([\"notifications\"], { structuralSharing: glockeTeilen }); }", "try { }", [AB]],
 ["G5 glockeAbfrage structuralSharing:true", H, "structuralSharing: glockeTeilen,", "structuralSharing: true,", [AB]],
 ["G6 glockeAbfrage sans structuralSharing (défaut seul)", H, "structuralSharing: glockeTeilen,", "", [AB]],
 ["G7 toujours l'avis neuf si Melder (pas de partage)", H, "if (x[ANRUFEN_MA] === n[ANRUFEN_MA]) return x;", "if (x[ANRUFEN_MA] === n[ANRUFEN_MA] && n[ANRUFEN_MA] === undefined) return x;", [AB]],
 ["G8 retour structuralSharing:false", H, "structuralSharing: glockeTeilen,", "structuralSharing: false,", [AB]],
 ["G9 Melder recopié sur x au lieu de n (mutation de l'ancien)", H, "anders = true;\n    return n;", "x[ANRUFEN_MA] = n[ANRUFEN_MA]; return x;", [AB]],
 ["G10 défaut posé sur une autre racine", H, "setQueryDefaults([\"notifications\"]", "setQueryDefaults([\"notifs\"]", [AB]],
 ["K3 glockeVorab clone JSON", H, "? alt.map((n) => (n && (nur === null || n.id === nur) ? { ...n, ...patch(n) } : n)) : alt));", "? alt.map((n) => (n && (nur === null || n.id === nur) ? JSON.parse(JSON.stringify({ ...n, ...patch(n) })) : n)) : alt));", [AB]],
 ["N4 regex de tête d'avant", K, "replace(/^\\(\\s*(\\d[\\d\\s/.-]*)\\)/", "replace(/^\\(\\s*([\\d\\s/.-]*)\\)/", [KN]],
 ["N4b regex de tête sans \\s*", K, "replace(/^\\(\\s*(\\d[\\d\\s/.-]*)\\)/", "replace(/^\\((\\d[\\d\\s/.-]*)\\)/", [KN]],
 ["K9 imbriquées admises", K, "if (c === \"(\") { if (tiefe) return false; tiefe = 1;", "if (c === \"(\") { tiefe += 1;", [KN]],
 ["S1 sans aktiv", M, "where p.id = auth.uid() and p.aktiv;", "where p.id = auth.uid();", [SV]],
 ["S2 rôle null bureau", M, "coalesce(p.role <> 'mitarbeiter', false)", "coalesce(p.role <> 'mitarbeiter', true)", [SV]],
 ["S5 profil inconnu bureau", M, "v_buero := coalesce(v_buero, false);", "v_buero := coalesce(v_buero, true);", [SV]],
];
const only = process.argv[2];
for (const [nom, f, a, b, tests] of mut) {
  if (only && !nom.startsWith(only)) continue;
  const src = fs.readFileSync(W + "/" + f, "utf8");
  const n = src.split(a).length - 1;
  if (n !== 1) { console.log(nom, "→ ANCRE x" + n); continue; }
  fs.writeFileSync(W + "/" + f, src.replace(a, b));
  let out = "";
  for (const t of tests) { try { out += execSync(`TZ=Europe/Berlin npx vitest run ${t} 2>&1`, { cwd: W, encoding: "utf8" }); } catch (e) { out += e.stdout; } }
  fs.writeFileSync(W + "/" + f, src);
  const m = out.match(/Tests\s+(\d+) failed/); console.log(nom, "→", m ? "TUÉ (" + m[1] + ")" : "VIVANT");
}
