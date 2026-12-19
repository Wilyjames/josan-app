// ============================================================
//  RACCORD (19.12.2026, C2-PATCHS-JS 03b) — F40 B3, la part que planspiel3-f43 ne couvrait pas : le BUREAU qui a choisi une
//  personne (`ma`) recevait encore les compteurs de toute l'équipe. Avec 03b : seulement cette personne ; sans `ma` : toute
//  l'équipe (inchangé) ; le compte MA (F43 B1, déjà corrigé par planspiel3-f43) reste à lui-même. Données inventées ;
//  aucun fichier de paie importé.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenInnenMitarbeiter } from "../../modules/planspiel1215/lesen/innen/mitarbeiter.js";

const q = { mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bert" }],
  schichten: [{ ma: "m2", datum: "2026-12-15", abwesend: true }, { ma: "m2", datum: "2026-12-16", abwesend: true }, { ma: "m1", datum: "2026-12-15", abwesend: false, baustelle: "X" }],
  antraege: [{ ma: "m2", art: "Urlaub", datum: "2026-12-17" }], tankanfragen: [{ ma: "m2", datum: "2026-12-15" }] };
const zahlen = (x) => [x.stand.zahlen.schichten, x.stand.zahlen.antraege, x.stand.zahlen.tankanfragen];

describe("F40 B3 · compteurs de l'intérieur Mitarbeiter", () => {
  it("compte MA (« Du ») : seulement ses chiffres (F43 B1, planspiel3-f43)", () => {
    expect(zahlen(lesenInnenMitarbeiter(q, { profil: "mitarbeiter", selbst: "m1", heute: "2026-12-18" }))).toEqual([1, 0, 0]);
  });
  it("bureau qui a choisi m1 : seulement les chiffres de m1 (03b)", () => {
    expect(zahlen(lesenInnenMitarbeiter(q, { profil: "chefin", ma: "m1", heute: "2026-12-18" }))).toEqual([1, 0, 0]);
  });
  it("bureau sans choix : toute l'équipe (inchangé)", () => {
    expect(zahlen(lesenInnenMitarbeiter(q, { profil: "chefin", heute: "2026-12-18" }))).toEqual([3, 1, 1]);
  });
});
