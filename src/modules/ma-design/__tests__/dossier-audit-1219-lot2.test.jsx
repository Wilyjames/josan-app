// ============================================================
//  fix:dossier_audit_1219 · LOT 2 (DOSSIER, 19.12.2026, relance COORD2 10:40Z) — la même cause : sGet rend le REPLI
//  quand la lecture tombe, jamais une erreur. Le registre des Lesefehler (lib/leseFehler.js) le sait ; les écrans le lisent
//  sous la clé (AUS : aucune clé suivie, l'app d'hier).
//   ① chat/hooks.js · useKonversation : `gefallen` (fil chat:konv:<id>* tombé) → TeamFil (MA) et MaChatSchichten
//      disent « Nachrichten nicht gelesen. » au lieu de « Noch keine Nachrichten … » ;
//   ② maTeamB1/DispoFaden : state:msgs tombé → « Nachrichten nicht gelesen. » au lieu de « Noch keine Nachrichten mit der Disposition. » ;
//   ③ antraege/SonstigeAntraegeBereich : state:sonstige_antraege tombé → « (— offen) », « Anträge nicht gelesen. »,
//      « (—) », « Check-ins nicht gelesen. » au lieu de « 0 offen », « Keine offenen … », « (0) », « Noch keine Check-ins. » ;
//   ④ forme : même nombre de lignes qu'à b1eebe51f3, chaque ligne changée porte la clé.
//  Données inventées. Aucun fichier de paie ouvert (exécution transitive seulement, 3 modules de paie remplacés par nom).
// ============================================================
import { SRV1_TEAM_ZEILEN } from "./_ma1-1223-zeilen.js"; import { MA3_FADEN_ZEILEN } from "./_ma3-1223-zeilen.js";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
const SA = { laedt: false, antraege: [], papierkorb: [], checkins: [] };
vi.mock("../../antraege/hooks.js", async (orig) => ({ ...(await orig()), useSonstigeAntraege: () => SA }));

const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { leseFehlerMelden, _leseFehlerVergessen } = await import("../../../lib/leseFehler.js");
const { useKonversation } = await import("../../chat/hooks.js");
const { chatQK } = await import("../../chat/repository.js");
const { default: DispoFaden } = await import("../../maTeamB1/DispoFaden.jsx");
const { default: SonstigeAntraegeBereich } = await import("../../antraege/components/SonstigeAntraegeBereich.jsx");

const KLAR = "fix:dossier_audit_1219";
const AUS_WERTE = [undefined, "aus", "AN", "true", ""];
const auf = (w) => schalterLeserSetzen(() => (w === undefined ? {} : { [KLAR]: w }));
afterEach(() => { _leseFehlerVergessen(); schalterLeserSetzen(null); });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const fall = (k) => leseFehlerMelden(k, Object.assign(new Error("banc : lecture coupée"), { status: 500 }));
const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Infinity } } });

function konv(konvId) {
  const c = qc(); c.setQueryData(chatQK(konvId), []);   // la lecture « réussie » : le repli vide de sGet
  let aus = null;
  const C = () => { aus = useKonversation(konvId, "ma-13", { michName: "MA-13" }); return null; };
  r(h(QueryClientProvider, { client: c }, h(C)));
  return aus;
}

describe("① useKonversation · gefallen", () => {
  it("AUS : fil tombé → l'objet d'hier (pas de gefallen)", () => {
    for (const w of AUS_WERTE) { auf(w); _leseFehlerVergessen(); fall("chat:konv:b-banc-1"); const k = konv("b-banc-1"); expect("gefallen" in k, String(w)).toBe(false); expect(k.list).toEqual([]); }
  });
  it("AN : fil tombé (ou un de ses fragments) → gefallen ; fil lu ou fil d'un autre → rien", () => {
    auf("an");
    fall("chat:konv:b-banc-1"); expect(konv("b-banc-1").gefallen).toBe(true);
    _leseFehlerVergessen(); fall("chat:konv:b-banc-1~2"); expect(konv("b-banc-1").gefallen).toBe(true);
    _leseFehlerVergessen(); fall("chat:konv:autre"); expect("gefallen" in konv("b-banc-1")).toBe(false);
    _leseFehlerVergessen(); expect("gefallen" in konv("b-banc-1")).toBe(false);
  });
});

