// ============================================================
//  C2-PATCHS-LANGSAM (I41, compte 2, 19.12.2026) — les scènes du banc patchs-langsam-1219-chromium.test.js (reprises de
//  ../c2-langsam-c1-1219/szenen.js, et trois scènes qui suivent le chemin de l'app : voir chaque nom). Avant : les scènes : VRAIS composants du
//  compte 1 (pose m), clés AN dans la scène, données INVENTÉES, aucun serveur réel. Chaque scène : `ziel` (l'écran est
//  affiché), `gesten` (geste principal → état attendu).
// ============================================================
import { css } from "../../styles.js";
import { AUFRUF_HELFER } from "../c2-langsam-c1-1219/_langsamC1.js";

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
  { name: "Ausführung (Dienste paresseux)", ziel: '[data-anker="v2-ausfuehrung"] button', quelle: `${KOPF({})}
import { V2Ausfuehrung } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
import { gesteRegistrieren, gesteVon } from "src/lib/vernetzung/gesten.js";
// C2-PATCHS-LANGSAM : comme ECHTE_DIENSTE après P2, l'exécuteur (et la carte de ses clés) arrive par import() au premier geste
let __A = null;
const __laden = () => (__A = __A || Promise.all([import("src/lib/vernetzung/ausfuehren.js"), import("src/lib/vernetzung/stufe.js"), import("src/lib/vernetzung/leser.js")])
  .then(([a, s, l]) => { l.vernetzungLeserKarteSetzen((k) => [s.VERNETZUNG_SCHALTER, l.AUSFUEHRER_SCHALTER].includes(k)); return a; }));
// serveur simulé en mémoire (mêmes passages que le banc ausfuehrung-e) ; deux décisions inventées
const A = new Map([["auftrag-1", { id: "auftrag-1", geste: "e.erinnern", status: "wartet_ja", entwurf: { tage: 3 } }], ["auftrag-2", { id: "auftrag-2", geste: "e.erinnern", status: "einspruch_frist", einspruch_bis: "2026-12-19T20:00:00Z", entwurf: { tage: 3 } }]]);
// ?mit=ausgefuehrt : un troisième dossier, déjà exécuté (son « Rückgängig … » dépend du geste : P2 charge l'exécuteur avant l'affichage)
const MIT = new URLSearchParams(location.search).get("mit") === "ausgefuehrt";
if (MIT) A.set("auftrag-3", { id: "auftrag-3", geste: "e.erinnern", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:00:00Z", entwurf: { tage: 3 } });
const e = (n) => "ent-" + String(n).padStart(16, "0");
const D = (MIT ? [1, 2, 3] : [1, 2]).map((n) => ({ id: e(n), objekt: "Baustelle " + "ABC"[n - 1] + " (erfunden)", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja", optionen: [{ id: "var-a", name: "Erinnern" }],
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
const dienste = { rpc, gesteVon, vorbereiten: __laden, ja: async (a) => (await __laden()).jaSagen(a, {}, P), nein: async (a) => (await __laden()).neinSagen(a, "", P), rueckgaengig: async (a) => (await __laden()).rueckgaengigMachen(a, {}, P),
  auftragLesen: async (id) => (await P.lesen({ p_status: ["ausgefuehrt"] })).find((x) => x.id === id) || null };
__rendern(h(V2Ausfuehrung, { dienste, karte: () => true, adresse: "" }));`,
    gesten: [
      { name: "Ja, ausführen (nach 20 s)", vorher: (p) => p.waitForTimeout(20000), tun: klickText('[data-anker="v2-ausfuehrung"] button', "Ja, ausführen"),
        fertig: fn(`/Ausgeführt\\./.test(document.querySelector('[data-anker="v2-ausfuehrung"]').textContent)`) },
    ] },
  { name: "Ausführung mit ausgeführtem Dossier", suche: "mit=ausgefuehrt", ziel: '[data-anker="v2-ausfuehrung"] button', quelle: `${KOPF({})}
import { V2Ausfuehrung } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
import { gesteRegistrieren, gesteVon } from "src/lib/vernetzung/gesten.js";
// C2-PATCHS-LANGSAM : comme ECHTE_DIENSTE après P2, l'exécuteur (et la carte de ses clés) arrive par import() au premier geste
let __A = null;
const __laden = () => (__A = __A || Promise.all([import("src/lib/vernetzung/ausfuehren.js"), import("src/lib/vernetzung/stufe.js"), import("src/lib/vernetzung/leser.js")])
  .then(([a, s, l]) => { l.vernetzungLeserKarteSetzen((k) => [s.VERNETZUNG_SCHALTER, l.AUSFUEHRER_SCHALTER].includes(k)); return a; }));
// serveur simulé en mémoire (mêmes passages que le banc ausfuehrung-e) ; deux décisions inventées
const A = new Map([["auftrag-1", { id: "auftrag-1", geste: "e.erinnern", status: "wartet_ja", entwurf: { tage: 3 } }], ["auftrag-2", { id: "auftrag-2", geste: "e.erinnern", status: "einspruch_frist", einspruch_bis: "2026-12-19T20:00:00Z", entwurf: { tage: 3 } }]]);
// ?mit=ausgefuehrt : un troisième dossier, déjà exécuté (son « Rückgängig … » dépend du geste : P2 charge l'exécuteur avant l'affichage)
const MIT = new URLSearchParams(location.search).get("mit") === "ausgefuehrt";
if (MIT) A.set("auftrag-3", { id: "auftrag-3", geste: "e.erinnern", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:00:00Z", entwurf: { tage: 3 } });
const e = (n) => "ent-" + String(n).padStart(16, "0");
const D = (MIT ? [1, 2, 3] : [1, 2]).map((n) => ({ id: e(n), objekt: "Baustelle " + "ABC"[n - 1] + " (erfunden)", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja", optionen: [{ id: "var-a", name: "Erinnern" }],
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
const dienste = { rpc, gesteVon, vorbereiten: __laden, ja: async (a) => (await __laden()).jaSagen(a, {}, P), nein: async (a) => (await __laden()).neinSagen(a, "", P), rueckgaengig: async (a) => (await __laden()).rueckgaengigMachen(a, {}, P),
  auftragLesen: async (id) => (await P.lesen({ p_status: ["ausgefuehrt"] })).find((x) => x.id === id) || null };
__rendern(h(V2Ausfuehrung, { dienste, karte: () => true, adresse: "" }));`,
    gesten: [
      { name: "Rückgängig … (Frage)", tun: klickText('[data-anker="v2-ausfuehrung"] button', "Rückgängig …"),
        fertig: fn(`[...document.querySelectorAll('[data-anker="v2-ausfuehrung"] button')].some((b) => b.textContent.trim() === "Ja, zurücknehmen")`) },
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
  { name: "Planspiel innen AUS (ohne innen.js-Import)", ziel: '[data-anker="mein-zwilling"]', datei: "src/__tests__/c2-patchs-langsam-1219/planspielOhneInnen.jsx", suche: "p=chefin&an=1&bau=1&design=1",
    gesten: [
      { name: "Reiter Planspiel → Stadt", tun: klick('[data-geste="planspiel-reiter-planspiel"]'), fertig: fn("window.PL_BEREIT === true && !!(window.PL_APP && window.PL_APP.einstellen) && !!document.querySelector(\".ps1215 .o[data-o^='bau.']:not([data-o='bau.ohne-name'])\")"), timeout: 180000 },
    ] },
  { name: "Planspiel innen AN (ohne innen.js-Import)", ziel: '[data-anker="mein-zwilling"]', datei: "src/__tests__/c2-patchs-langsam-1219/planspielOhneInnen.jsx", suche: "p=chefin&an=1&bau=1&design=1&innen=1",
    gesten: [
      { name: "Reiter Planspiel → Stadt", tun: klick('[data-geste="planspiel-reiter-planspiel"]'), fertig: fn("window.PL_BEREIT === true && !!(window.PL_APP && window.PL_APP.einstellen) && !!document.querySelector(\".ps1215 .o[data-o^='bau.']:not([data-o='bau.ohne-name'])\")"), timeout: 180000 },
      { name: "Baustelle öffnen (innen)", tun: async (p) => { const id = await p.evaluate(() => [...document.querySelectorAll(".ps1215 .o[data-o^='bau.']")].map((x) => x.dataset.o).find((x) => x !== "bau.ohne-name"));
        await p.focus(`.ps1215 .o[data-o="${id}"]`); await p.keyboard.press("Enter"); },
        fertig: fn(`(() => { const s = document.querySelector(".ps1215 .pl-innen .pli"); if (!s) return false; if (s.querySelector(".pi-innen")) return true; const st = s.querySelector(".pli-stand"); return !!st && !/Wird gelesen/.test(st.textContent); })()`) },
    ] },
  { name: "Planspiel innen AN, Reiter nach 25 s", ziel: '[data-anker="mein-zwilling"]', datei: "src/__tests__/c2-patchs-langsam-1219/planspielOhneInnen.jsx", suche: "p=chefin&an=1&bau=1&design=1&innen=1",
    gesten: [
      { name: "Reiter Planspiel → Stadt, nach 25 s auf Mein Zwilling", vorher: (p) => p.waitForTimeout(25000), tun: klick('[data-geste="planspiel-reiter-planspiel"]'), fertig: fn("window.PL_BEREIT === true && !!(window.PL_APP && window.PL_APP.einstellen) && !!document.querySelector(\".ps1215 .o[data-o^='bau.']:not([data-o='bau.ohne-name'])\")"), timeout: 180000 },
    ] },
  { name: "Steuerpult (Weg der App)", ziel: '[data-anker="mein-zwilling"]', datei: "src/__tests__/c2-patchs-langsam-1219/pupitreApp.jsx", suche: "p=chefin",
    gesten: [
      { name: "Reiter Planspiel → Pult", tun: klick('[data-geste="planspiel-reiter-planspiel"]'), fertig: fn(da('[data-anker="planspiel-pupitre.motor"]')), timeout: 180000 },
    ] },
];
