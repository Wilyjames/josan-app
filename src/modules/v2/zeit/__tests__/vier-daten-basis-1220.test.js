// ============================================================
//  n°105 · LOT 16 · concept:v2_vier_daten_basis_1220 (compte 3, 20.12.2026) — concept §13.2 l. 941 : les quatre dates d'un fait.
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) ou monde fiktiv : v2ZeitDazu = la RÉFÉRENCE (même carte de
//     clés SANS celle du lot) à l'OCTET ; la porte des faits n'est JAMAIS lue (0 calcul) ; 0 requête ;
//  ② AN : la carte est montée ; la porte lue UNE fois au montage (pas au rendu suivant d'un autre écran) ; Mitarbeiter : non lue ;
//  ③ vierDatenBasis : les quatre colonnes en heure de Berlin ; absente/vide/illisible → « nicht hinterlegt » ; nuit du changement
//     d'heure ; sans la migration (wirkung_am, gemeldet_am, letzte_am non servis) → dit « in der Datenbank nicht hinterlegt » ;
//  ④ le modèle : faits de paie/absence écartés et comptés ; ni titre, ni objet, ni id, ni daten, ni nom à l'écran ; MAX_ZEILEN ;
//  ⑤ la migration écrite (texte) : corps de 20261219540000 + trois champs ; inverse = corps d'avant ; ni DELETE ni DROP à l'aller ;
//  ⑥ une ligne dans pilot/plan.js, une fiche ; graphe d'import des fichiers neufs sans paie.
//  Données INVENTÉES. Joué en UTC et en Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { appTorSetzen, _appTorLeeren } from "../../kern/appTor.js";
import { v2FaktenTorSetzen } from "../../anschluss/signaleTor.js";
import { v2ZeitDazu, V2_ECRAN_ZEIT } from "../../ansicht/zeit/V2ZeitBand.jsx";
import { ZEIT_GENAU_SCHLUESSEL, vierDatenBasis, VIER_DATEN_SPALTEN, NICHT_HINTERLEGT, vierDaten } from "../genau.js";
import { vierDatenDazu } from "../../ansicht/zeitluecken1220/dazu.js";
import { vierDatenModell, vierDatenLesen, vierDatenAn, V2_VIER_DATEN, MAX_ZEILEN, MA_SATZ } from "../../ansicht/zeitluecken1220/vierDaten.js";
import { VierDatenAnsicht } from "../../ansicht/zeitluecken1220/VierDaten.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const ZEIT = { [V2_ECRAN_ZEIT]: "an", [ZEIT_GENAU_SCHLUESSEL]: "an" };
const JETZT = new Date("2026-12-15T11:00:00Z");
const EL = h("div", { "data-host": "" }, "Wochenplan");
const html = (x) => renderToStaticMarkup(h(Fragment, null, x));
const alsProfil = (drole) => akteurLeserSetzen(() => ({ name: "", rolle: drole, drole }));
let LESUNGEN = 0;
const torMit = (fakten) => { LESUNGEN = 0; v2FaktenTorSetzen(() => { LESUNGEN += 1; return fakten; }); };
afterEach(() => { schalterLeserSetzen(null); _appTorLeeren(); akteurLeserSetzen(null); v2FaktenTorSetzen(null); vi.useRealTimers(); });

/** Une ligne servie par zwilling_fakten_lesen APRÈS la migration (inventée). */
const zeile = (o = {}) => ({ id: "ereignis:schicht:x1", quelle: "ereignis", herkunft: "schicht_offen", regel: null, katalog_id: null, objekt_art: "schicht",
  objekt_ref: "schicht:Kasten Nord:2026-12-14", titel: "Schicht ohne Besetzung · Erika Beispiel", daten: { person: "Erika Beispiel" }, frist: "2026-12-16", schwere: "orange",
  erste_am: "2026-12-14T07:00:00+00:00", letzte_am: "2026-12-15T09:30:00+00:00", wirkung_am: "2026-12-13T23:00:00+00:00", gemeldet_am: "2026-12-14T06:45:00+00:00", ...o });
/** Une ligne d'AVANT la migration : la RPC ne sert ni letzte_am, ni wirkung_am, ni gemeldet_am. */
const alteZeile = (o = {}) => { const { letzte_am, wirkung_am, gemeldet_am, ...z } = zeile(o); return z; };

function referenz(karte) {
  const ohne = Object.fromEntries(Object.entries(karte).filter(([s]) => s !== V2_VIER_DATEN));
  schalterLeserSetzen(() => ohne);
  try { return html(v2ZeitDazu(EL)); } finally { schalterLeserSetzen(() => karte); }
}

describe("① clé AUS ou monde fiktiv : l'écran Zeit d'hier, à l'octet, sans aucun calcul", () => {
  const varianten = [{}, { [V2_VIER_DATEN]: "aus" }, { [V2_VIER_DATEN]: "AN" }, { [V2_VIER_DATEN]: "true" }, { [V2_VIER_DATEN]: true }];
  for (const welt of [{ [ECHT]: "an" }, {}]) {
    for (const v of varianten) {
      it(`${welt[ECHT] ? "echt" : "fiktiv"} · ${JSON.stringify(v)}`, () => {
        vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
        const k = { ...ZEIT, ...welt, ...v }; schalterLeserSetzen(() => k); torMit([zeile()]);
        let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
        const x = html(v2ZeitDazu(EL));
        expect(x).toBe(referenz(k));
        expect(x).not.toContain("data-v2-vier-daten");
        expect(LESUNGEN).toBe(0);
        expect(tor).toBe(0);
      });
    }
  }
  it("fiktiv, clé AN : rien de plus, porte non lue", () => {
    const k = { ...ZEIT, [V2_VIER_DATEN]: "an" }; schalterLeserSetzen(() => k); alsProfil("chefin"); torMit([zeile()]);
    const x = html(v2ZeitDazu(EL));
    expect(x).toBe(referenz(k)); expect(LESUNGEN).toBe(0);
  });
  it("lecteur qui lève, an() qui lève ou rend autre chose que true : null ; écran Zeit AUS : l'élément de l'hôte, même objet", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(vierDatenAn()).toBe(false); expect(v2ZeitDazu(EL)).toBe(EL);
    expect(vierDatenDazu({ an: () => { throw new Error("x"); } })).toBe(null);
    expect(vierDatenDazu({ an: () => "an" })).toBe(null);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_VIER_DATEN]: "an" }));
    expect(v2ZeitDazu(EL)).toBe(EL);
  });
  it("clé seule sans echte_daten : AUS ; les deux : AN", () => {
    schalterLeserSetzen(() => ({ [V2_VIER_DATEN]: "an" })); expect(vierDatenAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_VIER_DATEN]: "an", [ECHT]: "an" })); expect(vierDatenAn()).toBe(true);
  });
});

