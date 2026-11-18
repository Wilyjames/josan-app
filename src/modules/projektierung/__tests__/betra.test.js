// Banc de betra.js : le plan confronté à la Betra et à la La.
// Tout est inventé (siplaFixture.js) : aucun plan réel, aucune Betra réelle.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { annaeherungsstrecke } from "../regeln.js";
import { schulfall } from "./siplaFixture.js";
import { betraAbgleich, betraIstLeer, betraLeer, betraNormal, gleisZuordnen, isoDatum, uhrzeit } from "../betra.js";
import { BETRA_TEXT, betraText } from "../hinweisTextBetra.js";

const NR = "B-4711/26";
const modell = siplaModell(schulfall({ kopf: { betra: NR } }));
const plan = planen(modell);
const codes = (r) => r.hinweise.map((h) => h.code);
const von = (r, code) => r.hinweise.find((h) => h.code === code);
const gleisVon = (r, k) => r.gleise.find((g) => g.gleis === k);

/** Une Betra qui dit la même chose que le plan d'école. */
const passend = (mehr = {}) => ({
  nummer: NR, gueltigVon: "2026-03-09", gueltigVonZeit: "06:00", gueltigBis: "2026-03-20", gueltigBisZeit: "18:00",
  sperrungen: [
    { gleis: "9999-1", art: "taeglich", vonDatum: "2026-03-09", vonZeit: "22:00", bisDatum: "2026-03-20", bisZeit: "05:00" },
    { gleis: "9998-1", art: "durchgehend", vonDatum: "2026-03-09", vonZeit: "08:00", bisDatum: "2026-03-20", bisZeit: "17:00" },
  ],
  gleise: [{ gleis: "9999-2", vKmh: 110 }],
  langsamfahrstellen: [],
  ...mehr,
});

describe("le plan d'école, tel que le banc le suppose", () => {
  it("porte la Betra, trois voies, et une seule voie calculée (ngl1, 110 km/h)", () => {
    expect(modell.kopf.betra).toBe(NR);
    expect(modell.gleise.map((g) => `${g.art}${g.nr}`)).toEqual(["agl1", "ngl1", "ngl2"]);
    expect(plan.tabelle31.map((s) => s.sperrung)).toEqual(["Ja", "Nein", "Ja"]);
    const r = plan.rechnungen.find((x) => x.gleis === "ngl1");
    expect(r.as.meter).toBeGreaterThan(0);
    expect(modell.gleise[1].vArbeitKmh).toBe(110);
  });
});

describe("dates, heures, forme gardée", () => {
  it("lit les deux écritures d'une date et refuse une date qui n'existe pas", () => {
    expect(isoDatum("10.03.2026")).toBe("2026-03-10");
    expect(isoDatum("2026-03-10")).toBe("2026-03-10");
    expect(isoDatum("31.02.2026")).toBeNull();
    expect(isoDatum("demain")).toBeNull();
  });
  it("lit une heure et refuse 25:00", () => {
    expect(uhrzeit("5:30")).toBe("05:30");
    expect(uhrzeit("22.00")).toBe("22:00");
    expect(uhrzeit("25:00")).toBeNull();
    expect(uhrzeit("24:30")).toBeNull();
  });
  it("ne garde d'une option abîmée que ce qui a la forme attendue", () => {
    const b = betraNormal({ nummer: "  ", gueltigVon: "32.01.2026", sperrungen: [null, { gleis: "1", art: "manchmal", wochentage: [1, 1, 9, "x"] }], gleise: "x", langsamfahrstellen: [{ kmVon: "12,4", kmBis: "x", vKmh: -5 }] });
    expect(b.nummer).toBeNull();
    expect(b.gueltigVon).toBeNull();
    expect(b.sperrungen).toEqual([{ gleis: "1", planGleis: null, art: null, vonDatum: null, vonZeit: null, bisDatum: null, bisZeit: null, wochentage: [1] }]);
    expect(b.gleise).toEqual([]);
    expect(b.langsamfahrstellen[0]).toEqual({ gleis: null, planGleis: null, kmVon: 12.4, kmBis: null, vKmh: null });
    expect(betraNormal(null)).toEqual(betraLeer());
    expect(betraIstLeer(undefined)).toBe(true);
    expect(betraIstLeer({ besonderheiten: "Zs 12 beachten" })).toBe(false);
  });
});

