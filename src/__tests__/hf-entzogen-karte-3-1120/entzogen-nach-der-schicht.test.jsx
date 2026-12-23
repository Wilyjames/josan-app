// ============================================================
//  HF 20.11 (3e passe) · planung:bestaetigte_schicht_schutz_1119 — LA LIGNE « verlassen »,
//  « Nach der Schicht » et la ligne LN de la carte. Décision M3 (paie) :
//    1. retrait APRÈS le début de la Schicht → la section reste ;
//    2. retrait AVANT le début → la section est masquée ;
//    3. heure du retrait inconnue de façon sûre → la section est masquée.
//  Masquée, elle laisse à sa place une ligne : « Diese Schicht ist nicht mehr eingeplant.
//  Wenn du trotzdem gearbeitet hast, melde deine Zeiten bitte der Disposition. »
//  La carte : la ligne LN (« hochladen », « digital ✓ ») suit la même règle.
//  L'HEURE DU RETRAIT : le client ne la connaît pas. Il n'a que l'heure de l'envoi
//  (`am` de la copie, posée par l'horloge du poste qui envoie) — une borne basse, pas
//  l'heure du retrait — et `stand` du jour (n'importe quelle ligne du Kasten). Donc :
//  règle 3, toujours masquée, même quand l'envoi est postérieur au début.
//  AUS : comme aujourd'hui. Une Schicht confirmée NON retirée : section et LN, comme avant.
//  Affichage seul : aucune fonction qui écrit n'est appelée ni changée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { weekEinsaetze, schnappschuss } from "../../lib/woche.js";
import { gleicherName } from "../../lib/format.js";
import { wKey, sKey, wochenStatus, neueSeitBestaetigung } from "../../modules/bestaetigung/logic.js";
import { wochenplanListe } from "../../modules/bestaetigung/wochenplanBestaetigen.js";
import { schichtSchutzSetzen } from "../../lib/planung/bestaetigteSchichtSchutz.js";
import { lnDigitalAnSetzen } from "../../modules/maDesign2/plan/lnDigitalAn.js";

const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });
afterEach(() => { schichtSchutzSetzen(null); lnDigitalAnSetzen(null); vi.useRealTimers(); });

const SATZ = "Diese Schicht ist nicht mehr eingeplant. Wenn du trotzdem gearbeitet hast, melde deine Zeiten bitte der Disposition.";
const ICH = "Testa Eins", ANDERER = "Testo Zwei";
const TAG = "23.11-29.11.26";
const MONTAG = new Date(2026, 10, 23).toISOString();
/** Envoi le Fr 20.11 (avant le début), ou le Mo 23.11 à 09:00 (après le début, 08:00). */
const AM_VOR = "2026-11-20T08:00:00.000Z";
const AM_NACH = new Date(2026, 10, 23, 9, 0).toISOString();
const zelle = (n) => ({ gemeldet: n, abgerechnet: "", funktion: "100 SI", auto: "" });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const reihe = (mo) => ({ perDay: [mo, leer(), leer(), leer(), leer(), leer(), leer()] });

/** Le plan ENVOYÉ à `am` : Mo 23.11, 08:00–12:00, un Kasten, p0 l'autre, p1 lui. */
function gesendet(am) {
  const week = { tag: TAG, monday: MONTAG, blocks: [{
    titles: ["BST-TEST-KONTINGENT", "", "", "", "", "", ""],
    days: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ sid: `sid-test-${d}`, uhrzeit: d === 0 ? "08:00-12:00" : "" })),
    pers: [reihe(zelle(ANDERER)), reihe(zelle(ICH))],
  }] };
  return kopieStempeln(week, [ICH, ANDERER], am);
}
/** Retiré de sa case SANS renvoi : la copie envoyée reste. */
function ohneIhn(w) {
  const b = w.blocks[0];
  return { ...w, blocks: [{ ...b, pers: b.pers.map((p, pi) => (pi === 1 ? reihe(leer()) : p)) }] };
}
const wa = (am) => ({ [wKey(TAG, ICH)]: am, [wKey(TAG, ANDERER)]: am });
function conf2Bestaetigt(am) {
  const e = weekEinsaetze(gesendet(am)).find((x) => gleicherName(x.name, ICH));
  return { [wKey(TAG, ICH)]: { ts: am, schichten: { [sKey(e)]: { st: "bestaetigt", ts: am, snap: schnappschuss(e, MONTAG) } } } };
}