const dispo = () => text(r(h(DispoFaden, { me: { id: "ma-13", name: "MA-13" }, name: "MA-13", msgs: [], nurLesen: true })));
describe("② DispoFaden · state:msgs", () => {
  it("AUS : state:msgs tombé → « Noch keine Nachrichten mit der Disposition. » (hier)", () => {
    for (const w of AUS_WERTE) { auf(w); _leseFehlerVergessen(); fall("state:msgs"); expect(dispo(), String(w)).toContain("Noch keine Nachrichten mit der Disposition."); }
  });
  it("AN : tombé → « Nachrichten nicht gelesen. » ; lu → l'état d'hier", () => {
    auf("an"); fall("state:msgs");
    const t = dispo(); expect(t).toContain("Nachrichten nicht gelesen."); expect(t).not.toContain("Noch keine Nachrichten");
    _leseFehlerVergessen(); expect(dispo()).toContain("Noch keine Nachrichten mit der Disposition.");
  });
});

const antraege = () => text(r(h(QueryClientProvider, { client: qc() }, h(SonstigeAntraegeBereich, { drole: "einsatzleiter", toast: () => {}, mitarbeiter: [] }))));
describe("③ SonstigeAntraegeBereich · state:sonstige_antraege", () => {
  it("AUS : tombé → « 0 offen », « Keine offenen … », « (0) », « Noch keine Check-ins. » (hier)", () => {
    for (const w of AUS_WERTE) {
      auf(w); _leseFehlerVergessen(); fall("state:sonstige_antraege");
      const t = antraege();
      expect(t, String(w)).toContain("Noch keine Check-ins.");
      expect(t).toMatch(/\(0 offen/);
      expect(t).not.toContain("nicht gelesen");
    }
  });
  it("AN : tombé → « — offen », « Anträge nicht gelesen. », « Check-ins nicht gelesen. », jamais « Noch keine Check-ins » ni « 0 offen »", () => {
    auf("an"); fall("state:sonstige_antraege");
    const t = antraege();
    expect(t).toContain("Check-ins nicht gelesen.");
    expect(t).toContain("Anträge nicht gelesen.");
    expect(t).toMatch(/\(— offen/);
    expect(t).not.toContain("Noch keine Check-ins");
    expect(t).not.toMatch(/\(0 offen/);
    expect(t).not.toMatch(/Keine offenen/);
  });
  it("AN : lu → l'état d'hier", () => {
    auf("an");
    const t = antraege(); expect(t).toContain("Noch keine Check-ins."); expect(t).toMatch(/\(0 offen/);
  });
});

import { vorGewollt } from "../../../__tests__/c4-gardes-1223/_gewollt.js";   // C4-GARDES (23.12) : liste fermée des lignes voulues
const WURZEL = path.resolve(__dirname, "../../../..");
const BASIS = "b1eebe51f3";
const DATEIEN = ["src/modules/chat/hooks.js", "src/modules/chat/components/MaChatSchichten.jsx",
  "src/modules/maTeamB1/TeamFil.jsx", "src/modules/maTeamB1/DispoFaden.jsx", "src/modules/antraege/components/SonstigeAntraegeBereich.jsx"];
// MA-TELEFON 23.12 : « wartet auf Netz » dans la bulle (WartetAufNetz) et la clé du fil qu'elle lit (kvKey) — ces lignes seules
const MA_TELEFON = /WartetAufNetz|kvKey/;
// MA-TELEFON 23.12 (795fbb0921e) : le message tapé pendant l'envoi n'est plus effacé — ces deux lignes, mot pour mot
const MA_TELEFON_SENDEN = [
  "    if (!n || !setMsgs) return; if (sendet.current) return toast(tt(\"Die vorige Nachricht geht noch raus. Dein Text bleibt stehen, bitte gleich noch einmal senden.\"), \"warn\");",
  "      setTxt((jetzt) => brouillonNachSenden(n.text, jetzt)); setZitat((z) => (z === zitat ? null : z));   // MA-TELEFON 23.12 : ce qui a été tapé pendant l'envoi reste, il était effacé sans être parti"
];
describe("④ AUS à l'octet · forme des fichiers touchés (lot 2)", () => {
  it("même nombre de lignes qu'à b1eebe51f3 ; chaque ligne changée porte la clé", () => {
    try { execFileSync("git", ["cat-file", "-e", BASIS], { cwd: WURZEL, stdio: "ignore" }); } catch { return; }
    for (const d of DATEIEN) {
      const alt = execFileSync("git", ["show", `${BASIS}:${d}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 }).split("\n");
      const neu = vorGewollt(d, fs.readFileSync(path.join(WURZEL, d), "utf8")).split("\n");
      expect(neu.length, d).toBe(alt.length);
      const anders = neu.filter((z, i) => z !== alt[i] && !MA_TELEFON.test(z));
      expect(anders.length, d).toBeGreaterThan(0);
      for (const z of anders) expect(/dossierAudit|dossier_audit|gefallen|Gefallen/.test(z) || SRV1_TEAM_ZEILEN.includes(z) || MA3_FADEN_ZEILEN.includes(z) || MA_TELEFON_SENDEN.includes(z), `${d} : ${z.slice(0, 120)}`).toBe(true);
    }
  });
});
