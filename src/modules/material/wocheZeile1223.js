// ============================================================
//  A4 (23.12.2026, ordre de COORD4) — ressourcen:platz_1223 : ce que dit une Baustelle fermée dans « Woche (bearbeiten) », et le titre de la semaine.
//  « fehlt » : le Lager ne suffit pas. « prüfen » : article non créé, ou unité qui ne va pas. Rien de signalé : le nombre de positions, jamais « alles da »
//  (un Lager non lu ne rend aucun manque). Une semaine passée ne signale rien.
// ============================================================
import { clean } from "../../lib/format.js";
import { normName } from "./logic.js";
import { dayDate, heuteIso, isoDay } from "../../lib/dates.js";

const da = (l, n) => l.some((x) => normName(x) === normName(n));
/** Les alertes du Lager qui touchent CE bloc dans CETTE semaine : même Baustelle, article écrit dans le bloc. */
export function engpassImBlock(b, engpass = []) {
  const titel = ((b && b.titles) || []).filter(Boolean), namen = ((b && b.mat) || []).map((m) => clean(m && m.name)).filter(Boolean);
  return engpass.filter((e) => da(titel, e.baustelle) && namen.some((n) => da(e.planNamen && e.planNamen.length ? e.planNamen : [e.name], n)));
}
const fehlt = (e) => !!e.imBestand && e.fehlt > 0;
const tag = (week, n) => { const d = week && dayDate(week.monday, n); return d ? isoDay(d) : ""; };
const vorbei = (week, heute) => !!tag(week, 6) && tag(week, 6) < heute;

export function blockZeile(b, title, engpass, { week = null, tt = (s) => s, heute = heuteIso() } = {}) {
  const e = vorbei(week, heute) ? [] : engpassImBlock(b, engpass), f = e.filter(fehlt).length, n = ((b && b.mat) || []).filter((m) => clean(m && m.name)).length;
  const wert = f ? tt("Material fehlt") : e.length ? tt("Material prüfen") : n ? `${n} ${tt(n === 1 ? "Position" : "Positionen")}` : tt("kein Material geplant");
  return { was: title, wert, ton: f ? "rot" : e.length ? "orange" : "" };
}

/** « 6 Baustellen diese Woche · bei 2 fehlt Material ». Sans Baustelle : rien à plier. */
export function wochenTitel(bloecke, engpass, { week = null, tt = (s) => s, heute = heuteIso() } = {}) {
  const n = bloecke.length; if (!n) return { was: "", art: "bereich" };
  const jeB = vorbei(week, heute) ? [] : bloecke.map(({ b }) => engpassImBlock(b, engpass)), f = jeB.filter((l) => l.some(fehlt)).length, p = jeB.filter((l) => l.length && !l.some(fehlt)).length;
  const diese = !!tag(week, 0) && tag(week, 0) <= heute && !vorbei(week, heute);
  return { art: "bereich", ton: f ? "rot" : p ? "orange" : "", was: `${n} ${tt(n === 1 ? "Baustelle" : "Baustellen")} ${tt(diese ? "diese Woche" : "in dieser Woche")}`,
    wert: [f ? `${tt("bei")} ${f} ${tt("fehlt Material")}` : "", p ? `${tt("bei")} ${p} ${tt("prüfen")}` : ""].filter(Boolean).join(" · ") };
}
