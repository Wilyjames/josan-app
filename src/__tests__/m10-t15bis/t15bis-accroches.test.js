// ============================================================
//  M40-P8 · LOT T15-bis (06.12.2026) — LES ACCROCHES DES LIENS S104–S108 (t15bis.md §2 point 3 ; modèle : accroches S103
//  d'A16b, décision M10 61). Clé netz:signale_server_plan_1204.
//   ① clé AUS (absente / « aus » / toute autre valeur) : l'écran « Verbindungen » rend le MÊME catalogue qu'hier (même objet,
//      même md5) ; aucun de S104–S108 ; le texte d'une proposition S104–S108 restée en base n'a pas de « wenn » (comme hier) ;
//   ② clé AN : S104–S108 à la fin du catalogue, dans l'ordre, « neu », une fois chacun, « offen » ; le texte d'une proposition
//      porte le « wenn » du lien (S108 : le texte corrigé — le Stand est dans le fait, pas dans l'objet) ; aucun nom ;
//   ③ l'edge netz-vorschlaege : UNE lecture de la carte porte la clé ; aucun groupe ajouté (« plan » est déjà lu) ; le
//      catalogue passé à netzLauf est drahtKatalogT15bis(drahtKatalogT15(drahtKatalog(qeAn, t2, t45), t15), t15bis) ;
//      AUS = le même objet ; LAUF_VERSION = témoin du redéploiement.
//  DONNÉES INVENTÉES (ids d'app ne-…, sid-…). Aucun nom de personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as DV from "../../lib/zwilling/drahtVorschlaege.js";
import * as NL from "../../lib/zwilling/netzLauf.js";
import { drahtKatalogT15 } from "../../lib/zwilling/drahtT15.js";
import { t15bisSchalter, drahtKatalogT15bis, DRAHT_T15BIS_1204, T15BIS_SCHALTER, T15BIS_FAKTEN } from "../../lib/zwilling/drahtT15bis.js";
import { verbindungenSicht } from "../../modules/tagesbericht/netzVerbindungen.js";
import { vorschlagText, netzT15bisSchalter, netzT15Schalter, netzDrahtQeAn, netzT45Schalter } from "../../modules/tagesbericht/netzVorschlaege.js";

const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const CLE = T15BIS_SCHALTER;
const IDS = ["S104", "S105", "S106", "S107", "S108"];
const ZEILE = (d, objekt) => Object.freeze({ tun: "starten", ablauf_id: d.nach, nr: null, anlass: `${d.von.slice("ereignis:".length)}:${objekt}`,
  quelle: d.von, draht_id: d.id, stufe: 1, objekt });
const OBJEKT = { S104: "sid-t15p-1", S105: "ma-t15p-1.20261130", S106: "ma-t15p-2.20261204", S107: "fg-t15p-1", S108: "ne-t15p-1" };
afterEach(() => { _readFromFuerBank(null); });

describe("① clé AUS : l'écran d'hier", () => {
  for (const karte of [{}, { [CLE]: "aus" }, { [CLE]: "ja" }, { [CLE]: true }]) {
    it(`carte ${JSON.stringify(karte)}`, () => {
      _readFromFuerBank(karte);
      expect(netzT15bisSchalter()).toBe(false);
      const hier = drahtKatalogT15(DV.drahtKatalog(netzDrahtQeAn(), netzT45Schalter()), netzT15Schalter());
      expect(drahtKatalogT15bis(hier, netzT15bisSchalter())).toBe(hier);
      const sicht = verbindungenSicht([]);
      expect(md5(sicht)).toBe(md5(verbindungenSicht([], { katalog: hier })));
      expect(sicht.eintraege.filter((e) => IDS.includes(e.id))).toEqual([]);
      for (const d of DRAHT_T15BIS_1204) expect(vorschlagText(ZEILE(d, OBJEKT[d.id])).wenn, d.id).toBe("");
    });
  }
});

