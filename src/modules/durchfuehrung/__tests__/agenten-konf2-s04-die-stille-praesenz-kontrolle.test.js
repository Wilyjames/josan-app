// ============================================================
//  BANC DE LA CONFIRMATION · S04 « Ist-Zeiten unter dem Regen »
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S04.confirm.json)
//
//  L'ÉLÉMENT, MOT POUR MOT. Verdikt ROUGE, 3ᵉ ligne de `repariert` non lue :
//
//    « Taper un acteur P-KETTE dans "Gemeldet als" du Kasten pour ensuite
//      saisir une Ist-Zeit et lire la puce Differenz. […] non lue — 4 acteurs
//      essayes (P-KETTE-S75-ZEUGE, P-KETTE-S55-NOWAK, T14-MA-B,
//      P-KETTE-S15CONF), chacun REFUSE a l'ecran : toast "(nom) kann nicht
//      eingeplant werden — Bahnarzt-Untersuchung/FIT-Zertifikate/
//      Aufenthaltstitel/Arbeitserlaubnis/Pruefungsschein/Psychologische
//      Untersuchung (fehlt)". Aucune ligne Praesenz-Kontrolle pour un acteur
//      P-KETTE n'a donc jamais existe (4 lignes lues, 0 pertinente). »
//
//  et, au passage précédent (S04.json, voie2) :
//
//    « 0 carte .pkx-card affichée pour BS-KETTE-NORD (aucune, quel que soit
//      le jour) — coherent avec l'absence de personnel nomme ».
//
//  ------------------------------------------------------------
//  CE QUE CE BANC ÉTABLIT, ET CE QU'IL N'ÉTABLIT PAS.
//
//  ① LA PORTE DU PLAN N'EST PAS EN CAUSE. Le refus mesuré est la règle de la
//     maison : décision 13 du 05.09 (« GARDER `auch_fehlend` — un dossier
//     incomplet bloque planification et paie »). Rien n'est allégé ici, et
//     ce banc n'y touche pas : quatre témoins sans un seul Dokument Pflicht
//     DOIVENT être refusés.
//
//  ② CE QUI ÉTAIT FAUX EST CE QUI VENAIT APRÈS. L'écran de la
//     Präsenz-Kontrolle, privé de tout poste nommé, n'affichait pas
//     seulement rien : il affichait « Keine zählenden Schichten in dieser
//     Woche. » — d'une semaine qui porte une Schicht comptante, avec son
//     horaire et ses quatre postes. C'est le n°325 (« der stille Filter
//     nannte seinen Grund nicht ») : `weekEinsaetze` écarte un poste sans
//     nom (`const name = ab || gm; if (!name) return;`) et toute la
//     Durchführung disparaît derrière ce filtre, sans un mot.
//     `unbesetzteSchichten` en est le COMPLÉMENT EXACT.
//
//  ③ LA CELLULE QUE LE MESUREUR N'A PAS PU LIRE se forme dès qu'UN nom
//     passe : la carte naît, l'Ist se saisit, et la puce « Differenz +0:40 »
//     se calcule par l'expression EXACTE du JSX (PraesenzKontrolle l.335).
//     Le banc la joue sur les deux jeux de chiffres de l'affaire : ceux du
//     cahier (13:00–23:00 → 13:00–23:40) et ceux que la confirmation KONF2
//     annonçait comme attendus (07:00–15:00 → 07:00–15:40).
//     Le banc ne remplace PAS la lecture à l'écran — il dit que la seule
//     chose qui manque à cette lecture est un dossier documentaire complet.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { unbesetzteSchichten } from "../kontrolle.js";
import { praesenzVergleich } from "../../ln/klaerung.js";
import { istAbweichung } from "../differenz.js";

const KOMPONENTE = new URL("../components/PraesenzKontrolle.jsx", import.meta.url);

/** Le Kasten mesuré : BS-KETTE-NORD, KW37, Donnerstag (index 3), quatre
 *  postes — exactement la forme lue à l'écran par les deux passages. */
const kasten = ({ uhrzeit = "13:00-23:00", status = "", namen = [null, null, null, null] } = {}) => {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[3] = { uhrzeit, kunde: "DB Netz", anr: "A-4711", status };
  const titles = Array(7).fill("");
  titles[3] = "BS-KETTE-NORD";
  const funktionen = ["100 SI", "325 BÜP", "150 SA", "100 SI"];
  return {
    titles, days,
    pers: namen.map((n, pi) => ({
      perDay: Array.from({ length: 7 }, (_, d) => (d === 3
        ? { gemeldet: n || "", abgerechnet: "", funktion: funktionen[pi] }
        : { gemeldet: "", abgerechnet: "", funktion: "" })),
    })),
  };
};
const woche = (block) => ({ tag: "KW37", monday: "07.09.2026", blocks: [block] });

