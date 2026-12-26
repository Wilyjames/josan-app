// F10a (rev-erfahrung H1) — l'App passait à la Lage les NOMS des chantiers de la semaine, sans
// leur client : une leçon à portée « Kunde » ne pouvait jamais « treffen ». Attendu : la Lage
// reçoit les chantiers avec leur client (baustellenDerWoche), et la leçon du client de la semaine compte.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { baustellenDerWoche, lektionenFuerLage } from "../../modules/erfahrung/lageQuellen.js";
import { aktiveBaustellenNamen } from "../../lib/woche.js";
import { lehreId } from "../../lib/erfahrung/lehren.js";

const tage = (erster) => [erster, ...Array(6).fill({})];
const kasten = (name, days) => ({ titles: [name, "", "", "", "", "", ""], days, pers: [] });
// monde inventé
const WOCHE = { tag: "KW46-26", monday: "2026-11-09", blocks: [
  kasten("Aktivhausen", tage({ uhrzeit: "07:00-15:00", kunde: "Bahn Alpha" })),
  kasten("Stornoberg", tage({ uhrzeit: "08:00-16:00", kunde: "Bahn Beta", status: "Storniert" })),
] };
const lehre = (kunde, text) => ({ id: lehreId({ bereich: "ln", geltung: { kunde }, text }), text, bereich: "ln",
  geltung: { kunde }, quelle: { verlaufIds: ["v-" + text], dokumente: [] }, am: "2026-10-01T10:00:00Z", ereignisse: [] });
const LEHREN = [lehre("Bahn Alpha", "Alpha früh anrufen"), lehre("Bahn Beta", "Beta Schlüssel holen")];

// les deux vraies lignes de l'App : les noms (Beifahrer) puis ce que la Lage reçoit
function lage(week) {
  const code = zeile("const wochenBaustellen=useMemo(()=>aktiveBaustellenNamen(") + "\n" + zeile("const erfahrungLage=useErfahrungLageQuellen({baustellen:") + "\nreturn {wochenBaustellen,erfahrungLage};";
  return ausfuehren(code, { week, useMemo: (f) => f(), aktiveBaustellenNamen, baustellenDerWoche,
    useErfahrungLageQuellen: ({ baustellen }) => ({ baustellen, lektionen: lektionenFuerLage(LEHREN, { baustellen: baustellen || [] }) }) });
}

describe("LOT C · F10a — la Lage juge les leçons avec le client du chantier", () => {
  it("la leçon du client de la semaine « trifft » ; celle d'un Kasten storniert non", () => {
    const { erfahrungLage } = lage(WOCHE);
    expect(erfahrungLage.baustellen.map(({ name, kunde }) => ({ name, kunde }))).toEqual([{ name: "Aktivhausen", kunde: "Bahn Alpha" }]);
    expect(erfahrungLage.lektionen.filter((l) => l.stand === "treffen").map((l) => l.text)).toEqual(["Alpha früh anrufen"]);
  });
  it("les noms de la semaine restent ce qu'ils étaient (Beifahrer) ; sans semaine : rien", () => {
    expect(lage(WOCHE).wochenBaustellen).toEqual(aktiveBaustellenNamen([WOCHE]));
    expect(lage(null).erfahrungLage.baustellen).toEqual([]);
  });
});
