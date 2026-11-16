// ============================================================
//  HOTFIX LN-PAPIER · PHASE 3 (13.11.2026, propriétaire) — PLUSIEURS LN
//  PAPIER SUR LA MÊME BAUSTELLE, CHACUN AVEC SON LEISTUNGSZEITRAUM.
//  docs/schalter/ln-vorbereitet-nur-auf-wunsch.md, section « Phase 3 ».
//   ① 2 dépôts, 2 périodes, sur 1 Baustelle de 3 semaines : rien n'est
//     remplacé, chaque fichier reste, chaque jour des périodes est couvert ;
//   ② la clôture du mois ne compte plus les jours couverts (écart connu levé
//     par le train 37, `wochen` = la règle de l'écran 07), les jours hors des
//     périodes restent « LN fehlen » ; AUS : mot pour mot ;
//   ③ même fichier deux fois = une seule fiche (empreinte SHA-256) ;
//   ④ droits profil par profil : lnb, master, chefin ; AUS : personne ;
//   ⑤ AUS : la porte d'hier demande toujours « ersetzen » (rien ne change).
//   ⑥ écran 07 : le hook du LN-Management dépose sur toutes les semaines de la période.
//  Rouge sans le patch : lib/lnPapierMehrfach.js, `lnTagAkzeptiertGedeckt`
//  et `lnPapierMehrfachHochladen` n'existent pas.
//  Données : un monde fictif (« Baustelle Testdorf »). Aucun nom réel.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("react", async (orig) => { const m = await orig(); const useEffect = (fn) => { fn(); }; return { ...m, default: { ...m.default, useEffect }, useEffect }; });
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return { ...m, useQuery: () => leer, useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }) };
});
vi.mock("../../lib/files.js", async (orig) => {
  const m = await orig();
  const { sha256VonDatenUrl } = await import("../../lib/dokument/empreinte.js");
  return { ...m,
    prepFile: async (f) => ({ name: f.name, type: "application/pdf", data: "data:application/pdf;base64," + btoa(String.fromCharCode(...new Uint8Array(await f.arrayBuffer()))) }),
    // le magasin range par contenu (perf-0311) : même contenu → même id
    saveFile: async (id, pf, o = {}) => (o && o.einmal ? "sha-" + (await sha256VonDatenUrl(pf.data)) : id) };
});

const { MEM, setDemo, sGet } = await import("../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const LP = await import("../../lib/lnPapier.js");
const P3 = await import("../../lib/lnPapierMehrfach.js");
const { ablageZiele } = await import("../../modules/dateien/logic.js");
const { lnManagementRepository } = await import("../../modules/ln/managementRepository.js");
const { lnTagAkzeptiertGedeckt, lnRecMitInhalt, lnRecAkzeptiert } = await import("../../modules/ln/logic.js");
const { abschlussPruefung } = await import("../../modules/abschluss/logic.js");
const { sha256VonDatenUrl } = await import("../../lib/dokument/empreinte.js");
const { ALLE_PROFILE } = await import("../../lib/roles.js");
const { isoDay, dayDate } = await import("../../lib/dates.js");

const TITEL = "Baustelle Testdorf";
const MONTAGE = ["2026-11-02", "2026-11-09", "2026-11-16"];   // 3 semaines, lundi → vendredi au plan
const pdf = (txt) => new File([new TextEncoder().encode("%PDF-1.7\n" + txt + "\n")], txt + ".pdf", { type: "application/pdf" });

function welt() {
  const tag = (D) => ({ uhrzeit: "07:00-16:00", kunde: "Kunde Muster", anr: "A-0001", ...D });
  return { weeks: MONTAGE.map((m, i) => ({
    tag: `T3-W${i + 1}`, monday: m + "T00:00:00",
    blocks: [{ titles: [TITEL, TITEL, TITEL, TITEL, TITEL, "", ""], days: [tag(), tag(), tag(), tag(), tag(), {}, {}] }],
  })) };
}
/** Tous les jours au plan : { tag, bi, d, iso, key } (15 jours). */
function planTage(w) {
  const out = [];
  w.weeks.forEach((wk) => [0, 1, 2, 3, 4].forEach((d) => out.push({ tag: wk.tag, bi: 0, d,
    iso: isoDay(dayDate(new Date(wk.monday), d)), key: `${wk.tag}|0|${d}` })));
  return out;
}
const gedeckt = (ln, t) => lnRecAkzeptiert(lnRecMitInhalt(ln[t.key])) || !!lnTagAkzeptiertGedeckt(ln, { tag: t.tag, bi: t.bi, iso: t.iso, key: t.key });

async function ablegen(w, { von, bis, file, drole = "lnb" }) {
  setVerlaufAkteur({ name: "LN " + drole, drole });
  const ziele = ablageZiele(w.weeks, { name: TITEL, vonISO: von, bisISO: bis }).ziele;
  const { saveFile } = await import("../../lib/files.js");
  return P3.lnPapierMehrfachAblegen({ ziele, file, von, bis, akteur: "LN " + drole, drole,
    repo: lnManagementRepository, lnLesen: () => sGet("state:ln", {}),
    dateiSpeichern: (pf) => saveFile("x", pf, { einmal: true }) });
}
const einsaetze = (w) => planTage(w).map((t) => ({ id: "e-" + t.key, date: t.iso, weekTag: t.tag, block: t.bi, tag: t.d, wirk: { zaehlt: true } }));
const lnPunkt = (r) => r.punkte.find((p) => p.id === "ln");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); LP.lnVorbereitetNurAufWunschSetzen(true); });
afterEach(() => { LP.lnVorbereitetNurAufWunschSetzen(null); setVerlaufAkteur(null); vi.restoreAllMocks(); });

