// ============================================================
//  C2-LANGSAM-C1 (F42, compte 2, 19.12.2026) — les scènes du banc langsam-c1-1219-chromium.test.js : VRAIS composants du
//  compte 1 (pose m), clés AN dans la scène, données INVENTÉES, aucun serveur réel. Chaque scène : `ziel` (l'écran est
//  affiché), `gesten` (geste principal → état attendu).
// ============================================================
import { css } from "../../styles.js";
import { AUFRUF_HELFER } from "./_langsamC1.js";

const GRUND = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel:empty,#root:empty{display:none}#wurzel{padding:1rem;display:flex;flex-direction:column;gap:1rem}";
export const V2_CSS = `${css}\n${GRUND}`;
const KOPF = (karte) => `import { createElement as h, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
const __karte = ${JSON.stringify(karte)}; _readFromFuerBank(__karte); schalterLeserSetzen(() => __karte);
${AUFRUF_HELFER}
const __rendern = (el) => createRoot(document.getElementById("wurzel")).render(el);
`;
const klick = (sel, n = 0) => (page) => page.evaluate(([s, i]) => { const l = document.querySelectorAll(s); if (!l[i]) throw new Error("absent : " + s); l[i].click(); }, [sel, n]);
const klickText = (sel, text) => (page) => page.evaluate(([s, t]) => { const e = [...document.querySelectorAll(s)].find((x) => x.textContent.trim() === t); if (!e) throw new Error("absent : " + t); e.click(); }, [sel, text]);
const da = (sel) => `!!document.querySelector(${JSON.stringify(sel)})`;
const fn = (body) => new Function(`return (${body});`);

