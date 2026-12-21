// ============================================================
//  17.11.2026 · HF17 — ordre du propriétaire : « les LN vorbereitet doivent être désormais sur commande,
//  l'app ne doit pas le faire automatiquement ».
//  En prod les deux clés sont allumées : ln:auf_kommando et ln:vorbereitet_nur_auf_wunsch. Ce banc épingle,
//  au niveau du PASSAGE ENTIER du suiveur du plan (planFolgen, le seul écrivain automatique de LNW), que sous
//  ces deux clés et sans commande AUCUN ordre LNW n'atteint la porte de l'Ablage — ni naissance ni version —
//  et qu'une commande au Kasten en fait passer. Monde démo, aucun nom réel.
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
/** Une porte espionne : elle note chaque ordre et ne range rien. */
const spion = () => { const rufe = []; return { rufe, nachfuehren: async (a) => { rufe.push(a); return { art: "unveraendert", gehalten: true, dokument: null }; } }; };
afterEach(() => { LP.lnVorbereitetNurAufWunschSetzen(null); });

describe("HF17 · aucun LN préparé sans commande", () => {
  it("le monde du banc prépare des LN quand les clés sont éteintes (sinon le banc ne prouve rien)", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    const a = spion();
    await PF.planFolgen(data, { ablage: a, aufKommando: false });
    expect(a.rufe.filter((x) => istLnw(x.vorlage)).length).toBeGreaterThan(0);
  });
  it("les deux clés allumées, aucune commande : zéro ordre LNW à la porte, sur tout le plan", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const a = spion();
    const bilanz = await PF.planFolgen(data, { ablage: a, aufKommando: true });
    expect(a.rufe.filter((x) => istLnw(x.vorlage))).toEqual([]);
    expect(bilanz.ln.angelegt).toEqual([]); expect(bilanz.ln.neue_version).toEqual([]);
  });
  it("ln:vorbereitet_nur_auf_wunsch seule : zéro ordre LNW aussi (la clé suffit pour les LN)", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const a = spion();
    await PF.planFolgen(data, { ablage: a, aufKommando: false });
    expect(a.rufe.filter((x) => istLnw(x.vorlage))).toEqual([]);
  });
  it("une commande au Kasten : les ordres LNW de cette grappe passent, et seulement eux ; jamais une naissance sans geste sous ln:auf_kommando", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const weeks = JSON.parse(JSON.stringify(data.weeks));
    const gr = checklisteGrappen({ weeks }).find((g) => PF.planAbleiten({ ...data, weeks }, g).uebersprungen.includes("ln_papier"));
    const { kasten, week } = gruppenKaesten(weeks, gr)[0];
    const b = week.blocks[Number(kasten.bi)];
    b.nachweis = { ...(b.nachweis || {}), vorbereitet: true };
    const a = spion();
    await PF.planFolgen({ ...data, weeks }, { ablage: a, aufKommando: true });
    const lnw = a.rufe.filter((x) => istLnw(x.vorlage));
    expect(lnw.length).toBeGreaterThan(0);
    const schluessel = new Set(gruppenKaesten(weeks, gr).map((x) => x.kasten.key));
    for (const x of lnw) { expect([x.baustelle, ...(x.baustellen || [])].some((k) => schluessel.has(k))).toBe(true); expect(x.keineGeburt).toBe(true); }
  });
  it("les autres écrivains de LNW sont des gestes : aucun autre appel de la porte hors planFolger, LnwTab, ketten et la démo", () => {
    const S2 = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
    // abschluss, lnPapier, lnPapierMehrfach, KastenAuftrag, echtzeitKarte, fassungStand : aucun n'appelle la naissance ni le suivi d'un document.
    for (const f of ["modules/abschluss/logic.js", "lib/lnPapierMehrfach.js", "modules/einsatzsteuerung/components/KastenAuftrag.jsx", "lib/echtzeitKarte.js", "lib/dokument/fassungStand.js"])
      expect(S2(f), f).not.toMatch(/\.nachfuehren\(|entwurfAnlegen\(/);
    expect(S2("lib/lnPapier.js")).not.toMatch(/\.nachfuehren\(|entwurfAnlegen\(/);   // le papier passe par papierLnAnlegen, pas par un LNW
  });
});
