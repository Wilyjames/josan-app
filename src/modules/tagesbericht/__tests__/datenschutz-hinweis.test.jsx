// ============================================================
//  TAGESBERICHT · A+2 — le Datenschutzhinweis (Art. 13 DSGVO) dans « Mein Tagesbericht » (fiche TB.2 FICHE 2).
//  ① rendu RÉEL (react-dom/server) :
//     · clé AUS = le rendu d'hier, MÊMES OCTETS (empreinte sha256 du rendu de 34f37f969b : le bouton « Wer liest
//       meinen Bericht? ») — module seul, clé « aus », clé sans module, bande du Ressort, lecture ;
//     · AN + fassung null → la carte, le texte complet, « Verstanden » ; AN + fassung courante → les deux liens ;
//     · refus · nurLesen (la GF dans le lecteur) → ni carte ni « Meine Daten », aucune lecture du Hinweis ;
//     · le texte : texte nu, trous visibles pour la GF, QM et « Tagesbericht · Stand » nommés, aucun nom de personne.
//  ② comportement (moteur miniHooks, sans navigateur) : « Verstanden » → hinweisBestaetigen(1) ; refus du serveur →
//     son message, la carte reste, l'éditeur aussi ; relire la carte ; ouvrir « Meine Daten ».
//  ③ (avant ② : miniHooks remplace React pour la suite du fichier) r2 (verdict k97p) : garde « Angaben vollständig » — clé AN mais Angaben incomplètes (ou pas encore lues) : la case
//     d'hier, MÊMES OCTETS que clé AUS, aucune lecture du Hinweis ; la Fassung effective = le couple (fassung, texte).
//  hooks.js, TagEditor, MeineDaten et la bande sont des doubles. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const D = vi.hoisted(() => ({ hinweis: null, bestaetigen: null, useHinweis: null, useHinweisAngaben: null, angaben: null, bandAn: false, editor: 0 }));
vi.mock("../hooks.js", () => ({
  useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }),
  useHinweis: (...a) => { D.useHinweis(...a); return D.hinweis; },
  // A+2b : les Angaben de la GF (null = rien de rempli : le texte garde ses trous ; hinweis-angaben.test.jsx les remplit)
  // r2 : le double dit les Angaben complètes (la garde de DatenschutzTor laisse passer) ; les VALEURS restent null (le texte
  // garde ses trous : hinweis-angaben.test.jsx les remplit) ; ③ teste la garde elle-même
  useHinweisAngaben: (...a) => { if (D.useHinweisAngaben) D.useHinweisAngaben(...a); return { angaben: D.angaben, laedt: !!D.angabenLaedt, fehler: null, neuLaden: () => {}, schreiben: async () => ({}), laeuft: false }; },
  useTagSpeichern: () => ({ speichern: () => {} }),
}));
vi.mock("../components/TagEditor.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function TagEditor(p) { D.editor += 1; return ce("div", { "data-tageditor": p.datum, "data-nurlesen": String(p.nurLesen) }, "TagEditor"); } };
});
vi.mock("../components/MeineDaten.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function MeineDaten(p) { return ce("section", { "data-meine-daten": p.id }, "MeineDaten"); } };
});
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => true }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER, HINWEIS_TEXT, HINWEIS_TITEL, HINWEIS_FASSUNG, HINWEIS_TEXT_FASSUNG } from "../konstanten.js";
import { DATENSCHUTZ_SCHALTER, MENUE_EINTRAG_STAND } from "../schalter.js";
import { DEMO_KONTEN } from "../demo.js";

