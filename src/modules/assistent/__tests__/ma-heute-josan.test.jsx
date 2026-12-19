// ============================================================
//  SMART-JA09 · 12.11.2026 — LE MITARBEITER A SON JOSAN COMPLET
//  (docs/PLAN-SMART-1112.md §5 JA9 ; interrupteur `josan.ma_heute`, AUS = prod ;
//   fiche docs/schalter/josan-ma_heute.md ; code modules/assistent/maHeute.js
//   et AssistentFrage.jsx).
//
//  FIN DU PLAN : l'onglet Heute du Mitarbeiter rend 4 exemples et le vers du
//  jour ; `tagesvers.js` et `maVers.js` ont un importeur hors banc. En plus :
//  Josan parle le premier (« Was fehlt für meine Schicht? »).
//
//  Le montage est celui d'App.jsx (`tab==="heute"`) : kontext sans drole,
//  beispiele ["was_fehlt"], welt de la Mappe. Rendu par renderToStaticMarkup,
//  sans navigateur. Le banc n'importe que des modules qui existent déjà sur la
//  base : il rougit AVANT par assertion. Monde : s8-welt (inventé).
//  La lecture du plan par App.jsx (`maWochen={data.weeks}`) dépend d'un PATCH
//  pour A.chef-uniques : son banc est à part (docs/patches/smart-ja9/).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import AssistentFrage from "../components/AssistentFrage.jsx";
import { frageStellen, woerterDerWelt } from "../../../lib/assistent/faktenraum.js";
import { auftragAusSatz } from "../../../lib/assistent/auftragAusSatz.js";
import { versFuerTag } from "../../ma/maVers.js";
import { FEIERABEND_WORTE } from "../../smart/tagesvers.js";
import { welt as s8Welt, MALIK, EINSATZLEITUNG, woche } from "../../../lib/assistent/__tests__/s8-welt.js";

const SCHALTER = "josan.ma_heute";
const ein = () => _readFromFuerBank({ [SCHALTER]: "ein" });
const aus = () => _readFromFuerBank(null);
afterEach(aus);

const MORGENS = new Date(2026, 8, 28, 8, 0);   // lundi de la KW 40 du monde de banc
const ABENDS = new Date(2026, 8, 28, 18, 30);
const weltMa = () => s8Welt({ jetzt: MORGENS });
const maHeute = (extra = {}) => renderToStaticMarkup(createElement(AssistentFrage, {
  sprache: "de", beispiele: ["was_fehlt"], kontext: { drole: null, person: { ...MALIK.person } },
  welt: weltMa, speicher: null, jetzt: MORGENS, ...extra,
}));
const chipIds = (html) => [...html.matchAll(/data-beispiel="([^"]+)"/g)].map((m) => m[1]);
const zaehle = (html, re) => (html.match(re) || []).length;
/** Le module de l'étape, chargé sans faire tomber le fichier : absent (AVANT), le banc rougit par ASSERTION. */
async function ladeMaHeute(...namen) {
  const m = await import("../maHeute.js").catch(() => ({}));
  for (const n of namen) expect(typeof m[n], `modules/assistent/maHeute.js : ${n}`).toBe("function");
  return m;
}

