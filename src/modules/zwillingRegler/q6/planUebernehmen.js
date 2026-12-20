// ============================================================
//  Z1 · Q6 ligne 166 (13.12.2026) — appliquer dans le plan EXACTEMENT les cases d'un scénario übernommen.
//  Par la porte d'écriture du plan de l'app : planungRepository.writeWeekZusammengefuehrt(tag, null, { ausServer }) —
//  la semaine est relue DANS la file, les cases changées sur ELLE, le droit vérifié, la fusion et le journal faits comme
//  pour toute saisie (le même chemin que la duplication K4). Le serveur ne touche jamais au plan (20261213640700) : il
//  décide, garde le Verlauf et rend les Aktionen ; ici, on les applique, puis on confirme.
//   · ausfall_personal : la case perd sa personne (noms et identifiants vidés), la Funktion reste — le besoin reste ouvert ;
//   · plan_baustelle   : la case est vidée.
//  Une case qui n'existe plus ou n'a plus de personne : refusée (comptée), jamais inventée. Aucun nom ne sort d'ici.
// ============================================================
const PERSON = ["gemeldet", "abgerechnet", "maId", "abMaId"];
const hatPerson = (z) => !!z && typeof z === "object" && PERSON.some((k) => String(z[k] == null ? "" : z[k]).trim() !== "");

/** Pur : la semaine dépliée (copie) avec les cases changées → { woche, ok, abgelehnt }. */
export function aktionenAufWoche(woche, art, aktionen = []) {
  const w = JSON.parse(JSON.stringify(woche || {}));
  let ok = 0, abgelehnt = 0;
  for (const a of Array.isArray(aktionen) ? aktionen : []) {
    const p = w.blocks && w.blocks[a.b] && Array.isArray(w.blocks[a.b].pers) ? w.blocks[a.b].pers[a.p] : null;
    const z = p && p.perDay ? p.perDay[a.t] : null;
    if (!hatPerson(z)) { abgelehnt += 1; continue; }
    if (art === "plan_baustelle") p.perDay[a.t] = {};
    else { const n = { ...z }; for (const k of PERSON) if (k in n) n[k] = ""; p.perDay[a.t] = n; }
    ok += 1;
  }
  return { woche: w, ok, abgelehnt };
}

/** Applique par la porte du plan → { ok, abgelehnt, grund? }. Un refus de la porte : rien n'est écrit, tout est « abgelehnt ». */
export async function aktionenAnwenden({ woche: tag, art, aktionen }, { repo = null } = {}) {
  const n = Array.isArray(aktionen) ? aktionen.length : 0;
  const R = repo || (await import("../../../data/repositories/planung.js")).planungRepository;
  let zaehl = { ok: 0, abgelehnt: n };
  try {
    const r = await R.writeWeekZusammengefuehrt(tag, null, { ausServer: (server) => {
      if (!server || !Array.isArray(server.blocks)) return null;
      const x = aktionenAufWoche(server, art, aktionen);
      zaehl = { ok: x.ok, abgelehnt: x.abgelehnt };
      return x.ok ? x.woche : null;
    } });
    if (!r || r.gespeichert === false) return { ok: 0, abgelehnt: n, grund: zaehl.ok ? "nicht_geschrieben" : "nichts_mehr_da" };
    return zaehl;
  } catch (e) {
    return { ok: 0, abgelehnt: n, grund: e && e.kollision ? "kollision" : "nicht_geschrieben" };
  }
}
