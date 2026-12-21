// ============================================================
//  17.11.2026 · HF18 — LA COMMANDE AU KASTEN FAIT NAÎTRE LE LN.
//  Constat (code + prod, lecture seule) : en prod ln:auf_kommando ET ln:vorbereitet_nur_auf_wunsch sont allumées.
//  Cocher « LN vorbereitet (App) » au Kasten (la commande voulue par le propriétaire, 12.11 : « le LN vorbereitet
//  se commande ici, dès le départ ») laisse passer l'ordre du suiveur du plan, mais ln:auf_kommando lui interdit
//  toute naissance : rien ne naît, il faut en plus « Vorbereitung anlegen » au LN-Management. La commande reste
//  sans effet (0 Kasten commandé en prod au 17.11).
//  Sous la clé NEUVE ln:bestellung_gebiert = "an" (AUS par défaut) : un ordre LNW d'une grappe COMMANDÉE peut
//  naître ; tout le reste (Checklisten, LN non commandés) reste sans naissance. Monde démo, aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { demoData } = await import("../../lib/demoData.js");
const { checklisteGrappen, gruppenKaesten } = await import("../../lib/checkliste.js");
const PF = await import("../../lib/dokument/planFolger.js");
const LP = await import("../../lib/lnPapier.js");

const data = demoData();
const istLnw = (v) => /^LNW/i.test(String(v || ""));
/** Une porte espionne, vide : elle note chaque ordre tel qu'il arrive et se conduit comme l'Ablage devant `keineGeburt`. */
const spion = () => { const rufe = []; return { rufe, nachfuehren: async (a) => { rufe.push(a);
  return a.keineGeburt ? { art: "unveraendert", gehalten: true, keineGeburt: true, dokument: null } : { art: "angelegt", dokument: { id: "dok-test-" + rufe.length, version: 1, vorlage: a.vorlage } }; } }; };
function mitBestellung() {
  const weeks = JSON.parse(JSON.stringify(data.weeks));
  const gr = checklisteGrappen({ weeks }).find((g) => PF.planAbleiten({ ...data, weeks }, g).uebersprungen.includes("ln_papier"));
  const { kasten, week } = gruppenKaesten(weeks, gr)[0];
  const b = week.blocks[Number(kasten.bi)];
  b.nachweis = { ...(b.nachweis || {}), vorbereitet: true };
  return { welt: { ...data, weeks }, schluessel: new Set(gruppenKaesten(weeks, gr).map((x) => x.kasten.key)) };
}
afterEach(() => { LP.lnVorbereitetNurAufWunschSetzen(null); LP.lnBestellungGebiertSetzen && LP.lnBestellungGebiertSetzen(null); });

describe("HF18 · la commande au Kasten fait naître le LN (clé ln:bestellung_gebiert)", () => {
  it("clé éteinte (défaut) : comme aujourd'hui — l'ordre commandé arrive avec keineGeburt, rien ne naît", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true); LP.lnBestellungGebiertSetzen(false);
    const { welt } = mitBestellung(); const a = spion();
    const bilanz = await PF.planFolgen(welt, { ablage: a, aufKommando: true });
    const lnw = a.rufe.filter((x) => istLnw(x.vorlage));
    expect(lnw.length).toBeGreaterThan(0);
    expect(lnw.every((x) => x.keineGeburt === true)).toBe(true);
    expect(bilanz.ln.angelegt).toEqual([]);
  });
  it("clé allumée : l'ordre LNW de la grappe commandée naît ; aucune Checkliste, aucun autre LN ne naît", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true); LP.lnBestellungGebiertSetzen(true);
    const { welt, schluessel } = mitBestellung(); const a = spion();
    const bilanz = await PF.planFolgen(welt, { ablage: a, aufKommando: true });
    const lnw = a.rufe.filter((x) => istLnw(x.vorlage));
    expect(lnw.length).toBeGreaterThan(0);
    for (const x of lnw) { expect(x.keineGeburt).not.toBe(true); expect([x.baustelle, ...(x.baustellen || [])].some((k) => schluessel.has(k))).toBe(true); }
    expect(bilanz.ln.angelegt.length).toBe(lnw.length);
    const andere = a.rufe.filter((x) => !istLnw(x.vorlage));
    expect(andere.length).toBeGreaterThan(0);
    expect(andere.every((x) => x.keineGeburt === true)).toBe(true);   // les Checklisten restent sur commande
    expect(bilanz.checkliste.angelegt).toEqual([]);
  });
  it("clé allumée, AUCUNE commande : zéro ordre LNW, comme avant", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true); LP.lnBestellungGebiertSetzen(true);
    const a = spion();
    await PF.planFolgen(data, { ablage: a, aufKommando: true });
    expect(a.rufe.filter((x) => istLnw(x.vorlage))).toEqual([]);
  });
  it("clé allumée mais ln:vorbereitet_nur_auf_wunsch éteinte : aucune naissance (sans cette clé, « commandé » ne veut rien dire)", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false); LP.lnBestellungGebiertSetzen(true);
    const a = spion();
    await PF.planFolgen(data, { ablage: a, aufKommando: true });
    expect(a.rufe.length).toBeGreaterThan(0);
    expect(a.rufe.every((x) => x.keineGeburt === true)).toBe(true);
  });
  it("la clé, sa fiche, et le fichier du suiveur qui garde ses lignes", () => {
    expect(LP.LN_BESTELLUNG_GEBIERT_SCHALTER).toBe("ln:bestellung_gebiert");
    expect(readFileSync(new URL("../../../docs/schalter/ln-bestellung-gebiert.md", import.meta.url), "utf8")).toContain("ln:bestellung_gebiert");
    expect(readFileSync(new URL("../../lib/dokument/planFolger.js", import.meta.url), "utf8").split("\n").length - 1).toBe(581);
  });
});
