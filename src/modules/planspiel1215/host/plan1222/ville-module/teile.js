// ============================================================
//  PLANSPIEL 1222 · ville-module/ — UN MODULE, PLUSIEURS RÈGLES : leurs Befunde réunis en un seul (pur). Chaque règle reste dite
//  (pruefungen) avec son résultat ou « nicht gelesen » ; une règle non lue ne devient jamais « in Ordnung ». Toutes non lues → null.
// ============================================================
const RANG = { rot: 0, orange: 1, info: 2, ok: 3 };
const l = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const schwerste = (b) => Math.min(9, ...l(b.zeilen).map((z) => RANG[z.ton] ?? 1));
const TON = ["rot", "orange", "info", "ok"];

/** teile : [{ name, befund | null }] (un null dit « nicht gelesen »). */
export function vereinen(teile = []) {
  const da = l(teile).filter((t) => t.befund), fehlt = l(teile).filter((t) => !t.befund);
  if (!da.length) return null;
  const laut = da.filter((t) => !t.befund.ruhig && schwerste(t.befund) < 2).sort((a, b) => schwerste(a.befund) - schwerste(b.befund));
  const ruhe = da.map((t) => t.befund.ruhigText || t.befund.titel).filter(Boolean);
  return {
    titel: laut.length ? laut[0].befund.titel : fehlt.length ? `Nicht alles gelesen: ${fehlt.map((t) => t.name).join(", ")}` : ruhe[0] || "Nichts offen",
    sub: laut.length ? laut[0].befund.sub || "" : "", ruhig: !laut.length && !fehlt.length, ruhigText: ruhe[0] || "Nichts offen",
    zeilen: da.flatMap((t) => l(t.befund.zeilen).map((z) => ({ ...z, key: `${t.name}|${z.key}`, gruppe: t.name }))),
    zahlen: da.flatMap((t) => l(t.befund.zahlen).filter((z) => z.ton === "rot" || z.ton === "orange").map((z) => ({ ...z, text: `${z.text} · ${t.name}` }))).slice(0, 3),
    pruefungen: l(teile).map((t) => {
      if (!t.befund) return { name: t.name, ergebnis: "nicht gelesen", ton: "offen" };
      const s = schwerste(t.befund), n = l(t.befund.zeilen).filter((z) => (RANG[z.ton] ?? 1) < 2).length;
      return { name: t.name, ergebnis: n ? `${n} offen` : /nicht (gemessen|gelesen)|noch nicht messbar/i.test(`${t.befund.ruhigText || t.befund.titel}`) ? "nicht gemessen" : "in Ordnung", ton: n ? TON[s] : /nicht (gemessen|gelesen)|noch nicht messbar/i.test(`${t.befund.ruhigText || t.befund.titel}`) ? "offen" : "ok" };
    }),
  };
}
