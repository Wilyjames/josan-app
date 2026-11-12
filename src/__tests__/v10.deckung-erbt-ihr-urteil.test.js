// ============================================================
//  V10 · LA COUVERTURE HÉRITE SON VERDICT, ELLE NE L'INVENTE PAS.
//
//  12.09.2026, ordre de le propriétaire : « tout ce qui est nicht gespielt doit se
//  jouer et tout ce qui est fail doit se corriger… et qu'on soit vert à
//  100 % ».
//
//  LE CAS. Quinze gestes du Drehbuch restaient « FREI — sans recette » :
//  « M02 : Sicherheitsunterweisung (UP) du 29.09. », un par homme et par jour.
//  Ils n'ont PAS de recette, et c'est juste : l'écran Anträge du Mitarbeiter
//  n'ouvre aucune porte qui déposerait une Sicherheitsunterweisung (vérifié au
//  code, et écrit dans rz-ma-antrag : « l'UP se pose côté Verwaltung »). Le
//  Drehbuch y nomme l'ÉTAT de la journée de l'homme, pas un geste qu'il ferait.
//  Le MÊME fait est joué et mesuré par la Verwaltung, le même jour :
//  « Schulung de M02 enregistrée (8 h) », recette rz-vw-schulung.
//
//  LE PIÈGE QUE CE BANC GARDE. Inscrire ces quinze lignes en PASS « parce que
//  c'est couvert » fabriquerait quinze verts qui ne peuvent pas rougir — la
//  forme de faux vert qui a déjà coûté une mesure entière à la campagne. La
//  couverture HÉRITE donc : si le geste couvrant est rouge, la couverture est
//  rouge ; s'il n'existe pas, rien n'est inscrit et le manque est dit.
//
//  CE BANC NE PROUVE PAS que les quinze faits sont vrais à l'écran — c'est le
//  geste de la Verwaltung qui le prouve, et lui seul.
// ============================================================
import { describe, it, expect } from "vitest";
import { DECKUNGEN, deckungenBerechnen } from "../../scripts/v10/kampagne/deckung-eintragen.mjs";

/** Un registre de poche : la carte « dernier état par geste » qu'attend le calcul. */
function registre(lignes) {
  return new Map(lignes.map((l) => [l.id, l]));
}
const UP = (id, tag, ma) => ({ id, tag, text: `${ma} : Sicherheitsunterweisung (UP) du 29.09.`, statut: "FREI", familie: "frei" });
const SCHULUNG = (id, tag, ma, statut) => ({ id, tag, text: `Schulung de ${ma} enregistrée (8 h)`, statut, familie: "vw-schulung" });

describe("V10 · la couverture hérite son verdict", () => {
  it("① un geste sans porte hérite du VERT de celui qui mesure le même fait, et le nomme", () => {
    const { zu, ohne } = deckungenBerechnen(registre([
      UP("2026-09-29|mitarbeiter|1", "2026-09-29", "M02"),
      SCHULUNG("2026-09-29|verwaltung|0", "2026-09-29", "M02", "PASS"),
    ]));
    expect(ohne).toEqual([]);
    expect(zu).toHaveLength(1);
    expect(zu[0].statut, "le verdict est hérité, pas décidé").toBe("PASS");
    expect(zu[0].gedeckt_durch, "et la source est nommée").toBe("2026-09-29|verwaltung|0");
    expect(zu[0].grund).toMatch(/verdict HÉRITÉ de 2026-09-29\|verwaltung\|0/);
    expect(zu[0].deckung).toBe("ma-up");
  });

  it("② CE VERT PEUT ROUGIR : si le geste couvrant est rouge, la couverture l'est aussi", () => {
    // Le contrôle qui donne sa valeur au ①. Sans lui, « couvert » voudrait
    // dire « vert quoi qu'il arrive », et quinze lignes du bilan mentiraient.
    const { zu } = deckungenBerechnen(registre([
      UP("2026-09-29|mitarbeiter|1", "2026-09-29", "M02"),
      SCHULUNG("2026-09-29|verwaltung|0", "2026-09-29", "M02", "FAIL"),
    ]));
    expect(zu).toHaveLength(1);
    expect(zu[0].statut).toBe("FAIL");
  });

  it("③ sans geste couvrant, RIEN n'est inscrit et le manque est dit", () => {
    const { zu, ohne } = deckungenBerechnen(registre([
      UP("2026-09-29|mitarbeiter|1", "2026-09-29", "M02"),
    ]));
    expect(zu, "on n'invente pas une couverture").toEqual([]);
    expect(ohne).toHaveLength(1);
    expect(ohne[0].id).toBe("2026-09-29|mitarbeiter|1");
    expect(ohne[0].warum).toMatch(/aucun geste couvrant/);
  });

  it("④ la correspondance se fait par L'HOMME, jamais par la position dans la journée", () => {
    // Trois hommes le même jour, inscrits dans le désordre : chacun doit
    // retrouver SA Schulung. Une correspondance par rang aurait donné le
    // verdict de M03 à M02 — vert par accident.
    const { zu } = deckungenBerechnen(registre([
      UP("2026-09-29|mitarbeiter|12", "2026-09-29", "M12"),
      UP("2026-09-29|mitarbeiter|1", "2026-09-29", "M02"),
      SCHULUNG("2026-09-29|verwaltung|2", "2026-09-29", "M12", "FAIL"),
      SCHULUNG("2026-09-29|verwaltung|0", "2026-09-29", "M02", "PASS"),
    ]));
    const par = Object.fromEntries(zu.map((l) => [l.id, l]));
    expect(par["2026-09-29|mitarbeiter|1"].statut, "M02 suit M02").toBe("PASS");
    expect(par["2026-09-29|mitarbeiter|12"].statut, "M12 suit M12").toBe("FAIL");
  });

  it("⑤ un geste couvrant d'un AUTRE JOUR ne couvre rien", () => {
    // Le même homme a une Schulung le 30.09 ; elle ne peut pas prouver sa
    // journée du 29.09.
    const { zu, ohne } = deckungenBerechnen(registre([
      UP("2026-09-29|mitarbeiter|1", "2026-09-29", "M02"),
      SCHULUNG("2026-09-30|verwaltung|0", "2026-09-30", "M02", "PASS"),
    ]));
    expect(zu).toEqual([]);
    expect(ohne).toHaveLength(1);
  });

  it("⑥ un geste déjà VERT n'est jamais réécrit", () => {
    const { zu } = deckungenBerechnen(registre([
      { ...UP("2026-09-29|mitarbeiter|1", "2026-09-29", "M02"), statut: "PASS" },
      SCHULUNG("2026-09-29|verwaltung|0", "2026-09-29", "M02", "FAIL"),
    ]));
    expect(zu, "une mesure vivante prime sur toute couverture").toEqual([]);
  });

  it("⑦ la règle dit POURQUOI la porte n'existe pas — un refus exige son motif", () => {
    const r = DECKUNGEN.find((d) => d.nom === "ma-up");
    expect(r, "la règle ma-up existe").toBeTruthy();
    const m = r.re.exec("M02 : Sicherheitsunterweisung (UP) du 29.09.");
    expect(m, "elle reconnaît la phrase du Drehbuch").toBeTruthy();
    expect(r.warum(m)).toMatch(/n'a pas de porte côté Mitarbeiter/);
    expect(r.warum(m)).toMatch(/Verwaltung/);
  });
});
