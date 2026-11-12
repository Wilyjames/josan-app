// ============================================================
//  F1 · 30.09.2026 — LE VRAI PDF, VU AVANT D'ÊTRE TÉLÉCHARGÉ (Wortlaut 258).
//
//  CE QUE LE PROPRIÉTAIRE A DIT : « ca doi etre pouvoir visible avant de tellecharger »,
//  « en pdf », et « les lnw -vorbereitung doivent pourvoir etre ouvrable dans
//  l app..et tellechrgeable en pdf ».
//
//  LE FAIT, mesuré sur 3f4f6d70. DokumentAnsicht ne montrait que la Vorschau
//  HTML : ce que le document CONTIENT, pas la feuille. « PDF herunterladen »
//  faisait descendre une pièce que personne n'avait vue.
//
//  CE QUE CE BANC MESURE — la part de la sortie qui vit dans geraet.js et
//  DokumentAnsicht. Les hôtes (branches DOKUMENT et KONTROLLE de PhaseCSchirme,
//  LnwVorbereitung) passent `onAnsehen` : c'est la part de W5.
//
//  DEUX ÉTAGES.
//    UNITÉ  — les octets de la pièce se lisent sans perte ; sans pièce, un
//             refus nommé ; le bouton n'existe que câblé (aucun bouton mort).
//    CHAÎNE — une vraie Checkliste passe par le VRAI moteur PDF ; pdf.js (la
//             vraie bibliothèque, build « legacy » pour node) lit les MÊMES
//             octets et en compte les pages ; seule la peinture sur un canvas
//             est doublée, faute de canvas hors navigateur. Puis la pièce vue
//             descend : ses octets sont ceux qu'on a vus, un par un.
//
//  UN BANC N'EST PAS UN NAVIGATEUR. La peinture des pages se voit à l'écran,
//  par une recette, pas ici.
//
//  DONNÉES INVENTÉES : « Musterstrecke Ost », « A-MUSTER-40 ».
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../woche.js";

const Q = vi.hoisted(() => ({ gelesen: [], viewports: [], absichten: [] }));

// pdf.js, la VRAIE bibliothèque (build legacy, celle que node sait lire) :
// seule la peinture est doublée, parce qu'il n'y a pas de canvas hors
// navigateur. Le banc garde la trace des octets que pdf.js a reçus.
// 03.11.2026 : `pdfjsLaden` charge la version legacy (polyfills) — c'est elle qu'on double.
vi.mock("pdfjs-dist/legacy/build/pdf.mjs", async () => {
  const echt = await vi.importActual("pdfjs-dist/legacy/build/pdf.mjs");
  return {
    GlobalWorkerOptions: {},
    getDocument: (opts) => {
      Q.gelesen.push(Uint8Array.from(opts.data));
      const t = echt.getDocument({ data: opts.data, useWorkerFetch: false, isEvalSupported: false, disableFontFace: true });
      return {
        // La tâche se libère comme la vraie : c'est elle qui tient le worker.
        destroy: () => { Q.befreit = (Q.befreit || 0) + 1; return t.destroy(); },
        promise: t.promise.then((doc) => ({
          numPages: doc.numPages,
          getPage: async (n) => {
            const page = await doc.getPage(n);
            return {
              getViewport: (o) => { const v = page.getViewport(o); Q.viewports.push(Math.round(v.width)); return v; },
              render: (o) => { Q.absichten.push(o && o.intent); return { promise: Promise.resolve() }; },
            };
          },
        })),
      };
    },
  };
});
vi.mock("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url", () => ({ default: "pdf.worker.min.mjs" }));

// L'arbre des modules se paie AVANT la montre (jspdf, pdf.js).
await import("../dokument/pdf.js");
await import("pdfjs-dist/legacy/build/pdf.mjs");
await import("../../modules/dateien/components/DokumentAnsicht.jsx");

const G = await import("../dokument/geraet.js");

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); Q.gelesen = []; Q.viewports = []; Q.absichten = []; Q.befreit = 0; });

