// ============================================================
//  URGENCE KW44 (24.10.2026, relève de la fenêtre KW44) — DEUX INCOHÉRENCES
//  MESURÉES SUR LE FLUX « planifier sans notification, puis Plan senden ».
//
//  ① LA SEMAINE S'OUVRAIT AU MITARBEITER UN JOUR TROP TÔT, SANS AUCUN ENVOI.
//     `schichtFreigegeben` découpait la CHAÎNE de `monday` :
//       `String(monday).slice(0, 10) <= h`
//     Or la maison stocke `monday` en UTC (`packWeek`, lib/woche.js :
//     `revDate(monday).toISOString()`), donc le lundi 00:00 de Berlin y
//     devient la VEILLE. Mesuré contre la production :
//       KW43 `19.10-25.10.26` → « 2026-10-18T22:00:00.000Z » (la sauvegarde
//         prod du 16.10 porte cette valeur exacte) → découpe « 2026-10-18 »,
//         un DIMANCHE ;
//       KW44 `26.10-01.11.26` → « 2026-10-25T23:00:00.000Z » (CET, l'heure
//         d'été finit le 25.10) → découpe « 2026-10-25 », un DIMANCHE.
//     Conséquence : dès le dimanche, tout Mitarbeiter voyait ses Schichten —
//     plan, Bestätigung, réveil .ics, chat — SANS que « Plan senden » ait
//     été cliqué. C'est l'inverse du quatrième ordre du 24.10.
//     L'AUTRE MOITIÉ DU MÊME DÉFAUT : le défaut de `heute` était
//     `new Date().toISOString().slice(0, 10)`, le jour UTC — l'étalon n°252
//     (lib/dates.js) le refuse mot pour mot, et entre 00:00 et 02:00 Berlin
//     il rend la veille. Corriger `monday` SEUL aurait fermé la semaine
//     pendant la première heure de son propre lundi.
//     LA RÈGLE : les DEUX côtés se lisent sur l'horloge de Berlin —
//     `berlinTag(monday)` (lib/dates.js, « le jour calendaire de Berlin
//     auquel un INSTANT appartient ») et `heuteIso()` (= `berlinTag(now)`,
//     l'étalon n°252). Pas `isoDay(dayDate(monday, 0))` : la maison a REFUSÉ
//     le 16.10 de faire nommer Berlin à `isoDay`, parce qu'elle sert aussi
//     des bornes construites en LOCAL (dates.js:95-112) ; `monday` stocké
//     est un instant, et `berlinTag` est l'autorité des instants. Ce banc
//     est donc vert sous TZ=Europe/Berlin, TZ=UTC et TZ=America/Los_Angeles.
//
//  ② « ALLE EINGEPLANTEN HABEN DEN PLAN ERHALTEN » POUVAIT ÊTRE FAUX.
//     `planSendenLage` rend `alle` ET `mitFiche` ; la ligne n'affichait que
//     `mitFiche`. Les eingeplante SANS fiche Mitarbeiter — ceux que l'import
//     du classeur laisse sans dossier — n'étaient dits nulle part, ne
//     recevaient rien, et la ligne affirmait pourtant que tout le monde avait
//     reçu. La ligne les dit maintenant, en toutes lettres, et la phrase
//     absolue est réservée au cas où il n'en reste aucun.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { schichtFreigegeben, weltFuerMa } from "../planSenden.js";
import { emptyBlock } from "../../../lib/woche.js";
import { wKey } from "../../bestaetigung/logic.js";
import { berlinTag, heuteIso, berlinTagPlus } from "../../../lib/dates.js";
import PlanSendenZeile from "../components/PlanSendenKnopf.jsx";

//  Les deux semaines, dans la forme EXACTE que la base porte.
const KW44 = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z" };
const KW43 = { tag: "19.10-25.10.26", monday: "2026-10-18T22:00:00.000Z" };
const frei = (w, heute, waState = {}) =>
  schichtFreigegeben({ tag: w.tag, monday: w.monday, name: "Anna Muster", waState, heute });

