// BUGS-947 / L03 — S069-5, S069-6, S069-7 et S069-8 (kontrolle.js, LOW)
//
// S069-5 : `Number("")` et `Number(null)` valent ZERO. Une ligne de materiel
//   sans jour se rangeait donc au LUNDI et entrait dans une visite qui ne la
//   concernait pas.
// S069-6 : `sakras` porte une entree par jour retenu ; la liste des contacts
//   recevait le meme nom et le meme numero autant de fois qu il y a de jours.
// S069-7 : `titel.find(Boolean)` rend « — », qui est VRAI. Un tiret d un
//   autre jour devenait le nom propose de la Baustelle.
// S069-8 : les jours se comparaient position par position. Un appelant qui
//   passe [3, 1] ne retrouvait pas le controle enregistre sur [1, 3].
import { describe, it, expect } from "vitest";
import {
  kontrolleVorbereiten, kontrollierbareTage, schonVorbereitet,
  KONTROLLE_VORLAGE_ID, UMFANG_BESUCH,
} from "../../../lib/kontrolle.js";

const MONTAG = new Date(2026, 8, 28).toISOString();
const tag = (extra) => ({
  uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "",
  kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "", ...extra,
});
const person = (proTag) => ({ perDay: Array.from({ length: 7 }, (_, d) => proTag[d]
  || { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });

const SAKRA = { funktion: "150 SA", gemeldet: "P-Anna Muster", abgerechnet: "", auto: "" };

function welt({ titles = ["P-Nordfeld", "P-Nordfeld", "P-Nordfeld", "", "", "", ""], mat = [] } = {}) {
  return {
    tag: "P-KW40", monday: MONTAG,
    blocks: [{
      addr: "", rechnr: "", titles,
      days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d <= 2
        ? tag({ uhrzeit: "07:00-15:30", kunde: "K", anr: "A-9001", sid: `s1-s069x-${d}`,
          z: { eigentum: { massnahme: "josan" } } })
        : tag({}))),
      pers: [person({ 0: SAKRA, 1: SAKRA, 2: SAKRA })],
      mat,
    }],
  };
}

const SD = { mitarbeiter: [{ name: "P-Anna Muster", tel: "0171 1111111" }] };
const bereite = (w, tage) => kontrolleVorbereiten({
  week: w, bi: 0, tage, umfang: UMFANG_BESUCH, sd: SD,
  akte: "AKTE-S069X", vorbereitetVon: "P-Dispo Muster",
}).entwurf;

describe("S069-5 — une ligne de materiel sans jour n est pas une ligne du lundi", () => {
  it("un tag vide ou nul sort de la visite", () => {
    const e = bereite(welt({ mat: [
      { tag: 0, name: "P-ATWS Set", menge: "130", einheit: "m", status: "auf Baustelle" },
      { tag: "", name: "P-Sans jour", menge: "1", einheit: "St", status: "auf Baustelle" },
      { tag: null, name: "P-Jour nul", menge: "1", einheit: "St", status: "auf Baustelle" },
    ] }), [0, 1]);
    expect(e.tabellen.massnahmen.map((m) => m.gegenstand)).toEqual(["P-ATWS Set"]);
  });

  it("une ligne du lundi reste une ligne du lundi", () => {
    const e = bereite(welt({ mat: [
      { tag: 0, name: "P-ATWS Set", menge: "130", einheit: "m", status: "auf Baustelle" },
    ] }), [0]);
    expect(e.tabellen.massnahmen).toHaveLength(1);
  });
});

describe("S069-6 — un contact ne s inscrit pas une fois par jour", () => {
  it("la Sicherungsaufsicht n apparait qu une fois sur une visite de trois jours", () => {
    const e = bereite(welt(), [0, 1, 2]);
    const sa = e.tabellen.kontakte.filter((k) => k.art === "Sicherungsaufsicht");
    expect(sa).toHaveLength(1);
    expect(sa[0].name).toBe("P-Anna Muster");
    expect(sa[0].tel).toBe("0171 1111111");
  });
});

describe("S069-7 — un tiret n est pas un nom de Baustelle", () => {
  it("le repli enjambe le « — » d un autre jour", () => {
    const tage = kontrollierbareTage(welt({ titles: ["—", "", "P-Nordfeld", "", "", "", ""] }), 0);
    const mardi = tage.find((t) => t.tag === 1);
    expect(mardi.name).toBe("P-Nordfeld");
  });

  it("le jour qui porte son propre nom le garde", () => {
    const tage = kontrollierbareTage(welt({ titles: ["—", "P-Suedfeld", "P-Nordfeld", "", "", "", ""] }), 0);
    expect(tage.find((t) => t.tag === 1).name).toBe("P-Suedfeld");
    // Et le jour dont le seul titre EST le tiret le garde : c est sa valeur.
    expect(tage.find((t) => t.tag === 0).name).toBe("—");
  });
});

describe("S069-8 — la meme portee ne depend pas de l ordre de saisie", () => {
  const dok = [{
    vorlage: KONTROLLE_VORLAGE_ID, baustelle: "P-KW40|0",
    zeitraum: { tage: [1, 3] },
  }];

  it("[3, 1] retrouve le controle enregistre sur [1, 3]", () => {
    expect(schonVorbereitet(dok, { baustelle: "P-KW40|0", tage: [3, 1] })).toHaveLength(1);
  });

  it("[1, 3] le retrouve aussi, comme avant", () => {
    expect(schonVorbereitet(dok, { baustelle: "P-KW40|0", tage: [1, 3] })).toHaveLength(1);
  });

  it("un doublon ne change pas la portee", () => {
    expect(schonVorbereitet(dok, { baustelle: "P-KW40|0", tage: [3, 1, 1] })).toHaveLength(1);
  });

  it("une AUTRE portee ne se confond toujours pas", () => {
    expect(schonVorbereitet(dok, { baustelle: "P-KW40|0", tage: [1, 2] })).toEqual([]);
    expect(schonVorbereitet(dok, { baustelle: "P-KW40|0", tage: [1] })).toEqual([]);
  });
});