describe("① 2 dépôts, 2 périodes, 1 Baustelle de 3 semaines", () => {
  it("le 2e dépôt (périodes qui se chevauchent) s'AJOUTE : aucun remplacement, chaque fichier reste, tous les jours couverts", async () => {
    const w = welt();
    const a = await ablegen(w, { von: "2026-11-02", bis: "2026-11-11", file: pdf("ln-a") });   // sem. 1 + lun.–mer. sem. 2
    const b = await ablegen(w, { von: "2026-11-11", bis: "2026-11-20", file: pdf("ln-b") });   // mer. sem. 2 → ven. sem. 3 (chevauche le mercredi)
    expect(a.geschrieben.map((g) => g.key)).toEqual(["T3-W1|0|0", "T3-W2|0|0"]);
    expect(b.geschrieben.map((g) => g.key), "sem. 2 : le 1er jour libre de SA période (mercredi)").toEqual(["T3-W2|0|2", "T3-W3|0|0"]);
    expect(a.fileId).not.toBe(b.fileId);
    const ln = (await sGet("state:ln", {})) || {};
    // rien n'est remplacé : le rec du 1er dépôt est intact, sans bloc « ersetzt »
    expect(ln["T3-W2|0|0"].fileId).toBe(a.fileId);
    expect(ln["T3-W2|0|0"].ersetzt).toBeUndefined();
    expect(ln["T3-W2|0|2"].fileId).toBe(b.fileId);
    for (const k of ["T3-W1|0|0", "T3-W2|0|0", "T3-W2|0|2", "T3-W3|0|0"]) {
      expect(ln[k].st, k).toBe("whatsapp");
      expect(ln[k].quelle).toBe("ln_manager");
    }
    expect(ln["T3-W2|0|0"].zeitraum).toEqual({ von: "2026-11-02", bis: "2026-11-11" });
    expect(ln["T3-W2|0|2"].zeitraum).toEqual({ von: "2026-11-11", bis: "2026-11-20" });
    // chaque jour au plan des 3 semaines est couvert
    for (const t of planTage(w)) expect(gedeckt(ln, t), t.key).toBe(true);
  });

  it("deux périodes qui se suivent avec un trou : les jours du trou restent ouverts", async () => {
    const w = welt();
    await ablegen(w, { von: "2026-11-02", bis: "2026-11-06", file: pdf("ln-a") });
    await ablegen(w, { von: "2026-11-16", bis: "2026-11-20", file: pdf("ln-c") });
    const ln = (await sGet("state:ln", {})) || {};
    for (const t of planTage(w)) expect(gedeckt(ln, t), t.key).toBe(!t.tag.endsWith("W2"));
  });

  it("deux dépôts qui commencent le MÊME jour : le 2e se pose sur le jour libre suivant, sans question « ersetzen »", async () => {
    const w = welt();
    const a = await ablegen(w, { von: "2026-11-02", bis: "2026-11-04", file: pdf("ln-a") });
    const b = await ablegen(w, { von: "2026-11-02", bis: "2026-11-06", file: pdf("ln-b") });
    expect(a.geschrieben.map((g) => g.key)).toEqual(["T3-W1|0|0"]);
    expect(b.geschrieben.map((g) => g.key)).toEqual(["T3-W1|0|1"]);
    const ln = (await sGet("state:ln", {})) || {};
    expect(ln["T3-W1|0|0"].fileId).toBe(a.fileId);
    expect(ln["T3-W1|0|1"].fileId).toBe(b.fileId);
  });
});

