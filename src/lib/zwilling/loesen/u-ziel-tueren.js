// DER ZWILLING LÖST · ZIELE, DIE TÜREN (JUMEAU-2, 25.12.2026) — koordination/repository.js (zielStatus, zielRueckmelden), dieselben wie im Schirm Ziele ; `H` nur für die Bänke.
import { berlinTag } from "../../dates.js";
import { DIENST, nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", nr = (id) => txt(id).replace(/^ziel:/u, ""), de = (iso) => txt(iso).slice(0, 10).split("-").reverse().join(".");
export const ZIEL_HAUS = Object.freeze({
  koord: async () => (await import("../../../modules/koordination/repository.js")).koordinationRepository, logik: () => import("../../../modules/koordination/logic.js"),
  glocke: async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository,
});
async function lesen(wer, H) { const s = await (await H.koord()).uebersicht({ drole: wer.drole }); return s && !s.leseFehler && Array.isArray(s.ziele) ? s.ziele : null; }
const UNGELESEN = "Die Ziele sind gerade nicht gelesen. Es wurde nichts geändert.", WEG = "Dieses Ziel gibt es nicht mehr.", ZU = ["erreicht", "verfehlt"];
/** Jedes Ziel einzeln ; `tun(z)` gibt den Rückweg oder null. */
async function je({ dinge }, wer, H, tun, text) {
  const l = await lesen(wer, H); if (!l) return nichts(dinge, UNGELESEN); const getan = [], nicht = [], weg = [];
  for (const id of L(dinge)) try { const z = l.find((x) => x.id === nr(id)); if (!z) throw new Error(WEG); const w = await tun(z); getan.push(id); if (w) weg.push(w); } catch (e) { nicht.push([id, wort(e)]); }
  return { getan, nicht, text: getan.length ? `${text(getan.length)}, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es wurde nichts geändert.", zurueck: weg.length && weg.length === getan.length ? { porte: "zielZurueck", args: { dinge: getan, weg } } : null };
}
const kann = (pruefe) => async ({ dinge }, wer, H) => { const l = await lesen(wer, H); if (!l) return null; const G = await H.logik(); return L(dinge).filter((id) => { const z = l.find((x) => x.id === nr(id)); return !!z && !ZU.includes(z.status) && pruefe(z, wer.drole, G); }); };
const ALLE = {
  zielErreicht: (a, wer, H) => je(a, wer, H, async (z) => { const vorher = z.status || "offen"; await (await H.koord()).zielStatus({ id: z.id, status: "erreicht", wer: wer.name, rolle: wer.drole }); return ["offen", "unzureichend"].includes(vorher) ? { art: "status", id: z.id, status: vorher, nachbesserung: z.nachbesserung || "" } : null; }, (n) => `${viele(n, "Ziel", "Ziele")} erreicht`),
  zielMelden: (a, wer, H) => je(a, wer, H, async (z) => { await (await H.koord()).zielRueckmelden({ id: z.id, wer: wer.drole, notiz: "Im Zwilling gemeldet" }); return null; }, () => "Gemeldet, wartet auf die Prüfung"),
  zielErinnern: (a, wer, H) => je(a, wer, H, async (z) => { if (!DIENST[z.rolle]) throw new Error("Dieses Ziel gehört keiner Abteilung."); const id = `zwilling-ziel:${z.id}:${berlinTag(wer.jetzt)}`; await (await H.glocke()).sende({ id, an: `dispo:${z.rolle}`, typ: "erinnerung", prioritaet: "wichtig", titel: "Ziel noch offen", text: `${txt(z.titel)}${z.datum ? ` · bis ${de(z.datum)}` : ""}`, ziel: { view: "ziele" } }); return { art: "glocke", id }; }, (n) => `${viele(n, "Abteilung", "Abteilungen")} erinnert`),
  zielUrteilKann: kann((z, r, G) => G.darfZielPruefen(z, r)), zielMeldenKann: kann((z, r, G) => !G.darfZielPruefen(z, r) && G.darfZielMelden(z, r) && G.ZIEL_MELDBAR.includes(z.status || "offen")), zielErinnernKann: kann((z, r) => !!DIENST[z.rolle] && z.rolle !== r),
  async zielZurueck({ dinge, weg }, wer, H) { try { for (const w of L(weg)) if (w.art === "glocke") await (await H.glocke()).zurueckziehen(w.id); else await (await H.koord()).zielStatus({ id: w.id, status: w.status, wer: wer.name, rolle: wer.drole, ...(w.status === "unzureichend" ? { nachbesserung: w.nachbesserung } : {}) }); return { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr(wer.jetzt)}`, zurueck: null }; } catch (e) { return nichts(dinge, wort(e)); } },
};
export const zielTueren = (H = ZIEL_HAUS) => Object.fromEntries(Object.entries(ALLE).map(([k, f]) => [k, (args, wer) => f(args || {}, wer || {}, H)]));
export const TUEREN = Object.freeze(zielTueren());
