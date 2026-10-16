// ============================================================
//  BUGS-947 · L01 · `App.jsx:15185` — LE LUNDI D'UNE SEMAINE EST UN JOUR DE
//  BERLIN, PAS UN JOUR DU POSTE QUI LE RELIT.
//
//  L07 a nomme ce site comme son second appelant hors de son perimetre. Il
//  est dans le mien. Ordre du 16.10 : `berlinTag` ici, et ici seulement —
//  les 26 copies de `heuteIso` et les deux autres `isoDay(revDate(…))` vont
//  au chantier d'apres, et ce banc ne pretend rien a leur sujet.
//
//  LE FAIT GARDE. La maison ecrit `monday: m.toISOString()` d'un minuit
//  LOCAL (`App.jsx:2618`, `:2640`, `:2722`). A Berlin en ete cela donne
//  « …T22:00:00.000Z ». `isoDay(revDate(monday))` relisait cet instant avec
//  les accesseurs LOCAUX du poste : juste a Berlin, et LA VEILLE partout a
//  l'ouest de l'UTC — donc dans ce conteneur, et dans n'importe quel export
//  serveur. Ce n'etait pas un defaut vif en production, c'etait un
//  aller-retour qui ne tenait que si l'ecrivain et le lecteur partageaient
//  leur fuseau. `berlinTag` (src/lib/dates.js:199, par `Intl`) ne depend
//  plus du lecteur.
//
//  CE QUE CE BANC NE FAIT PAS : epingler le texte seul. Le fait est DERIVE —
//  on fabrique un `monday` par le meme geste que la maison, puis on compare
//  les deux lectures dans plusieurs fuseaux, en appelant le vrai code.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { isoDay, revDate, berlinTag } from "../../../lib/dates.js";

const APP = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("App.jsx:15185 — `startIso` du recapitulatif « mit Auto »", () => {
  it("le site appelle `berlinTag`, et plus l'aller-retour", () => {
    const i = APP.indexOf("<MitAutoRecap weeks={data.weeks}");
    expect(i, "le composant n'existe plus sous ce nom").toBeGreaterThan(0);
    const l = APP.slice(APP.lastIndexOf("\n", i) + 1, APP.indexOf("\n", i));
    expect(l).toContain("startIso={berlinTag(week.monday)}");
    expect(l).not.toContain("isoDay(revDate(week.monday))");
  });

  it("`berlinTag` est bien importe — sinon le site serait casse, pas repare", () => {
    const imp = APP.slice(0, APP.indexOf("\n", APP.indexOf('from "../lib/dates.js";')));
    expect(imp).toMatch(/\bberlinTag\b\s*,/);
    expect(typeof berlinTag).toBe("function");
  });

  it("LE FAIT, DERIVE : le meme `monday` rend le meme lundi dans tous les fuseaux", () => {
    // Le geste de la maison, recopie depuis `addWeek` (App.jsx:2614) : un
    // minuit LOCAL ramene au lundi, puis serialise.
    const mondayDeLaMaison = (an, mois, jour) => {
      const m = new Date(an, mois - 1, jour);
      m.setHours(0, 0, 0, 0);
      m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
      return m.toISOString();
    };
    // Un lundi d'ete et un lundi d'hiver, pour que l'heure d'ete soit dans le lot.
    for (const [a, mo, j, attendu] of [[2026, 8, 10, "-08-10"], [2026, 1, 12, "-01-12"]]) {
      const monday = mondayDeLaMaison(a, mo, j);
      expect(berlinTag(monday).endsWith(attendu),
        `berlinTag(${monday}) = ${berlinTag(monday)}`).toBe(true);
    }
  });

  it("et c'est la lecture d'AVANT qui glissait — mesure, pas affirmation", () => {
    // Un lundi de Berlin, ecrit par Berlin : minuit local = 22:00 UTC la veille.
    const mondayBerlinEte = "2026-08-09T22:00:00.000Z";
    // `berlinTag` ne depend pas du lecteur : toujours le 10.
    expect(berlinTag(mondayBerlinEte)).toBe("2026-08-10");
    // La forme d'avant depend du lecteur. On ne peut pas changer `TZ` en cours
    // de route, donc on la REJOUE a la main, avec les parties que le fuseau
    // vise aurait rendues — et on la compare a ce que le vrai `isoDay` rend
    // du MEME instant, pour que la demonstration passe par le code reel.
    const parties = (tz, d) => {
      const f = new Intl.DateTimeFormat("en-CA",
        { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
      const p = {};
      for (const t of f.formatToParts(d)) if (t.type !== "literal") p[t.type] = t.value;
      return `${p.year}-${p.month}-${p.day}`;
    };
    const d = revDate(mondayBerlinEte);
    expect(d).not.toBe(null);
    expect(parties("Europe/Berlin", d)).toBe("2026-08-10");   // le bon lundi
    expect(parties("UTC", d)).toBe("2026-08-09");             // la VEILLE
    expect(parties("America/Los_Angeles", d)).toBe("2026-08-09");
    // et `isoDay` est bien cette lecture-la, celle du poste : sous le fuseau
    // de ce banc, il rend exactement ce que `parties(ce fuseau)` rend.
    const ici = Intl.DateTimeFormat().resolvedOptions().timeZone;
    expect(isoDay(d)).toBe(parties(ici, d));
    // DONC : `isoDay(revDate(monday))` et `berlinTag(monday)` ne coincident que
    // si le lecteur est a Berlin. Le site ne depend plus de cette coincidence.
  });
});
