// ============================================================
//  16.08 · TEST 30 · DÉFAUT n°197 — LA BOX RÉCLAMAIT UN NACHWEIS
//  À UNE ÉQUIPE QUI N'EXISTE PAS.
//
//  Né du correctif précédent : en faisant enfin NOMMER l'équipe (n°196), deux
//  boxes sur quatre se sont mises à afficher `ganzes Team: —`. Le tiret était
//  exact — c'est ce qu'il révélait qui ne l'était pas.
//
//  MESURÉ EN PRODUCTION, Wochenplan KW 34 (la mesure qui sépare les deux
//  causes possibles, P4) :
//
//      T18-BAU-KRANK      DI 18.08  08:00-16:00   – (offen) 100 SI  × 3
//      T18-BAU-KRANK      SA 22.08  07:00-15:00   – (offen) 100 SI  × 2
//      P-TEST17-STORNO    DO 20.08  07:00-15:00   T4-MA-STORNO · T14-MA-B
//      T18-BAU-NACH-KRANK SO 23.08  09:00-17:00   T14-MA-C
//
//  Les postes de `T18-BAU-KRANK` existent mais sont **`(offen)`** : planifiés,
//  jamais pourvus. La dérivation d'équipe ne rate donc personne — il n'y a
//  personne. Les deux boxes voisines, construites par le MÊME code, nomment
//  bien leurs gens : le différentiel est dans la même semaine.
//
//  LE DÉFAUT. Sur cette box, l'écran affirmait « ⏳ *Wartet auf den
//  Leistungsnachweis des Sakra* » et offrait `📨 Team anschreiben`. Or
//  `sakraZiele` rend `ziele: []` : `sendMitteilung` boucle sur une liste vide,
//  `sakraAnschreiben` reçoit 0 et répond « Kein Mitarbeiter gefunden ».
//  **Un bouton d'apparence active, qui n'écrit à personne, et qui ne dit la
//  vraie raison qu'APRÈS le clic — s'il la dit.**
//  Même famille que le **n°191** (« ein toter Knopf sagt nichts »).
//
//  CE QUE LA MAISON SAIT ET NE DISAIT PAS : *les postes sont ouverts, personne
//  n'a été planifié*. C'est une information que le LN-Manager peut porter à la
//  Disposition ; à la place il recevait une impasse.
//
//  CORRIGÉ AUX DEUX ENDROITS QUI OFFRENT CE GESTE (balayage de famille) : la
//  carte de box ET la carte par jour. Le fait est écrit AVANT le clic, et
//  l'acte impossible n'est plus proposé. **`🗂 LN selbst hochladen` reste** —
//  c'est la voie (c) du Wortlaut §14, et elle, elle aboutit.
//
//  I6 : une seule chaîne allemande nouvelle, livrée avec ses cinq traductions.
//  Le banc le vérifie — une chaîne sans ses langues est un défaut à retardement.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { sakraZiele, lnBaustellenboxen } from "../management.js";
import I18N from "../../../i18n.auto.js";

const strip = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
const VUE = strip(readFileSync(new URL("../components/LnManagementView.jsx", import.meta.url), "utf8"));

const CLE = "Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** La semaine mesurée : une box dont TOUS les postes sont `(offen)`, une box
 *  normalement pourvue. C'est la paire qui sépare les deux causes. */
