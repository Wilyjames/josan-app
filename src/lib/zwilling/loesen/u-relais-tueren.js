// DER ZWILLING LÖST · DAS RELAIS, DIE TÜREN (V7, FONCTIONS-1, 25.12.2026) — der Dienst hat die Sache gelöst : seine Aufgabe geht mit zu, und beides zusammen zurück. Worte : relais.js ; die Aufgabe selbst : u-vorgang-tueren.js.
import { gemeintVon } from "./meldung.js";
import { VORGANG_TUER } from "./u-vorgang.js";
import { nichts } from "./vertrag.js";
import { OFFEN, RELAIS_HAUS, sachenVon } from "./relais.js";

const L = (l) => (Array.isArray(l) ? l : []), alle = async () => (await import("./tueren.js")).ALLE_TUEREN;
const beweis = async (u, d) => { const { leserFuer, lageLesen } = await import("./beweis-leser.js"); return leserFuer(u, d) ? lageLesen(u, d) : null; };
/** Wie viele dieser Sachen stehen nicht mehr offen da ? Mit dem Leser des Beweises ; nicht gelesen zählt nie als gelöst. */
async function weg(l, lage) { let n = 0; for (const u of new Set(l.map((x) => x.u))) { const d = l.filter((x) => x.u === u); try { const m = await lage(u, d); if (m) n += d.filter((x) => (m.get(x.id) || {}).offen === false).length; } catch { /* nicht gelesen */ } } return n; }
export const relaisTueren = (tueren = alle, H = RELAIS_HAUS, lage = beweis) => ({
  /** Nach der Lösung : { geloest: [{ u, id }], davor: ZURUECK der Lösung } → { zurueck, hinweis } | null. Zu geht nur eine Aufgabe, deren Sachen alle gelöst sind : meine, oder eine, die ich gegeben habe. */
  async relaisSchliessen({ geloest, davor }, wer) {
    const da = new Set(L(geloest).map((x) => `${x.u}|${x.id}`)), hat = (x) => { if (da.has(`${x.u}|${x.id}`)) return true; const g = gemeintVon(x.u, x); return g.length > 0 && g.every((y) => da.has(`${y.u}|${y.id}`)); }, offen = L(await H.todos(wer)).filter((t) => t && OFFEN.includes(t.status || "offen") && [t.besitzerRolle, t.zugewiesenVon].includes(wer.drole)).map((t) => { const s = sachenVon(t), e = s.filter((x) => !x.meldung), l = e.length ? e : s; return { t, n: l.length, fertig: l.filter(hat).length, rest: l.filter((x) => !hat(x)) }; }).filter((x) => x.fertig);
    for (const x of offen) if (x.rest.length) x.fertig += await weg(x.rest, lage);   // was vorher einzeln gelöst wurde, zählt mit
    const ganz = offen.filter((x) => x.fertig === x.n), halb = offen.filter((x) => x.fertig < x.n); if (!offen.length) return null;
    const r = ganz.length ? await (await tueren())[VORGANG_TUER.ERLEDIGT]({ dinge: ganz.map((x) => `aufgabe:${x.t.id}`) }, wer) : null, zu = L(r && r.getan).length;
    return { getan: L(r && r.getan), nicht: L(r && r.nicht), zurueck: zu && davor && r.zurueck ? { porte: "relaisZurueck", args: { loesung: davor, aufgabe: r.zurueck } } : davor || null,
      hinweis: zu ? (ganz.some((x) => x.t.zugewiesenVon && x.t.zugewiesenVon !== wer.drole) ? "Die Aufgabe ist auch erledigt. Wer sie gegeben hat, bekommt Bescheid." : "Die Aufgabe dazu ist auch erledigt.") : halb.length ? `${halb[0].fertig} von ${halb[0].n} Sachen dieser Aufgabe sind gelöst. Sie bleibt offen.` : "" };
  },
  /** Erst die Lösung, dann die Aufgabe : geht die Lösung nicht zurück, bleibt auch die Aufgabe zu. */
  async relaisZurueck({ loesung, aufgabe }, wer) {
    const T = await tueren(), r = await T[loesung.porte](loesung.args, wer); if (!L(r && r.getan).length) return r || nichts([], "Das ließ sich nicht zurücknehmen.");
    try { await T[aufgabe.porte](aufgabe.args, wer); } catch (e) { console.warn("[zwilling-loesen] Relais", e && e.message); return { ...r, hinweis: "Die Aufgabe steht noch auf erledigt." }; } return r;
  },
});
export const TUEREN = Object.freeze(relaisTueren());
