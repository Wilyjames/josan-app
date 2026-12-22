// ============================================================
//  K-R8 (compte 3, 19.12.2026) — l'écran de la surveillance serveur (concept:v2_ueberwachung_server_ansicht_1219, AUS).
//   ① AUS = l'écran d'avant À L'OCTET : le code d'avant (le code d'aujourd'hui MOINS la liste fermée KOMPLEMENTE du lot, sans sha) et le code d'aujourd'hui rendent le même
//     HTML, pour chaque valeur « non an » de la clé, avec et sans les clés voisines (datum, namen) ; contre-épreuve : AN → différent ;
//   ② l'image : « ohne Messung » dit par source, jamais un nom de groupe technique ; non lu → « nicht gelesen », jamais 0 ;
//     les trois états (ohne Messung / nicht mehr gemeldet / geschlossen) jamais confondus ; refus dits tels quels ;
//   ③ la carte : montée SEULEMENT sous la clé AN ; une seule porte de lecture ; aucune écriture ; aucune paie ; règles d'écran.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_UEBERWACHUNG_DATUM } from "../schalter.js";
import { V2_UEBERWACHUNG_SERVER, V2_UEBERWACHUNG_SERVER_ANSICHT, ueberwachungServerAnsichtAn, SERVER_JOBS_1219, SERVER_JOBS_1222, lueckenBild, lueckenLesen, datumText } from "../server1219.js";
import { UeberwachungAnsicht, V2Ueberwachung } from "../V2Ueberwachung.jsx";
import { LueckenAnsicht } from "../V2UeberwachungLuecken.jsx";
import { essaiDiff, diffFremd, ESSAI_REF } from "./_komplemente.js";
const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)

const WURZEL = path.resolve(__dirname, "../../../../../..");
const DIR = "src/modules/v2/ansicht/ueberwachung";
const lies = (p) => { if (PAIE_NAME.test(p)) throw new Error(`paie : ${p} n'est jamais lu`); return fs.readFileSync(path.join(WURZEL, p), "utf8"); };
// Le code d'avant SANS sha figé (refus A6 19.12 : un sha figé tombe dès que l'essai avance) : liste FERMÉE des changements du lot
// K-R8 dans les deux fichiers existants, [aujourd'hui, avant]. Chacun doit se trouver EXACTEMENT une fois ; le reste du fichier
// est pris tel quel. Toute autre ligne touchée par K-R8 manquerait ici et le banc ② de KOMPLEMENTE le dit (aucune trace K-R8 restante).
// Vérifié une fois à la pose, hors banc : la reconstruction = la base du lot à l'octet, pour les deux fichiers.
const KOMPLEMENTE = Object.freeze({
  "modell.js": [
    ["export function ueberwachungBild(stand, neu = null, dazu = null) {   // I163d : `neu` = le format TT.MM.JJJJ sous la clé AN ; null = comme avant ; K-R8 1219 : `dazu` = jobs de server1219.js sous la clé écran AN ; null = registre d'hier",
      "export function ueberwachungBild(stand, neu = null) {   // I163d : `neu` = le format TT.MM.JJJJ sous la clé AN ; null = comme avant"],
    ["const server = (Array.isArray(dazu) && dazu.length ? [...SERVER_JOBS, ...dazu] : SERVER_JOBS).map(", "const server = SERVER_JOBS.map("],
  ],
  "V2Ueberwachung.jsx": [
    ['import { ueberwachungServerAnsichtAn, SERVER_JOBS_1219 } from "./server1219.js"; import { V2UeberwachungLuecken } from "./V2UeberwachungLuecken.jsx";   // K-R8 (C3, 19.12) : concept:v2_ueberwachung_server_ansicht_1219 (AUS : rien de plus)\n', ""],
    ["export function UeberwachungAnsicht({ roh, laedt = false, onNeu = null, luecken = null }) {", "export function UeberwachungAnsicht({ roh, laedt = false, onNeu = null }) {"],
    [", ueberwachungServerAnsichtAn() ? SERVER_JOBS_1219 : null), [roh]);   // K-R8 : AUS → null, le registre d'hier   // I163d", "), [roh]);   // I163d"],
    ["      {luecken}\n", ""],
    [" luecken={ueberwachungServerAnsichtAn() ? <V2UeberwachungLuecken rpc={rpc || echtesRpc} /> : null} />;", " />;"],
  ],
});
const vorher = (datei, text) => {
  let t = text;
  for (const [neu, alt] of KOMPLEMENTE[datei]) {
    const n = t.split(neu).length - 1;
    if (n !== 1) throw new Error(`${datei} : complément trouvé ${n} fois (attendu 1) : ${neu.slice(0, 60)}`);
    t = t.replace(neu, () => alt);
  }
  return t;
};
const amBasis = (p) => vorher(path.basename(p), lies(p));
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ROH = { stand: "2026-12-18T18:00:00Z", jobs: [{ name: "vernetzung-tick", zeitplan: "*/5 * * * *", aktiv: true, zuletzt: "2026-12-18T17:55:00Z", status: "succeeded" }],
  quellen: [{ quelle: "kompass", herkunft: "a", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 1, ohne_grund: 0 }] };
