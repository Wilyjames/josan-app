// C2-SICHT-MA-DELTA (compte 2, lot interne I103, 19.12.2026) — la pose n essai a avancé (c66236039a → 453bb89053, fusion 112).
// Delta : 0 migration nouvelle (1 commentaire changé dans 20261218595600) ; pruefen.mjs --check = 0 sur 43 fichiers.
// Ici les deux nouveautés qui touchent ce que voit une personne :
//   A25 v2/ansicht/terrain/kennungNamen.js — la Kennung d'une raison de verdict remplacée par un nom selon namenRegel ;
//   A32 v2/ansicht/zweiter/ (« Zweite Verantwortung ») — porte : clé + droit role_permissions ansicht.entscheidungen.
// Monde piégé ; convention F43 : `it` = sain, `it.fails` = fuite. Lus, jamais modifiés.
import { describe, it, expect, afterEach } from "vitest";
import { verdikteMitNamen, EINE_PERSON } from "../../modules/v2/ansicht/terrain/kennungNamen.js";
import { namenRegel } from "../../modules/planspiel1215/lesen/innen/_innen.js";
import { zweiterSichtbar, ZWEITER_RECHT } from "../../modules/v2/ansicht/zweiter/zweiterStand.js";
import { ZWEITER_SCHALTER } from "../../modules/v2/dossier/zweiter.js";
import { rollenMitRecht } from "../../lib/rechte.js";

const STAMM = [
  { id: "m1", name: "Anna Selbst", kuerzel: "ASE", wohnort: "Köln" },
  { id: "m2", name: "Bruno Fremd", kuerzel: "BFR", wohnort: "Dresden" },
];
const VERDIKTE = () => [{ id: "v1", gruende: ["Team besetzbar, aber noch zu bestätigen: m2", "Fahrer fehlt: BFR", "Bestätigt: m1"] }];
const text = (r) => r.flatMap((v) => v.gruende).join(" | ");

describe("C2-SICHT-MA-DELTA · A25 kennungNamen — la Kennung devient un nom selon le profil", () => {
  it("Mitarbeiter (selbst = m1) : « Du » pour lui, « eine Person » pour le collègue ; jamais un nom ni une Kennung d'autrui", () => {
    const t = text(verdikteMitNamen(VERDIKTE(), { profil: "mitarbeiter", selbst: "m1", mitarbeiter: STAMM, namenRegel }));
    expect(t).toContain("Bestätigt: Du");
    expect(t).toContain(`noch zu bestätigen: ${EINE_PERSON}`);
    expect(t).not.toMatch(/Bruno|Fremd|BFR|\bm2\b|Dresden|Köln/);
  });
  it("Mitarbeiter sans selbst (la carte Leitung l'appelle ainsi) : aucun nom, pas même le sien", () => {
    const t = text(verdikteMitNamen(VERDIKTE(), { profil: "mitarbeiter", selbst: null, mitarbeiter: STAMM, namenRegel }));
    expect(t).not.toMatch(/Anna|Bruno|ASE|BFR|\bm[12]\b|Du\b/);
  });
  it("profil inconnu / règle pas encore chargée : « eine Person », jamais l'id", () => {
    for (const r of [verdikteMitNamen(VERDIKTE(), { profil: "gast", mitarbeiter: STAMM, namenRegel }), verdikteMitNamen(VERDIKTE(), { profil: "chefin", mitarbeiter: STAMM, namenRegel: null })])
      expect(text(r)).not.toMatch(/Anna|Bruno|ASE|BFR|\bm[12]\b/);
  });
  it("contre-épreuve : le bureau (chefin) lit les vrais noms (le piège est réel)", () => {
    const t = text(verdikteMitNamen(VERDIKTE(), { profil: "chefin", mitarbeiter: STAMM, namenRegel }));
    expect(t).toContain("Bruno Fremd");
    expect(t).not.toMatch(/Dresden|Köln/);   // le nom, jamais la ville
  });
});

describe("C2-SICHT-MA-DELTA · A32 Zweite Verantwortung — qui voit la carte", () => {
  const AN = (k) => k === ZWEITER_SCHALTER || k === "concept:v2_dossier_1218";
  it("le droit est ansicht.entscheidungen, porté par master, chefin, qm — jamais mitarbeiter", () => {
    expect(ZWEITER_RECHT).toBe("ansicht.entscheidungen");
    expect(rollenMitRecht(ZWEITER_RECHT)).not.toContain("mitarbeiter");
  });
  it("clés AN : un compte Mitarbeiter (aucun profil du bureau) ne voit pas la carte ; un compte sans profil non plus", () => {
    expect(zweiterSichtbar({ karte: AN, ich: { role: "mitarbeiter", drole: null } })).toBe(false);
    expect(zweiterSichtbar({ karte: AN, ich: { role: "mitarbeiter", drole: "mitarbeiter" } })).toBe(false);
    expect(zweiterSichtbar({ karte: AN, ich: null })).toBe(false);
  });
  it("un profil du bureau sans le droit (einsatzleiter, lohn) ne la voit pas ; la chefin, oui (contre-épreuve)", () => {
    expect(zweiterSichtbar({ karte: AN, ich: { drole: "einsatzleiter" } })).toBe(false);
    expect(zweiterSichtbar({ karte: AN, ich: { drole: "lohn" } })).toBe(false);
    expect(zweiterSichtbar({ karte: AN, ich: { drole: "chefin" } })).toBe(true);
  });
  it("clé AUS : personne, pas même la chefin", () => {
    expect(zweiterSichtbar({ karte: () => false, ich: { drole: "chefin" } })).toBe(false);
  });
});
