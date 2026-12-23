// ============================================================
//  audit2 restes R5 (10.11.2026) · métier U1 — DÉCISION DU COORDINATEUR :
//  AU 1er AVRIL, SEULE LA PART NON CONSOMMÉE DU REPORT MEURT.
//
//  Le cahier : « les jours de congé RESTANTS de l'année précédente sont
//  remis à zéro ». Le code retirait le report ENTIER : Anspruch 24,
//  Übertrag 5, cinq jours pris en février → Rest 24 le 31.03, 19 le 01.04.
//  Le salarié perdait cinq jours qu'il avait DÉJÀ pris sur son report.
//
//  La règle : rest = anspruch + min(übertrag, jours du registre daté pris
//  AVANT le 01.04, genommen) − genommen. Sans registre daté (genommen saisi
//  à la main, dates inconnues) : le comportement d'avant, sans deviner — le
//  banc agenten-widerlegt-r04-uebertrag (« 30 / 5 pris / 4 de report → 25 »)
//  reste vrai, il ne dit pas quand les jours ont été pris.
//
//  Le registre est écrit par la VRAIE porte (`urlaubVerbuchen`).
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { urlaubRest, urlaubRestAnzeige, uebertragWirksam, uebertragGueltig } from "../logic.js";

const AM = (iso) => new Date(iso + "T09:00:00");
const konto = () => MEM[VERWALTUNG_KEY].urlaubKonto.m1;
const stelle = async (start, buchungen) => {
  await verwaltungRepository.urlaubSpeichern("m1", { jahr: 2026, ...start }, "Verwaltung");
  let i = 0;
  for (const [von, bis] of buchungen) await verwaltungRepository.urlaubVerbuchen({ maId: "m1", antragId: "u" + (++i), von, bis, akteur: "Verwaltung", feiertage: [] });
  return konto();
};

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("R5 — le report consommé avant le 01.04 reste acquis", () => {
  it("① l'exemple de l'audit : 24 / 5, cinq jours pris en février → 24 le 31.03 ET le 01.04 (avant : 19)", async () => {
    const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-02-02", "2026-02-06"]]);
    expect(k.genommen).toBe(5);
    expect(urlaubRest(k, AM("2026-03-31"))).toBe(24);
    expect(urlaubRest(k, AM("2026-04-01"))).toBe(24);
    expect(urlaubRest(k, AM("2026-12-31"))).toBe(24);
    expect(uebertragGueltig(k, AM("2026-04-01")), "le report, lui, est bien échu").toBe(false);
    expect(uebertragWirksam(k, AM("2026-04-01"))).toBe(5);
  });

  it("② jours pris APRÈS le 01.04 : le report inutilisé meurt en entier — inchangé", async () => {
    const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-04-13", "2026-04-17"]]);
    expect(urlaubRest(k, AM("2026-03-31"))).toBe(24);   // 24 + 5 − 5 (déjà réservés)
    expect(urlaubRest(k, AM("2026-04-01"))).toBe(19);   // 24 + 0 − 5
    expect(uebertragWirksam(k, AM("2026-04-01"))).toBe(0);
  });

  it("③ à cheval 30.03.–02.04. (4 jours, 2 avant le 01.04) : 2 jours du report restent acquis, 3 meurent (avant : 20)", async () => {
    const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-03-30", "2026-04-02"]]);
    expect(k.genommen).toBe(4);
    expect(urlaubRest(k, AM("2026-03-31"))).toBe(25);
    expect(uebertragWirksam(k, AM("2026-04-01"))).toBe(2);
    expect(urlaubRest(k, AM("2026-04-01"))).toBe(22);
  });

  it("④ plus de jours pris avant le 01.04 que de report : tout le report reste acquis, pas davantage (avant : 16)", async () => {
    const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-02-02", "2026-02-06"], ["2026-03-02", "2026-03-04"]]);
    expect(k.genommen).toBe(8);
    expect(urlaubRest(k, AM("2026-03-31"))).toBe(21);
    expect(urlaubRest(k, AM("2026-04-01"))).toBe(21);
  });

  it("⑤ moins de jours pris avant le 01.04 que de report : la part non prise meurt (3 pris, 2 tombent)", async () => {
    const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-02-02", "2026-02-04"]]);
    expect(urlaubRest(k, AM("2026-03-31"))).toBe(26);
    expect(urlaubRest(k, AM("2026-04-01"))).toBe(24);
    expect(uebertragWirksam(k, AM("2026-04-01"))).toBe(3);
  });

  it("⑥ le solde n'augmente JAMAIS au 01.04, et ne dépasse jamais l'Anspruch une fois le report échu", async () => {
    for (const b of [[["2026-01-05", "2026-01-30"]], [["2026-02-02", "2026-02-03"], ["2026-05-04", "2026-05-08"]], []]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, b);
      expect(urlaubRest(k, AM("2026-04-01"))).toBeLessThanOrEqual(urlaubRest(k, AM("2026-03-31")));
      expect(urlaubRest(k, AM("2026-04-01"))).toBeLessThanOrEqual(24);
    }
  });
});

