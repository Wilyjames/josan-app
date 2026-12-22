// ============================================================
//  PLANSPIEL · TEMPO 1222 (clé planspiel:tempo_1222, AUS par défaut) — l'hôte (ABNAHME-PLAN G.4, G.6).
//  Donne à la ville, par un accesseur NON énumérable (comme `zeitKonzept`, `lernen`) :
//   · PL_APP.tempo — le modèle du lecteur pur lesen/tempo1222.js, sur ce que la ville a DÉJÀ lu (app._q.leitstand : weeks,
//     historie ; app._q.soll) et sur la semaine du Zeitregler (app.zeit, planspiel:zeit_1218). La chaîne de chaque semaine est
//     celle du Leitstand (ketteAus, gardée par semaine) : aucune lecture neuve, aucun nouveau calcul de chaîne ;
//   · PL_APP.tempoTag(iso) — le jour regardé (null = aujourd'hui, ou le premier jour avec des Schichten de la semaine choisie) ;
//   · PL_APP.tempoSoll() — LE geste : reprendre le Soll proposé par la boucle mensuelle, par la porte existante
//     (zwilling_leitstand_soll_setzen, celle de la carte du Leitstand ; droit vérifié par le serveur). En « Jetzt » seulement, et
//     seulement pour qui peut régler. Rien d'autre n'écrit.
//   · PL_APP.tempoVerlauf — la relecture des faits d'une semaine, avec son horloge (host/verlauf1222.js).
//  Clé AUS : rien n'est posé — PL_APP d'hier.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { anteileAusHistorie, sollJeGliederVoll, ketteVoll } from "../../zwillingRegler/leitstand/kette.js";
import { leitstandPorten, refusText } from "../../zwillingRegler/leitstand/laden.js";
import { ZURUECK, VOR } from "../../zwillingRegler/q6/zeitraum.js";
import { ketteAus } from "./quellenLeser.js";
import { neuMalen } from "./neuMalen.js";
import { zeitAn, zeitKey, zeitLage } from "./zeit.js";
import { verlaufBauen } from "./verlauf1222.js";
import { TEMPO_SCHALTER, wochenBand, wocheAbspielen, vierTakte, monatsSchleife } from "../lesen/tempo1222.js";

export { TEMPO_SCHALTER };
export const tempoAn = (an = schalterAn) => { try { return (an || schalterAn)(TEMPO_SCHALTER) === true; } catch { return false; } };

const TAG = /^\d{4}-\d{2}-\d{2}$/;
const stunden = (kette, nr) => { const g = kette && Array.isArray(kette.glieder) ? kette.glieder.find((x) => x.nr === nr) : null; return g && g.gemessen && Number.isFinite(g.wirksam) ? g.wirksam : null; };

const isoVonWoche = (w) => { try { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; } catch { return ""; } };

/** Le PLAN d'une semaine entière (aperçu du Leitstand : geplant, bestätigt), pour ce que sa chaîne ne compte pas encore : aujourd'hui et après. */
const PLAN = new WeakMap();
export function planDerWoche(L, montag) {
  if (!L || !Array.isArray(L.weeks)) return null;
  let m = PLAN.get(L); if (!m) { m = new Map(); PLAN.set(L, m); }
  if (!m.has(montag)) { const w = L.weeks.filter((x) => isoVonWoche(x) === montag); let v; try { v = w.length ? ketteVoll(w, { projekte: L.projekte, vorschau: true }) : null; } catch { v = null; } m.set(montag, v); }
  return m.get(montag);
}

/** Les positions de la frise : celles du Zeitregler ; sans lui (clé AUS), la semaine en cours seule. */
export function felderFuer(heute, mitZeit) {
  const ns = mitZeit ? Array.from({ length: ZURUECK + VOR + 1 }, (_, i) => i - ZURUECK) : [0];
  return ns.map((n) => { const l = zeitLage(zeitKey(n), heute); return { n, wert: zeitKey(n), montag: l.montag, kw: l.kw, art: n < 0 ? "vergangenheit" : n === 0 ? "jetzt" : "vorschau" }; });
}

/** Le jour regardé : le choix s'il est dans la semaine ; sinon aujourd'hui ; sinon le premier jour avec des Schichten. */
export function tagFuer(spiel, wahl, heute) {
  if (!spiel) return heute;
  const da = (iso) => spiel.tage.some((t) => t.iso === iso);
  if (wahl && da(wahl)) return wahl;
  if (da(heute)) return heute;
  const erster = spiel.tage.find((t) => t.schichten > 0);
  return erster ? erster.iso : spiel.montag;
}

