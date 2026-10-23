// ============================================================
//  23.10.2026 · SIM5 · T6-P — LE RETOUR DU PAPIERKORB DIT CE QUE LA POSE DIT.
//
//  LE RESTE OUVERT DU TRAIN 5 (#8, T5b). La porte du retour
//  (`schulungWiederherstellen`) re-pose la période de la Schulung, et depuis
//  T5 #8 elle CALCULE ses conflits avec les Schichten déjà planifiées
//  (`konflikte`, repository.js:1969). L'écran les JETAIT : le `onGrund` du
//  Papierkorb (VerwaltungBereich.jsx:1721) ne lisait que l'avis. Ramener une
//  formation sur un lundi où l'homme est déjà posé sur un chantier se
//  faisait donc sans un mot — exactement le trou que T5 #8 a fermé à la pose.
//
//  CE QUE CE BANC EXIGE :
//   ① l'acquis — la porte du retour rend les conflits (vert avant, vert après) ;
//   ② le retour les DIT, dans la MÊME phrase que la pose (jour, horaire,
//      fonction, chantier, à qui), en `warn` et non en `err` : la Schulung EST
//      revenue, la Schicht reste posée, la personne tranche — rien n'est
//      bloqué, rien n'est perdu ;
//   ③ un plan ILLISIBLE (`konflikte: null`) n'est pas « aucun conflit » : il se
//      dit (doctrine « un refus exige son motif » — un contrôle qui n'a pas pu
//      avoir lieu le dit, il ne se tait pas) ; `[]` et l'absence de retour ne
//      disent rien ;
//   ④ la phrase neuve est 5/5 dans i18n.auto.js ;
//   ⑤ le câblage : le `onGrund` du Papierkorb capture le retour de la porte et
//      le passe au mot du conflit ; l'avis reste lu ;
//   ⑥ le 1:1 : VerwaltungBereich.jsx garde ses 3113 lignes, RueckwegKnopf.jsx
//      n'est pas touché.
//
//  LE BANC APPELLE LA FONCTION QUE L'ÉCRAN APPELLE, avec le retour RÉEL de la
//  porte : il ne lit pas une intention dans la source (sauf ⑤, qui prouve le
//  câblage et le dit — VerwaltungBereich.jsx n'est monté dans aucun DOM de la
//  suite, il n'y a pas de clic possible).
//
//  DONNÉES INVENTÉES : « ma-t6p-1 Ana Muster », chantier « B-Muster-Nord »,
//  semaine du 02.11.2026.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { packWeek } from "../../../lib/woche.js";
import { verwaltungRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";

const MA = "ma-t6p-1";
const WOCHE = "02.11-08.11.26";
const BAUSTELLE = "B-Muster-Nord";

const lies = (p) => { try { return readFileSync(new URL(p, import.meta.url), "utf8"); } catch { return ""; } };
const pose = async () => { try { return await import("../schulungPose.js"); } catch { return {}; } };

const leereZelle = () => ({ gemeldet: "", abgerechnet: "", maId: "", abMaId: "", funktion: "" });
/** Ana posée lundi 02.11 et mercredi 04.11 sur B-Muster-Nord, 07:00–16:00. */
function woche() {
  const days = Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[0] = { uhrzeit: "07:00-16:00", kunde: "K", anr: "", status: "" };
  days[2] = { uhrzeit: "07:00-16:00", kunde: "K", anr: "", status: "" };
  const perDay = Array(7).fill(null).map(() => leereZelle());
  for (const d of [0, 2]) perDay[d] = { ...leereZelle(), gemeldet: "Ana Muster", maId: MA, funktion: "100 SI" };
  return { tag: WOCHE, monday: new Date(2026, 10, 2),
    blocks: [{ addr: "", rechnr: "", titles: [BAUSTELLE, "", BAUSTELLE, "", "", "", ""], days,
      pers: [{ perDay }], mat: [] }] };
}
const planSaeen = () => { MEM["plan:index"] = [WOCHE]; MEM["plan:week:" + WOCHE] = packWeek(woche()); };

/** Pose, retire, puis ramène — le chemin réel du Papierkorb, porte par porte. */
async function zurueckGeholt({ von = "2026-11-02", bis = "2026-11-04" } = {}) {
  const s = await verwaltungRepository.schulungSpeichern({
    mitarbeiterId: MA, thema: "Muster-Unterweisung", von, bis, kosten: 0 });
  await verwaltungRepository.schulungLoeschen(s.id, { grund: "Raum weg", akteur: "Julia" });
  return verwaltungRepository.schulungWiederherstellen({ id: s.id, grund: "Raum da", akteur: "Julia", drole: "verwaltung" });
}

const SATZ = "Am Schulungstag schon eingeplant: Ana Muster · 02.11.2026 · 07:00–16:00 · 100 SI · B-Muster-Nord; "
  + "Ana Muster · 04.11.2026 · 07:00–16:00 · 100 SI · B-Muster-Nord — Schicht umplanen oder Schulung verschieben";
const UNBEKANNT = "Plan nicht lesbar — ob am Schulungstag schon Schichten stehen, ist nicht geprüft";

/** Le toast de l'écran, enregistré. */
const spion = () => { const l = []; const f = (msg, typ) => { l.push([msg, typ]); }; f.l = l; return f; };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ id: MA, name: "Ana Muster", sprache: "de" }] };
});

