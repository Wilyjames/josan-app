// ============================================================
//  BUGS-947 / L12 · S166-7 (LOW), avec R1-5 (annexe B) — « UN CAS ECARTE
//  POUVAIT ENCORE ETRE CLARIFIE PUIS LIBERE ».
//
//  `verwerfen` est la fin de l'autre cote : le cas sort de
//  `offeneFaelle` et ne retient plus la cloture du mois. Ni `geklaert` ni
//  `freigeben` ne regardaient ce drapeau. On pouvait donc declarer
//  « geklärt » un cas ecarte, puis le liberer — ce qui rejoue
//  `monatFreigeraeumt` et sonne pour un mois deja degage — et le dossier
//  portait alors DEUX fins contradictoires, avec deux lignes de Verlauf
//  qui se dementent. Un cas ecarte se ROUVRE d'abord, par la reprise
//  motivee (`verwerfenZuruecknehmen`), jamais par-dessus.
//
//  R1-5 — la cloche de la Klärung menait a `view: "plan"`. La question se
//  repond dans la Durchfuehrung (DurchfuehrungBoard) ; le Wochenplan ne
//  porte ni le cas ni le champ ou repondre. On envoyait l'Einsatzleitung
//  sur un ecran qui n'a pas le geste qu'on lui demande.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { lohnKlaerungRepository, offeneFaelle,
  verworfeneFaelle } from "../../../modules/lohn/klaerung.js";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

const anlegen = () => lohnKlaerungRepository.anlegen({ name: "Anna Mueller",
  monat: "2026-09", schicht: "KW38 · Mo", grund: "7,5 h am 14.09 — Baustelle oder Büro?" },
  "Irina");
const verwerfen = (id) => lohnKlaerungRepository.fallVerwerfen(id, "Doppelt erfasst",
  "Irina", "lohn");
const zurueck = (id) => lohnKlaerungRepository.verwerfenZuruecknehmen(id,
  "Doch nicht doppelt", "Irina", "lohn");

describe("S166-7 · un cas ecarte ne se clarifie plus", () => {
  it("`geklaert` refuse, et il le dit", async () => {
    const f = await anlegen();
    await verwerfen(f.id);
    await expect(lohnKlaerungRepository.geklaert(f.id, "War Büro", "Irina"))
      .rejects.toThrow(/verworfen/);
  });

  it("…et le dossier garde UNE seule fin", async () => {
    const f = await anlegen();
    await verwerfen(f.id);
    await lohnKlaerungRepository.geklaert(f.id, "War Büro", "Irina").catch(() => {});
    const l = await lohnKlaerungRepository.liste();
    const x = l.find((y) => y.id === f.id);
    expect(x.verworfen).toBe(true);
    expect(x.status, "il n'est pas passe a geklärt par-dessus son rejet").not.toBe("geklärt");
    expect(verworfeneFaelle(l)).toHaveLength(1);
    expect(offeneFaelle(l), "et il ne retient pas la cloture").toHaveLength(0);
  });

  it("`freigeben` refuse aussi, meme si le cas etait deja geklärt avant son rejet", async () => {
    const f = await anlegen();
    await lohnKlaerungRepository.geklaert(f.id, "War Büro", "Irina");
    await verwerfen(f.id);
    await expect(lohnKlaerungRepository.freigeben(f.id, "Irina"))
      .rejects.toThrow(/verworfen/);
  });

  it("le chemin LEGITIME tient : on rouvre d'abord, puis on clarifie et on libere", async () => {
    const f = await anlegen();
    await verwerfen(f.id);
    await zurueck(f.id);
    const g = await lohnKlaerungRepository.geklaert(f.id, "War Büro", "Irina");
    expect(g.status).toBe("geklärt");
    expect((await lohnKlaerungRepository.freigeben(f.id, "Irina")).status)
      .toBe("für Lohn freigegeben");
  });

  it("…et un cas jamais ecarte se clarifie comme avant", async () => {
    const f = await anlegen();
    expect((await lohnKlaerungRepository.geklaert(f.id, "War Büro", "Irina")).status)
      .toBe("geklärt");
  });
});

describe("R1-5 · la cloche mene a l'ecran ou la question se repond", () => {
  it("plus un seul `view: \"plan\"` dans la Klaerung du Lohn", () => {
    const src = readFileSync(new URL("../../../modules/lohn/klaerung.js", import.meta.url), "utf8")
      .replace(/^[ \t]*\/\/.*$/gm, "");
    expect(src.includes('ziel: { view: "plan" }'),
      "le Wochenplan ne porte ni le cas ni le champ ou repondre").toBe(false);
    expect(src.split('ziel: { view: "durchfuehrung" }').length - 1,
      "les deux cloches de ce fichier visent le DurchfuehrungBoard").toBe(2);
  });
});
