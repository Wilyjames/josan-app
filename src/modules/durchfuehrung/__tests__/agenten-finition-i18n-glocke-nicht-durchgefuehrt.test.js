// ============================================================
//  FINITION i18n — 03.09.2026 (17 h 30) · LA CLOCHE DU CONSTAT NÉGATIF
//
//  CE QUI ÉTAIT MESURÉ (R10/A8, test ⑤) : « le TEXTE de la cloche est composé
//  de morceaux traduisibles — la DETTE est nommée ». Le texte était ASSEMBLÉ
//  en allemand hors `tt()` : la date et la Baustelle tombaient AU MILIEU de la
//  phrase, donc aucune de ses formes n'existait comme littéral et le catalogue
//  ne pouvait rien poser. C'est la cloche qui annonce à un homme que sa
//  journée n'est pas payée : c'est le pire endroit de l'app pour parler une
//  langue que le lecteur ne lit pas.
//
//  CE QUI EST MESURÉ ICI : cinq parties FIXES, cinq clefs ; la date, la
//  Baustelle et le motif restent des DONNÉES entre elles. Une cloche est
//  ÉCRITE une fois et relue longtemps : on traduit donc À L'ÉCRITURE, comme
//  `verwaltung/repository.js` le fait pour ses cloches de documents.
//  UN mot reste exprès en allemand — « Grund » — parce que sa clef est déjà
//  prise au catalogue par un autre sens (« Base ») : le désambiguïser est un
//  geste du catalogue, pas du dépôt. Le banc l'épingle pour qu'on ne croie pas
//  à un oubli.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { grundLabel } from "../logic.js";
import { setActiveLang, ttFor } from "../../../i18n.js";

const SRC = readFileSync(fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");
const TAG = "31.08-06.09.26";
const SCHICHT = "b0:t3:p0";
const MA = "MA-FIN-I18N";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const basis = { tag: TAG, name: "Marek Kowal", maId: MA, schichtKey: SCHICHT,
  akteur: "Einsatzleitung", baustelle: "BAU-FIN", datumLabel: "Do 03.09.26",
  schichtDatum: "2026-09-03" };
const glocke = async () =>
  ((await notificationsRepository.list({ art: "ma", id: MA })) || [])
    .find((n) => n && n.id === `durchfuehrung:${TAG}:${SCHICHT}`);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => setActiveLang("de"));

describe("finition i18n · la cloche du constat négatif", () => {
  it("① les CINQ parties fixes sont des clefs de tt()", () => {
    for (const clef of ["Schicht als NICHT durchgeführt erfasst", "Deine Schicht",
      "wurde von der Einsatzplanung als nicht durchgeführt erfasst.",
      "Sie wird nicht vergütet", "melde dich bitte, wenn das nicht stimmt."])
      expect(SRC, `« ${clef} » doit être une clef de tt()`).toContain(`tt("${clef}")`);
    expect(SRC).toMatch(/import \{ tt \} from "\.\.\/\.\.\/i18n\.js"/);
    expect(SRC, "plus aucun morceau allemand collé au « + »")
      .not.toContain('+ " Sie wird nicht vergütet');
  });

  it("② la DONNÉE reste dehors : date, Baustelle et motif sont posés ENTRE les clefs", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    const g = await glocke();
    expect(g.titel).toBe("Schicht als NICHT durchgeführt erfasst");
    // la phrase, au caractère : partie fixe · date · chantier · partie fixe
    expect(g.text).toBe("Deine Schicht (Do 03.09.26) · BAU-FIN wurde von der "
      + "Einsatzplanung als nicht durchgeführt erfasst. Grund: "
      + grundLabel("krank") + ". Sie wird nicht vergütet — melde dich bitte, "
      + "wenn das nicht stimmt.");
  });

  it("③ SANS date ni chantier, la phrase reste une phrase", async () => {
    // Le motif, lui, est OBLIGATOIRE sur un constat négatif (clause 135) :
    // c'est la date et le chantier qui peuvent manquer, pas le Grund.
    await durchfuehrungRepository.setzen({ tag: TAG, name: basis.name, maId: MA,
      schichtKey: SCHICHT, akteur: "Einsatzleitung", status: "nicht_durchgefuehrt",
      grundId: "krank" });
    const g = await glocke();
    expect(g.text).toBe("Deine Schicht wurde von der Einsatzplanung als nicht "
      + "durchgeführt erfasst. Grund: " + grundLabel("krank")
      + ". Sie wird nicht vergütet — melde dich bitte, wenn das nicht stimmt.");
  });

  it("④ le pli « A — B » de la promesse de paie est celui que tt() sait couper", () => {
    expect(SRC).toContain('${tt("Sie wird nicht vergütet")} — ${tt("melde dich bitte, wenn das nicht stimmt.")}');
  });

  // 03.09.2026 (soir) — K-1730 : LA DETTE EST PAYÉE, ce test dit donc
  // l'inverse de ce qu'il disait ce matin. « Grund » seul reste bien pris au
  // catalogue par « Base » ; la cloche porte désormais la clef DÉSAMBIGUÏSÉE
  // « Grund: » (les deux-points en font partie), qui ne collisionne avec
  // rien et dont le repli d'identité rend, tant que le catalogue ne l'a pas
  // reçue, exactement la chaîne d'hier — le test ③ ci-dessus, qui fige le
  // rendu allemand mot pour mot, en est le témoin.
  it("⑤ « Grund » passe par une clef DÉSAMBIGUÏSÉE — la dette de collision est payée", () => {
    expect(ttFor("fr", "Grund"), "la clef nue est prise, et par autre chose")
      .not.toBe("Grund");
    expect(SRC, "la cloche demande la clef qui ne collisionne pas")
      .toContain('${tt("Grund:")} ${warum}.');
    expect(SRC, "et plus le mot allemand nu").not.toContain("` Grund: ${warum}.`");
  });

  it("⑥ les CINQ parties de la cloche parlent les cinq langues — dette restante : AUCUNE", () => {
    // 03.09 (18 h) : la dette a été posée par la session, le banc mesure la
    // règle d'aujourd'hui. Le TITRE était déjà au catalogue (la refonte n'a
    // fait que le brancher sur `tt()`) ; les QUATRE parties du TEXTE, créées à
    // 17 h 30, ont été servies à 17 h 45. La cloche qui dit à un homme que sa
    // journée n'est pas payée se lit donc dans sa langue — ASSERTÉ ici.
    const clefs = ["Schicht als NICHT durchgeführt erfasst", "Deine Schicht",
      "wurde von der Einsatzplanung als nicht durchgeführt erfasst.",
      "Sie wird nicht vergütet", "melde dich bitte, wenn das nicht stimmt."];
    for (const c of clefs)
      for (const l of SPRACHEN) {
        const d = ttFor(l, c);
        expect(String(d || "").trim(), `« ${c} » / ${l} : entrée vide`).not.toBe("");
        expect(d, `« ${c} » / ${l} : l'allemand recopié`).not.toBe(c);
      }
    // La liste reste, vide, comme GARDE. LA SEULE dette de cette cloche est
    // celle du test ⑤ : « Grund », gardé en allemand exprès parce que sa clef
    // est prise au catalogue par un autre sens — un geste du catalogue, pas du
    // dépôt, et il est NOMMÉ, pas oublié.
    const nu = clefs.filter((c) => SPRACHEN.some((l) => ttFor(l, c) === c));
    expect(nu.sort(), "dette i18n de la cloche — la liste, ni plus ni moins")
      .toEqual([]);
  });
});
