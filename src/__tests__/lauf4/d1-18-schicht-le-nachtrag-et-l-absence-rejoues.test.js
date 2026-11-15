// ============================================================
//  LAUF 4 · D1 · DOMAINE SCHICHT — LES DEUX PORTES QUI REJOUENT VRAIMENT.
//
//  SUR LES 37 CELLULES DU BLOC, CE SONT LES SEULES DEUX dont la `mesure` du
//  contrôle montre une DÉVIATION RÉELLE du magasin (les six autres cellules
//  DOUBLE CLICK / IDEMPOTENCE du bloc portent `abweichung: []` — rien n'a
//  dévié : la huitième espèce, où la cellule se contredit elle-même) :
//    · zeitbefundRepository.abrechnungNachtragen
//        abweichung: ["<meldungen>", "state:zeitbefunde"] — DEUX magasins,
//        et le grund compte « 838 → 841 avis » : TROIS cloches de plus.
//    · zeitbefundRepository.abwesenheitEintragen
//        abweichung: ["state:antraege"] — la liste que la Verwaltung ET la
//        Lohnbuchhaltung lisent.
//
//  LA CAUSE EST LA MÊME, ET JE L'AI DÉJÀ FERMÉE DEUX FOIS CETTE NUIT :
//  **l'identité de la pièce est fabriquée par la porte** — `rid()`, un
//  identifiant neuf à chaque appel — et pour le Nachtrag la `version` se
//  dérive du COMPTE des entrées existantes. C'est exactement le défaut du
//  paquet 1 (`-E01` → `-E02`, l'identité dérivée du COMPTE) et celui de la
//  cloche du backup (dérivée de L'HORLOGE). Une porte qui fabrique l'identité
//  de son ouvrage ne peut jamais reconnaître son ouvrage.
//
//  ET CE QUE JE NE TOUCHE PAS : la maison a écrit que le CHEMIN DE RETOUR du
//  Nachtrag est un SECOND Nachtrag — « le dernier décompte en vigueur commande
//  (append-only, garde n°158), et le premier reste lu ». Un second Nachtrag
//  DÉLIBÉRÉ, avec un autre décompte ou un autre motif, doit donc continuer de
//  s'ajouter. La garde ne reconnaît que le REJEU À L'IDENTIQUE — et le banc
//  l'épingle dans les deux sens, parce qu'une garde qui ferme les deux est un
//  bâillon.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// T41 · P1 P19 : les deux corrections D1 sont sous read_from["zeit:schicht_fahrt_nachtrag"] (AUS par défaut).
// Ce banc les joue AN ; le dernier bloc rejoue AUS (le comportement d'aujourd'hui, inchangé).
const SCH = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (orig) => { const o = await orig();
  return { ...o, schalterAn: (d) => (d === "zeit:schicht_fahrt_nachtrag" ? SCH.an : o.schalterAn(d)) }; }); import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; schalterLeserSetzen(() => ({ "zeit:schicht_fahrt_nachtrag": SCH.an ? "an" : "aus" })); /* 15.11.2026 · VERLAUF n°4 : le module lit désormais le drapeau par le LECTEUR PUR de lib/schalterKarte.js (t40-regel-graph-rein). Dans l app, backendFlag.js pose ce lecteur ; ici, c est ce banc qui le pose, sur SA source, inchangée. La doublure de backendFlag reste pour les autres modules de ce banc. */
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { _resetDemo as meldungenZuruecksetzen, notificationsRepository }
  from "../../modules/notifications/repository.js";
import { emptyBlock } from "../../lib/woche.js";
import { zeitbefundId } from "../../modules/zeitbefund/logic.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const MA = { id: "m-d1-18", name: "Jonas Weber" };
const TAG = "07.09-13.09.26";
const MONTAG_D = new Date(2026, 8, 7).toISOString();
const MONTAG = "2026-09-07";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const GF = { name: "GF Muster", drole: "chefin" };
const ZEITBEFUND_KEY = "state:zeitbefunde";

function woche() {
  const b = emptyBlock();
  b.titles[0] = "DL-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde Musterstadt", anr: "A-DL-0001" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d === 0 ? "100 SI" : "", gemeldet: d === 0 ? MA.name : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG_D, blocks: [b] };
}
const SID = woche().blocks[0].days[0].sid;
const ID = zeitbefundId({ sid: SID, tag: MONTAG, person: { name: MA.name } });

const schliessen = () => sSet("state:monatsabschluss", {
  "2026-09": { status: "geschlossen", ts: "2026-10-01T08:00:00.000Z", akteur: "Lohn Beispiel" } });

const nachtragen = (z = {}) => zeitbefundRepository.abrechnungNachtragen({
  sid: SID, tag: MONTAG, person: { name: MA.name, maId: MA.id }, ort: ORT,
  minuten: 540, kategorie: "einsatz_nicht_erfasst",
  text: "Stundenzettel kam erst am 3. Oktober",
  grund: "Der Fehler wurde nach dem Abschluss gefunden", vorschlagMinuten: 480,
  satzCentProStunde: 1500, akteur: "GF Muster", rolle: "chefin", ...z });

