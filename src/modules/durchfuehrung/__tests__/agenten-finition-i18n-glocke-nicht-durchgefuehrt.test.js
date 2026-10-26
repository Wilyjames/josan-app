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

  
  });