function mkWeek() {
  const offen = emptyBlock();                    // T18-BAU-KRANK : 3 postes, aucun nom
  offen.titles[1] = "T18-BAU-KRANK";
  offen.days[1] = { ...offen.days[1], uhrzeit: "08:00-16:00", kunde: "InfraGo" };
  offen.pers = [mkPers(), mkPers(), mkPers()];
  for (let p = 0; p < 3; p++)
    offen.pers[p].perDay[1] = { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" };

  const besetzt = emptyBlock();                  // P-TEST17-STORNO : deux noms
  besetzt.titles[3] = "P-TEST17-STORNO";
  besetzt.days[3] = { ...besetzt.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  besetzt.pers = [mkPers(), mkPers()];
  besetzt.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "T4-MA-STORNO", abgerechnet: "", auto: "" };
  besetzt.pers[1].perDay[3] = { funktion: "100 SI", gemeldet: "T14-MA-B", abgerechnet: "", auto: "" };

  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [offen, besetzt] };
}
const SD = { mitarbeiter: [{ id: "s1", name: "T4-MA-STORNO" }, { id: "s2", name: "T14-MA-B" }] };

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : ce que rend le verdict quand il n'y a personne.
// ------------------------------------------------------------
describe("n°197 · UNIT — un poste ouvert n'est pas une personne", () => {
  it("① ⭐ des postes tous `(offen)` ne produisent AUCUN destinataire", () => {
    const z = sakraZiele({ teamFns: [], team: [] });
    expect(z.ziele).toEqual([]);
    expect(z.anTeam, "l'app croit se rabattre sur l'équipe…").toBe(true);
    expect(z.ziele.length, "…et l'équipe est vide").toBe(0);
  });

  it("② ⭐ un nom vide n'entre jamais dans les destinataires", () => {
    const z = sakraZiele({
      teamFns: [{ name: "", funktion: "150 SA" }, { name: null, funktion: "100 SI" }],
      team: ["", null],
    });
    expect(z.ziele, "un poste sans titulaire ne se laisse pas écrire").toEqual([]);
  });

  it("③ un seul nom pourvu suffit à rendre l'action possible", () => {
    const z = sakraZiele({ teamFns: [{ name: "T14-MA-C", funktion: "100 SI" }], team: ["T14-MA-C"] });
    expect(z.ziele).toEqual(["T14-MA-C"]);
    expect(z.ziele.length > 0, "là, le bouton a un sens").toBe(true);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la semaine réelle, les deux cartes, et les six langues.
//  Sens 1 (semaine → box → verdict) : une box de postes ouverts arrive bien
//    jusqu'ici sans destinataire — c'est le cas mesuré, pas une hypothèse.
//  Sens 2 (verdict → écran → i18n) : les deux surfaces qui offrent le geste le
//    refusent désormais et le disent, dans les six langues.
// ------------------------------------------------------------
describe("n°197 · KETTE — de la semaine à l'écran, et dans six langues", () => {
  const boxen = lnBaustellenboxen(mkWeek(), {}, SD);
  const vide = boxen.find((b) => b.title === "T18-BAU-KRANK");
  const pleine = boxen.find((b) => b.title === "P-TEST17-STORNO");

  it("④ ⭐ LE CAS MESURÉ : la box existe, elle a des heures, et personne", () => {
    expect(vide, "la box est bien produite").toBeTruthy();
    expect(vide.uhrzeit, "elle a des heures — donc elle a l'air d'un vrai jour").toBe("08:00-16:00");
    expect(vide.needsLn, "et elle réclame un LN").toBe(true);
    expect(vide.team, "mais aucun titulaire").toEqual([]);
    expect(sakraZiele(vide).ziele, "donc aucun destinataire").toEqual([]);
  });

  it("⑤ ⭐ DIFFÉRENTIEL — la box voisine de la MÊME semaine a bien ses gens", () => {
    expect(sakraZiele(pleine).ziele).toEqual(["T4-MA-STORNO", "T14-MA-B"]);
    // Le même code produit les deux : la dérivation ne rate personne.
    expect(sakraZiele(vide).ziele.length).toBe(0);
    expect(sakraZiele(pleine).ziele.length).toBe(2);
  });

  it("⑥ ⭐ la carte de BOX refuse l'acte impossible et écrit la raison", () => {
    expect(VUE.includes("const bNiemand = !bz.ziele.length;")).toBe(true);
    expect(VUE.includes('<button className="btn-mini" disabled={bNiemand}'),
      "le bouton n a plus l air actif").toBe(true);
    expect(VUE.includes(`{bNiemand &&`), "et la raison est visible, pas seulement en title").toBe(true);
  });

  it("⑦ ⭐ la carte PAR JOUR aussi — le balayage couvre les deux surfaces", () => {
    expect(VUE.includes('<button className="btn-mini" disabled={!zz.ziele.length}')).toBe(true);
    expect(VUE.includes("{!zz.ziele.length &&")).toBe(true);
  });

  it("⑧ ⭐ « LN selbst hochladen » SURVIT — c'est la voie (c) du Wortlaut §14, "
    + "la seule qui aboutit quand personne n'est planifié", () => {
    expect(VUE.includes('onClick={() => lnUploadStart(box)}')).toBe(true);
    // Elle n'est jamais desactivee : aucun `disabled` ne la touche.
    expect(VUE.includes('disabled={bNiemand} onClick={() => lnUploadStart(box)}')).toBe(false);
  });

  it("⑨ ⭐ I6 — la chaîne nouvelle voyage avec ses CINQ traductions", () => {
    for (const lg of ["fr", "en", "tr", "pl", "ro"]) {
      const dict = I18N[lg] || {};
      expect(Object.prototype.hasOwnProperty.call(dict, CLE), `langue manquante: ${lg}`).toBe(true);
      expect(String(dict[CLE] || "").trim().length, `traduction vide: ${lg}`).toBeGreaterThan(10);
      expect(dict[CLE], `${lg} n'est pas resté en allemand`).not.toBe(CLE);
    }
  });

  it("⑩ ⭐ et l'écran l'emploie vraiment — une chaîne traduite mais jamais "
    + "affichée ne corrige rien", () => {
    expect(VUE.includes(`tt("${CLE}")`)).toBe(true);
  });
});