describe("② AN : la carte, la porte lue une fois au montage", () => {
  it("chefin : carte montée, les quatre dates en Berlin, porte lue 1 fois, 0 requête", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
    schalterLeserSetzen(() => ({ ...ZEIT, [ECHT]: "an", [V2_VIER_DATEN]: "an" })); torMit([zeile()]);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    const x = html(vierDatenDazu());
    expect(LESUNGEN).toBe(1); expect(tor).toBe(0);
    expect(x).toContain("Vier Daten je Fakt");
    expect(x).toContain("Wirkung: Mo 14.12.2026 00:00");
    expect(x).toContain("Meldung: Mo 14.12.2026 07:45");
    expect(x).toContain("Eingang bei Josan: Mo 14.12.2026 08:00");
    expect(x).toContain("Letzte Prüfung: Di 15.12.2026 10:30");
    expect(x).toContain("1 von 1 Fakt mit allen vier Daten");
    const ganz = html(v2ZeitDazu(EL));
    expect(ganz).toContain("data-v2-vier-daten");
    expect(ganz.startsWith(referenz({ ...ZEIT, [ECHT]: "an", [V2_VIER_DATEN]: "an" }).replace(/<div data-host="">Wochenplan<\/div>$/, ""))).toBe(true);
  });
  it("Mitarbeiter (ou sans profil) : la porte n'est pas lue", () => {
    for (const p of ["mitarbeiter", ""]) {
      alsProfil(p); torMit([zeile()]);
      const m = vierDatenLesen();
      expect(LESUNGEN).toBe(0); expect(m.gelesen).toBe(false); expect(m.text).toBe(MA_SATZ);
    }
  });
  it("porte non posée ou qui lève : « Fakten: nicht gelesen »", () => {
    alsProfil("master"); v2FaktenTorSetzen(null);
    expect(vierDatenLesen().text).toBe("Fakten: nicht gelesen");
    v2FaktenTorSetzen(() => { throw new Error("x"); });
    expect(vierDatenLesen().text).toBe("Fakten: nicht gelesen");
  });
});

