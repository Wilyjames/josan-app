// ============================================================
//  M9 L5 (30.11.2026) — reste du lot P2 : LE JOUR DE BERLIN dans `antraege/logic.js`.
//  · l.152 `berlinTag` (local au module) : un instant SANS fuseau se lisait à l'heure du NAVIGATEUR. Il sert à
//    `abzugFaelligkeit` (« le 15 qui coupe »), à `offenerVorschussAmTag` (« un Vorschuss par jour », timeline.js:377/388)
//    et à `vorschussTag.js` (abwesenheit).
//  · l.223 `abzugStand` : « heute » se lisait au jour du NAVIGATEUR (Date) ou aux 10 premiers caractères (le jour UTC)
//    d'un instant : la veille entre 00:00 et 01:00 (hiver) / 02:00 (été) à Berlin, donc un Vorschuss dû le 15 restait
//    « offen » le 16 à 00:30 au lieu de « ueberfaellig ».
//  · l.172 `berlinUhr` : la même lecture que `berlinTag` (l'heure du refus « un par jour » doit dire le même jour).
//  ROUGE sur eab71a3d38, VERT sur la pointe, sous TZ=UTC et sous TZ=Europe/Berlin (les cas rouges ne sont pas les mêmes
//  selon le fuseau du banc : c'est exactement le défaut). Aucune règle du Vorschuss ne bouge : ni seuil, ni montant, ni
//  échéance ; seul le jour du calendrier change. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { berlinTag, berlinUhr, abzugFaelligkeit, abzugStand } from "../../modules/antraege/logic.js";
import { offenerVorschussAmTag } from "../../modules/antraege/timeline.js";

const G = (extra = {}) => ({ id: "v-l5", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "ma-l5", betrag: 200,
  abzugFaellig: "2026-11-15", entschiedenAm: "2026-11-10T09:00:00Z", ...extra });
const stufe = (a, heute) => (abzugStand(a, heute) || {}).stufe;

afterEach(() => { vi.useRealTimers(); });

describe("berlinTag (logic.js:152) — le jour de Berlin, un instant qui nomme son fuseau (relecture M3 : sans fuseau = heure locale, comme la base)", () => {
  it("hiver, 00:30 à Berlin = 23:30Z la veille", () => {
    expect(berlinTag("2026-11-15T23:30:00Z")).toBe("2026-11-16");
    expect(berlinTag("2026-11-15T23:30:00Z")).toBe("2026-11-16");        // sans fuseau = UTC
    expect(berlinTag("2026-11-15 23:30:00Z")).toBe("2026-11-16");        // l'écriture du serveur, sans fuseau
  });
  it("été, 01:30 à Berlin = 23:30Z la veille", () => {
    expect(berlinTag("2026-07-15T23:30:00Z")).toBe("2026-07-16");
    expect(berlinTag("2026-07-15T23:30:00Z")).toBe("2026-07-16");
    expect(berlinTag("2026-07-15T21:59:00Z")).toBe("2026-07-15");        // 23:59 à Berlin : encore le 15
  });
  it("la bascule du 25.10.2026 (03:00 CEST → 02:00 CET)", () => {
    expect(berlinTag("2026-10-24T22:30:00Z")).toBe("2026-10-25");        // 00:30 CEST
    expect(berlinTag("2026-10-25T00:30:00Z")).toBe("2026-10-25");        // 02:30 CEST
    expect(berlinTag("2026-10-25T01:30:00Z")).toBe("2026-10-25");        // 02:30 CET (la deuxième)
    expect(berlinTag("2026-10-25T22:59:00Z")).toBe("2026-10-25");        // 23:59 CET
    expect(berlinTag("2026-10-25T23:30:00Z")).toBe("2026-10-26");        // 00:30 CET
  });
  it("un instant qui nomme son fuseau reste lu comme tel", () => {
    expect(berlinTag("2026-11-16T00:30:00+01:00")).toBe("2026-11-16");
    expect(berlinTag("2026-11-15 23:30:00+00")).toBe("2026-11-16");
    expect(berlinTag(new Date("2026-11-15T23:30:00Z"))).toBe("2026-11-16");
  });
  it("un jour seul reste inchangé ; un illisible rend null", () => {
    expect(berlinTag("2026-11-20")).toBe("2026-11-20");
    expect(berlinTag("2026-01-01")).toBe("2026-01-01");
    expect(berlinTag("kaputt")).toBe(null);
    expect(berlinTag("2026-11")).toBe(null);
    expect(berlinTag("")).toBe(null);
    expect(berlinTag(null)).toBe(null);
  });
  it("berlinUhr dit l'heure du même jour que berlinTag", () => {
    expect(berlinUhr("2026-11-30T23:10:00Z")).toBe("00:10");
    expect(berlinUhr("2026-11-30T23:10:00Z")).toBe("00:10");
    expect(berlinUhr("kaputt")).toBe("");
  });
});

