// MA-TELEFON · 24.12.2026 — L'APPUI SUR LE BOUTON D'UNE LIGNE (knoepfe1224.js). Les lecteurs et les portes de Wily pour le Mitarbeiter (assistent/voll1224) : ils lisent l'état
// du moment, jugent, écrivent, relisent. Aucune écriture neuve. Chargé à l'appui. Rend { ok, text } ; sans réseau, l'ordre attend sur le téléphone (jaWarten1224.js).
import { MA_GESTEN, MA_LESEN, meine } from "../assistent/voll1224/ma.js";
import { maTueren } from "../assistent/voll1224/maTueren.js";
import { auftragAusfuehren, SCHRITT_STAND } from "../../lib/assistent/auftragLauf.js";
import { grundVon, jaBehalten } from "../assistent/jaWarten1224.js";
import { WARTET_TEXT, rueckmeldung, wartetInSchlange } from "../../lib/ehrlicheRueckmeldung.js";
import { geraeteSpeicher } from "../smart/speicher.js";
import { ausstehendeSchreibungen } from "../../lib/storage.js";
import { knopfHost } from "./knoepfe1224.js";

const NEIN = "Das hat gerade nicht geklappt. Bitte versuch es gleich noch einmal.";
/** Le geste de Wily, sa phrase, et ce qui reste à l'écran après. */
const GESTE = {
  bestaetigen: { id: "ma_ja", satz: "Bestätige meine Schichten", fertig: "Bestätigt", mehrmals: true },
  team: { id: "ma_team", satz: "Mein Team ist da", fertig: "Team gemeldet" },
  ist: { id: "ma_ist", satz: "Melde meine Ist-Zeiten für heute wie geplant", fertig: "Zeiten gemeldet" },
  uebergabe: { id: "ma_uebergabe_ja", satz: "Ich nehme alles an", fertig: "Angenommen" },
  schein: { id: "ma_schein", satz: "Hier ist mein Krankenschein", fertig: "Gesendet" },
};
const uhr = (d) => d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });

/** Fait, en attente sur le téléphone (jamais « fait »), ou refusé avec son motif. */
const stand = (r) => (r && r.ok ? { ok: true } : ((r && r.bericht) || []).some((b) => b && b.stand === SCHRITT_STAND.WARTET) ? { ok: true, wartet: true, text: WARTET_TEXT } : { ok: false, text: grundVon(r) || NEIN });

