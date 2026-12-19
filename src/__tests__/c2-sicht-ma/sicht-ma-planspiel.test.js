// C2-SICHT-MA-PLANSPIEL (compte 2, lot F52) — méthode F43 appliquée à lesen/innen/** et lesen/liste.js :
// que voit un compte MITARBEITER, ou un profil hors bureau ? Noms, absences, motifs, montants, ville.
// Les 9 lecteurs de domaine déjà mesurés (antraege, wochenplan, unterkunft, verwaltung, kraftstoff, fahrgemeinschaft, qm,
// fuhrpark, material) sont dans sicht-ma-innen.test.js (même dossier). Déjà prouvé ailleurs, non refait : mitarbeiter.js et
// baustelle.js (RELECTURE-PLANSPIEL B1, B2, B3), homonymes nom → id (B4).
//
// Convention F43 : `it` = sain ou constat (vert) ; `it.fails` = attendu (vert tant que la fuite existe) ; C2_ROUGE=1 → rouge.
import { describe, it, expect } from "vitest";
import { PROFIL_INNEN } from "../../modules/planspiel1215/lesen/innen/profil/index.js";
import { lesenListe } from "../../modules/planspiel1215/lesen/liste.js";
import { lesenInnenBerichte } from "../../modules/planspiel1215/lesen/innen/berichte.js";
import { lesenInnenKommunikation } from "../../modules/planspiel1215/lesen/innen/kommunikation.js";
import { wocheKw51 } from "../../modules/planspiel1215/lesen/innen/__tests__/_domaenen-hilfe.js";

// F52 : P1, L1a, L1b, B1 corrigés par PLANSPIEL-3 (profil/kern.js, liste.js, berichte.js) — `.fails` retirés ; les « constat »
//  qui figeaient la fuite sont devenus la preuve du correctif.
const fall = it;
const ABWESEND = /abwesen|krank|urlaub|arbeitsunf|\bAU\b/i;

// Un dossier en cours : la Krankmeldung du COLLÈGUE m2, dont le 1er pas est porté par le profil « mitarbeiter ».
const kette = (id, modell, schritte, lage, ma) => ({ kette: { id, kontext: { ma, folge: { modell, schritte } } }, lage });
const DOSSIERS = { ketten: [
  kette("k-krank-m2", { id: "d1_app_krankmeldung", name: "Krankmeldung bestätigen" }, [{ nr: 1, profil: "mitarbeiter" }, { nr: 2, profil: "einsatzleiter" }],
    [{ nr: 1, titel: "Krankmeldung bestätigen", stand: "offen", aufgabe: { deadline: "2026-12-17" } }], "m2"),
] };

