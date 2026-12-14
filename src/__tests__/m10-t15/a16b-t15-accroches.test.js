// ============================================================
//  M10-A16b · INTÉGRATION 6 (04.12.2026) — LES ACCROCHES DU LIEN S103 (lot T15, décision M10 61).
//  Fiche : docs/schalter/fuhrpark-fuehrerschein-d2-1204.md (« Ce qui reste à faire AVANT d'allumer », points 1 et 2).
//   ① clé fuhrpark:fuehrerschein_d2_1204 AUS (absente / « aus ») : l'écran « Verbindungen » rend le MÊME catalogue
//      qu'hier (drahtKatalog(…) seul, même objet, même md5) ; le texte d'une proposition S103 restée en base n'a ni
//      jour ni « wenn » (hier : aucun texte pour ce fait) ;
//   ② clé AN : S103 apparaît à la fin du catalogue, « neu », une fois ; le texte lit le jour du permis (jamais un nom) ;
//   ③ l'edge netz-vorschlaege : UNE lecture de la carte porte la clé, le groupe « fuehrerschein » vient APRÈS ceux
//      d'hier, le catalogue passé à netzLauf est drahtKatalogT15(drahtKatalog(qeAn, t2, t45), t15) ; AUS = mêmes objets.
//  DONNÉES INVENTÉES (ids d'app ma-7…). Aucun nom de personne.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as DV from "../../lib/zwilling/drahtVorschlaege.js";
import * as NL from "../../lib/zwilling/netzLauf.js";
import { t15Schalter, t15Gruppen, drahtKatalogT15, DRAHT_T15_SCHALTER } from "../../lib/zwilling/drahtT15.js";
import { verbindungenSicht } from "../../modules/tagesbericht/netzVerbindungen.js";
import { vorschlagText, netzT15Schalter, netzDrahtQeAn, netzT45Schalter } from "../../modules/tagesbericht/netzVorschlaege.js";

const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const CLE = DRAHT_T15_SCHALTER.S103;
const ZEILE = Object.freeze({ tun: "starten", ablauf_id: "fuehrerschein_kontrolle", nr: null, anlass: "fuehrerschein:laeuft_ab:ma-7.20261220",
  quelle: "ereignis:fuehrerschein:laeuft_ab", draht_id: "S103", stufe: 1, objekt: "ma-7.20261220" });
afterEach(() => { _readFromFuerBank(null); });

describe("① clé AUS : l'écran d'hier", () => {
  for (const karte of [{}, { [CLE]: "aus" }, { [CLE]: "ja" }]) {
    it(`carte ${JSON.stringify(karte)}`, () => {
      _readFromFuerBank(karte);
      expect(netzT15Schalter()).toEqual({ [CLE]: false });
      const hier = DV.drahtKatalog(netzDrahtQeAn(), netzT45Schalter());
      expect(drahtKatalogT15(hier, netzT15Schalter())).toBe(hier);
      const sicht = verbindungenSicht([]);
      expect(md5(sicht)).toBe(md5(verbindungenSicht([], { katalog: hier })));
      expect(sicht.eintraege.some((e) => e.id === "S103")).toBe(false);
      const t = vorschlagText(ZEILE);
      expect(t.wenn).toBe("");
      expect(t.quelle).not.toMatch(/gültig bis/);
    });
  }
});

describe("② clé AN : S103 à la fin, « neu », le jour du permis", () => {
  it("catalogue, écran et texte", () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(netzT15Schalter()).toEqual({ [CLE]: true });
    const sicht = verbindungenSicht([]);
    const s103 = sicht.eintraege.filter((e) => e.id === "S103");
    expect(s103).toHaveLength(1);
    expect(s103[0]).toMatchObject({ nach: "fuehrerschein_kontrolle", neu: true, entscheidung: "offen" });
    expect(sicht.eintraege.at(-1).id).toBe("S103");
    const t = vorschlagText(ZEILE);
    expect(t.quelle).toBe("Ereignis · Führerschein gültig bis 20.12.2026");
    expect(t.wenn).not.toBe("");
    expect(JSON.stringify(t)).not.toMatch(/Mustermann|Name/);
  });
});

