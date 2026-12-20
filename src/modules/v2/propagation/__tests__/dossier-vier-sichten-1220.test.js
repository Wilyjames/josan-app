// 12.2 l. 906 · lot c3/v2-dossier-vier-sichten-1220 — clé concept:v2_dossier_vier_sichten_1220 (AUS : « Meine Signale » à l'octet).
// Référence « avant » CALCULÉE ici, dans le même processus : l'expression de la prod (meineV2Signale(v2Signale(…)) puis signalZeileSicht),
// et la clé absente. Profils : tous les rôles de la table standard (_rechte.js STANDARD_TABELLE), plus « mitarbeiter » et « chefin ».
import { describe, it, expect, afterEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren, standardZeilen, STANDARD_TABELLE } from "../../anschluss/__tests__/_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2MeineSignale } from "../../anschluss/signaleTor.js";
import { v2Signale, meineV2Signale } from "../../anschluss/signale.js";
import { leserAus, signalZeileSicht } from "../../anschluss/sicht.js";
import { tagVon } from "../../kern/zeit.js";
import { V2_DOSSIER_VIER_SICHTEN, v2DossierSichtenAn, akteZeileFuer } from "../../anschluss/dossierSichtenTor1220.js";
import { aktenBilden, faktZustand, akteSicht, akteText, akteZeile } from "../dossierSichten1220.js";

afterEach(() => schalterLeserSetzen(null));
afterAll(() => rechteLeeren());
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const DI_MITTAG = min("2026-12-15T11:00:00Z");
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const PROFILE = [...new Set([...STANDARD_TABELLE.flatMap(([, r]) => r), "mitarbeiter", "chefin"])].sort();
const WORT = { neu: "neu", gelesen: "gelesen", uebernommen: "übernommen", ausgefuehrt: "ausgeführt", ergebnis_geprueft: "Ergebnis geprüft" };

// Monde construit : une Schicht E1 (santé : jamais de motif), un véhicule qui touche E1 et E2, du matériel seul sur E3.
const sig = (d, profil, zustand) => ({ id: `signal:${d}|${profil}`, an: { profil }, dossierId: d, handeln: "du", bis: 600, anzahl: 1, kanal: "normal", wichtig: false, eskalation: null, zustand });
const DOSSIERS = [
  { id: "dossier:schicht:schicht|E1", quelle: "schicht:schicht|E1", engagements: ["E1"], gesundheit: true, stunden: "8 Std.", ursachen: [], aenderung: [] },
  { id: "dossier:fahrzeug:F1", quelle: "fahrzeug:F1", engagements: ["E1", "E2"], gesundheit: false, stunden: "16 Std.", ursachen: [], aenderung: [] },
  { id: "dossier:material:M1", quelle: "material:M1", engagements: ["E3"], gesundheit: false, stunden: "4 Std.", ursachen: [], aenderung: [] },
];
const SIGNALE = [];
for (const p of PROFILE) {
  SIGNALE.push(sig(DOSSIERS[0].id, p, "uebernommen"), sig(DOSSIERS[1].id, p, "neu"), sig(DOSSIERS[2].id, p, "gelesen"));
}
const WELT = { signale: SIGNALE, dossiers: DOSSIERS, baustelle: { E1: { baustelle: "Nordbahnhof", zeit: "06:00–14:00" }, E2: { baustelle: "Südkreuz", zeit: "14:00–22:00" }, E3: { baustelle: "Ostring", zeit: "08:00–12:00" } } };
const VERBOTEN = /E1|E2|E3|F1|M1|Nordbahnhof|Südkreuz|Ostring|dossier:|signal:|€|EUR|Krank|krank|Urlaub|Arzt|Attest/;

/** La « Meine Signale » de la prod, recalculée ici (même chaîne, sans la clé) : la référence AUS. */
const prodReferenz = (profil, stand, j) => {
  const L = leserAus({ profil });
  return meineV2Signale(v2Signale(stand, { jetzt: j, heute: tagVon(j) }), profil, {}).map((z) => signalZeileSicht(z, L)).filter(Boolean);
};
const basis = (extra = {}) => ({ an: () => true, stand: MITTWOCH_NEIN, jetzt: () => DI_MITTAG, zustaende: () => false, kreislauf: () => false, buendeln: () => false, l1: () => false, ...extra });

