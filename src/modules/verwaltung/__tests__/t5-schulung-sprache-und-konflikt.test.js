// ============================================================
//  23.10.2026 · TRAIN 5 · #8 — SCHULUNG : L'AVIS DANS LA LANGUE DE L'HOMME,
//  ET LE CONFLIT NOMMÉ À CELUI QUI POSE.
//
//  Ce banc ne rejoue PAS ce que le lot A a livré et éprouvé (les avis aux
//  trois portes, le lieu, la date exigée : sim5-schulung-*.test.js). Il
//  vérifie d'abord que l'acquis tient (①–③, idempotence comprise), puis
//  mesure les deux trous :
//   · le TITRE de l'avis nominatif — celui que lit le push, qui ne connaît
//     pas `textTeile` — partait en allemand pour un homme `sprache: "ro"` ;
//   · poser une Schulung sur un jour où l'homme est DÉJÀ planifié ne disait
//     rien à celui qui pose.
//  La serrure du plan (`darfEingeplantWerden` + `schulungAm`) n'est pas
//  touchée — cas ⑫ le vérifie au texte.
//
//  DONNÉES INVENTÉES : « ma-t5-1 Ana Muster », « ma-t5-2 Bert Muster »,
//  chantier « B-Muster-Nord », semaine du 02.11.2026.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { packWeek } from "../../../lib/woche.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const RO = "ma-t5-1";
const DE = "ma-t5-2";
const WOCHE = "02.11-08.11.26";
const BAUSTELLE = "B-Muster-Nord";

const lies = (p) => { try { return readFileSync(new URL(p, import.meta.url), "utf8"); } catch { return ""; } };
const pose = async () => { try { return await import("../schulungPose.js"); } catch { return {}; } };
const avis = async (ma, typ) => (await notificationsRepository.list({ art: "ma", id: ma }))
  .filter((n) => n && n.typ === typ);

const leereZelle = () => ({ gemeldet: "", abgerechnet: "", maId: "", abMaId: "", funktion: "" });
/** Une semaine : Ana posée lundi 02.11 et mercredi 04.11 sur B-Muster-Nord,
 *  07:00–16:00 ; le mardi 03.11 est STORNIERT. */
function woche({ mitId = true } = {}) {
  const days = Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[0] = { uhrzeit: "07:00-16:00", kunde: "K", anr: "", status: "" };
  days[1] = { uhrzeit: "07:00-16:00", kunde: "K", anr: "", status: "Storniert" };
  days[2] = { uhrzeit: "07:00-16:00", kunde: "K", anr: "", status: "" };
  const perDay = Array(7).fill(null).map(() => leereZelle());
  for (const d of [0, 1, 2]) perDay[d] = { ...leereZelle(), gemeldet: "Ana Muster", maId: mitId ? RO : "", funktion: "100 SI" };
  return { tag: WOCHE, monday: new Date(2026, 10, 2), // le lundi est une DATE, comme le plan le pose (packWeek le relit par `revDate`)
    blocks: [{ addr: "", rechnr: "", titles: [BAUSTELLE, BAUSTELLE, BAUSTELLE, "", "", "", ""], days,
      pers: [{ perDay }], mat: [] }] };
}
const planSaeen = (w = woche()) => { MEM["plan:index"] = [WOCHE]; MEM["plan:week:" + WOCHE] = packWeek(w); };

const schulung = (over = {}) => verwaltungRepository.schulungSpeichern({
  mitarbeiterId: RO, thema: "Muster-Unterweisung", von: "2026-11-02", bis: "2026-11-02", kosten: 0, ...over,
});

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [
    { id: RO, name: "Ana Muster", sprache: "ro" },
    { id: DE, name: "Bert Muster", sprache: "de" },
  ] };
});

describe("T5 #8 (a) · l'acquis tient : un avis aux trois portes, une seule fois", () => {
  it("① création, annulation, retour : chacun prévient l'homme", async () => {
    const s = await schulung();
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Raum weg", akteur: "Julia" });
    await verwaltungRepository.schulungWiederherstellen({ id: s.id, grund: "Raum da", akteur: "Julia", drole: "verwaltung" });
    expect((await avis(RO, "schulung_angekuendigt")).length).toBe(1);
    expect((await avis(RO, "schulung_abgesagt")).length).toBe(1);
    expect((await avis(RO, "schulung_wieder_angesetzt")).length).toBe(1);
  });

  it("② IDEMPOTENCE : le même avis réémis (passage à « bezahlt ») ne s'écrit qu'une fois", async () => {
    const s = await schulung();
    await verwaltungRepository.schulungSpeichern({ ...s, bezahlt: "bezahlt" });
    await verwaltungRepository.schulungSpeichern({ ...s, bezahlt: "bezahlt" });
    expect((await avis(RO, "schulung_angekuendigt")).length).toBe(1);
  });

  it("③ une MODIFICATION de période prévient à nouveau — même avis, changé, toujours un seul", async () => {
    const s = await schulung();
    await verwaltungRepository.schulungSpeichern({ ...s, von: "2026-11-05", bis: "2026-11-05" });
    const l = await avis(RO, "schulung_angekuendigt");
    expect(l.length).toBe(1);
    expect(l[0].text).toContain("05.11.2026");
  });
});

