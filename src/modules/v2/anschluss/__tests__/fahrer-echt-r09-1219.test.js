// ============================================================
//  V2-RACCORD · I160e R09 (19.12.2026) — le conducteur quitte le groupe, SUR LE CHEMIN RÉEL, clé fix:v2_fahrer_echt_1219 (AUS).
//  Patch du compte 2 docs/plan-1217/compte2/besoins/I160e/r09-fahrer/01-fahrer-echt.patch, appliqué par V2-RACCORD.
//  Cas repris de besoins/I160e/banc/01 (mêmes relais inventés : KW51/2026, Nord, MA-01/02/05), dans un banc SANS PAIE :
//  le banc d'origine (echt-r33-i160d) passe par _rechte.js → rechteKatalog → roles.js → lohnKontoProfile.js et lit tout
//  supabase/migrations ; ici, les droits sont posés à la main (rechteSpeicher), aucun fichier n'est lu ni parcouru hors du
//  graphe ⑥, où la paie est écartée par son NOM avant toute lecture (PAIE_NAME = d2-alt-spuren.mjs).
//  ① AN, permis lus : mardi le besoin véhicule est conservé, passagers sans permis → FAHRER_FEHLT, 3 places, fahrer_fehlt ;
//  ② AN, permis non déposés → « nicht gelesen », FAHRER_UNSICHER, jamais FAHRER_OK ; ③ écran : ni numéro, ni classe, ni date,
//  ni identifiant ; un Mitarbeiter ne lit rien ; ④ contre-épreuve AUS → FZ_KEIN_BEDARF ; ⑤ AUS = octet (empreinte prise sur
//  l'essai 1277b8f70f SANS le patch) ; ⑥ graphe sans paie. Lancé en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../../lib/rechteSpeicher.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "../appStand.js";
import { lauf, _laufLeeren, echteVerdikte } from "../echt.js";
import { GRUND } from "../gesamtEcht.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../werkzeugTor.js";
import { aktuellerLeser, verdikteSicht, VERLAUF_RECHT } from "../sicht.js";
import { ereignisseAusVerdikten } from "../../propagation/index.js";

const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const ECHT = "concept:v2_echte_daten_1217";
const FAHRER = "fix:v2_fahrer_echt_1219";
const H = "2026-12-16";
const karte = (extra = {}) => schalterLeserSetzen(() => ({ [ECHT]: "an", ...extra }));