describe("S04 · KONF2 — la Präsenz-Kontrolle muette devant une Schicht sans nom", () => {
  it("① le fait mesuré : quatre postes refusés à la porte ⇒ ZÉRO carte", () => {
    const w = woche(kasten());
    // « 0 carte .pkx-card affichée pour BS-KETTE-NORD, quel que soit le jour »
    expect(praesenzVergleich(w, { ist: {}, anwesen: {} })).toEqual([]);
  });

  it("② …mais la semaine PORTE bien une Schicht : le filtre la nomme désormais", () => {
    const u = unbesetzteSchichten(woche(kasten()));
    expect(u).toHaveLength(1);
    expect(u[0]).toEqual({ bi: 0, tag: 3, baustelle: "BS-KETTE-NORD",
      uhrzeit: "13:00-23:00", posten: 4 });
    // La phrase d'avant — « Keine zählenden Schichten in dieser Woche. » —
    // était donc FAUSSE : elle niait une Schicht comptante de quatre postes.
  });

  it("③ un seul nom posé et le silence cesse des deux côtés", () => {
    const w = woche(kasten({ namen: [null, "P-KETTE-S04-NOWAK", null, null] }));
    expect(unbesetzteSchichten(w)).toEqual([]);
    const g = praesenzVergleich(w, { ist: {}, anwesen: {} });
    expect(g).toHaveLength(1);
    expect(g[0].personen.map((p) => p.name)).toEqual(["P-KETTE-S04-NOWAK"]);
  });

  it("④ aucun conseil faux : une Schicht qui ne compterait pas n'est pas réclamée", () => {
    // Storniert / Ausfall unbezahlt : même AVEC des noms, la Präsenz-Kontrolle
    // n'en ferait pas de carte. Réclamer un nom y serait un mensonge utile à
    // personne. `statusWirkung` est la même autorité que le filtre.
    expect(unbesetzteSchichten(woche(kasten({ status: "Storniert" })))).toEqual([]);
    expect(unbesetzteSchichten(woche(kasten({ status: "Ausfallschicht unbezahlt" })))).toEqual([]);
    // …et un Ausfall PAYÉ compte (S-073) : il reste réclamé.
    expect(unbesetzteSchichten(woche(kasten({ status: "Ausfallschicht bezahlt" })))).toHaveLength(1);
  });

  it("⑤ une semaine réellement vide garde son ancienne phrase", () => {
    const vide = woche({ titles: Array(7).fill(""), days: Array(7).fill({}), pers: [] });
    expect(unbesetzteSchichten(vide)).toEqual([]);
    expect(praesenzVergleich(vide, {})).toEqual([]);
    expect(unbesetzteSchichten(null)).toEqual([]);
    expect(unbesetzteSchichten({ blocks: [null, undefined] })).toEqual([]);
  });

  it("⑥ LA CELLULE NON LUE se forme : « Differenz +0:40 » par l'expression du JSX", () => {
    const w = woche(kasten({ namen: [null, "P-KETTE-S04-NOWAK", null, null] }));
    // clé EXACTE de l'Einsatz : `${weekTag}_${bi}_${d}_${pi}`
    const ist = { "KW37_0_3_1": { von: "13:00", bis: "23:40", st: "ok" } };
    const g = praesenzVergleich(w, { ist, anwesen: {} });
    const p = g[0].personen[0];
    expect(p.geplant).toEqual({ von: "13:00", bis: "23:00" });
    expect(p.real).toEqual({ von: "13:00", bis: "23:40", st: "ok" });
    // PraesenzKontrolle.jsx l.335, mot pour mot :
    const abw = p.real ? istAbweichung({ plan: p.geplant, ist: p.real }) : null;
    expect(abw).toEqual({ minuten: 40, art: "mehr", text: "+0:40" });
    expect(g[0].bilanz.mitIst).toBe(1);
  });

  it("⑦ les chiffres que la confirmation KONF2 annonçait comme attendus", () => {
    // « apres Ist von=07:00/bis=15:40 (Soll 07:00-15:00), chip "Differenz
    //   +0:40" lisible » — S04.confirm.json, rot[0].erwartet
    const w = woche(kasten({ uhrzeit: "07:00-15:00", namen: ["P-KETTE-S04-NOWAK", null, null, null] }));
    const g = praesenzVergleich(w, { ist: { "KW37_0_3_0": { von: "07:00", bis: "15:40", st: "ok" } } });
    const p = g[0].personen[0];
    expect(istAbweichung({ plan: p.geplant, ist: p.real }).text).toBe("+0:40");
    // et le service de nuit reste tenu (jamais −16 h)
    expect(istAbweichung({ plan: { von: "21:00", bis: "05:00" },
      ist: { von: "21:00", bis: "04:30" } })).toEqual({ minuten: -30, art: "weniger", text: "-0:30" });
    // « not found » n'est pas « égal » (P4) : sans Ist, pas de ±0:00 inventé.
    expect(istAbweichung({ plan: { von: "07:00", bis: "15:00" }, ist: {} })).toBeNull();
  });

  it("⑧ l'écran consomme bien la règle — et ne dit plus la phrase sans condition", () => {
    const src = readFileSync(KOMPONENTE, "utf8");
    expect(src).toContain("unbesetzteSchichten");
    // la phrase d'origine ne paraît plus qu'avec sa garde
    expect(src).toContain('!gruppen.length && !unbesetzt.length');
  });
});
