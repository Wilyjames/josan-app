// ============================================================
//  SEPTEMBRE VIDÉ — la forme pure (wocheLeeren). 06.11 : le plan à blanc sur
//  la prod (28.09, --tage=0,1,2) a été REFUSÉ par le garde ausserhalbGleich :
//  un Kasten qui ne porte son titre qu'au lundi perdait son titre EFFECTIF
//  sur les jours gardés sans Schicht. Le titre effectif d'un jour gardé ne
//  doit jamais changer. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { packWeek, unpackWeek } from "../../woche.js";
import { wocheLeeren, ausserhalbGleich, rohAbweichungen, ersterUnterschied, tagGeplant, adresseTausch } from "../wocheLeeren.js";
import { unbesetzteSchichten } from "../../../modules/durchfuehrung/kontrolle.js";
import { schichtenAusWochen } from "../../../modules/ln/postfachRadar.js";

const TAG = "28.09-04.10.26";
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const zelle = (n) => ({ funktion: n ? "HIBA" : "", gemeldet: n || "", abgerechnet: n || "", auto: "" });
const kasten = (titles, aktivAn, personAn) => ({ addr: "", rechnr: "", titles,
  days: Array.from({ length: 7 }, (_, d) => (aktivAn.includes(d) ? { ...leer(), uhrzeit: "07:00-15:00", kunde: "K", sid: `s-${d}` } : leer())),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => zelle(personAn.includes(d) ? "Zora Erfunden" : "")) }], mat: [] });
const woche = (...blocks) => packWeek({ tag: TAG, monday: "2026-09-28", blocks });

