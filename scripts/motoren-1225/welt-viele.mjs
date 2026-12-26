// ZWILLING-SMART-3 (26.12.2026) — DIE GROSSE WOCHE, ERFUNDEN: die 24 Personen, sechs Baustellen und Fahrzeuge der Bank, `mal`-fach, jede Gruppe mit eigenen Leuten. Alles kopiert und nummeriert, nichts Echtes.
import { BAUSTELLEN, NEUE } from "../planspiel-abnahme-1222/woche.mjs";
const ALT = [["enno-sandmark", "Enno Sandmark"], ["linus-tannreich", "Linus Tannreich"], ["arvid-brachfeld", "Arvid Brachfeld"], ["sverre-morgental", "Sverre Morgental"], ["joris-fernbach", "Joris Fernbach"]], LEUTE = [...ALT, ...NEUE.map((x) => [x.id, x.name])];
export const weltViele = ({ mal = 5 } = {}) => async (db) => {
  await db.query("select set_config('request.jwt.claims', '', false)");
  const WORTE = [...LEUTE.flat(), ...BAUSTELLEN.map((b) => b.name)], muster = new RegExp(`(${WORTE.sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})|(pa-fz-\\d+)|(XX-UE \\d+)|(pa-\\d{8}-[A-F]\\d)`, "g");
  const mit = (text, k) => text.replace(muster, (w, wort, fz, kz, sid) => (sid ? `${sid}k${k}` : fz || !/ /.test(w) ? `${w}-k${k}` : kz ? `${w}${k}` : `${w} ${"ABCDEFGH"[k]}`));
  const trifft = (t) => { muster.lastIndex = 0; return muster.test(t); };
  const mehr = (v) => {   // Listen und Verzeichnisse: jeder Eintrag, der eine Person, ein Fahrzeug oder eine Baustelle nennt, kommt `mal`-fach
    if (Array.isArray(v)) return v.flatMap((x) => { const t = JSON.stringify(x); return x && trifft(t) ? [x, ...Array.from({ length: mal - 1 }, (_, i) => { const c = JSON.parse(mit(t, i + 1)); if (c && typeof c === "object" && typeof c.id === "string" && c.id === x.id) c.id += `-k${i + 1}`; return c; })] : [x]; });
    if (!v || typeof v !== "object") return v;
    const aus = {}; for (const [k, x] of Object.entries(v)) { if (trifft(k)) { aus[k] = x; const t = JSON.stringify(x) ?? "null"; for (let i = 1; i < mal; i += 1) aus[mit(k, i)] = JSON.parse(mit(t, i)); } else aus[k] = mehr(x); } return aus;
  };
  const fehler = [], rows = (await db.query("select key, value from public.app_state where key = 'app:stammdaten' or key like 'state:%' or key like 'plan:week:%'")).rows; let n = 0;
  for (const { key, value } of rows) { const v = typeof value === "string" ? JSON.parse(value) : value; if (!trifft(JSON.stringify(v))) continue; n += 1;
    const neu = key.startsWith("plan:week:") ? { ...v, blocks: mehr(v.blocks) } : mehr(v); await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [key, JSON.stringify(neu)]).catch((e) => fehler.push(`${key}: ${e.message}`)); }
  const pl = await db.query("delete from public.plan_wochen").catch((e) => fehler.push("plan_wochen: " + e.message));
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch((e) => fehler.push(`${k}: ${e.message}`));
  return `große Woche: ${mal}-fach, ${n} Schlüssel${fehler.length ? " — Fehler: " + fehler.slice(0, 6).join(" | ") : ""}`;
};
