// ============================================================
//  M11 · NACHTRAG-MODELL-1203 — les GESTES des écrans du modèle (D13, D10). On tape sur les éléments rendus
//  (miniHooks : le dépôt n'a ni DOM ni @testing-library). Portes simulées : aucun stockage, aucune base.
//  DONNÉES INVENTÉES (jeu T51 fictif).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const flags = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => flags.an.has(k) }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => flags.an.has(k) }));   // nachtragNaechste (PN-10) lit la carte ici
const daten = vi.hoisted(() => ({ wert: null }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: daten.wert, refetch: () => {} }) }));
const aufrufe = vi.hoisted(() => []);
vi.mock("../repository.js", () => ({ projekteRepository: {
  nachtragStatus: async (...a) => { aufrufe.push(["status", ...a]); return { id: a[0], status: a[1] }; },
  nachtragErfassen: async (a, akteur) => { aufrufe.push(["erfassen", a, akteur]); return { id: "nt_neu", nr: "N-099", status: "erfasst", ...a }; },
  aendern: async (...a) => { aufrufe.push(["aendern", ...a]); },
} }));
const frageAntwort = vi.hoisted(() => ({ ja: true, gefragt: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async (o) => { frageAntwort.gefragt.push(o); return frageAntwort.ja; } }));
vi.mock("../../gemeinsam/JosanWahl.jsx", () => ({ default: (p) => ({ type: "jw-temoin", props: p }) }));
vi.mock("../../../components/DatumFeld.jsx", () => ({ default: (p) => ({ type: "datum-temoin", props: p }) }));

const R = await import("react");
const { default: NachtragModellPanel } = await import("../components/NachtragModellPanel.jsx");
const projekt = () => ({ ...vierLose(), nachtragModell: true });
const meldungen = [];
const schirm = (props = {}) => rendern(R.createElement(NachtragModellPanel, { projekt: projekt(), darf: true, darfNachtrag: true, darfEntscheiden: true, drole: "chefin",
  akteur: "Testperson (erfunden)", toast: (t, art) => meldungen.push([t, art]), ...props }), R);
const geste = (baum, id, nach) => finden(baum, "data-testid", "nm-geste").find((b) => b.props["data-id"] === id && b.props["data-nach"] === nach);

beforeEach(() => { zuruecksetzen(); aufrufe.length = 0; meldungen.length = 0; frageAntwort.ja = true; frageAntwort.gefragt.length = 0; flags.an = new Set(); daten.wert = { reg: [], zuordnung: {}, nachtraege: register() }; });

describe("D13 — les gestes de la vue Nachträge passent par nachtragStatus, pas à pas", () => {
  it("Entwurf (erfasst) → Beantragt : pruefung puis eingereicht, sans question", async () => {
    const baum = await schirm({ ansichtStart: "nachtraege" });
    await geste(baum, "NT-02", "Beantragt").props.onClick();
    expect(aufrufe.map((a) => a.slice(0, 3))).toEqual([["status", "NT-02", "pruefung"], ["status", "NT-02", "eingereicht"]]);
    expect(aufrufe[0][5]).toMatchObject({ istGf: true });
    expect(frageAntwort.gefragt).toHaveLength(0);
  });
  it("Beantragt → Genehmigt : la question, puis « genehmigt » avec la Menge genehmigt (préremplie = demandée)", async () => {
    const baum = await schirm({ ansichtStart: "nachtraege" });
    await geste(baum, "NT-01", "Genehmigt").props.onClick();
    expect(frageAntwort.gefragt).toHaveLength(1);
    expect(frageAntwort.gefragt[0].text).toContain("NT-010-001");
    expect(aufrufe).toHaveLength(1);
    expect(aufrufe[0].slice(0, 3)).toEqual(["status", "NT-01", "genehmigt"]);
    expect(aufrufe[0][5]).toEqual({ istGf: true, mengenGenehmigt: { "01.01.0010": "300" } });
  });
  it("question refusée : rien ne s'écrit", async () => {
    frageAntwort.ja = false;
    const baum = await schirm({ ansichtStart: "nachtraege" });
    await geste(baum, "NT-01", "Genehmigt").props.onClick();
    expect(aufrufe).toHaveLength(0);
  });
  it("Abgelehnt sans motif : refusé à l'écran ; avec motif : « abgelehnt » porte la notiz", async () => {
    let baum = await schirm({ ansichtStart: "nachtraege" });
    await geste(baum, "NT-01", "Abgelehnt").props.onClick();
    expect(aufrufe).toHaveLength(0);
    expect(meldungen.at(-1)[1]).toBe("err");
    const feld = finden(baum, "data-testid", "nm-grund").find(() => true);
    // le motif se tape dans le champ du NT-01 (le premier champ « Grund » de la liste = NT-01, eingereicht)
    feld.props.onChange({ target: { value: "Kunde lehnt ab (erfunden)" } });
    baum = await schirm({ ansichtStart: "nachtraege" });
    await geste(baum, "NT-01", "Abgelehnt").props.onClick();
    expect(aufrufe.map((a) => a.slice(0, 5))).toEqual([["status", "NT-01", "abgelehnt", "Testperson (erfunden)", "Kunde lehnt ab (erfunden)"]]);
  });
  it("Genehmigt → Storniert seulement si nachtragNaechste l'ouvre (projekte:nachtrag_storno)", async () => {
    let baum = await schirm({ ansichtStart: "nachtraege" });
    expect(geste(baum, "NT-03", "Storniert")).toBeUndefined();
    zuruecksetzen(); flags.an = new Set(["projekte:nachtrag_storno"]);
    baum = await schirm({ ansichtStart: "nachtraege" });
    expect(geste(baum, "NT-03", "Storniert")).toBeDefined();
  });
  it("sans darfEntscheiden : aucun geste de décision ; la transmission reste", async () => {
    const baum = await schirm({ ansichtStart: "nachtraege", darfEntscheiden: false, drole: "projektmanager" });
    expect(geste(baum, "NT-01", "Genehmigt")).toBeUndefined();
    expect(geste(baum, "NT-02", "Beantragt")).toBeDefined();
  });
});