const FAELLE = [ROH, null, { fehler: true, text: "Nur die Geschäftsführung sieht die Überwachung." }, { ...ROH, jobs: null }];

// le code d'avant, posé à côté le temps du banc (mêmes imports relatifs), puis retiré
const TMP = [];
const basisSetzen = () => {
  const m = path.join(WURZEL, DIR, "_basis_k8_modell.js");
  const v = path.join(WURZEL, DIR, "_basis_k8_V2Ueberwachung.jsx");
  fs.writeFileSync(m, amBasis(`${DIR}/modell.js`));
  fs.writeFileSync(v, amBasis(`${DIR}/V2Ueberwachung.jsx`).replace('from "./modell.js"', 'from "./_basis_k8_modell.js"'));
  TMP.push(m, v);
  return v;
};
afterAll(() => { for (const f of TMP) try { fs.unlinkSync(f); } catch { /* déjà retiré */ } });

describe("⓪ le code d'avant sans sha : liste fermée KOMPLEMENTE", () => {
  it("chaque complément trouvé une fois ; après retrait, aucune trace K-R8 ; contre-épreuve : un complément altéré → refus", () => {
    for (const datei of Object.keys(KOMPLEMENTE)) {
      const heute = lies(`${DIR}/${datei}`);
      const alt = vorher(datei, heute);
      expect(alt).not.toBe(heute);
      expect(alt).not.toMatch(/K-R8|server1219|SERVER_JOBS_1219|luecken|Luecken|\bdazu\b/);
      // contre-épreuve : un complément qui ne se trouve plus (ligne retouchée) ou deux fois → le banc refuse, il ne devine pas
      const [neu] = KOMPLEMENTE[datei][0];
      expect(() => vorher(datei, heute.replace(neu, () => neu + " "))).not.toThrow();   // ajout APRÈS le complément : encore trouvé
      expect(() => vorher(datei, heute.replace(neu, () => neu.slice(0, -2)))).toThrow(/trouvé 0 fois/);
      expect(() => vorher(datei, heute + "\n" + neu)).toThrow(/trouvé 2 fois/);
    }
    // aujourd'hui, les deux fichiers portent la trace K-R8 que la liste retire
    expect(lies(`${DIR}/V2Ueberwachung.jsx`)).toMatch(/K-R8/);
    expect(lies(`${DIR}/modell.js`)).toMatch(/K-R8/);
  });
  it("réserve A6 : chaque ligne ajoutée/retirée depuis le départ commun avec l'essai est un complément connu ; réf absente = NON PROUVÉ ; contre-épreuve", () => {
    for (const datei of Object.keys(KOMPLEMENTE)) {
      const d = essaiDiff(WURZEL, `${DIR}/${datei}`);
      expect(d, `NON PROUVÉ : réf ${ESSAI_REF} absente (fetch par nom)`).not.toBeNull();
      expect(diffFremd(d, KOMPLEMENTE[datei]), datei).toEqual([]);
      // contre-épreuve : une ligne hors liste (ajoutée en fin de fichier) ou une ligne d'avant retouchée → rouge
      expect(diffFremd(`${d}\n+export const X = 1;`, KOMPLEMENTE[datei])).toEqual(["+ export const X = 1;"]);
      expect(diffFremd(`${d}\n-import fs from "node:fs";`, KOMPLEMENTE[datei])).toEqual(['- import fs from "node:fs";']);
    }
  });
});

