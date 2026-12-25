// DER ZWILLING LÖST · DIE AUFGABEN, DIE TÜREN (JUMEAU-2, 25.12.2026) — die Koordination, wie im Schirm Aufgaben : `todoStatus`, `todoSpeichern`, die Glocke. Jede liest frisch ; was sich nicht zurücknehmen lässt, bietet es nicht an.
import { aufgabeStatusFehler, nachweisPflichtig } from "../../../modules/todo/aufgabe.js"; import { darfAufgabeZuweisen, istEndzustand } from "../../../modules/koordination/logic.js";
import { DIENST, nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geändert.", WEG = "Diese Aufgabe gibt es nicht mehr.", ANDERS = "Diese Aufgabe wurde inzwischen geändert. Es wird nichts überschrieben.";
export const TODO_HAUS = {
  repo: async () => (await import("../../../modules/koordination/repository.js")).koordinationRepository, glocke: async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository,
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
const rolle = (r) => (DIENST[r] || "die Abteilung").replace(/^den /u, "der ");

export const TUEREN = {
  todoKannErledigen: kann((t, M, wer) => !nachweisPflichtig(t) && !melden(t, M, wer)), todoKannNachweis: kann((t, M, wer) => nachweisPflichtig(t) && !melden(t, M, wer, "x")),
  todoKannErinnern: kann((t, M, wer) => !!DIENST[t.besitzerRolle] && t.besitzerRolle !== wer.drole), todoKannAendern: kann((t, M, wer) => darfAufgabeZuweisen(wer.drole)),
  todoErledigt: (a, wer) => lauf(a, wer, async (t, M) => { const text = txt(a.eingabe), f = melden(t, M, wer, text || undefined); if (f) throw new Error(f); await (await TODO_HAUS.repo()).todoStatus({ id: t.id, status: "erledigt", wer: wer.name, rolle: wer.drole, ...(text ? { nachweis: text } : {}) }); return { art: "stand", id: t.id, vorher: t.status || "offen", nach: "erledigt" }; }, (n) => viele(n, "Aufgabe erledigt", "Aufgaben erledigt")),
  todoFrist: (a, wer) => lauf(a, wer, async (t) => { const tag = txt(a.eingabe); if (!/^\d{4}-\d\d-\d\d$/u.test(tag)) throw new Error("Das Datum ist nicht lesbar."); await (await TODO_HAUS.repo()).todoSpeichern({ id: t.id, deadline: tag }); return { art: "feld", id: t.id, neu: { deadline: tag }, alt: { deadline: t.deadline || null } }; }, () => "Neue Frist eingetragen"),
  todoWeiter: (a, wer) => lauf(a, wer, async (t) => { const an = txt(a.eingabe); if (!DIENST[an]) throw new Error("Wähl bitte eine Abteilung."); if (an === t.besitzerRolle) throw new Error("Diese Abteilung hat die Aufgabe schon."); const F = ["besitzerRolle", "besitzerId", "besitzerName", "quelle", "zugewiesenVon"], neu = { besitzerRolle: an, besitzerId: null, besitzerName: null, quelle: an === wer.drole ? t.quelle || "selbst" : "zugewiesen", zugewiesenVon: an === wer.drole ? t.zugewiesenVon || null : wer.drole }; await (await TODO_HAUS.repo()).todoSpeichern({ id: t.id, ...neu }); return { art: "feld", id: t.id, neu, alt: Object.fromEntries(F.map((k) => [k, t[k] ?? null])) }; }, () => `Weitergegeben an ${DIENST[txt(a.eingabe)] || ""}`),
  async todoErinnern({ dinge }, wer) {
    const M = await lesen(wer); if (!M) return nichts(L(dinge), UNGELESEN); const je = new Map(), nicht = [], getan = [], ids = [], leute = [];
    for (const id of L(dinge)) { const t = M.get(nr(id)); if (!offen(t)) nicht.push([id, t ? "Diese Aufgabe ist schon abgeschlossen." : WEG]); else if (!DIENST[t.besitzerRolle]) nicht.push([id, "Hier steht keine Abteilung, die sich erinnern lässt."]); else je.set(t.besitzerRolle, [...(je.get(t.besitzerRolle) || []), { id, t }]); }
    const G = await TODO_HAUS.glocke(); for (const [r, l] of je) { const gid = `zwilling-todo:${r}:${wer.jetzt.getTime().toString(36)}`; try { await G.sende({ id: gid, an: `dispo:${r}`, typ: "aufgabe_erinnerung", prioritaet: "wichtig", titel: l.length === 1 ? "Bitte an die Aufgabe denken" : `Bitte an ${l.length} Aufgaben denken`, text: l.slice(0, 12).map(({ t }) => `• ${txt(t.titel)}`).join("\n"), ziel: { view: "todos" } }); ids.push(gid); getan.push(...l.map((x) => x.id)); leute.push(rolle(r).replace(/^(die|das|der) /u, "")); } catch (e) { l.forEach((x) => nicht.push([x.id, wort(e)])); } }
    return { getan, nicht, text: getan.length ? `Erinnert, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es gab niemanden zu erinnern.", namen: leute, zurueck: ids.length ? { porte: "todoErinnernWeg", args: { ids, dinge: getan } } : null };
  },
  async todoErinnernWeg({ ids, dinge }, wer) { const G = await TODO_HAUS.glocke(); for (const id of L(ids)) await G.zurueckziehen(id); return { getan: dinge, nicht: [], text: `Erinnerung zurückgenommen, ${uhr(wer.jetzt)}`, zurueck: null }; },
  /** Was inzwischen anders ist, bleibt stehen und wird genannt. */
  async todoZurueck({ schritte }, wer) {
    const M = await lesen(wer), T = await TODO_HAUS.tueren(), R = await TODO_HAUS.repo(), getan = [], nicht = []; if (!M) return nichts(L(schritte).map((s) => s.ding), UNGELESEN);
    for (const s of L(schritte)) try { const t = M.get(txt(s.id)); if (!t) throw new Error(WEG);
      if (s.art === "stand") { const r = await T.aufgabeStandZurueck({ id: s.id, vorher: s.vorher, nach: s.nach, profil: wer.drole, von: wer.name }); if (!r || r.ok === false) throw new Error((r && r.refus && r.refus.text) || ANDERS); }
      else { if (Object.entries(s.neu).some(([k, v]) => txt(t[k]) !== txt(v))) throw new Error(ANDERS); await R.todoSpeichern({ id: s.id, ...s.alt }); } getan.push(s.ding); } catch (e) { nicht.push([s.ding, wort(e)]); }
    return { getan, nicht, text: getan.length ? `Zurückgenommen, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1], zurueck: null };
  },
};