async function lauf(h, titel, schritte, satz) {
  const auftrag = { id: `knopf:${schritte[0].porte}`, titel, schritte }; const id = `knopf-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  if (typeof navigator !== "undefined" && navigator.onLine === false) { const w = await jaBehalten({ id, auftrag, frage: satz }); if (w) return stand(w); }
  const r = await auftragAusfuehren(auftrag, { akteur: { name: h.name, rolle: null }, tueren: maTueren(h.tueren.maKern), speicher: geraeteSpeicher(), frage: satz, wahl: true, ausstand: () => ausstehendeSchreibungen() });
  return stand(r);
}

/** Une semaine d'un seul appel : la commande de « Wochenplan bestätigen » (bestaetigung/befehle.js), pour les Schichten jamais répondues. Une Schicht modifiée après coup garde sa porte à elle.
 *  → le nombre relu « bestätigt » ; 0 : la voie Schicht par Schicht prend le relais. */
async function ganzeWoche(h, schritte) {
  const M = h.welt().ma, ids = new Set(schritte.map((s) => s.args && s.args.sid)), tag = schritte[0].args && schritte[0].args.weekTag; const xs = (meine(M) || []).filter((x) => x.week.tag === tag && ids.has(x.e.id)); if (xs.length < 2) return 0;
  const [{ wocheNachZellenBestaetigen }, { sKey, schnappschuss, wKey }, { queryClient }] = await Promise.all([import("../bestaetigung/befehle.js"), import("../bestaetigung/logic.js"), import("../../data/queryClient.js")]);
  const week = xs[0].week, stand0 = await MA_LESEN.maBestaetigung([week]); if (!stand0) return 0; const st = (m, x) => ((m.get(tag) || new Map()).get(x.e.id) || { st: "offen" }).st;
  const offen = xs.filter((x) => ["offen", "pendeln"].includes(st(stand0, x))); if (offen.length < 2) return 0; const { setConf } = h.tueren.maKern;
  await wocheNachZellenBestaetigen({ week, maId: M.maId || null, eigene: offen.map(({ e }) => ({ name: e.name, schichtKey: sKey(e), snap: schnappschuss(e, week.monday), maId: e.maId || null })),
    beiProjektion: (gruen, zelle) => { if (!setConf) return; const s = wKey(tag, zelle); setConf((alt) => { const c = alt || {}; if (gruen) return c[s] ? c : { ...c, [s]: new Date().toISOString() }; if (!c[s]) return c; const n = { ...c }; delete n[s]; return n; }); } });
  await queryClient.invalidateQueries({ queryKey: ["bestaetigung", tag] }); const da = await MA_LESEN.maBestaetigung([week]); return da ? offen.filter((x) => st(da, x) === "bestaetigt").length : 0;
}

/** @param k  le bouton (knopfFuer) → { ok, text } ; `zeige(n)` : combien sont faites, pendant l'attente. */
export async function knopfTun(k, { jetzt = new Date(), lesen = null, zeige = () => {}, dateien = null } = {}) {
  const h0 = knopfHost(), h = h0 && dateien && h0.tueren && h0.tueren.maKern ? { ...h0, tueren: { ...h0.tueren, maKern: { ...h0.tueren.maKern, dateiDa: true, dateiWaehlen: async () => dateien } } } : h0; if (!h || !h.tueren || !h.tueren.maKern) return { ok: false, text: NEIN }; if (h.tueren.maKern.nurLesen) return { ok: false, text: "Du siehst hier die App einer anderen Person." };
  const da = (text) => ({ ok: true, text: `${text}, ${uhr(jetzt)}` });
  if (k.tun === "psa") {   // ce que coche « PSA vollständig — hiermit bestätigt » (Plan.jsx)
    if (!k.schicht || !h.setPsaq || !h.psaq) return { ok: false, text: NEIN };
    const r = await rueckmeldung(h.setPsaq({ ...h.psaq, [k.schicht]: { ts: jetzt.toISOString(), name: h.name } }), "state:psaq"); if (!r.ok) return { ok: false, text: NEIN };
    for (let i = 0; i < 16 && wartetInSchlange("state:psaq"); i += 1) await new Promise((f) => setTimeout(f, 250));   // setPsaq ne rend rien : l'écriture est encore en route, pas « ohne Netz »
    return wartetInSchlange("state:psaq") ? { ok: true, text: WARTET_TEXT, wartet: true } : da("PSA bestätigt");
  }
  if (k.tun === "fahrt") {   // exactement la Fahrt que la ligne nomme
    if (!k.bezug || !k.bezug.fgId) return { ok: false, text: NEIN }; const r = await lauf(h, "Mitfahrt bestätigen", [{ porte: "maMitfahrtJa", args: k.bezug, text: "Die Mitfahrt bestätigen" }], "Ich komme mit"); return r.ok && !r.wartet ? da("Zugesagt") : r;
  }
  const G = GESTE[k.tun], g = G && MA_GESTEN.filter((x) => x.id === G.id).pop(); if (!g) return { ok: false, text: NEIN };
  let getan = 0; const versucht = new Set();
  for (let runde = 0; runde < 24; runde += 1) {   // Wily confirme semaine par semaine ; la ligne compte toutes les semaines
    const r = await g.lesen({ satz: G.satz, welt: h.welt(), kontext: { drole: null }, jetzt, lesen: { ...MA_LESEN, ...(lesen || {}) } });
    if (r.halt) return getan || r.fertig ? da(G.fertig) : { ok: false, text: r.halt };
    const schritte = r.schritte || (r.schritt ? [r.schritt] : []); if (!schritte.length) return { ok: false, text: NEIN };
    if (k.schicht && schritte.some((s) => s.args && s.args.sid && s.args.sid !== k.schicht)) return { ok: false, oeffnen: true, text: "Heute hast du mehrere Schichten. Bitte öffne diese hier." };   // jamais une autre Schicht que celle de la ligne
    const woche = G.mehrmals && schritte.length > 1 && schritte[0].args && schritte[0].args.weekTag;
    if (woche && !versucht.has(woche) && !(typeof navigator !== "undefined" && navigator.onLine === false)) { versucht.add(woche); const n = await ganzeWoche(h, schritte).catch((e) => { console.warn("[ma] Woche", e); return 0; }); if (n) { getan += n; zeige(getan); continue; } }
    const x = await lauf(h, g.titel, schritte, G.satz); if (!x.ok || x.wartet) return x; getan += schritte.length; zeige(getan); if (!G.mehrmals) return da(G.fertig);
  }
  return da(G.fertig);
}
