// MA-TELEFON · 24.12.2026 — L'APPUI SUR LE BOUTON D'UNE LIGNE (knoepfe1224.js). Les lecteurs et les portes de Wily pour le Mitarbeiter (assistent/voll1224) : ils lisent l'état
// du moment, jugent, écrivent, relisent. Aucune écriture neuve. Chargé à l'appui. Rend { ok, text } ; sans réseau, l'ordre attend sur le téléphone (jaWarten1224.js).
import { MA_GESTEN, MA_LESEN, meine } from "../assistent/voll1224/ma.js";
import { maTueren } from "../assistent/voll1224/maTueren.js";
import { auftragAusfuehren, rueckgaengigAusfuehren, rueckgaengigPlan, SCHRITT_STAND } from "../../lib/assistent/auftragLauf.js"; import { dossierAn } from "../planspielFassung/direkt/dossierSchalter.js";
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

/** « Rückgängig » (25.12, zwilling:dossier_1225) : le retour de Wily (lib/assistent/widerruf1224/ma.js), et seulement là où il remet EXACTEMENT l'état d'avant. Une Schicht confirmée passerait à « unsicher » : pas ici. */
const GENAU = new Set(["maMitfahrtJa", "maIstZeit", "maAntragSenden"]), ZU_NEIN = "Das Zurücknehmen hat gerade nicht geklappt. Bitte versuch es gleich noch einmal.";
const zurueckVon = (r) => { if (!dossierAn() || !r || !r.ok) return null; const p = rueckgaengigPlan(r); if (!p.length || !(r.rueckgaengig || []).every((x) => GENAU.has(x.porte)) || !p.every((x) => x.art === "widerruf")) return null;
  return async () => { const h = knopfHost(); if (!h || !h.tueren || !h.tueren.maKern || h.tueren.maKern.nurLesen) return { ok: false, text: ZU_NEIN };
    const z = await rueckgaengigAusfuehren(r, { akteur: { name: h.name, rolle: null }, tueren: maTueren(h.tueren.maKern), speicher: geraeteSpeicher(), wahl: true, ausstand: () => ausstehendeSchreibungen() }); if (z.ok) return { ok: true }; const g = (z.bericht || []).map((b) => b && b.refus && b.refus.text).find(Boolean); return { ok: false, text: g || ZU_NEIN }; }; };

