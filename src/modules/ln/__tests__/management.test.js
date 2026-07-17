// Tests du module ln — côté LN-Management (P4) : motifs de rejet, parsing
// Ansprechpartner (tel:/mailto:), file « ohne LN/RE », bilan, re-Zuordnung,
// qualité par Sakra, Tankbelege reçus, seed démo (re-Zuordnung).
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { setDemo } from "../../../lib/storage.js";
import { lnKey } from "../logic.js";
import {
  ABLEHNUNG_GRUENDE, grundLabel, parseAnsprechpartner, telHref, mailHref,
  lnManagementListe, arbeitsliste, pruefliste, mgmtBilanz, reZuordnungZiele,
  sakraQualitaet, tankbelegDateien,
} from "../management.js";
import { seedeDemoLnManagement } from "../managementRepository.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Semaine test : Kaiserslautern (Mo ohne LN/RE + Ansprechpartner, Di LN+RE
 *  gesetzt), Homburg storniert (exclu), Speyer (LN eingereicht → à prüfen). */
function mkWeek(tag = "13.07-19.07.26", monday = new Date(2026, 6, 13)) {
  const b0 = emptyBlock();
  b0.titles[0] = "Kaiserslautern Hbf"; b0.titles[1] = "Kaiserslautern Hbf";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo", ap: "Hr. Weber · 0170 5551212" };
  b0.days[1] = { ...b0.days[1], uhrzeit: "07:00-17:00", kunde: "InfraGo", ln: "X", re: "X" };
  b0.pers = [mkPers(), mkPers()];
  b0.pers[0].perDay[0] = { funktion: "100 SiPO", gemeldet: "Anna", abgerechnet: "", auto: "X" };
  b0.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b0.pers[1].perDay[1] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  const b1 = emptyBlock();
  b1.titles[2] = "Homburg";
  b1.days[2] = { ...b1.days[2], uhrzeit: "08:00-16:00", kunde: "Fwd", status: "Storniert" };
  b1.pers = [mkPers()];
  b1.pers[0].perDay[2] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  const b2 = emptyBlock();
  b2.titles[3] = "Speyer Bf";
  b2.days[3] = { ...b2.days[3], uhrzeit: "09:00-17:00", kunde: "Fwd", ap: "Fr. Kaiser · fk@fwd.de" };
  b2.pers = [mkPers()];
  b2.pers[0].perDay[3] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  return { tag, monday: monday.toISOString(), blocks: [b0, b1, b2] };
}
const TAG = "13.07-19.07.26";
const sd = { mitarbeiter: [
  { id: "ben", name: "Ben", tel: "491701112233", email: "ben@josan.app", sprache: "de" },
  { id: "anna", name: "Anna", tel: "", email: "", sprache: "de" },
] };
// LN eingereicht sur Speyer (à prüfer)
const lnState = { [lnKey(TAG, 2, 3)]: { st: "hochgeladen", wer: "Ben", fileId: "f1", fname: "ln_speyer.jpg" } };

describe("ABLEHNUNG_GRUENDE / grundLabel", () => {
  it("catalogue standardisé + libellé, fallback = id", () => {
    expect(ABLEHNUNG_GRUENDE.length).toBeGreaterThanOrEqual(5);
    expect(grundLabel("unleserlich")).toMatch(/Unleserlich/);
    expect(grundLabel("xyz")).toBe("xyz");
  });
});

describe("parseAnsprechpartner + tel:/mailto:", () => {
  it("extrait nom + téléphone", () => {
    const ap = parseAnsprechpartner("Hr. Weber · 0170 5551212");
    expect(ap.name).toBe("Hr. Weber");
    expect(ap.tel).toBe("0170 5551212");
    expect(ap.mail).toBe("");
  });
  it("extrait nom + email", () => {
    const ap = parseAnsprechpartner("Fr. Kaiser · fk@fwd.de");
    expect(ap.name).toBe("Fr. Kaiser");
    expect(ap.mail).toBe("fk@fwd.de");
    expect(ap.tel).toBe("");
  });
  it("chaîne vide → null", () => { expect(parseAnsprechpartner("")).toBe(null); });
  it("liens tel:/mailto: normalisés", () => {
    expect(telHref("0170 5551212")).toBe("tel:01705551212");
    expect(telHref("+49 170 111-22")).toBe("tel:+4917011122");
    expect(mailHref("fk@fwd.de")).toBe("mailto:fk@fwd.de");
    expect(telHref("")).toBe("");
  });
});

describe("lnManagementListe — file ohne LN/RE + statut dérivé", () => {
  const liste = lnManagementListe(mkWeek(), lnState, sd);
  it("une entrée par Baustellen-Tag réel (storniert inclus mais marqué)", () => {
    expect(liste).toHaveLength(4); // Mo, Di, Homburg(storniert), Speyer
    expect(liste.find((e) => e.title === "Homburg").zaehlt).toBe(false);
  });
  it("trie « à prüfer d'abord » (eingereicht en tête)", () => {
    expect(liste[0].title).toBe("Speyer Bf");
    expect(liste[0].lnStatus).toBe("eingereicht");
  });
  it("Kaiserslautern Mo : ohne LN + ohne RE, Sakra + Ansprechpartner", () => {
    const mo = liste.find((e) => e.bi === 0 && e.d === 0);
    expect(mo.needsLn).toBe(true);
    expect(mo.needsRe).toBe(true);
    expect(mo.sakra).toBe("Ben");
    expect(mo.sakraTel).toBe("491701112233");
    expect(mo.ap.name).toBe("Hr. Weber");
  });
  it("Kaiserslautern Di : LN + RE gesetzt → komplett", () => {
    const di = liste.find((e) => e.bi === 0 && e.d === 1);
    expect(di.lnStatus).toBe("akzeptiert");
    expect(di.needsLn).toBe(false);
    expect(di.needsRe).toBe(false);
  });
});

