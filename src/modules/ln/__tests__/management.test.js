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
  lnBaustellenboxen, boxenArbeitsliste, boxenBilanz, boxKey,
  wochenTage, boxenImZeitraum, kaestenDerWoche, tankbelegeProKasten,
  sakraZiele,
  anrDerBoxen, boxenNachAnr, kaestenImZeitraum, anrDerKaesten, kaestenNachAnr, tankbelegZiele,
  boxenGleicherBaustelle, boxenNachWoche,
  tageImZeitraum,
} from "../management.js";
import { seedeDemoLnManagement, lnManagementRepository, TANKBELEG_ZUORDNUNG_KEY } from "../managementRepository.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } from "../rechnungRepository.js";
import { sGet } from "../../../lib/storage.js";
import { quelleVon } from "../logic.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Semaine test : Kaiserslautern (Mo ohne LN/RE + Ansprechpartner, Di LN+RE
 *  gesetzt), Homburg storniert (exclu), Speyer (LN eingereicht → à prüfen). */
function mkWeek(tag = "13.07-19.07.26", monday = new Date(2026, 6, 13)) {
  const b0 = emptyBlock();
  b0.titles[0] = "Kaiserslautern Hbf"; b0.titles[1] = "Kaiserslautern Hbf";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo", ap: "Hr. Weber · 0170 5551212" };
  b0.days[1] = { ...b0.days[1], uhrzeit: "07:00-17:00", kunde: "InfraGo", ln: "X", re: "X" };
  b0.pers = [mkPers(), mkPers()];
  b0.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "X" };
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
  it("extrait nom + téléphone + mail (les 3 à la fois)", () => {
    const ap = parseAnsprechpartner("Hr. Weber · 0170 5551212 · weber@infrago.de");
    expect(ap.name).toBe("Hr. Weber");
    expect(ap.tel).toBe("0170 5551212");
    expect(ap.mail).toBe("weber@infrago.de");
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
  it("Ansprechpartner appartient à la box : Di (sans ap) hérite de celui de Mo", () => {
    const di = liste.find((e) => e.bi === 0 && e.d === 1);
    expect(di.ap).not.toBe(null);
    expect(di.ap.name).toBe("Hr. Weber"); // hérité du 1er jour renseigné du bloc
  });
});

