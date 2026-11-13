// ============================================================
//  HOTFIX LN-PAPIER · BANC DE PREUVE (12.11.2026, ordre M2 après le tour
//  profils). Branche de banc seulement : aucun fichier de src/ hors __tests__.
//
//  (1) AN : après un dépôt par lnb, master ou chefin, le LN de la Schicht est
//      « liegt vor » (rec « erhalten » = whatsapp + haken du plan) partout où
//      on le lit :
//        · écran 07, liste des Schichten (lnManagementListe → akzeptiert) ;
//        · écran 07, « Baustellen ohne LN/RE » (lnBaustellenboxen + boxenBilanz :
//          la box n'est plus « ohne LN ») ;
//        · planFolger : planFolger ne lit pas le haken ; sous AN, il ne fait
//          naître AUCUN LN préparé concurrent pour ce Kasten (« ln_papier »).
//      Deux chemins de dépôt :
//        · A. écran 07 « 📎 LN hochladen » = le VRAI hook useLnManagement
//          (lnSelbstHochladen), rendu ici, sans recopie ;
//        · B. Baustellen-Postfach : le geste est dans un gestionnaire de clic
//          (non rendu sans navigateur). On joue ses portes dans l'ordre du
//          fichier (lnHochladen → boxManuellZuordnen → lnPlanMarkeSetzen →
//          alsErhalten) et on vérifie que le fichier garde cet ordre.
//      MUTANT (à rejouer à la main, rouge attendu sur A) :
//        retirer de src/modules/ln/hooks.js (lnSelbstHochladen, après
//        `sync(r.ln);`) le bloc `if (lnPapierErhaltenDarf()) { … }` → A rouge
//        (3/12, « rec erhalten : hochgeladen ») ;
//        n'y retirer que `setHakenTage(box.bi, tage, []);` → A rouge (3/12,
//        « haken jour 0 ») ;
//        retirer de BaustellenPostfach.jsx l'appel `alsErhalten` après
//        `lnPlanMarkeSetzen(updateWeek, z);` → B (ordre des portes) rouge.
//      Mesuré le 12.11 à 17:5xZ sur @92499c14d7 : les trois mutants rouges.
//
//  (2) AN : un chantier SANS jour au plan dans la période → ce que dit la
//      fiche docs/schalter/ln-vorbereitet-nur-auf-wunsch.md (« Pas encore
//      couvert ») : aucune cible, le Postfach dit « Keine Baustelle im
//      Zeitraum », rien n'est écrit. La suite est la phase 2.
//
//  Données : le monde démo. Aucun nom réel.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const h = vi.hoisted(() => ({ gespeichert: [] }));
// Le hook remplit `ref.current` (updateWeek, wi, …) dans un useEffect, que le
// rendu serveur ne joue pas. Ici, les effets se jouent pendant le rendu : le
// hook reçoit exactement ce que l'écran lui donne. Rien d'autre n'est simulé.
vi.mock("react", async (orig) => { const m = await orig(); const useEffect = (fn) => { fn(); }; return { ...m, default: { ...m.default, useEffect }, useEffect }; });
vi.mock("../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => true }));
vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return {
    ...m,
    useQuery: () => leer,
    useQueries: ({ queries = [] } = {}) => queries.map(() => leer),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }),
  };
});
vi.mock("../../lib/files.js", async (orig) => {
  const m = await orig();
  return {
    ...m,
    prepFile: async (f) => ({ name: f.name, type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjcK" }),
    saveFile: async (id) => { h.gespeichert.push(id); return id; },
  };
});

const { MEM, setDemo, sGet } = await import("../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { demoData } = await import("../../lib/demoData.js");
const { useLnManagement } = await import("../../modules/ln/hooks.js");
const M = await import("../../modules/ln/management.js");
const { lnManagementRepository } = await import("../../modules/ln/managementRepository.js");
const { lnPlanMarkeSetzen, ablageZiele } = await import("../../modules/dateien/logic.js");
const LP = await import("../../lib/lnPapier.js");
const PF = await import("../../lib/dokument/planFolger.js");
const { checklisteGrappen, gruppenKaesten } = await import("../../lib/checkliste.js");
const { isoDay, dayDate } = await import("../../lib/dates.js");

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a]);
const PROFILE = ["lnb", "master", "chefin"];

/** Un monde démo neuf, et la première box « ohne LN » sans aucun haken. */
function welt() {
  const data = JSON.parse(JSON.stringify(demoData()));
  for (let wi = 0; wi < data.weeks.length; wi++) {
    const week = data.weeks[wi];
    const box = M.lnBaustellenboxen(week, {}).find((b) => b.zaehlt && b.needsLn && (b.zaehlendTage || []).length
      && b.zaehlendTage.every((d) => !((week.blocks[b.bi].days || [])[d] || {}).ln));   // aucun haken d'avant
    if (box) return { data, week, wi, box };
  }
  throw new Error("le monde démo n'a aucune box ohne LN");
}

/** Les trois lecteurs de « liegt vor », sur l'état écrit. */
function lesen(week, lnState, box) {
  const liste = M.lnManagementListe(week, lnState).filter((e) => e.bi === box.bi && box.zaehlendTage.includes(e.d));
  const boxNeu = M.lnBaustellenboxen(week, lnState).find((b) => b.bi === box.bi);
  return { liste, boxNeu, ohneLn: M.boxenBilanz(M.lnBaustellenboxen(week, lnState)).ohneLn };
}

/** La grappe de planFolger qui contient ce Kasten. */
function grappeVon(weeks, week, bi) {
  return checklisteGrappen({ weeks }).find((gr) => gruppenKaesten(weeks, gr).some((x) => x.week.tag === week.tag && Number(x.kasten.bi) === Number(bi)));
}

function hookFuer(w, toasts) {
  let mgmt = null;
  function Sonde() {
    mgmt = useLnManagement(w.data, w.week, w.wi, {
      lnState: {}, setLnState: () => {}, akteur: "LN Test",
      updateWeek: (i, mut) => mut(w.week),
      toast: (t, art) => toasts.push([art, t]),
    });
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return mgmt;
}

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  h.gespeichert = [];
});
afterEach(() => { LP.lnVorbereitetNurAufWunschSetzen(null); setVerlaufAkteur(null); });