describe("T6-P ① · l'acquis : la porte du retour CALCULE les conflits", () => {
  it("① le retour rend les deux Schichten du 02.11 et du 04.11 — et la Schulung est revenue", async () => {
    planSaeen();
    const r = await zurueckGeholt();
    expect(r.konflikte).toEqual([
      { datum: "2026-11-02", name: "Ana Muster", baustelle: BAUSTELLE, von: "07:00", bis: "16:00", funktion: "100 SI" },
      { datum: "2026-11-04", name: "Ana Muster", baustelle: BAUSTELLE, von: "07:00", bis: "16:00", funktion: "100 SI" },
    ]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.schulungen.map((x) => x.id), "revenue, pas bloquée").toContain(r.id);
  });
});

describe("T6-P ② · le retour DIT les conflits, avec les mots de la pose", () => {
  it("② la fonction que l'écran appelle toaste la phrase de la pose, en `warn`", async () => {
    planSaeen();
    const r = await zurueckGeholt();
    const { schulungKonfliktMelden, schulungKonfliktSatz } = await pose();
    expect(typeof schulungKonfliktMelden, "le mot du conflit au retour existe").toBe("function");
    const toast = spion();
    schulungKonfliktMelden(r, toast);
    expect(toast.l).toEqual([["⚠ " + SATZ, "warn"]]);
    expect(toast.l[0][0], "MÊME phrase qu'à la pose — pas une seconde langue").toBe("⚠ " + schulungKonfliktSatz(r.konflikte));
    expect(toast.l[0][1], "`err` mentirait : la Schulung EST revenue").not.toBe("err");
  });

  it("②bis rien à dire, rien dit : aucun conflit, ou un retour absent", async () => {
    const { schulungKonfliktMelden } = await pose();
    expect(typeof schulungKonfliktMelden).toBe("function");
    const r = await zurueckGeholt({ von: "2026-11-06", bis: "2026-11-06" });
    expect(r.konflikte, "lu, et rien ne se chevauche").toEqual([]);
    const toast = spion();
    schulungKonfliktMelden(r, toast);
    schulungKonfliktMelden(undefined, toast);
    schulungKonfliktMelden({ id: "x" }, toast);
    expect(toast.l).toEqual([]);
    expect(() => schulungKonfliktMelden(r, null), "sans toast, pas de chute").not.toThrow();
  });
});

describe("T6-P ③ · un plan illisible n'est pas « aucun conflit »", () => {
  it("③ `konflikte: null` se DIT — le contrôle n'a pas eu lieu, et l'écran le nomme", async () => {
    const { schulungKonfliktMelden, schulungKonfliktHinweis } = await pose();
    expect(typeof schulungKonfliktHinweis).toBe("function");
    expect(schulungKonfliktHinweis({ konflikte: null })).toBe(UNBEKANNT);
    expect(schulungKonfliktHinweis({ konflikte: [] })).toBe("");
    expect(schulungKonfliktHinweis(null)).toBe("");
    const toast = spion();
    schulungKonfliktMelden({ konflikte: null }, toast);
    expect(toast.l).toEqual([["⚠ " + UNBEKANNT, "warn"]]);
  });

  it("③bis la porte rend bien `null` quand le plan ne répond pas — et le retour le dit (la phrase n'est pas morte)", async () => {
    const sonde = vi.spyOn(planungRepository, "listWeeks").mockRejectedValue(new Error("Plan offline"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const r = await zurueckGeholt();
      expect(r.konflikte, "inconnu, pas « aucun »").toBeNull();
      const { schulungKonfliktMelden } = await pose();
      const toast = spion();
      schulungKonfliktMelden(r, toast);
      expect(toast.l).toEqual([["⚠ " + UNBEKANNT, "warn"]]);
    } finally { sonde.mockRestore(); warn.mockRestore(); }
  });
});

describe("T6-P ④ · la phrase neuve parle les cinq langues", () => {
  it("④ « Plan nicht lesbar … » est 5/5 dans i18n.auto.js", () => {
    const auto = lies("../../../i18n.auto.js");
    expect(auto.split(`"${UNBEKANNT}":`).length - 1, UNBEKANNT).toBe(5);
  });
});

describe("T6-P ⑤⑥ · le câblage, et le 1:1", () => {
  it("⑤ le `onGrund` du Papierkorb capture le retour et le passe au mot du conflit ; l'avis reste lu", () => {
    const vue = lies("../components/VerwaltungBereich.jsx");
    const zeile = vue.split("\n").find((l) => l.includes("vw.schulungWiederherstellen(")) || "";
    expect(zeile, "la ligne du retour").toMatch(/onGrund=\{async \(g\) => \{ const (\w+) = await vw\.schulungWiederherstellen\(\{ id: s\.id, grund: g, akteur, drole: rolle \}\);/);
    const name = (/const (\w+) = await vw\.schulungWiederherstellen/.exec(zeile) || [])[1];
    expect(zeile, "l'avis tombé reste dit").toContain(`avisWeg(${name})`);
    expect(zeile, "le conflit est dit").toContain(`schulungKonfliktMelden(${name}, toast)`);
    expect(vue, "importé du fichier neuf").toMatch(/import \{[^}]*schulungKonfliktMelden[^}]*\} from "\.\.\/schulungPose\.js";/);
  });

  it("⑥ 1:1 — VerwaltungBereich.jsx 3113 lignes, RueckwegKnopf.jsx intact", () => {
    expect(lies("../components/VerwaltungBereich.jsx").split("\n").length).toBe(3114);
    expect(lies("../components/RueckwegKnopf.jsx").split("\n").length).toBe(77);
  });
});
