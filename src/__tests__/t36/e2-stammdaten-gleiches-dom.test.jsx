// T36 · E2 (12.11.2026, A.u-app1) — Stammdaten sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 2/2 : le RENDU.
// Mêmes données inventées, même horloge → même HTML, avant (App.jsx) et après (module, réexporté par App.jsx l.6933).
// Importer App.jsx prouve aussi que le cycle App.jsx ↔ StammdatenSchirm.jsx s'évalue sans lire un nom trop tôt.
// Limite déclarée : rendu serveur (pas d'useEffect, pas de clic) — E1 couvre le reste, le texte étant identique.
// T36_FIXTURE=schreiben réécrit les HTML attendus — à ne faire QUE sur la base, jamais après le déplacement.
import { nameVorher } from "../wily-1224/_nameVorher.js";   // WILY-1224 : l'empreinte d'avant se prend avec l'ancien nom
import { gelesen2Html } from "./_c4-gelesen-1224-html.js"; import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process"; import { designStamm5Html } from "./_design-stamm-5.js"; import { a2StammHtml } from "./_a2-stamm.js";   // a2-stamm (39) : 3 tableaux en cartes, ramenés à leur forme d'avant (t36/_a2-stamm.js)

const FIX = new URL("./fixtures/stammdaten-e2.json", import.meta.url);
const P94_SAKRA = '>Der Sakra ändert den digitalen Leistungsnachweis seiner Baustelle (Zeiten, Personen, Material, Bemerkungen), solange der Kunde nicht unterschrieben und der LN-Manager ihn nicht angenommen hat. Jede Änderung wird eine neue Fassung; die alte bleibt erhalten.</div>';
const P48_URLAUB = '>Sieht im Lohn-Monat den Vorschlag „Urlaubsanspruch kürzen wegen unbezahlter Abwesenheit“ und entscheidet: Kürzung anwenden (Tage änderbar, Grund) oder nicht kürzen. Ohne dieses Recht: kein Vorschlag, keine Kürzung.</div>';
const GF11_REPARATUR = '>Gibt eine Reparatur-Rechnung des Fuhrparks frei oder lehnt sie mit Grund ab. Erst danach kann der Fuhrpark die Reparatur als erledigt schließen.</div>';
const A8_FUEHRERSCHEIN = 'Klassen und Ablaufdaten.</div><div class="muted" style="font-size:0.8em;overflow-wrap:anywhere">Auch: Administrator, Fuhrpark, Geschäftsführung</div>';
const sha = (t) => createHash("sha256").update(nameVorher(t)).digest("hex");
const neu = {};
const noop = () => {};
const mitarbeiter = [
  { id: "t-1", name: "Testperson Eins", vertrag: "vollzeit_168", urlaubTage: 26, telefon: "0151 000", eintritt: "2024-03-01" },
  { id: "t-2", name: "Testperson Zwei", vertrag: "teilzeit", aktiv: false, austritt: "2026-09-30" },
];
const voll = { weeks: [], stammdaten: { mitarbeiter, baustellen: [{ id: "b-1", name: "Baustelle Probe", ort: "Musterstadt" }], fahrzeuge: [{ id: "f-1", kennzeichen: "XX-T 1" }], zielStunden: 40, chefTel: "0000" } };
const leer = { weeks: [], stammdaten: { mitarbeiter: [] } };
const FAELLE = [
  ["master-voll", { data: voll, drole: "master" }],
  ["master-leer", { data: leer, drole: "master" }],
  ["master-demo", { data: voll, drole: "master", demoOn: true }],
  ["qm-voll", { data: voll, drole: "qm" }],
  ["lohn-voll", { data: voll, drole: "lohn" }],
  ["einsatzleiter-voll", { data: voll, drole: "einsatzleiter" }],
  ["buero-voll", { data: voll, drole: "buero" }],
  ["master-ziel", { data: voll, drole: "master", onZiel: { abschnitt: "mitarbeiter" } }],
];

// C2-ROLLEN16 (23.12) : la phrase 💶 nomme qui a le droit — ce seul ajout, retiré avant de comparer à la base.
// MA-2 (23.12) : « Rechte öffnen » va droit à la ligne d'un droit — chaque ligne porte sa clé, invisible ; ces seuls attributs, retirés aussi.
const ohneWer = (html) => html.replace(/<li data-such-key="recht\.[a-z0-9_.-]+"/g, "<li").replace(/\)\. <!-- -->Ändern können: [^<]*\.<\/div>/, ")</div>");