describe("wocheLeeren : la forme vidée", () => {
  it("titre seulement au lundi : les jours gardés, actifs ou non, gardent leur titre effectif", () => {
    const alt = woche(kasten(["Nord", "", "", "", "", "", ""], [0, 3], [0, 3, 5]));
    const neu = wocheLeeren(alt, [0, 1, 2]);
    expect(ausserhalbGleich(alt, neu, [0, 1, 2])).toEqual([]);
    const b = unpackWeek(neu).blocks[0];
    expect(b.days[0].uhrzeit).toBe("");
    expect(b.pers[0].perDay[0].gemeldet).toBe("");
    expect(b.days[3].uhrzeit).toBe("07:00-15:00");
    expect(b.pers[0].perDay[5].gemeldet).toBe("Zora Erfunden");
  });

  it("les jours vidés perdent leur titre, sauf le premier (Baustelle, repli) ; la semaine entière garde ses Kästen, vidés", () => {
    const alt = woche(kasten(["Nord", "Nord", "", "", "", "", ""], [0, 1, 3], [0]));
    //  Le jeudi gardé n'a pas de titre propre : le premier titre (lundi) reste, le mardi part.
    expect(wocheLeeren(alt, [0, 1]).blocks[0].t).toEqual(["Nord", "", "", "", "", "", ""]);
    expect(wocheLeeren(woche(kasten(["Nord", "Nord", "", "Nord", "", "", ""], [0, 1, 3], [0])), [0, 1]).blocks[0].t).toEqual(["", "", "", "Nord", "", "", ""]);
    //  06.11 (relecture adverse) : la semaine entière GARDE ses Kästen, vidés sur place.
    //  Option B : plus aucun jour gardé, pas d'adresse — le premier titre passe dans `a` (même Baustelle).
    const ganz = wocheLeeren(alt);
    expect(ganz.blocks).toHaveLength(1);
    expect(ganz.blocks[0].t).toEqual(["", "", "", "", "", "", ""]);
    expect(ganz.blocks[0].a).toBe("Nord");
    expect(ganz.blocks[0].d.every((x) => x.every((y) => y === ""))).toBe(true);
    expect(ganz.blocks[0].p.every((row) => row.every((c) => c.every((y) => y === "")))).toBe(true);
  });

  it("un Kasten sans aucun titre reste sans titre", () => {
    const alt = woche(kasten(["", "", "", "", "", "", ""], [], [4]));
    const neu = wocheLeeren(alt, [0]);
    expect(unpackWeek(neu).blocks[0].titles).toEqual(["", "", "", "", "", "", ""]);
    expect(ausserhalbGleich(alt, neu, [0])).toEqual([]);
  });

  it("06.11, plan prod du 28.09 : un Kasten qui n'existe que les jours vidés n'est pas un écart sur les jours gardés (titre de repli sur des jours vides)", () => {
    const alt = woche(kasten(["Sued", "", "", "", "", "", ""], [1], [1]), kasten(["Nord", "", "", "", "", "", ""], [0, 4], [4]));
    const neu = wocheLeeren(alt, [0, 1, 2]);
    expect(ausserhalbGleich(alt, neu, [0, 1, 2])).toEqual([]);
  });

  it("mais un jour gardé qui porte une personne sans Schicht garde son titre effectif, et un écart reste un écart", () => {
    const alt = woche(kasten(["Nord", "", "", "", "", "", ""], [0], [0, 5]));
    const neu = wocheLeeren(alt, [0]);
    expect(ausserhalbGleich(alt, neu, [0])).toEqual([]);
    expect(neu.blocks[0].t).toEqual(["Nord", "", "", "", "", "", ""]);
    const faux = unpackWeek(neu); faux.blocks[0].pers[0].perDay[5].gemeldet = "Yann Probe";
    expect(ausserhalbGleich(alt, packWeek(faux), [0])).toEqual(["Kasten 0 jour 5 a changé"]);
    const titre = unpackWeek(neu); titre.blocks[0].titles[5] = "Sued";
    expect(ausserhalbGleich(alt, packWeek(titre), [0])).toEqual(["Kasten 0 jour 5 a changé"]);
  });

  //  La FORME RÉELLE du 28.09 (coordinateur, 06.11) : des Kästen à cheval sur
  //  septembre et octobre, un titre porté par un seul jour de septembre, du
  //  matériel daté des deux côtés et sans jour, un Zusatz, des sids stockés.
  const reel = () => {
    const a = kasten(["Ost", "", "", "", "", "", ""], [1, 4], [1, 4, 6]);
    a.days[4].z = "Nachtarbeit";
    a.mat = [{ tag: "5", name: "Schild", menge: "2", status: "", standort: "" }, { tag: "0", name: "Bauzaun", menge: "1", status: "", standort: "" }, { tag: "", name: "Kehrmaschine", menge: "1", status: "", standort: "" }, { tag: "3", name: "Absperrung", menge: "4", status: "", standort: "" }];
    a.pers.push({ perDay: Array.from({ length: 7 }, (_, d) => zelle(d === 2 || d === 3 ? "Yann Probe" : "")) });
    const b = kasten(["Nur Sept", "Nur Sept", "Nur Sept", "", "", "", ""], [0, 1, 2], [0]);
    const c = kasten(["", "", "", "Nur Okt", "", "", ""], [3, 5], [3, 5]);
    return woche(a, b, c);
  };
  it("forme réelle du 28.09 (--tage=0,1,2) : les jours 3-6 identiques À L'OCTET (t, d, p, m gardé, a, rn), titres effectifs gardés", () => {
    const alt = reel(), neu = wocheLeeren(alt, [0, 1, 2]);
    expect(rohAbweichungen(alt, neu, [0, 1, 2])).toEqual([]);
    expect(neu.blocks).toHaveLength(3);
    alt.blocks.forEach((b, bi) => {
      const c = neu.blocks[bi];
      expect(c.rn).toBe(b.rn);
      expect(c.a).toBe(bi === 1 ? "Nur Sept" : b.a);
      for (const d of [3, 4, 5, 6]) {
        expect(c.t[d]).toBe(b.t[d]);
        expect(JSON.stringify(c.d[d])).toBe(JSON.stringify(b.d[d]));
        b.p.forEach((row, i) => expect(JSON.stringify(c.p[i][d])).toBe(JSON.stringify(row[d])));
      }
      expect(c.m.map((m) => JSON.stringify(m))).toEqual(b.m.filter((m) => !["0", "1", "2"].includes(String(m[0]))).map((m) => JSON.stringify(m)));
      for (const d of [0, 1, 2]) {
        expect(c.d[d].every((x) => x === "")).toBe(true);
        c.p.forEach((row) => expect(row[d]).toEqual(["", "", "", ""]));
      }
    });
    //  « Ost » ne portait son titre qu'au mardi (vidé) : le jeudi gardé l'affiche encore.
    expect(neu.blocks[0].t[0]).toBe("Ost");
    //  « Nur Sept » n'existe que lun-mer, sans adresse : option B, son titre passe dans `a` (sa Baustelle), plus aucun titre.
    expect(neu.blocks[1].t).toEqual(["", "", "", "", "", "", ""]);
    expect(neu.blocks[1].a).toBe("Nur Sept");
    expect(ausserhalbGleich(alt, neu, [0, 1, 2])).toEqual([]);
  });

  it("le garde brut nomme le PREMIER chemin JSON qui diffère", () => {
    const alt = reel(), neu = wocheLeeren(alt, [0, 1, 2]);
    const faux = JSON.parse(JSON.stringify(neu)); faux.blocks[2].p[0][4][1] = "Yann Probe";
    expect(rohAbweichungen(alt, faux, [0, 1, 2])[0]).toBe("blocks[2].p[0][4][1]");
    const faux2 = JSON.parse(JSON.stringify(neu)); faux2.blocks[0].m.reverse();
    expect(rohAbweichungen(alt, faux2, [0, 1, 2])[0]).toMatch(/^blocks\[0\]\.m/);
    const faux3 = JSON.parse(JSON.stringify(neu)); faux3.blocks[0].d[4][0] = "08:00-16:00";
    expect(rohAbweichungen(alt, faux3, [0, 1, 2])).toEqual(["blocks[0].d[4][0]"]);
    expect(ersterUnterschied({ a: [1, { b: 2 }] }, { a: [1, { b: 3 }] })).toBe("a[1].b");
    expect(ersterUnterschied({ a: 1 }, { a: 1 })).toBe(null);
  });

  it("le premier titre fait la Baustelle : il reste si le premier titre restant n'est pas le même", () => {
    //  « Nord » au lundi, « Sued » au jeudi : vider le lundi changerait la clé (Nord → Sued).
    const a = woche(kasten(["Nord", "", "", "Sued", "", "", ""], [0, 3], [0, 3]));
    expect(wocheLeeren(a, [0]).blocks[0].t).toEqual(["Nord", "", "", "Sued", "", "", ""]);
    //  Même premier titre plus loin : la clé ne change pas, le lundi perd le sien.
    const b = woche(kasten([" Nord", "", "", "Nord", "", "", ""], [0, 3], [0, 3]));
    expect(wocheLeeren(b, [0]).blocks[0].t).toEqual(["", "", "", "Nord", "", "", ""]);
  });

  it("le garde brut voit aussi les clés de la semaine et du Kasten", () => {
    const alt = reel(), neu = wocheLeeren(alt, [0, 1, 2]);
    expect(rohAbweichungen(alt, { ...neu, tag: "29.09-05.10.26" }, [0, 1, 2])).toEqual(["tag"]);
    const k = JSON.parse(JSON.stringify(neu)); k.blocks[1].a = "Andere Strasse 1";
    expect(rohAbweichungen(alt, k, [0, 1, 2])).toEqual(["blocks[1].a"]);
    const w = JSON.parse(JSON.stringify(neu)); w.blocks.pop();
    expect(rohAbweichungen(alt, w, [0, 1, 2])[0]).toBe("blocks (3 → 2 Kästen)");
    //  La semaine entière aussi : ses Kästen restent.
    expect(rohAbweichungen(alt, wocheLeeren(alt), [0, 1, 2, 3, 4, 5, 6])).toEqual([]);
    expect(rohAbweichungen(alt, { ...neu, blocks: [] }, [0, 1, 2, 3, 4, 5, 6])[0]).toBe("blocks (3 → 0 Kästen)");
  });

  it("Papierkorb : un jour vidé NON planifié garde sa sid (le Kasten n'est pas « disparu ») ; un jour planifié vidé la perd (pas de dépôt « tag »)", () => {
    //  La forme de la prod du 07.09 : des personnes au lundi, aucune Schicht, une sid sur chaque jour.
    const k = kasten(["West", "", "", "", "", "", ""], [], [0]);
    k.days = k.days.map((D, d) => ({ ...D, sid: `c-${d}` }));
    const plan = kasten(["Ost", "", "", "", "", "", ""], [0], [0]);
    plan.days = plan.days.map((D, d) => ({ ...D, sid: `p-${d}` }));
    const alt = woche(k, plan);
    const neu = wocheLeeren(alt);
    expect(neu.blocks[0].d.map((x) => x[13])).toEqual(["c-0", "c-1", "c-2", "c-3", "c-4", "c-5", "c-6"]);
    expect(neu.blocks[0].d.every((x) => x.slice(0, 13).every((y) => y === ""))).toBe(true);
    expect(neu.blocks[1].d[0]).toEqual(Array(13).fill(""));
    expect(neu.blocks[1].d[1][13]).toBe("p-1");
    expect(tagGeplant(alt.blocks[1].d[0])).toBe(true);
    expect(tagGeplant(alt.blocks[0].d[0])).toBe(false);
    expect(tagGeplant(["", "", "", "", "", "", "", "", "", "", "", "", "", "x", "", { geplant: true }])).toBe(true);
    expect(tagGeplant(["", "", "", "", "", "", "", "", "", "", "", "", "", "x", "", { geplant: "false" }])).toBe(false);
  });

  //  06.11 (coordinateur, option B) : le Kasten fantôme — premier titre sur un
  //  jour vidé, aucun jour gardé porteur, aucun titre gardé, aucune adresse.
  describe("option B : le titre du Kasten fantôme passe dans l'adresse", () => {
    const fantome = () => {
      const p = kasten(["Phantom", "Phantom", "", "", "", "", ""], [], [0]);
      p.days = p.days.map((D, d) => ({ ...D, sid: `f-${d}` }));
      const g = kasten(["Weg", "", "", "", "", "", ""], [0, 4], [0, 4]);   // porte le vendredi : pas fantôme
      const adr = kasten(["Mit Adresse", "", "", "", "", "", ""], [], [1]); adr.addr = "Hauptstr. 1";
      const kept = kasten(["Erst", "", "", "", "", "Spaet", ""], [], [0]);   // titre gardé : pas fantôme
      return woche(p, g, adr, kept);
    };
    it("seul le fantôme sans adresse change d'adresse ; les autres gardent leur règle", () => {
      const alt = fantome(), neu = wocheLeeren(alt, [0, 1, 2]);
      expect([0, 1, 2, 3].map((bi) => adresseTausch(alt, bi, [0, 1, 2]))).toEqual(["Phantom", null, null, null]);
      expect(neu.blocks[0].a).toBe("Phantom");
      expect(neu.blocks[0].t).toEqual(["", "", "", "", "", "", ""]);
      expect(neu.blocks[1].a).toBe("");
      expect(neu.blocks[1].t[0]).toBe("Weg");
      expect(neu.blocks[2].a).toBe("Hauptstr. 1");
      expect(neu.blocks[2].t[0]).toBe("Mit Adresse");
      expect(neu.blocks[3].t).toEqual(["Erst", "", "", "", "", "Spaet", ""]);
      expect(rohAbweichungen(alt, neu, [0, 1, 2])).toEqual([]);
      expect(ausserhalbGleich(alt, neu, [0, 1, 2])).toEqual([]);
      //  Les sids des jours vidés non planifiés restent (aucun dépôt Papierkorb).
      expect(neu.blocks[0].d.map((x) => x[13])).toEqual(["f-0", "f-1", "f-2", "f-3", "f-4", "f-5", "f-6"]);
    });
    it("Präsenz-Kontrolle et LN-Postfach ne voient plus rien du fantôme les jours vidés", () => {
      const alt = fantome(), neu = wocheLeeren(alt, [0, 1, 2]);
      const ist = (w) => unbesetzteSchichten(unpackWeek(w)).filter((x) => x.bi === 0).map((x) => x.tag);
      const post = (w) => schichtenAusWochen([unpackWeek(w)]).filter((x) => x.baustelleKey === `${TAG}|0`).map((x) => x.schluessel);
      //  Témoins rouges : avant, le titre faisait une Schicht pour les deux.
      expect(ist(alt).length).toBeGreaterThan(0);
      expect(post(alt)).toEqual([`${TAG}|0|0`, `${TAG}|0|1`]);
      expect(ist(neu)).toEqual([]);
      expect(post(neu)).toEqual([]);
    });
    it("le garde brut n'admet QUE ce changement de `a`", () => {
      const alt = fantome(), neu = wocheLeeren(alt, [0, 1, 2]);
      const autre = JSON.parse(JSON.stringify(neu)); autre.blocks[0].a = "Phantom 2";
      expect(rohAbweichungen(alt, autre, [0, 1, 2])).toEqual(["blocks[0].a"]);
      const nonFantome = JSON.parse(JSON.stringify(neu)); nonFantome.blocks[1].a = "Weg";
      expect(rohAbweichungen(alt, nonFantome, [0, 1, 2])).toEqual(["blocks[1].a"]);
      const adr = JSON.parse(JSON.stringify(neu)); adr.blocks[2].a = "Mit Adresse";
      expect(rohAbweichungen(alt, adr, [0, 1, 2])).toEqual(["blocks[2].a"]);
      const titre = JSON.parse(JSON.stringify(neu)); titre.blocks[3].a = "Erst";
      expect(rohAbweichungen(alt, titre, [0, 1, 2])).toEqual(["blocks[3].a"]);
      //  Hors du cas (le jour du titre gardé) : pas d'échange, l'ancienne règle.
      expect(adresseTausch(alt, 0, [1, 2])).toBe(null);
    });
  });
});
