// ============================================================
//  LES 200 SCÉNARIOS — ⑥ LES CHEFS ET LES CLOISONS (171 à 200)
//
//  Qui voit quoi, qui décide quoi, et ce que l'entreprise lit à la fin :
//  rentabilité, projets, avenants, logements. Plus les cas extrêmes — la
//  sauvegarde, la démo, la remise à zéro — ceux qui ne servent qu'une fois
//  mais où l'erreur coûte tout.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { DISPO_ALLOW, darfSchreiben, DISPO_PLAN_SCHREIBT, MATERIAL_SCHREIBT, FUHRPARK_SCHREIBT, DROLE_LABEL, schreibRollen } from "../lib/roles.js";
import { projektIst, budgetStand, nachtragKandidaten, mitIstKorrektur, baustellenRegister, NACHTRAG_STATUS } from "../modules/projekte/logic.js";
import { verschwendung, belegungAm, auslastungAm, kostenJeKopf, unterkunftImpakt } from "../modules/unterkunft/logic.js";
import { STATE_KEYS, BACKUP_KEYS, ZUSATZ_BACKUP_KEYS } from "../lib/backup.js";
import { emptyBlock } from "../lib/woche.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const LUNDI = new Date("2026-08-03T00:00:00").toISOString();
const AUJ = new Date("2026-08-07T08:00:00");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

function projetWoche({ status = "", mat = [], anr = "A-1", tage = [0, 1, 2] } = {}) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = "Kaiserslautern Hbf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr, status };
  }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d)
    ? { gemeldet: "Dorian Hellmann", abgerechnet: "", funktion: "100 SI" }
    : { gemeldet: "", abgerechnet: "", funktion: "" })) }];
  b.mat = mat;
  return [{ tag: "KW32", monday: LUNDI, blocks: [b] }];
}
const PROJEKT = { id: "p1", name: "InfraGo KL", kunde: "InfraGo", projektNr: "P-100",
  anrs: ["A-1"], zeitraum: { von: "2026-08-01", bis: "2026-08-31" },
  budget: { gesamt: 10000 }, sollMaterial: [{ name: "Kabel", menge: 300 }] };