describe("T36 · E2 — Stammdaten : même DOM pour les mêmes données", () => {
  let h, renderToString;
  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-12T09:00:00Z"));
    const ls = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
      removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { pathname: "/", search: "", hostname: "localhost", href: "http://localhost/" },
      history: { pushState: () => {}, replaceState: () => {} }, localStorage: globalThis.localStorage });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    ({ createElement: h } = await import("react"));
    ({ renderToString } = await import("react-dom/server"));
  }, 300000);
  afterAll(() => { if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify(neu, null, 1) + "\n"); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  const rendern = async (props) => {
    const { Stammdaten } = await import("../../legacy/App.jsx");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    return renderToString(h(QueryClientProvider, { client: new QueryClient() }, h(Stammdaten, {
      setStammdaten: noop, mutiereStammdaten: noop, onExport: noop, onImport: noop, toast: noop, qualis: [],
      setQualis: noop, clearWeeks: noop, importSharePoint: noop, demoOn: false, setDemoMode: noop, updateWeek: noop,
      mitarbeiterUmbenennen: noop, ...props })));
  };

  // Les écrans `faul()` (lazy) se chargent au premier rendu : on rend tous les cas jusqu'à ce que plus rien ne change
  // (tous les modules posés), sinon le HTML dépendrait de l'heure d'arrivée d'un import.
  beforeAll(async () => {
    let vorher = "";
    for (let runde = 0; runde < 600; runde++) {
      let jetzt = "", laedt = false;
      for (const [, props] of FAELLE) { const html = await rendern(props); jetzt += sha(html); laedt = laedt || html.includes("skel-lade"); }
      if (jetzt === vorher && !laedt) return;   // 23.12 : tant qu'un écran faul() montre son squelette, rien n'est posé (machine chargée)
      vorher = jetzt;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error("le rendu de Stammdaten ne se stabilise pas");
  }, 600000);

  for (const [name, props] of FAELLE) {
    it(`${name} : le HTML est celui de la base`, async () => {
      const html = ohneWer(a2StammHtml(designStamm5Html(gelesen2Html(await rendern(props), { master: props.drole === "master", leer: name === "master-leer" }))));   // design-stamm-5 : les 3 champs Kraftstoff (ZahlFeld) ramenés à leur balise d'avant, le reste octet pour octet (t36/_design-stamm-5.js)
      // A8 (train 41, L-REFUS-10 H3, décision M4 14.11) : « Führerscheine pflegen » a pour standard master + fuhrpark + chefin (rechteKatalog.js:105) ; la vue master le dit.
      // GF-11 (train 41, 433297) : « Reparatur freigeben » est au catalogue du client ; la vue master le montre.
      // P94 et P48 (train 42) : « Sakra: Leistungsnachweis … ändern » (433490) et « Kürzung des Urlaubsanspruchs entscheiden » (433310) sont au catalogue du client.
      if (props.drole === "master") expect(html, "P94 : le droit « Sakra: Leistungsnachweis der eigenen Baustelle ändern » est au catalogue").toContain(P94_SAKRA);
      if (props.drole === "master") expect(html, "P48 : le droit « Kürzung des Urlaubsanspruchs entscheiden » est au catalogue").toContain(P48_URLAUB);
      if (props.drole === "master") expect(html, "GF-11 : le droit « Reparatur freigeben » est au catalogue").toContain(GF11_REPARATUR);
      if (props.drole === "master") expect(html, "A8 : le standard de « Führerscheine pflegen » inclut la Geschäftsführung").toContain(A8_FUEHRERSCHEIN);
      if (process.env.T36_FIXTURE === "schreiben") { neu[name] = { laenge: html.length, sha: sha(html) }; return; }
      const soll = JSON.parse(readFileSync(FIX, "utf8"))[name];
      // Les textes changés depuis la fixture, nommés un par un ; tout le reste est jugé octet pour octet.
      const hier = [["Du kannst hier ändern:", "Sie können hier ändern:"],   // A6-LEITUNG (23.12) : l'app dit « du »
        ['<div class="sec-sub">Geringfügig 36 h (SAKRA)', '<div class="sec-sub">Bloc 12: Geringfügig 36 h (SAKRA)'],   // 23.12 : mots internes ôtés de l'écran
        ['<div class="sec-sub">Das Stundenkonto folgt dem Vertrag', '<div class="sec-sub">Inhaber 27.10.2026: das Stundenkonto folgt dem Vertrag'],
        ["nur ein abgelaufener Nachweis mit eingeschalteter Sperre sperrt.", "nur ein abgelaufener Nachweis sperrt."],   // A3 (23.12), ordre du Chef : ohne Sperre kein Blockieren
        ["Nur bei abgelaufenem Nachweis mit eingeschalteter Sperre (Standard)", "Nur bei abgelaufenem Nachweis (Standard)"],
        ['Entscheidet, ob ein fehlender Nachweis einen Mitarbeiter für die Planung sperrt.</div>', 'Entscheidet, ob ein fehlender Nachweis einen Mitarbeiter für die Planung sperrt.</div><div class="muted" data-c15="ohne-server" style="font-size:0.8em">⚠ Ohne Serverprüfung: ein Entzug blendet nur die Oberfläche aus.</div>'],   // K7 (24.12) : sonder.dokumentregel est vérifié par le serveur, la phrase « Ohne Serverprüfung » n'y est plus
        ["ohne Funktion: ", "ohne_funktion: "],   // A3 (23.12) : le nom de code ne se montre pas
      ].reduce((h, [neu, alt]) => h.replace(neu, alt), nameVorher(html))
        // 24.12 (A6) : Stundenlöhne au téléphone, chaque champ porte son nom ; dans ces trois tableaux seulement, l'étiquette et la classe d'une case vide.
        .replace(/<div class="table-scroll tarif-matrix">[\s\S]*?<\/table>/g, (tab) => tab.replace(/ data-lbl="[^"]*"/g, "").replace(/ tm-leer"/g, '"'))
        // 24.12 (FONCTIONS-1) : chaque champ de paie porte une marque invisible, pour que « 397:30 » ouvre le champ exact ; rien d'autre ne bouge.
        .replace(/ data-lohnfeld="[^"]*"/g, "");
      if (sha(hier) !== soll.sha) writeFileSync(path.join(tmpdir(), `t36-e2-${name}.html`), html);   // l'écart se lit à côté
      expect(hier.length).toBe(soll.laenge);
      expect(sha(hier)).toBe(soll.sha);
    }, 300000);
  }
});