describe("la voie de la Betra → la voie du plan", () => {
  it("par le début du nom, par le nom entier, par la clé", () => {
    expect(gleisZuordnen({ gleis: "9999-2" }, modell)).toBe("ngl1");
    expect(gleisZuordnen({ gleis: "Gleis 9999-2" }, modell)).toBe("ngl1");
    expect(gleisZuordnen({ gleis: modell.gleise[0].name }, modell)).toBe("agl1");
    expect(gleisZuordnen({ gleis: "ngl2" }, modell)).toBe("ngl2");
  });
  it("la clé posée par le planificateur passe avant le nom, et une clé inconnue ne désigne rien", () => {
    expect(gleisZuordnen({ gleis: "9999-2", planGleis: "ngl2" }, modell)).toBe("ngl2");
    expect(gleisZuordnen({ gleis: "9999-2", planGleis: "ngl9" }, modell)).toBeNull();
  });
  it("aucune voie, ou deux voies possibles : rien", () => {
    expect(gleisZuordnen({ gleis: "4" }, modell)).toBeNull();
    expect(gleisZuordnen({ gleis: "" }, modell)).toBeNull();
    const doppelt = { gleise: [{ art: "ngl", nr: 1, name: "7, Nord" }, { art: "ngl", nr: 2, name: "7, Süd" }] };
    expect(gleisZuordnen({ gleis: "7" }, doppelt)).toBeNull();
  });
});

describe("rien de saisi", () => {
  it("le plan cite une Betra : le contrôle reste ouvert, rien d'autre n'est dit", () => {
    const r = betraAbgleich(modell, plan, undefined);
    expect(r.erfasst).toBe(false);
    expect(r.hinweise).toEqual([{ code: "betra_nicht_erfasst", stufe: "offen", plan: NR }]);
  });
  it("le plan n'en cite pas : simple information", () => {
    const ohne = siplaModell(schulfall());
    expect(betraAbgleich(ohne, planen(ohne), {}).hinweise).toEqual([{ code: "betra_weder_im_plan_noch_erfasst", stufe: "info" }]);
  });
  it("ne tombe pas sans modèle ni plan", () => {
    expect(betraAbgleich(null, null, null).erfasst).toBe(false);
    expect(betraAbgleich(null, null, passend()).erfasst).toBe(true);
  });
});

describe("une Betra qui dit la même chose que le plan", () => {
  const r = betraAbgleich(modell, plan, passend());
  it("ne lève aucun écart", () => {
    expect(r.hinweise).toEqual([]);
    expect(r.nummer).toEqual({ plan: NR, betra: NR, gleich: true });
    expect(r.geltung.ueberdeckung).toBe("ganz");
  });
  it("montre les voies et la comparaison de vitesse à zéro mètre", () => {
    expect(r.gleise.map((g) => [g.gleis, g.planGesperrt, g.betraGesperrt])).toEqual([["agl1", true, true], ["ngl1", false, false], ["ngl2", true, true]]);
    const v = gleisVon(r, "ngl1").vergleiche;
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ quelle: "betra", vKmh: 110, vPlanKmh: 110, differenzM: 0 });
    expect(v[0].asM).toBe(v[0].asPlanM);
  });
});

describe("le numéro", () => {
  it("écriture différente, même numéro", () => {
    expect(betraAbgleich(modell, plan, passend({ nummer: "Betra Nr. b-4711/26" })).nummer.gleich).toBe(true);
  });
  it("autre numéro", () => {
    const r = betraAbgleich(modell, plan, passend({ nummer: "B-4712/26" }));
    expect(von(r, "betra_nummer_weicht_ab")).toEqual({ code: "betra_nummer_weicht_ab", stufe: "abweichung", plan: NR, betra: "B-4712/26" });
  });
  it("numéro non saisi, ou absent du plan", () => {
    expect(codes(betraAbgleich(modell, plan, passend({ nummer: null })))).toEqual(["betra_nummer_nicht_erfasst"]);
    const ohne = siplaModell(schulfall());
    expect(codes(betraAbgleich(ohne, planen(ohne), passend()))).toEqual(["betra_nummer_fehlt_im_plan"]);
  });
});