describe("① la semaine à venir ne s'ouvre QU'À SON LUNDI DE BERLIN (urgence KW44)", () => {
  afterEach(() => { vi.useRealTimers(); });

  it("KW44 : le dimanche 25.10, rien n'est ouvert sans envoi — le lundi 26.10, oui", () => {
    expect(frei(KW44, "2026-10-25")).toBe(false);
    expect(frei(KW44, "2026-10-26")).toBe(true);
    expect(frei(KW44, "2026-10-27")).toBe(true);
  });
  it("KW43 (bascule d'heure d'été : CEST) : dimanche 18.10 fermé, lundi 19.10 ouvert", () => {
    expect(frei(KW43, "2026-10-18")).toBe(false);
    expect(frei(KW43, "2026-10-19")).toBe(true);
  });
  it("l'envoi ouvre la semaine même avant son lundi — c'est tout le sens de Plan senden", () => {
    expect(frei(KW44, "2026-10-24", { [wKey(KW44.tag, "Anna Muster")]: "2026-10-24T10:41:00.000Z" })).toBe(true);
  });
  it("la forme DATE SEULE continue de se lire (les bancs du hotfix la portent)", () => {
    expect(frei({ tag: KW44.tag, monday: "2026-10-26" }, "2026-10-25")).toBe(false);
    expect(frei({ tag: KW44.tag, monday: "2026-10-26" }, "2026-10-26")).toBe(true);
  });
  it("sans `monday`, rien n'est caché (inchangé) ; une semaine passée reste visible", () => {
    expect(frei({ tag: KW44.tag, monday: null }, "2026-10-25")).toBe(true);
    expect(frei(KW43, "2026-10-24")).toBe(true);
  });
  it("le défaut de `heute` est le jour de BERLIN, pas UTC : à 00:30 le lundi, la semaine EST ouverte", () => {
    //  2026-10-25T23:30:00Z = lundi 26.10 à 00:30 à Berlin (CET). Le jour UTC
    //  y est encore le dimanche : c'est la garde contre une correction à
    //  moitié posée (monday corrigé, `heute` laissé en UTC), qui fermerait la
    //  semaine pendant la première heure de son propre lundi.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-25T23:30:00.000Z"));
    expect(berlinTag(new Date())).toBe("2026-10-26");
    expect(new Date().toISOString().slice(0, 10)).toBe("2026-10-25");   //  le jour UTC, refusé par n°252
    expect(schichtFreigegeben({ tag: KW44.tag, monday: KW44.monday, name: "Anna Muster", waState: {} })).toBe(true);
    vi.setSystemTime(new Date("2026-10-25T21:00:00.000Z"));             //  dimanche 23:00 à Berlin
    expect(schichtFreigegeben({ tag: KW44.tag, monday: KW44.monday, name: "Anna Muster", waState: {} })).toBe(false);
  });
  it("les deux côtés de la comparaison nomment Berlin, jamais le fuseau de la machine", () => {
    const src = readFileSync(new URL("../planSenden.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/String\(monday\)\.slice\(0, 10\)/);
    expect(src).not.toMatch(/new Date\(\)\.toISOString\(\)\.slice\(0, 10\)/);
    expect(src).toMatch(/berlinTag\(monday\)/);
  });
  //  24.10.2026, CINQUIÈME ORDRE DE WILFRID (greffe-planstille 60e28611c) — CE
  //  CAS AFFIRMAIT L'INVERSE, ET IL A EU RAISON DE DEVENIR ROUGE.
  //  Il mesurait que le portail CACHE la semaine non envoyée. Wilfrid a depuis
  //  séparé les trois choses que son quatrième ordre nommait d'un souffle : la
  //  NAVIGATION est rétablie (il voit sa semaine à venir, envoyée ou non), la
  //  BESTÄTIGUNG reste fermée jusqu'au clic, la cloche reste muette.
  //  `weltFuerMa` rend donc le monde TEL QUEL, et `schichtFreigegeben` reste
  //  l'autorité UNIQUE du « cette semaine lui a-t-elle été envoyée ? ».
  //  L'assertion suit la règle là où elle vit maintenant — c'est la MÊME
  //  frontière de jour qui est mesurée, et c'est là que vit la correction Ⓐ.
  it("le portail NAVIGUE (ordre du 24.10), et c'est schichtFreigegeben qui garde la Bestätigung", () => {
    const b = emptyBlock();
    b.titles = Array(7).fill("Mannheim Bf");
    b.days[0] = { ...b.days[0], uhrzeit: "21:00-05:00", kunde: "Infrago", anr: "A782963" };
    b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    b.pers[0].perDay[0] = { funktion: "300 SAS", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
    const data = { weeks: [{ ...KW44, blocks: [b] }] };
    //  La navigation : le dimanche comme le lundi, il voit sa semaine.
    for (const tag of ["2026-10-25", "2026-10-26"]) {
      const monde = weltFuerMa(data, "Anna Muster", {}, tag);
      expect(monde.weeks[0].blocks[0].pers[0].perDay[0].gemeldet).toBe("Anna Muster");
    }
    //  Mais la porte, elle, tient la frontière du jour — et c'est elle que la
    //  Bestätigung interroge : fermée le dimanche, ouverte le lundi. Sans la
    //  correction Ⓐ, le dimanche répondait déjà « envoyée ».
    expect(frei(KW44, "2026-10-25")).toBe(false);
    expect(frei(KW44, "2026-10-26")).toBe(true);
    //  Et l'envoi l'ouvre avant son lundi, comme toujours.
    expect(frei(KW44, "2026-10-24", { [wKey(KW44.tag, "Anna Muster")]: "2026-10-24T10:41:00.000Z" })).toBe(true);
  });
  it("berlinTagPlus et heuteIso restent les autorités citées (aucun calcul de fuseau à la main)", () => {
    expect(heuteIso()).toBe(berlinTag(new Date()));
    expect(berlinTagPlus("2026-10-25", 1)).toBe("2026-10-26");
  });
});

// ------------------------------------------------------------
//  ② La ligne « Plan senden » dit aussi ceux qu'elle ne peut pas servir.
// ------------------------------------------------------------
const zeile = (stamm, waState = {}) => {
  const b = emptyBlock();
  b.titles = Array(7).fill("Mannheim Bf");
  b.days[0] = { ...b.days[0], uhrzeit: "21:00-05:00", kunde: "Infrago", anr: "A782963" };
  b.pers = [0, 1].map(() => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }));
  b.pers[0].perDay[0] = { funktion: "300 SAS", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "250 BAE", gemeldet: "Kein Bestellung", abgerechnet: "", auto: "" };
  const week = { ...KW44, blocks: [b] };
  return renderToStaticMarkup(createElement(PlanSendenZeile, {
    data: { stammdaten: stamm, weeks: [week] }, week, wi: 0, hinweise: [], drole: "einsatzleiter",
    toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState,
  }));
};
const AVEC_FICHE = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] };
const TOUS = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "dzhwyb0", name: "Kein Bestellung" }] };