export function tempoRechnen(q, { heute = "", zeit = null, tag = null, darf = false, mitZeit = zeitAn() } = {}) {
  const L = q && q.leitstand && typeof q.leitstand === "object" ? q.leitstand : null;
  if (!L || !TAG.test(heute)) return { gelesen: false };
  const zeilen = L.historie && Array.isArray(L.historie.zeilen) ? L.historie.zeilen : null;
  // « Jetzt » = la semaine EN COURS : le lundi, le Zeitregler part de la dernière semaine close, mais les quatre vitesses se règlent aujourd'hui
  const wert = zeit && zeit.jetzt === false ? zeit.wert : "woche";
  const lage = zeitLage(wert, heute), v = ketteAus(L, heute, wert);
  const serverSoll = q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : null;
  const g = (serverSoll || []).find((s) => s && s.ziel === "gesamt" && s.einheit === "anteil");
  const gesamt = g && Number.isFinite(Number(g.wert)) ? { wert: Number(g.wert), quelle: "leitung" } : null;
  const vorschau = lage.n > 0, bis = lage.n === 0 && v && v.fenster && v.fenster.bis ? v.fenster.bis : null;
  const p = lage.n >= 0 ? planDerWoche(L, lage.montag) : null;
  // la semaine en cours : les jours clos par la chaîne du Leitstand, aujourd'hui et la suite par le plan
  const einsaetze = [...((v && v.einsaetze) || []), ...(lage.n === 0 && p ? p.einsaetze.filter((x) => !bis || x.iso > bis) : [])];
  const gemessen = new Set([...((v && v.gemessen) || []), ...(p && p.einsaetze.length ? [1, 2, 3] : [])]);
  const spiel = v || p ? wocheAbspielen({ einsaetze, gemessen, montag: lage.montag, heute, bis, vorschau }) : null;
  const t = tagFuer(spiel, tag, heute);
  const soll = v && v.soll ? v.soll : serverSoll || zeilen ? sollJeGliederVoll(serverSoll || [], anteileAusHistorie(zeilen || []), { gemessen }) : {};
  const plan = (f) => { const x = planDerWoche(L, f.montag); return x ? { auftrag: stunden(x.kette, 1), geplant: stunden(x.kette, 2), bestaetigt: stunden(x.kette, 3) } : null; };
  return {
    gelesen: true, jetzt: !(zeit && zeit.jetzt === false), art: lage.n < 0 ? "vergangenheit" : lage.n > 0 ? "vorschau" : "jetzt", kw: lage.kw, montag: lage.montag, mitZeit,
    band: zeilen || Array.isArray(L.weeks) ? wochenBand({ zeilen: zeilen || [], felder: felderFuer(heute, mitZeit), planFuer: plan, montag: lage.montag }) : null, verlaufGelesen: !!zeilen,
    spiel, tag: t,
    ...vierTakte({ zeilen: zeilen || [], gesamt, soll, kette: vorschau ? null : v ? v.kette : null, einsaetze, spiel, montag: lage.montag, tag: t, heute, bis, profilName: (p) => DROLE_LABEL[p] || p }),
    schleife: zeilen ? monatsSchleife({ zeilen, gesamt, heute, leitung: darf }) : null,
    darfSoll: darf && !(zeit && zeit.jetzt === false),
  };
}

/** Après « Übernehmen » : la ville relit TOUT, comme après un « Ja » (appDaten.jsx, nachher). Clé AUS : app tel quel. */
export function tempoNeuMerken(app, [profil, laden] = [], lesen) {
  if (app && typeof app === "object" && Object.getOwnPropertyDescriptor(app, "tempo")) Object.defineProperty(app, "_tempoNeu", { enumerable: false, configurable: true, value: () => lesen(app, profil, (laden && laden.voll) || laden).then(neuMalen) });
  return app;
}

export function tempoAnlegen(app, { an = tempoAn, porten = null, verlauf = null } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "tempo")) return app;
  if (!an()) return app;
  let zq = null, zz = null, zt = null, zr = null, zh = null, wert = null, tag = null, laeuft = null;
  const versteckt = (k, d) => Object.defineProperty(app, k, { enumerable: false, configurable: true, ...d });
  versteckt("tempo", { get() {
    const q = app._q || null, z = app.zeit || null, r = !!(q && q.soll && q.soll.darf_regeln === true), h = app._heute || "";
    if (q !== zq || z !== zz || tag !== zt || r !== zr || h !== zh || wert === null) {
      zq = q; zz = z; zt = tag; zr = r; zh = h;
      try { wert = tempoRechnen(q, { heute: h, zeit: z, tag, darf: r }); } catch { wert = { gelesen: false }; }
    }
    return wert;
  } });
  versteckt("tempoTag", { value: (iso) => { tag = typeof iso === "string" && TAG.test(iso) ? iso : null; return app.tempo; } });
  versteckt("tempoVerlauf", { value: verlaufBauen(app, verlauf || undefined) });
  versteckt("tempoSoll", { value: () => {
    if (laeuft) return laeuft;   // un double clic n'envoie qu'une fois
    const m = app.tempo, l = m && m.schleife;
    if (!m || !m.darfSoll || !l || !l.vorschlag) return Promise.resolve({ fehler: true, text: "Das geht nur in „Jetzt“ und nur für die Leitung." });
    laeuft = (async () => {
      try {
        const r = await (porten || leitstandPorten()).sollSetzen({ ziel: "gesamt", geste: "ersetzen", wert: l.vorschlag.wert, einheit: "anteil", abgeleitet: l.schwelle == null ? null : { wert: l.schwelle, quelle: "historie" } });
        if (r && r.fehler) return { fehler: true, text: refusText(r) };
        try { if (typeof app._tempoNeu === "function") await app._tempoNeu(); } catch { /* la relecture peut échouer : le geste, lui, est fait */ }
        return { fehler: false, text: "Gesamt-Soll gespeichert." };
      } catch { return { fehler: true, text: "Das Soll wurde nicht gespeichert. Bitte später erneut versuchen." }; } finally { laeuft = null; }
    })();
    return laeuft;
  } });
  return app;
}