describe("R5 — là où l'on ne sait pas quand les jours ont été pris : comme avant", () => {
  it("⑦ genommen saisi à la main, sans registre daté : le report entier meurt", () => {
    const k = { jahr: 2026, anspruch: 24, genommen: 5, uebertrag: 5 };
    expect(urlaubRest(k, AM("2026-03-31"))).toBe(24);
    expect(urlaubRest(k, AM("2026-04-01"))).toBe(19);
    expect(uebertragWirksam(k, AM("2026-04-01"))).toBe(0);
    // le banc figé du 30.03 (R04) : 30 / 5 pris / 4 de report
    const R04 = { anspruch: 30, genommen: 5, uebertrag: 4, jahr: 2026 };
    expect(urlaubRest(R04, AM("2026-04-01"), 30)).toBe(25);
    expect(urlaubRest(R04, AM("2027-01-02"), 30)).toBe(25);
  });

  it("⑧ un registre SANS date exploitable (ancienne entrée `{ tage: 5 }`) ne compte pas", () => {
    const k = { jahr: 2026, anspruch: 24, genommen: 5, uebertrag: 5, gebuchteAntraege: { a1: { tage: 5 } } };
    expect(urlaubRest(k, AM("2026-04-01"))).toBe(19);
  });

  it("⑨ un compte resté sur l'année d'avant (2026 relu en 2027) : rien n'est deviné", async () => {
    const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-02-02", "2026-02-06"]]);
    expect(urlaubRest(k, AM("2027-01-02"))).toBe(19);
    expect(uebertragWirksam(k, AM("2027-01-02"))).toBe(0);
  });

  it("⑩ genommen corrigé à la main SOUS le registre : jamais plus de report que de jours comptés", async () => {
    const k = { ...(await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-02-02", "2026-02-06"]])), genommen: 2 };
    expect(uebertragWirksam(k, AM("2026-04-01"))).toBe(2);
    expect(urlaubRest(k, AM("2026-04-01"))).toBe(24);
  });

  it("⑪ sans report, ou report nul / invalide : rien ne change", () => {
    for (const u of [undefined, null, 0, "", "abc"]) {
      const k = { jahr: 2026, anspruch: 24, genommen: 5, uebertrag: u, gebuchteAntraege: { a: { tage: 5, tageListe: ["2026-02-02", "2026-02-03", "2026-02-04", "2026-02-05", "2026-02-06"] } } };
      expect(uebertragWirksam(k, AM("2026-04-01")), String(u)).toBe(0);
      expect(urlaubRest(k, AM("2026-04-01")), String(u)).toBe(19);
      expect(urlaubRest(k, AM("2026-03-31")), String(u)).toBe(19);
    }
    // C2 23.12.2026 (décision du 30.11 : le négatif reste permis) : un congé pris en avance compte, et n'expire pas au 01.04.
    const minus = { jahr: 2026, anspruch: 24, genommen: 5, uebertrag: -3 };
    expect([uebertragWirksam(minus, AM("2026-04-01")), urlaubRest(minus, AM("2026-04-01"))]).toEqual([-3, 16]);
  });
});

describe("R5 — avec la décision du Nachweis (n°235) et à l'écran", () => {
  it("⑫ un jour d'Urlaub de février repris par un Krank n'a consommé ni le compte ni le report", async () => {
    const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-02-02", "2026-02-06"]]);
    const belegt = { "2026-02-02": "Urlaub", "2026-02-03": "Krank", "2026-02-04": "Krank", "2026-02-05": "Krank", "2026-02-06": "Urlaub" };
    expect(uebertragWirksam(k, AM("2026-04-01"), belegt)).toBe(2);
    expect(urlaubRest(k, AM("2026-03-31"), null, belegt)).toBe(27);   // 24 + 5 − 2
    expect(urlaubRest(k, AM("2026-04-01"), null, belegt)).toBe(24);   // 24 + 2 − 2
  });

  it("⑬ `urlaubRestAnzeige` (tous les écrans, l'accord d'un Urlaub) raconte la même histoire", async () => {
    const k = await stelle({ anspruch: 24, genommen: 0, uebertrag: 5 }, [["2026-02-02", "2026-02-06"]]);
    expect(urlaubRestAnzeige(k, AM("2026-04-01"), 24)).toEqual({ wert: 24, unbekannt: false });
    expect(urlaubRestAnzeige({ ...k, anspruch: "" }, AM("2026-04-01"), 24).wert, "Anspruch dérivé du contrat").toBe(24);
  });

  it("⑭ les deux écrans montrent le report qui COMPTE : Anspruch + Übertrag − Genommen = Rest sur la même ligne", () => {
    const vw = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(vw).toContain("const uebWirk = uebertragWirksam(k, now, belegt); const uebTot = Math.max(0, (+k.uebertrag > 0 ? +k.uebertrag : 0) - uebWirk);");
    expect(vw).toContain('data-anker="urlaub-uebertrag">{uebWirk}');
    expect(vw).toContain('{uebGueltig ? tt("gültig") : uebTot ? tt("verfallen") : tt("verbraucht")}');
    expect(vw).toContain('{(uebTot > 0 && !uebGueltig) && <div className="fns" data-testid="urlaub-uebertrag-verfallen">');
    const st = readFileSync(new URL("../../maDesign2/stunden/Stunden.jsx", import.meta.url), "utf8");
    expect(st).toContain("const uebertrag = uebertragWirksam(konto, now, belegtU);");
    expect(st).not.toContain("uebertragGueltig(konto, now) ? (+konto.uebertrag || 0) : 0");
    const logic = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
    expect(logic).toContain("  const uebertrag = uebertragWirksam(k, now, belegtDurch);");
    expect(logic, "une seule règle : plus de calcul du report à côté").not.toContain("uebertragGueltig(k, now) ? (+k.uebertrag || 0) : 0");
  });
});