async function lauf(h, titel, schritte, satz) {
  const auftrag = { id: `knopf:${schritte[0].porte}`, titel, schritte }; const id = `knopf-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  if (typeof navigator !== "undefined" && navigator.onLine === false) { const w = await jaBehalten({ id, auftrag, frage: satz, foto: h.tueren.maKern.dateiDa ? maTueren(h.tueren.maKern).maFotoVorab : null }); if (w) return stand(w); }
  const r = await auftragAusfuehren(auftrag, { akteur: { name: h.name, rolle: null }, tueren: maTueren(h.tueren.maKern), speicher: geraeteSpeicher(), frage: satz, wahl: true, ausstand: () => ausstehendeSchreibungen(), ...(typeof navigator !== "undefined" && navigator.onLine === false ? { ausstandWarten: { maxMs: 0 } } : {}) });
  const da2 = stand(r); const zurueck = zurueckVon(r); return !da2.wartet ? (zurueck ? { ...da2, zurueck } : da2) : { ...da2, versucht: ((r && r.bericht) || []).filter((b) => b && b.stand !== SCHRITT_STAND.NICHT_VERSUCHT).length };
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

/** Pour « Alle » sans réseau : une Schicht dont le « Ja » vient d'être gardé compte comme répondue, la semaine suivante est lue. */
const ohneGewartete = (m, sids) => (m && sids.size ? new Map([...m].map(([tag, je]) => [tag, new Map([...(je || [])].map(([id, b]) => [id, sids.has(id) ? { ...b, st: "bestaetigt" } : b]))])) : m);
/** Sans réseau, le magasin du matériel ne se lit pas ; l'app ouverte, elle, tient les remises que la ligne compte (useMaterial). Les mêmes règles. */
const materialVomGeraet = (h) => async ({ maId, name }) => {
  const m = h.tueren.maKern.material; if (!m || !Array.isArray(m.bewegungen) || !m.bewegungen.length) return null; const [{ uebergabeNochUnterwegs, uebergabeUnterwegsMenge }, { uebergabeWarten }] = await Promise.all([import("../material/logic.js"), import("../material/uebergabeWarten.js")]);
  const klein = (x) => String(x || "").trim().toLowerCase(), mir = (b) => (b.empfaengerId ? String(b.empfaengerId) === String(maId) : klein(b.empfaenger) === klein(name)), schon = new Set((await uebergabeWarten.wartende()).map((w) => w.id));
  return { offen: m.bewegungen.filter((b) => b && !schon.has(b.id) && mir(b) && uebergabeNochUnterwegs(b, m.bewegungen)).map((b) => { const a = (m.inventar || []).find((x) => x.id === b.artikelId) || {}; return { id: b.id, artikelId: b.artikelId, name: a.name || "Material", menge: uebergabeUnterwegsMenge(b, m.bewegungen), einheit: a.einheit, baustelle: b.baustelle || "" }; }), mein: [] };
};

/** @param k  le bouton (knopfFuer) → { ok, text } ; `zeige(n)` : combien sont faites, pendant l'attente. */
export async function knopfTun(k, { jetzt = new Date(), lesen = null, zeige = () => {}, dateien = null } = {}) {
  const h0 = knopfHost(), h = h0 && dateien && h0.tueren && h0.tueren.maKern ? { ...h0, tueren: { ...h0.tueren, maKern: { ...h0.tueren.maKern, dateiDa: true, dateiWaehlen: async () => dateien } } } : h0; if (!h || !h.tueren || !h.tueren.maKern) return { ok: false, text: NEIN }; if (h.tueren.maKern.nurLesen) return { ok: false, text: "Du siehst hier die App einer anderen Person." };
  const da = (text) => ({ ok: true, text: `${text}, ${uhr(jetzt)}` });
  if (k.tun === "psa") {   // ce que coche « PSA vollständig — hiermit bestätigt » (Plan.jsx)
    if (!k.schicht || !h.setPsaq || !h.psaq) return { ok: false, text: NEIN };
    const r = await rueckmeldung(h.setPsaq({ ...h.psaq, [k.schicht]: { ts: jetzt.toISOString(), name: h.name } }), "state:psaq"); if (!r.ok) return { ok: false, text: NEIN };
    for (let i = 0; i < 16 && wartetInSchlange("state:psaq"); i += 1) await new Promise((f) => setTimeout(f, 250));   // setPsaq ne rend rien : l'écriture est encore en route, pas « ohne Netz »
    return wartetInSchlange("state:psaq") ? { ok: true, text: WARTET_TEXT, wartet: true } : { ...da("PSA bestätigt"), zurueck: !dossierAn() ? null : async () => { const n = knopfHost(); if (!n || !n.setPsaq || !n.psaq) return { ok: false, text: ZU_NEIN }; const z = await rueckmeldung(n.setPsaq({ ...n.psaq, [k.schicht]: undefined }), "state:psaq"); return z.ok ? { ok: true } : { ok: false, text: ZU_NEIN }; } };   // le même geste que décocher la case dans « Plan »
  }
  if (k.tun === "fahrt") {   // exactement la Fahrt que la ligne nomme
    if (!k.bezug || !k.bezug.fgId) return { ok: false, text: NEIN }; const r = await lauf(h, "Mitfahrt bestätigen", [{ porte: "maMitfahrtJa", args: k.bezug, text: "Die Mitfahrt bestätigen" }], "Ich komme mit"); return r.ok && !r.wartet ? { ...da("Zugesagt"), zurueck: r.zurueck } : r;
  }
  const G = GESTE[k.tun], g = G && MA_GESTEN.filter((x) => x.id === G.id).pop(); if (!g) return { ok: false, text: NEIN };
  let getan = 0, wartet = null; const versucht = new Set(), gewartet = new Set(), sids = new Set(), L = { ...MA_LESEN, maBestaetigung: async (w) => ohneGewartete(await MA_LESEN.maBestaetigung(w), sids), maMaterialWelt: async (o) => (await MA_LESEN.maMaterialWelt(o).catch(() => null)) || materialVomGeraet(h)(o), ...(lesen || {}) };
  for (let runde = 0; runde < 24; runde += 1) {   // Wily confirme semaine par semaine ; la ligne compte toutes les semaines
    const r = await g.lesen({ satz: G.satz, welt: h.welt(), kontext: { drole: null }, jetzt, lesen: L });
    if (r.halt) return wartet || (getan || r.fertig ? da(G.fertig) : { ok: false, text: r.halt });
    const schritte = r.schritte || (r.schritt ? [r.schritt] : []); if (!schritte.length) return wartet || { ok: false, text: NEIN };
    if (schritte.some((s) => s.porte === "maNachricht")) return { ok: false, text: NEIN };   // pas lu : Wily en ferait un message au bureau ; ce bouton annonce un geste, jamais autre chose (vu au banc, sans réseau : « Material annehmen » partait en message)
    if (k.schicht && schritte.some((s) => s.args && s.args.sid && s.args.sid !== k.schicht)) return { ok: false, oeffnen: true, text: "Heute hast du mehrere Schichten. Bitte öffne diese hier." };   // jamais une autre Schicht que celle de la ligne
    const woche = G.mehrmals && schritte.length > 1 && schritte[0].args && schritte[0].args.weekTag;
    if (woche && !versucht.has(woche) && !(typeof navigator !== "undefined" && navigator.onLine === false)) { versucht.add(woche); const n = await ganzeWoche(h, schritte).catch((e) => { console.warn("[ma] Woche", e); return 0; }); if (n) { getan += n; zeige(getan); continue; } }
    const x = await lauf(h, g.titel, schritte, G.satz); if (!x.ok) return x;
    if (x.wartet) { const marke = JSON.stringify(schritte.map((s) => s.args && (s.args.sid || s.args.id || s.args))); if (!G.mehrmals || gewartet.has(marke)) return x; gewartet.add(marke); for (const s of x.versucht ? schritte.slice(0, x.versucht) : schritte) if (s.args && s.args.sid) sids.add(s.args.sid); wartet = x; getan += x.versucht || schritte.length; zeige(getan); continue; }   // sans réseau, « Alle » garde toutes les semaines, pas seulement la première
    getan += schritte.length; zeige(getan);
    if (k.tun === "uebergabe" && !x.wartet) { const { uebergabeWarten } = await import("../material/uebergabeWarten.js"), ids = new Set(schritte.map((s) => s.args && s.args.id)); if ((await uebergabeWarten.wartende()).some((w) => ids.has(w.id))) return { ok: true, wartet: true, text: WARTET_TEXT }; }   // la porte rend « gut » quand la réponse attend sur le téléphone : jamais « angenommen » avant le serveur
    if (!G.mehrmals) return { ...da(G.fertig), zurueck: x.zurueck || null };
  }
  return wartet || da(G.fertig);
}