describe("arbeitsliste / pruefliste / mgmtBilanz", () => {
  const liste = lnManagementListe(mkWeek(), lnState, sd);
  it("arbeitsliste = zählende avec LN et/ou RE manquant (storniert exclu)", () => {
    const a = arbeitsliste(liste);
    expect(a).toHaveLength(2); // Speyer (eingereicht) + Kaiserslautern Mo
    expect(a.every((e) => e.zaehlt)).toBe(true);
    expect(a.some((e) => e.title === "Homburg")).toBe(false);
  });
  it("pruefliste = LN eingereicht", () => {
    expect(pruefliste(liste).map((e) => e.title)).toEqual(["Speyer Bf"]);
  });
  it("bilan compte ohneLn/ohneRe/zuPruefen/komplett (storniert hors gesamt)", () => {
    const b = mgmtBilanz(liste);
    expect(b.gesamt).toBe(3);
    expect(b.ohneLn).toBe(2);   // Mo + Speyer
    expect(b.ohneRe).toBe(2);   // Mo + Speyer (Di a RE)
    expect(b.zuPruefen).toBe(1); // Speyer
    expect(b.komplett).toBe(1);  // Di
    expect(b.offen).toBe(4);
  });
});

describe("reZuordnungZiele — un LN mal affecté → bon chantier", () => {
  it("liste les autres Baustellen-Tage zählenden de la semaine", () => {
    const week = mkWeek();
    const liste = lnManagementListe(week, lnState, sd);
    const speyer = liste.find((e) => e.title === "Speyer Bf");
    const ziele = reZuordnungZiele(week, speyer, lnState, sd);
    expect(ziele.some((z) => z.title === "Kaiserslautern Hbf")).toBe(true);
    expect(ziele.some((z) => z.title === "Homburg")).toBe(false); // storniert exclu
    expect(ziele.some((z) => z.bi === speyer.bi && z.d === speyer.d)).toBe(false); // pas lui-même
  });
});

describe("sakraQualitaet — taux de rejet par Sakra", () => {
  it("agrège akzeptiert/abgelehnt/eingereicht et calcule l'Ablehnquote", () => {
    const lnQ = {
      [lnKey(TAG, 0, 0)]: { st: "abgelehnt", motiv: "unleserlich" }, // Mo Ben
      [lnKey(TAG, 2, 3)]: { st: "geprueft" },                        // Speyer Ben
      // Di Ben : haken plan → akzeptiert
    };
    const q = sakraQualitaet({ weeks: [mkWeek()] }, lnQ);
    const ben = q.find((s) => s.name === "Ben");
    expect(ben.gesamt).toBe(3);       // Mo, Di, Speyer (Homburg storniert exclu)
    expect(ben.abgelehnt).toBe(1);
    expect(ben.akzeptiert).toBe(2);   // Di (planX) + Speyer (geprueft)
    expect(ben.ablehnQuote).toBeCloseTo(1 / 3, 5);
  });
});

describe("tankbelegDateien — Tankbelege reçus par le LN-Management", () => {
  it("joint beleg → MA, ne garde que ceux avec fichier", () => {
    const fuelreq = {
      belege: [
        { id: "b1", transaktionId: "t1", dateiId: "d1", belegBetrag: 40, betragGesendet: 50, status: "eingereicht", createdAt: "2026-07-15" },
        { id: "b2", transaktionId: "t2", dateiId: null, belegBetrag: 30, betragGesendet: 30, status: "fehlt", createdAt: "2026-07-14" },
      ],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 50 }],
      anfragen: [{ id: "a1", maId: "ben", name: "Ben" }],
    };
    const dl = tankbelegDateien(fuelreq, sd);
    expect(dl).toHaveLength(1);
    expect(dl[0].maName).toBe("Ben");
    expect(dl[0].belegBetrag).toBe(40);
  });
  it("fuelreq vide → liste vide", () => {
    expect(tankbelegDateien(null, sd)).toEqual([]);
    expect(tankbelegDateien({}, sd)).toEqual([]);
  });
});

describe("seedeDemoLnManagement — recette re-Zuordnung, non destructif", () => {
  it("pose un LN eingereicht soupçonné mal zugeordnet, préserve l'existant", () => {
    setDemo(true); // écritures state:ln en mémoire (MEM)
    const basis = { "AUTRE|9|9": { st: "geprueft", wer: "X" } };
    const merged = seedeDemoLnManagement([mkWeek()], basis);
    expect(merged["AUTRE|9|9"]).toBeDefined(); // existant préservé
    const verdacht = Object.values(merged).find((r) => r && r.verdachtFalschZugeordnet);
    expect(verdacht).toBeDefined();
    expect(verdacht.st).toBe("hochgeladen");
  });
  it("idempotent : re-run ne casse pas la map", () => {
    setDemo(true);
    const m1 = seedeDemoLnManagement([mkWeek()], {});
    const m2 = seedeDemoLnManagement([mkWeek()], m1);
    expect(Object.values(m2).filter((r) => r && r.verdachtFalschZugeordnet).length).toBeGreaterThanOrEqual(1);
  });
});
