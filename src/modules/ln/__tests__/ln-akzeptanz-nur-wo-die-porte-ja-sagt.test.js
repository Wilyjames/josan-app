// ============================================================
//  24.09.2026 — UN BOUTON NE S'OFFRE QUE LÀ OÙ SA PORTE DIRA OUI.
//
//  MESURÉ SUR LE STAGING (réparations du 24.09, profil LN-Management) :
//
//  ① La carte « B01 · Mo 05.10 » de « Nach Tag » affichait « ✓ AKZEPTIERT »
//    et offrait « ↩ Entscheidung zurücknehmen ». Le clic rendait « Dieser LN
//    ist nicht akzeptiert », à chaque fois. Son rec était `hochgeladen` :
//    l'acceptation avait déjà été reprise, et c'est la BOX, confirmée à la
//    main, qui peignait le jour en « akzeptiert » (management.js,
//    `boxNeuer ? "akzeptiert" : mapStatus(...)`). L'écran promettait une
//    porte qui ne pouvait pas s'ouvrir. Même chose pour « ⛓ entkoppeln »,
//    dont la porte n'accepte que `geprueft`.
//
//  ② « B05 · Di 06.10 », marqué « per WhatsApp erhalten ». Dans l'onglet
//    « Klassisch », remettre le <select> sur « fehlt » EFFAÇAIT le rec sans
//    motif ni ligne au Verlauf, et « hochgeladen »/« digital » le
//    réécrivait sans trace — alors que akzeptanzZuruecknehmen accepte
//    `whatsapp` et `excel` depuis le 11.09. Seul `geprueft` y passait.
//
//  UNIT : la liste des états acceptés, sa source unique, les deux écrans.
//  KETTE : la porte sur le magasin en mémoire, puis l'écran rendu, avec un
//  témoin positif (un LN vraiment accepté garde ses boutons).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { emptyBlock } from "../../../lib/woche.js";
import { LN_KEY } from "../repository.js";
import { mapStatus, lnRecAkzeptiert, LN_AKZEPTIERT_ST } from "../logic.js";
import { boxKey } from "../management.js";
import { lnManagementRepository } from "../managementRepository.js";
import LnManagementView from "../components/LnManagementView.jsx";
import { lmvQuelle } from "./_ln-struktur-a.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const HIER = dirname(fileURLToPath(import.meta.url));
const SRC = join(HIER, "..", "..", "..");
const lies = (p) => readFileSync(join(SRC, p), "utf8");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
});