describe("② la clôture du mois ne compte plus les jours couverts", () => {
  it("AN (wochen, règle de l'écran 07) : 0 « LN fehlen » après les 2 dépôts ; les jours hors période restent comptés", async () => {
    const w = welt();
    const e = einsaetze(w);
    expect(lnPunkt(abschlussPruefung({ einsaetze: e, lnState: {}, monat: "2026-11", wochen: w.weeks })).offen).toBe(15);
    await ablegen(w, { von: "2026-11-02", bis: "2026-11-11", file: pdf("ln-a") });
    let ln = (await sGet("state:ln", {})) || {};
    expect(lnPunkt(abschlussPruefung({ einsaetze: e, lnState: ln, monat: "2026-11", wochen: w.weeks })).offen, "jeu. sem. 2 → ven. sem. 3").toBe(7);
    await ablegen(w, { von: "2026-11-11", bis: "2026-11-20", file: pdf("ln-b") });
    ln = (await sGet("state:ln", {})) || {};
    expect(lnPunkt(abschlussPruefung({ einsaetze: e, lnState: ln, monat: "2026-11", wochen: w.weeks })).offen).toBe(0);
  });

  it("AUS (sans wochen) : le compte d'hier, mot pour mot (seuls les jours qui portent un rec)", async () => {
    const w = welt();
    await ablegen(w, { von: "2026-11-02", bis: "2026-11-11", file: pdf("ln-a") });
    await ablegen(w, { von: "2026-11-11", bis: "2026-11-20", file: pdf("ln-b") });
    const ln = (await sGet("state:ln", {})) || {};
    expect(lnPunkt(abschlussPruefung({ einsaetze: einsaetze(w), lnState: ln, monat: "2026-11" })).offen).toBe(15 - 4);
  });

  it("un dépôt À PRÜFEN (hochgeladen) ne couvre pas la clôture", () => {
    const ln = { "T3-W1|0|0": { st: "hochgeladen", zeitraum: { von: "2026-11-02", bis: "2026-11-06" } } };
    expect(lnTagAkzeptiertGedeckt(ln, { tag: "T3-W1", bi: 0, iso: "2026-11-03", key: "T3-W1|0|1" })).toBe(null);
    ln["T3-W1|0|0"].st = "whatsapp";
    expect(lnTagAkzeptiertGedeckt(ln, { tag: "T3-W1", bi: 0, iso: "2026-11-03", key: "T3-W1|0|1" }).key).toBe("T3-W1|0|0");
    expect(lnTagAkzeptiertGedeckt(ln, { tag: "T3-W1", bi: 1, iso: "2026-11-03", key: "T3-W1|1|1" }), "autre box").toBe(null);
  });
});

describe("③ même fichier deux fois = une seule fiche (SHA-256)", () => {
  it("le 2e envoi du même contenu n'écrit rien", async () => {
    const w = welt();
    const a = await ablegen(w, { von: "2026-11-02", bis: "2026-11-06", file: pdf("ln-a") });
    const vor = JSON.stringify((await sGet("state:ln", {})) || {});
    const b = await ablegen(w, { von: "2026-11-02", bis: "2026-11-06", file: pdf("ln-a") });
    expect(b.fileId).toBe(a.fileId);
    expect(a.fileId).toMatch(/^sha-[0-9a-f]{64}$/);
    expect(b.geschrieben).toEqual([]);
    expect(b.schonDa.length).toBe(1);
    expect(P3.lnPapierMehrfachText(b)).toBe(P3.LN_PAPIER_MEHRFACH_SCHON);
    expect(JSON.stringify((await sGet("state:ln", {})) || {})).toBe(vor);
    expect(await sha256VonDatenUrl("data:application/pdf;base64,QQ==")).toMatch(/^[0-9a-f]{64}$/);
  });

  it("une photo est convertie en PDF (le magasin reste « que du PDF »)", async () => {
    const pf = await LP.lnPapierDatei(pdf("ln-x"));
    expect(pf.type).toBe("application/pdf");
  });
});

