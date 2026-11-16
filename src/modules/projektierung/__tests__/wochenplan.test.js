// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU LIEN AVEC LE WOCHENPLAN
//
//  Ordre du propriétaire : « tout le module doit bien sûr être connecté au
//  Wochenplan. » Le lien passe par le champ `z.sipla` de la Schicht.
//  ① un numéro de plan se reconnaît dans un texte libre ;
//  ② le Wochenplan dit quelles Projektierungen restent à faire ;
//  ③ un dossier retrouve ses Schichten et celles qui sortent de sa validité ;
//  ④ le dossier propose le texte de la Schicht, sans jamais écraser.
//  Semaines et Baustellen inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { geltung, offeneSipla, schichtenZumPlan, siplaNummern, wochenplanVorschlag, zusatzMitPlan } from "../wochenplan.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { emptyBlock, packWeek, unpackWeek } from "../../../lib/woche.js";
import { schulfall } from "./siplaFixture.js";

/** Une semaine du Wochenplan : `tage` = { indexDuJour: zusatz }. */
function woche(montag, kaesten) {
  return {
    tag: montag, monday: new Date(`${montag}T00:00:00`),
    blocks: kaesten.map(([addr, tage]) => {
      const b = emptyBlock();
      b.addr = addr;
      for (const [d, zusatz] of Object.entries(tage)) b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:00", z: zusatz };
      return b;
    }),
  };
}

const KOPF = { nummer: "XX9-26-00001", inKraft: { datum: "09.03.2026", uhrzeit: "08:00" }, ausserKraft: { datum: "20.03.2026", uhrzeit: "17:00" } };

describe("① reconnaître un numéro de Sicherungsplan", () => {
  it("dans une phrase, en minuscules, plusieurs fois, sans doublon", () => {
    expect(siplaNummern("SiPla XX9-26-00001 — Sicherung durch SiPo")).toEqual(["XX9-26-00001"]);
    expect(siplaNummern("xx9-26-00001 und YY2-26-00417, siehe XX9-26-00001")).toEqual(["XX9-26-00001", "YY2-26-00417"]);
  });

  it("un autre numéro n'en est pas un", () => {
    expect(siplaNummern("SiPla KL-2026-14")).toEqual([]);
    expect(siplaNummern("Auftrag 0XX9-26-000019")).toEqual([]);
    expect(siplaNummern("")).toEqual([]);
    expect(siplaNummern(null)).toEqual([]);
  });

  it("la validité du plan en jours", () => {
    expect(geltung(KOPF)).toEqual({ von: "2026-03-09", bis: "2026-03-20", vonZeit: "08:00", bisZeit: "17:00" });
    expect(geltung({ nummer: "XX9-26-00001" })).toBeNull();
  });
});

describe("② Wochenplan → Projektierung : ce qui reste à faire", () => {
  const weeks = [
    woche("2026-03-09", [
      ["Musterstadt Gleismessung", { 0: { sipla: "SiPla XX9-26-00001" }, 2: { sipla: "XX9-26-00001" } }],
      ["Beispielheim Weichen", { 4: { sipla: "noch offen", unterlagen: "Plan YY2-26-00417 liegt bei" } }],
    ]),
    woche("2026-03-02", [["Dorfhausen", { 3: { sipla: "ZZ3-26-00005" } }, {}]]),
  ];

  it("chaque plan cité sans dossier, le plus proche d'abord, avec ses Schichten", () => {
    const offen = offeneSipla(weeks, []);
    expect(offen.map((o) => [o.nummer, o.ersterTag, o.baustelle, o.schichten.length])).toEqual([
      ["ZZ3-26-00005", "2026-03-05", "Dorfhausen", 1],
      ["XX9-26-00001", "2026-03-09", "Musterstadt Gleismessung", 2],
      ["YY2-26-00417", "2026-03-13", "Beispielheim Weichen", 1],
    ]);
    expect(offen[1].schichten).toEqual([{ wi: 0, bi: 0, tag: 0, datum: "2026-03-09" }, { wi: 0, bi: 0, tag: 2, datum: "2026-03-11" }]);
  });

  it("un plan qui a déjà son dossier sort de la liste", () => {
    expect(offeneSipla(weeks, ["xx9-26-00001", "ZZ3-26-00005"]).map((o) => o.nummer)).toEqual(["YY2-26-00417"]);
  });

  it("Wochenplan vide ou sans Zusatz : liste vide", () => {
    expect(offeneSipla([], [])).toEqual([]);
    expect(offeneSipla([woche("2026-03-09", [["Leer", {}]])], [])).toEqual([]);
  });

  it("le lien survit à l'enregistrement de la semaine (packWeek / unpackWeek)", () => {
    const zurueck = unpackWeek(JSON.parse(JSON.stringify(packWeek(weeks[0]))));
    expect(offeneSipla([zurueck], []).map((o) => [o.nummer, o.ersterTag])).toEqual([["XX9-26-00001", "2026-03-09"], ["YY2-26-00417", "2026-03-13"]]);
  });
});

