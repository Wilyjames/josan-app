// ============================================================
//  VIER APPS · DIE TÜREN (SMART-3, 26.12.2026) — dieselbe Sache, derselbe Tag, in der anderen Anwendung. Nichts wird geschrieben, keine Nachricht geht hinaus.
//  Ob jemand hin darf, sagt die Coque (smart/verbundenHost.js : `allow`, und ihre eigene Tür) ; die Stadt fragt dazu ihre eigene Regel. Hier entsteht kein Recht.
//    weiterDarf(app, sache)                       → true | false
//    weiterOeffnen(app, sache, { von, el, wort, vorher }) → Promise<true | false>     von : die Anwendung, aus der man kommt ; el : der gedrückte Knopf (für « Zurück » zur selben Zeile)
//                                                    wort : Wilys Frage, wenn die Person sie selbst gesagt hat ; vorher : was erst zugeht (ein Blatt)
//    heim(app)                                    → true | false              « Zurück zu … » : dieselbe Adresse, Zeile, Höhe ; in die Stadt : dieselbe Sache
// ============================================================
import { hostDarf, verbundenHost } from "../../modules/smart/verbundenHost.js";
import { dossierDarf, dossierMerken } from "../zwilling/dossierSpeicher1225.js";
import { werJetzt } from "../zwilling/loesen/ausfuehren.js";
import { berlinTag, dayDate } from "../dates.js";
import { APPS, frageFuer, HAUS, sacheRein, teamZiel } from "./sache.js";
import { reiseFuer, reiseLegen, reiseNachtragen, reiseWeg, stelleJetzt, zurueckGehen } from "./reise.js";
import { vierAppsAn } from "./schalter.js";

export const SICHT = Object.freeze({ smart: "lage", team: "showroom", wily: "assistent", zwilling: "mein_zwilling" });
const L = (x) => (Array.isArray(x) ? x : []);
/** Der Montag einer gelesenen Woche, JJJJ-MM-TT. */
export const montagVon = (w) => { const d = dayDate(w && w.monday, 0); return d ? berlinTag(d) : ""; };
/** Die gelesene Woche, in der dieser Tag liegt ; ohne Tag : null. */
export function wocheMit(weeks, tag) { return (tag && L(weeks).find((w) => { const m = montagVon(w); return m && tag >= m && (Date.parse(tag) - Date.parse(m)) / 864e5 < 7; })) || null; }

/** Was die Türen von außen brauchen (Bänke : ihr eigenes). */
export const HAUS_TUEREN = {
  host: verbundenHost, darf: hostDarf, an: vierAppsAn, wer: werJetzt, jetzt: () => new Date(),
  stadtFuer: async () => (await import("../../modules/planspielFassung/josan/dossierMitgeben.js")).stadtFuer,
  stadtTuer: async () => (await import("../../modules/planspielFassung/josan/oeffnen.js")).stadtOeffnen,
  async stadt(sache, zurueck, wer) {
    const { stadtOeffnen } = await import("../../modules/planspielFassung/josan/oeffnen.js");
    if (sache.ursache && dossierDarf({ art: sache.ursache, dinge: sache.dinge }, wer)) {
      const [{ problemDossier }, { dossierVoll }] = await Promise.all([import("../zwilling/problemDossier1225.js"), import("../../modules/planspielFassung/josan/dossierMitgeben.js")]);
      const roh = await problemDossier({ ursache: sache.ursache, dinge: sache.dinge, titel: sache.name, ort: sache.art === "schicht" ? sache.name : "", zurueck }, { wer }), d = roh && await dossierVoll(roh, wer), da = d && dossierMerken(d, wer);
      if (da && stadtOeffnen({ dossier: d.machbar ? { ...da, machbar: d.machbar } : da })) return true;
    }
    const r = reiseFuer("zwilling"), von = r && r.von && r.von.app;   // die Seite sagt damit « Zurück zu … »
    return stadtOeffnen({ sache, haus: HAUS[sache.art], ...(von ? { von } : {}) });
  },
  async faden(sache, h) {
    const [{ zielZuFaden, kollegen }, { wochenFaeden }] = await Promise.all([import("../../modules/planspielFassung/team/ziel.js"), import("../../modules/chat/logic.js")]), ziel = teamZiel(sache), wer = this.wer(), woche = wocheMit(h.weeks, sache.tag || berlinTag(this.jetzt()));
    const o = { mitarbeiter: L(h.stammdaten && h.stammdaten.mitarbeiter), faeden: woche ? wochenFaeden(woche) : [], drole: h.drole || "" }; let z = zielZuFaden(ziel, o);
    if (z.satz && ziel.art !== "baustelle") { const { konten } = await (await import("../../modules/dispoteam/kontenLeser.js")).dispoKontenLesen(); if (konten) z = zielZuFaden(ziel, { ...o, ich: h.ich || L(konten).filter((k) => k && k.id && wer && k.id === wer.id).map((k) => k.email)[0] || "", profile: kollegen(konten, h.dispoProfiles) }); else z = { ...z, satz: "Die Konten sind gerade nicht gelesen. Bitte noch einmal." }; }
    return { ...z, weekTag: woche ? woche.tag : null };
  },
  async teamFaden(faden) { (await import("../../modules/dispoteam/logic.js")).dispoTeamOeffnen(faden); },
  async wily(frage) { const { stadtFrageStellen } = await import("../../modules/wilyPlattform1224/stadtFrage.js"); return stadtFrageStellen(frage) === true; },
  async wilyAuf() { return (await import("../../modules/wilyPlattform1224/stadtFrage.js")).stadtFensterAuf(); },
};