describe("les validités (plan : 09.03.2026 08:00 → 20.03.2026 17:00)", () => {
  it("la Betra finit avant la fin du plan", () => {
    const r = betraAbgleich(modell, plan, passend({ gueltigBis: "2026-03-18" }));
    expect(r.geltung.ueberdeckung).toBe("teilweise");
    expect(von(r, "plan_geltung_ueber_betra_hinaus")).toMatchObject({ stufe: "abweichung", planBis: "2026-03-20", betraBis: "2026-03-18" });
  });
  it("la même date, mais la Betra commence plus tard dans la journée", () => {
    expect(codes(betraAbgleich(modell, plan, passend({ gueltigVonZeit: "09:00" })))).toContain("plan_geltung_ueber_betra_hinaus");
  });
  it("aucun recouvrement", () => {
    const r = betraAbgleich(modell, plan, passend({ gueltigVon: "2026-04-01", gueltigBis: "2026-04-10", sperrungen: passend().sperrungen }));
    expect(r.geltung.ueberdeckung).toBe("keine");
    expect(codes(r)).toContain("betra_geltung_ohne_ueberdeckung");
  });
  it("validité non saisie, ou à l'envers", () => {
    expect(codes(betraAbgleich(modell, plan, passend({ gueltigBis: null })))).toEqual(["betra_geltung_nicht_erfasst"]);
    expect(codes(betraAbgleich(modell, plan, passend({ gueltigVon: "2026-03-20", gueltigBis: "2026-03-09" })))).toContain("betra_geltung_verkehrt");
  });
});

describe("voies fermées ici, ouvertes là", () => {
  it("le plan compte une voie fermée que la Betra ne ferme pas", () => {
    const r = betraAbgleich(modell, plan, passend({ sperrungen: [passend().sperrungen[0]] }));
    expect(von(r, "plan_gesperrt_betra_nicht")).toMatchObject({ stufe: "abweichung", gleis: "ngl2" });
    expect(codes(r)).not.toContain("betra_gesperrt_plan_nicht");
  });
  it("la Betra ferme une voie que le plan garde ouverte", () => {
    const b = passend({ gleise: [] });
    b.sperrungen.push({ gleis: "9999-2", art: "durchgehend", vonDatum: "2026-03-09", bisDatum: "2026-03-20" });
    const r = betraAbgleich(modell, plan, b);
    expect(von(r, "betra_gesperrt_plan_nicht")).toMatchObject({ gleis: "ngl1" });
  });
  it("une voie à la fois fermée et ouverte dans la Betra", () => {
    const b = passend();
    b.gleise.push({ gleis: "9998-1", vKmh: 80 });
    expect(codes(betraAbgleich(modell, plan, b))).toContain("betra_gleis_gesperrt_und_befahren");
  });
  it("sans aucune Sperrzeit saisie, rien n'est affirmé sur les voies", () => {
    const r = betraAbgleich(modell, plan, passend({ sperrungen: [] }));
    expect(codes(r)).toEqual(["betra_sperrungen_nicht_erfasst"]);
    expect(gleisVon(r, "agl1").betraGesperrt).toBeNull();
  });
  it("une ligne dont la voie n'est pas trouvée, une Sperrzeit incomplète, un genre non dit", () => {
    const b = passend();
    b.sperrungen.push({ gleis: "Gleis 4", art: "taeglich", vonDatum: "2026-03-09", bisDatum: "2026-03-10" });
    b.sperrungen[0] = { ...b.sperrungen[0], bisDatum: null };
    b.sperrungen[1] = { ...b.sperrungen[1], art: null };
    const r = betraAbgleich(modell, plan, b);
    expect(von(r, "betra_gleis_nicht_zugeordnet")).toMatchObject({ betraGleis: "Gleis 4", zeile: 3, was: "sperrung", stufe: "offen" });
    expect(von(r, "betra_sperrzeit_unvollstaendig")).toMatchObject({ zeile: 1 });
    expect(von(r, "betra_sperrart_offen")).toMatchObject({ zeile: 2 });
  });
});