const HEUTE = "2026-11-24";
D.bericht = {
  profil_id: "p-demo", standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "f1", name: "Disposition", position: 1 }],
  zuordnungen: [{ funktion_id: "f1", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: "t1", funktion_id: "f1", titel: "Touren planen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [], vertretung_aktiv: [],
};
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const BEIDE = { ...MODUL, [DATENSCHUTZ_SCHALTER]: "an" };
const sha = (x) => createHash("sha256").update(x).digest("hex");
const nurText = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const ABSAETZE = String(HINWEIS_TEXT || "").split(/\n\s*\n/);
// r2 : le serveur rend le couple ; un Hinweis écrit d'avant r2 dans ce banc ({ aktuell, fassung, am }) reçoit la version du
// texte du code (text_aktuell) et, s'il est confirmé, celle du texte confirmé (text) — comme le rendrait 20261125330000 ⑤
const r2 = (h) => (h && typeof h === "object"
  ? { text_aktuell: HINWEIS_TEXT_FASSUNG, text: h.fassung == null ? null : HINWEIS_TEXT_FASSUNG, vollstaendig: true, ...h } : h);
const FASSUNG_TEXT = `${HINWEIS_FASSUNG}.${HINWEIS_TEXT_FASSUNG}`;
const ANGABEN_VOLL = Object.freeze({ felder: null, version: 6, fassung: 1, vollstaendig: true, geaendert_am: "2026-11-24T08:00:00.000Z" });
const hinweisVon = (h, extra = {}) => ({ hinweis: r2(h), laedt: false, fehler: null, neuLaden: () => {}, bestaetigen: (...a) => D.bestaetigen(...a), laeuft: false, bestaetigenFehler: null, ...extra });

// Les empreintes du rendu d'HIER (34f37f969b, avant A+2), mêmes doubles : arrivée (onglet Tag), bande du Ressort, lecture.
const EMPREINTE_AUS = "61ac52af6e295908ab663577cc5e30a8bdd8e93ba922337eb6cfffb02dff491d";
const EMPREINTE_AUS_BAND = "0abbcb96356e8e3347ff0bf3a29b9673d7d69c972eb42f682c3e74b3d9ef76ba";
const EMPREINTE_LESEN = "5527a5ab0075f231ded9c6235129911dde41b5997d3261ddd036b351adf5f034";

beforeEach(() => {
  D.useHinweis = vi.fn(); D.useHinweisAngaben = vi.fn(); D.bestaetigen = vi.fn(async () => ({ aktuell: 1, fassung: 1, am: "2026-11-24T08:00:00.000Z" }));
  D.hinweis = hinweisVon({ aktuell: 1, fassung: null, am: null }); D.bandAn = false; D.editor = 0; D.angaben = ANGABEN_VOLL; D.angabenLaedt = false;
});
afterEach(() => { karte(undefined); });

// ① ------------------------------------------------------------------------------------------------
describe("① rendu réel : clé AUS = mêmes octets ; AN = la carte puis les liens", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const html = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} {...p} />);

  it.each([
    ["sans carte", undefined],
    ["module seul", MODUL],
    ["module, clé « aus »", { ...MODUL, [DATENSCHUTZ_SCHALTER]: "aus" }],
    ["clé « an » sans module", { [DATENSCHUTZ_SCHALTER]: "an" }],
  ])("clé AUS identique (%s) : le rendu d'hier, mêmes octets, « Wer liest meinen Bericht? », aucune lecture du Hinweis", (_n, k) => {
    karte(k);
    const h = html();
    expect(sha(h)).toBe(EMPREINTE_AUS);
    expect(h).toContain(">Wer liest meinen Bericht?</button>");
    expect(h).not.toContain(HINWEIS_TITEL);
    expect(D.useHinweis).not.toHaveBeenCalled();
    // A+2b : sans la clé datenschutz, les Angaben de la GF ne sont ni lues ni rendues (invariant : mêmes octets, aucune requête)
    expect(D.useHinweisAngaben).not.toHaveBeenCalled();
  });

  it("clé AUS identique, bande du Ressort et lecture (nurLesen) : mêmes octets qu'hier", () => {
    karte(MODUL);
    D.bandAn = true;
    expect(sha(html())).toBe(EMPREINTE_AUS_BAND);
    D.bandAn = false;
    expect(sha(html({ profil: "p-ben", nurLesen: true, bandMelden: false }))).toBe(EMPREINTE_LESEN);
  });

  it("refus · nurLesen (la GF dans le lecteur), clé AN : ni carte ni « Meine Daten » — le rendu de lecture d'hier", () => {
    karte(BEIDE);
    const h = html({ profil: "p-ben", nurLesen: true, bandMelden: false });
    expect(sha(h)).toBe(EMPREINTE_LESEN);
    expect(h).not.toContain(HINWEIS_TITEL);
    expect(h).not.toContain("Meine Daten");
    expect(h).not.toContain("Wer liest meinen Bericht?");
    expect(D.useHinweis).not.toHaveBeenCalled();
  });

  it("AN + fassung null → la carte à la place du bouton : titre, Fassung, le texte COMPLET, un seul bouton « Verstanden » ; l'éditeur reste", () => {
    karte(BEIDE);
    const h = html();
    const t = nurText(h);
    expect(h).toContain('class="tb-datenschutz"');
    expect(t).toContain(`${HINWEIS_TITEL} (Fassung ${FASSUNG_TEXT})`);
    for (const a of ABSAETZE) expect(t).toContain(a.replace(/\s+/g, " "));
    expect((h.match(/<button[^>]*>Verstanden<\/button>/g) || []).length).toBe(1);
    expect(h).not.toContain("Wer liest meinen Bericht?");
    expect(h).not.toContain(">Meine Daten<");
    expect(h).toContain('data-tageditor="2026-11-24"');
    expect(h.indexOf('class="tb-datenschutz"')).toBeLessThan(h.indexOf("data-tageditor"));   // au-dessus, jamais par-dessus
    expect(D.useHinweis).toHaveBeenCalledWith({ an: true });
  });

  it("AN + Fassung plus vieille (0, ou serveur plus neuf que la Fassung lue) → la carte revient", () => {
    karte(BEIDE);
    D.hinweis = hinweisVon({ aktuell: 1, fassung: 0, am: "2026-01-01T00:00:00Z" });
    expect(html()).toContain(">Verstanden</button>");
    D.hinweis = hinweisVon({ aktuell: 2, fassung: 1, am: "2026-01-01T00:00:00Z" });
    expect(html()).toContain(">Verstanden</button>");
  });

  it("r2 · Fassung effective = le couple : la version du texte seule plus neuve (serveur), ou absente (confirmé avant r2) → la carte revient", () => {
    karte(BEIDE);
    D.hinweis = hinweisVon({ aktuell: 1, fassung: 1, text: HINWEIS_TEXT_FASSUNG, text_aktuell: HINWEIS_TEXT_FASSUNG + 1, am: "2026-11-20T08:00:00Z" });
    expect(html()).toContain(">Verstanden</button>");
    D.hinweis = hinweisVon({ aktuell: 1, fassung: 1, text: null, am: "2026-11-20T08:00:00Z" });
    expect(html()).toContain(">Verstanden</button>");
    D.hinweis = hinweisVon({ aktuell: 1, fassung: 1, text: HINWEIS_TEXT_FASSUNG, am: "2026-11-20T08:00:00Z" });
    expect(html()).not.toContain("Verstanden");
  });

  it("AN + fassung courante → les liens seulement : « Datenschutzhinweis » · « Meine Daten » (44 px : button.tb-hinweis)", () => {
    karte(BEIDE);
    D.hinweis = hinweisVon({ aktuell: 1, fassung: 1, am: "2026-11-20T08:00:00Z" });
    const h = html();
    expect(h).not.toContain('class="tb-datenschutz"');
    expect(h).not.toContain("Verstanden");
    expect(h).not.toContain("Wer liest meinen Bericht?");
    const links = [...h.matchAll(/<button type="button" class="tb-hinweis" data-anker="tagesbericht\.datenschutz\.(lesen|daten)"[^>]*>([^<]+)<\/button>/g)];
    expect(links.map((m) => m[2])).toEqual(["Datenschutzhinweis", "Meine Daten"]);
    expect(h).not.toContain("MeineDaten");   // replié
  });

  it("refus · le Hinweis ne se lit pas (42501, réseau) : le message du serveur, les liens restent, l'éditeur aussi", () => {
    karte(BEIDE);
    D.hinweis = hinweisVon(null, { fehler: { fehler: "Datenschutz-Funktionen sind ausgeschaltet", code: "42501" } });
    const h = html();
    expect(h).toContain('<p class="tb-fehler" role="alert">Datenschutz-Funktionen sind ausgeschaltet</p>');
    expect(h).toContain(">Datenschutzhinweis</button>");
    expect(h).toContain("data-tageditor");
  });

  it("le texte : TEXTE NU (aucune balise), trous visibles pour la GF, QM et « Tagesbericht · Stand » nommés", () => {
    expect(HINWEIS_TEXT).not.toMatch(/<[a-z/!]/i);
    const trous = HINWEIS_TEXT.match(/\[[^\]]+\]/g) || [];
    expect(trous.length).toBe(4);
    for (const t of trous) expect(t).toMatch(/Geschäftsführung/);
    expect(trous.filter((t) => /einzutragen/.test(t))).toHaveLength(3);
    expect(HINWEIS_TEXT).toMatch(/Verantwortlich: \[/);
    expect(HINWEIS_TEXT).toMatch(/Art\. 28 DSGVO — von der Geschäftsführung einzutragen\]/);
    expect(ABSAETZE.at(-1)).toMatch(/^\[Unterschrift der Geschäftsführung/);
    expect(HINWEIS_TEXT).toContain("Qualitätsmanagement");
    expect(HINWEIS_TEXT).toContain(`„${MENUE_EINTRAG_STAND}“`);
    expect(HINWEIS_TEXT).toContain("Die Stunden gehen in keine Lohnabrechnung.");
    // le rendu ne passe pas par du HTML brut
    const quelle = readFileSync(fileURLToPath(new URL("../components/DatenschutzHinweis.jsx", import.meta.url)), "utf8");
    expect(quelle).not.toMatch(/dangerouslySetInnerHTML|innerHTML/);
  });

  it("le texte ne contient aucun nom de personne (aucune entrée des comptes de démo)", () => {
    karte(BEIDE);
    const h = html();
    // un nom = une SOUS-CHAÎNE (verdict k97p, NIT1 : le mot entier laissait passer un génitif « <Prénom>s Liste ») ;
    // seuls les mots de la liste NOMMÉE d'exemptions sont retirés d'abord (Textfassung 2 dit « Benachrichtigungen »,
    // qui n'est pas le prénom « Ben » d'un compte de démo)
    const AUSNAHMEN = Object.freeze(["Benachrichtigungen"]);
    const ohneAusnahmen = (t) => AUSNAHMEN.reduce((s, w) => s.split(w).join(" "), t);
    for (const z of ["Ben", "x Ben y", "(Ben)", "„Ben“", "an Ben.", "Bens Liste", "Bens", "ben.bauer@demo.invalid"]) {
      expect(ohneAusnahmen(z), z).toContain(z.includes("@") ? z : "Ben");
    }
    expect(ohneAusnahmen("Benachrichtigungen"), "l'exemption nommée").not.toContain("Ben");
    expect(ohneAusnahmen("Benachrichtigungen und Bens Liste"), "l'exemption ne couvre que son mot").toContain("Ben");
    for (const k of DEMO_KONTEN) {
      for (const teil of [k.name, ...k.name.split(" "), k.email, k.email.split("@")[0]]) {
        expect(ohneAusnahmen(HINWEIS_TEXT), teil).not.toContain(teil);
        expect(ohneAusnahmen(nurText(h).replace(/Mein Tagesbericht/g, "")), teil).not.toContain(teil);
      }
    }
  });
});

