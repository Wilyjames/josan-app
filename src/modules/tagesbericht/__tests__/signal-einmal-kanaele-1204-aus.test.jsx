// ============================================================
//  NETZ · LOT T3-bis (M40-T3B, 04.12 ; clé client netz:signal_einmal_kanaele_1204) — ① AUS : HIER À L'OCTET.
//  Ce que le lot touche, rejoué en entier sous chaque forme d'AUS, et son empreinte md5 comparée à celle prise sur la
//  base m10/a-t3-1204 @710b83d430 AVANT tout changement (fixtures/signal-einmal-kanaele-1204-aus.json ; `git diff`
//  vide au moment de la prise) :
//   · le canal Tagesbericht : la réserve de la KW (vorrat.js `wochenvorrat`, pur, inchangé) ET le rendu réel du bloc
//     « Wochenvorrat » (WochenVorrat.jsx, react-dom/server ; c'est lui qui porte l'accroche), avec des Aufgaben de la TodoEcke qui disent le même fait
//     (vorschlagKey auto:beleg|anfrage|re) — c'est elles que la clé AN rapproche ;
//   · la détection d'arrivée de la Glocke (notifications/ankunft.js `neueAnkuenfte`) sur une suite de listes, clé T3
//     éteinte (la liste d'hier, sans `signalEinmal`).
//  Formes d'AUS : sans carte, clé absente, « aus », « AN », « true », true, vide — chacune AVEC la carte des clés de
//  prod (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf) et, pour la moitié, la clé T3
//  allumée (T3-bis ne dépend pas de T3 pour le Tagesbericht). Écrire l'empreinte (une fois, sur la base) :
//  EINMAL_KANAELE_FIXTURE_SCHREIBEN=1. CONTRE-ÉPREUVE : clé « an » → l'empreinte change.
//  DONNÉES INVENTÉES : aucun nom, aucun véhicule, aucune pièce réelle.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const D = vi.hoisted(() => ({ vorratQ: null, ko: null }));
vi.mock("../hooks.js", () => ({
  useBericht: () => ({ bericht: null, laedt: false, fehler: null, neuLaden: () => {} }),
  useVorrat: () => D.vorratQ,
  useTagSpeichern: () => ({ speichern: () => {} }),
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null }),
}));
vi.mock("../../koordination/hooks.js", () => ({ useKoordination: () => D.ko }));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function JosanWahl({ children, value, onChange, name, ...rest }) { return ce("div", { "data-josanwahl": name, "data-value": value, onChange, ...rest }, children); } };
});

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { wochenvorrat } from "../vorrat.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { neueAnkuenfte } from "../../notifications/ankunft.js";
import { BERICHT, VORRAT, WELT, TODOS, HEUTE, GLOCKEN_FOLGE, PROD_KARTE, KANAELE_SCHALTER, T3_SCHALTER } from "./_signal-einmal-kanaele-daten.js";

const FIXTURE = "src/modules/tagesbericht/__tests__/fixtures/signal-einmal-kanaele-1204-aus.json";
const md5 = (s) => createHash("md5").update(s).digest("hex");
const AUS_WERTE = [undefined, "aus", "AN", "true", true, ""];
/** Les cartes d'AUS : sans carte, puis chaque valeur d'AUS, avec la carte de prod, T3 éteint puis allumé. */
const AUS_KARTEN = [null, ...AUS_WERTE.flatMap((v) => [false, true].map((t3) => {
  const k = { ...PROD_KARTE };
  if (v !== undefined) k[KANAELE_SCHALTER] = v;
  if (t3) k[T3_SCHALTER] = "an";
  return k;
}))];