/** Une vraie Checkliste, de la grappe au document. */
async function checkliste() {
  const C = await import("../checkliste.js");
  const O = await import("../dokument/objekt.js");
  const b = emptyBlock();
  for (const d of [0, 1]) {
    b.titles[d] = "Musterstrecke Ost";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Muster Bahn AG", anr: "A-MUSTER-40", z: { eigentum: { massnahme: "josan" } } };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d < 2 ? { gemeldet: "Zora Muster", funktion: "150 SA" } : {})) }];
  b.mat = [{ tag: 0, name: "FA Normal", artikelId: "std-fa-normal", menge: "600", einheit: "m" }];
  const weeks = [{ tag: "12.10-18.10.26", monday: new Date(2026, 9, 12).toISOString(), blocks: [b] }];
  const e = C.checklisteEntwurf(C.postfachDerGruppe(weeks, { ...C.checklisteGrappen({ weeks })[0], nurAnr: "A-MUSTER-40" }),
    { akte: "AKTE-2026-0400" });
  const dok = O.neuesDokument({ id: "dok-258", vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, anr: e.anr,
    baustelle: e.baustelle, zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen,
    jetzt: "2026-09-30T08:00:00.000Z" });
  return { dok, gabarit: C.checklisteGabarit(e.jahr) };
}

/** L'appareil, doublé : le canvas (pas de peinture hors navigateur) et le lien
 *  de téléchargement, dont on garde la pièce. */
function geraet() {
  const heruntergeladen = [], leinwaende = [];
  vi.stubGlobal("document", {
    createElement: (tag) => {
      if (tag === "canvas") {
        const c = { width: 0, height: 0, getContext: () => ({}), toDataURL: () => `data:image/png;base64,SEITE${leinwaende.length}` };
        leinwaende.push(c);
        return c;
      }
      const a = { href: "", download: "", click() { heruntergeladen.push({ name: a.download, href: a.href }); }, remove() {} };
      return a;
    },
    body: { appendChild: () => {} },
  });
  const blobs = new Map();
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => { const u = `blob:banc-${blobs.size}`; blobs.set(u, blob); return u; });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  return { heruntergeladen, leinwaende, blobs };
}

// ============================================================
describe("UNITÉ · Wortlaut 258 — la pièce se lit sans perte, et rien ne s'invente", () => {
  it("les octets d'une data URL se lisent un par un, paramètres du type compris", () => {
    const octets = new Uint8Array([37, 80, 68, 70, 45, 0, 255, 128]);
    const b64 = btoa(String.fromCharCode(...octets));
    expect([...G.pdfOctets({ data: `data:application/pdf;filename=generated.pdf;base64,${b64}` })]).toEqual([...octets]);
  });

  it("sans pièce, un refus nommé — jamais une page blanche", () => {
    expect(() => G.pdfOctets(null)).toThrow("Keine PDF-Datei erzeugt");
    expect(() => G.pdfOctets({ data: "" })).toThrow("Keine PDF-Datei erzeugt");
  });

  it("le bouton « PDF ansehen » n'existe que câblé, et AVANT « PDF herunterladen »", async () => {
    const { default: DokumentAnsicht } = await import("../../modules/dateien/components/DokumentAnsicht.jsx");
    const { dok, gabarit } = await checkliste();
    const mit = renderToStaticMarkup(createElement(DokumentAnsicht, {
      dokument: dok, gabarit, onAnsehen: async () => null, onHerunterladen: async () => null }));
    expect(mit).toContain('data-anker="dokument.pdf-ansehen"');
    expect(mit.indexOf("dokument.pdf-ansehen"), "on voit avant de télécharger").toBeLessThan(mit.indexOf('data-anker="dokument.pdf"'));
    const ohne = renderToStaticMarkup(createElement(DokumentAnsicht, { dokument: dok, gabarit, onHerunterladen: async () => null }));
    expect(ohne, "sans hôte qui fabrique la pièce, pas de bouton mort").not.toContain("dokument.pdf-ansehen");
    expect(ohne, "l'aperçu ne s'ouvre que par le geste").not.toContain("dokument.pdf-ansicht");
  });
});

