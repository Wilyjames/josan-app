// g3 · audit 3e tour — baustellenArchiv.js : l'archive est posée sur le NOM et ne
// voit pas le plan. Une Baustelle archivée (fin de chantier) puis replanifiée sous
// le même nom (même gare, nouvelle campagne) reste absente des listes de choix
// Unterkunft / Fahrgemeinschaft / Verwaltung (App.jsx:6039/6043/6064), sans que
// le Disponent ni la Verwaltung en soient avertis.
// Le banc passe le plan en 3e argument à `ohneArchivierte` (forme proposée pour
// la correction) : aujourd'hui ignoré → rouge.
import { describe, it, expect } from "vitest";
import { emptyBlock, aktiveBaustellenNamen } from "../../../lib/woche.js";
import { mitBaustelleArchiviert, ohneArchivierte } from "../../../lib/baustellenArchiv.js";

function woche(tag, montag, name) {
  const b = emptyBlock();
  b.titles[0] = name;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde X", anr: "A-0001" };
  return { tag, monday: new Date(montag + "T00:00:00Z").toISOString(), blocks: [b] };
}

describe("g3 · baustellenArchiv — une Baustelle replanifiée après son archivage revient dans les choix", () => {
  const NAME = "BF-FIKTIV-WEST";
  const sd = mitBaustelleArchiviert({}, NAME, { am: "2026-06-30T10:00:00.000Z", wer: "disponent" });
  it("prémisse : archivée et sans plan après l'archive → cachée (voulu)", () => {
    const weeks = [woche("01.06-07.06.26", "2026-06-01", NAME)];
    expect(ohneArchivierte(aktiveBaustellenNamen(weeks), sd, weeks)).toEqual([]);
  });
  it("attendu : un Kasten planifié APRÈS l'archive (nov. 2026) rend la Baustelle aux listes de choix", () => {
    const weeks = [woche("01.06-07.06.26", "2026-06-01", NAME), woche("16.11-22.11.26", "2026-11-16", NAME)];
    expect(ohneArchivierte(aktiveBaustellenNamen(weeks), sd, weeks)).toEqual([NAME]);
  });
});