describe("la vitesse, et son effet sur l'Annäherungsstrecke", () => {
  const rechnung = plan.rechnungen.find((x) => x.gleis === "ngl1");
  const w = plan.regelwerk.werte;
  const mit = (v) => annaeherungsstrecke(v, rechnung.fristS, { asVerfahren: w.asVerfahren, stufeKmh: w.stufeKmh, laVerfahren: w.laVerfahren, vOrtKmh: 120, zuschlagM: rechnung.as.zuschlagM || 0 }).meter;

  it("la formule du module, avec la vitesse du plan, redonne la valeur du plan", () => {
    expect(mit(110)).toBe(rechnung.as.meter);
  });
  it("la Betra admet plus vite que le plan : l'approche est trop courte, de tant de mètres", () => {
    const r = betraAbgleich(modell, plan, passend({ gleise: [{ gleis: "9999-2", vKmh: 160 }] }));
    const h = von(r, "plan_v_unter_betra");
    expect(h).toMatchObject({ stufe: "abweichung", gleis: "ngl1", quelle: "betra", vPlanKmh: 110, vKmh: 160, asPlanM: rechnung.as.meter, asM: mit(160) });
    expect(h.differenzM).toBe(mit(160) - rechnung.as.meter);
    expect(h.differenzM).toBeGreaterThan(0);
    expect(betraText(h)).toContain(`${h.differenzM} m zu kurz`);
  });
  it("la Betra admet moins vite : simple information, écart négatif", () => {
    const r = betraAbgleich(modell, plan, passend({ gleise: [{ gleis: "9999-2", vKmh: 60 }] }));
    const h = von(r, "plan_v_ueber_betra");
    expect(h).toMatchObject({ stufe: "info", vKmh: 60 });
    expect(h.differenzM).toBe(mit(60) - rechnung.as.meter);
    expect(h.differenzM).toBeLessThan(0);
  });
  it("le contrôle ne change rien au plan", () => {
    const vorher = JSON.stringify(plan);
    const m0 = JSON.stringify(modell);
    betraAbgleich(modell, plan, passend({ gleise: [{ gleis: "9999-2", vKmh: 160 }] }));
    expect(JSON.stringify(plan)).toBe(vorher);
    expect(JSON.stringify(modell)).toBe(m0);
  });
  it("une vitesse hors de ce que la formule sait calculer ressort ouverte", () => {
    const r = betraAbgleich(modell, plan, passend({ gleise: [{ gleis: "9999-2", vKmh: 900 }] }));
    expect(von(r, "betra_as_nicht_berechenbar")).toMatchObject({ gleis: "ngl1", vKmh: 900 });
    expect(gleisVon(r, "ngl1").vergleiche[0].asM).toBeNull();
  });
  it("le plan réduit la vitesse (110 au lieu de 120) et ni Betra ni La ne le portent", () => {
    const r = betraAbgleich(modell, plan, passend({ gleise: [] }));
    expect(von(r, "plan_v_reduziert_ohne_beleg")).toMatchObject({ stufe: "abweichung", gleis: "ngl1", vPlanKmh: 110, vZulKmh: 120 });
  });

  describe("la La (zone de la voie : km 12,400 à 13,000)", () => {
    const as = rechnung.as.meter / 1000;
    const la = (l) => passend({ gleise: [], langsamfahrstellen: [{ gleis: "9999-2", ...l }] });
    it("couvre la zone et toute l'approche : comparée, sans écart", () => {
      const r = betraAbgleich(modell, plan, la({ kmVon: 12.4 - as, kmBis: 13 + as, vKmh: 110 }));
      expect(r.hinweise).toEqual([]);
      expect(gleisVon(r, "ngl1").vergleiche[0]).toMatchObject({ quelle: "la", vKmh: 110, differenzM: 0 });
    });
    it("couvre la zone mais pas toute l'approche", () => {
      const r = betraAbgleich(modell, plan, la({ kmVon: 12.3, kmBis: 13.1, vKmh: 110 }));
      const h = von(r, "la_deckt_annaeherung_nicht");
      expect(h).toMatchObject({ stufe: "abweichung", gleis: "ngl1", asPlanM: rechnung.as.meter });
      expect(h.fehltM).toBe(rechnung.as.meter - 100);
    });
    it("moins vite que le plan, écrite dans le sens décroissant", () => {
      const r = betraAbgleich(modell, plan, la({ kmVon: 13 + as, kmBis: 12.4 - as, vKmh: 70 }));
      expect(von(r, "plan_v_ueber_betra")).toMatchObject({ quelle: "la", vKmh: 70, asM: mit(70) });
    });
    it("ne couvre qu'une partie de la zone : pas de comparaison", () => {
      const r = betraAbgleich(modell, plan, la({ kmVon: 12.6, kmBis: 13.5, vKmh: 70 }));
      expect(codes(r)).toContain("la_deckt_arbeitsstelle_teilweise");
      expect(codes(r)).toContain("plan_v_reduziert_ohne_beleg");
      expect(gleisVon(r, "ngl1").vergleiche).toEqual([]);
    });
    it("hors de la zone : dans l'approche, ou loin", () => {
      expect(codes(betraAbgleich(modell, plan, la({ kmVon: 13.05, kmBis: 13.2, vKmh: 70 })))).toContain("la_in_annaeherung");
      expect(von(betraAbgleich(modell, plan, la({ kmVon: 40, kmBis: 41, vKmh: 70 })), "la_ausserhalb_arbeitsstelle").stufe).toBe("info");
    });
    it("sans voie, ou incomplète", () => {
      const r = betraAbgleich(modell, plan, passend({ langsamfahrstellen: [{ kmVon: 12, kmBis: 14, vKmh: 70 }, { gleis: "9999-2", kmVon: 12 }] }));
      expect(von(r, "la_ohne_gleis")).toMatchObject({ zeile: 1, stufe: "offen" });
      expect(von(r, "la_unvollstaendig")).toMatchObject({ zeile: 2 });
    });
  });
});