describe("sakraZiele — écrire au Sakra de la team (Wortlaut §114)", () => {
  it("cible TOUS les Sakra de l'équipe (funktion Sakra), pas le seul désigné", () => {
    const e = { teamFns: [
      { name: "Anna", funktion: "100 SiPo" },
      { name: "Ben", funktion: "150 SA" },
      { name: "Carl", funktion: "SA-UV" },
    ], team: ["Anna", "Ben", "Carl"], sakra: "Ben" };
    const z = sakraZiele(e);
    expect(z.anTeam).toBe(false);
    expect(z.sakras).toEqual(["Ben", "Carl"]);
    expect(z.ziele).toEqual(["Ben", "Carl"]);
  });
  it("aucun Sakra dans l'équipe → fallback ganze Team", () => {
    const e = { teamFns: [
      { name: "Anna", funktion: "100 SiPo" },
      { name: "Dora", funktion: "200 Fahrer" },
    ], team: ["Anna", "Dora"], sakra: "" };
    const z = sakraZiele(e);
    expect(z.anTeam).toBe(true);
    expect(z.sakras).toEqual([]);
    expect(z.ziele).toEqual(["Anna", "Dora"]);
  });
  it("dédoublonne un Sakra présent sur plusieurs jours/lignes", () => {
    const e = { teamFns: [
      { name: "Ben", funktion: "150 SA" },
      { name: "Ben", funktion: "150 SA" },
    ], team: ["Ben"], sakra: "Ben" };
    expect(sakraZiele(e).ziele).toEqual(["Ben"]);
  });
  it("fallback rétrocompatible : teamFns absent mais sakra désigné connu", () => {
    const z = sakraZiele({ sakra: "Ben", team: ["Anna", "Ben"] });
    expect(z.anTeam).toBe(false);
    expect(z.ziele).toEqual(["Ben"]);
  });
  it("entrée réelle de lnManagementListe (Kaiserslautern Mo) → Sakra Ben", () => {
    const mo = lnManagementListe(mkWeek(), lnState, sd).find((e) => e.bi === 0 && e.d === 0);
    const z = sakraZiele(mo);
    expect(z.anTeam).toBe(false);
    expect(z.ziele).toEqual(["Ben"]);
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

// 508/509 : Storniert = aucun Nachweis exigé ; Ausfallschicht (payé OU non) = LN/RE
// TOUJOURS dû (≠ Lohn-zählend). On distingue nachweisPflichtig de zaehlt.
describe("508/509 — Nachweispflicht: Storniert exempté, Ausfall dû", () => {
  function mkWeekAusfall() {
    const b = emptyBlock();
    b.titles[0] = "Ausfall-Bau"; b.titles[1] = "Storno-Bau";
    // Lu : Ausfallschicht unbezahlt (Lohn zählt NICHT, aber LN/RE bleibt Pflicht)
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-17:00", kunde: "InfraGo", status: "Ausfallschicht unbezahlt" };
    // Ma : Storniert (kein Nachweis)
    b.days[1] = { ...b.days[1], uhrzeit: "07:00-17:00", kunde: "InfraGo", status: "Storniert" };
    b.pers = [mkPers()];
    b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    b.pers[0].perDay[1] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    return { tag: TAG, monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
  }
  const liste = lnManagementListe(mkWeekAusfall(), {}, sd);
  const ausfall = liste.find((e) => e.title === "Ausfall-Bau");
  const storno = liste.find((e) => e.title === "Storno-Bau");

  it("Ausfallschicht unbezahlt : nachweisPflichtig ✓ mais zaehlt (Lohn) ✗", () => {
    expect(ausfall.zaehlt).toBe(false);            // ne compte pas pour le Lohn
    expect(ausfall.nachweisPflichtig).toBe(true);  // mais LN/RE reste dû
    expect(ausfall.needsLn).toBe(true);
    expect(ausfall.needsRe).toBe(true);
  });
  it("Storniert : aucun Nachweis exigé", () => {
    expect(storno.nachweisPflichtig).toBe(false);
    expect(storno.needsLn).toBe(false);
    expect(storno.needsRe).toBe(false);
  });
  it("arbeitsliste inclut l'Ausfall (dû) mais pas le Storno", () => {
    const titel = arbeitsliste(liste).map((e) => e.title);
    expect(titel).toContain("Ausfall-Bau");
    expect(titel).not.toContain("Storno-Bau");
  });
});

describe("P4-Korr — lnBaustellenboxen (1 LN par Baustellenbox sur un Leistungszeitraum)", () => {
  const boxen = lnBaustellenboxen(mkWeek(), lnState, sd);
  it("une box par bloc ; Homburg (storniert) non zählend", () => {
    expect(boxen).toHaveLength(3); // Kaiserslautern, Homburg, Speyer
    expect(boxen.find((b) => b.title === "Homburg").zaehlt).toBe(false);
  });
  it("Kaiserslautern = box multi-jours (Mo→Di) avec Vorschlag de Zeitraum", () => {
    const kl = boxen.find((b) => b.title === "Kaiserslautern Hbf");
    expect(kl.vonD).toBe(0);
    expect(kl.bisD).toBe(1);
    expect(kl.anzahlTage).toBe(2);
    expect(kl.vorschlag.tage).toEqual([0, 1]);
    expect(kl.needsLn).toBe(true);       // Mo pas coché → box ohne LN
    expect(kl.sakra).toBe("Ben");
    expect(kl.ap.name).toBe("Hr. Weber");
    expect(kl.key).toBe(boxKey(TAG, 0));
  });
  it("Speyer = box mono-jour avec LN eingereicht (Prüfung en attente)", () => {
    const sp = boxen.find((b) => b.title === "Speyer Bf");
    expect(sp.anzahlTage).toBe(1);
    expect(sp.lnStatus).toBe("eingereicht");
    expect(sp.needsLn).toBe(true);
  });
  it("boxenArbeitsliste = boxes zählendes ohne LN/RE (storniert exclu)", () => {
    const a = boxenArbeitsliste(boxen);
    expect(a.map((b) => b.title).sort()).toEqual(["Kaiserslautern Hbf", "Speyer Bf"]);
    expect(a.some((b) => b.title === "Homburg")).toBe(false);
  });
  it("boxenBilanz compte les boxes zählendes", () => {
    const z = boxenBilanz(boxen);
    expect(z.gesamt).toBe(2);   // Kaiserslautern + Speyer
    expect(z.ohneLn).toBe(2);
    expect(z.komplett).toBe(0);
  });
  it("une box dont tous les jours zählenden portent le haken LN → akzeptiert (Vorschlag déjà couvert)", () => {
    const b0 = emptyBlock();
    b0.titles[0] = "Wörth"; b0.titles[1] = "Wörth";
    b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", ln: "X", re: "X" };
    b0.days[1] = { ...b0.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo", ln: "X", re: "X" };
    const week = { tag: "01.01-07.01.26", monday: new Date(2026, 0, 5).toISOString(), blocks: [b0] };
    const [box] = lnBaustellenboxen(week, {}, sd);
    expect(box.lnStatus).toBe("akzeptiert");
    expect(box.needsLn).toBe(false);
    expect(box.needsRe).toBe(false);
    expect(boxenArbeitsliste([box])).toHaveLength(0);
  });
  it("box rec (Zuordnung confirmée) rend la box akzeptiert même sans haken", () => {
    const week = mkWeek();
    const state = { ...lnState, [boxKey(TAG, 0)]: { typ: "manuell", bestaetigt: true, tage: [0, 1] } };
    const kl = lnBaustellenboxen(week, state, sd).find((b) => b.title === "Kaiserslautern Hbf");
    expect(kl.lnStatus).toBe("akzeptiert");
    expect(kl.needsLn).toBe(false);
    expect(kl.zuordnungTyp).toBe("manuell");
  });
});

describe("Leistungszeitraum multi-Baustelle — wochenTage / boxenImZeitraum / kaestenDerWoche", () => {
  const week = mkWeek();
  it("wochenTage = union triée des jours actifs de tous les blocs (contenu, même storniert)", () => {
    const wt = wochenTage(week);
    // Mo+Di Kaiserslautern, Mi Homburg (a du contenu même storniert), Do Speyer
    expect(wt.map((t) => t.d)).toEqual([0, 1, 2, 3]);
  });
  it("boxenImZeitraum(0,1) = seule Kaiserslautern, entièrement couverte", () => {
    const boxen = lnBaustellenboxen(week, lnState, sd);
    const cov = boxenImZeitraum(boxen, 0, 1);
    expect(cov.map((b) => b.title)).toEqual(["Kaiserslautern Hbf"]);
    expect(cov[0].gedeckteTage).toEqual([0, 1]);
    expect(cov[0].vollGedeckt).toBe(true);
  });
  it("boxenImZeitraum(0,3) couvre Kaiserslautern + Speyer (storniert Homburg exclu)", () => {
    const boxen = lnBaustellenboxen(week, lnState, sd);
    const cov = boxenImZeitraum(boxen, 0, 3);
    expect(cov.map((b) => b.title).sort()).toEqual(["Kaiserslautern Hbf", "Speyer Bf"]);
    expect(cov.some((b) => b.title === "Homburg")).toBe(false);
  });
  it("boxenImZeitraum partiel : bornes qui ne couvrent qu'un jour de la box", () => {
    const boxen = lnBaustellenboxen(week, lnState, sd);
    const cov = boxenImZeitraum(boxen, 1, 1); // seul Di → Kaiserslautern partiellement couvert
    const kl = cov.find((b) => b.title === "Kaiserslautern Hbf");
    expect(kl.gedeckteTage).toEqual([1]);
    expect(kl.vollGedeckt).toBe(false);
  });
  it("kaestenDerWoche = tous les blocs avec contenu (Homburg inclus)", () => {
    const k = kaestenDerWoche(week);
    expect(k.map((x) => x.title)).toEqual(["Kaiserslautern Hbf", "Homburg", "Speyer Bf"]);
    expect(k[0].key).toBe(`${TAG}|0`);
  });
});

// Semaine avec A-Nummern pour les modes « par A-Nummer » (§139).
function mkAnrWeek(tag = "13.07-19.07.26", monday = new Date(2026, 6, 13)) {
  const b0 = emptyBlock();
  b0.titles[0] = "Mo-KL"; b0.titles[1] = "Mo-KL";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-100" };
  b0.days[1] = { ...b0.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-100" };
  const b1 = emptyBlock();
  b1.titles[2] = "Mi-KL";
  b1.days[2] = { ...b1.days[2], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-100" };
  const b2 = emptyBlock();
  b2.titles[4] = "Fr-Speyer";
  b2.days[4] = { ...b2.days[4], uhrzeit: "07:00-15:00", kunde: "Fwd", anr: "A-200" };
  return { tag, monday: monday.toISOString(), blocks: [b0, b1, b2] };
}

describe("LN par A-Nummer — anrDerBoxen / boxenNachAnr (§139)", () => {
  const boxen = lnBaustellenboxen(mkAnrWeek(), {}, sd);
  it("anrDerBoxen = A-Nummern distinctes + nb de boxes", () => {
    const l = anrDerBoxen(boxen);
    expect(l.map((a) => a.anr)).toEqual(["A-100", "A-200"]);
    expect(l.find((a) => a.anr === "A-100").anzahl).toBe(2); // Mo-KL + Mi-KL
  });
  it("boxenNachAnr = boxes portant l'A-Nummer, gedeckteTage + vollGedeckt", () => {
    const cov = boxenNachAnr(boxen, "A-100");
    expect(cov.map((b) => b.title).sort()).toEqual(["Mi-KL", "Mo-KL"]);
    expect(cov.find((b) => b.title === "Mo-KL").gedeckteTage).toEqual([0, 1]);
    expect(cov.find((b) => b.title === "Mo-KL").vollGedeckt).toBe(true);
  });
  it("boxenNachAnr ∩ Zeitraum : A-100 borné à [0,0] → Mo-KL partiel", () => {
    const cov = boxenNachAnr(boxen, "A-100", 0, 0);
    const mo = cov.find((b) => b.title === "Mo-KL");
    expect(mo.gedeckteTage).toEqual([0]);
    expect(mo.vollGedeckt).toBe(false); // Di (1) non couvert
    expect(cov.some((b) => b.title === "Mi-KL")).toBe(false); // Mi hors [0,0]
  });
});

describe("Tankbeleg par Zeitraum & A-Nummer — kaestenImZeitraum / anrDerKaesten / kaestenNachAnr (§131/§139)", () => {
  const week = mkAnrWeek();
  it("kaestenImZeitraum(0,2) = Kästen dont un jour tombe dans [0,2]", () => {
    const k = kaestenImZeitraum(week, 0, 2);
    expect(k.map((x) => x.title).sort()).toEqual(["Mi-KL", "Mo-KL"]);
    expect(k.some((x) => x.title === "Fr-Speyer")).toBe(false);
  });
  it("anrDerKaesten = A-Nummern distinctes des Kästen", () => {
    expect(anrDerKaesten(week).map((a) => a.anr)).toEqual(["A-100", "A-200"]);
  });
  it("kaestenNachAnr = Kästen portant l'A-Nummer (∩ Zeitraum en option)", () => {
    expect(kaestenNachAnr(week, "A-100").map((x) => x.title).sort()).toEqual(["Mi-KL", "Mo-KL"]);
    expect(kaestenNachAnr(week, "A-100", 2, 4).map((x) => x.title)).toEqual(["Mi-KL"]);
  });
});

describe("tankbelegZiele — normalisation legacy 1 Kasten ↔ multi-cibles", () => {
  it("rec legacy { baustelleKey } → une seule cible", () => {
    expect(tankbelegZiele({ baustelleKey: "k1", baustelle: "KL" })).toEqual([{ baustelleKey: "k1", baustelle: "KL" }]);
  });
  it("rec multi { ziele:[…] } → toutes les cibles valides", () => {
    const z = { ziele: [{ baustelleKey: "k1", baustelle: "A" }, { baustelle: "B" }, { baustelleKey: "k2", baustelle: "C" }] };
    expect(tankbelegZiele(z)).toEqual([{ baustelleKey: "k1", baustelle: "A" }, { baustelleKey: "k2", baustelle: "C" }]);
  });
  it("rec vide/absent → aucune cible", () => {
    expect(tankbelegZiele(null)).toEqual([]);
    expect(tankbelegZiele({})).toEqual([]);
  });
});

describe("tankbelegDateien + Zuordnung au Baustellenkasten (§94)", () => {
  const fuelreq = {
    belege: [
      { id: "b1", transaktionId: "t1", dateiId: "d1", belegBetrag: 40, betragGesendet: 50, status: "eingereicht", createdAt: "2026-07-15" },
      { id: "b2", transaktionId: "t2", dateiId: "d2", belegBetrag: 30, betragGesendet: 30, status: "eingereicht", createdAt: "2026-07-16" },
    ],
    transaktionen: [{ id: "t1", anfrageId: "a1" }, { id: "t2", anfrageId: "a2" }],
    anfragen: [{ id: "a1", maId: "ben", zielAdresse: "Kaiserslautern" }, { id: "a2", maId: "ben" }],
  };
  it("attache baustelle/note depuis la map de zuordnung ; zugeordnet=true", () => {
    const z = { b1: { baustelleKey: `${TAG}|0`, baustelle: "Kaiserslautern Hbf", note: "Materialfahrt" } };
    const dl = tankbelegDateien(fuelreq, sd, z);
    const t1 = dl.find((d) => d.belegId === "b1");
    expect(t1.zugeordnet).toBe(true);
    expect(t1.baustelle).toBe("Kaiserslautern Hbf");
    expect(t1.note).toBe("Materialfahrt");
    expect(t1.fahrt).toBe("Kaiserslautern"); // zielAdresse de l'anfrage
    const t2 = dl.find((d) => d.belegId === "b2");
    expect(t2.zugeordnet).toBe(false);
  });
  it("tankbelegeProKasten regroupe plusieurs Tankbelege sur un même Kasten", () => {
    const z = {
      b1: { baustelleKey: `${TAG}|0`, baustelle: "Kaiserslautern Hbf", note: "n1" },
      b2: { baustelleKey: `${TAG}|0`, baustelle: "Kaiserslautern Hbf", note: "n2" },
    };
    const dl = tankbelegDateien(fuelreq, sd, z);
    const groups = tankbelegeProKasten(dl);
    expect(groups).toHaveLength(1);
    expect(groups[0].belege).toHaveLength(2); // 2 Tankbelege sur le même chantier
  });

  it("Tankbeleg multi-cibles (Zeitraum/A-Nr) : ziele multiples → apparaît sous chaque Kasten (§131/§139)", () => {
    const z = { b1: { modus: "zeitraum", note: "Sammel",
      ziele: [{ baustelleKey: `${TAG}|0`, baustelle: "Kaiserslautern Hbf" }, { baustelleKey: `${TAG}|1`, baustelle: "Homburg" }] } };
    const dl = tankbelegDateien(fuelreq, sd, z);
    const t1 = dl.find((d) => d.belegId === "b1");
    expect(t1.zugeordnet).toBe(true);
    expect(t1.ziele).toHaveLength(2);
    expect(t1.modus).toBe("zeitraum");
    expect(t1.baustelle).toBe("Kaiserslautern Hbf"); // 1re cible (compat)
    const groups = tankbelegeProKasten(dl);
    expect(groups.map((g) => g.baustelle).sort()).toEqual(["Homburg", "Kaiserslautern Hbf"]);
    expect(groups.every((g) => g.belege.length === 1)).toBe(true); // même beleg sous 2 Kästen
  });
});

describe("lnManagementRepository.tankbelegMehrfachZuordnen — Tankbeleg → mehrere Kästen (§131/§139)", () => {
  it("écrit un rec multi-cibles (ziele) + modus/anr ; normalisé à la lecture", async () => {
    setDemo(true);
    await lnManagementRepository.tankbelegMehrfachZuordnen({
      belegId: "bz", modus: "anr", anr: "A-100", note: "Sammel A-100",
      ziele: [{ baustelleKey: `${TAG}|0`, baustelle: "Mo-KL" }, { baustelleKey: `${TAG}|1`, baustelle: "Mi-KL" }],
      zrVon: "2026-07-13", zrBis: "2026-07-15", akteur: "LN-Management",
    });
    const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    expect(z.bz.modus).toBe("anr");
    expect(z.bz.anr).toBe("A-100");
    expect(z.bz.ziele).toHaveLength(2);
    expect(tankbelegZiele(z.bz)).toHaveLength(2);
  });
});

describe("lnManagementRepository.tankbelegZuordnen — Tankbeleg → Kasten (+ note)", () => {
  it("écrit la map, attribue baustelle + note, aufheben supprime", async () => {
    setDemo(true);
    await lnManagementRepository.tankbelegZuordnen({ belegId: "bx", baustelleKey: `${TAG}|1`, baustelle: "Homburg", note: "Diesel", akteur: "LN-Management" });
    let z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    expect(z.bx.baustelle).toBe("Homburg");
    expect(z.bx.note).toBe("Diesel");
    await lnManagementRepository.tankbelegAufheben({ belegId: "bx", akteur: "LN-Management", grund: "Banc: Zuordnung falsch" });
    z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    expect(z.bx).toBeUndefined();
  });
});

describe("rechnungRepository.zeitraumZuordnen — Nr à toutes les Baustellen du Zeitraum (§88)", () => {
  it("écrit un audit zeitraum:true par Baustelle + est idempotent au merge", async () => {
    setDemo(true);
    const keys = [`${TAG}|0`, `${TAG}|2`];
    await rechnungRepository.zeitraumZuordnen({ keys, nr: "26030", betrag: 5400, von: "2026-07-13", bis: "2026-07-19",
      baustellen: ["Kaiserslautern Hbf", "Speyer Bf"], akteur: "LN-Management" });
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    expect(z[`${TAG}|0`].nr).toBe("26030");
    expect(z[`${TAG}|0`].zeitraum).toBe(true);
    expect(z[`${TAG}|2`].nr).toBe("26030");
    expect(z[`${TAG}|2`].manuell).toBe(true);
  });

  it("mode A-Nummer : audit avec anr (pas zeitraum:true) par Baustelle (§139)", async () => {
    setDemo(true);
    const keys = [`${TAG}|0`, `${TAG}|1`];
    await rechnungRepository.zeitraumZuordnen({ keys, nr: "26031", betrag: 4200, anr: "A-100",
      baustellen: ["Mo-KL", "Mi-KL"], akteur: "LN-Management" });
    const z = await sGet(RECHNUNG_ZUORDNUNG_KEY, {});
    expect(z[`${TAG}|0`].nr).toBe("26031");
    expect(z[`${TAG}|0`].anr).toBe("A-100");
    expect(z[`${TAG}|0`].zeitraum).toBeUndefined();  // pas un rec Zeitraum
    expect(z[`${TAG}|1`].anr).toBe("A-100");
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

describe("lnManagementRepository.lnHochladen — source (c) : upload direct du LN-Manager", () => {
  it("crée un rec quelle='ln_manager' à la clé cible (à zuordnen par Zeitraum)", async () => {
    setDemo(true);
    const { rec } = await lnManagementRepository.lnHochladen({
      key: lnKey(TAG, 0, 0), fileId: "fx", fname: "ln_direkt.pdf",
      akteur: "LN-Management", baustelle: "Kaiserslautern Hbf",
      von: "2026-07-13", bis: "2026-07-14", tage: [0, 1],
    });
    expect(rec.quelle).toBe("ln_manager");
    expect(quelleVon(rec)).toBe("ln_manager");
    expect(rec.st).toBe("hochgeladen");
    expect(rec.von).toBe("2026-07-13");
    expect(rec.tage).toEqual([0, 1]);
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
    expect(verdacht.quelle).toBe("mitarbeiter"); // source (b)
  });
  it("sème aussi un LN uploadé par le LN-Manager (source c, quelle=ln_manager)", () => {
    setDemo(true);
    const merged = seedeDemoLnManagement([mkWeek()], {});
    const lnm = Object.values(merged).find((r) => r && r.quelle === "ln_manager");
    expect(lnm).toBeDefined();
    expect(lnm.st).toBe("hochgeladen");
  });
  it("idempotent : re-run ne casse pas la map", () => {
    setDemo(true);
    const m1 = seedeDemoLnManagement([mkWeek()], {});
    const m2 = seedeDemoLnManagement([mkWeek()], m1);
    expect(Object.values(m2).filter((r) => r && r.verdachtFalschZugeordnet).length).toBeGreaterThanOrEqual(1);
  });
});

// ============================================================
//  Wortlaut 24.07 (19-FINAL) : « tous les chantiers ayant le MÊME NOM et la
//  MÊME A-NUMMER sur le Einsatzzeitraum programmé, lors de l'upload du
//  Rechnung ou du LN, reçoivent le même LN ou le RE upload. »
//  Défaut couvert : l'attribution groupée ne balayait QUE la semaine affichée
//  (index de jour 0-6) — un chantier sur 2 semaines n'était coché qu'à moitié.
// ============================================================
function mkBoxWeek(tag, monday, titel, anr, tage) {
  const b = emptyBlock();
  tage.forEach((d) => {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-17:00", kunde: "InfraGo", anr };
  });
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  tage.forEach((d) => { b.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" }; });
  return { tag, monday: monday.toISOString(), blocks: [b] };
}

describe("boxenGleicherBaustelle — même nom + même A-Nummer sur le Zeitraum", () => {
  // Même chantier « Speyer Bf » / A-4711 sur DEUX semaines consécutives.
  const w1 = mkBoxWeek("KW30", new Date(2026, 6, 20), "Speyer Bf", "A-4711", [0, 1]);
  const w2 = mkBoxWeek("KW31", new Date(2026, 6, 27), "Speyer Bf", "A-4711", [0]);
  // Même A-Nummer mais AUTRE nom → ne doit PAS être regroupé (décision : les deux).
  const w3 = mkBoxWeek("KW32", new Date(2026, 7, 3), "Homburg", "A-4711", [0]);
  const weeks = [w1, w2, w3];

  it("traverse les semaines : le chantier sur 2 semaines est couvert en entier", () => {
    const r = boxenGleicherBaustelle(weeks, {}, null,
      { titel: "Speyer Bf", anr: "A-4711", von: "2026-07-20", bis: "2026-07-31" });
    expect(r.map((b) => b.tag)).toEqual(["KW30", "KW31"]);   // avant : KW30 seule
    expect(r.every((b) => b.vollGedeckt)).toBe(true);
  });

  it("exige le NOM autant que la A-Nummer", () => {
    const r = boxenGleicherBaustelle(weeks, {}, null,
      { titel: "Speyer Bf", anr: "A-4711", von: "2026-07-20", bis: "2026-08-10" });
    expect(r.map((b) => b.tag)).not.toContain("KW32"); // même A-Nr, autre nom
  });

  it("respecte l'Einsatzzeitraum en vraies DATES", () => {
    const r = boxenGleicherBaustelle(weeks, {}, null,
      { titel: "Speyer Bf", anr: "A-4711", von: "2026-07-27", bis: "2026-07-31" });
    expect(r.map((b) => b.tag)).toEqual(["KW31"]); // la 1re semaine est hors période
  });

  it("comparaison du nom insensible à la casse/aux espaces", () => {
    const r = boxenGleicherBaustelle(weeks, {}, null,
      { titel: "  speyer   bf ", anr: "A-4711", von: null, bis: null });
    expect(r).toHaveLength(2);
  });

  it("sans nom OU sans A-Nummer → aucun regroupement (jamais d'attribution large)", () => {
    expect(boxenGleicherBaustelle(weeks, {}, null, { titel: "Speyer Bf", anr: "" })).toEqual([]);
    expect(boxenGleicherBaustelle(weeks, {}, null, { titel: "", anr: "A-4711" })).toEqual([]);
  });

  it("boxenNachWoche regroupe par semaine (updateWeek n'en touche qu'une)", () => {
    const r = boxenGleicherBaustelle(weeks, {}, null, { titel: "Speyer Bf", anr: "A-4711" });
    const m = boxenNachWoche(r);
    expect([...m.keys()].sort()).toEqual([0, 1]);
    expect(m.get(0)).toHaveLength(1);
  });
});

// ============================================================
//  n°61 (04.08) — « le sakra upload un LN met le zeitraum..s il accepte le
//  prüfung le leistang nachweis est zugeordnet au chantier dan tout sont
//  zeitraum » : les jours du Kasten couverts par le Zeitraum ISO.
// ============================================================
describe("n°61 — tageImZeitraum (acceptation sur tout le Zeitraum)", () => {
  const mkW = () => {
    const b = { titles: ["Speyer Bf","Speyer Bf","Speyer Bf","","","",""],
      days: Array(7).fill(null).map(() => ({})), pers: [], mat: [] };
    b.days[0] = { uhrzeit: "07:00-15:00" };                       // Mo 03.08
    b.days[1] = { uhrzeit: "07:00-15:00" };                       // Di 04.08
    b.days[2] = { uhrzeit: "07:00-15:00", status: "Storniert" };  // Mi storniert
    b.days[3] = { uhrzeit: "07:00-15:00" };                       // Do 06.08
    return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
  };
  it("couvre les jours zählenden du Zeitraum, saute le Storniert", () => {
    expect(tageImZeitraum(mkW(), 0, "2026-08-03", "2026-08-06"),
      "Mo+Di+Do — le Mi storniert n'exige aucun Nachweis").toEqual([0, 1, 3]);
  });
  it("bornes inversées tolérées ; hors semaine / bloc absent → []", () => {
    expect(tageImZeitraum(mkW(), 0, "2026-08-06", "2026-08-03")).toEqual([0, 1, 3]);
    expect(tageImZeitraum(mkW(), 0, "2026-09-01", "2026-09-05")).toEqual([]);
    expect(tageImZeitraum(mkW(), 9, "2026-08-03", "2026-08-06")).toEqual([]);
    expect(tageImZeitraum(null, 0, "2026-08-03", "2026-08-06")).toEqual([]);
  });
});