describe("D10 — « Ins Register übernehmen » écrit au registre : erfassen, puis Prüfung → eingereicht", () => {
  it("Los 010 : NT-010-003 dans le Betreff, positions au prix du LV, puis pruefung / eingereicht", async () => {
    const baum = await schirm({ ansichtStart: "antrag" });
    const knopf = finden(baum, "data-testid", "nt-antrag-register")[0];
    expect(knopf.props.disabled).toBe(false);
    await knopf.props.onClick();
    expect(aufrufe.map((a) => a[0] === "erfassen" ? "erfassen" : a[2])).toEqual(["erfassen", "pruefung", "eingereicht"]);
    const e = aufrufe[0][1];
    expect(e).toMatchObject({ projektId: "p-t51", ref: "lv:los_010", typ: "budget" });
    expect(e.betreff.startsWith("NT-010-003")).toBe(true);
    expect(e.positionen.length).toBeGreaterThan(0);
    expect(e.positionen[0]).toMatchObject({ nr: "01.01.0010", preis: 50 });
    expect(e).not.toHaveProperty("ntNr");
    expect(aufrufe[1][1]).toBe("nt_neu");
    expect(meldungen.at(-1)[0]).toContain("beantragt");
  });
});

describe("Parameter — la case du modèle : la Leitung seule", () => {
  it("avec darfLeitung : la porte aendern reçoit { nachtragModell: false }", async () => {
    const baum = await schirm({ ansichtStart: "parameter", darfLeitung: true });
    const box = finden(baum, "data-testid", "nm-schalter-box")[0];
    expect(box.props.disabled).toBe(false);
    await box.props.onChange({ target: { checked: false } });
    expect(aufrufe.find((a) => a[0] === "aendern").slice(1, 3)).toEqual(["p-t51", { nachtragModell: false }]);
  });
  it("sans : grisée, aucun appel", async () => {
    const baum = await schirm({ ansichtStart: "parameter" });
    const box = finden(baum, "data-testid", "nm-schalter-box")[0];
    expect(box.props.disabled).toBe(true);
    box.props.onChange({ target: { checked: false } });
    expect(aufrufe).toHaveLength(0);
  });
});

describe("revue M3 (03.12)", () => {
  const lvPreis = (losId, nr) => +vierLose().lose.find((l) => l.id === losId).positionen.find((x) => String(x.nr).replace(/\.+$/, "") === nr).preis;
  it("(4) D11 : « beantragen » fige le prix du LV AU PAS « eingereicht » (preiseFix), pas avant", async () => {
    const baum = await schirm({ ansichtStart: "nachtraege" });
    await geste(baum, "NT-02", "Beantragt").props.onClick();
    expect(aufrufe[0][5]).not.toHaveProperty("preiseFix");
    expect(aufrufe[1][2]).toBe("eingereicht"); expect(aufrufe[1][5].preiseFix).toEqual({ "03.01.0010": lvPreis("los_010", "03.01.0010") });
  });
  it("(4) D10 + D11 : le NT-Antrag fige aussi le prix au pas « eingereicht »", async () => {
    const baum = await schirm({ ansichtStart: "antrag" });
    await finden(baum, "data-testid", "nt-antrag-register")[0].props.onClick();
    const ein = aufrufe.find((a) => a[2] === "eingereicht");
    expect(Object.keys(ein[5].preiseFix).length).toBeGreaterThan(0);
    for (const [nr, pr] of Object.entries(ein[5].preiseFix)) expect(pr).toBe(lvPreis("los_010", nr.replace(/\.+$/, "")));
  });
  it("(M2) onglet Los : la Rechnungs-Nr. d'un LN sans facture s'écrit par la porte aendern (composant de LosBlock)", async () => {
    const baum = await schirm({ ansichtStart: "los:los_010" });
    const feld = finden(baum, "aria-label", "Rechnungs-Nr. 010-4")[0];
    expect(feld).toBeTruthy();
    await feld.props.onBlur({ target: { value: " RE-77 " } });
    const a = aufrufe.find((x) => x[0] === "aendern");
    expect(a[1]).toBe("p-t51");
    const neu = a[2](projekt());
    expect(neu.lose.find((l) => l.id === "los_010").abrufe[3].rechnungNr).toBe("RE-77");
    expect(neu.lose.find((l) => l.id === "los_011").abrufe.every((x, i) => x.rechnungNr === projekt().lose[1].abrufe[i].rechnungNr)).toBe(true);
  });
  it("(M2) sans droit projekte : ni saisie LN, ni Rechnungs-Nr., ni Rechnungsschlüssel", async () => {
    const baum = await schirm({ ansichtStart: "los:los_010", darf: false });
    expect(finden(baum, "data-testid", "nm-ln-erfassung")).toHaveLength(0);
  });
});