describe("① clé AUS = octet, pour chaque profil", () => {
  it("la clé : absente ou ≠ « an » → AUS", () => {
    schalterLeserSetzen(() => ({}));
    expect(v2DossierSichtenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_DOSSIER_VIER_SICHTEN]: "aus" }));
    expect(v2DossierSichtenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_DOSSIER_VIER_SICHTEN]: "an" }));
    expect(v2DossierSichtenAn()).toBe(true);
  });
  it(`${PROFILE.length} profils : clé absente et « aus » → sérialisation identique à la chaîne de la prod recalculée`, () => {
    let zeilen = 0;
    for (const p of PROFILE) {
      alsProfil(p);
      const ref = JSON.stringify(prodReferenz(p, MITTWOCH_NEIN(), DI_MITTAG));
      schalterLeserSetzen(() => ({}));
      const ohne = v2MeineSignale(p, basis());
      expect(JSON.stringify(ohne), p).toBe(ref);
      schalterLeserSetzen(() => ({ [V2_DOSSIER_VIER_SICHTEN]: "aus" }));
      expect(JSON.stringify(v2MeineSignale(p, basis())), p).toBe(ref);
      zeilen += ohne.length;
    }
    expect(zeilen).toBeGreaterThan(0);   // la comparaison porte sur des lignes réelles du banc, pas sur des listes vides
  });
  it("AUS : le raccord rend la MÊME ligne (identité, toBe)", () => {
    const z = { typ: `v2:${SIGNALE[0].id}`, signalName: "x", funktion: "y" };
    expect(akteZeileFuer(z, WELT, leserAus({ profil: "einsatzleiter" }), { an: () => false })).toBe(z);
    schalterLeserSetzen(() => ({}));
    expect(akteZeileFuer(z, WELT, leserAus({ profil: "einsatzleiter" }))).toBe(z);
  });
});

describe("② clé AN : une Akte, des états propres", () => {
  it("origine commune : la Schicht E1 et le véhicule (E1, E2) forment UNE Akte ; le matériel (E3) reste seul", () => {
    const a = aktenBilden(DOSSIERS);
    expect(a.get(DOSSIERS[0].id)).toBe(a.get(DOSSIERS[1].id));
    expect(a.get(DOSSIERS[0].id).dossiers.map((d) => d.id)).toEqual([DOSSIERS[0].id, DOSSIERS[1].id]);
    expect(a.get(DOSSIERS[2].id).dossiers.length).toBe(1);
  });
  it("chaque fait garde SON état (le moins avancé de ses signaux) ; aucun signal → null (« nicht gelesen »)", () => {
    expect(faktZustand(DOSSIERS[0].id, SIGNALE)).toBe("uebernommen");
    expect(faktZustand(DOSSIERS[1].id, SIGNALE)).toBe("neu");
    expect(faktZustand(DOSSIERS[0].id, [...SIGNALE, sig(DOSSIERS[0].id, "x", "gelesen")])).toBe("gelesen");
    expect(faktZustand("dossier:fehlt", SIGNALE)).toBe(null);
    alsProfil("einsatzleiter");
    const s = akteSicht(DOSSIERS[0].id, { dossiers: DOSSIERS, signale: [] }, leserAus({ profil: "einsatzleiter" }), WORT);
    expect(s.fakten.map((f) => f.zustand)).toEqual(["nicht gelesen", "nicht gelesen"]);
  });
  it("la coordination (Einsatzleitung) voit le groupe et les heures exposées", () => {
    alsProfil("einsatzleiter");
    const L = leserAus({ profil: "einsatzleiter" });
    const s = akteSicht(DOSSIERS[0].id, WELT, L, WORT);
    expect(s).toEqual({ fakten: [{ art: "Schicht", zustand: "übernommen" }, { art: "Fahrzeug", zustand: "neu" }], stunden: "8 Std." });
    expect(akteText(s)).toBe(" · Akte: 2 Fakten gemeinsamen Ursprungs (Schicht: übernommen; Fahrzeug: neu) · betroffen: 8 Std.");
    expect(akteSicht(DOSSIERS[2].id, WELT, L, WORT)).toBe(null);   // un fait seul : rien
  });
});