/** Les décomptes posés sur ce Zeitbefund — relus par la clé réelle. */
const nachtraege = async () => {
  const S = await sGet(ZEITBEFUND_KEY, {});
  const k = (S && S[ID] && S[ID].korrekturen) || [];
  return k.filter((x) => x && x.feld === "abrechnung");
};
/** La boîte d'avis se compte par DELTA : elle porte la graine de démo.
 *  (C'est le piège qui m'a pris deux fois, et que l'instrument a pris aussi —
 *  « 838 → 841 avis » est un compte ABSOLU sur une boîte semée.) */
const avisZahl = async () => {
  let n = 0;
  for (const drole of ["chefin", "lohn", "master"])
    n += (await notificationsRepository.list({ art: "dispo", drole })).length;
  return n;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  meldungenZuruecksetzen();
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("① `abrechnungNachtragen` — le rejeu à l'identique ne pose rien", () => {
  it("TÉMOIN : le PREMIER Nachtrag écrit, trace et sonne", async () => {
    await schliessen();
    setVerlaufAkteur(GF);
    const avisVorher = await avisZahl();
    const r = await nachtragen();
    expect(r).toBeTruthy();
    expect(await nachtraege()).toHaveLength(1);
    expect((await avisZahl()) - avisVorher).toBeGreaterThan(0);
  });

  it("le SECOND appel IDENTIQUE n'ajoute ni décompte ni cloche", async () => {
    await schliessen();
    setVerlaufAkteur(GF);
    const premier = await nachtragen();
    const avisVorher = await avisZahl();
    const magasin = JSON.stringify(await sGet(ZEITBEFUND_KEY, {}));

    const second = await nachtragen();

    expect(await nachtraege()).toHaveLength(1);
    expect(second.id).toBe(premier.id);           // la pièce d'origine
    expect(second.ts).toBe(premier.ts);           // avec sa date de naissance
    expect(second.unveraendert).toBe(true);
    expect((await avisZahl()) - avisVorher).toBe(0);
    expect(JSON.stringify(await sGet(ZEITBEFUND_KEY, {}))).toBe(magasin);
  });

  it("TÉMOIN : un second Nachtrag DÉLIBÉRÉ s'ajoute — append-only, garde n°158", async () => {
    await schliessen();
    setVerlaufAkteur(GF);
    await nachtragen();
    const avisVorher = await avisZahl();

    const second = await nachtragen({ minuten: 600,
      grund: "Zweiter Nachtrag: der Stundenzettel war selbst falsch" });

    expect(second.unveraendert).toBeFalsy();
    const liste = await nachtraege();
    expect(liste).toHaveLength(2);
    // Le dernier décompte en vigueur commande, et le premier reste lu.
    expect(liste.map((x) => x.minuten)).toEqual([540, 600]);
    expect(liste.map((x) => x.version)).toEqual([1, 2]);
    expect((await avisZahl()) - avisVorher).toBeGreaterThan(0);
  });

  it("et un décompte REPRIS peut être reposé : c'est un acte neuf", async () => {
    await schliessen();
    setVerlaufAkteur(GF);
    const premier = await nachtragen();
    // La reprise se marque sur la pièce (`zurueckgenommen`), comme la maison
    // le fait ailleurs : une pièce retirée ne compte plus.
    const S = await sGet(ZEITBEFUND_KEY, {});
    S[ID].korrekturen = S[ID].korrekturen.map((x) =>
      x.id === premier.id ? { ...x, zurueckgenommen: "2026-10-02T09:00:00.000Z" } : x);
    await sSet(ZEITBEFUND_KEY, S);

    const second = await nachtragen();
    expect(second.unveraendert).toBeFalsy();
    expect(await nachtraege()).toHaveLength(2);
  });
});

// Train 41 · P1 P19 (LZ) : la section ② (abwesenheitEintragen) de l4c-d1 n'est pas reprise. Le candidat 39 ferme déjà
// le double clic de ce chemin par sa propre règle (clientRequestId + abwesenheitUeberschneidung, S36 du 27.10) :
// le second appel identique est REFUSÉ comme recouvrement, rien n'est écrit deux fois. P19 ne garde que ①.

describe("AUS · zeit:schicht_fahrt_nachtrag fermé : le rejeu se comporte comme aujourd'hui", () => {
  afterEach(() => { SCH.an = true; });
  it("le second appel identique pose un second décompte (le défaut d'aujourd'hui, que l'interrupteur ferme)", async () => {
    SCH.an = false;
    await schliessen();
    setVerlaufAkteur(GF);
    await nachtragen();
    const second = await nachtragen();
    expect(second.unveraendert).toBeUndefined();
    expect(await nachtraege()).toHaveLength(2);
  });
});