describe("les Schichten dans les Sperrzeiten", () => {
  const b = passend();
  const mit = (schichten) => betraAbgleich(modell, plan, b, { schichten });
  it("un jour couvert, sans heures : contrôlé au jour", () => {
    const r = mit([{ datum: "2026-03-12", baustelle: "Musterstadt" }]);
    expect(r.schichten).toEqual([{ datum: "2026-03-12", baustelle: "Musterstadt", inGeltung: true, inSperrzeit: true, geprueft: "tag" }]);
    expect(r.hinweise).toEqual([]);
  });
  it("accepte aussi le rendu de schichtenZumPlan()", () => {
    expect(mit({ schichten: [{ datum: "2026-03-12" }], hinweise: [] }).schichten).toHaveLength(1);
  });
  it("un jour après la validité et hors de toute Sperrzeit", () => {
    const r = mit([{ datum: "2026-03-25", baustelle: "Musterstadt" }]);
    expect(codes(r)).toEqual(["schicht_ausserhalb_betra_geltung", "schicht_ausserhalb_sperrzeit"]);
    expect(betraText(von(r, "schicht_ausserhalb_sperrzeit"))).toContain("25.03.2026 (Musterstadt)");
  });
  it("avec les heures : une Schicht de nuit tient dans la fenêtre de nuit de la voie de travail", () => {
    const nur = { ...b, sperrungen: [b.sperrungen[0]] };
    const r = betraAbgleich(modell, plan, nur, { schichten: [{ datum: "2026-03-12", beginn: "22:30", ende: "04:30" }] });
    expect(r.schichten[0]).toMatchObject({ inSperrzeit: true, geprueft: "uhrzeit" });
  });
  it("avec les heures : une Schicht qui déborde de la fenêtre", () => {
    const nur = { ...b, sperrungen: [b.sperrungen[0]] };
    const r = betraAbgleich(modell, plan, nur, { schichten: [{ datum: "2026-03-12", beginn: "21:00", ende: "04:30" }] });
    expect(von(r, "schicht_ausserhalb_sperrzeit")).toMatchObject({ teilweise: true, beginn: "21:00", ende: "04:30" });
  });
  it("une fenêtre de nuit commencée la veille touche encore le matin", () => {
    const nur = { ...b, sperrungen: [b.sperrungen[0]] };
    const r = betraAbgleich(modell, plan, nur, { schichten: [{ datum: "2026-03-13", beginn: "00:30", ende: "04:00" }] });
    expect(r.schichten[0].inSperrzeit).toBe(true);
  });
  it("les jours de semaine d'une Sperrung quotidienne comptent (12.03.2026 = jeudi)", () => {
    const nur = { ...b, sperrungen: [{ ...b.sperrungen[0], wochentage: [6, 7] }] };
    const jeudi = betraAbgleich(modell, plan, nur, { schichten: [{ datum: "2026-03-12", beginn: "22:30", ende: "04:30" }] });
    const samedi = betraAbgleich(modell, plan, nur, { schichten: [{ datum: "2026-03-14", beginn: "22:30", ende: "04:30" }] });
    expect(jeudi.schichten[0].inSperrzeit).toBe(false);
    expect(samedi.schichten[0].inSperrzeit).toBe(true);
  });
  it("sans Sperrzeit datée, rien n'est dit des Schichten ; une Schicht sans date reste ouverte", () => {
    const r = betraAbgleich(modell, plan, passend({ sperrungen: [] }), { schichten: [{ datum: "2026-03-12" }, { datum: null }] });
    expect(r.schichten[0].inSperrzeit).toBeNull();
    expect(r.schichten[1]).toMatchObject({ datum: null, inGeltung: null, inSperrzeit: null });
  });
});

