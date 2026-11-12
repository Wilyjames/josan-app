// ============================================================
//  R17 · A2 — « LE MÊME COMPTE AU PANNEAU ET AU BADGE ».
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R17 rubrique A2 demande un chiffre
//  suivi de bout en bout : « le badge monte, la lecture le descend […] le
//  MÊME compte au panneau et au badge ». Deux lignes de code lisent
//  pourtant deux listes DIFFÉRENTES pour ce seul chiffre :
//
//    NotificationBell.jsx l.34   const anzahl = zaehleUngelesen(list);
//    NotificationCenter.jsx l.124 const [periode, setPeriode] = useState("woche");
//    NotificationCenter.jsx l.127 const gefiltert = filterePeriode(list || [], periode, now);
//
//  Le badge compte la liste ENTIÈRE. Le panneau, lui, s'ouvre sur la
//  fenêtre glissante de SEPT JOURS (`filterePeriode` l.311 :
//  `alterMs <= 7 * 86400000`), et c'est le réglage par DÉFAUT — personne
//  ne l'a choisi. Une notification non lue de plus de sept jours est donc
//  comptée par la cloche et cachée par son propre panneau.
//
//  CE QUI EST MESURÉ ICI, jamais supposé :
//   ① le mot `"woche"` est bien le défaut, lu dans le TEXTE de la source ;
//   ② `zaehleUngelesen` sur la liste entière contre ce que le panneau
//      rend réellement (`filterePeriode` puis `gruppiere`), avec une
//      entrée que l'application FABRIQUE elle-même : un Baustellen-Hinweis
//      (`hinweiseZuNotifications`) porte `created_at = w.monday`, la date
//      du LUNDI de sa semaine — donc vieille de plus de sept jours dès la
//      deuxième semaine, et jamais lue (`gelesen_am: null`, l.374).
//
//  Ce que le lecteur voit alors : une cloche qui affiche « 1 » et un
//  panneau qui écrit « Keine Benachrichtigungen » (NotificationCenter
//  l.192). Rien n'est faux à l'écran ; les deux se contredisent.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  zaehleUngelesen, filterePeriode, ergaenzeOffene, gruppiere, relZeit, hinweiseZuNotifications,
} from "../logic.js";

const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const CENTER = lies("src/modules/notifications/components/NotificationCenter.jsx");
const BELL = lies("src/modules/notifications/components/NotificationBell.jsx");

// Le 02.09.2026, 10:00 — un mercredi ordinaire de la maison.
const NOW = new Date("2026-09-02T10:00:00.000Z");

/** Ce que le panneau REND vraiment : filtre de période, puis regroupement.
 *  02.09.2026 — RÉPARÉ (le propriétaire : bug franc). Le geste ne pouvait pas vivre
 *  dans `filterePeriode` : quatre suites hors de ce module fixent sa fenêtre
 *  au jour près (logic.test.js, szenario.17, szenario.27b, lauf500) et la
 *  période reste ce qu'elle est — un rangement de l'HISTOIRE. Le panneau
 *  RÉHABILITE donc ce que la fenêtre a laissé dehors et que le badge compte
 *  encore (`ergaenzeOffene`), exactement comme NotificationCenter l.127-133 :
 *  la même ligne est lue dans la source par la garde KETTE ci-dessous. */
function panelZeigt(list, periode) {
  const gefiltert = ergaenzeOffene(filterePeriode(list, periode, NOW), list);
  const { zuErledigen, infos } = gruppiere(gefiltert);
  return zuErledigen.length + infos.length;
}

describe("R17 · A2 — la cloche et son panneau comptent-ils la même chose ?", () => {
  it("KETTE — le panneau s'ouvre bien sur « woche » par défaut, et le badge sur la liste entière", () => {
    expect(CENTER, "le défaut de période est lu dans la source, pas supposé")
      .toMatch(/useState\("woche"\)/);
    expect(CENTER, "le panneau filtre par période avant de grouper")
      .toMatch(/filterePeriode\(list \|\| \[\], periode, now\)/);
    expect(CENTER, "…mais la fenêtre ne cache plus ce que le badge promet")
      .toMatch(/ergaenzeOffene\(filterePeriode\(list \|\| \[\], periode, now\), list\)/);
    expect(BELL, "le badge, lui, ne filtre rien")
      .toMatch(/const anzahl = zaehleUngelesen\(list\);/);
  });

  it("SAIN — dans la fenêtre des sept jours, le badge et le panneau s'accordent", () => {
    const list = [
      { id: "a", prioritaet: "wichtig", created_at: "2026-09-01T08:00:00.000Z" },
      { id: "b", prioritaet: "info", created_at: "2026-08-30T08:00:00.000Z" },
    ];
    expect(zaehleUngelesen(list)).toBe(2);
    expect(panelZeigt(list, "woche")).toBe(2);
  });

  it("SAIN — période « alle » : le panneau montre tout ce que le badge compte", () => {
    const alt = [{ id: "v", prioritaet: "wichtig", created_at: "2026-07-13T00:00:00.000Z" }];
    expect(panelZeigt(alt, "alle")).toBe(zaehleUngelesen(alt));
  });

  it("DÉFAUT — un Baustellen-Hinweis de plus de sept jours : le badge dit 1, le panneau dit « rien »",
    () => {
      // L'entrée n'est pas inventée : c'est l'adaptateur KV du module qui la
      // fabrique, à partir de state:hinweise tel qu'il vit en v1.
      const liste = hinweiseZuNotifications(
        { "0_0": "Zufahrt gesperrt — über Feldweg anfahren" },
        [{ monday: "2026-07-13T00:00:00.000Z", blocks: [{ titles: ["Speyer Bf"] }] }],
      );
      expect(liste, "l'adaptateur a bien produit UNE notification non lue").toHaveLength(1);
      expect(liste[0].gelesen_am).toBe(null);

      const badge = zaehleUngelesen(liste);          // ce que la cloche affiche
      const panneau = panelZeigt(liste, "woche");    // ce que le panneau ouvre

      expect(badge, "la cloche promet une notification").toBe(1);
      expect(panneau,
        "A2 : le panneau doit tenir la promesse du badge — il rend « Keine Benachrichtigungen »")
        .toBe(badge);
    });

  it("DÉFAUT — relZeit d'une notification de l'an dernier ne dit pas son année", () => {
    // Une cloche non lue peut survivre à un changement d'année (le plafond
    // `kuerzen` ne rogne QUE le traité : une non-lue ne disparaît jamais).
    // Rendue « 13.07. », elle est indiscernable de celle d'il y a huit
    // semaines — A12, « les échéanciers datés ».
    const alt = relZeit("2025-07-13T00:00:00.000Z", NOW);
    const jung = relZeit("2026-07-13T00:00:00.000Z", NOW);
    expect(alt, "deux dates à un an d'écart doivent se distinguer à l'écran").not.toBe(jung);
  });
});