let stadtRegel = null, stadtTuer = null; const stadtDarf = (drole) => { try { return !stadtRegel || stadtRegel(drole) === true; } catch { return false; } };
/** Die Regel der Stadt, einmal geholt ; Weiter.jsx zeichnet erst danach ihren Knopf. */
export async function weiterBereit(T = HAUS_TUEREN) { if (!stadtRegel) stadtRegel = await T.stadtFuer(); if (!stadtTuer && T.stadtTuer) stadtTuer = await T.stadtTuer(); return true; }

export function weiterDarf(app, roh, T = HAUS_TUEREN) {
  const s = sacheRein(roh), h = T.an() ? T.host() : null; if (!s || !h || !Object.hasOwn(APPS, app) || !T.darf(SICHT[app], h)) return false;
  return app === "zwilling" ? stadtDarf(h.drole) : app === "wily" ? !!frageFuer(s) : true;
}

export async function weiterOeffnen(app, roh, { von = null, el = null, wort = "", vorher = null } = {}, T = HAUS_TUEREN) {
  await weiterBereit(T); const s = sacheRein(roh); if (!weiterDarf(app, s, T)) return false; const h = T.host(), stelle = von ? { ...stelleJetzt(von, el), ...(von === "wily" && h.view !== SICHT.wily ? { ueber: h.view } : {}) } : null, geh = (ziel) => h.oeffne(ziel) !== false; if (vorher) vorher();   // erst merken, wo man steht, dann das Blatt zu
  try {
    if (app === "zwilling") { reiseLegen({ app, sache: s, von: stelle }); if (await T.stadt(s, { view: h.view, reiter: "", filter: {}, scroll: stelle ? stelle.hoehe : 0 }, T.wer())) return true; reiseWeg(); return false; }
    if (app === "wily") {
      const frage = wort || frageFuer(s); if (h.view !== SICHT.wily && await T.wily(frage)) { reiseLegen({ app, sache: s, von: stelle, fenster: true }); return true; }   // sein Fenster geht über dem Bildschirm auf : wer es schließt, steht noch da
      reiseLegen({ app, sache: s, von: stelle }); if (h.frage && h.frage(frage)) return true; reiseWeg(); return false;
    }
    if (app === "smart") { reiseLegen({ app, sache: s, von: stelle }); if (geh({ view: SICHT.smart })) return true; reiseWeg(); return false; }
    const z = await T.faden(s, h); reiseLegen({ app, sache: s, von: stelle, faden: z.faden || "", wahl: z.wahl || null, satz: z.satz || "", statt: z.statt || null });
    if (!geh({ view: SICHT.team, ...(z.weekTag ? { weekTag: z.weekTag } : {}) })) { reiseWeg(); return false; }
    if (z.faden) await T.teamFaden(z.faden); return true;
  } catch (e) { console.warn("[vier-apps]", app, e && e.message); reiseWeg(); return false; }
}
/** In Team gewählt, wem geschrieben wird : sein Chat geht auf, die Wahl verschwindet. */
export async function fadenWaehlen(reise, faden, T = HAUS_TUEREN) { reiseNachtragen(reise.nr, { faden, wahl: null, satz: "", statt: null }); await T.teamFaden(faden); }
/** « Zurück zu … ». Die Tür der Stadt wird mit ihrer Regel geholt (weiterBereit) : der Weg zurück wartet nicht. */
export function heim(app, T = HAUS_TUEREN) {
  const r = reiseFuer(app), ueber = r && r.von && r.von.app === "wily" ? r.von.ueber : ""; if (!zurueckGehen(app, window, (s) => !!stadtTuer && stadtTuer({ sache: s, haus: HAUS[s.art] }))) return false;
  if (ueber && T.wilyAuf) fensterAuf(ueber, T); return true;
}
/** Wilys Fenster lag über einem Bildschirm : erst wenn der wieder steht, geht es auf (vorher ginge es im Wechsel gleich zu). Geht die Person inzwischen anderswohin, bleibt es zu. */
function fensterAuf(view, T) { const t0 = Date.now(), uhr = setInterval(() => { const h = T.host(); if (Date.now() - t0 > 8000) { clearInterval(uhr); return; } if (!h || h.view !== view) return; clearInterval(uhr); setTimeout(() => { if ((T.host() || {}).view === view) T.wilyAuf().catch((e) => console.warn("[vier-apps] Wily", e && e.message)); }, 250); }, 100); }
/** Ein Fall (Dossier) reiste mit einer Sache aus Team oder Wily in die Stadt : zurück in denselben Chat, dieselbe Antwort. Aus Smart geht der eigene Rückweg des Dossiers (josan/dossierPost.js). */
export function fallHeim(d, wer = null, T = HAUS_TUEREN) {
  const r = T.an() ? reiseFuer("zwilling") : null, id = (l) => ((Array.isArray(l) && l[0]) || {}).id; if (!r || !r.von || r.von.app === "smart" || !d || !id(d.dinge) || id(d.dinge) !== id(r.sache.dinge)) return false;
  if (wer) dossierMerken(d, wer); return heim("zwilling");
}