describe("③ l'edge netz-vorschlaege", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/netz-vorschlaege/index.ts"), "utf8");
  it("les quatre accroches, dans l'ordre, une seule lecture de la carte", () => {
    expect(src).toMatch(/import \{ t15Schalter, t15Gruppen, drahtKatalogT15, NETZ_EREIGNIS_GRUPPE_T15 \} from "\.\.\/\.\.\/\.\.\/src\/lib\/zwilling\/drahtT15\.js";/);
    const i = (re) => src.search(re);
    expect(i(/const t15 = t15Schalter\(karte\);/)).toBeGreaterThan(i(/const t45 = /));
    expect(i(/const gruppen = resPsaGruppen\(t15Gruppen\(netzEreignisGruppen\(/)).toBeGreaterThan(i(/const t15 = t15Schalter\(karte\);/));   // AUTO-RES (14.12) : + l'enveloppe resPsaGruppen (« psa » à la fin, clé AN seulement ; AUS : le même objet) (hier : /const gruppen = t15Gruppen\(netzEreignisGruppen\(/)
    expect(src).toMatch(/gruppen\.filter\(\(g\) => g === NETZ_EREIGNIS_GRUPPE_MATERIAL \|\| g === NETZ_EREIGNIS_GRUPPE_T15 \|\| g === NETZ_EREIGNIS_GRUPPE_RES_PSA\)/);   // AUTO-RES (14.12) : + le groupe psa (hier : …_T15\))
    // M40-P8 (06.12) lot T15-bis : le catalogue T15 est maintenant ENVELOPPÉ par drahtKatalogT15bis (S104–S108, sa clé) ; même
    // exigence sur la composition T15, ligne entière toujours exigée (banc des accroches T15-bis : t15bis-accroches.test.js)
    // M3-LN (08.12, 954f8f57ca) : la composition T15/T15-bis est à son tour ENVELOPPÉE par drahtKatalogLnOffenbach (R39 + S109,
    // même objet AUS) ; la composition T15 reste exigée telle quelle, ligne entière.
    expect(src).toMatch(/vorschlaege: drahtKatalogResPsa\(drahtKatalogNkVerw\(drahtKatalogLnOffenbach\(drahtKatalogT15bis\(drahtKatalogT15\(drahtKatalog\(qeAn, t2, t45\), t15\), t15bis\), lnOffenbach\), nkVerwSchalter\(karte\)\), resPsa\), t2 \}\);/);   // AUTO-RES (14.12) : + l'enveloppe S110 drahtKatalogResPsa (même objet AUS) (hier : vorschlaege: drahtKatalogLnOffenbach(…), t2 })   // FUSION POSE 3 (14.12) : la composition réelle du bord — NkVerw (AUTO, 120700) à l'intérieur, ResPsa (AUTO-RES) à l'extérieur ; ligne entière toujours exigée
    expect(src.match(/karteLesen\(sb\)/g)).toHaveLength(1);
  });
  it("AUS : mêmes groupes (même objet), même catalogue ; AN : « fuehrerschein » après ceux d'hier", () => {
    for (const k of [{}, { [CLE]: "aus" }, null, "an"]) {
      const t15 = t15Schalter(k);
      for (const mat of [false, true]) expect(t15Gruppen(NL.netzEreignisGruppen(mat), t15)).toBe(NL.netzEreignisGruppen(mat));
      const kat = DV.drahtKatalog(false);
      expect(drahtKatalogT15(kat, t15)).toBe(kat);
    }
    const an = t15Schalter({ [CLE]: "an" });
    expect(t15Gruppen(NL.netzEreignisGruppen(false), an)).toEqual([...NL.NETZ_EREIGNIS_GRUPPEN, "fuehrerschein"]);
    expect(drahtKatalogT15(DV.drahtKatalog(false), an).at(-1).id).toBe("S103");
  });
});