function rendu(planWoche, am, heute, ist = {}) {
  const week = weltFuerMa({ weeks: [planWoche] }, ICH, wa(am), heute).weeks[0];
  const all = weekEinsaetze(week);
  const eins = all.filter((e) => gleicherName(e.name, ICH));
  const conf2 = conf2Bestaetigt(am);
  const map = wochenStatus(week, {}, conf2);
  const best = { conf2, statusVon: (e) => map.get(e.id) || { st: "offen" },
    neueSeit: () => neueSeitBestaetigung(week, ICH, conf2, map),
    faellige: wochenplanListe(week, ICH, map, { conf2 }).faellige };
  const e = eins[0];
  const k = { data: { weeks: [week], stammdaten: {} }, name: ICH, me: { id: "t-ma-1", name: ICH }, week, wi: 0, abs: new Map(), toast: () => {},
    nurLesen: false, wocheFreigegeben: true, eins, all, best, bstBusy: false, karten: eins, nurUnbest: false, setNurUnbest: () => {},
    antworte: () => {}, wocheOk: () => {}, total: 240, notif: "", askNotif: () => {}, zuWoche: () => {}, hinweise: {},
    schichtZiel: e ? { block: e.block, tag: e.tag, t: 1 } : null, ist, lnState: {}, setLnState: () => {}, setLnForm: () => {},
    anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
  return { html: renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k }))), eins, week };
}
/** Jour J, 13:00 : la Schicht (08:00–12:00) est finie — section et ligne LN sont offertes. */
const nachEnde = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(2026, 10, 23, 13, 0)); return "2026-11-23"; };

const sektion = (html) => html.includes('data-testid="mc-ln-ist"');
const karteLn = (html) => html.includes('class="mx-sc-a" data-testid="mc-ln-nachweis"');
const satz = (html) => html.split(SATZ).length - 1;

describe("le cas rejoué : la ligne reconstruite est là, au jour J après la fin", () => {
  it("weltFuerMa rend la Schicht perdue (ausKopie, lecture seule)", () => {
    for (const am of [AM_VOR, AM_NACH]) {
      const { week, eins } = (nachEnde(), rendu(ohneIhn(gesendet(am)), am, "2026-11-23"));
      expect(eins).toHaveLength(1);
      expect(sKey(eins[0])).toBe("b0:t0:p2");
      expect(week.blocks[0].pers[2].ausKopie).toBe(true);
      expect(week.nurLesenIds).toContain(eins[0].id);
    }
  });
});

describe("sous AN : retiré sans renvoi, heure du retrait inconnue → section et LN masquées, la phrase à la place", () => {
  for (const [nom, am] of [["envoi avant le début", AM_VOR], ["envoi après le début (borne basse seulement)", AM_NACH]]) {
    it(nom, () => {
      const heute = nachEnde(); schichtSchutzSetzen(true); lnDigitalAnSetzen(true);
      const { html } = rendu(ohneIhn(gesendet(am)), am, heute);
      expect(html).toContain('data-anker="ma-plan.entzogen-blatt"');   // le panneau est bien ouvert, sur la ligne retirée
      expect(sektion(html)).toBe(false);
      expect(html).not.toContain("Nach der Schicht");
      expect(html).not.toContain("Zeiten erfassen");
      expect(html).not.toContain("<small>Leistungsnachweis</small>");   // (le Blatt fermé « Leistungsnachweis hochladen » est toujours monté)
      expect(karteLn(html)).toBe(false);
      expect(html).not.toContain(">hochladen</button>");
      expect(html).not.toContain("digital ✓");
      expect(html).not.toContain("digital erfasst ✓");
      expect(satz(html)).toBe(1);
      expect(html).toContain('data-anker="ma-plan.entzogen-nach"');
    });
  }
});

