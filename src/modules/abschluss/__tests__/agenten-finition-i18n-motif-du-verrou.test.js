// ============================================================
//  FINITION i18n — 03.09.2026 (17 h 30) · LE MOTIF DU VERROU DU MOIS
//
//  CE QUI ÉTAIT MESURÉ (R05/A8) : « des SEPT motifs de refus du verrou, SIX
//  parlent les six langues — le septième est un FRAGMENT assemblé ». Le
//  septième collait la liste des profils autorisés entre deux morceaux
//  allemands ; aucune de ses formes n'existait comme littéral, donc le
//  catalogue ne pouvait rien poser, et le refus qui envoie chercher la bonne
//  personne parlait allemand à tout le monde.
//
//  CE QUI EST MESURÉ ICI : deux parties fixes, deux clefs, la liste des
//  profils comme DONNÉE au milieu — et la traduction AU MOMENT DU THROW,
//  parce que `MonatsAbschluss.jsx` affiche le motif par `toast(e.message)`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import { setActiveLang, ttFor } from "../../../i18n.js";

const SRC = readFileSync(fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");
const MONAT = "2026-08";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const ferme = (rolle) => abschlussRepository.schliessen({
  monat: MONAT, akteur: "Skript", schnappschuss: {}, rolle,
}).catch((e) => e);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => setActiveLang("de"));

describe("finition i18n · le motif du verrou du mois", () => {
  it("① les DEUX parties fixes sont des clefs, et le fragment collé a disparu", () => {
    expect(SRC).toContain('tt("Nur")');
    expect(SRC).toContain('tt("schliessen einen Monat")');
    expect(SRC, "plus aucun fragment collé au « + »")
      .not.toContain('+ " schliessen einen Monat"');
    expect(SRC).toMatch(/import \{ tt \} from "\.\.\/\.\.\/i18n\.js"/);
  });

  it("② l'ALLEMAND ne bouge pas d'un caractère, et il NOMME toujours la liste effective", async () => {
    const e = await ferme("mitarbeiter");
    expect(e.message).toMatch(/^Nur .+ schliessen einen Monat$/);
    expect(e.message, "la liste effective, pas trois noms en dur")
      .toContain("Geschäftsführung");
  });

  it("③ PREUVE DE BOUT EN BOUT — la partie fixe déjà au catalogue sort TRADUITE du throw", async () => {
    const de = "Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt";
    for (const l of SPRACHEN) {
      setActiveLang(l);
      const e = await ferme(null);
      expect(e.message, `${l} — traduit au throw, pas à l'écran`).toBe(ttFor(l, de));
    }
  });

  it("④ les DEUX clefs sont au catalogue dans les cinq langues — dette restante : AUCUNE", () => {
    // 03.09 (18 h) : la dette a été posée par la session, le banc mesure la
    // règle d'aujourd'hui. Le matin, ces deux clefs n'existaient pas (le motif
    // était un fragment collé) ; à 17 h 30 la refonte les a créées, à 17 h 45
    // le catalogue les a servies. Le banc ASSERTE donc la traduction, il ne
    // constate plus l'absence.
    const clefs = ["Nur", "schliessen einen Monat"];
    for (const c of clefs)
      for (const l of SPRACHEN) {
        const d = ttFor(l, c);
        expect(String(d || "").trim(), `« ${c} » / ${l} : entrée vide`).not.toBe("");
        expect(d, `« ${c} » / ${l} : l'allemand recopié`).not.toBe(c);
      }
    // La liste RESTE, vide, comme garde : une clef neuve de ce motif, ou une
    // langue qui retomberait, la remplit et fait rougir le banc le jour même.
    const nu = clefs.filter((c) => SPRACHEN.some((l) => ttFor(l, c) === c));
    expect(nu.sort(), "dette i18n — la liste, ni plus ni moins").toEqual([]);
  });
});
