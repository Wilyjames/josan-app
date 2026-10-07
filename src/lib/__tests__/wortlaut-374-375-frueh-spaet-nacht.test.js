// ============================================================
//  07.10.2026 · Wortlaut 374 et 375 — Früh, Spät, Nacht et « rund um die
//  Uhr » sur la même ligne d'une Baustelle (lib/schichtSpuren.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, packWeek, unpackWeek } from "../woche.js";
import { markeSetzen, tagGeplant } from "../tagMarken.js";
import { zeilenBilden, spurenAnlegen, tagesDeckung, ausDerZeile, spurVon, SPUR_CODES } from "../schichtSpuren.js";

const TAG = "05.10-11.10.26";
const MONTAG = new Date(2026, 9, 5).toISOString();

function woche() {
  const a = emptyBlock();
  a.titles[0] = a.titles[1] = "Siegburg";
  for (const d of [0, 1]) Object.assign(a.days[d], { uhrzeit: "06:00-14:00", kunde: "DB", anr: "A-1", ap: "Kern", tp: "Bf" });
  a.pers.push({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  a.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
  const b = emptyBlock();
  b.titles[2] = "Bonn";
  markeSetzen(b.days[2], "geplant", true);
  return { tag: TAG, monday: MONTAG, blocks: [a, b] };
}

describe("rund um die Uhr : les Spuren naissent sur la ligne, sans heure ni personne", () => {
  it("trois Schichten : le Kasten de départ devient Früh, Spät et Nacht s'ajoutent en fin de semaine", () => {
    const w0 = woche();
    const r = spurenAnlegen(w0, 0, ["F", "S", "N"]);
    expect(r.refus).toBeUndefined();
    expect(r.neu).toEqual([2, 3]);
    const w = r.woche;
    expect(w.blocks[0].spur).toBe("F");
    expect([w.blocks[2].spur, w.blocks[3].spur]).toEqual(["S", "N"]);
    expect(w.blocks.filter((b) => b.zeile === r.zeile).length, "trois Kästen sur la même ligne").toBe(3);
    expect(w.blocks[1].zeile, "le voisin n'a pas bougé").toBeUndefined();
    // l'heure naît vide (375, réponse 2) ; les infos de la Baustelle suivent
    for (const bi of [2, 3]) for (const d of [0, 1]) {
      const D = w.blocks[bi].days[d];
      expect(D.uhrzeit).toBe("");
      expect([D.kunde, D.anr, D.ap, D.tp]).toEqual(["DB", "A-1", "Kern", "Bf"]);
      expect(tagGeplant(D)).toBe(true);
      expect(w.blocks[bi].titles[d]).toBe("Siegburg");
    }
    expect(w.blocks[2].pers).toEqual([]);
    expect(tagGeplant(w.blocks[2].days[3]), "seulement les jours actifs").toBe(false);
    expect(w0.blocks.length, "la semaine d'origine n'est pas mutée").toBe(2);
  });

  it("deux Schichten au choix, Tag et Nacht ; une Spur déjà là ne se double pas", () => {
    const r1 = spurenAnlegen(woche(), 0, ["T", "N"]);
    expect(r1.woche.blocks.map((b) => b.spur || "")).toEqual(["T", "", "N"]);
    const r2 = spurenAnlegen(r1.woche, 0, ["N"]);
    expect(r2.neu).toEqual([]);
    expect(spurenAnlegen(woche(), 0, ["X"]).refus.code).toBe("keine_spur");
  });

  it("la ligne se lit groupée, dans l'ordre de la journée, et l'ordre des lignes est celui des Kästen", () => {
    const w = spurenAnlegen(woche(), 0, ["N", "F", "S"]).woche;
    const z = zeilenBilden(w);
    expect(z.length).toBe(2);
    expect(z[0].kaesten.map((k) => k.spur)).toEqual(["F", "S", "N"]);
    expect(z[1].kaesten).toEqual([{ bi: 1, spur: "" }]);
  });

  it("la ligne et la Spur survivent au stockage, et une semaine ancienne n'en gagne pas", () => {
    const w = spurenAnlegen(woche(), 0, ["F", "S"]).woche;
    const relu = unpackWeek(packWeek(w));
    expect(relu.blocks.map((b) => b.spur || "")).toEqual(["F", "", "S"]);
    expect(relu.blocks[2].zeile).toBe(w.blocks[0].zeile);
    const alt = unpackWeek(packWeek(woche()));
    expect("zeile" in alt.blocks[0] || "spur" in alt.blocks[0]).toBe(false);
  });

  it("dupliquer un Kasten entier fait une nouvelle Baustelle : il quitte la ligne", () => {
    const w = spurenAnlegen(woche(), 0, ["F", "N"]).woche;
    const c = ausDerZeile(w.blocks[2]);
    expect("zeile" in c || "spur" in c).toBe(false);
  });
});

describe("la couverture des 24 heures (avertissement, jamais refus)", () => {
  const mit = (stunden) => {
    const w = spurenAnlegen(woche(), 0, ["F", "S", "N"]).woche;
    [0, 2, 3].forEach((bi, i) => { w.blocks[bi].days[0].uhrzeit = stunden[i]; });
    return { w, k: zeilenBilden(w)[0].kaesten };
  };
  it("06-14, 14-22, 22-06 : la journée est couverte", () => {
    const { w, k } = mit(["06:00-14:00", "14:00-22:00", "22:00-06:00"]);
    expect(tagesDeckung(w, k, 0)).toEqual([]);
  });
  it("un trou d'une demi-heure et un chevauchement se nomment avec leurs heures", () => {
    const { w, k } = mit(["06:00-14:00", "14:30-22:00", "21:30-06:00"]);
    expect(tagesDeckung(w, k, 0)).toEqual([
      { art: "luecke", von: "14:00", bis: "14:30", minuten: 30 },
      { art: "ueberlappung", von: "21:30", bis: "22:00", minuten: 30 },
    ]);
  });
  it("une ligne sans Nacht ne juge pas la nuit ; une seule heure connue ne juge rien", () => {
    const w = spurenAnlegen(woche(), 0, ["F", "S"]).woche;
    w.blocks[2].days[0].uhrzeit = "14:00-22:00";
    expect(tagesDeckung(w, zeilenBilden(w)[0].kaesten, 0)).toEqual([]);
    const { w: w2, k } = mit(["06:00-14:00", "", ""]);
    expect(tagesDeckung(w2, k, 0)).toEqual([]);
  });
  it("les codes de Spur sont quatre, et un code inconnu n'en est pas un", () => {
    expect(SPUR_CODES).toEqual(["F", "T", "S", "N"]);
    expect([spurVon("n"), spurVon("x"), spurVon("")]).toEqual(["N", "", ""]);
  });
});