describe("③ Projektierung → Wochenplan : les Schichten d'un dossier", () => {
  it("dans la validité, et hors de la validité", () => {
    const weeks = [
      woche("2026-03-09", [["Musterstadt", { 0: { sipla: "XX9-26-00001" }, 6: { sipla: "XX9-26-00001" } }]]),
      woche("2026-03-23", [["Musterstadt", { 1: { sipla: "SiPla XX9-26-00001 (verlängert?)" } }]]),
    ];
    const r = schichtenZumPlan(weeks, KOPF);
    expect(r.schichten.map((s) => [s.datum, s.imZeitraum])).toEqual([["2026-03-09", true], ["2026-03-15", true], ["2026-03-24", false]]);
    expect(r.hinweise).toEqual([{ code: "schicht_ausserhalb_geltung", datum: "2026-03-24", baustelle: "Musterstadt" }]);
  });

  it("aucune Schicht ne cite le plan : c'est dit", () => {
    expect(schichtenZumPlan([woche("2026-03-09", [["Musterstadt", { 0: { sipla: "YY2-26-00417" } }]])], KOPF))
      .toEqual({ schichten: [], hinweise: [{ code: "keine_schicht_im_wochenplan" }] });
  });

  it("plan sans numéro : pas de recherche", () => {
    expect(schichtenZumPlan([], { nummer: null }).hinweise).toEqual([{ code: "kein_sicherungsplan" }]);
  });
});

describe("④ ce que le dossier propose à la Schicht", () => {
  const modell = siplaModell(schulfall({ kopf: { betra: "B-123456" } }));
  const vorschlag = wochenplanVorschlag(modell, planen(modell));

  it("une ligne pour le SiPla, la Betra, l'Art der Arbeit, et le matériel par feuille", () => {
    expect(vorschlag.felder).toEqual({
      sipla: "SiPla XX9-26-00001 — Sicherungsposten mit Handschalter (HFE) — Annäherungsstrecke 840 m — gültig 09.03.2026 08:00 – 20.03.2026 17:00",
      betra: "B-123456",
      artDerArbeit: "Gleismessung (Banc)",
    });
    expect(vorschlag.bedarf).toEqual([{
      schutzgleise: ["9999-2, von Beispielheim nach Musterstadt"], zentrale: 1, postenMitHandschalter: 2, warngeber: 2, abstandWarngeberM: 30, // wandernd, 60 m → punktuelle Warnung : 1 + 1
    }]);
  });

  it("plan sans Projektierung : la mesure se dit en un mot, aucun matériel", () => {
    const m = siplaModell(schulfall({ ngl1: { massnahme: 1 } }));
    const v = wochenplanVorschlag(m, planen(m));
    expect(v.felder.sipla).toBe("SiPla XX9-26-00001 — Sperrung aller Gleise — gültig 09.03.2026 08:00 – 20.03.2026 17:00");
    expect(v.bedarf).toEqual([]);
  });

  it("Schicht vide : les trois champs sont posés, et le Zusatz d'origine n'est pas touché", () => {
    const vorher = { kontakte: [{ art: "technischer", name: "N. N." }] };
    const r = zusatzMitPlan(vorher, vorschlag);
    expect(r.gesetzt).toEqual(["sipla", "betra", "artDerArbeit"]);
    expect(r.konflikte).toEqual([]);
    expect(r.z).toMatchObject({ ...vorschlag.felder, kontakte: vorher.kontakte });
    expect(vorher).toEqual({ kontakte: [{ art: "technischer", name: "N. N." }] });
  });

  it("un texte déjà saisi n'est jamais écrasé : il ressort comme conflit", () => {
    const r = zusatzMitPlan({ sipla: "XX9-26-00001 liegt im Fahrzeug", betra: "B-999999", artDerArbeit: "Gleismessung (Banc)" }, vorschlag);
    expect(r.gesetzt).toEqual([]);
    expect(r.z.sipla).toBe("XX9-26-00001 liegt im Fahrzeug");
    expect(r.konflikte).toEqual([{ feld: "betra", vorhanden: "B-999999", vorschlag: "B-123456" }]);
  });

  it("le SiPla d'un autre plan dans la Schicht : conflit, pas de remplacement", () => {
    const r = zusatzMitPlan({ sipla: "SiPla YY2-26-00417" }, vorschlag);
    expect(r.z.sipla).toBe("SiPla YY2-26-00417");
    expect(r.konflikte.map((k) => k.feld)).toEqual(["sipla"]);
    expect(r.gesetzt).toEqual(["betra", "artDerArbeit"]);
  });

  it("Schicht sans Zusatz du tout", () => {
    expect(zusatzMitPlan(undefined, vorschlag).z).toEqual(vorschlag.felder);
  });
});