// ============================================================
describe("⑥ les cloisons — qui voit quoi", () => {
  // DÉCISION 08.08 (le propriétaire) : « le unterkunft doit etre un profil a part …
  // le fahrgemeinschat doit egalement etre un profil a part ». Ce test exigeait
  // DOUZE : il gravait l'état d'avant, pas une règle. Quatorze désormais — et
  // il continue d'exiger que chacun porte un nom, ce qui est la vraie règle.
  it("171 · les quinze profils existent et portent chacun son nom", () => {
    // 01.10.2026 : quinze profils depuis le Qualitatsmanagement (Wortlaut 286).
    expect(Object.keys(DISPO_ALLOW)).toHaveLength(15);
    for (const r of Object.keys(DISPO_ALLOW)) expect(DROLE_LABEL[r], r).toBeTruthy();
    for (const r of ["unterkunft", "fahrgemeinschaft"])
      expect(DISPO_ALLOW[r], r + " doit être un profil, pas seulement un écran").toBeTruthy();
  });

  it("171b · un profil qui porte un module doit pouvoir l'ÉCRIRE", () => {
    // Le défaut le plus courant de cette campagne : un menu ouvert, une main
    // liée. Qui répond de l'Unterkunft doit pouvoir la tenir.
    expect(schreibRollen("unterkunft", null)).toContain("unterkunft");
    expect(schreibRollen("fahrgemeinschaft", null)).toContain("fahrgemeinschaft");
    // …sans déposséder ceux qui l'avaient : la planification et la Verwaltung.
    expect(schreibRollen("unterkunft", null)).toEqual(
      expect.arrayContaining(["einsatzleiter", "verwaltung"]));
    expect(schreibRollen("fahrgemeinschaft", null)).toEqual(
      expect.arrayContaining(["einsatzleiter", "fuhrpark"]));
  });

  it("171c · les accès demandés le 08.08 sont en place", () => {
    // Kfz-Versicherung + Kfz-Kosten pour la Verwaltung — elle tient déjà les
    // coûts ; ceux des véhicules ne remontaient qu'au Kraftstoff et au Fuhrpark.
    expect(DISPO_ALLOW.verwaltung).toEqual(expect.arrayContaining(["fzversicherung", "fzkosten"]));
    // Abwesenheiten côté Verwaltung ET côté Lohn.
    expect(DISPO_ALLOW.verwaltung).toContain("abwesenheiten");
    expect(DISPO_ALLOW.lohn).toContain("abwesenheiten");
    // L'Einsatzleitung garde l'Unterkunft.
    expect(DISPO_ALLOW.einsatzleiter).toContain("unterkunft");
    // Et le Statistiker cesse d'être le seul profil sans messagerie.
    for (const r of Object.keys(DISPO_ALLOW))
      expect(DISPO_ALLOW[r], r + " doit pouvoir recevoir un message").toContain("msgs");
  });

  it("172 · le Material ne voit QUE son domaine — pas la paie, pas le médical", () => {
    const v = DISPO_ALLOW.material;
    expect(v).toContain("material");
    expect(v, "les salaires ne le regardent pas").not.toContain("lohn");
    expect(v, "le médical encore moins").not.toContain("medizinisch");
  });

  it("173 · le Kraftstoff lit le plan mais ne l'écrit pas", () => {
    expect(DISPO_ALLOW.kraftstoff).toContain("fuel");
    expect(DISPO_PLAN_SCHREIBT, "seuls ceux-là touchent au plan").not.toContain("kraftstoff");
  });

  it("174 · le Fuhrpark n'écrit ni le plan ni le stock", () => {
    expect(DISPO_PLAN_SCHREIBT).not.toContain("fuhrpark");
    expect(MATERIAL_SCHREIBT).not.toContain("fuhrpark");
    expect(FUHRPARK_SCHREIBT).toContain("fuhrpark");
  });

  it("175 · le Lohn voit la paie, pas les dossiers médicaux", () => {
    expect(DISPO_ALLOW.lohn).toContain("lohn");
    expect(DISPO_ALLOW.lohn).not.toContain("medizinisch");
  });

  it("176 · seule la Verwaltung ouvre le médical", () => {
    const avec = Object.entries(DISPO_ALLOW).filter(([, v]) => v.includes("medizinisch")).map(([r]) => r);
    expect(avec.sort()).toEqual(["chefin", "master", "qm", "verwaltung"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 (Gesundheit maskiert)
  });

  it("177 · le master et la GF voient tout — c'est leur rôle", () => {
    expect(DISPO_ALLOW.master.length).toBeGreaterThan(40);
    expect(DISPO_ALLOW.chefin.length).toBeGreaterThan(40);
  });

  it("178 · la règle d'écriture se demande, elle ne se devine pas", () => {
    expect(typeof darfSchreiben).toBe("function");
    // Signature : darfSchreiben(DOMAINE, rôle) — le domaine d'abord.
    expect(darfSchreiben("plan", "einsatzleiter")).toBe(true);
    expect(darfSchreiben("plan", "kraftstoff"), "lecture seule").toBe(false);
    expect(darfSchreiben("material", "material")).toBe(true);
  });

  it("179 · le Projektmanager a ses projets, et rien de la paie", () => {
    expect(DISPO_ALLOW.projektmanager).toContain("projekte");
    expect(DISPO_ALLOW.projektmanager).not.toContain("lohn");
  });

  it("180 · aucun profil n'est vide — un rôle sans écran serait une porte fermée", () => {
    for (const [r, v] of Object.entries(DISPO_ALLOW)) expect(v.length, r).toBeGreaterThan(0);
  });
});

// ============================================================
describe("⑥ le Projektmanager — budget, Ist, avenants", () => {
  it("181 · l'Ist du projet se lit DANS LE PLAN — zéro double saisie (n°108)", () => {
    const ist = projektIst({ weeks: projetWoche(), projekt: PROJEKT, katalogKunde: { "100": 50 } });
    expect(ist.schichten).toBe(3);
    expect(ist.gesamtStunden).toBeGreaterThan(0);
  });

  it("182 · le budget consommé se compare au budget vendu", () => {
    const ist = projektIst({ weeks: projetWoche(), projekt: PROJEKT, katalogKunde: { "100": 50 } });
    const b = budgetStand(PROJEKT, ist);
    expect(b.gesamt).toBe(10000);
    expect(b.verbraucht).toBe(ist.verbraucht);
    expect(b.rest).toBe(Math.round((10000 - ist.verbraucht) * 100) / 100);
  });

  it("183 · le feu passe au rouge quand le budget est dépassé", () => {
    const ist = { verbraucht: 12000 };
    expect(budgetStand(PROJEKT, ist).stufe).toBe("ueber");
    expect(budgetStand(PROJEKT, { verbraucht: 8500 }).stufe).toBe("warnung");
    expect(budgetStand(PROJEKT, { verbraucht: 1000 }).stufe).toBe("ok");
  });

  it("184 · le matériel d'un jour STORNIERT n'entre pas dans l'Ist — donc pas en avenant", () => {
    const w = projetWoche({ status: "Storniert", mat: [{ name: "Kabel", menge: 400, einheit: "Meter", tag: 0 }] });
    const ist = projektIst({ weeks: w, projekt: PROJEKT });
    expect(ist.material).toEqual({});
    expect(nachtragKandidaten({ projekt: PROJEKT, ist }).filter((x) => x.typ === "material")).toEqual([]);
  });

  it("185 · deux unités du même article ne s'additionnent PAS (n°109)", () => {
    const w = projetWoche({ mat: [
      { name: "Kabel", menge: 400, einheit: "Meter", tag: 0 },
      { name: "Kabel", menge: 2, einheit: "Rolle", tag: 0 }] });
    const ist = projektIst({ weeks: w, projekt: PROJEKT });
    expect(Object.values(ist.material).sort((a, b) => a - b),
      "402 « Stück » ne veut rien dire").toEqual([2, 400]);
  });

  it("186 · l'avenant porte l'unité réelle du matériel, pas « Stück » en dur", () => {
    const w = projetWoche({ mat: [{ name: "Kabel", menge: 400, einheit: "Meter", tag: 0 }] });
    const ist = projektIst({ weeks: w, projekt: PROJEKT });
    const k = nachtragKandidaten({ projekt: PROJEKT, ist }).filter((x) => x.typ === "material");
    expect(k[0].einheit).toBe("Meter");
    expect(k[0].betreff).toMatch(/400 Meter/);
  });

  it("187 · une correction manuelle de l'Ist REMPLACE le plan pour ce code (n°109)", () => {
    const ist = projektIst({ weeks: projetWoche(), projekt: PROJEKT, katalogKunde: { "100": 50 } });
    const corr = mitIstKorrektur(ist, { ...PROJEKT, istKorrektur: { "100": 100 } }, { "100": 50 });
    expect(corr.stunden["100"]).toBe(100);
    expect(corr.korrigiert).toBe(true);
  });

  it("188 · sans correction saisie, le résultat est IDENTIQUE à l'automatique", () => {
    const ist = projektIst({ weeks: projetWoche(), projekt: PROJEKT, katalogKunde: { "100": 50 } });
    const corr = mitIstKorrektur(ist, PROJEKT, { "100": 50 });
    expect(corr.gesamtStunden, "les heures sans code ne doivent pas disparaître").toBe(ist.gesamtStunden);
    expect(corr.verbraucht).toBe(ist.verbraucht);
  });

  it("189 · les périodes se classent CHRONOLOGIQUEMENT, pas alphabétiquement", () => {
    const jan = { tag: "05.01-11.01.26", monday: new Date("2026-01-05T00:00:00").toISOString(),
      blocks: projetWoche()[0].blocks };
    const aug = projetWoche()[0];
    const ist = projektIst({ weeks: [aug, jan], projekt: { ...PROJEKT, zeitraum: null } });
    const ordre = ist.perioden.kw.map((p) => p.ordnung);
    expect([...ordre].sort()).toEqual(ordre);
  });

  it("190 · le circuit d'un avenant a six états nommés", () => {
    // §9.3 (08.08.2026) : « Prüfung » s'insère entre erfasst et eingereicht —
    // on ne soumet pas au client ce que personne n'a relu.
    // 04.11.2026 · AUD-D14-005 : « storniert » — le retrait d'un Nachtrag saisi par erreur (erfasst/Prüfung,
    // avec motif), annoncé par la porte (`@rueckweg nachtragStatus … (storniert)`). La liste reste fermée.
    expect(NACHTRAG_STATUS).toEqual(["erfasst", "pruefung", "eingereicht",
      "genehmigt", "abgelehnt", "abgerechnet", "storniert"]);
  });

  it("191 · le registre fusionne un chantier saisi AVEC et SANS client (n°111)", () => {
    const avec = projetWoche({ anr: "A-77" })[0].blocks[0];
    const sans = projetWoche({ anr: "A-77" })[0].blocks[0];
    for (const d of [0, 1, 2]) sans.days[d] = { ...sans.days[d], kunde: "" };
    const reg = baustellenRegister({ weeks: [{ tag: "KW32", monday: LUNDI, blocks: [avec, sans] }] });
    const total = reg.reduce((s, g) => s + g.eintraege.length, 0);
    expect(total, "même nom, même A-Nummer : une seule ligne").toBe(1);
  });
});

// ============================================================
describe("⑥ l'Unterkunft — les logements qui coûtent", () => {
  const U = [
    { id: "u1", name: "Haus Speyer", adresse: "Speyer", baustelle: "Speyer Bf", plaetze: 4,
      kostenMonat: 1200, vertragsEnde: "2026-09-15",
      belegungen: [{ maId: "m1", name: "Dorian", von: "2026-08-01", bis: "2026-08-31" }] },
    { id: "u2", name: "Haus Leer", adresse: "Wörth", baustelle: "Chantier Fini", plaetze: 3,
      kostenMonat: 900, belegungen: [] },
  ];

  it("192 · on sait qui dort où, à une date donnée", () => {
    expect(belegungAm(U[0], "2026-08-07")).toHaveLength(1);
    expect(belegungAm(U[1], "2026-08-07")).toHaveLength(0);
  });

  it("193 · le taux d'occupation et le coût par tête se calculent", () => {
    expect(auslastungAm(U[0], "2026-08-07")).toBe(0.25);
    expect(kostenJeKopf(U[0], "2026-08-07")).toBe(1200);
  });

  it("194 · un logement VIDE qui coûte est signalé — 900 € pour personne", () => {
    const f = verschwendung(U, { datum: AUJ, baustellenAktiv: ["Speyer Bf"] });
    expect(f.some((x) => x.typ === "leer" && x.unterkunftId === "u2")).toBe(true);
  });

  it("195 · un logement sans chantier ACTIF est signalé comme inutile", () => {
    const f = verschwendung(U, { datum: AUJ, baustellenAktiv: ["Speyer Bf"] });
    expect(f.some((x) => x.typ === "nutzlos" && x.unterkunftId === "u2")).toBe(true);
  });

  it("196 · un contrat qui expire dans moins de 60 jours remonte à temps", () => {
    const f = verschwendung(U, { datum: AUJ, baustellenAktiv: ["Speyer Bf"] });
    expect(f.some((x) => x.typ === "vertrag_endet" && x.unterkunftId === "u1")).toBe(true);
  });

  it("197 · le bilan global chiffre le loyer total et ce qui part à vide", () => {
    const i = unterkunftImpakt(U, AUJ);
    expect(i.gesamtMiete).toBe(2100);
    expect(i.leerKosten, "900 € payés pour un logement vide").toBe(900);
  });
});

// ============================================================
describe("⑥ les cas extrêmes — sauvegarde, démo, remise à zéro", () => {
  it("198 · ce qu'un reset détruit, la sauvegarde le porte — sans exception", () => {
    const global = fs.readFileSync(path.resolve(process.cwd(), "src/modules/demo/global.js"), "utf8");
    const bloc = global.match(/const KOMPLETT_LEEREN\s*=\s*\[([\s\S]*?)\]/)[1];
    const vides = [...bloc.matchAll(/"(state:[a-z0-9_]+)"/g)].map((m) => m[1]);
    expect(vides.filter((k) => !BACKUP_KEYS.includes(k)),
      "un magasin détruit sans filet, c'est une perte définitive").toEqual([]);
  });

  it("199 · la portée d'une SAUVEGARDE est plus large que celle d'un RESET", () => {
    for (const k of STATE_KEYS) expect(BACKUP_KEYS, k).toContain(k);
    expect(ZUSATZ_BACKUP_KEYS.length).toBeGreaterThan(10);
    expect(ZUSATZ_BACKUP_KEYS.filter((k) => STATE_KEYS.includes(k)),
      "une clé dans les deux serait vidée par le reset").toEqual([]);
  });

  it("200 · la Démo globale photographie TOUT — sinon des modules s'ouvrent vides", () => {
    const global = fs.readFileSync(path.resolve(process.cwd(), "src/modules/demo/global.js"), "utf8");
    expect(global, "elle parcourt la portée de sauvegarde, pas celle du reset")
      .toContain("for (const k of BACKUP_KEYS)");
    expect(global).not.toContain("for (const k of STATE_KEYS)");
  });
});