describe("sous AN : une Schicht confirmée NON retirée → section et LN comme avant", () => {
  it("jour J après la fin : « Nach der Schicht », Zeiten erfassen, LN de la carte ; pas de phrase", () => {
    const heute = nachEnde(); schichtSchutzSetzen(true); lnDigitalAnSetzen(true);
    const { html } = rendu(gesendet(AM_VOR), AM_VOR, heute);
    expect(html).not.toContain("ma-plan.entzogen");
    expect(sektion(html)).toBe(true);
    expect(html).toContain("Zeiten erfassen");
    expect(karteLn(html)).toBe(true);
    expect(html).toContain(">hochladen</button>");
    expect(html).not.toContain("digital ✓");   // M3 08.12 : « digital ✓ » retiré (ordre de la propriétaire), même porte « oui »
    expect(satz(html)).toBe(0);
  });
});

describe("sous AUS : comme aujourd'hui", () => {
  it("retiré sans renvoi : section et LN restent ; pas de phrase", () => {
    const heute = nachEnde(); schichtSchutzSetzen(false); lnDigitalAnSetzen(true);
    const { html } = rendu(ohneIhn(gesendet(AM_VOR)), AM_VOR, heute);
    expect(html).not.toContain("ma-plan.entzogen");
    expect(sektion(html)).toBe(true);
    expect(html).toContain("Zeiten erfassen");
    expect(karteLn(html)).toBe(true);
    expect(html).toContain(">hochladen</button>");
    expect(satz(html)).toBe(0);
  });
});

//  M3 (rv3q) · la pastille Ist de la carte, Schicht finie. La ligne « verlassen » n'existe
//  que le jour même ou avant (weltFuerMa) ; elle survit au jour suivant quand l'app reste
//  ouverte après minuit (App.jsx : useMemo sans `heute`). Rejoué ici : le monde calculé le
//  23.11, l'horloge au Di 24.11 10:00 → `schichtVorbei` vrai. « Ist existe » = `k.ist[e.id]`
//  (state:ist, la lecture qui existe déjà).
const amFolgetag = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(2026, 10, 24, 10, 0)); return "2026-11-23"; };
const pastille = (html) => (/<span class="mx-pc [gro]">(Ist-Zeit fehlt|Einsatzleitung prüft deine Zeit(?: · seit [^<]+)?|✓ Ist bestätigt|Ist abgelehnt)<\/span>/.exec(html) || [])[1] || null;

describe("M3 (rv3q) · pastille Ist d'une ligne retirée, Schicht finie", () => {
  it("témoin AUS : la pastille « Ist-Zeit fehlt » est bien là (le cas est rejoué)", () => {
    const heute = amFolgetag(); schichtSchutzSetzen(false);
    const { html } = rendu(ohneIhn(gesendet(AM_VOR)), AM_VOR, heute);
    expect(pastille(html)).toBe("Ist-Zeit fehlt");
  });
  it("AN, retirée sans Ist → pas de pastille", () => {
    const heute = amFolgetag(); schichtSchutzSetzen(true);
    const { html } = rendu(ohneIhn(gesendet(AM_VOR)), AM_VOR, heute);
    expect(html).toContain('data-anker="ma-plan.entzogen-karte"');
    expect(html).not.toContain("Ist-Zeit fehlt");
    expect(pastille(html)).toBeNull();
  });
  it("AN, retirée avec Ist déjà saisi → pastille gardée telle quelle", () => {
    const heute = amFolgetag(); schichtSchutzSetzen(true);
    const id = rendu(ohneIhn(gesendet(AM_VOR)), AM_VOR, heute).eins[0].id;
    for (const [st, wort] of [["offen", "Einsatzleitung prüft deine Zeit"], ["ok", "✓ Ist bestätigt"], ["abgelehnt", "Ist abgelehnt"]]) {
      const { html } = rendu(ohneIhn(gesendet(AM_VOR)), AM_VOR, heute, { [id]: { von: "08:00", bis: "12:00", st } });
      expect(html).toContain('data-anker="ma-plan.entzogen-karte"');
      expect(pastille(html)).toBe(wort);
    }
  });
});