describe("③ les droits, profil par profil (table standard) — jamais plus qu'aujourd'hui", () => {
  it(`${PROFILE.length} profils : un fait n'apparaît que si le lecteur a le droit de SON domaine ; aucun lieu, nom, id, motif, montant`, () => {
    const bilan = {};
    for (const p of PROFILE) {
      alsProfil(p);
      const L = leserAus({ profil: p });
      const heute = meineV2Signale(WELT, p, {});
      const an = heute.map((z) => signalZeileSicht(akteZeileFuer(z, WELT, L, { an: () => true }), L)).filter(Boolean);
      const vorher = heute.map((z) => signalZeileSicht(z, L)).filter(Boolean);
      expect(an.length, p).toBe(vorher.length);
      for (let i = 0; i < an.length; i += 1) {
        const mehr = an[i].funktion.slice(vorher[i].funktion.length);
        expect(an[i].funktion.startsWith(vorher[i].funktion), p).toBe(true);
        expect(an[i].signalName, p).toBe(vorher[i].signalName);
        expect(mehr, p).not.toMatch(VERBOTEN);
        if (mehr.includes("Fahrzeug")) expect(L.darf.fuhrpark, p).toBe(true);
        if (mehr.includes("Schicht")) expect(L.darf.plan, p).toBe(true);
        if (mehr.includes("betroffen")) expect(L.darf.plan, p).toBe(true);
        if (mehr) expect(L.darf.plan && L.darf.fuhrpark, p).toBe(true);   // l'Akte E1 n'a que ces deux domaines
      }
      bilan[p] = an.filter((z) => z.funktion.includes("Akte:")).length;
    }
    // qui voit l'Akte : exactement les profils qui ont plan ET fuhrpark (les deux faits) ; les autres : la ligne d'hier
    for (const p of PROFILE) { alsProfil(p); const L = leserAus({ profil: p }); expect(bilan[p] > 0, p).toBe(!!(L.darf.plan && L.darf.fuhrpark)); }
    expect(Object.values(bilan).some((n) => n > 0)).toBe(true);
  });
  it("Mitarbeiter : ne voit que lui-même — aucune ligne, aucune Akte, même clé AN", () => {
    alsProfil("mitarbeiter");
    const L = leserAus({ profil: "mitarbeiter" });
    expect(akteSicht(DOSSIERS[0].id, WELT, L, WORT)).toBe(null);
    schalterLeserSetzen(() => ({ [V2_DOSSIER_VIER_SICHTEN]: "an" }));
    expect(JSON.stringify(v2MeineSignale("mitarbeiter", basis()))).toBe(JSON.stringify(prodReferenz("mitarbeiter", MITTWOCH_NEIN(), DI_MITTAG)));
  });
  it("contre-épreuve : le droit fuhrpark retiré à l'Einsatzleitung → le véhicule disparaît, l'Akte aussi (pas même son existence)", () => {
    alsProfil("einsatzleiter", standardZeilen().filter((z) => !(z.rolle === "einsatzleiter" && /^ansicht\.fz/.test(z.permission))));
    const L = leserAus({ profil: "einsatzleiter" });
    expect(L.darf.fuhrpark).toBe(false);
    expect(akteSicht(DOSSIERS[0].id, WELT, L, WORT)).toBe(null);
    const z = meineV2Signale(WELT, "einsatzleiter", {})[0];
    expect(akteZeileFuer(z, WELT, L, { an: () => true })).toBe(z);
  });
  it("contre-épreuve : le droit plan retiré → ni la Schicht ni les heures", () => {
    alsProfil("einsatzleiter", standardZeilen().filter((z) => !(z.rolle === "einsatzleiter" && z.permission === "ansicht.plan")));
    const L = leserAus({ profil: "einsatzleiter" });
    expect(L.darf.plan).toBe(false);
    expect(akteSicht(DOSSIERS[1].id, WELT, L, WORT)).toBe(null);
  });
  it("sans table des droits ou sans profil : rien (« Rechte nicht gelesen »)", () => {
    alsProfil("einsatzleiter", []);
    expect(akteSicht(DOSSIERS[0].id, WELT, leserAus({ profil: "einsatzleiter" }), WORT)).toBe(null);
    expect(akteSicht(DOSSIERS[0].id, WELT, null, WORT)).toBe(null);
  });
  it("escalade et ligne groupée : inchangées (aucune Akte ajoutée)", () => {
    const L = { profil: "x", gelesen: true, darf: { plan: true, fuhrpark: true } };
    const e = { typ: `v2:${SIGNALE[0].id}:eskalation`, funktion: "f" };
    const g = { typ: "v2:gebuendelt:x", funktion: "f" };
    expect(akteZeile(e, WELT, L, WORT)).toBe(e);
    expect(akteZeile(g, WELT, L, WORT)).toBe(g);
  });
});

describe("④ de bout en bout (porte, clé AN, état réel du banc) et pureté", () => {
  it("chaque profil : AN = la ligne d'hier, ou la ligne d'hier + « Akte: … » sans fuite", () => {
    for (const p of PROFILE) {
      alsProfil(p);
      const ref = prodReferenz(p, MITTWOCH_NEIN(), DI_MITTAG);
      schalterLeserSetzen(() => ({ [V2_DOSSIER_VIER_SICHTEN]: "an" }));
      const an = v2MeineSignale(p, basis());
      expect(an.length, p).toBe(ref.length);
      an.forEach((z, i) => {
        expect(z.funktion.startsWith(ref[i].funktion), p).toBe(true);
        expect(z.funktion.slice(ref[i].funktion.length), p).toMatch(/^$|^ · Akte: \d+ Fakten gemeinsamen Ursprungs \([^)]*\)( · betroffen: [\d,]+ Std\.)?$/);
        expect(z.funktion.slice(ref[i].funktion.length), p).not.toMatch(VERBOTEN);
      });
    }
  });
  it("aucune écriture, aucune lecture : les deux fichiers neufs n'appellent ni réseau, ni base, ni horloge", () => {
    for (const f of ["../dossierSichten1220.js", "../../anschluss/dossierSichtenTor1220.js"]) {
      const t = readFileSync(resolve(__dirname, f), "utf8");
      expect(t, f).not.toMatch(/fetch\(|supabase|\.from\(|\.rpc\(|insert\(|update\(|upsert\(|Date\.now|new Date|localStorage/);
    }
    expect(readFileSync(resolve(__dirname, "../dossierSichten1220.js"), "utf8")).not.toMatch(/^import /m);
  });
});