// ------------------------------------------------------------
//  UNIT
// ------------------------------------------------------------
describe("UNIT · les états d'un rec qui SONT une acceptation", () => {
  it("geprueft, whatsapp et excel — et rien d'autre", () => {
    expect(LN_AKZEPTIERT_ST).toEqual(["geprueft", "whatsapp", "excel"]);
    for (const st of LN_AKZEPTIERT_ST) expect(lnRecAkzeptiert({ st }), st).toBe(true);
    for (const st of ["hochgeladen", "digital", "abgelehnt", "", undefined, "bestaetigt"])
      expect(lnRecAkzeptiert({ st }), String(st)).toBe(false);
    expect(lnRecAkzeptiert(null)).toBe(false);
  });

  it("le cas qui trompait : l'écran dit « akzeptiert » sans que le rec le soit", () => {
    // La croix du plan suffit à mapStatus quand le rec est vide…
    expect(mapStatus({ st: "" }, true)).toBe("akzeptiert");
    // …mais la porte, elle, lit le rec.
    expect(lnRecAkzeptiert({ st: "" })).toBe(false);
  });

  it("la porte lit la MÊME liste que l'écran (pas de copie qui dériverait)", () => {
    const REPO = lies("modules/ln/managementRepository.js");
    // 16.10.2026 · BUGS-947 — L'INTENTION DE CETTE MESURE, PAS SA FORME
    // EXACTE. Elle vérifiait que `lnRecAkzeptiert` vient de `logic.js` et
    // n'est pas recopié ici ; elle l'écrivait en citant la ligne d'import mot
    // pour mot, donc elle rougissait dès qu'un AUTRE nom entrait dans les
    // mêmes accolades (S159-1 y a ajouté `lnMonatAusKey` et
    // `monateImZeitraum`, la règle du mois d'une clé LN). Ce qu'elle garde est
    // inchangé, et c'est désormais dit sans dépendre du voisinage : le nom est
    // importé DE `./logic.js`, et la liste locale reste absente (assertion
    // suivante).
    expect(REPO).toMatch(/import \{[^}]*lnRecAkzeptiert[^}]*\} from "\.\/logic\.js";/);
    expect(REPO).toContain("if (!lnRecAkzeptiert(alt)) throw new Error(ttFor(\"de\", \"Dieser LN ist nicht akzeptiert\"));");
    expect(REPO, "l'ancienne liste locale a disparu").not.toContain('const AKZEPTIERT = ["geprueft", "whatsapp", "excel"];');
  });

  it("Nach Tag : les deux boutons de reprise sont gardés par le rec, pas par la peinture", () => {
    const VIEW = lmvQuelle();
    expect(VIEW).toContain("zurueckZiel !== e.key && lnRecAkzeptiert(e.rec) &&");
    expect(VIEW).toContain('entkZiel !== e.key && !!e.rec && e.rec.st === "geprueft" &&');
  });

  it("Klassisch : whatsapp et excel passent par la porte à motif, geprueft aussi (inchangé)", () => {
    const APP = lies("legacy/App.jsx");
    expect(APP).toMatch(/if\(r\.rec&&r\.rec\.st==="geprueft"&&st!=="geprueft"\)\{\s*\n?\s*akzeptanzZurueck\(r\)/);
    expect(APP).toMatch(/if\(r\.rec&&\(r\.rec\.st==="whatsapp"\|\|r\.rec\.st==="excel"\)&&\(!st\|\|st==="hochgeladen"\|\|st==="digital"\)\)\{\s*\n?\s*akzeptanzZurueck\(r\)/);
    // La branche doit venir AVANT l'effacement muet de « fehlt ».
    // 16.10.2026 · BUGS-947 · L01 — L'ANCRE DE L'EFFACEMENT CITAIT SON
    // ECRITURE MOT POUR MOT, `const n={...lnState};`. Cette ecriture suit
    // une attente et repartait donc d'une valeur perimee : elle est devenue
    // fonctionnelle (`setLnState(p=>{…})`), et deux gardes se sont posees
    // devant elle (lecture seule, trace). Le FAIT garde — la porte a motif
    // passe AVANT l'effacement muet — n'a pas bouge. On derive l'effacement
    // par ce qu'il FAIT, oter la clef du jour, plutot que par son
    // orthographe.
    const i = APP.indexOf('if(r.rec&&(r.rec.st==="whatsapp"||r.rec.st==="excel")');
    const j = APP.search(/if\(!st\)\{[\s\S]{0,200}?delete n\[lnKey\(week\.tag,r\.bi,r\.d\)\];/);
    expect(i, "la porte a motif a disparu").toBeGreaterThan(0);
    expect(j, "l'effacement de la clef du jour a disparu").toBeGreaterThan(0);
    expect(j, "l'effacement muet passe avant la porte a motif").toBeGreaterThan(i);
  });

  it("Klassisch : un rec SANS statut (reprise d'un LN hors app) se lit « fehlt », pas « hochgeladen »", () => {
    // Mesuré sur le staging après la reprise de B05 · 06.10 (st "") :
    // la pastille disait « HOCHGELADEN » alors que rien n'avait été déposé.
    const APP = lies("legacy/App.jsx");
    // 12.10.2026, chantier D (harmonie) : le style en ligne (background:
    // C.redSoft, color:C.red) est sorti au profit de la classe .wchip.red,
    // deja theme aware (styles.js:9329) — meme rendu clair, lisible en
    // sombre. La garde testee ici (le guard `if(!rec||!rec.st)` rendu en
    // premier) n'a pas bouge.
    expect(APP).toContain('const stChip=(rec)=>{if(!rec||!rec.st)return<span className="wchip red">{tt("fehlt")}</span>;');
    expect(mapStatus({ st: "" }), "la vue moderne le disait déjà").toBe("angefordert");
  });

  it("Klassisch : « ✓ geprüft » ne s'offre pas sur un rec vide — il n'y a rien à prüfen", () => {
    const APP = lies("legacy/App.jsx");
    // 01.10.2026 · E3 câblé (update 11) — MESURE ÉTENDUE, PAS AFFAIBLIE. Le
    // sujet de ce cas est la GARDE D'OFFRE (`r.rec&&r.rec.st&&`) : un rec vide
    // n'a rien à prüfen. Le bouton porte depuis le câblage un second verrou
    // (`nurLesen`, Klassisch en lecture seule), donc la chaîne `disabled` n'est
    // plus littérale ; on épingle la garde d'offre telle quelle, et on exige
    // que les DEUX verrous restent sur ce bouton.
    expect(APP).toContain('{r.rec&&r.rec.st&&!["geprueft","excel","whatsapp"].includes(r.rec.st)&&<button className="linkbtn" style={{marginLeft:8}} disabled={');
    const ligne = APP.split("\n").find((l) =>
      l.includes('{r.rec&&r.rec.st&&!["geprueft","excel","whatsapp"].includes(r.rec.st)&&<button'));
    expect(ligne, "le bouton « ✓ geprüft » doit exister sur une seule ligne").toBeTruthy();
    expect(ligne, "le verrou n°209 (ouvrir le Nachweis d'abord) ne part pas").toMatch(/disabled=\{[^}]*lnMustRead\(r\)/);
    expect(ligne, "le verrou de la lecture seule (décision 15, E3) est là").toMatch(/disabled=\{[^}]*nurLesen/);
    expect(APP, "l'ancienne garde, qui laissait passer st vide, a disparu")
      .not.toContain('{r.rec&&!["geprueft","excel","whatsapp"].includes(r.rec.st)&&<button');
  });
});

// ------------------------------------------------------------
//  KETTE — la porte, puis l'écran
// ------------------------------------------------------------
const TAG = "05.10-11.10";
const MONTAG = new Date("2026-10-05T00:00:00.000Z").toISOString();
const KEY = `${TAG}|0|0`;
const SAKRA = { id: "ma-camille", name: "Camille Perrin" };

function woche() {
  const b = emptyBlock();
  b.addr = "Adresse Frankfurt";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Frankfurt-Probe";
    b.days[d] = { ...b.days[d], uhrzeit: "13:00-19:00", kunde: "DB InfraGO", anr: "A-9001" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? SAKRA.name : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const rendre = (lnState, drole = "lnb") => {
  const w = woche();
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LnManagementView, {
      data: { weeks: [w], stammdaten: { mitarbeiter: [SAKRA] } },
      week: w, wi: 0, lnState, setLnState: () => {},
      updateWeek: () => {}, msgs: [], setMsgs: () => {},
      toast: () => {}, akteur: "LN-Management", drole,
      lnZiel: { key: KEY, t: 1 },
    })));
};

