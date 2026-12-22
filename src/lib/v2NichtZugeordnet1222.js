// ============================================================
//  C2-KONZEPT-RESTE (22.12.2026) · v2NichtZugeordnet1222.js — LA LECTURE POUR « NICHT ZUGEORDNETE STUNDEN » (concept 5.4), HORS V2.
//  Appelée par src/lib/v2Zufuhr.js#v2NichtZugeordnetLaden, sous concept:v2_nicht_zugeordnet_1222 (AUS : jamais appelée).
//  Applique les règles EXISTANTES de l'app, sans en écrire de nouvelle :
//   · weekEinsaetze + geplanteSchicht (woche.js) : les Einsätze prévus et leurs heures nettes ;
//   · einsatzProjektLos (projekte/einsatzProjekt.js) : le projet et le Los d'une Schicht, ou « mehrdeutig » / « kein_projekt ».
//  Les projets sont lus au magasin (state:projekte) ; lecture tombée → projekte: null (« nicht gelesen »), jamais « ohne Projekt ».
//  Rien n'est écrit. Aucun montant ne sort d'ici.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const std = (min) => Math.round((Number(min) || 0) / 60 * 100) / 100;

/** Pur (règles injectées) → { schichten, personen, projekteGelesen }. `von` : premier jour compté (AAAA-MM-JJ). */
export function nichtZugeordnetZeilen({ weeks, projekte, von }, { weekEinsaetze, geplanteSchicht, einsatzProjektLos, tagIso }) {
  if (!Array.isArray(weeks)) return null;
  const gelesen = Array.isArray(projekte), name = new Map();
  for (const p of gelesen ? projekte : []) if (p && p.id != null) name.set(String(p.id), { titel: txt(p.titel || p.name) || "Projekt ohne Namen", lose: new Map((p.lose || []).filter(Boolean).map((l) => [String(l.id), txt(l.projektNr || l.titel || l.name)])) });
  const jeSchicht = new Map(), personen = [];
  for (const w of weeks) {
    if (!w || !Array.isArray(w.blocks) || !(tagIso(w.monday, 6) >= von)) continue;   // semaine entière avant la fenêtre : pas calculée
    for (const e of weekEinsaetze(w) || []) {
      if (!geplanteSchicht(e)) continue;
      const iso = tagIso(w.monday, e.tag);
      if (!iso || iso < von) continue;
      const id = `${txt(w.tag)}|${e.block}|${e.tag}`, h = std(e.net), ohneZeit = !(e.von && e.bis);
      let s = jeSchicht.get(id);
      if (!s) {
        const r = gelesen ? einsatzProjektLos({ pnr: e.pnr, anr: e.anr, baustelle: e.baustelle }, projekte) : null;
        s = { id, datum: iso, baustelle: txt(e.baustelle) || "—", stunden: 0, personen: 0, ohneZeit: 0, art: r ? r.art : null,
          kandidaten: r && r.art === "mehrdeutig" ? (r.kandidaten || []).map((k) => { const p = name.get(String(k.projektId)); const l = p && k.losId != null ? p.lose.get(String(k.losId)) : ""; return [p ? p.titel : "Projekt ohne Namen", l && `Los ${l}`].filter(Boolean).join(" · "); }) : [] };
        jeSchicht.set(id, s);
      }
      s.stunden = Math.round((s.stunden + h) * 100) / 100; s.personen += 1; if (ohneZeit) s.ohneZeit += 1;
      personen.push({ maId: txt(e.maId), name: txt(e.name), stunden: h });
    }
  }
  return { projekteGelesen: gelesen, schichten: [...jeSchicht.values()].sort((a, b) => a.datum.localeCompare(b.datum) || a.id.localeCompare(b.id)), personen };
}

/** La lecture réelle. weeks : les semaines DÉJÀ chargées par l'app ; von : premier jour compté. */
export async function nichtZugeordnetLaden({ weeks = null, von = "" } = {}) {
  if (!Array.isArray(weeks)) return null;
  const [wo, ep, st, da, lo] = await Promise.all([import("./woche.js"), import("../modules/projekte/einsatzProjekt.js"), import("./storage.js"), import("./dates.js"), import("../modules/projekte/logic.js")]);
  let projekte = null;
  try { const s = await st.sGetStand(lo.PROJEKTE_KEY, null); if (s && !s.gefallen) projekte = s.wert == null ? [] : Array.isArray(s.wert) ? s.wert.filter((p) => p && !p.geloescht) : null; } catch { projekte = null; }
  return nichtZugeordnetZeilen({ weeks, projekte, von }, { weekEinsaetze: wo.weekEinsaetze, geplanteSchicht: wo.geplanteSchicht, einsatzProjektLos: ep.einsatzProjektLos,
    tagIso: (montag, d) => { const x = montag ? da.dayDate(montag, d) : null; return x && !isNaN(x) ? da.isoDay(x) : ""; } });
}