describe("T5 #8 (a) · le titre — celui que lit le push — dans la langue de SA fiche", () => {
  it("④ création : l'homme `sprache: ro` reçoit « Instruire creată »", async () => {
    await schulung();
    const [a] = await avis(RO, "schulung_angekuendigt");
    expect(a.titel).toBe("Instruire creată");
  });

  it("⑤ annulation et retour, dans sa langue aussi", async () => {
    const s = await schulung();
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Raum weg", akteur: "Julia" });
    expect((await avis(RO, "schulung_abgesagt"))[0].titel).toBe("Instruire anulată");
    await verwaltungRepository.schulungWiederherstellen({ id: s.id, grund: "Raum da", akteur: "Julia", drole: "verwaltung" });
    expect((await avis(RO, "schulung_wieder_angesetzt"))[0].titel).toBe("Instruire reprogramată");
  });

  it("⑥ l'homme `sprache: de` et la Gruppenschulung gardent la clé allemande (la cloche traduit chez chacun)", async () => {
    await schulung({ mitarbeiterId: DE });
    expect((await avis(DE, "schulung_angekuendigt"))[0].titel).toBe("Schulung angelegt");
    const { avisInSeinerSprache } = await pose();
    const gruppe = { an: "ma:*", titel: "Schulung angelegt", id: "x" };
    expect(await avisInSeinerSprache(gruppe, MEM[STAMMDATEN_KEY])).toBe(gruppe);
  });

  it("⑦ l'identifiant ne bouge pas : la langue ne casse pas l'idempotence", async () => {
    const s = await schulung();
    const [a] = await avis(RO, "schulung_angekuendigt");
    expect(a.id).toBe("schulung-angekuendigt:" + s.id);
  });
});

describe("T5 #8 (b) · le conflit avec une Schicht DÉJÀ planifiée est NOMMÉ à celui qui pose", () => {
  it("⑧ jour, Schicht, chantier — et la Schulung est ÉCRITE quand même (pas de blocage)", async () => {
    planSaeen();
    const r = await schulung({ von: "2026-11-02", bis: "2026-11-04" });
    expect(r.konflikte).toEqual([
      { datum: "2026-11-02", name: "Ana Muster", baustelle: BAUSTELLE, von: "07:00", bis: "16:00", funktion: "100 SI" },
      { datum: "2026-11-04", name: "Ana Muster", baustelle: BAUSTELLE, von: "07:00", bis: "16:00", funktion: "100 SI" },
    ]);
    expect(MEM[VERWALTUNG_KEY].schulungen.length, "écrite").toBe(1);
  });

  it("⑨ le Storniert du 03.11 n'est pas un conflit ; un autre homme, un autre jour non plus", async () => {
    planSaeen();
    expect((await schulung({ von: "2026-11-03", bis: "2026-11-03" })).konflikte).toEqual([]);
    expect((await schulung({ mitarbeiterId: DE, von: "2026-11-02", bis: "2026-11-02" })).konflikte).toEqual([]);
    expect((await schulung({ von: "2026-11-06", bis: "2026-11-06" })).konflikte).toEqual([]);
  });

  it("⑩ une cellule ancienne SANS identifiant retombe sur le nom ; la Gruppenschulung voit tout le monde", async () => {
    planSaeen(woche({ mitId: false }));
    expect((await schulung({ von: "2026-11-02", bis: "2026-11-02" })).konflikte.length).toBe(1);
    expect((await schulung({ mitarbeiterId: "", von: "2026-11-04", bis: "2026-11-04" })).konflikte.length).toBe(1);
  });

  it("⑪ la phrase nomme le jour, l'horaire, le chantier et dit quoi faire ; ses clés sont 5/5", async () => {
    const { schulungKonfliktSatz } = await pose();
    const satz = schulungKonfliktSatz([{ datum: "2026-11-02", name: "Ana Muster", baustelle: BAUSTELLE, von: "07:00", bis: "16:00", funktion: "100 SI" }]);
    expect(satz).toBe("Am Schulungstag schon eingeplant: Ana Muster · 02.11.2026 · 07:00–16:00 · 100 SI · B-Muster-Nord — Schicht umplanen oder Schulung verschieben");
    expect(schulungKonfliktSatz([]), "rien à dire, rien dit").toBe("");
    const auto = lies("../../../i18n.auto.js");
    for (const k of ["Am Schulungstag schon eingeplant", "Schicht umplanen oder Schulung verschieben"])
      expect(auto.split(`"${k}":`).length - 1, k).toBe(5);
  });
});

describe("T5 #8 · le câblage, et le 1:1", () => {
  it("⑫ l'écran dit le conflit après l'enregistrement ; la serrure du plan n'est pas touchée", () => {
    const vue = lies("../components/VerwaltungBereich.jsx");
    expect(vue).toMatch(/schulungKonfliktSatz\(gespeichert && gespeichert\.konflikte\)/);
    const plan = lies("../../einsatzsteuerung/logic.js");
    expect(plan).toContain("export function schulungAm(quelle, ma, iso) {");
    expect(plan).toContain("export function darfEingeplantWerden(ma, schicht, kontext) {");
  });

  it("⑬ 1:1 — repository.js et VerwaltungBereich.jsx gardent leur nombre de lignes", () => {
    // T11 (24.10.2026) : +26 lignes, toutes au meme endroit — la neuvieme
    // branche de l'Austritt (les cloches du partant) et son pourquoi. — GS-0 · D3 (25.10.2026, ef7948fa1, posé au train 19) : +19 lignes, toutes au même endroit (l.2076, `zielErreicht` de urlaubSpeichern) — la garde du double clic qui ne fermait jamais, et son pourquoi.
    expect(lies("../repository.js").split("\n").length).toBe(3947);
    expect(lies("../components/VerwaltungBereich.jsx").split("\n").length).toBe(3114);
  });
});