describe("abzugFaelligkeit — « le 15 qui coupe », au jour de Berlin", () => {
  it("le 15 à 00:30 à Berlin : encore ce mois-ci", () => {
    expect(abzugFaelligkeit("2026-11-14T23:30:00Z")).toBe("2026-11-15");
    expect(abzugFaelligkeit("2026-11-14T23:30:00Z")).toBe("2026-11-15");
  });
  it("le 16 à 00:30 à Berlin : le 15 du mois suivant (sans fuseau aussi)", () => {
    expect(abzugFaelligkeit("2026-11-15T23:30:00Z")).toBe("2026-12-15");
    expect(abzugFaelligkeit("2026-11-15T23:30:00Z")).toBe("2026-12-15");
    expect(abzugFaelligkeit("2026-11-15 23:30:00Z")).toBe("2026-12-15");
    expect(abzugFaelligkeit("2026-07-15T23:30:00Z")).toBe("2026-08-15");   // été, 01:30
  });
  it("un jour seul inchangé, un illisible : null", () => {
    expect(abzugFaelligkeit("2026-11-15")).toBe("2026-11-15");
    expect(abzugFaelligkeit("2026-11-16")).toBe("2026-12-15");
    expect(abzugFaelligkeit("kaputt")).toBe(null);
  });
});

describe("abzugStand (logic.js:223) — « ueberfaellig » dès que le 15 dû est passé À BERLIN", () => {
  it("hiver : le 16 à 00:30 à Berlin, un Vorschuss dû le 15 est en retard (Date, instant, sans fuseau)", () => {
    expect(stufe(G(), new Date("2026-11-15T23:30:00Z"))).toBe("ueberfaellig");
    expect(stufe(G(), "2026-11-15T23:30:00Z")).toBe("ueberfaellig");
    expect(stufe(G(), "2026-11-15T23:30:00Z")).toBe("ueberfaellig");
    expect(stufe(G(), "2026-11-15T22:30:00Z")).toBe("offen");          // 23:30 à Berlin : encore le 15
  });
  it("été : le 16 à 01:30 à Berlin", () => {
    const a = G({ abzugFaellig: "2026-07-15" });
    expect(stufe(a, new Date("2026-07-15T23:30:00Z"))).toBe("ueberfaellig");
    expect(stufe(a, "2026-07-15T23:30:00Z")).toBe("ueberfaellig");
    expect(stufe(a, "2026-07-15T21:30:00Z")).toBe("offen");
  });
  it("la bascule du 25.10 : 00:30 CET le 26 est le 26", () => {
    const a = G({ abzugFaellig: "2026-10-25" });
    expect(stufe(a, "2026-10-25T23:30:00Z")).toBe("ueberfaellig");
    expect(stufe(a, "2026-10-25T22:30:00Z")).toBe("offen");
  });
  it("le 15 à 00:30 à Berlin : pas encore en retard", () => {
    expect(stufe(G(), new Date("2026-11-14T23:30:00Z"))).toBe("offen");
    expect(stufe(G(), "2026-11-14T23:30:00Z")).toBe("offen");
  });
  it("l'horloge du poste (heute par défaut) : le 16 à 00:30 à Berlin", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-15T23:30:00Z"));
    expect(stufe(G())).toBe("ueberfaellig");
  });
  it("un jour seul inchangé ; un illisible ne rend rien « en retard »", () => {
    expect(stufe(G(), "2026-11-15")).toBe("offen");
    expect(stufe(G(), "2026-11-16")).toBe("ueberfaellig");
    expect(stufe(G(), "kaputt")).toBe("offen");
    expect(stufe(G(), new Date("kaputt"))).toBe("offen");
  });
  it("le montant, le reste et l'échéance ne bougent pas", () => {
    const s = abzugStand(G({ abzuege: [{ monat: "2026-11", betrag: 50 }] }), "2026-11-15T23:30:00Z");
    expect([s.soll, s.bereits, s.rest, s.faellig, s.stufe]).toEqual([200, 50, 150, "2026-11-15", "ueberfaellig"]);
  });
});

