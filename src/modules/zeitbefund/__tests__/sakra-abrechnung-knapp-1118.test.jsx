// ============================================================
//  18.11.2026 · DÉCISION DU PROPRIÉTAIRE (option 2, via M6) — la colonne « Abrechnung (Lohn-Manager) » vue par le Sakra.
//  Le Sakra GARDE le Vorschlag et les heures (minutes retenues, écart en heures) ; il NE VOIT PLUS le texte libre, la
//  catégorie, le motif 8-h-Minimum, le nom du décompteur, l'heure, la version, le nom du Beleg ni le motif du Nachtrag.
//  Écran seulement. Clé lohn:sakra_abrechnung_knapp_1118 — AUS = toutes les vues comme aujourd'hui. MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { leererZeitbefund } from "../logic.js";
import { zeilenAus, SICHTEN, SAKRA_ABRECHNUNG_KNAPP_SCHALTER, abrechnungDetailsZeigen } from "../zeiterfassung.js";
import { ZeiterfassungZeile } from "../components/Zeiterfassung.jsx";

const TEXT = "früher Schluss wegen Regen (erfunden)", GRUND = "Minijob-Grenze (erfunden)", WER = "Lohn Erfunden", BELEG = "Beleg-Erfunden.pdf", NACHTRAG = "Nachtrag-Grund (erfunden)";
function zeile({ nachtrag = false, blick = false } = {}) {
  const zb = leererZeitbefund({ sid: "S-K", tag: "2026-11-10", person: { name: "Testperson Fiktiv" },
    ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 } });
  zb.plan = { von: "07:00", bis: "15:45", netto: 495, funktion: "100 SI", baustelle: "OT-PRÜFSTAND", kunde: null, status: null };
  zb.korrekturen = [{ id: "a-1", art: "abrechnung", minuten: 420, kategorie: "sonstiges", text: TEXT, mindestGrund: GRUND,
    vorschlagMinuten: 495, ts: "2026-11-10T16:00:00.000Z", akteur: WER, rolle: "lohn", version: 3,
    beleg: { id: "d-1", name: BELEG }, ...(nachtrag ? { nachtrag: { grund: NACHTRAG } } : {}),
    gesehen: null, gesehenVon: null, zurueckgenommen: null }];
  if (blick) zb.korrekturen[0].gesehenVon = { teamleiter: { von: SAH, ts: "2026-11-10T17:00:00.000Z", kommentar: KOMM } };
  return zeilenAus({ zeitbefunde: [zb], klaerungen: [] })[0];
}
const rendu = (sicht, z = zeile()) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
  h("table", null, h("tbody", null, h(ZeiterfassungZeile, { z, darf: false, refus: "", laeuft: false, sicht, zelle: "", setZelle: () => {},
    offen: "", setOffen: () => {}, onPraesenz: () => {}, onIst: () => {}, onDurchfuehrung: () => {}, onKorrektur: () => {},
    onHistorie: () => {}, onKlaerung: null, eigeneRolle: sicht === "lohn" ? "lohn" : "" })))));
const zelle = (html) => { const a = html.indexOf('class="ze-abr"'); return html.slice(a, html.indexOf("</td>", a)); };
const SAH = "Teamleitung Erfunden", KOMM = "passt so (erfunden)";
const DETAILS = [TEXT, GRUND, WER, BELEG, "v3", "Sonstiges", "10.11.2026"];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur({ name: "Sakra (erfunden)", drole: "" }); setSchreibRechteAktuell(null);
});
afterEach(() => { lohnEntscheidSetzen(SAKRA_ABRECHNUNG_KNAPP_SCHALTER, null); setVerlaufAkteur(null); });
const an = () => lohnEntscheidSetzen(SAKRA_ABRECHNUNG_KNAPP_SCHALTER, true);

describe("Sakra · la colonne « Abrechnung (Lohn-Manager) » : les heures, pas le détail", () => {
  it("témoin AUS (défaut) : la vue Sakra montre tout, comme aujourd'hui", () => {
    const c = zelle(rendu("sakra"));
    expect(c).toContain('data-anker="ze-abr-minuten"');
    for (const d of DETAILS) expect(c).toContain(d);
    expect(abrechnungDetailsZeigen("sakra")).toBe(true);
  });
  it("AN : le Sakra garde le Vorschlag, les minutes retenues et l'écart en heures", () => {
    an();
    const c = zelle(rendu("sakra"));
    expect(c).toContain('data-anker="ze-abr-minuten"');
    expect(c).toContain('data-anker="ze-abr-abweichung"');
    expect(c).toMatch(/8 h 15|8:15/);
  });
  it("AN : le Sakra ne voit plus ni texte, ni catégorie, ni motif 8 h, ni nom, ni heure, ni version, ni Beleg, ni Nachtrag", () => {
    an();
    const c = zelle(rendu("sakra", zeile({ nachtrag: true })));
    expect(c).not.toContain('data-anker="ze-abr-grund"');
    for (const d of [...DETAILS, NACHTRAG]) expect(c).not.toContain(d);
  });
  it("AN : les autres vues ne changent pas — durchfuehrung, ln, lohn montrent tout, au caractère près", () => {
    const aus = Object.fromEntries(SICHTEN.filter((s) => s !== "sakra").map((s) => [s, rendu(s)]));
    an();
    for (const s of SICHTEN.filter((x) => x !== "sakra")) {
      expect(rendu(s)).toBe(aus[s]);
      for (const d of DETAILS) expect(zelle(aus[s])).toContain(d);
      expect(abrechnungDetailsZeigen(s)).toBe(true);
    }
  });
  it("pastilles « gesehen » (M6, 18.11) : AN, la vue Sakra garde la pastille avec le seul mot « gesehen », sans nom ni commentaire ; les autres vues identiques", () => {
    const z = zeile({ blick: true });
    const pastille = (html) => { const a = html.indexOf('data-anker="ze-abr-blick-teamleiter"'); return html.slice(html.lastIndexOf("<span", a), html.indexOf("</span>", a)); };
    const ausSakra = pastille(rendu("sakra", z));
    const aus = Object.fromEntries(["durchfuehrung", "ln", "lohn"].map((s) => [s, rendu(s, z)]));
    expect(ausSakra).toContain(SAH);
    expect(ausSakra).toContain(KOMM);
    an();
    const p = pastille(rendu("sakra", z));
    expect(p).toContain('data-anker="ze-abr-blick-teamleiter"');
    expect(p).toContain('title="gesehen"');
    expect(p).not.toContain(SAH);
    expect(p).not.toContain(KOMM);
    for (const s of ["durchfuehrung", "ln", "lohn"]) expect(rendu(s, z)).toBe(aus[s]);
  });
});