describe("HOTFIX LN-PAPIER · (1) AN : après un dépôt, le LN de la Schicht « liegt vor » partout", () => {
  it("le banc part d'une box « ohne LN »", () => {
    const { week, box } = welt();
    const avant = lesen(week, {}, box);
    expect(avant.boxNeu.needsLn).toBe(true);
    expect(avant.liste.every((e) => e.lnStatus !== "akzeptiert")).toBe(true);
  });

  for (const drole of PROFILE) {
    it(`A · écran 07 « LN hochladen » (vrai hook) · ${drole} : erhalten + haken, lu « liegt vor » par l'écran 07, « ohne LN/RE » et planFolger`, async () => {
      LP.lnVorbereitetNurAufWunschSetzen(true);
      setVerlaufAkteur({ name: "LN Test", drole });
      const w = welt(); const toasts = [];
      const avant = lesen(w.week, {}, w.box);
      const r = await hookFuer(w, toasts).lnSelbstHochladen(w.box, new File([PDF], "ln.pdf", { type: "application/pdf" }));
      expect(toasts.filter(([art]) => art === "err"), JSON.stringify(toasts)).toEqual([]);
      expect(r, "le dépôt passe").toBeTruthy();
      const lnState = (await sGet("state:ln", {})) || {};
      const key = `${w.week.tag}|${w.box.bi}|${w.box.zaehlendTage[0]}`;
      // le marquage : rec « erhalten » et haken sur chaque jour qui compte
      expect(lnState[key] && lnState[key].st, "rec erhalten").toBe("whatsapp");
      for (const d of w.box.zaehlendTage) expect(w.week.blocks[w.box.bi].days[d].ln, `haken jour ${d}`).toBe("X");
      // les lecteurs
      const nach = lesen(w.week, lnState, w.box);
      expect(nach.liste.length).toBeGreaterThan(0);
      for (const e of nach.liste) expect(e.lnStatus, `écran 07, jour ${e.d}`).toBe("akzeptiert");
      expect(nach.boxNeu.lnStatus, "box").toBe("akzeptiert");
      expect(nach.boxNeu.needsLn, "plus « ohne LN »").toBe(false);
      expect(nach.ohneLn, "« Baustellen ohne LN/RE » : une de moins").toBe(avant.ohneLn - 1);
      // planFolger : aucun LN préparé concurrent pour ce Kasten
      const gr = grappeVon(w.data.weeks, w.week, w.box.bi);
      if (gr && !gruppenKaesten(w.data.weeks, gr).some((x) => x.week.blocks[Number(x.kasten.bi)].nachweis && x.week.blocks[Number(x.kasten.bi)].nachweis.vorbereitet)) {
        const ab = PF.planAbleiten(w.data, gr);
        expect(ab.ln, "planFolger : pas de LN préparé").toEqual([]);
        expect(ab.uebersprungen).toContain("ln_papier");
      }
    });
  }

  it("témoin AUS : le même dépôt reste « hochgeladen » (à prüfen), sans haken — le marquage vient de AN", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    setVerlaufAkteur({ name: "LN Test", drole: "lnb" });
    const w = welt();
    await hookFuer(w, []).lnSelbstHochladen(w.box, new File([PDF], "ln.pdf", { type: "application/pdf" }));
    const lnState = (await sGet("state:ln", {})) || {};
    expect(lnState[`${w.week.tag}|${w.box.bi}|${w.box.zaehlendTage[0]}`].st).toBe("hochgeladen");
    expect(w.box.zaehlendTage.some((d) => w.week.blocks[w.box.bi].days[d].ln === "X")).toBe(false);
  });

  for (const drole of PROFILE) {
    it(`B · Baustellen-Postfach (portes dans l'ordre du fichier) · ${drole} : lu « liegt vor » par l'écran 07 et « ohne LN/RE »`, async () => {
      LP.lnVorbereitetNurAufWunschSetzen(true);
      setVerlaufAkteur({ name: "LN Test", drole });
      const w = welt();
      const avant = lesen(w.week, {}, w.box);
      const tage = w.box.zaehlendTage;
      const von = isoDay(dayDate(w.week.monday, tage[0])), bis = isoDay(dayDate(w.week.monday, tage[tage.length - 1]));
      const z = { weekTag: w.week.tag, wi: w.wi, bi: w.box.bi, tage, title: w.box.title };
      const zKey = `${z.weekTag}|${z.bi}|${tage[0]}`;
      const lnR = await lnManagementRepository.lnHochladen({ key: zKey, fileId: "f-1", fname: "ln.pdf", akteur: "LN Test", baustelle: z.title, von, bis, tage });
      await lnManagementRepository.boxManuellZuordnen({ tag: z.weekTag, bi: z.bi, von, bis, vonD: tage[0], bisD: tage[tage.length - 1], tage, baustelle: z.title, akteur: "LN Test" });
      const marke = lnPlanMarkeSetzen((i, mut) => mut(w.week), z);
      expect(LP.lnPapierErhaltenDarf()).toBe(true);
      await lnManagementRepository.alsErhalten({ key: zKey, rec: lnR.rec, akteur: "LN Test", baustelle: z.title, wer: "LN Test" });
      const lnState = (await sGet("state:ln", {})) || {};
      expect(lnState[zKey].st).toBe("whatsapp");
      // lnb n'écrit pas le plan : pas de haken, mais la Zuordnung confirmée porte la box
      expect(marke, "haken posé ssi la porte du plan l'accepte").toBe(drole !== "lnb");
      const nach = lesen(w.week, lnState, w.box);
      for (const e of nach.liste) expect(e.lnStatus, `écran 07, jour ${e.d}`).toBe("akzeptiert");
      expect(nach.boxNeu.lnStatus).toBe("akzeptiert");
      expect(nach.boxNeu.needsLn).toBe(false);
      expect(nach.ohneLn).toBe(avant.ohneLn - 1);
    });
  }

  it("B · le Postfach garde l'ordre des portes joué ci-dessus, « erhalten » sous lnPapierErhaltenDarf", () => {
    const src = readFileSync(fileURLToPath(new URL("../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url)), "utf8");
    const i = (s) => src.indexOf(s);
    const a = i("lnManagementRepository.lnHochladen({"), b = i("lnManagementRepository.boxManuellZuordnen({"),
      c = i("lnPlanMarkeSetzen(updateWeek, z); if (lnPapierErhaltenDarf() && lnR && lnR.rec) await lnManagementRepository.alsErhalten(");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
  });
});

describe("HOTFIX LN-PAPIER · (2) AN : un chantier sans jour au plan dans la période", () => {
  it("aucune cible : « Keine Baustelle im Zeitraum » (ni storniert, ni Zeitraum manquant) — c'est ce que dit la fiche", () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const { data, week, box } = welt();
    const name = box.title;
    // témoin : avec ses jours, le chantier est une cible
    const tage = box.zaehlendTage;
    const mit = ablageZiele(data.weeks, { name, vonISO: isoDay(dayDate(week.monday, tage[0])), bisISO: isoDay(dayDate(week.monday, tage[tage.length - 1])) });
    expect(mit.ziele.length).toBeGreaterThan(0);
    // la même Baustelle, une période sans aucun jour au plan
    const ohne = ablageZiele(data.weeks, { name, vonISO: "2031-01-06", bisISO: "2031-01-10" });
    expect(ohne.ziele).toEqual([]);
    expect(ohne.ohneZeitraum).toBeFalsy();
    expect(ohne.storniert).toEqual([]);
  });

  // PHASE 2 (12.11.2026) — RÉÉCRITURE DÉCLARÉE de ces deux tests (avant : la
  // ligne de refus seule, et la fiche « pas encore couvert »). Le refus reste,
  // et reste AVANT toute écriture ; sous AN, pour lnb/master/chefin, il devient
  // un Papier-LN (banc hotfix-ln-papier-2-1112). Aucune assertion retirée sur
  // le fond : « rien n'est écrit avant la décision » est toujours vérifié.
  it("le Postfach décide AVANT d'écrire : le refus (ou le Papier-LN de la phase 2) tombe avant saveFile et avant lnHochladen", () => {
    const src = readFileSync(fileURLToPath(new URL("../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url)), "utf8");
    const refus = src.indexOf('if (!ziele.length) return file && !vorhanden && lnPapierOhnePlantagGilt(');
    expect(refus).toBeGreaterThan(0);
    const zeile = src.slice(refus, src.indexOf("\n", refus));
    expect(zeile).toContain(': toast && toast(keinZielWort(), "warn");');
    expect(src.indexOf("await saveFile(fileId, pf);")).toBeGreaterThan(refus);
    expect(src.indexOf("lnManagementRepository.lnHochladen({")).toBeGreaterThan(refus);
    expect(src).toContain('tt("Keine Baustelle im Zeitraum")');
  });

  it("la fiche le dit (phase 2 : Papier-LN sous AN, le refus d'aujourd'hui sinon)", () => {
    const fiche = readFileSync(fileURLToPath(new URL("../../../docs/schalter/ln-vorbereitet-nur-auf-wunsch.md", import.meta.url)), "utf8");
    expect(fiche).toContain("Un chantier SANS aucun jour au plan dans la période : sous AN, pour lnb, master et chefin, le Baustellen-Postfach range un Papier-LN");
    expect(fiche).toContain("Sous AUS, ou pour les autres profils : « Keine Baustelle im Zeitraum », rien n'est écrit.");
  });
});