describe("③ vierDatenBasis : quatre colonnes, heure de Berlin, rien d'inventé", () => {
  it("colonnes nommées ; absente / vide / illisible → « nicht hinterlegt »", () => {
    expect(VIER_DATEN_SPALTEN).toEqual({ wirkung: "wirkung_am", meldung: "gemeldet_am", eingang: "erste_am", pruefung: "letzte_am" });
    const d = vierDatenBasis(zeile({ wirkung_am: null, gemeldet_am: "", letzte_am: "gestern" }));
    expect(d.map((x) => x.text)).toEqual([`Wirkung: ${NICHT_HINTERLEGT}`, `Meldung: ${NICHT_HINTERLEGT}`, "Eingang bei Josan: Mo 14.12.2026 08:00", `Letzte Prüfung: ${NICHT_HINTERLEGT}`]);
    expect(vierDatenBasis(null).every((x) => x.minute === null)).toBe(true);
    expect(vierDatenBasis(undefined).map((x) => x.art)).toEqual(["wirkung", "meldung", "eingang", "pruefung"]);
  });
  it("nuit du changement d'heure (25.10.2026) : l'instant garde son jour local", () => {
    const d = vierDatenBasis(zeile({ wirkung_am: "2026-10-25T00:30:00Z", gemeldet_am: "2026-10-25T01:30:00Z" }));
    expect(d[0].text).toBe("Wirkung: So 25.10.2026 02:30");
    expect(d[1].text).toBe("Meldung: So 25.10.2026 02:30");
    expect(d[1].minute - d[0].minute).toBe(60);   // même heure affichée, une heure d'écart réelle
  });
  it("l'ancien vierDaten (copie de référence) est inchangé", () => {
    expect(vierDaten({ wirkung: 29440000 }).map((x) => x.art)).toEqual(["wirkung", "meldung", "eingang", "pruefung"]);
    expect(vierDaten({}).every((x) => x.text.endsWith("nicht gelesen"))).toBe(true);
  });
  it("sans la migration : seule « Eingang bei Josan » est lue, et l'écran dit que trois dates manquent en base", () => {
    const m = vierDatenModell({ fakten: [alteZeile()], profile: ["chefin"] });
    expect(m.spaltenFehlen).toEqual(["wirkung_am", "gemeldet_am", "letzte_am"]);
    expect(m.vollstaendig).toBe(0);
    const x = html(h(VierDatenAnsicht, { m }));
    expect(x).toContain(`Wirkung, Meldung, Letzte Prüfung: in der Datenbank ${NICHT_HINTERLEGT}`);
    expect(x).toContain("Eingang bei Josan: Mo 14.12.2026 08:00");
    expect(x).toContain("0 von 1 Fakt mit allen vier Daten");
  });
});

describe("④ le modèle : ce qui sort, ce qui ne sort jamais", () => {
  it("paie/absence écartées et comptées ; fermés ignorés ; ni titre, ni objet, ni id, ni daten, ni nom", () => {
    const fakten = [zeile(), zeile({ id: "k:1", regel: "krankmeldung" }), zeile({ id: "k:2", herkunft: "abwesenheit_offen" }), zeile({ id: "k:3", katalog_id: "lohn_x" }), zeile({ id: "z", offen: false }), null, 7];
    const m = vierDatenModell({ fakten, profile: ["chefin"] });
    expect(m.gesamt).toBe(1); expect(m.verborgen).toBe(3);
    const x = html(h(VierDatenAnsicht, { m }));
    for (const verboten of ["Erika", "Beispiel", "Kasten Nord", "ereignis:schicht", "schicht_offen", "krank", "Lohn: ", "€"]) expect(x).not.toContain(verboten);
    expect(x).toContain("Schicht · Ereignis");
    expect(x).toContain("3 geschützte Fakten (Lohn, Abwesenheit) nicht angezeigt");
    expect(JSON.stringify(m)).not.toMatch(/Erika|Kasten|schicht_offen|ereignis:schicht/);
  });
  it(`au plus ${MAX_ZEILEN} lignes, les plus récemment reçues d'abord ; le reste compté`, () => {
    const fakten = Array.from({ length: MAX_ZEILEN + 3 }, (_, i) => zeile({ id: `f${i}`, erste_am: new Date(Date.UTC(2026, 11, 1 + i, 8)).toISOString() }));
    const m = vierDatenModell({ fakten, profile: ["master"] });
    expect(m.zeilen).toHaveLength(MAX_ZEILEN); expect(m.weitere).toBe(3);
    expect(m.zeilen[0].daten[2].text).toBe("Eingang bei Josan: Mi 23.12.2026 09:00");
    expect(html(h(VierDatenAnsicht, { m }))).toContain("3 weitere Fakten nicht angezeigt");
  });
  it("liste vide : « Keine offenen Fakten gelesen » ; aucune colonne déclarée manquante", () => {
    const m = vierDatenModell({ fakten: [], profile: ["chefin"] });
    expect(m.text).toBe("Keine offenen Fakten gelesen"); expect(m.spaltenFehlen).toEqual([]);
  });
});