// ============================================================
describe("CHAÎNE · Wortlaut 258 — la pièce du vrai moteur, lue par pdf.js, puis descendue telle quelle", () => {
  it("pdf.js reçoit les octets EXACTS de la pièce, et chaque page devient une image", async () => {
    const { dok, gabarit } = await checkliste();
    const { messeDokumentPdf, dokumentPdfDatenUrl } = await import("../dokument/pdf.js");
    const plan = await messeDokumentPdf(gabarit, dok);
    const datei = await dokumentPdfDatenUrl(gabarit, dok, { plan });
    const A = geraet();
    const r = await G.pdfAnsehen(datei, { breite: 900 });
    expect(Q.gelesen.length).toBe(1);
    expect([...Q.gelesen[0]], "octet pour octet : pdf.js lit la pièce elle-même").toEqual([...G.pdfOctets(datei)]);
    // 02.10.2026 · Wortlaut 336 — la pièce sort sur l'original : ses pages sont
    // celles du formulaire et de sa feuille annexe, plus celles de la mesure.
    const { dokumentPdfAusgabe } = await import("../dokument/pdf.js");
    const echt = await dokumentPdfAusgabe(gabarit, dok);
    expect(r.anzahl, "autant d'images que de pages de la pièce réelle").toBe(echt.seiten);
    expect(r.anzahl).toBeGreaterThanOrEqual(2);
    expect(r.seiten.map((s) => s.nr)).toEqual(Array.from({ length: r.anzahl }, (_, i) => i + 1));
    expect(r.seiten.every((s) => s.bild.startsWith("data:image/png;base64,"))).toBe(true);
    expect(Q.viewports.filter((w) => w === 900).length, "chaque page peinte à la largeur demandée").toBe(r.anzahl);
    expect(A.heruntergeladen, "voir ne télécharge rien").toEqual([]);
    expect(Q.befreit, "la tâche de pdf.js est libérée : le worker ne reste pas").toBe(1);
    // Mesuré au navigateur : en « display », pdf.js peint par
    // requestAnimationFrame, suspendu dans un onglet caché — l'aperçu restait figé.
    expect(Q.absichten, "chaque page peinte pour l'impression, jamais suspendue").toEqual(Array(r.anzahl).fill("print"));
  });

  it("« Diese Datei herunterladen » descend la pièce VUE — mêmes octets, même nom", async () => {
    const { dok, gabarit } = await checkliste();
    const { dokumentPdfDatenUrl } = await import("../dokument/pdf.js");
    const datei = await dokumentPdfDatenUrl(gabarit, dok);
    const A = geraet();
    const r = await G.pdfAnsehen(datei);
    await r.herunterladen();
    expect(A.heruntergeladen.map((x) => x.name)).toEqual([datei.name]);
    const blob = A.blobs.get(A.heruntergeladen[0].href);
    const unten = new Uint8Array(await blob.arrayBuffer());
    expect([...unten], "la pièce descendue est celle que pdf.js a lue").toEqual([...Q.gelesen[0]]);
  });

  it("deux fabrications ne font pas les mêmes octets : c'est pourquoi on descend la pièce vue", async () => {
    const { dok, gabarit } = await checkliste();
    const { dokumentPdfDatenUrl } = await import("../dokument/pdf.js");
    const a = await dokumentPdfDatenUrl(gabarit, dok);
    await new Promise((ok) => setTimeout(ok, 1100));
    const b = await dokumentPdfDatenUrl(gabarit, dok);
    expect(a.data === b.data, "jsPDF date sa pièce à la seconde").toBe(false);
  });
});

// ============================================================
//  30.09.2026 · W5 — LA PART DES HÔTES, CELLE QUE L'EN-TÊTE ANNONÇAIT.
//
//  Un geste livré et jamais passé n'existe pas : c'est le défaut nommé
//  « le déclencheur manquant » (une règle juste que rien n'appelle) et celui
//  du bouton de la Kontrolle, qui « ouvrait une question dont la réponse ne
//  partait nulle part ». Les deux hôtes qui montent `DokumentAnsicht` sont
//  donc mesurés PAR LEUR SOURCE : on ne peut pas monter cinq écrans de la
//  phase C dans jsdom pour une prop, mais on peut exiger qu'elle y soit.
//
//  ET ON MESURE LA PIÈCE, PAS SEULEMENT LE FIL : le geste de l'hôte doit
//  passer par le MÊME `pdfErzeugen` que le téléchargement — sinon « le PDF vu
//  = le PDF téléchargé » serait faux dès la seconde suivante (le cas
//  ci-dessus le prouve : jsPDF date chaque tirage).
// ============================================================
describe("HÔTES · Wortlaut 258 — le geste est CÂBLÉ, et il fabrique la même pièce", () => {
  const lire = async (rel) => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const { dirname, join } = await import("node:path");
    return readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", ...rel.split("/")), "utf8");
  };

  it("PhaseCSchirme porte `ansehenGeste`, et il passe par `pdfErzeugen` comme le téléchargement", async () => {
    const src = await lire("modules/phasec/PhaseCSchirme.jsx");
    expect(src).toMatch(/const ansehenGeste = async \(id\) => \{/);
    expect(src).toMatch(/const \{ plan, datei, gekuerzt \} = await pdfErzeugen\(dok, gab\);\s*\n\s*return \{ \.\.\.\(await pdfAnsehen\(datei\)\), plan, gekuerzt \};/); // R34 : + `gekuerzt`
    // Le refus nommé du contrat, mot pour mot celui du téléchargement.
    expect(src).toContain('if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };');
  });

  it("les DEUX hôtes qui montent DokumentAnsicht passent `onAnsehen` — aucun ne l'oublie", async () => {
    const phasec = await lire("modules/phasec/PhaseCSchirme.jsx");
    // ① la branche DOKUMENT, ② la Kontrolle (par sa prop, qu'elle relaie).
    const posen = phasec.match(/onAnsehen=\{ansehenGeste\}/g) || [];
    expect(posen.length, "chaque hôte de DokumentAnsicht a son fil").toBe(2);
    const kvb = await lire("modules/projekte/components/KontrolleVorbereiten.jsx");
    expect(kvb, "la Kontrolle reçoit la prop").toMatch(/^\s*onAnsehen,\s*$/m);
    expect(kvb, "et elle la RELAIE à DokumentAnsicht").toMatch(/onAnsehen=\{onAnsehen\}/);
  });

  it("TÉMOIN NÉGATIF — une prop inventée n'est trouvée nulle part", async () => {
    const phasec = await lire("modules/phasec/PhaseCSchirme.jsx");
    expect(phasec).not.toMatch(/onDieseGesteGibtEsNicht=/);
  });
});