// ③ ------------------------------------------------------------------------------------------------
describe("③ r2 · garde « Angaben vollständig » (verdict k97p) : clé AN, Angaben incomplètes → la case d'hier, mêmes octets", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const { faelligFuer, textFassungVon } = await import("../components/DatenschutzHinweis.jsx");
  const html = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} {...p} />);

  it.each([
    ["rien de rempli (aucune ligne)", { felder: null, version: 0, fassung: 1, vollstaendig: false, geaendert_am: null }],
    ["cinq sur six", { felder: null, version: 5, fassung: 1, vollstaendig: false, geaendert_am: "2026-11-24T08:00:00.000Z" }],
    ["pas encore lues, ou illisibles (serveur sans 20261125330000)", null],
    ["réponse sans le champ", { felder: null, version: 3, fassung: 1 }],
  ])("clé AN, %s : « Wer liest meinen Bericht? », le rendu de la clé AUS au bit près, le Hinweis non lu", (_n, angaben) => {
    karte(BEIDE);
    D.angaben = angaben;
    const h = html();
    expect(sha(h)).toBe(EMPREINTE_AUS);
    expect(h).toContain(">Wer liest meinen Bericht?</button>");
    expect(h).not.toContain(HINWEIS_TITEL);
    expect(h).not.toContain("Verstanden");
    expect(D.useHinweis, "la carte n'est pas montée : le Hinweis n'est pas lu").not.toHaveBeenCalled();
    expect(D.useHinweisAngaben).toHaveBeenCalledWith({ an: true });
    D.bandAn = true;
    expect(sha(html()), "bande du Ressort : mêmes octets").toBe(EMPREINTE_AUS_BAND);
  });

  it("clé AN, lecture (nurLesen) : la garde ne lit rien, le rendu de lecture d'hier", () => {
    karte(BEIDE);
    D.angaben = { felder: null, version: 0, fassung: 1, vollstaendig: false, geaendert_am: null };
    expect(sha(html({ profil: "p-ben", nurLesen: true, bandMelden: false }))).toBe(EMPREINTE_LESEN);
    expect(D.useHinweisAngaben).not.toHaveBeenCalled();
  });

  it("clé AN, les six remplies (vollstaendig) : la carte, à la place de la case", () => {
    karte(BEIDE);
    D.angaben = ANGABEN_VOLL;
    const h = html();
    expect(h).toContain('class="tb-datenschutz"');
    expect(h).not.toContain("Wer liest meinen Bericht?");
    expect(D.useHinweis).toHaveBeenCalledWith({ an: true });
  });

  // A+2b r4 (verdict TB.2, concept v7) : le Tor et les Angaben ne vivent que sous la clé datenschutz
  it("r4 · clé an + Angaben complètes → la carte nouvelle ; clé an + Angaben incomplètes → pas de carte", () => {
    karte(BEIDE);
    D.angaben = ANGABEN_VOLL;
    const voll = html();
    expect(voll).toContain('class="tb-datenschutz"');
    expect(voll).toContain(HINWEIS_TITEL);
    expect(voll).not.toContain("Wer liest meinen Bericht?");
    D.angaben = { ...ANGABEN_VOLL, vollstaendig: false };
    const halb = html();
    expect(halb).not.toContain('class="tb-datenschutz"');
    expect(halb).not.toContain(HINWEIS_TITEL);
    expect(sha(halb)).toBe(EMPREINTE_AUS);
  });
  it("r4 · clé datenschutz AUS, Angaben pourtant complètes → pas de carte, l'écran d'hier au bit près, aucune lecture des Angaben ni du Hinweis", () => {
    for (const k of [MODUL, { ...MODUL, [DATENSCHUTZ_SCHALTER]: "aus" }]) {
      karte(k);
      D.angaben = ANGABEN_VOLL;
      const h = html();
      expect(sha(h), JSON.stringify(k)).toBe(EMPREINTE_AUS);
      expect(h).not.toContain('class="tb-datenschutz"');
    }
    expect(D.useHinweisAngaben).not.toHaveBeenCalled();
    expect(D.useHinweis).not.toHaveBeenCalled();
  });

  it("faelligFuer : le couple — fassung OU texte plus vieux, ou absent → due ; le même couple → pas due", () => {
    expect(faelligFuer({ fassung: 1, text: 1 }, 1, 1)).toBe(false);
    expect(faelligFuer({ fassung: 1, text: 1 }, 2, 1), "la fassung en base monte").toBe(true);
    expect(faelligFuer({ fassung: 1, text: 1 }, 1, 2), "la version du texte monte").toBe(true);
    expect(faelligFuer({ fassung: 1, text: null }, 1, 1), "confirmé avant r2").toBe(true);
    expect(faelligFuer({ fassung: null, text: null }, 1, 1)).toBe(true);
    expect(faelligFuer(null, 1, 1)).toBe(false);
    expect(textFassungVon(null)).toBe(HINWEIS_TEXT_FASSUNG);
    expect(textFassungVon({ text_aktuell: HINWEIS_TEXT_FASSUNG + 3 }), "le serveur plus neuf que ce client").toBe(HINWEIS_TEXT_FASSUNG + 3);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: DatenschutzHinweis } = await import("../components/DatenschutzHinweis.jsx");
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const anker = (b, a) => finden(b, "data-anker", a)[0];
  beforeEach(() => { zuruecksetzen(); });

  it("« Verstanden » appelle hinweisBestaetigen(HINWEIS_FASSUNG, HINWEIS_TEXT_FASSUNG) ; la réponse acceptée → les liens", async () => {
    const e = <DatenschutzHinweis />;
    let b = await rendern(e, R);
    expect(text(anker(b, "tagesbericht.datenschutz.verstanden"))).toBe("Verstanden");
    anker(b, "tagesbericht.datenschutz.verstanden").props.onClick(); await ruhe();
    expect(D.bestaetigen).toHaveBeenCalledTimes(1);
    expect(D.bestaetigen, "r2 : le couple (fassung, version du texte du code)").toHaveBeenCalledWith(HINWEIS_FASSUNG, HINWEIS_TEXT_FASSUNG);
    D.hinweis = hinweisVon({ aktuell: 1, fassung: 1, am: "2026-11-24T08:00:00.000Z" });   // le cache posé par useHinweis
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.datenschutz.karte")).toBeUndefined();
    expect(text(anker(b, "tagesbericht.datenschutz.links"))).toBe("DatenschutzhinweisMeine Daten");
  });

  it("refus · « Verstanden » refusé (22023 Fassung périmée) : le message du serveur tel quel, la carte reste", async () => {
    D.bestaetigen = vi.fn(async () => ({ fehler: "Veraltete Fassung des Datenschutzhinweises — bitte neu laden", code: "22023" }));
    const e = <DatenschutzHinweis />;
    let b = await rendern(e, R);
    anker(b, "tagesbericht.datenschutz.verstanden").props.onClick(); await ruhe();
    b = await rendern(e, R);
    expect(text(finden(b, "role", "alert")[0])).toBe("Veraltete Fassung des Datenschutzhinweises — bitte neu laden");
    expect(anker(b, "tagesbericht.datenschutz.verstanden")).toBeTruthy();
  });

  it("r3 (k97p A2) · « Verstanden » envoie la Fassung du texte AFFICHÉ (angaben.fassung), pas le max avec le Hinweis", async () => {
    D.hinweis = hinweisVon({ aktuell: 2, fassung: 1, am: "2026-11-20T08:00:00Z" });   // le Hinweis plus frais que les Angaben
    D.angaben = { ...ANGABEN_VOLL, fassung: 1 };
    const e = <DatenschutzHinweis />;
    const b = await rendern(e, R);
    expect(text(anker(b, "tagesbericht.datenschutz.karte"))).toContain(`Fassung 1.${HINWEIS_TEXT_FASSUNG}`);
    anker(b, "tagesbericht.datenschutz.verstanden").props.onClick(); await ruhe();
    expect(D.bestaetigen).toHaveBeenCalledWith(1, HINWEIS_TEXT_FASSUNG);
    expect(D.bestaetigen).not.toHaveBeenCalledWith(2, expect.anything());
  });

  it("r3 (k97p A5) · « Verstanden » désactivé dit son motif en texte visible sous le bouton (aria-describedby)", async () => {
    const e = <DatenschutzHinweis />;
    for (const [setzen, motif] of [
      [() => { D.hinweis = hinweisVon({ aktuell: 1, fassung: null, am: null }, { laeuft: true }); }, "Wird gespeichert …"],
      [() => { D.angabenLaedt = true; }, "Der Hinweistext wird geladen …"],
      [() => { D.angaben = { ...ANGABEN_VOLL, fassung: null }; }, "Der Hinweistext konnte nicht geladen werden – bitte die Seite neu laden."],
    ]) {
      D.hinweis = hinweisVon({ aktuell: 1, fassung: null, am: null }); D.angaben = ANGABEN_VOLL; D.angabenLaedt = false;
      setzen();
      const b = await rendern(e, R);
      const k = anker(b, "tagesbericht.datenschutz.verstanden");
      expect(k.props.disabled, motif).toBe(true);
      const g = anker(b, "tagesbericht.datenschutz.verstanden-grund");
      expect(g, motif).toBeTruthy();
      expect(text(g)).toBe(motif);
      expect(k.props["aria-describedby"]).toBe(g.props.id);
      expect(k.props.title).toBe(motif);
    }
    D.hinweis = hinweisVon({ aktuell: 1, fassung: null, am: null }); D.angaben = ANGABEN_VOLL; D.angabenLaedt = false;
    const b = await rendern(e, R);
    expect(anker(b, "tagesbericht.datenschutz.verstanden").props.disabled, "actif : aucun motif").toBe(false);
    expect(anker(b, "tagesbericht.datenschutz.verstanden-grund")).toBeUndefined();
  });

  it("relire : « Datenschutzhinweis » rouvre la carte (avec « Schließen », sans « Verstanden ») ; « Schließen » → les liens", async () => {
    D.hinweis = hinweisVon({ aktuell: 1, fassung: 1, am: "2026-11-20T08:00:00Z" });
    const e = <DatenschutzHinweis />;
    let b = await rendern(e, R);
    anker(b, "tagesbericht.datenschutz.lesen").props.onClick();
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.datenschutz.karte")).toBeTruthy();
    expect(anker(b, "tagesbericht.datenschutz.verstanden")).toBeUndefined();
    expect(text(anker(b, "tagesbericht.datenschutz.karte"))).toContain(ABSAETZE[0].slice(0, 30));
    anker(b, "tagesbericht.datenschutz.schliessen").props.onClick();
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.datenschutz.karte")).toBeUndefined();
    expect(D.bestaetigen).not.toHaveBeenCalled();
  });

  it("« Meine Daten » s'ouvre et se ferme (aria-expanded)", async () => {
    D.hinweis = hinweisVon({ aktuell: 1, fassung: 1, am: "2026-11-20T08:00:00Z" });
    const e = <DatenschutzHinweis />;
    let b = await rendern(e, R);
    expect(anker(b, "tagesbericht.datenschutz.daten").props["aria-expanded"]).toBe(false);
    anker(b, "tagesbericht.datenschutz.daten").props.onClick();
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.datenschutz.daten").props["aria-expanded"]).toBe(true);
    expect(finden(b, "data-meine-daten")).toHaveLength(1);
    anker(b, "tagesbericht.datenschutz.daten").props.onClick();
    b = await rendern(e, R);
    expect(finden(b, "data-meine-daten")).toHaveLength(0);
  });
});