describe("① clé écran AUS = l'écran d'avant à l'octet", () => {
  it("chaque valeur non « an », avec/sans clés voisines : même HTML que la base ; contre-épreuve AN → différent", async () => {
    const alt = await import(/* @vite-ignore */ basisSetzen());
    let n = 0;
    for (const wert of [undefined, "aus", "AUS", "", false, "true", "AN "]) for (const datum of [undefined, "an"]) {
      const k = { [V2_UEBERWACHUNG_DATUM]: datum, [V2_UEBERWACHUNG_SERVER]: "an" };   // la clé serveur n'a aucun effet à l'écran
      if (wert !== undefined) k[V2_UEBERWACHUNG_SERVER_ANSICHT] = wert;
      karte(k);
      expect(ueberwachungServerAnsichtAn()).toBe(false);
      for (const roh of FAELLE) {
        expect(r(h(UeberwachungAnsicht, { roh }))).toBe(r(h(alt.UeberwachungAnsicht, { roh })));
        expect(r(h(UeberwachungAnsicht, { roh, onNeu: () => {} }))).toBe(r(h(alt.UeberwachungAnsicht, { roh, onNeu: () => {} })));
        n += 2;
      }
      expect(r(h(V2Ueberwachung, { rpc: async () => ROH }))).toBe(r(h(alt.V2Ueberwachung, { rpc: async () => ROH })));
      n += 1;
    }
    expect(n).toBe(7 * 2 * 9);
    // contre-épreuve : la clé AN change l'écran (le job serveur apparaît, la carte « Ohne Messung » est montée)
    karte({ [V2_UEBERWACHUNG_SERVER_ANSICHT]: "an" });
    expect(r(h(UeberwachungAnsicht, { roh: ROH }))).not.toBe(r(h(alt.UeberwachungAnsicht, { roh: ROH })));
    expect(r(h(UeberwachungAnsicht, { roh: ROH }))).toContain('data-job="v2-ueberwachung-waechter"');
    const an = r(h(V2Ueberwachung, { rpc: async () => ROH }));
    expect(an).not.toBe(r(h(alt.V2Ueberwachung, { rpc: async () => ROH })));
    expect(an).toContain('data-anker="v2.ueberwachung.luecken"');
  });
});

const LUECKEN = { grenze_minuten: 120, stand: "2026-12-19T10:00:00Z", luecken: [
  { quelle: "kompass", herkunft: "fristen_x", seit: "2026-12-19T06:15:00Z", bis: null, offen: 3 },
  { quelle: "kompass", herkunft: "material_y", seit: "2026-12-19T07:00:00Z", bis: null, offen: 1 },
  { quelle: "assistent", herkunft: "plan_z", seit: "2026-12-18T22:30:00Z", bis: null, offen: 0 },
  { quelle: "kompass", herkunft: "alt", seit: "2026-12-17T10:00:00Z", bis: "2026-12-17T14:00:00Z", offen: 0 }] };

describe("② l'image", () => {
  it("par source, la plus ancienne d'abord, en heure de Berlin TT.MM.JJJJ ; aucun nom de groupe ; périodes finies comptées", () => {
    const b = lueckenBild(LUECKEN);
    expect(b.offen.map((x) => x.text)).toEqual([
      "Befunde der Assistenten: 1 Prüfgruppe ohne Messung seit 18.12.2026, 23:30 · 0 Befunde offen, Stand ungeprüft",
      "Kompass-Prüfungen: 2 Prüfgruppen ohne Messung seit 19.12.2026, 07:15 · 4 Befunde offen, Stand ungeprüft"]);
    expect(b.text).toBe("2 Quellen ohne Messung seit mehr als 120 Minuten.");
    expect(b.vorbeiText).toBe("1 frühere Lücke beendet (ein Browser hat wieder gemessen).");
    expect(J(b)).not.toMatch(/fristen_x|material_y|plan_z/);
    expect(b.schreibt).toBe(false);
    expect(datumText("2026-03-29T01:30:00Z")).toBe("29.03.2026, 03:30");   // passage à l'heure d'été
    expect(datumText("x")).toBe(null);
  });
  it("non lu → « nicht gelesen », jamais 0 ; rien d'ouvert → phrase honnête ; trois états distincts", () => {
    for (const x of [null, undefined, {}, { luecken: "x" }]) expect(lueckenBild(x)).toMatchObject({ gelesen: false, text: "nicht gelesen", offen: [] });
    expect(lueckenBild({ luecken: [] }).text).toBe("Jede gemessene Prüfgruppe wurde in den letzten 120 Minuten gemeldet.");
    const u = lueckenBild(LUECKEN).unterschied;
    for (const t of ["Ohne Messung", "nicht mehr gemeldet", "geschlossen", "bleiben offen"]) expect(u).toContain(t);
  });
  it("refus et absence dits tels quels ; une seule porte", async () => {
    const wirf = (code) => async () => { const e = new Error("x"); e.code = code; throw e; };
    expect((await lueckenLesen(wirf("55000"))).text).toBe("Die Server-Überwachung ist am Server aus.");
    expect((await lueckenLesen(wirf("42501"))).text).toBe("Nur die Geschäftsführung sieht die Überwachung.");
    expect((await lueckenLesen(wirf("42883"))).text).toContain("Migration nicht gesetzt");
    expect((await lueckenLesen(null)).text).toBe("nicht gelesen");
    expect((await lueckenLesen(async () => ({ x: 1 }))).text).toBe("nicht gelesen");
    let gerufen = null;
    expect(await lueckenLesen(async (n, a) => { gerufen = [n, a]; return LUECKEN; })).toBe(LUECKEN);
    expect(gerufen).toEqual(["zwilling_ueberwachung_luecken_lesen", {}]);
  });
});

