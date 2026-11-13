// AUDIT A2-plan (13.11) — mineures 10 à 13, rouges sur ee18deeb2c, vertes après correction.
//  10 : « écraser » avec la part Material ne retire plus le matériel déjà sorti/scanné (vécu).
//  11 : « wie sonst » / « Stammteam übernehmen » ne proposent plus quelqu'un déjà planifié
//       ce jour sur un autre Kasten.
//  12 : un jour « storniert » ne compte plus dans l'habitude (planungsstil).
//  13 : l'échec d'une ligne nomme les lignes déjà écrites (e.dejaGeschrieben).
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { tagDuplizieren, DUP_MODUS } from "../../lib/tagDuplizieren.js";
import { planungsstil, stilFuer } from "../../lib/planungsstil.js";
import { vorschlaege } from "../../lib/planungsVorschlaege.js";
import { planungsKontext } from "../../modules/einsatzsteuerung/logic.js";
import { zeilenZuerstSchreiben } from "../../lib/stammdatenZeilen.js";

describe("FAUTE-A2-plan-10 — écraser garde le matériel vécu", () => {
  it("la ligne sortie reste, la ligne prévue part, la source n'est pas doublée", () => {
    const b = emptyBlock();
    b.titles[0] = "X"; b.days[0].uhrzeit = "06:00-14:00";
    b.titles[1] = "X"; b.days[1].uhrzeit = "06:00-14:00";
    b.mat = [
      { tag: 0, name: "Helm", menge: "2", einheit: "St", status: "" },
      { tag: 0, name: "Warnweste", menge: "4", einheit: "St", status: "" },
      { tag: 1, name: "Warnweste", menge: "3", einheit: "St", status: "ausgegeben" },
      { tag: 1, name: "Kegel", menge: "9", einheit: "St", status: "" },
    ];
    const r = tagDuplizieren(b, 0, 1, { modus: DUP_MODUS.UEBERSCHREIBEN });
    const tag1 = r.block.mat.filter((m) => Number(m.tag) === 1).map((m) => [m.name, m.menge, m.status]);
    expect(tag1).toContainEqual(["Warnweste", "3", "ausgegeben"]);
    expect(tag1.filter(([n]) => n === "Warnweste")).toHaveLength(1);
    expect(tag1).toContainEqual(["Helm", "2", ""]);
    expect(tag1.some(([n]) => n === "Kegel"), "le matériel seulement prévu est bien écrasé").toBe(false);
  });
});

const MA = [{ id: "ma-anna", name: "P-Anna Weber" }, { id: "ma-bernd", name: "P-Bernd Klein" }, { id: "ma-dora", name: "P-Dora Lang" }];
const SD = { mitarbeiter: MA };
const MONTAGE = ["2026-07-06", "2026-07-13", "2026-07-20", "2026-07-27", "2026-08-03", "2026-08-10", "2026-08-17", "2026-08-24", "2026-08-31"];
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zelle = (funktion, gemeldet) => ({ funktion, gemeldet, abgerechnet: "", auto: "" });
function kasten(titel, tag, lignes, status = "") {
  const days = Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" }));
  days[tag] = { uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "", status };
  const titles = Array(7).fill(""); titles[tag] = titel;
  const pers = lignes.map((l) => { const perDay = Array(7).fill(null).map(() => leer()); perDay[tag] = l; return { perDay }; });
  return { addr: "", rechnr: "", titles, days, pers, mat: [] };
}
const woche = (monday, bloecke) => ({ tag: `KW-${monday}`, monday, blocks: bloecke });
const CTX = { sd: SD, stammdaten: SD, tuerKontext: planungsKontext({ stammdaten: SD }) };

describe("FAUTE-A2-plan-11 — personne déjà planifiée ailleurs ce jour", () => {
  const stil = planungsstil(MONTAGE.map((m) => woche(m, [kasten("P-NORD", 1, [
    zelle("100 SI", "P-Bernd Klein"), zelle("200 ARB", "P-Dora Lang"), zelle("200 ARB", "P-Anna Weber")])])), { bis: "2026-09-07" });
  it("ni carte individuelle ni geste groupé ne la proposent sur P-NORD", () => {
    const w = woche("2026-09-07", [
      kasten("P-SUED", 1, [zelle("200 ARB", "P-Dora Lang")]),
      kasten("P-NORD", 1, [leer(), leer(), leer()]),
    ]);
    const v = vorschlaege(w, 1, stil, { ...CTX, nurBlock: 1 });
    const namen = v.flatMap((x) => (x.daten && x.daten.namen) || []);
    expect(namen.length, "il reste des propositions (le banc mesure quelque chose)").toBeGreaterThan(0);
    expect(namen).not.toContain("P-Dora Lang");
  });
  it("un Kasten annulé ce jour n'occupe personne", () => {
    const w = woche("2026-09-07", [
      kasten("P-SUED", 1, [zelle("200 ARB", "P-Dora Lang")], "storniert"),
      kasten("P-NORD", 1, [leer(), leer(), leer()]),
    ]);
    const namen = vorschlaege(w, 1, stil, { ...CTX, nurBlock: 1 }).flatMap((x) => (x.daten && x.daten.namen) || []);
    expect(namen).toContain("P-Dora Lang");
  });
});

describe("FAUTE-A2-plan-12 — un jour annulé n'est pas une habitude", () => {
  it("les semaines storniert ne comptent pas", () => {
    const wochen = MONTAGE.map((m, i) => woche(m, [kasten("P-WEST", 1, [zelle("200 ARB", "P-Anna Weber")], i < 5 ? "storniert" : "")]));
    const s = stilFuer(planungsstil(wochen, { bis: "2026-09-07" }), "P-WEST");
    expect(s && s.wochen, "4 semaines vécues, pas 9").toBe(4);
  });
});

describe("FAUTE-A2-plan-13 — l'échec nomme ce qui est déjà écrit", () => {
  it("e.dejaGeschrieben porte la première fiche écrite", async () => {
    const alt = { mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bogdan" }] };
    const neu = { mitarbeiter: [{ id: "m1", name: "Anna B" }, { id: "m2", name: "Bogdan K" }] };
    let n = 0;
    const schreiber = { mitarbeiter: async () => { n++; if (n === 2) throw new Error("refus"); },
      austritt: async () => {}, satz: async () => {}, zusatz: async () => {} };
    const e = await zeilenZuerstSchreiben({ altSd: alt, neuSd: neu, schreiber }).then(() => null, (x) => x);
    expect(e && e.zeilenSchreibfehler).toBe(true);
    expect(e.dejaGeschrieben.mitarbeiter).toHaveLength(1);
    expect(e.dejaGeschrieben).toMatchObject({ ausgetreten: [], loehne: [], zusaetze: [] });
  });
});