const L = '[data-anker="v2.lage.voll"]';
const K = '[data-anker="v2.krise.1640"]';
const M = '[data-anker="v2.terrain.ma"]';
export const SZENEN = [
  { name: "Lage voll", ziel: `${L} [data-v2l-einsaetze]`, quelle: `${KOPF({ "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", "concept:v2_ecran_dossier_1217": "an" })}
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const EINS = [["a", "2026-12-14", 8, "A", false], ["b", "2026-12-14", 8, "B", true], ["c", "2026-12-15", 8, "A", false], ["d", "2026-12-16", 6, "B", false], ["e", "2026-12-17", 8, "A", true]]
  .map(([sid, iso, stunden, baustelle, ok]) => ({ sid, iso, stunden, baustelle, geplant: true, stufen: { 3: ok } }));
__rendern(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: KETTE, einsaetze: EINS, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true }));`,
    gesten: [
      { name: "Einsatz wählen (Volet)", tun: klick(`${L} [data-geste="v2l-einsatz"]`, 1),
        fertig: fn(`(() => { const b = document.querySelectorAll('${L} [data-geste="v2l-einsatz"]')[1]; const v = document.querySelector('${L} [data-v2l-volet]'); return !!(b && v && v.getAttribute("data-v2l-volet") === b.getAttribute("data-verdikt")); })()`) },
    ] },
  { name: "Dossier", ziel: '[data-anker="v2.dossier.172"]', quelle: `${KOPF({ "concept:v2_warum_1218": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_lage_1217": "an" })}
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
__rendern(h(V2Dossier, null));`,
    gesten: [
      { name: "Verdikte öffnen", tun: klickText("summary", "Verdikte im Einzelnen"), fertig: fn(da('[data-geste="v2-warum"]')) },
      { name: "Warum? (Baum)", tun: klick('[data-geste="v2-warum"]'), fertig: fn(da("[data-warum]")) },
    ] },
  { name: "Warum (Lage)", ziel: "[data-v2-verdikte] > summary", quelle: `${KOPF({ "concept:v2_warum_1218": "an", "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_wochenplan_1217": "an" })}
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
__rendern(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));`,
    gesten: [
      { name: "Verdikte öffnen", tun: klick("[data-v2-verdikte] > summary"), fertig: fn(da("[data-warum-start]")) },
      { name: "Warum? (Baum)", tun: klick("[data-warum-start]", 1), fertig: fn(da("[data-warum] [data-bedingung]")) },
      { name: "Bedingung Fahrzeug", tun: klick('[data-warum] [data-bedingung="fahrzeug"] button'), fertig: fn(da('[data-warum] [data-detail="fahrzeug"]')) },
    ] },
  { name: "Ausführung", ziel: '[data-anker="v2-ausfuehrung"] button', quelle: `${KOPF({})}
import { V2Ausfuehrung } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
import { gesteRegistrieren, gesteVon } from "src/lib/vernetzung/gesten.js";
import { jaSagen, neinSagen, rueckgaengigMachen } from "src/lib/vernetzung/ausfuehren.js";
import { _freigabeLeserSetzen } from "src/modules/zwillingRegler/freigabe1216.js";
_freigabeLeserSetzen(() => ({ drole: "chefin" }));   // C3-BANCS-R2 : un lecteur du PROFIL BUREAU (comme les bancs de la garde A61) — la garde fix:v2_dossier_garde_1219 reste AN
import { VERNETZUNG_SCHALTER } from "src/lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "src/lib/vernetzung/leser.js";
vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
// serveur simulé en mémoire (mêmes passages que le banc ausfuehrung-e) ; deux décisions inventées
const A = new Map([["auftrag-1", { id: "auftrag-1", geste: "e.erinnern", status: "wartet_ja", entwurf: { tage: 3 } }], ["auftrag-2", { id: "auftrag-2", geste: "e.erinnern", status: "einspruch_frist", einspruch_bis: "2026-12-19T20:00:00Z", entwurf: { tage: 3 } }]]);
const e = (n) => "ent-" + String(n).padStart(16, "0");
const D = [1, 2].map((n) => ({ id: e(n), objekt: "Baustelle " + "AB"[n - 1] + " (erfunden)", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja", optionen: [{ id: "var-a", name: "Erinnern" }],
  entschieden_am: "2026-12-18T20:05:00Z", diagnose: { fehlendeLesung: [] }, auftrag_id: "auftrag-" + n }));
const schritt = (id, von, nach) => { const a = A.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; a.status = nach; return { ...a }; };
const P = { lesen: async (a = {}) => { __auf("auftrag_lesen", a); return [...A.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x })); },
  ja: async ({ p_id }) => { __auf("auftrag_ja", p_id); return schritt(p_id, ["wartet_ja"], "faellig"); },
  nein: async ({ p_id }) => schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], "einspruch"),
  erledigt: async ({ p_id, p_ok }) => { __auf("auftrag_erledigt", p_id); return schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler"); },
  rueckgaengig: async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig") };
gesteRegistrieren({ id: "e.erinnern", ablauf: "D9.e.zeuge", text: "Erinnerung senden", entwurf: () => ({ tage: 3 }), ausfuehren: async () => ({ gesendet: 1 }), rueckgaengig: async () => {} });
const rpc = async (name, a) => { __auf(name, a); await new Promise((r) => setTimeout(r, 0));
  if (name === "zwilling_entscheidungen_lesen") return D.filter((d) => !a.p_id || d.id === a.p_id).map((d) => ({ ...d, auftrag: { ...A.get(d.auftrag_id) } }));
  if (name === "zwilling_entscheidung_messungen_lesen") return [];
  return { fehler: true, code: "42883" }; };
const dienste = { rpc, gesteVon, ja: (a) => jaSagen(a, {}, P), nein: (a) => neinSagen(a, "", P), rueckgaengig: (a) => rueckgaengigMachen(a, {}, P),
  auftragLesen: async (id) => (await P.lesen({ p_status: ["ausgefuehrt"] })).find((x) => x.id === id) || null };
__rendern(h(V2Ausfuehrung, { dienste, karte: () => true, adresse: "" }));   // C3-BANCS-R2 : configuration réelle AN, garde A61 comprise (lecteur du bureau ci-dessus) ; avant : la garde était coupée de la scène`,
    gesten: [
      { name: "Ja, ausführen", tun: klickText('[data-anker="v2-ausfuehrung"] button', "Ja, ausführen"),
        fertig: fn(`/Ausgeführt\\./.test(document.querySelector('[data-anker="v2-ausfuehrung"]').textContent)`) },
    ] },
  { name: "Krise", ziel: `${K} [data-titel]`, quelle: `${KOPF({ "concept:v2_ecran_krise_1217": "an", "concept:v2_krise_voll_1218": "an" })}
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
__rendern(h(V2Krise));`,
    gesten: [
      { name: "Storno « fällig »", tun: klick(`${K} [data-storno="faellig"]`), fertig: fn(da(`${K} [data-anker="v2.krise.1640.doppelt"]`)) },
      { name: "Befehl Kosten", tun: klick(`${K} [data-geste="v2-krise-kosten"]`), fertig: fn(da(`${K} [data-befehl="kosten"]`)) },
      { name: "Chronik « Weiter »", vorher: (p) => p.evaluate(() => { window.__vor = document.querySelector('[data-anker="v2.krise.chronik"] [aria-current="step"]').textContent; }),
        tun: klick('[data-anker="v2.krise.chronik"] [data-geste="v2-krise-weiter"]'),
        fertig: fn(`document.querySelector('[data-anker="v2.krise.chronik"] [aria-current="step"]').textContent !== window.__vor`) },
      { name: "Belastungsprobe", tun: klick('[data-anker="v2.krise.belastung"] [data-stoerung="vl-weg"]'),
        fertig: fn(`/nicht anwendbar/.test((document.querySelector('[data-anker="v2.krise.belastung"] [data-plan="P1"]') || {}).textContent || "")`) },
    ] },
  { name: "Steuerpult + Probe", ziel: '[data-anker="mein-zwilling"]', datei: "src/modules/planspiel1215/host/pupitre/__tests__/browser/pupitre.jsx", suche: "pult=1&motor=1&p=chefin",
    gesten: [
      { name: "Reiter Planspiel → Pult", tun: klick('[data-geste="planspiel-reiter-planspiel"]'), fertig: fn(da('[data-anker="planspiel-pupitre.motor"]')) },
      { name: "Netz auf Maximum", tun: klick('[data-geste="pupitre-netz-maximum"]'), fertig: fn(da('[data-anker="planspiel-pupitre.motor"] .pp-vorschau [data-geste="pupitre-netz-probe"]')) },
      { name: "Grund + Probe", vorher: async (p) => { await p.fill('[data-anker="planspiel-pupitre.motor"] .pp-grund:not(.pp-zahl)', "Messung C2 (erfunden)"); },
        tun: klick('[data-geste="pupitre-netz-probe"]'), fertig: fn(da('[data-anker="planspiel-pupitre.motor"] .pp-vorschau .pp-meldung')) },
    ] },
  { name: "Planspiel innen", ziel: '[data-anker="mein-zwilling"]', datei: "src/modules/planspiel1215/host/__tests__/browser/planspiel.jsx", suche: "p=chefin&an=1&bau=1&design=1&innen=1",
    gesten: [
      { name: "Reiter Planspiel → Stadt", tun: klick('[data-geste="planspiel-reiter-planspiel"]'), fertig: fn("window.PL_BEREIT === true && !!(window.PL_APP && window.PL_APP.einstellen)"), timeout: 180000 },
      { name: "Baustelle öffnen (innen)", tun: async (p) => { const id = await p.evaluate(() => [...document.querySelectorAll(".ps1215 .o[data-o^='bau.']")].map((x) => x.dataset.o).find((x) => x !== "bau.ohne-name"));
        await p.focus(`.ps1215 .o[data-o="${id}"]`); await p.keyboard.press("Enter"); },
        fertig: fn(`(() => { const s = document.querySelector(".ps1215 .pl-innen .pli"); if (!s) return false; if (s.querySelector(".pi-innen")) return true; const st = s.querySelector(".pli-stand"); return !!st && !/Wird gelesen/.test(st.textContent); })()`) },
    ] },
  { name: "TERRAIN MA", ziel: `${M} [data-meldung]`, quelle: `${KOPF({ "concept:v2_ecran_terrain_1217": "an", "concept:v2_ecran_lage_1217": "an" })}
import { V2TerrainMa } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
__rendern(h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date() }));`,
    gesten: [{ name: "Meldung aufklappen", tun: klick(`${M} [data-meldung="k-1"] button`), fertig: fn(da(`${M} [data-meldung="k-1"] [role=note]`)) }] },
  { name: "TERRAIN Leitung", ziel: '[data-anker="v2.terrain.leitung"]', quelle: `${KOPF({ "concept:v2_ecran_terrain_1217": "an", "concept:v2_ecran_lage_1217": "an" })}
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
__rendern(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }));`,
    gesten: [] },
];

