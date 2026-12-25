// DER ZWILLING LÖST · DIE AUFGABEN, DIE TÜREN (JUMEAU-2, 25.12.2026) — die Koordination, wie im Schirm Aufgaben : `todoStatus`, `todoSpeichern`, die Glocke. Jede liest frisch ; was sich nicht zurücknehmen lässt, bietet es nicht an.
import { aufgabeStatusFehler, nachweisPflichtig } from "../../../modules/todo/aufgabe.js"; import { istEndzustand } from "../../../modules/koordination/logic.js";
import { nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", WEG = "Diese Aufgabe gibt es nicht mehr.", ANDERS = "Diese Aufgabe wurde inzwischen geändert. Es wird nichts überschrieben.";
export const TODO_HAUS = {
  repo: async () => (await import("../../../modules/koordination/repository.js")).koordinationRepository,
  tueren: async () => (await import("../../../modules/assistent/voll1224/koord.js")).koordTueren(),
};
const nr = (id) => txt(id).replace(/^aufgabe:/u, "");
async function lesen(wer) { const s = await (await TODO_HAUS.repo()).uebersicht({ drole: wer.drole }); return !s || s.leseFehler ? null : new Map(L(s.todos).map((t) => [txt(t.id), t])); }
const offen = (t) => !!t && !istEndzustand(t) && t.status !== "erledigt", alle = (M) => [...M.values()];
const melden = (t, M, wer, nachweis) => aufgabeStatusFehler(t, { status: "erledigt", rolle: wer.drole, wer: wer.name, nachweis, todos: alle(M) });
const kann = (f) => async ({ dinge }, wer) => { const M = await lesen(wer); return M ? L(dinge).filter((id) => { const t = M.get(nr(id)); return offen(t) && f(t, M, wer); }) : null; };
/** Eine nach der anderen ; ein Nein hält die anderen nicht auf. `tun(t, M)` → der Schritt zurück. */
async function lauf({ dinge }, wer, tun, text) {
  const M = await lesen(wer); if (!M) return nichts(L(dinge), UNGELESEN); const getan = [], nicht = [], zurueck = [];
  for (const id of L(dinge)) try { const t = M.get(nr(id)); if (!t) throw new Error(WEG); if (!offen(t)) throw new Error("Diese Aufgabe ist schon abgeschlossen."); const z = await tun(t, M); getan.push(id); if (z) zurueck.push({ ding: id, ...z }); } catch (e) { nicht.push([id, wort(e)]); }
  return { getan, nicht, text: getan.length ? `${text(getan.length)}, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es gab nichts zu tun.", zurueck: getan.length && zurueck.length === getan.length ? { porte: "todoZurueck", args: { schritte: zurueck } } : null };
}

export const TUEREN = {
  todoKannNachweis: kann((t, M, wer) => nachweisPflichtig(t) && !melden(t, M, wer, "x")),
  todoErledigt: (a, wer) => lauf(a, wer, async (t, M) => { const text = txt(a.eingabe), f = melden(t, M, wer, text || undefined); if (f) throw new Error(f); await (await TODO_HAUS.repo()).todoStatus({ id: t.id, status: "erledigt", wer: wer.name, rolle: wer.drole, ...(text ? { nachweis: text } : {}) }); return { art: "stand", id: t.id, vorher: t.status || "offen", nach: "erledigt" }; }, (n) => viele(n, "Aufgabe erledigt", "Aufgaben erledigt")),
  /** Was inzwischen anders ist, bleibt stehen und wird genannt. */
  async todoZurueck({ schritte }, wer) {
    const M = await lesen(wer), T = await TODO_HAUS.tueren(), getan = [], nicht = []; if (!M) return nichts(L(schritte).map((s) => s.ding), UNGELESEN);
    for (const s of L(schritte)) try { const t = M.get(txt(s.id)); if (!t) throw new Error(WEG);
      const r = await T.aufgabeStandZurueck({ id: s.id, vorher: s.vorher, nach: s.nach, profil: wer.drole, von: wer.name }); if (!r || r.ok === false) throw new Error((r && r.refus && r.refus.text) || ANDERS); getan.push(s.ding); } catch (e) { nicht.push([s.ding, wort(e)]); }
    return { getan, nicht, text: getan.length ? `Zurückgenommen, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1], zurueck: null };
  },
};