describe("⑤ la migration écrite (texte ; PGlite : banc -pglite, NON PROUVÉ sous la garde n°46)", () => {
  const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
  const ALLER = fs.readFileSync(path.join(B, "concept-v2-vier-daten-basis-1220.sql"), "utf8");
  const INV = fs.readFileSync(path.join(B, "concept-v2-vier-daten-basis-1220_inverse.sql"), "utf8");
  const ALT = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261219540000_zwilling_fakt_fuer_mich.sql"), "utf8");
  const ohneKommentar = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  const korpus = (s) => { const i = s.indexOf("create or replace function public.zwilling_fakten_lesen()"); const j = s.indexOf("grant execute on function public.zwilling_fakten_lesen()", i); return s.slice(i, s.indexOf("\n", j)); };
  it("aller : ni DELETE, ni DROP ; colonnes nullables ; corps d'avant + trois champs exactement", () => {
    const c = ohneKommentar(ALLER);
    expect(c).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
    expect(c).toContain("add column if not exists wirkung_am timestamptz;");
    expect(c).toContain("add column if not exists gemeldet_am timestamptz;");
    expect(korpus(ALLER).replace("'letzte_am', m.letzte_am, 'wirkung_am', m.wirkung_am, 'gemeldet_am', m.gemeldet_am, ", "")).toBe(korpus(ALT));
    expect(c).toContain("revoke all on function public.zwilling_fakt_vier_daten_1220() from public, anon, authenticated;");
  });
  it("inverse : corps de 20261219540000 au caractère près, déclencheur et colonnes retirés", () => {
    expect(korpus(INV)).toBe(korpus(ALT));
    for (const s of ["drop trigger if exists zwilling_fakt_vier_daten_1220", "drop column if exists wirkung_am", "drop column if exists gemeldet_am"]) expect(INV).toContain(s);
  });
  // 22.12.2026 (C2-NICHT-GELESEN P6b, ordre COORD2 06:38Z) : prouvée sous PGlite (src/__tests__/c2-nicht-gelesen-p6b-1221), la migration est
  // entrée dans supabase/. La garde « aucun fichier » devient plus stricte : UN seul fichier, le SQL écrit ici, à « or replace » près.
  it("supabase/ : un seul fichier du lot, identique au SQL écrit (et son inverse)", () => {
    const S = (d) => path.join(process.cwd(), "supabase", d);
    const lire = (d, f) => fs.readFileSync(path.join(S(d), f), "utf8");
    const nur = (sql) => ohneKommentar(sql).split("\n").map((l) => l.replace(/\s+--.*$/, "").trim()).filter(Boolean).join("\n").replace("create or replace trigger", "create trigger");
    expect(fs.readdirSync(S("migrations")).filter((f) => /zwilling.*vier_daten|\d_vier_daten/.test(f))).toEqual(["20261222130100_vier_daten_basis_1220.sql"]);
    expect(nur(lire("migrations", "20261222130100_vier_daten_basis_1220.sql"))).toBe(nur(ALLER));
    expect(nur(lire("rollback", "20261222130100_vier_daten_basis_1220_inverse.sql"))).toBe(nur(INV));
  });
});

describe("⑥ plan, fiche, imports", () => {
  it("une ligne dans pilot/plan.js ; une fiche", () => {
    const plan = fs.readFileSync(path.join(process.cwd(), "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${V2_VIER_DATEN}"`))).toHaveLength(1);
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/concept-v2-vier-daten-basis-1220.md"))).toBe(true);
  });
  it("les fichiers neufs n'importent ni la paie ni les absences", () => {
    for (const f of ["src/modules/v2/ansicht/zeitluecken1220/vierDaten.js", "src/modules/v2/ansicht/zeitluecken1220/VierDaten.jsx"]) {
      const imp = [...fs.readFileSync(path.join(process.cwd(), f), "utf8").matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
      expect(imp.filter((s) => /lohn|abwesen|woche\.js$/i.test(s))).toEqual([]);
    }
  });
});