describe("② la ligne dit les eingeplante SANS fiche — et ne promet « alle » qu'à bon droit", () => {
  it("un eingeplanter sans fiche : la ligne le dit, avec son nom dans le title", () => {
    const html = zeile(AVEC_FICHE);
    expect(html).toMatch(/eingeplant ohne Mitarbeiter-Akte/);
    expect(html).toMatch(/Kein Bestellung/);
  });
  it("tous les hommes À FICHE ont reçu, mais il reste un sans-fiche : la phrase absolue ne se dit PAS", () => {
    const html = zeile(AVEC_FICHE, { [wKey(KW44.tag, "Anna Muster")]: "2026-10-24T10:41:00.000Z" });
    expect(html).not.toMatch(/Alle Eingeplanten haben den Plan erhalten/);
    expect(html).toMatch(/eingeplant ohne Mitarbeiter-Akte/);
  });
  it("personne sans fiche et tout le monde a reçu : alors seulement « Alle Eingeplanten … »", () => {
    const html = zeile(TOUS, { [wKey(KW44.tag, "Anna Muster")]: "2026-10-24T10:41:00.000Z",
      [wKey(KW44.tag, "Kein Bestellung")]: "2026-10-24T10:41:00.000Z" });
    expect(html).toMatch(/Alle Eingeplanten haben den Plan erhalten/);
    expect(html).not.toMatch(/eingeplant ohne Mitarbeiter-Akte/);
  });
  it("AUCUN eingeplanter n'a de fiche : la ligne ne disparaît plus, elle le DIT (et n'envoie rien)", () => {
    const html = zeile({ mitarbeiter: [] });
    expect(html).toMatch(/2 eingeplant ohne Mitarbeiter-Akte/);
    expect(html).toMatch(/Anna Muster/);
    expect(html).toMatch(/Kein Bestellung/);
    expect(html).not.toMatch(/Plan an alle senden \(/);
  });
  it("le compteur et l'envoi ne changent pas : ils restent sur ceux QUI ONT une fiche", () => {
    const html = zeile(AVEC_FICHE);
    expect(html).toMatch(/1 \/ 1 haben den Plan noch nicht erhalten/);
    expect(html).toMatch(/Plan an alle senden \(1\)/);
  });
});