describe("« un Vorschuss par jour » (timeline.js:377/388, via berlinTag) — à 00:30 à Berlin", () => {
  const neu = { id: "v-neu", typ: "vorschuss", mitarbeiterId: "ma-l5", betrag: 50 };
  const alt = (createdAt) => ({ id: "v-alt", typ: "vorschuss", status: "beantragt", mitarbeiterId: "ma-l5", betrag: 50, createdAt });
  it("deux dépôts du 01.12 (00:10 et 00:30 à Berlin) : le second est un doublon, même sans fuseau", () => {
    expect(offenerVorschussAmTag([alt("2026-11-30T23:10:00Z")], neu, "2026-11-30T23:30:00Z")).not.toBe(null);
    expect(offenerVorschussAmTag([alt("2026-11-30 23:10:00Z")], neu, "2026-11-30T23:30:00Z")).not.toBe(null);
    expect(offenerVorschussAmTag([alt("2026-11-30T23:10:00Z")], neu, "2026-11-30T23:30:00Z")).not.toBe(null);
  });
  it("la veille à 23:30 à Berlin et le lendemain à 00:30 : deux jours", () => {
    expect(offenerVorschussAmTag([alt("2026-11-30T22:30:00Z")], neu, "2026-11-30T23:30:00Z")).toBe(null);
    expect(offenerVorschussAmTag([alt("2026-11-30T22:30:00Z")], neu, "2026-11-30T23:30:00Z")).toBe(null);
  });
  it("un createdAt illisible ne refuse rien", () => {
    expect(offenerVorschussAmTag([alt("kaputt")], neu, "2026-11-30T23:30:00Z")).toBe(null);
  });
});

// M9 L5 (30.11, relecture M3) : un instant SANS fuseau se lit comme sur la BASE (l'heure LOCALE, celle d'un datetime-local).
// L'identité est écrite sans heure figée : elle tient sous TZ=UTC comme sous Europe/Berlin.
import { wannText } from "../../modules/arbeitsunfall/logic.js";
describe("relecture M3 — un instant sans fuseau : comme la base (heure locale)", () => {
  const OHNE = ["2026-11-15T23:30:00", "2026-11-15 23:30:00", "2026-11-14T23:30:00", "2026-07-15T23:30:00", "2026-10-25T00:30:00", "2026-11-30T23:10:00"];
  it("berlinTag, berlinUhr : le jour et l'heure de Berlin de l'instant LOCAL", () => {
    for (const s of OHNE) { const d = new Date(s); expect(berlinTag(s), s).toBe(berlinTag(d)); expect(berlinUhr(s), s).toBe(berlinUhr(d)); }
  });
  it("abzugFaelligkeit : l'échéance du 15. ne glisse pas (identique à la base)", () => {
    for (const s of OHNE) expect(abzugFaelligkeit(s), s).toBe(abzugFaelligkeit(new Date(s)));
    if (new Date("2026-11-15T23:30:00").getTimezoneOffset() === -60) expect(abzugFaelligkeit("2026-11-15T23:30:00")).toBe("2026-11-15");   // sous Berlin : la base donnait le 15.11
  });
  it("arbeitsunfall wannText : un datetime-local à 23:30 s'affiche 23:30", () => {
    for (const s of ["2026-11-15T23:30", "2026-07-15T08:05"]) expect(wannText(s), s).toBe(wannText(new Date(s).toISOString()));   // identique à la lecture locale de la base
    if (new Date("2026-11-15T23:30").getTimezoneOffset() === -60) { expect(wannText("2026-11-15T23:30")).toMatch(/23:30$/); expect(wannText("2026-07-15T08:05")).toMatch(/08:05$/); }   // sous Berlin : l'heure saisie
  });
});
