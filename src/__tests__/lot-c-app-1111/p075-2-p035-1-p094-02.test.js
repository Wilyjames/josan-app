// 075-2 — une Krankmeldung masquée par le serveur en `typ:"abwesend"` s'affichait « 🏖 Urlaub / Abwesenheit »
//   et « ⏳ Entscheidung: » vide. Attendu : « Abwesenheit » neutre, et « Entscheidung offen » sans nom de décideur.
// P035-1 — « → offen » défaisait d'un tap une décision tranchée (jours recrédités) sans question ni motif.
//   Attendu : question + motif obligatoire, comme « → stornieren ».
// P094-02 — Gesamtbestand « 5,5 » devenait 55 (<input type=number step=1> en de-DE). Attendu : ZahlFeld.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren, klammerAb, jsxElement, jsxAusfuehren } from "./_app.js";
import { antragZiel } from "../../modules/antraege/logic.js";

describe("LOT C · 075-2 — « abwesend » n'est pas un congé", () => {
  it("ANTRAG_META porte « abwesend » : Abwesenheit", () => {
    const z = zeile("const ANTRAG_META={");
    const kopf = z.slice(z.indexOf("{"));
    const eintrag = /abwesend:(\{[^}]*\})/.exec(kopf);
    expect(eintrag).not.toBe(null);
    const m = ausfuehren(`return (${eintrag[1]});`, { C: { slate: "#slate", blue: "#blue" } });
    expect(m.label).toBe("Abwesenheit");
    expect(m.label).not.toMatch(/Urlaub/);
    expect(m.c).toBe("#slate");
  });
  it("« Entscheidung » : jamais vide ; type masqué → « Entscheidung offen », sans décideur nommé", () => {
    const z = zeile('data-anker="einsatzleiter-antr-urlaub-voir"');
    const a = z.indexOf("⏳ {") + 2;
    const ausdruck = klammerAb(z, a).slice(1, -1).replace(/\/\*[^]*?\*\/\s*$/, "");
    const text = (typ) => ausfuehren(`return (${ausdruck});`, { antragZiel, tt: (x) => x, DROLE_LABEL: { gf: "Geschäftsführung" }, a: { typ } });
    expect(antragZiel("abwesend").entscheiden).toEqual([]);
    expect(text("abwesend")).toBe("Entscheidung offen");
    expect(text("urlaub")).toMatch(/^Entscheidung: \S/);
  });
});

describe("LOT C · P035-1 — « → offen » demande la question et le motif", () => {
  const el = jsxElement("button", 'setStatus(a.id,"eingereicht"', { nurKopf: true });
  async function tippen(antwort, st = "genehmigt") {
    const fragen = [], gesetzt = [];
    const r = await jsxAusfuehren(el, { frage: async (o) => { fragen.push(o); return antwort; }, setStatus: (...x) => gesetzt.push(x), tt: (x) => x, a: { id: "a1", name: "N" }, label: "Urlaub", st, stornoDetails: () => "Tage zurück" });
    await r.props.onClick();
    return { fragen, gesetzt };
  }
  it("la question est posée, motif obligatoire ; « non » ne change rien", async () => {
    const { fragen, gesetzt } = await tippen(null);
    expect(fragen.length).toBe(1);
    expect(fragen[0].eingabe.pflicht).toBe(true);
    expect(fragen[0].details).toBe("Tage zurück");
    expect(gesetzt).toEqual([]);
    expect((await tippen({ ok: false })).gesetzt).toEqual([]);
  });
  it("« oui » avec motif : le statut repasse eingereicht AVEC le motif", async () => {
    expect((await tippen({ ok: true, text: " falsch geklickt " })).gesetzt).toEqual([["a1", "eingereicht", "falsch geklickt"]]);
  });
  it("un Antrag abgelehnt : pas de phrase de jours recrédités", async () => {
    expect((await tippen(null, "abgelehnt")).fragen[0].details).toBe(undefined);
  });
});

describe("LOT C · P094-02 — Bestand, Mindestbestand, Anzahl Einzel-QR lisent la virgule", () => {
  for (const [feld, nachkomma] of [["bestand", undefined], ["mindest", undefined], ["qrAnzahl", 0]]) {
    it(feld, async () => {
      const z = zeile(`onChange={e=>setInvForm({...invForm,${feld}:e.target.value})}`);
      expect(z).not.toMatch(/type="number"/);
      const s = z.indexOf("<ZahlFeld");
      expect(s).toBeGreaterThanOrEqual(0);
      const r = await jsxAusfuehren(z.slice(s, z.indexOf("/>", s) + 2), { ZahlFeld: "ZahlFeld", invForm: { [feld]: "5.5" }, setInvForm: () => {}, tt: (x) => x });
      expect(r.typ).toBe("ZahlFeld");
      expect(r.props.min).toBe("0");
      expect(r.props.nachkomma).toBe(nachkomma);
      expect(r.props.step).toBe(undefined);
    });
  }
});
