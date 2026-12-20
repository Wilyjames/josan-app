// ============================================================
//  V2 · PILOT · concept 17.3 / 17.4 — clé par profil (C2-PILOT-PROFIL, lot F10 = R11 pilote, décision §H).
//  ① clé maître AUS = app identique : sichtbarFuer(k, p) === (karte[k] === "an") pour toutes les clés V2, 15 profils,
//    et un grand jeu de cartes ; la carte « Pilot je Profil » rend "" ; l'écran Pilot rend le même HTML qu'avant.
//  ② clé maître AN : "pilot" ouvre un écran au seul profil du pilote, et seulement dans la population de l'écran
//    (aucun droit élargi) ; "an" reste global ; moteurs, paie, projets jamais pilotables.
//  ③ registre V1/V2 par profil (concept 17.4) : Fachbereich, Leitung lit tout, « nicht gemessen », « nicht zuständig ».
//  ④ défauts posés (pilotVorschlag) et fiche ; gardes d'interface.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest"; import "../../../../lib/rechte.js"; import "../../../../lib/fixProfileSicht1216.js";   // A61 : comme l'app, les deux se déposent dans kern/appTor.js (V2Pilot les lit par la porte)
// I170b (C2, 19.12.2026) : banc PROUVABLE sous scripts/paie-garde.wache.mjs — lib/roles.js importe kontoProfile de lib/lohnKontoProfile.js
// (paie, jamais lue) ; fabrique par nom, le vrai fichier n'est pas chargé. roles.js ne l'appelle que pour le domaine « lohn »
// (darfSchreiben, bereich === "lohn"), que ce banc n'interroge pas. data/backendFlag.js (via lib/frische.js) dépose deux sources de paie
// au chargement (lohnEntscheideQuelle, lohnGruppeQuelleSetzen) : fabriques vides, lohnEntscheidAn = AUS (le standard). Mêmes comptes
// qu'au bus (pilot-profil 27/27, ma-optionen 11/11), UTC et Berlin, « [wache] 0 paie ».
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (drole) => [drole] }));
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheideQuelle: () => {}, lohnEntscheidAn: () => false }));
vi.mock("../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { PROFILE, SCHLUESSEL, schluesselDerPhase } from "../plan.js";
import { PROFIL_SCHALTER, PILOT_WERT, profilSchluessel, ALLE_PROFIL_SCHLUESSEL, sichtbarFuer, pilotierbar, imPilot, profilStand,
  pilotVorschlag, PILOT_POPULATION, NACH_R5 } from "../profilSchalter.js";
import { V2_PILOT_PROFIL_SCHALTER, v2PilotProfilAn, v2SichtbarFuer } from "../profilTor.js";
import { registerJeProfil, fachbereiche, DOMAENE_PROFIL } from "../../vergleich/jeProfil.js";
import { v1v2Vergleichen } from "../../vergleich/vergleich.js";
import { ProfilPilotTor, ProfilPilot } from "../../ansicht/pilotprofil/ProfilPilot.jsx";
import { V2Pilot } from "../../ansicht/pilot/V2Pilot.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ALLE = SCHLUESSEL.map((s) => s.key);
const LAGE = "concept:v2_ecran_lage_1217";           // sieht : chefin, master
const MZ = "concept:v2_ecran_mz_1217";               // sieht : les 15 profils

describe("concept 17.3 · ① clé maître AUS = app identique", () => {
  const WERTE = [undefined, "an", "pilot", "aus", "AN", "", "ein", "true"];
  const KARTEN = [];
  for (const w of WERTE) for (const m of [undefined, "aus", "AN", "pilot", "ein"]) for (const pw of [undefined, "an"]) {
    const k = {}; if (m !== undefined) k[PROFIL_SCHALTER] = m;
    for (const key of ALLE) if (w !== undefined) k[key] = w;
    if (pw) for (const pk of ALLE_PROFIL_SCHLUESSEL) k[pk] = pw;
    KARTEN.push(k);
  }
  it(`${KARTEN.length} cartes × ${ALLE.length} clés × 15 profils : sichtbarFuer === (karte[k] === "an")`, () => {
    let n = 0;
    for (const k of KARTEN) for (const key of ALLE) for (const p of PROFILE) { expect(sichtbarFuer(key, p, k)).toBe(k[key] === "an"); n++; }
    expect(n).toBe(KARTEN.length * ALLE.length * 15);
  });
  it("carte absente, illisible, lecteur qui lève : faux partout ; v2PilotProfilAn faux", () => {
    for (const k of [null, undefined, 42, "x"]) expect(sichtbarFuer(LAGE, "chefin", k)).toBe(false);
    schalterLeserSetzen(null); expect(v2PilotProfilAn()).toBe(false); expect(v2SichtbarFuer(LAGE, "chefin")).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(v2PilotProfilAn()).toBe(false); expect(v2SichtbarFuer(LAGE, "chefin")).toBe(false);
  });
  it("v2SichtbarFuer = schalterAn tant que la clé maître est AUS", () => {
    karte({ [LAGE]: "pilot", [profilSchluessel("chefin")]: "an" }); expect(v2SichtbarFuer(LAGE, "chefin")).toBe(false);
    karte({ [LAGE]: "an" }); expect(v2SichtbarFuer(LAGE, "einsatzleiter")).toBe(true);
  });
  it.each([[{}], [{ [PROFIL_SCHALTER]: "aus" }], [{ [PROFIL_SCHALTER]: "AN" }]])("carte « Pilot je Profil » : \"\" (%o)", (k) => {
    karte(k); expect(r(h(ProfilPilotTor, { karte: k }))).toBe("");
  });
  it("écran Pilot : même HTML qu'avant (la carte ne s'ajoute que clé maître AN)", () => {
    const k = { "concept:v2_pilot_1219": "an" };
    karte(k);
    const html = r(h(V2Pilot, { ich: { drole: "chefin" }, karte: k, heute: "2026-12-18" }));
    expect(html).not.toContain("data-pilot=\"je-profil\"");
    expect(html.endsWith("</div></section>")).toBe(true);
    karte({ ...k, [V2_PILOT_PROFIL_SCHALTER]: "an" });
    expect(r(h(V2Pilot, { ich: { drole: "chefin" }, karte: k, heute: "2026-12-18" }))).toContain("data-pilot=\"je-profil\"");
  });
  it("une clé à « pilot » n'est « an » pour aucun hôte actuel (schalterAn exige « an »)", async () => {
    const { schalterAn } = await import("../../../../lib/schalterKarte.js");
    karte({ [PROFIL_SCHALTER]: "an", [LAGE]: PILOT_WERT, [profilSchluessel("chefin")]: "an" });
    expect(schalterAn(LAGE)).toBe(false);
  });
});

describe("concept 17.3 · ② clé maître AN : une clé par profil, sans droit élargi", () => {
  const K = { [PROFIL_SCHALTER]: "an", [LAGE]: PILOT_WERT, [MZ]: PILOT_WERT, [profilSchluessel("chefin")]: "an", [profilSchluessel("einsatzleiter")]: "an" };
  it("15 profils, 15 clés distinctes ; profil inconnu → null", () => {
    expect(ALLE_PROFIL_SCHLUESSEL).toHaveLength(15);
    expect(new Set(ALLE_PROFIL_SCHLUESSEL).size).toBe(15);
    expect(profilSchluessel("einsatzleiter")).toBe("concept:v2_pilot_profil_1219:einsatzleiter");
    expect(profilSchluessel("mitarbeiter")).toBe(null);
  });
  it("Lage (chefin, master) sur « pilot » : chefin oui ; master non (pas dans le pilote) ; einsatzleiter non (droit)", () => {
    expect(sichtbarFuer(LAGE, "chefin", K)).toBe(true);
    expect(sichtbarFuer(LAGE, "master", K)).toBe(false);
    expect(sichtbarFuer(LAGE, "einsatzleiter", K)).toBe(false);
  });
  it("Mein Zwilling (15 profils) sur « pilot » : seulement chefin et einsatzleiter", () => {
    expect(PROFILE.filter((p) => sichtbarFuer(MZ, p, K))).toEqual(["chefin", "einsatzleiter"]);
  });
  it("« an » reste global, même clé maître AN", () => {
    expect(PROFILE.filter((p) => sichtbarFuer(MZ, p, { ...K, [MZ]: "an" }))).toHaveLength(15);
  });
  it("aucun profil ne voit un écran hors de sa population, quelle que soit la carte", () => {
    const tout = { [PROFIL_SCHALTER]: "an", ...Object.fromEntries(ALLE.map((k) => [k, PILOT_WERT])), ...Object.fromEntries(ALLE_PROFIL_SCHLUESSEL.map((k) => [k, "an"])) };
    for (const s of SCHLUESSEL) for (const p of PROFILE) if (sichtbarFuer(s.key, p, tout)) expect(s.sieht).toContain(p);
  });
  it("moteurs, paie, projets, la clé maître : jamais pilotables", () => {
    for (const s of SCHLUESSEL.filter((x) => !x.sieht.length)) expect(pilotierbar(s.key)).toBe(false);
    expect(pilotierbar("vernetzung:wirkung_lohn_1217")).toBe(false);
    expect(pilotierbar("concept:v2_projekte_x")).toBe(false);
    expect(pilotierbar(PROFIL_SCHALTER)).toBe(false);
    expect(ALLE.filter(pilotierbar).some((k) => /lohn|projekt/i.test(k))).toBe(false);
  });
  it("profilStand : imPilot, vus seulement grâce au pilote, « Recht fehlt »", () => {
    const st = profilStand(K);
    const je = Object.fromEntries(st.profile.map((p) => [p.profil, p]));
    expect(st.mechanismus).toBe(true);
    expect(st.aufPilot.sort()).toEqual([LAGE, MZ].sort());
    expect(je.chefin.nurPilot.sort()).toEqual([LAGE, MZ].sort());
    expect(je.einsatzleiter.nurPilot).toEqual([MZ]);
    expect(je.einsatzleiter.rechtFehlt).toEqual([LAGE]);
    expect(je.master.imPilot).toBe(false);
    expect(je.qm.sieht).toEqual([]);
    expect(imPilot("einsatzleiter", { ...K, [PROFIL_SCHALTER]: "aus" })).toBe(false);
  });
  it("carte non lue → « nicht gelesen » (null), pas de 0", () => {
    const st = profilStand(null);
    expect(st.gelesen).toBe(false);
    for (const p of st.profile) { expect(p.imPilot).toBe(null); expect(p.sieht).toBe(null); }
  });
});

// Semaine d'essai : 4 Schichten, V1 (Machbarkeit) et V2 lus sur la même population.
const V2 = [
  { engagementId: "e1", tag: "2026-12-21", baustelle: "B1", zustand: "bereit", domaenen: { personal: "bereit" } },
  { engagementId: "e2", tag: "2026-12-21", baustelle: "B1", zustand: "nicht_moeglich", domaenen: { personal: "bereit", fahrzeug: "nicht_moeglich" } },
  { engagementId: "e3", tag: "2026-12-22", baustelle: "B2", zustand: "zu_bestaetigen", domaenen: { personal: "zu_bestaetigen", bett: "bereit" } },
  { engagementId: "e4", tag: "2026-12-22", baustelle: "B2", zustand: "nicht_moeglich", domaenen: { personal: "nicht_moeglich", material: "nicht_moeglich" } },
];
const V1 = { gelesen: true, jeSchicht: { e1: { status: "gedeckt", offen: 0 }, e2: { status: "gedeckt", offen: 0 }, e3: { status: "gedeckt", offen: 0 },
  e4: { status: "gedeckt", offen: 0 }, e9: { status: "luecke", offen: 1 } } };
const VGL = v1v2Vergleichen({ v2: V2, v1: V1, versionen: { rechnungsId: "r1" } });

describe("concept 17.4 · ③ registre V1/V2 par profil", () => {
  const R = registerJeProfil({ vergleich: VGL, v2: V2 });
  const je = Object.fromEntries(R.profile.map((p) => [p.profil, p]));
  it("la comparaison d'entrée (déjà livrée) : 4 abweichungen (e2, e3, e4, e9 nur V1)", () => {
    expect(VGL.stand).toBe("gemessen");
    expect(VGL.register.map((x) => x.engagementId).sort()).toEqual(["e2", "e3", "e4", "e9"]);
  });
  it("Fachbereich = domaines dont l'état diffère de la V1", () => {
    expect(fachbereiche({ v1Klasse: "bereit" }, V2[1])).toEqual(["fahrzeug"]);
    expect(fachbereiche({ v1Klasse: "bereit" }, V2[3])).toEqual(["material", "personal"]);
    expect(fachbereiche({ v1Klasse: "bereit" }, null)).toEqual([]);
  });
  it("Leitung lit tout ; chaque Fachbereich ses lignes", () => {
    expect(je.chefin.summe.abweichend).toBe(4);
    expect(je.master.summe.abweichend).toBe(4);
    expect(je.fuhrpark.zeilen.map((z) => z.engagementId)).toEqual(["e2"]);
    expect(je.einsatzleiter.zeilen.map((z) => z.engagementId).sort()).toEqual(["e3", "e4"]);
    expect(je.teamleiter.zeilen.map((z) => z.engagementId).sort()).toEqual(["e3", "e4"]);
    expect(je.material.zeilen.map((z) => z.engagementId)).toEqual(["e4"]);
    expect(je.unterkunft.summe.abweichend).toBe(0);
    expect(R.ohneFachbereich).toBe(1);
  });
  it("critère par profil : wichtig offen (Bereit ↔ nicht möglich = wichtig)", () => {
    expect(je.fuhrpark.kriterium).toMatchObject({ erfuellt: false, offen: 1 });
    expect(je.unterkunft.kriterium).toMatchObject({ erfuellt: true, offen: 0 });
  });
  it("non zuständig : « nicht zuständig », jamais 0 ; Lohn/Projekte : manuell", () => {
    for (const p of ["statistiker", "kraftstoff", "lnb", "fahrgemeinschaft", "qm", "lohn", "projektmanager"]) { expect(je[p].zeilen).toBe(null); expect(je[p].summe).toBe(null); }
    expect(je.lohn.text).toContain("manuell");
    expect(je.projektmanager.text).toContain("manuell");
    expect(Object.values(DOMAENE_PROFIL).flat()).not.toContain("lohn");
  });
  it("comparaison non mesurée → « nicht gemessen » pour les 15 profils", () => {
    const n = registerJeProfil({ vergleich: v1v2Vergleichen({ v2: null }) });
    expect(n.stand).toBe("nicht gemessen");
    for (const p of n.profile) { expect(p.zeilen).toBe(null); expect(p.kriterium.erfuellt).toBe(null); }
    expect(registerJeProfil().stand).toBe("nicht gemessen");
  });
  it("liest : la porte par profil de l'écran Vergleich", () => {
    const k = { [PROFIL_SCHALTER]: "an", "concept:v2_ecran_vergleich_1217": PILOT_WERT, [profilSchluessel("chefin")]: "an" };
    const x = Object.fromEntries(registerJeProfil({ vergleich: VGL, v2: V2, karte: k }).profile.map((p) => [p.profil, p.liest]));
    expect(x.chefin).toBe(true); expect(x.master).toBe(false); expect(x.fuhrpark).toBe(false);
    expect(R.profile[0].liest).toBe(null);
  });
});

describe("④ défauts posés, fiche, gardes", () => {
  it("pilotVorschlag : population 17.4 + Fachverantwortlicher ; écrans Vergleich + Pilot à « pilot » ; données réelles exclues (R5)", () => {
    const v = pilotVorschlag();
    expect(PILOT_POPULATION).toEqual(["einsatzleiter", "fuhrpark", "chefin", "master"]);
    expect(v.karte[PROFIL_SCHALTER]).toBe("an");
    for (const p of PILOT_POPULATION) expect(v.karte[profilSchluessel(p)]).toBe("an");
    const ecrans = [...schluesselDerPhase("vergleich"), ...schluesselDerPhase("pilot")].map((s) => s.key).filter((k) => !NACH_R5.includes(k));
    for (const k of ecrans) expect(v.karte[k]).toBe(PILOT_WERT);
    expect(v.karte["concept:v2_echte_daten_1217"]).toBeUndefined();
    expect(Object.values(v.karte).filter((w) => w === "an")).toHaveLength(5);
  });
  it("carte « Pilot je Profil » (clé maître AN) : 15 lignes, rien d'allumé, défaut affiché", () => {
    const k = { [V2_PILOT_PROFIL_SCHALTER]: "an", [MZ]: PILOT_WERT, [profilSchluessel("fuhrpark")]: "an" };
    karte(k);
    const html = r(h(ProfilPilotTor, { karte: k, vergleich: VGL, v2: V2 }));
    expect(html.match(/<tr data-profil=/g)).toHaveLength(15);
    expect(html).toContain("nicht zuständig");
    expect(r(h(ProfilPilot, { karte: null }))).toContain("nicht gelesen");
    expect(r(h(ProfilPilot, { karte: k }))).toContain("nicht gemessen");
  });
  it("fiche : clé maître + 15 clés dans l'en-tête, Profil en allemand, Empfehlung: an, Rückweg, Lohn/Projekte manuell", () => {
    const f = lies("docs/schalter/concept-v2-pilot-profil-1219.md");
    const kopf = f.split("\n").slice(0, 8).join("\n");
    expect(kopf).toContain(`read_from["${PROFIL_SCHALTER}"]`);
    for (const k of ALLE_PROFIL_SCHLUESSEL) expect(kopf).toContain(`\`${k}\``);
    expect(f).toMatch(/\*\*Profil\*\* : Geschäftsführung und Administrator/);
    expect(f).toContain("Empfehlung: an");
    expect(f).toContain("**Rückweg**");
    expect(f).toContain("Lohn/Projekte : manuell, auf Wunsch des Chefs");
  });
  it("gardes : pas de <select>, pas de px hors 1px, pas de « h » seul, aucun import supabase ni paie, aucune écriture", () => {
    for (const p of ["src/modules/v2/pilot/profilSchalter.js", "src/modules/v2/pilot/profilTor.js", "src/modules/v2/vergleich/jeProfil.js", "src/modules/v2/ansicht/pilotprofil/ProfilPilot.jsx"]) {
      const s = lies(p);
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
      expect(s).not.toMatch(/\d\s?h\b/);
      expect(s).not.toMatch(/supabase|from ["'][^"']*lohn|\.insert\(|\.update\(|\.upsert\(|fetch\(/);
    }
  });
});