describe("④ droits, profil par profil", () => {
  const PROFILE = [...ALLE_PROFILE, "mitarbeiter", ""];
  const OUI = new Set(["lnb", "master", "chefin"]);
  it("AN : lnb, master, chefin déposent ; les autres sont refusés, rien n'est écrit", async () => {
    for (const p of PROFILE) {
      Object.keys(MEM).forEach((k) => delete MEM[k]);
      expect(P3.lnPapierMehrfachGilt(p), p || "(sans profil)").toBe(OUI.has(p));
      const w = welt();
      if (OUI.has(p)) {
        const r = await ablegen(w, { von: "2026-11-02", bis: "2026-11-06", file: pdf("ln-" + p), drole: p });
        expect(r.geschrieben.length, p).toBe(1);
      } else {
        await expect(ablegen(w, { von: "2026-11-02", bis: "2026-11-06", file: pdf("ln-" + (p || "x")), drole: p }), p || "(sans profil)").rejects.toThrow(P3.LN_PAPIER_MEHRFACH_KEIN_RECHT);
        expect(Object.keys((await sGet("state:ln", {})) || {}), p || "(sans profil)").toEqual([]);
      }
    }
  });
  it("AUS : personne", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    for (const p of PROFILE) {
      expect(P3.lnPapierMehrfachGilt(p), p || "(sans profil)").toBe(false);
      await expect(ablegen(welt(), { von: "2026-11-02", bis: "2026-11-06", file: pdf("ln-a"), drole: p })).rejects.toThrow(P3.LN_PAPIER_MEHRFACH_AUS);
    }
  });
  it("une période sans borne est refusée", async () => {
    await expect(ablegen(welt(), { von: "2026-11-02", bis: "", file: pdf("ln-a") })).rejects.toThrow(P3.LN_PAPIER_ZEITRAUM_FEHLT);
  });
});

describe("⑤ AUS : la porte d'hier ne change pas", () => {
  it("un 2e dépôt sur un jour accepté demande toujours « ersetzen »", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    setVerlaufAkteur({ name: "LN lnb", drole: "lnb" });
    const key = "T3-W1|0|0";
    const h = await lnManagementRepository.lnHochladen({ key, fileId: "f-1", fname: "a.pdf", akteur: "LN lnb", baustelle: TITEL, tage: [0] });
    await lnManagementRepository.alsErhalten({ key, rec: h.rec, akteur: "LN lnb", baustelle: TITEL, wer: "LN lnb" });
    await expect(lnManagementRepository.lnHochladen({ key, fileId: "f-2", fname: "b.pdf", akteur: "LN lnb", baustelle: TITEL, tage: [0] }))
      .rejects.toThrow(/ersetzen nur nach Bestätigung/);
  });
});

describe("⑥ écran 07 : le hook dépose sur toutes les semaines de la période", () => {
  it("lnPapierMehrfachHochladen : 3 semaines couvertes ; les jours de la Baustelle (repli du défaut : Postfach, box sans jours — titre réécrit 14.11, M4 …f29y)", async () => {
    const { useLnManagement } = await import("../../modules/ln/hooks.js");
    const { zielBefund } = await import("../../modules/dateien/logic.js");
    setVerlaufAkteur({ name: "LN lnb", drole: "lnb" });
    const w = welt(); const toasts = []; let mgmt = null;
    function Sonde() {
      mgmt = useLnManagement(w, w.weeks[0], 0, { lnState: {}, setLnState: () => {}, akteur: "LN lnb",
        updateWeek: (i, mut) => mut(w.weeks[i]), toast: (t, art) => toasts.push([art, t]) });
      return null;
    }
    renderToStaticMarkup(createElement(Sonde));
    expect(P3.lnPapierStandardZeitraum(w.weeks, zielBefund(w.weeks, { name: TITEL }).ziele)).toEqual({ von: "2026-11-02", bis: "2026-11-20" });
    const r = await mgmt.lnPapierMehrfachHochladen({ title: TITEL }, pdf("ln-07"), { von: "2026-11-02", bis: "2026-11-20", drole: "lnb" });
    expect(toasts.filter(([a]) => a === "err"), JSON.stringify(toasts)).toEqual([]);
    expect(r.geschrieben.map((g) => g.key)).toEqual(["T3-W1|0|0", "T3-W2|0|0", "T3-W3|0|0"]);
    const ln = (await sGet("state:ln", {})) || {};
    for (const t of planTage(w)) expect(gedeckt(ln, t), t.key).toBe(true);
  });
});