const J = (x) => JSON.stringify(x);

describe("③ la carte et le code", () => {
  it("rendu : textes, « nicht gelesen » sans lecture, refus tel quel ; règles d'écran", () => {
    const html = r(h(LueckenAnsicht, { roh: LUECKEN }));
    for (const t of ["Ohne Messung", "Am Server geprüft, auch ohne offenen Browser", "Kompass-Prüfungen: 2 Prüfgruppen ohne Messung seit 19.12.2026, 07:15", 'data-luecke="vorbei"'])
      expect(html).toContain(t);
    expect(r(h(LueckenAnsicht, { roh: null }))).toContain('<span class="v2e-ng">nicht gelesen</span>');
    expect(r(h(LueckenAnsicht, { roh: { fehler: true, text: "Die Server-Überwachung ist am Server aus." } }))).toContain("Die Server-Überwachung ist am Server aus.");
    expect(html).not.toMatch(/<select|\d+px|https?:\/\/|fristen_x/);
  });
  it("code : une porte (zwilling_ueberwachung_luecken_lesen), aucune écriture, aucune paie, aucun lookbehind, pas de px ; registre = migration", () => {
    const s = lies(`${DIR}/server1219.js`) + lies(`${DIR}/V2UeberwachungLuecken.jsx`);
    expect([...s.matchAll(/rpc\("([a-z_]+)"/g)].map((m) => m[1])).toEqual(["zwilling_ueberwachung_luecken_lesen"]);
    expect(s).not.toMatch(/\.insert\(|\.update\(|\.delete\(|\.upsert\(|notifications|lohn|\(\?<[!=]|\d+px|<select/i);
    const mig = lies("supabase/migrations/20261219691900_v2_ueberwachung_server.sql");
    expect([...mig.matchAll(/cron\.schedule\('([^']+)'/g)].map((m) => m[1])).toEqual(SERVER_JOBS_1219.filter((n) => !SERVER_JOBS_1222.includes(n)));
    expect(mig).toContain(`'${V2_UEBERWACHUNG_SERVER}'`);
    // le seul relais : V2Ueberwachung.jsx, derrière la clé écran
    const v = lies(`${DIR}/V2Ueberwachung.jsx`);
    expect(v).toContain("luecken={ueberwachungServerAnsichtAn() ? <V2UeberwachungLuecken");
    expect(v).toContain("ueberwachungServerAnsichtAn() ? SERVER_JOBS_1219 : null");
  });
  it("fiches : une par clé, avec Profil, Rückweg, Empfehlung, Lohn/Projekte, Standardwerte", () => {
    for (const f of ["docs/schalter/concept-v2-ueberwachung-server-1219.md", "docs/schalter/concept-v2-ueberwachung-server-ansicht-1219.md"]) {
      const t = lies(f);
      for (const m of ["**Profil**", "**Rückweg**", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "Standardwerte"]) expect(t, `${f} ${m}`).toContain(m);
    }
  });
});