describe("② clé AN : S104–S108 à la fin, « neu », le « wenn » du lien", () => {
  it("catalogue, écran et textes", () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(netzT15bisSchalter()).toBe(true);
    const sicht = verbindungenSicht([]);
    expect(sicht.eintraege.slice(-IDS.length).map((e) => e.id)).toEqual(IDS);
    for (const d of DRAHT_T15BIS_1204) {
      const e = sicht.eintraege.filter((x) => x.id === d.id);
      expect(e, d.id).toHaveLength(1);
      expect(e[0], d.id).toMatchObject({ nach: d.nach, neu: true, entscheidung: "offen" });
      const t = vorschlagText(ZEILE(d, OBJEKT[d.id]));
      expect(t.wenn, d.id).not.toBe("");
      expect(JSON.stringify(t), d.id).not.toMatch(/Mustermann|Testperson/);
    }
    const s108 = vorschlagText(ZEILE(DRAHT_T15BIS_1204.find((d) => d.id === "S108"), OBJEKT.S108));
    // M40-P8 (06.12) netz-libelles ④ (remarque RC) : le texte ne parle plus de « Fakt »/« Objekt » à la Leitung ; texte exact exigé
    expect(s108.wenn).toBe("Material als nicht erhalten gemeldet und noch nicht übergeben; ob Fremdfirma, Eigentümer offen oder Eigentum nicht gelesen, wird mit der Meldung mitgelesen (vom Server gelesen)");
    expect(s108.wenn).not.toMatch(/stehen im Objekt|Fakt|Objekt/);
  });
  it("les autres clés restent ce qu'elles sont : AN de T15-bis n'allume pas S103", () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(verbindungenSicht([]).eintraege.some((e) => e.id === "S103")).toBe(false);
  });
});

describe("③ l'edge netz-vorschlaege", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/netz-vorschlaege/index.ts"), "utf8");
  it("les accroches, dans l'ordre, une seule lecture de la carte, aucun groupe ajouté", () => {
    expect(src).toMatch(/import \{ t15bisSchalter, drahtKatalogT15bis \} from "\.\.\/\.\.\/\.\.\/src\/lib\/zwilling\/drahtT15bis\.js";/);
    const i = (re) => src.search(re);
    expect(i(/const t15bis = t15bisSchalter\(karte\);/)).toBeGreaterThan(i(/const karte = await karteLesen\(sb\);/));
    expect(src).toMatch(/vorschlaege: drahtKatalogResPsa\(drahtKatalogNkVerw\(drahtKatalogLnOffenbach\(drahtKatalogT15bis\(drahtKatalogT15\(drahtKatalog\(qeAn, t2, t45\), t15\), t15bis\), lnOffenbach\), nkVerwSchalter\(karte\)\), resPsa\), t2 \}\);/);   // AUTO-RES (14.12) : + l'enveloppe S110 drahtKatalogResPsa (même objet AUS) (hier : vorschlaege: drahtKatalogLnOffenbach(…), t2 }) ; M3-LN (08.12) : + l\'enveloppe R39 + S109 (même objet AUS) (hier : …, t15bis), t2 });)   // FUSION POSE 3 (14.12) : la composition réelle du bord — NkVerw (AUTO, 120700) à l'intérieur, ResPsa (AUTO-RES) à l'extérieur ; ligne entière toujours exigée
    expect(src.match(/karteLesen\(sb\)/g)).toHaveLength(1);
    expect(src.match(/const t15bis = /g)).toHaveLength(1);
    expect(src).not.toMatch(/tagesbericht_netz_ereignisse_plan/);   // aucun appel de groupe ajouté pour T15-bis
    expect(NL.NETZ_EREIGNIS_GRUPPEN).toContain("plan");   // le groupe des faits T15-bis est déjà lu à chaque passage
  });
  it("AUS : même catalogue (même objet) ; AN : S104–S108 à la fin ; LAUF_VERSION = témoin du redéploiement", () => {
    for (const k of [{}, { [CLE]: "aus" }, null, "an", { [CLE]: "AN" }]) {
      const kat = drahtKatalogT15(DV.drahtKatalog(false), null);
      expect(drahtKatalogT15bis(kat, t15bisSchalter(k))).toBe(kat);
    }
    const an = drahtKatalogT15bis(drahtKatalogT15(DV.drahtKatalog(false), null), t15bisSchalter({ [CLE]: "an" }));
    expect(an.slice(-IDS.length).map((d) => d.id)).toEqual(IDS);
    expect(Object.values(T15BIS_FAKTEN).every((f) => an.some((d) => d.von === `ereignis:${f}`))).toBe(true);
    expect(NL.LAUF_VERSION).toBe("netz-vorschlaege 2026-12-08.1")   /* M3-LN (08.12) : témoin du redéploiement (R39 + S109) (hier : 2026-12-06.1) */;
  });
});
