// ============================================================
//  C2-RECHTE (E7, plan 1217, compte 2, lot F4) — PREUVE DES DROITS sur les écrans livrés par le compte 2 (branches
//  c2-inverse, c2-ressources, c2-pilot, c2-ecran-choix, c2-ecran-nutzen, c2-ecran-tafel, c2-ecran-zeit). Un cas par écran.
//  ① la SOURCE de l'écran (l'arbre s'il est fusionné ; sinon `git show` du commit épinglé ci-dessous) : aucune paie importée,
//    aucun champ personnel lu (ville, adresse, téléphone, PIN, IBAN, taux), aucun motif, pas de <select> ; les données
//    RÉELLES seulement par la porte filtrée des droits (sicht.js / lageTor / useLeser) ; la porte de profil annoncée existe.
//  ② l'écran RENDU, quand il est dans l'arbre (après la pose) : 16 profils, clés AN, état réel avec les secrets plantés ;
//    jamais ville, motif ni paie ; le Mitarbeiter ne voit aucun nom ; un écran réservé (GF) ne rend rien aux autres.
//  Avant la pose, ② ne trouve pas les fichiers : ① tient seul, et ③ dit combien d'écrans ont été rendus (aucun « skip »).
//  Uniquement un banc : aucun changement de code. Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ROLLE_ZU_DROLE } from "../../../lib/rechteSpeicher.js";
import { appStandMelden, _appStandLeeren } from "../anschluss/appStand.js";
import { echtStand, PERSONEN } from "../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../anschluss/__tests__/_rechte.js";