const LISTE_Q = () => ({
  kw: "2026-12-14", selbst: "Anna Selbst", mitarbeiter: [],
  baustellen: { standard: "2026-12-14", wochen: [{ montag: "2026-12-14", kw: "51", gelesen: true, mit: [
    { id: "bau.nord", name: "BS Nord", schichten: 3, stunden: 24, leute: [{ name: "Anna Selbst" }], zustand: { art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" } },
    { id: "bau.sued", name: "BS Süd", schichten: 4, stunden: 32, leute: [{ name: "Bruno Fremd" }], zustand: { art: "offen", zeichen: "!", wort: "2 offen" } },
  ] }] },
  ablaeufe: { eintraege: [{ art: "ablauf", id: "d1_app_krankmeldung", name: "Krankmeldung bestätigen", von: 2 }] },
  dossiers: DOSSIERS, signale: { eintraege: [] },
});

const BERICHTE_Q = { tbStand: { personen: [
  { profil_id: "p2", soll: 20, erfasst: 18, offen: ["2026-12-15"], letzter_tag: "2026-12-17" },
  { profil_id: "p1", soll: 20, erfasst: 20, offen: [], letzter_tag: "2026-12-17" }] },
weeks: wocheKw51(), baustellen: [{ id: "bs1", name: "BS Nord" }], signale: [] };

describe("C2-SICHT-MA-PLANSPIEL (F52) · ce que voit un compte Mitarbeiter", () => {
  // ── P1 · profil/kern.js : l'intérieur du profil « mitarbeiter », ouvert par un compte MA (betrachter === ziel) ────────
  const profilMa = () => PROFIL_INNEN.mitarbeiter({ dossiers: DOSSIERS, schalter: {} }, { kw: "2026-W51", heute: "2026-12-16", profil: "mitarbeiter" });
  it("corrigé P1 profil/kern.js : le compte MA n'y lit plus le dossier d'un collègue ; le sien reste, en « Abwesenheit »", () => {
    const r = profilMa();
    expect(r.verweigert).toBeUndefined();
    expect(r.objekte.arbeit).toEqual([]);
    expect(r.stand.zahlen.laufend).toBe(0);
    const eigen = PROFIL_INNEN.mitarbeiter({ dossiers: DOSSIERS, schalter: {} }, { kw: "2026-W51", heute: "2026-12-16", profil: "mitarbeiter", selbst: "m2" });
    expect(eigen.objekte.arbeit.map((x) => [x.ketteId, x.ablauf, x.schritt])).toEqual([["k-krank-m2", "Abwesenheit", null]]);
    // le bureau (Leitung) garde la vue d'équipe du profil
    expect(PROFIL_INNEN.mitarbeiter({ dossiers: DOSSIERS, schalter: {} }, { kw: "2026-W51", heute: "2026-12-16", profil: "chefin" }).objekte.arbeit.length).toBe(1);
  });
  fall("attendu P1 : aucun Ablauf d'une autre personne, aucun nom d'Ablauf d'absence pour un compte MA", () => {
    const r = profilMa();
    const s = JSON.stringify({ arbeit: r.objekte.arbeit, laufend: r.ablaeufe.laufend, kommend: r.ablaeufe.kommend });
    expect(s).not.toContain("k-krank-m2");
    expect(s).not.toMatch(ABWESEND);
  });

  // ── L1 · liste.js : la vue Liste de la ville n'a aucune garde de profil ──────────────────────────────────────────────
  it("corrigé L1 liste.js : le compte MA ne reçoit ni compteur d'équipe ni la Baustelle des autres ; le bureau, si", () => {
    const r = lesenListe(LISTE_Q(), { profil: "mitarbeiter", heute: "2026-12-16" });
    const a = r.zeilen.find((z) => z.id === "ablauf:d1_app_krankmeldung");
    expect(a.kwWort).toBe("KW 51: nicht gelesen");
    expect(r.zeilen.map((z) => z.id)).not.toContain("bau.sued");
    expect(JSON.stringify(r)).not.toContain("Bruno");   // sain : aucun nom d'un autre
    const c = lesenListe(LISTE_Q(), { profil: "chefin", heute: "2026-12-16" });
    expect(c.zeilen.find((z) => z.id === "ablauf:d1_app_krankmeldung").kwWort).toBe("KW 51: 1 offene Frist · 1 läuft");
    expect(c.zeilen.map((z) => z.id)).toContain("bau.sued");
  });
  fall("attendu L1a liste.js : pour un compte MA, aucun compteur sur un Ablauf d'absence (motif + équipe)", () => {
    const r = lesenListe(LISTE_Q(), { profil: "mitarbeiter", heute: "2026-12-16" });
    const a = r.zeilen.filter((z) => z.art === "ablauf" && ABWESEND.test(z.titel));
    expect(a.filter((z) => z.kwZahl != null || /läuft|Frist/.test(z.kwWort || ""))).toEqual([]);
  });
  fall("attendu L1b liste.js : pour un compte MA, seulement les Baustellen où il travaille (pas « BS Süd » de Bruno, 4 Schichten · 32 Std.)", () => {
    const r = lesenListe(LISTE_Q(), { profil: "mitarbeiter", heute: "2026-12-16" });
    expect(r.zeilen.filter((z) => z.art === "baustelle").map((z) => z.id)).toEqual(["bau.nord"]);
  });

  // ── B1 · berichte.js : le Tagesbericht de chaque compte ────────────────────────────────────────────────────────────
  it("corrigé B1 berichte.js : le compte MA reçoit SON Tagesbericht (p1), pas celui de p2 ; le bureau voit les deux", () => {
    const r = lesenInnenBerichte(BERICHTE_Q, { profil: "mitarbeiter", selbst: "p1", heute: "2026-12-18", rechte: ["berichte"] });
    expect(r.objekte.filter((x) => x.art === "tagesbericht").map((x) => x.id)).toEqual(["tagesbericht:p1"]);
    const b = lesenInnenBerichte(BERICHTE_Q, { profil: "teamleiter", heute: "2026-12-18", rechte: ["berichte"] });
    expect(b.objekte.filter((x) => x.art === "tagesbericht").map((x) => x.id).sort()).toEqual(["tagesbericht:p1", "tagesbericht:p2"]);
  });
  fall("attendu B1 berichte.js : un compte MA ne reçoit rien du Tagesbericht d'un autre", () => {
    const r = lesenInnenBerichte(BERICHTE_Q, { profil: "mitarbeiter", selbst: "p1", heute: "2026-12-18", rechte: ["berichte"] });
    expect([...r.objekte.map((x) => x.id), ...r.links.map((l) => l.nach)].filter((x) => /p2/.test(x))).toEqual([]);
  });

  // ── sain ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
  it("sain kommunikation.js : ni le texte d'un message, ni un fil privé d'autres personnes (motif « Krankheit » dans le texte)", () => {
    const r = lesenInnenKommunikation({ nachrichten: [
      { id: "x1", faden: "team", art: "text", ts: "2026-12-15T08:00:00Z", text: "Bruno ist krank", von: "bruno@firma.de" },
      { id: "x3", faden: "carla@firma.de|bert@firma.de", art: "aufgabe", ts: "2026-12-16T08:00:00Z", text: "Krankheit Bruno", aufgabe: { erledigt: false } }],
    faeden: [{ id: "team", art: "team", name: "Ganzes Team" }], signale: [] }, { profil: "mitarbeiter", selbst: "m1", heute: "2026-12-18", rechte: ["msgs"] });
    const s = JSON.stringify(r);
    for (const w of ["Bruno", "Krank", "krank", "carla", "bert"]) expect(s).not.toContain(w);
  });
  it("sain liste.js : un profil hors bureau sans `selbst` ne reçoit aucun nom", () => {
    const r = lesenListe({ ...LISTE_Q(), selbst: null }, { profil: "mitarbeiter", heute: "2026-12-16" });
    expect(JSON.stringify(r)).not.toMatch(/Bruno|Anna|"Du"/);
  });
});
