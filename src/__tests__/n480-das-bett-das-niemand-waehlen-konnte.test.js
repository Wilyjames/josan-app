// ============================================================
//  n°480 — LE SÉLECTEUR DE LIT NE PROPOSAIT JAMAIS LES LITS QUE LA MAISON
//  PORTE DÉJÀ, DONC L'AVERTISSEMENT DE LA RÈGLE 15 ÉTAIT INATTEIGNABLE.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°25 : « le sélecteur de lit de "+ einquartieren" ne propose jamais les
//  noms de lits déjà portés par les Belegungen ("M06", "M09", "M10") mais
//  seulement B1 à B8, et aucun écran ne permet de renseigner u.betten »).
//
//  CE QUI SE PASSAIT. `bettenListe` est le CATALOGUE d'une maison : les noms
//  qu'elle s'est donnés (`u.betten`), sinon B1…B{plaetze}. Le parc réel, semé
//  par l'import, porte des Belegungen dont le lit s'appelle « M06 » — nommé
//  d'après l'homme qui y dort — et aucun écran ne remplit `u.betten`. Le
//  sélecteur ne proposait donc QUE B1…B8 : impossible de viser le lit « M06 »,
//  donc impossible de déclencher l'avertissement de la règle 15 (« B3 belegt
//  14.–18.09 »), qui est toute la raison du champ. Un avertissement qu'aucun
//  geste ne peut déclencher n'existe pas.
//
//  LE CORRECTIF ne touche pas au catalogue, et c'est important : `bettenListe`
//  reste la réponse à « quels lits cette maison a-t-elle ? », celle que lit un
//  compte de places. Ce qui s'ajoute, `bettenNamen`, répond à « quels noms de
//  lit cette maison connaît-elle ? » — catalogue d'abord, dans son ordre, puis
//  ce que les séjours écrivent. C'est la question d'un SÉLECTEUR.
//
//  LA RÈGLE 15 N'EST PAS TOUCHÉE : un lit déjà pris n'est toujours pas un
//  refus (« le chantier tourne la nuit, un homme arrive à 23 h »), la porte
//  avertit, trace et sonne. Le banc le mesure, pour que ce correctif ne puisse
//  pas devenir un verrou par accident.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo } from "../lib/storage.js";
import { bettenListe, bettenNamen } from "../modules/unterkunft/logic.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";

const RACINE = join(import.meta.dirname, "..", "..");
const SCHIRM = readFileSync(join(RACINE, "src/modules/unterkunft/components/UnterkunftHaeuser.jsx"), "utf8");

/** Une maison de six places dont trois lits portent le nom de leur dormeur. */
const HAUS = { id: "u-n480", name: "VT2609-U01", plaetze: 6, belegungen: [
  { id: "b1", name: "M06", bett: "M06", von: "2026-12-01", bis: "2026-12-20" },
  { id: "b2", name: "M09", bett: "M09", von: "2026-12-01", bis: "2026-12-20" },
  { id: "b3", name: "M10", bett: "B2", von: "2026-12-01", bis: "2026-12-20" },
  { id: "b4", name: "M11", bett: "", von: "2026-12-01", bis: "2026-12-20" },
] };

describe("n°480 · le sélecteur propose les lits que la maison connaît", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("① LE DÉFAUT, mesuré : le catalogue seul ignore « M06 » et « M09 »", () => {
    expect(bettenListe(HAUS)).toEqual(["B1", "B2", "B3", "B4", "B5", "B6"]);
    for (const nom of ["M06", "M09"]) expect(bettenListe(HAUS), nom).not.toContain(nom);
  });

  it("② les noms connus : le catalogue dans son ordre, puis ce que les séjours écrivent", () => {
    expect(bettenNamen(HAUS)).toEqual(["B1", "B2", "B3", "B4", "B5", "B6", "M06", "M09"]);
    // « B2 » est déjà du catalogue : un lit nommé deux fois ne compte qu'une.
    expect(bettenNamen(HAUS).filter((b) => b === "B2").length).toBe(1);
    // Un séjour sans lit nommé n'ajoute rien, et la casse ne fabrique pas de doublon.
    expect(bettenNamen({ plaetze: 1, belegungen: [{ bett: "b1" }, { bett: " B1 " }] })).toEqual(["B1"]);
  });

  it("③ un catalogue explicite reste souverain, et les séjours s'y ajoutent", () => {
    const mit = { plaetze: 2, betten: ["Zimmer 2 links", "Container A"],
      belegungen: [{ bett: "Container A" }, { bett: "Dachkammer" }] };
    expect(bettenListe(mit)).toEqual(["Zimmer 2 links", "Container A"]);
    expect(bettenNamen(mit)).toEqual(["Zimmer 2 links", "Container A", "Dachkammer"]);
  });

  it("④ les séjours peuvent venir d'ailleurs que de la maison, et rien ne casse à vide", () => {
    expect(bettenNamen({ plaetze: 2 }, [{ bett: "M06" }])).toEqual(["B1", "B2", "M06"]);
    expect(bettenNamen({ plaetze: 2 }, [])).toEqual(["B1", "B2"]);
    expect(bettenNamen(null)).toEqual([]);
    expect(bettenNamen({ plaetze: 0, belegungen: [{ bett: "M06" }] })).toEqual(["M06"]);
  });

  it("⑤ l'écran lit les noms CONNUS, plus le catalogue seul", () => {
    expect(SCHIRM).toContain("{bettenNamen(u).map((b) => <option key={b} value={b}>🛏 {b}</option>)}");
    expect(SCHIRM, "l'ancienne source du sélecteur est partie")
      .not.toContain("{bettenListe(u).map((b) =>");
  });

  it("⑥ la règle 15 tient : viser un lit pris AVERTIT, il ne refuse pas", async () => {
    const u = await unterkunftRepository.anlegen({ name: "VT2609-U01", plaetze: 6, typ: "wohnung" }, "Unterkunft");
    const a = await unterkunftRepository.belegen(u.id, { name: "M06", bett: "M06",
      von: "2026-12-01", bis: "2026-12-20" }, "Unterkunft");
    expect(a, "le premier séjour est écrit").toBeTruthy();
    // Le même lit, les mêmes nuits : la porte écrit ET avertit.
    const b = await unterkunftRepository.belegen(u.id, { name: "M12", bett: "M06",
      von: "2026-12-05", bis: "2026-12-10" }, "Unterkunft");
    expect(b, "le séjour n'est PAS refusé — règle 15").toBeTruthy();
    expect(b.warnung || b.hinweis || b.bettWarnung, "et il AVERTIT, c'est la règle 15").toBeTruthy();
    const liste = await unterkunftRepository.liste();
    const haus = liste.find((x) => x.id === u.id);
    expect(haus.belegungen.length, "les deux séjours sont là").toBe(2);
    // Et le lit litigieux est maintenant proposable : c'est ce qui manquait.
    expect(bettenNamen(haus)).toContain("M06");
  });
});