describe("SMART-JA09 · EIN — l'onglet Heute du Mitarbeiter", () => {
  it("quatre exemples à toucher : ma Schicht, ma prochaine Schicht, mon Antrag, ce qui vient", () => {
    ein();
    const html = maHeute();
    expect(chipIds(html)).toEqual(["was_fehlt", "meine_schicht", "mein_antrag", "was_kommt"]);
    expect(zaehle(html, /data-anker="assistent\.beispiel"/g)).toBe(4);
    expect(html).toContain("Was fehlt für meine Schicht?");
    expect(html).toContain("Wann ist meine nächste Schicht?");
    expect(html).toContain("Urlaub beantragen");
    expect(html).toContain("Was kommt diese Woche?");
  });

  it("le vers du jour est monté (maVers : le vers de CE jour, avec sa référence)", () => {
    ein();
    const html = maHeute();
    const v = versFuerTag(MORGENS);
    expect(html).toContain('data-anker="assistent.vers"');
    expect(html).toContain(v.stelle);
    expect(html).toContain(v.text.replace(/'/g, "&#x27;"));
    expect(html, "le matin, pas de mot du Feierabend").not.toContain('data-anker="assistent.feierabend"');
  });

  it("le soir, le mot du Feierabend (tagesvers) s'ajoute au vers", () => {
    ein();
    const html = maHeute({ jetzt: ABENDS });
    expect(html).toContain('data-anker="assistent.feierabend"');
    expect(FEIERABEND_WORTE.some((w) => html.includes(w))).toBe(true);
  });

  it("Josan parle le premier : la réponse à « Was fehlt für meine Schicht? » est là avant toute question", () => {
    ein();
    const html = maHeute();
    expect(html).toContain('data-anker="assistent.briefing"');
    expect(html).toContain('data-anker="assistent.antwort"');
    expect(zaehle(html, /data-anker="assistent\.satz"/g)).toBeGreaterThan(0);
  });

  it("chaque exemple mène quelque part (aucun ne tombe sur « nicht erkannt »)", async () => {
    const { maFrageArt } = await ladeMaHeute("maFrageArt");
    const w = weltMa();
    const ma = { drole: null, person: { ...MALIK.person } };
    expect(frageStellen("Was fehlt für meine Schicht?", ma, w).frage).toBe("was_fehlt");
    expect(maFrageArt("Wann ist meine nächste Schicht?")).toBe("meine_schicht");
    expect(maFrageArt("Was kommt diese Woche?")).toBe("was_kommt");
    const antrag = auftragAusSatz("Urlaub beantragen", { erkannt: false, tueren: { gehZu: () => null }, woerter: woerterDerWelt(w) });
    expect(antrag && antrag.auftrag && antrag.auftrag.id, "l'ordre qui ouvre le formulaire d'Antrag").toBe("urlaub-beantragen");
    expect(antrag.fehlt).toEqual([]);
  });
});

describe("SMART-JA09 · la prochaine Schicht et la semaine, lues dans le plan de CETTE personne", () => {
  it("la prochaine Schicht après aujourd'hui, avec jour, heure, lieu et fonction", async () => {
    const { maAntwort } = await ladeMaHeute("maAntwort");
    const f = maAntwort("meine_schicht", { wochen: [woche()], person: MALIK.person, jetzt: MORGENS });
    expect(f.art).toBe("antwort");
    expect(f.saetze[0].text).toBe("Deine nächste Schicht: Mi 30.09. · 22:00-06:00 · Musterstadt West · 150 SA.");
    expect(f.saetze[0].quelle).toBe("plan");
  });

  it("« was kommt » compte les Schichten des 7 jours, les siennes seulement", async () => {
    const { maAntwort, meineSchichten } = await ladeMaHeute("maAntwort", "meineSchichten");
    const alle = meineSchichten([woche()], MALIK.person);
    expect(alle).toHaveLength(1);
    const f = maAntwort("was_kommt", { wochen: [woche()], person: MALIK.person, jetzt: MORGENS });
    expect(f.saetze[0].text).toBe("In den nächsten 7 Tagen: 1 Schicht.");
    expect(f.saetze).toHaveLength(2);
    // une autre personne du même plan ne voit pas les Schichten de celle-ci
    const andere = { name: "Niemand Im Plan", maId: "" };
    expect(maAntwort("was_kommt", { wochen: [woche()], person: andere, jetzt: MORGENS }).saetze[0].text)
      .toBe("In den nächsten 7 Tagen ist keine Schicht für dich geplant.");
  });

  it("un plan non transmis se dit « nicht gelesen », jamais « keine Schicht »", async () => {
    const { maAntwort } = await ladeMaHeute("maAntwort");
    for (const art of ["meine_schicht", "was_kommt"]) {
      const s = maAntwort(art, { wochen: null, person: MALIK.person, jetzt: MORGENS }).saetze;
      expect(s).toHaveLength(1);
      expect(s[0].grenze).toBe(true);
      expect(s[0].text).toMatch(/nicht gelesen/);
    }
  });
});

describe("SMART-JA09 · AUS = l'écran d'hier", () => {
  it("AUS : un seul exemple (le texte d'attente), aucun vers, Josan se tait jusqu'à la question", () => {
    aus();
    const html = maHeute();
    expect(html).not.toContain('data-anker="assistent.vers"');
    expect(html).not.toContain('data-anker="assistent.beispiel"');
    expect(html).not.toContain('data-anker="assistent.briefing"');
    expect(html).not.toContain('data-anker="assistent.antwort"');
    expect(maHeute({ maWochen: [woche()] }), "AUS : le plan transmis ne change rien").toBe(html);
  });

  it("une autre valeur que « ein » vaut AUS", () => {
    aus();
    const gestern = maHeute();
    _readFromFuerBank({ [SCHALTER]: "an" });
    expect(maHeute()).toBe(gestern);
  });

  it("EIN ne touche aucun profil de bureau : l'écran Josan-Assistent et le tiroir restent ceux d'hier", () => {
    const w = () => s8Welt({ jetzt: MORGENS });
    const gross = () => renderToStaticMarkup(createElement(AssistentFrage, { gross: true, sprache: "de", kontext: EINSATZLEITUNG, welt: w, speicher: null, jetzt: MORGENS }));
    const tiroir = () => renderToStaticMarkup(createElement(AssistentFrage, { sprache: "de", kontext: EINSATZLEITUNG, welt: w, speicher: null, jetzt: MORGENS }));
    aus();
    const [g0, t0] = [gross(), tiroir()];
    ein();
    expect(gross()).toBe(g0);
    expect(tiroir()).toBe(t0);
  });
});

describe("SMART-JA09 · fin du plan : tagesvers.js et maVers.js ont un importeur hors banc", () => {
  const SRC = new URL("../../../", import.meta.url).pathname;
  const dateien = (dir) => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (n === "__tests__" || n === "node_modules") return [];
    return statSync(p).isDirectory() ? dateien(p) : (/\.(js|jsx|mjs)$/.test(n) ? [p] : []);
  });
  const importeure = (re) => dateien(SRC).filter((p) => re.test(readFileSync(p, "utf8")));
  it("maVers.js", () => {
    expect(importeure(/from\s+["'][./]*(?:\.\.\/)*(?:ma\/)?maVers\.js["']/).length).toBeGreaterThan(0);
  });
  it("tagesvers.js", () => {
    expect(importeure(/from\s+["'][./]*(?:\.\.\/)*(?:smart\/)?tagesvers\.js["']/).length).toBeGreaterThan(0);
  });
  it("la fiche de l'interrupteur existe et dit son défaut AUS", () => {
    const fiche = new URL("../../../../docs/schalter/josan-ma_heute.md", import.meta.url);
    expect(existsSync(fiche)).toBe(true);
    const t = readFileSync(fiche, "utf8");
    expect(t).toContain(SCHALTER);
    expect(t).toMatch(/AUS/);
  });
});