const HOCHGELADEN = { st: "hochgeladen", quelle: "ln_manager", wer: "LN-Management",
  fileId: "f-probe", fname: "probe.png", ts: "2026-10-07T08:00:15.000Z" };
const BOX_BESTAETIGT = { bestaetigt: true, tage: [0], quelle: "ln_manager", ts: "2026-10-07T08:06:00.000Z" };

describe("KETTE · la porte sur le magasin", () => {
  it("un LN « per WhatsApp erhalten » se reprend : motif gardé, statut rendu à « angefordert »", async () => {
    const rec = { st: "whatsapp", wer: "", pruefer: "LN-Management", ts: "2026-10-07T08:05:17.000Z" };
    await sSet(LN_KEY, { [KEY]: rec });
    const r = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "BE Reparatur 24.09", akteur: "LN-Management", rolle: "lnb",
      monat: "2026-10", baustelle: "Frankfurt-Probe", wer: SAKRA.name });
    expect(r.rec.st).toBe("");
    expect(mapStatus(r.rec)).toBe("angefordert");
    expect(r.rec.akzeptanzZurueck.grund).toBe("BE Reparatur 24.09");
    expect((await sGet(LN_KEY, {}))[KEY].st).toBe("");
  });

  it("un rec « hochgeladen » que seule la box peignait « akzeptiert » : la porte refuse et n'écrit rien", async () => {
    await sSet(LN_KEY, { [KEY]: HOCHGELADEN, [boxKey(TAG, 0)]: BOX_BESTAETIGT });
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec: HOCHGELADEN, grund: "Probe", akteur: "LN-Management", rolle: "lnb",
      monat: "2026-10", baustelle: "Frankfurt-Probe", wer: SAKRA.name }))
      .rejects.toThrow(/nicht akzeptiert/);
    expect((await sGet(LN_KEY, {}))[KEY]).toEqual(HOCHGELADEN);
  });
});

describe("KETTE · l'écran « Nach Tag »", () => {
  it("témoin positif : un LN vraiment accepté garde ses DEUX boutons de reprise", () => {
    const html = rendre({ [KEY]: { ...HOCHGELADEN, st: "geprueft", pruefer: "LN-Management",
      pruefTs: "2026-10-07T08:00:18.000Z" } });
    expect(html, "la carte est rendue").toContain("Frankfurt-Probe");
    expect(html).toContain("Entscheidung zurücknehmen");
    expect(html).toContain("entkoppeln");
  });

  it("la carte peinte « akzeptiert » par la box n'offre plus de porte qui refuserait", () => {
    const html = rendre({ [KEY]: HOCHGELADEN, [boxKey(TAG, 0)]: BOX_BESTAETIGT });
    expect(html, "la carte est rendue").toContain("Frankfurt-Probe");
    // C'est bien le cas du staging : la box peint le jour « Akzeptiert »…
    // M13 (04.12) format LN, ordre propriétaire (cahier DESIGN-PROJEKTE-LN-1204 règle 9), décision M3 : la puce de statut ne porte
    // plus l'emoji de son statut (✓ ⏳) — même puce, même couleur, même mot. Le négatif suit, sinon il passerait à vide.
    expect(html, "la pastille verte de la box").toMatch(/wchip green[^>]*>\s*Akzeptiert/);
    expect(html, "et le rec, lui, n'est pas accepté").not.toMatch(/wchip blue[^>]*>\s*Eingereicht/);
    // …et aucune porte qui refuserait ne s'offre.
    expect(html).not.toContain("Entscheidung zurücknehmen");
    expect(html).not.toContain("entkoppeln");
  });

  it("un LN « per WhatsApp erhalten » : la reprise s'offre, le découplage non (il n'accepte que geprueft)", () => {
    const html = rendre({ [KEY]: { st: "whatsapp", wer: "", pruefer: "LN-Management",
      ts: "2026-10-07T08:05:17.000Z" } });
    expect(html).toContain("Entscheidung zurücknehmen");
    expect(html).not.toContain("entkoppeln");
  });
});
