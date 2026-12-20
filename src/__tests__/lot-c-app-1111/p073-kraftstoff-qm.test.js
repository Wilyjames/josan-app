// Parcours 073 (QM, Kraftstoff) — part App.jsx :
//  F5 : « berechnen » était actif pour un profil en lecture, puis refusé → bouton inerte.
//  F6 : l'adresse d'une Baustelle se saisissait sans le droit, le texte refusé restait → champ verrouillé.
//  F7 : le Monats-Bericht proposait le dernier mois connu (« Januar 2027 » le 11.11.2026) → mois courant.
import { describe, it, expect, vi } from "vitest";
import { APP, jsxElement, jsxAusfuehren, klammerAb, ausfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";
import { monthKey } from "../../lib/dates.js";
import { ft3Monat } from "../../lib/fixTranche3_1208.js";

const knopf = (drole, busyW = "") => jsxAusfuehren(jsxElement("button", 'data-anker="kraftstoff-auswertung-berechnen"', { nurKopf: true }),
  { tt: (x) => x, busyW, r: { tag: "KW46-26" }, drole, sd: { schreibrechte: null }, darfSchreiben, calc: () => {} });

describe("LOT C · P073-F5 — « berechnen » n'est offert qu'à qui écrit le Kraftstoff", () => {
  it("QM (lecture) : bouton inerte", async () => { expect((await knopf("qm")).props.disabled).toBe(true); });
  it("Kraftstoff, Administrator : bouton actif ; occupé : inerte (inchangé)", async () => {
    expect((await knopf("kraftstoff")).props.disabled).toBe(false);
    expect((await knopf("master")).props.disabled).toBe(false);
    expect((await knopf("kraftstoff", "KW46-26")).props.disabled).toBe(true);
  });
});
describe("LOT C · P073-F6 — l'adresse d'une Baustelle est verrouillée sans le droit", () => {
  const feld = (canParam, schalter = "ein") => jsxAusfuehren(jsxElement("input", "defaultValue={(sd.baustellenAdr||{})[b.name]||\"\"}", { nurKopf: true }), { sd: { baustellenAdr: { Teststelle: "Teststr. 1" } }, b: { name: "Teststelle" }, canParam, kastenKarte: () => ({ baustelle_adresse_nur_param: schalter }), darfBaustellenAdresseBearbeiten: () => true, drole: "master", tt: (x) => x });   // u-app1 × hotfix 32k : ce banc juge canParam ; le droit d adresse (hotfix) est posé vrai ici, il a son propre banc
  it("sans kraftstoff.bearbeiten : champ fermé ; avec : ouvert", async () => {
    expect((await feld(false)).props.disabled).toBe(true);
    expect((await feld(true)).props.disabled).toBe(false);
    expect((await feld(true)).props.defaultValue).toBe("Teststr. 1");
  });
  it("u-app1-h : interrupteur baustelle_adresse_nur_param AUS (défaut) — ouvert comme avant", async () => {
    for (const aus of [null, "aus", ""]) expect((await feld(false, aus)).props.disabled).toBeFalsy();
  });
});
describe("LOT C · P073-F7 — le Monats-Bericht s'ouvre sur le mois courant", () => {
  // la ligne de KraftstoffView : la première `selM` après l'en-tête du composant (l'autre est celle de Kosten & Erlöse, déjà juste)
  const ab = APP.findIndex((l) => l.startsWith("function KraftstoffView("));
  const z = APP.slice(ab, ab + 12).find((l) => l.includes("const[selM,setSelM]=useState("));
  // 10.12 — bd391de374 (n°29, app:fix_tranche3_1208) : le mois courant se lit par ft3Monat(ft3()) — AUS = monthKey(new Date())
  // comme hier, AN = le mois de Berlin. Le banc joue les DEUX chemins avec la vraie fonction.
  const start = (months, an = false) => { const arg = klammerAb(z, z.indexOf("useState(") + "useState".length).slice(1, -1); const v = ausfuehren(`return (${arg});`, { months, monthKey, ft3Monat, ft3: () => an }); return typeof v === "function" ? v() : v; };
  for (const an of [false, true]) it(`le 11.11.2026, avec des semaines jusqu'en janvier 2027 : « 2026-11 » (fix_tranche3 ${an ? "AN" : "AUS"})`, () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-11T10:00:00Z"));
    expect(start(["2026-09", "2026-10", "2026-11", "2026-12", "2027-01"], an)).toBe("2026-11");
    expect(start(["2026-08", "2026-09"], an)).toBe("2026-09");   // le mois courant n'a pas de semaine : le dernier connu (inchangé)
    expect(start([], an)).toBe("2026-11");
    vi.useRealTimers();
  });
});