// --- le relais (forme de l'app), repris de echt-r33-i160d / besoins I160e -------------------------------------------
const P = [1, 2, 3, 4, 5, 6].map((n) => [`MA-0${n}`, `e0${n}`]);
const TAGE = ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"];
const woche = (blocks) => ({ tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks });
function relais(blocks, teil = null, { werkzeuge = null } = {}) {
  const w = woche(blocks);
  appStandMelden({ weeks: [w], week: w, antraege: [], sd: { mitarbeiter: P.map(([k, id]) => ({ id, kuerzel: k })) },
    verf: Object.fromEntries(P.map(([, id]) => [id, Object.fromEntries(TAGE.map((t) => [t, "ja"]))])),
    qualis: P.map(([, maId]) => ({ maId, name: "Prüfungsschein SIPO", ablauf: "2027-06-30" })) });
  if (werkzeuge) v2WerkzeugeSetzen(werkzeuge);
  if (teil) appStandTeilMelden(teil);
  return lauf(appStand(), { heute: H });
}
const FZ1 = () => ({ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5 });
const fuhrpark = (zuordnungen) => ({ fuhrpark: { fahrzeuge: [FZ1()], zuordnungen } });
const kastenJe = (titel, plan, uhr = "22:00-06:00") => {
  const tage = Object.keys(plan).map(Number); const days = Array.from({ length: 7 }, () => ({})); const titles = Array(7).fill("");
  for (const t of tage) { days[t] = { uhrzeit: uhr }; titles[t] = titel; }
  const alle = [...new Set(tage.flatMap((t) => plan[t].map(([, id]) => id)))];
  return { titles, days, soll: [{ funktion: "SIPO", anzahl: Math.max(...tage.map((t) => plan[t].length)) }],
    pers: alle.map((id) => ({ perDay: Array.from({ length: 7 }, (_, i) => { const w = (plan[i] || []).find(([, x]) => x === id); return w ? { gemeldet: w[0], maId: id, funktion: "SIPO" } : {}; }) })) };
};
// Nord lundi : MA-05 (conducteur, Zuordnung F1 lun.–mar.), MA-01, MA-02 ; mardi : MA-05 a quitté le groupe
const GRUPPE = () => [kastenJe("Nord", { 0: [P[4], P[0], P[1]], 1: [P[0], P[1]] })];
const FS_WERKZEUG = { fuehrerscheinStatus: (f) => ({ fahrbereit: !!(f && f.nummer) }) };
const DI = "KW51-2026|0|1";
const Z1 = () => fuhrpark([{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e05", von: "2026-12-14", bis: "2026-12-15" }]);
const mitFs = (f) => relais(GRUPPE(), { ...Z1(), ...(f ? { fuehrerscheine: f } : {}) }, { werkzeuge: FS_WERKZEUG });

/** Un profil et ses droits de lecture du Verlauf, posés à la main (la table standard tire roles.js → paie) : les profils du
 *  bureau reçoivent TOUS les droits du Verlauf (le cas le plus ouvert) ; le Mitarbeiter aucun (comme le standard). */
const BUERO = new Set(["einsatzleiter", "fuhrpark", "teamleiter"]);
function alsProfil(drole) {
  akteurLeserSetzen(drole ? () => ({ name: "", rolle: drole, drole }) : null);
  const rolle = DROLE_ZU_ROLLE[drole];
  setRechteZeilen(rolle && BUERO.has(drole) ? [...new Set(Object.values(VERLAUF_RECHT).flat())].map((permission) => ({ rolle, permission })) : []);
}
const empreinte = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);
// ⑤ mesurée sur l'essai 1277b8f70f SANS le patch R09 (mêmes relais, clé absente), UTC et Berlin
const AUS_EMPREINTE = "8b8cd60d379ebef6";

const leeren = () => { _appStandLeeren(); _laufLeeren(); _werkzeugeLeeren(); };
beforeEach(() => { leeren(); karte(); });
afterEach(() => { leeren(); schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); });

describe("I160e R09 · clé fix:v2_fahrer_echt_1219 AN — le conducteur quitte le groupe", () => {
  it("① permis lus : mardi le besoin est conservé ; passagers sans permis → FAHRER_FEHLT, 3 places, événement fahrer_fehlt ; lundi FAHRER_OK", () => {
    karte({ [FAHRER]: "an" });
    const l = mitFs({ e05: { nummer: "B-1" } });
    expect(l.a.quellen["Führerscheine"]).toBe("gelesen");
    expect(l.pruef[DI].fahrzeug).toEqual({ geprueft: true });
    const v = l.g.fahrzeug.verdikte.find((x) => x.engagementId === DI);
    expect(v.zustand).toBe("nicht_moeglich");
    expect(v.betroffenePersonen).toBe(3);
    expect(v.gruende.map((g) => g.code)).toContain("FAHRER_FEHLT");
    expect(ereignisseAusVerdikten([{ ...v, domaene: "fahrzeug" }]).map((e) => e.def)).toContain("fahrer_fehlt");
    expect(l.g.fahrzeug.verdikte.find((x) => x.engagementId === "KW51-2026|0|0").gruende.map((g) => g.code)).toContain("FAHRER_OK");
  });
  it("② permis non déposés : besoin conservé, « nicht gelesen », FAHRER_UNSICHER, jamais FAHRER_OK", () => {
    karte({ [FAHRER]: "an" });
    const l = mitFs(null);
    expect(l.a.quellen["Führerscheine"]).toBe("nicht gelesen");
    const codes = l.g.fahrzeug.verdikte.find((x) => x.engagementId === DI).gruende.map((g) => g.code);
    expect(codes).toEqual(expect.arrayContaining(["FAHRER_UNSICHER", "QUELLE_NICHT_GELESEN"]));
    expect(codes).not.toContain("FAHRER_OK");
  });
  it("③ à l'écran (einsatzleiter, fuhrpark, teamleiter) : aucun numéro, classe, date ni identifiant ; Mitarbeiter : rien", () => {
    karte({ [FAHRER]: "an" });
    mitFs({ e05: { nummer: "B-123456", klasse: "C1E", gueltigBis: "2031-05-05" } });
    for (const p of ["einsatzleiter", "fuhrpark", "teamleiter"]) {
      alsProfil(p);
      const sicht = verdikteSicht(echteVerdikte(appStand(), { heute: H }), aktuellerLeser());
      const t = JSON.stringify(sicht);
      expect(t).not.toMatch(/B-123456|C1E|2031|nummer|klasse|gueltigBis|"e0\d"/);
    }
    alsProfil("mitarbeiter");
    const ma = JSON.stringify(verdikteSicht(echteVerdikte(appStand(), { heute: H }), aktuellerLeser()));
    expect(ma).not.toMatch(/FAHRER|Führerschein|Fahrer|B-123456|"e0\d"/);
  });
});

describe("I160e R09 · clé AUS", () => {
  it("④ contre-épreuve : même relais → mardi plus de besoin véhicule (FZ_KEIN_BEDARF), permis non lu", () => {
    const l = mitFs({ e05: { nummer: "B-1" } });
    expect(l.pruef[DI].fahrzeug).toEqual({ geprueft: false, grund: GRUND.FZ_KEIN_BEDARF });
    expect(l.a.quellen["Führerscheine"]).toBe("nicht gelesen");
  });
  for (const v of [undefined, "aus", "AN", "true"]) {
    it(`⑤ AUS à l'octet (${String(v)}) : lauf (g, pruef, quellen, welt) = l'empreinte d'avant le patch`, () => {
      karte(v === undefined ? {} : { [FAHRER]: v });
      const l = mitFs({ e05: { nummer: "B-1" } });
      expect(empreinte({ g: l.g, p: l.pruef, q: l.a.quellen, w: l.welt })).toBe(AUS_EMPREINTE);   // le permis déposé n'entre pas dans lauf
    });
  }
});

describe("I160e R09 · ⑥ graphe d'import sans paie (noms seulement, la paie n'est jamais ouverte)", () => {
  it("le banc, echt.js, zusatz.js, gesamtEcht.js : 0 fichier de paie atteint ; PAIE_NAME = celle de C", () => {
    const racine = process.cwd(), rel = (f) => path.relative(racine, f).split(path.sep).join("/");
    const ext = (b) => [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, path.join(b, "index.js"), path.join(b, "index.jsx")].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    const gesehen = new Set(), paie = [];
    const offen = ["src/modules/v2/anschluss/__tests__/fahrer-echt-r09-1219.test.js", "src/modules/v2/anschluss/echt.js", "src/modules/v2/anschluss/zusatz.js",
      "src/modules/v2/anschluss/gesamtEcht.js"].map((f) => path.join(racine, f));
    while (offen.length) {
      const f = offen.pop();
      if (gesehen.has(f)) continue;
      gesehen.add(f);
      if (PAIE_NAME.test(rel(f))) { paie.push(rel(f)); continue; }   // écarté par le NOM, avant toute lecture
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/(?:import|export)\s[^"'`;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const s = m[1] || m[2];
        if (!s.startsWith(".")) continue;
        const z = ext(path.resolve(path.dirname(f), s));
        if (z) offen.push(z);
      }
    }
    expect(gesehen.size).toBeGreaterThan(30);
    expect(paie).toEqual([]);
    expect(fs.readFileSync(path.join(racine, "docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs"), "utf8")).toContain(`export const PAIE_NAME = ${PAIE_NAME.toString()};`);
  });
});