async function lauf(karte) {
  schalterLeserSetzen(karte === null ? null : () => karte);
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: WochenVorrat } = await import("../components/WochenVorrat.jsx");
  const spur = [];
  const file = entscheidungenFuer("master", WELT);
  for (const todos of [TODOS, null, []]) {
    spur.push(["vorrat", todos === null ? "ungelesen" : todos.length, wochenvorrat({ vorrat: VORRAT, bericht: BERICHT, file, todos, heute: HEUTE, datum: HEUTE })]);
    D.vorratQ = { vorrat: VORRAT, laedt: false, fehler: null, neuLaden: () => {} };
    D.ko = todos === null ? { gelesen: false, todos: [] } : { gelesen: true, todos, todoSpeichern: async () => ({}) };
    spur.push(["html", todos === null ? "ungelesen" : todos.length,
      renderToStaticMarkup(<WochenVorrat bericht={BERICHT} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" />)]);
  }
  // la Glocke : la liste d'hier (sans repli), arrivée par arrivée
  let gesehen = null;
  for (const liste of GLOCKEN_FOLGE) {
    const r = neueAnkuenfte(gesehen, liste);
    gesehen = r.gesehen;
    spur.push(["ankunft", [...r.gesehen].sort(), r.neu.map((n) => n.id)]);
  }
  return JSON.stringify(spur);
}

beforeEach(() => { D.vorratQ = null; D.ko = null; });
afterEach(() => { schalterLeserSetzen(null); });

describe("NETZ · T3-bis — ① AUS : le Tagesbericht et l'arrivée de la Glocke d'hier, à l'octet", () => {
  it("le décor est stable et porte bien ce que la clé commande (faits avec Aufgabe de la TodoEcke, arrivées)", async () => {
    const a = await lauf({ ...PROD_KARTE }), b = await lauf({ ...PROD_KARTE });
    expect(md5(a)).toBe(md5(b));
    const spur = JSON.parse(a);
    const html = spur.find((x) => x[0] === "html" && x[1] === TODOS.length)[2];
    expect(html).toContain("tb-vorrat-fall");
    expect(html).toContain("Als Aufgabe");
    expect(spur.filter((x) => x[0] === "ankunft").some((x) => x[2].length > 0)).toBe(true);
  });

  it("empreinte md5 de la base 710b83d430, sous toutes les formes d'AUS (UTC et Berlin : même empreinte)", async () => {
    const datei = path.join(process.cwd(), FIXTURE);
    if (process.env.EINMAL_KANAELE_FIXTURE_SCHREIBEN === "1") {
      fs.mkdirSync(path.dirname(datei), { recursive: true });
      fs.writeFileSync(datei, `${JSON.stringify({ basis: "710b83d430", md5: md5(await lauf({ ...PROD_KARTE })) }, null, 2)}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(datei, "utf8"));
    expect(soll.basis).toBe("710b83d430");
    for (const karte of AUS_KARTEN) expect(md5(await lauf(karte)), JSON.stringify(karte)).toBe(soll.md5);
  });

  it("contre-épreuve : clé « an » → l'empreinte change (ce banc voit ce que la clé commande)", async () => {
    const soll = JSON.parse(fs.readFileSync(path.join(process.cwd(), FIXTURE), "utf8"));
    expect(md5(await lauf({ ...PROD_KARTE, [KANAELE_SCHALTER]: "an" }))).not.toBe(soll.md5);
  });
});

describe("NETZ · T3-bis — ② AN : le Tagesbericht reconnaît l'Aufgabe de la TodoEcke du même fait (rendu réel)", () => {
  const fallHtml = (html, id) => {
    const i = html.indexOf(`data-fall="${id}"`);
    expect(i, id).toBeGreaterThan(-1);
    return html.slice(i, html.indexOf("</li>", i));
  };
  async function rendern(karte, todos) {
    schalterLeserSetzen(() => karte);
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: WochenVorrat } = await import("../components/WochenVorrat.jsx");
    D.vorratQ = { vorrat: VORRAT, laedt: false, fehler: null, neuLaden: () => {} };
    D.ko = todos === null ? { gelesen: false, todos: [] } : { gelesen: true, todos, todoSpeichern: async () => ({}) };
    return renderToStaticMarkup(<WochenVorrat bericht={BERICHT} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" />);
  }

  it("même fait repris dans la TodoEcke → « Aufgabe läuft · <statut> », plus de « Als Aufgabe » (AUS : le bouton d'hier)", async () => {
    const an = await rendern({ ...PROD_KARTE, [KANAELE_SCHALTER]: "an" }, TODOS);
    const aus = await rendern({ ...PROD_KARTE }, TODOS);
    for (const [id, status] of [["beleg_fehlt:anf-t3b-0001", "in_arbeit"], ["kraftstoff_offen:anf-t3b-0002", "zugewiesen"]]) {
      expect(fallHtml(an, id)).toContain(`Aufgabe läuft · ${status}`);
      expect(fallHtml(an, id)).not.toContain("data-geste=\"aufgabe\"");
      expect(fallHtml(aus, id)).toContain("data-geste=\"aufgabe\"");
      expect(fallHtml(aus, id)).not.toContain("Aufgabe läuft");
    }
  });

  it("la voie d'hier reste ; un nom ou un autre refId n'est JAMAIS rapproché (décision 76) ; un autre fait garde son bouton", async () => {
    const an = await rendern({ ...PROD_KARTE, [KANAELE_SCHALTER]: "an" }, TODOS);
    expect(fallHtml(an, "beleg_fehlt:anf-t3b-0003")).toContain("Aufgabe läuft · offen");
    expect(fallHtml(an, "beleg_fehlt:anf-t3b-0004")).toContain("data-geste=\"aufgabe\"");
    expect(fallHtml(an, "kraftstoff_offen:anf-t3b-0005")).toContain("data-geste=\"aufgabe\"");
  });

  it("Aufgaben non lues (useKoordination pas encore lu) : rien n'est conclu, l'écran d'hier", async () => {
    expect(await rendern({ ...PROD_KARTE, [KANAELE_SCHALTER]: "an" }, null)).toBe(await rendern({ ...PROD_KARTE }, null));
  });
});
