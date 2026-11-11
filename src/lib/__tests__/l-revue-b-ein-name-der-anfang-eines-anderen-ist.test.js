// ============================================================
//  l-revue-b (11.11.2026) · n°53 — « MOT POUR MOT » NE VOULAIT PAS DIRE
//  « LA FRAPPE EST FINIE ».
//
//  `geduldigesFeld.js` promet, dans son en-tête : « une frappe n'appelle
//  JAMAIS la porte : zéro jugement, zéro message, zéro écriture, tant que le
//  mot n'est pas fini », et « le jugement tombe à trois instants seulement —
//  le choix dans la liste, la sortie du champ, la touche Entrée ».
//
//  `istVollstaendigeWahl` est le SEUL endroit qui autorise un jugement PENDANT
//  la frappe. Elle rendait `true` dès que le texte tapé égalait une
//  proposition — même quand une AUTRE proposition la continuait. Avec la liste
//  `["Ost", "Ost 2"]` — ou n'importe quel nom dont un autre est le début —,
//  celui qui tape « Ost 2 » lettre à lettre était jugé et ÉCRIT à « Ost » :
//  une valeur qu'il n'a pas choisie partait au magasin (collision possible
//  chez le collègue, refus affiché en pleine frappe), puis la vraie valeur
//  partait à la sortie du champ. DEUX écritures pour une saisie, et la
//  première fausse.
//
//  CE QUE CE BANC NE DIT PAS : que le choix dans la liste attend. Le vrai
//  choix d'un `<datalist>` arrive par `inputType` (`insertReplacementText`,
//  `istEinsetzen`) donc en « einsetzen », qui juge tout de suite — cas ④.
//
//  DONNÉES INVENTÉES : « Ost », « Ost 2 », « Beispiel », « Beispielmann ».
// ============================================================
import { describe, it, expect } from "vitest";
import { istVollstaendigeWahl, feldStart, feldSchritt, tippfolge, istEinsetzen } from "../geduldigesFeld.js";

const OST = ["Ost", "Ost 2"];
const ok = () => "";

describe("n°53 · un nom qui est le début d'un autre n'arrête pas la frappe", () => {
  it("① la règle : égal à une proposition, mais une autre la continue → la frappe peut continuer", () => {
    // ← rouge avant : true, et le champ jugeait « Ost » en pleine frappe.
    expect(istVollstaendigeWahl(OST, "Ost")).toBe(false);
    expect(istVollstaendigeWahl(OST, "ost"), "la casse ne change rien").toBe(false);
    // Et ce qui ne continue PLUS est bien un choix fini.
    expect(istVollstaendigeWahl(OST, "Ost 2")).toBe(true);
    expect(istVollstaendigeWahl(["Hoffmann", "Mannheim", "Alzey"], "hoffmann"), "le cas de Wortlaut 249").toBe(true);
    expect(istVollstaendigeWahl(["Hoffmann", "Mannheim", "Alzey"], "hoff")).toBe(false);
    expect(istVollstaendigeWahl(["Beispiel", "Beispielmann"], "Beispiel")).toBe(false);
    expect(istVollstaendigeWahl(["Beispiel", "Beispielmann"], "Beispielmann")).toBe(true);
    expect(istVollstaendigeWahl([], "Ost"), "sans liste, rien n'est un choix").toBe(false);
    expect(istVollstaendigeWahl(OST, ""), "un champ vide n'est pas un choix").toBe(false);
  });

  it("② taper « Ost 2 » lettre à lettre : rien à « Ost », UNE écriture, la bonne", () => {
    let z = feldStart("");
    const vu = [];
    for (const t of ["O", "Os", "Ost", "Ost ", "Ost 2"]) {
      z = feldSchritt(z, { art: "tippen", text: t }, { pruefen: ok, vorschlaege: OST });
      vu.push({ t, urteile: z.urteile, schreibungen: z.schreibungen.length });
    }
    // ← rouge avant : à « Ost », urteile 1 et schreibungen ["Ost"] — une valeur
    // que personne n'a choisie, partie au magasin au milieu d'un mot.
    expect(vu.slice(0, 4), JSON.stringify(vu)).toEqual([
      { t: "O", urteile: 0, schreibungen: 0 },
      { t: "Os", urteile: 0, schreibungen: 0 },
      { t: "Ost", urteile: 0, schreibungen: 0 },
      { t: "Ost ", urteile: 0, schreibungen: 0 },
    ]);
    // Au dernier caractère, le mot EST fini : plus aucune proposition ne le
    // continue, c'est le choix dans la liste, et la porte juge — UNE fois.
    expect(z.urteile).toBe(1);
    expect(z.schreibungen, "une saisie, une écriture, la bonne").toEqual(["Ost 2"]);
    // Et quitter le champ ensuite n'écrit pas une seconde fois (S065-5).
    const nach = feldSchritt(z, { art: "verlassen" }, { pruefen: ok, vorschlaege: OST });
    expect(nach.schreibungen).toEqual(["Ost 2"]);
    expect(nach.urteile).toBe(1);
  });

  it("③ et « Ost » tout court s'écrit toujours — à la sortie du champ, pas avant", () => {
    const r = tippfolge("", "Ost", { pruefen: ok, vorschlaege: OST, abschluss: "verlassen" });
    expect(r.waehrendDerFrappe.schreibungen).toBe(0);
    expect(r.zustand.schreibungen, "rien n'est perdu : la valeur part à la sortie").toEqual(["Ost"]);
    expect(r.zustand.urteile).toBe(1);
    // Entrée fait pareil.
    const e = tippfolge("", "Ost", { pruefen: ok, vorschlaege: OST, abschluss: "enter" });
    expect(e.zustand.schreibungen).toEqual(["Ost"]);
  });

  it("④ le VRAI choix dans la liste juge tout de suite — il arrive en « einsetzen »", () => {
    //  C'est ce que fait un `<datalist>` : `inputType = insertReplacementText`.
    expect(istEinsetzen("insertReplacementText", true), "le choix d'un datalist est un einsetzen").toBe(true);
    const z = feldSchritt(feldStart(""), { art: "einsetzen", text: "Ost" }, { pruefen: ok, vorschlaege: OST });
    expect(z.schreibungen, "choisir « Ost » dans la liste l'écrit sur-le-champ").toEqual(["Ost"]);
    expect(z.urteile).toBe(1);
  });

  it("⑤ un refus pendant la frappe ne peut plus arriver par ce chemin", () => {
    const nein = (t) => (t === "Ost" ? "Diese Baustelle ist geschlossen" : "");
    const r = tippfolge("", "Ost 2", { pruefen: nein, vorschlaege: OST, abschluss: "verlassen" });
    // ← rouge avant : le motif s'affichait à la quatrième lettre, sur un texte
    // que la personne était en train d'écrire.
    expect(r.waehrendDerFrappe.meldungen).toBe(0);
    expect(r.zustand.refus).toBe("");
    expect(r.zustand.schreibungen).toEqual(["Ost 2"]);
    // Et le refus reste un refus quand c'est bien « Ost » qu'on veut.
    const s = tippfolge("", "Ost", { pruefen: nein, vorschlaege: OST, abschluss: "enter" });
    expect(s.zustand.refus).toBe("Diese Baustelle ist geschlossen");
    expect(s.zustand.schreibungen, "rien n'est écrit quand la porte refuse").toEqual([]);
    expect(s.zustand.text, "et le texte tapé reste le texte tapé").toBe("Ost");
  });
});