const WURZEL = path.resolve(__dirname, "../../../..");
// commit épinglé = la tête de la branche lue le 19.12 (avant la pose) ; gf = profils seuls autorisés (porte annoncée)
const ECRANS = [
  { datei: "src/modules/v2/ansicht/inverse/StrategieGF.jsx", zweig: "reprise/c2-inverse-1219", sha: "616c4e2638", export: "StrategieGF", gf: ["chefin", "master"], tor: /istGeschaeftsfuehrung\(/ },
  { datei: "src/modules/v2/ansicht/ressourcen/V2Nachweis.jsx", zweig: "reprise/c2-ressources-1219", sha: "bbe5c5d568", export: "V2Nachweis" },
  { datei: "src/modules/v2/ansicht/pilot/V2Pilot.jsx", zweig: "reprise/c2-pilot-1219", sha: "74f401a856", export: "V2Pilot", gf: ["chefin", "master"], tor: /PILOT_SICHT/, ich: true },   // meineProfile lit l'acteur de verlauf.js : le banc passe `ich`
  { datei: "src/modules/v2/ansicht/choix/Choix.jsx", zweig: "reprise/c2-ecran-choix-1219", sha: "4e8e9dddf3", export: "Inhalt" },
  { datei: "src/modules/v2/ansicht/nutzen/V2Nutzen.jsx", zweig: "reprise/c2-ecran-nutzen-1219", sha: "24083313f5", export: "V2Nutzen", gf: ["chefin", "master"], tor: /darfNutzenSehen\(/ },
  { datei: "src/modules/v2/ansicht/tafel/V2Tafel.jsx", zweig: "reprise/c2-ecran-tafel-1219", sha: "4cb488c0ca", export: "V2Tafel" },
  { datei: "src/modules/v2/ansicht/zeit/V2ZeitBand.jsx", zweig: "reprise/c2-ecran-zeit-1219", sha: "1453d20683", export: "ZeitAnsicht", props: { jetzt: Date.UTC(2026, 11, 16, 9) / 60000, kopie: true } },
];

function quelle(e) {
  const p = path.join(WURZEL, e.datei);
  if (fs.existsSync(p)) return { text: fs.readFileSync(p, "utf8"), woher: "arbeitsbaum" };
  try {
    return { text: execFileSync("git", ["show", `${e.sha}:${e.datei}`], { cwd: WURZEL, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }), woher: e.sha };
  } catch { return { text: null, woher: null }; }
}

const PAIE_IMPORT = /from\s+["'][^"']*(\/lohn[^/"']*|lohnsaetze[^"']*|\/modules\/lohn\/|AbwesenheitenView|\/woche\.js|vertretungQuelle|lohnPruefung)["']/;
const PERSON_FELD = /\.(wohnort|adresse|telefon|tel|pin|plz|iban|stundensatz|lohnsatz|lohnStufe)\b/;
const ECHT_ROH = /anschluss\/echt\.js|echteVerdikte\(|echterPlan\(|echteKrise\(|echterVergleich\(/;
const ECHT_TOR = /useLeser|aktuellerLeser|v2LageFuerLeser|Sicht\(|useV2Verdikte/;

describe("① la source de chaque écran du compte 2", () => {
  for (const e of ECRANS) {
    it(`${e.datei} (${e.zweig})`, () => {
      const { text, woher } = quelle(e);
      expect(text, `${e.datei} : ni dans l'arbre, ni ${e.sha} (fetch ${e.zweig})`).toBeTypeOf("string");
      expect(woher).toBeTruthy();
      const code = text.split("\n").filter((z) => !/^\s*(\/\/|\*|\/\*)/.test(z)).join("\n");
      expect(code, "paie importée").not.toMatch(PAIE_IMPORT);
      expect(code, "champ personnel lu").not.toMatch(PERSON_FELD);
      // le motif d'une absence : le champ d'un Antrag / d'une Abwesenheit (un « grund » d'indicateur, V2Tafel, n'en est pas un)
      expect(code, "motif d'absence lu").not.toMatch(/(antr(ag|aege)|abwesenheit)\w*[\w.\[\]]*\.(grund|bemerkung|kommentar|zurueckGrund)\b|\.(krankGrund|abwesenheitsGrund)\b|\bantraege\b/i);
      expect(code, "<select>").not.toMatch(/<select\b/);
      if (ECHT_ROH.test(code)) expect(code, "données réelles sans la porte des droits").toMatch(ECHT_TOR);
      if (e.tor) expect(code, "porte de profil annoncée").toMatch(e.tor);
      expect(code, `export ${e.export}`).toMatch(new RegExp(`export (function|const) ${e.export}\\b`));
    });
  }
});

// ---- ② le rendu, pour les écrans présents dans l'arbre --------------------------------------------------------------
const MODULE = import.meta.glob("../ansicht/{inverse,ressourcen,pilot,choix,nutzen,tafel,zeit}/*.jsx");
const STADT = "Quellstadt";
const GEHEIM = Object.freeze({ wohnort: STADT, ort: STADT, adresse: `Lindenweg 3, 99871 ${STADT}`, start: `${STADT} Bahnhof`, tel: "0170 5550101", pin: "4711", stundensatz: 17.25, iban: "DE00 1234 5678" });
const VERBOTEN = /Quellstadt|Lindenweg|99871|0170 5550101|4711|17[,.]25|DE00 1234|Grippe|vom Arzt|Attest folgt|Stundenlohn|Stundensatz|Lohnsatz|Gehalt/;
const NAMEN = PERSONEN.map(([k]) => `Person ${k}`);
const stand = () => {
  const s = echtStand();
  s.sd = { mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, ...GEHEIM })) };
  s.antraege = [{ id: "a1", typ: "krank", maId: "e04", von: "2026-12-16", bis: "2026-12-16", status: "genehmigt", grund: "Grippe, Krankmeldung vom Arzt", bemerkung: "Attest folgt" }];
  return s;
};
const PROFILE = Object.values(ROLLE_ZU_DROLE);
// toutes les clés « an » (les écrans du compte 2 et leurs voisins), comme après l'allumage
const ALLES_AN = new Proxy({}, { get: (_, k) => (typeof k === "string" ? "an" : undefined), has: () => true });
const gerendert = [];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));
  _appStandLeeren(); schalterLeserSetzen(() => ALLES_AN); appStandMelden(stand(), { an: () => true });
});
afterAll(() => { vi.useRealTimers(); schalterLeserSetzen(null); _appStandLeeren(); rechteLeeren(); });

describe("② chaque écran présent dans l'arbre, rendu sous les 16 profils", () => {
  for (const e of ECRANS) {
    const schluessel = `../ansicht/${e.datei.split("/ansicht/")[1]}`;
    it(`${e.export} (${fs.existsSync(path.join(WURZEL, e.datei)) ? "rendu" : "pas encore fusionné : ① seul"})`, async () => {
      if (!MODULE[schluessel]) { expect(fs.existsSync(path.join(WURZEL, e.datei))).toBe(false); return; }
      const K = (await MODULE[schluessel]())[e.export];
      expect(K, e.export).toBeTypeOf("function");
      schalterLeserSetzen(() => ALLES_AN);   // 25.12.2026 : l'écran peut charger backendFlag.js (ZielPlanHost), qui pose son propre lecteur de clés après beforeEach
      for (const p of PROFILE) {
        alsProfil(p);
        const x = r(h(K, { ...(e.props || {}), ...(e.ich ? { ich: { drole: p } } : {}) }));
        expect(x, `${e.export} · ${p}`).not.toMatch(VERBOTEN);
        if (p === "mitarbeiter") for (const n of NAMEN) expect(x, `${e.export} · Mitarbeiter · ${n}`).not.toContain(n);
        if (e.gf && !e.gf.includes(p)) expect(x, `${e.export} · ${p} : réservé à ${e.gf.join(", ")}`).toBe("");
        if (e.gf && e.gf.includes(p)) expect(x.length, `${e.export} · ${p} : visible`).toBeGreaterThan(0);
      }
      gerendert.push(e.export);
    });
  }
  it("③ le compte : chaque écran présent a été rendu, aucun oublié", () => {
    const da = ECRANS.filter((e) => fs.existsSync(path.join(WURZEL, e.datei))).map((e) => e.export);
    expect(gerendert.sort()).toEqual(da.sort());
  });
});
