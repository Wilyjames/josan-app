// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 104 (6.T6) : la Baustellen-Checkliste encore ouverte avant la Schicht
//  devient une condition au bureau (panneau « Anforderungen » de Team, Dispo).
//  ① la règle : seulement les destinataires NON erledigt qui ont une Schicht au Plan dans les 14 jours ; rouge si
//     la Frist est passée (statut serveur « ueberfaellig ») ou si la Schicht commence dans moins de 24 h ;
//  ② ni une autre sorte d'Anforderung, ni une Checkliste retirée, ni un Plan pas lu (→ null, on se tait) ;
//  ③ le VRAI panneau, clé zwilling:modul_verhalten_1213 AN : la ligne rouge et la phrase qui nomme qui et quand ;
//  ④ clé AUS : le panneau d'avant.
//  Moteur de hooks du dépôt (miniHooks.js), comme audit-fix-modA-1208. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../modules/anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const R = await import("react");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { checklisteVorSchicht, checklisteVorSchichtText } = await import("../../modules/anforderungen/checklisteVorSchicht.js");
const { default: DispoAnforderungen } = await import("../../modules/anforderungen/components/DispoAnforderungen.jsx");

const p2 = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const JETZT = new Date(); const bisMo = ((8 - JETZT.getDay()) % 7) || 7;
const MO = new Date(JETZT.getFullYear(), JETZT.getMonth(), JETZT.getDate() + bisMo);
const tagN = (n) => new Date(MO.getFullYear(), MO.getMonth(), MO.getDate() + n);
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
function woche(zeilen) {   // [name, jourIndex]
  const b = { addr: "", rechnr: "", titles: Array(7).fill("Nordring"), days: Array(7).fill(null).map(leer), pers: [], mat: [] };
  for (const [name, i] of zeilen) {
    b.days[i] = { ...b.days[i], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
    const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    p.perDay[i] = { funktion: "", gemeldet: name, abgerechnet: "", auto: "" };
    b.pers.push(p);
  }
  const t = (d) => `${p2(d.getDate())}.${p2(d.getMonth() + 1)}`;
  return { tag: `${t(tagN(0))}-${t(tagN(6))}.${String(tagN(6).getFullYear()).slice(2)}`, monday: `${iso(MO)}T00:00:00.000Z`, blocks: [b] };
}
const DATA = { weeks: [woche([["MA-Eins", 0], ["MA-Zwei", 2], ["MA-Drei", 1]])] };
const CL = { id: "anf-cl", typ: "checkliste", gesamt: 4, erledigt: 1, ueberfaellig: 1, meine: true, details: { punkte: ["Absperrung", "Funk"] },
  faelligkeit: { gruppe: "dringend", etikett: "überfällig", ueberfaellig: true },
  empfaenger: [{ profil: "p1", name: "MA-Eins", status: "ueberfaellig" }, { profil: "p2", name: "MA-Zwei", status: "offen" },
    { profil: "p3", name: "MA-Drei", status: "erledigt" }, { profil: "p4", name: "MA-Ohne", status: "offen" }] };
const LN = { ...CL, id: "anf-ln", typ: "ln_anfordern" };

const ruhe = async () => { for (let k = 0; k < 30; k++) await Promise.resolve(); };
beforeEach(() => { zuruecksetzen(); vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("Tableau C l. 104 · la règle", () => {
  it("① les non-erledigt avec une Schicht dans les 14 jours ; rouge = Frist passée ou Schicht dans moins de 24 h", () => {
    const v = checklisteVorSchicht(CL, DATA, JETZT);
    expect(v.map((x) => [x.name, x.rot])).toEqual([["MA-Eins", true], ["MA-Zwei", false]]);
    expect(v[0].tag).toMatch(/^Mo \d\d\.\d\d\.$/);
    expect(v[1].tag).toMatch(/^Mi \d\d\.\d\d\.$/);
    expect(checklisteVorSchichtText(v)).toMatch(/^⚠ Vor der Schicht noch offen: MA-Eins Mo \d\d\.\d\d\..* · MA-Zwei Mi \d\d\.\d\d\./);
    // moins de 24 h avant la Schicht : rouge même si la Frist court encore
    const kurz = new Date(tagN(2).getTime() + 12 * 3600 * 1000);   // mercredi midi, Schicht de MA-Zwei à 22:00
    expect(checklisteVorSchicht(CL, DATA, kurz).find((x) => x.name === "MA-Zwei").rot).toBe(true);
  });
  it("② autre sorte, Checkliste retirée, Plan pas lu → null ; aucune Schicht en jeu → liste vide, pas de phrase", () => {
    expect(checklisteVorSchicht(LN, DATA, JETZT)).toBe(null);
    expect(checklisteVorSchicht({ ...CL, zurueckgezogen_am: "2026-12-01T00:00:00Z" }, DATA, JETZT)).toBe(null);
    expect(checklisteVorSchicht(CL, null, JETZT)).toBe(null);
    expect(checklisteVorSchicht(CL, { weeks: [] }, JETZT)).toEqual([]);
    expect(checklisteVorSchichtText([])).toBe(null);
  });
});

describe("Tableau C l. 104 · le panneau Anforderungen (Dispo)", () => {
  const repo = { lesen: async () => ({ anforderungen: [CL, { ...LN, ueberfaellig: 0, faelligkeit: { gruppe: "spaeter", etikett: "Fr 18.12." } }] }), erinnern: async () => ({}) };
  const zeile = async () => {
    const baum = await rendern(<DispoAnforderungen repo={repo} toast={() => {}} data={DATA} />, R); await ruhe();
    return { baum, satz: finden(baum, "data-anker", "team.anforderung.vor-schicht.anf-cl"), ln: finden(baum, "data-anker", "team.anforderung.vor-schicht.anf-ln") };
  };
  it("③ clé AN : la phrase nomme qui et quand, en rouge ; rien sous l'Anforderung qui n'est pas une Checkliste", async () => {
    _readFromFuerBank({ "zwilling:modul_verhalten_1213": "an" });
    const { baum, satz, ln } = await zeile();
    expect(satz).toHaveLength(1);
    expect(text(satz[0])).toMatch(/^⚠ Vor der Schicht noch offen: MA-Eins Mo /);
    expect(text(satz[0])).not.toMatch(/MA-Drei|MA-Ohne/);
    expect(satz[0].props["data-ton"]).toBe("rot");
    expect(ln).toHaveLength(0);
    expect(finden(baum, "data-anker", "team.anforderung.anf-cl")[0].props.className).toBe("dt-anf u");
  });
  it("④ clé AUS : le panneau d'avant", async () => {
    _readFromFuerBank({});
    const { satz } = await zeile();
    expect(satz).toHaveLength(0);
  });
});