describe("chaque code a sa phrase", () => {
  const quelle = (f) => readFileSync(fileURLToPath(new URL(`../${f}`, import.meta.url)), "utf8");
  const gefunden = new Set();
  for (const f of ["betra.js", "betraLesen.js", "betraLesenDb.js", "betraLfLesen.js"]) {
    const s = quelle(f);
    for (const m of s.matchAll(/melde\(\s*"([a-z0-9_]+)"/g)) gefunden.add(m[1]);
    for (const m of s.matchAll(/zweifel\(\s*\w+,\s*"([a-z0-9_]+)"/g)) gefunden.add(m[1]);
    for (const m of s.matchAll(/code:\s*"([a-z0-9_]+)"/g)) gefunden.add(m[1]);
    for (const m of s.matchAll(/\?\s*"([a-z]+_[a-z0-9_]+)"\s*:\s*"([a-z]+_[a-z0-9_]+)"/g)) { gefunden.add(m[1]); gefunden.add(m[2]); }
  }
  it("trouve les codes dans les deux fichiers", () => {
    expect(gefunden.size).toBeGreaterThan(30);
  });
  it("aucun code sans phrase, aucune phrase sans code", () => {
    expect([...gefunden].filter((c) => !(c in BETRA_TEXT))).toEqual([]);
    expect(Object.keys(BETRA_TEXT).filter((c) => !gefunden.has(c))).toEqual([]);
  });
  it("chaque phrase se rend sans valeur, sans « undefined »", () => {
    for (const code of Object.keys(BETRA_TEXT)) {
      const t = betraText({ code });
      expect(t.length).toBeGreaterThan(10);
      expect(t).not.toMatch(/undefined|NaN|null/);
    }
    expect(betraText({ code: "inconnu_ici" })).toBe("inconnu_ici");
  });
});
