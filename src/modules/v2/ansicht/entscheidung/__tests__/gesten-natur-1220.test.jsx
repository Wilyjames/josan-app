// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN · C3 (20.12.2026, RESTE-CONCEPT 14-10, concept 14.1 l. 1008) — banc de la nature des gestes et de la
//  confirmation avant l'ordre. Clé concept:v2_gesten_natur_1220.
//   ① clé AUS : même rendu (renderToStaticMarkup ET arbre du mini-rendu après lecture des dossiers) que la clé ABSENTE, calculés
//      dans ce même processus ; même nombre d'appels des services ; « Wählen » d'un clic donne l'ordre comme avant (un appel de la
//      main, mêmes arguments) ; services de l'écran identiques (toBe) ;
//   ② AN : nature lue dans le registre (jamais inventée), « Art nicht festgelegt » pour un geste inconnu ou dont le plafond dépend du
//      cas ; Nicht umkehrbar / Zustimmungspflichtig / nicht festgelegt : JAMAIS d'ordre sans la case ET « Verbindlich ausführen » ;
//      Umkehrbar : « Bestätigen » ; Vorbereitend : un clic ; « Abbrechen » : aucun ordre ; la confirmation donne EXACTEMENT l'appel d'AUS ;
//   ③ règles d'écran et de fichiers (hôte 175 lignes, aucune écriture neuve, aucun import de paie).
//  Serveur simulé, données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { gesteRegistrieren, gestenAlle, _bancGestenLeeren } from "../../../../../lib/vernetzung/gesten.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { OP_ARTEN } from "../../../dossier/entscheidung.js";
import { ANLEGEN_SCHALTER } from "../schalter.js";
import { EntscheidungAnlegen, ECHTE_DIENSTE } from "../EntscheidungAnlegen.jsx";
import { NATUR_SCHALTER, naturAn, gesteNatur, natur, mitNatur, NATUR_TEXT, OFFEN } from "../../../dossier/gestenNatur1220.js";

const DIR = "src/modules/v2/ansicht/entscheidung";
const BASIS = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER];
const karte = (...an) => (k) => an.includes(k);
const AUS_KARTEN = [karte(...BASIS), (k) => (k === NATUR_SCHALTER ? "an" : BASIS.includes(k)), (k) => (k === NATUR_SCHALTER ? "aus" : BASIS.includes(k)),
  (k) => { if (k === NATUR_SCHALTER) throw new Error("x"); return BASIS.includes(k); }];
const NATUR_WORTE = /Vorbereitend|Umkehrbar|Zustimmungspflichtig|Nicht umkehrbar|Art nicht festgelegt|Verbindlich ausführen|Bestätigen|Ich habe die Art/;

/** Serveur simulé des dossiers (speichern, lesen, entscheiden). */
function server() {
  const dossiers = new Map();
  const zeile = (d) => ({ ...d, optionen: d.optionen.map((o) => ({ ...o })) });
  const rpc = vi.fn(async (name, a) => {
    if (name === "zwilling_entscheidung_speichern") {
      if (!dossiers.has(a.p_id)) dossiers.set(a.p_id, { id: a.p_id, objekt: a.p_objekt, diagnose: a.p_diagnose, mandat: a.p_mandat, optionen: a.p_optionen, phase: "gespeichert" });
      return zeile(dossiers.get(a.p_id));
    }
    if (name === "zwilling_entscheidungen_lesen") return [...dossiers.values()].filter((d) => !a.p_id || d.id === a.p_id).map(zeile);
    const d = dossiers.get(a.p_id);
    if (!d) return { fehler: true, code: "22023" };
    if (name === "zwilling_entscheidung_entscheiden") { Object.assign(d, { phase: "entschieden", gewaehlt: a.p_option, effekt: a.p_effekt }); return zeile(d); }
    return { fehler: true, code: "42883" };
  });
  return { dossiers, rpc };
}
let S;
/** Services comptés : chaque appel est noté (nom). La main rend un Vorschlag (effet sans écriture réelle). */
function dienste() {
  const zaehler = { rpc: 0, gesten: 0, lesung: 0, handeln: 0, nein: 0 };
  const handeln = vi.fn(async (a) => { zaehler.handeln++; return { lief: true, effekt: "vorschlag", auftrag: { id: "auftrag-1", schluessel: a.schluessel } }; });
  return { zaehler, handeln, d: { rpc: async (n, a) => { zaehler.rpc++; return S.rpc(n, a); }, gesten: () => { zaehler.gesten++; return gestenAlle(); },
    handeln, nein: async () => { zaehler.nein++; return { lief: false }; }, lesung: async () => { zaehler.lesung++; return null; },
    jetzt: () => Date.UTC(2026, 11, 20, 9, 30), buero: () => true, bueroProfile: [] } };
}
const GESTEN = [
  { id: "e.erinnern", ablauf: "D9.e.zeuge", text: "Erinnerung senden", entwurf: () => ({}), ausfuehren: async () => ({}) },                                         // unumkehrbar
  { id: "e.umplanen", ablauf: "D9.e.zeuge", text: "Umplanen", entwurf: () => ({}), ausfuehren: async () => ({}), rueckgaengig: async () => ({}) },               // umkehrbar
  { id: "e.vorschlag", ablauf: "D9.e.zeuge", text: "Vorschlag machen", entwurf: () => ({}) },                                                                  // vorbereitend
  { id: "e.unterschrift", ablauf: "D9.e.zeuge", text: "Unterschrift holen", entwurf: () => ({}), ausfuehren: async () => ({}), rueckgaengig: async () => ({}), deckel: 1, deckelGrund: "Unterschrift" },   // zustimmungspflichtig
  { id: "e.fall", ablauf: "D9.e.zeuge", text: "Je nach Fall", entwurf: () => ({}), ausfuehren: async () => ({}), rueckgaengig: async () => ({}), deckelFuer: () => 4 },   // nicht festgelegt
];
beforeEach(() => { S = server(); _bancGestenLeeren(); for (const g of GESTEN) gesteRegistrieren(g); });
afterEach(() => { abbauen(); _bancGestenLeeren(); });

async function bildschirm(k, dd) {
  const el = createElement(EntscheidungAnlegen, { dienste: dd, karte: k });
  zeichnen(el); await ruhe(); await ruhe();
  const r = { el, z: zeichnen(el) };
  r.neu = () => { r.z = zeichnen(el); return r.z; };
  r.knopf = (pred) => r.z.finde((x) => x.tag === "button" && pred(x, r.z.text(x)));
  r.feld = (name) => r.z.finde((x) => x.tag === "input" && x.props["data-feld"] === name)[0];
  return r;
}
async function anlegen(r, objekt, optionen) {
  r.feld("objekt").props.onChange({ target: { value: objekt } }); r.neu();
  for (const [i, [name, geste]] of optionen.entries()) {
    if (i >= 2) { r.knopf((_, t) => t === "Option hinzufügen")[0].props.onClick(); r.neu(); }
    r.feld(`option-${i}`).props.onChange({ target: { value: name } }); r.neu();
    if (geste) { r.z.finde((x) => x.tag === "button" && x.props["data-geste-wahl"] === geste)[i].props.onClick(); r.neu(); }
  }
  await r.knopf((x) => x.props["data-v2a"] === "speichern")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
}
/** L'arbre du mini-rendu, sérialisé (balises, attributs hors fonctions, textes). */
const baum = (z) => JSON.stringify(z.alle.map((k) => [k.tag, Object.fromEntries(Object.entries(k.props).filter(([n, v]) => n !== "children" && typeof v !== "function")), z.text(k)]));
const OPTIONEN = [["Erinnern", "e.erinnern"], ["Umplanen", "e.umplanen"], ["Vorschlagen", "e.vorschlag"], ["Unterschrift", "e.unterschrift"], ["Fall", "e.fall"]];
/** Le parcours complet sur une carte : anlegen, puis « Wählen » de l'option `wahl` d'un seul clic. */
async function parcours(k, wahl = "Erinnern") {
  abbauen(); S = server();
  const x = dienste(); const r = await bildschirm(k, x.d);
  const leer = { ssr: renderToStaticMarkup(createElement(EntscheidungAnlegen, { dienste: x.d, karte: k })), baum: baum(r.z) };
  await anlegen(r, "Baustelle B-7: Fahrer fehlt", OPTIONEN);
  const voll = baum(r.z); const zaehlerVor = { ...x.zaehler };
  const k1 = r.knopf((b) => b.props["data-v2a"] === "waehlen" && r.z.text(b).startsWith(`Wählen: ${wahl}`))[0];
  await k1.props.onClick(); await ruhe(); await ruhe(); r.neu();
  return { x, r, leer, voll, zaehlerVor, nach: baum(r.z) };
}

describe("① clé AUS : à l'octet, mêmes appels", () => {
  it("naturAn : faux sans carte, « an » en texte, « aus », carte qui lève ; vrai seulement pour true", () => {
    expect(naturAn(() => undefined)).toBe(false); expect(naturAn(() => "an")).toBe(false); expect(naturAn(() => "aus")).toBe(false);
    expect(naturAn(() => { throw new Error("x"); })).toBe(false); expect(naturAn()).toBe(false);
    expect(naturAn(karte(NATUR_SCHALTER))).toBe(true);
  });
  it("rendu statique, arbre vide puis plein, arbre après « Wählen », appels : clé AUS (3 formes) = clé absente", async () => {
    const ref = await parcours(AUS_KARTEN[0]);
    expect(ref.leer.ssr.length).toBeGreaterThan(0);
    expect(ref.voll).toMatch(/Wählen: Erinnern/);
    expect(ref.x.handeln).toHaveBeenCalledTimes(1);                                    // un clic = un ordre, comme avant
    for (const k of AUS_KARTEN.slice(1)) {
      const a = await parcours(k);
      expect(a.leer.ssr).toBe(ref.leer.ssr); expect(a.leer.baum).toBe(ref.leer.baum);
      expect(a.voll).toBe(ref.voll); expect(a.nach).toBe(ref.nach);
      expect(a.zaehlerVor).toEqual(ref.zaehlerVor); expect(a.x.zaehler).toEqual(ref.x.zaehler);   // 0 appel de plus
      expect(JSON.stringify(a.x.handeln.mock.calls)).toBe(JSON.stringify(ref.x.handeln.mock.calls));
    }
    expect(ref.leer.ssr + ref.voll).not.toMatch(NATUR_WORTE);
  });
  it("les services réels de l'écran sont les mêmes objets (identité) ; gesten passe toujours par gestenAlle", () => {
    expect(Object.keys(ECHTE_DIENSTE)).toEqual(["rpc", "gesten", "handeln", "nein", "lesung", "jetzt", "buero", "bueroProfile"]);
    expect(Object.isFrozen(ECHTE_DIENSTE)).toBe(true);
    expect(ECHTE_DIENSTE.gesten().map((g) => g.id)).toEqual(gestenAlle().map((g) => g.id));
  });
});

describe("② clé AN : la nature lue, la confirmation avant l'ordre", () => {
  const AN = karte(...BASIS, NATUR_SCHALTER);
  it("nature lue dans le registre ; inconnu ou dépendant du cas → « Art nicht festgelegt » (confirmation la plus stricte)", () => {
    const n = (id) => natur(id, gestenAlle());
    expect([n("e.vorschlag").art, n("e.umplanen").art, n("e.unterschrift").art, n("e.erinnern").art, n("e.fall").art, n("x.weg").art, n(null).art])
      .toEqual(["vorbereitend", "umkehrbar", "zustimmungspflichtig", "unumkehrbar", OFFEN, OFFEN, OFFEN]);
    expect([n("e.vorschlag").bestaetigung, n("e.umplanen").bestaetigung, n("e.unterschrift").bestaetigung, n("e.erinnern").bestaetigung, n("e.fall").bestaetigung, n("x.weg").bestaetigung])
      .toEqual([0, 1, 2, 2, 2, 2]);
    expect(n("x.weg").text).toBe("Art nicht festgelegt");
    for (const a of ["vorbereitend", "umkehrbar", "zustimmungspflichtig", "unumkehrbar"]) expect(OP_ARTEN).toContain(a);   // les 4 natures du dossier
    expect(Object.keys(NATUR_TEXT).sort()).toEqual([...OP_ARTEN, OFFEN].sort());
    // règle du dossier : geld / Lexoffice → zustimmungspflichtig (sauf unumkehrbar)
    expect(gesteNatur({ id: "geld.rechnung", text: "x", ausfuehren: () => 1, rueckgaengig: () => 1 }).art).toBe("zustimmungspflichtig");
    expect(gesteNatur({ id: "geld.rechnung", text: "x", ausfuehren: () => 1 }).art).toBe("unumkehrbar");
    expect(gesteNatur({ id: "a", ablauf: "V.lexoffice", text: "x" }).art).toBe("zustimmungspflichtig");
    expect(gesteNatur({ id: "a", text: "x", ausfuehren: () => 1, rueckgaengig: () => 1, deckel: 4 }).art).toBe("umkehrbar");
    expect(gesteNatur({ text: "sans id" }).art).toBe(OFFEN); expect(gesteNatur("x").art).toBe(OFFEN);
    expect(Object.isFrozen(gesteNatur(null))).toBe(true);
    expect(mitNatur("Erinnerung senden", "e.erinnern", gestenAlle())).toBe("Erinnerung senden · Nicht umkehrbar");
  });
  it("formulaire et dossiers ouverts : chaque geste dit sa nature", async () => {
    const x = dienste(); const r = await bildschirm(AN, x.d);
    const t = r.z.allesText();
    for (const s of ["Erinnerung senden · Nicht umkehrbar", "Umplanen · Umkehrbar", "Vorschlag machen · Vorbereitend", "Unterschrift holen · Zustimmungspflichtig", "Je nach Fall · Art nicht festgelegt"]) expect(t).toContain(s);
    await anlegen(r, "Baustelle B-7: Fahrer fehlt", OPTIONEN);
    const w = r.knopf((b) => b.props["data-v2a"] === "waehlen").map((b) => [r.z.text(b), b.props["data-natur"]]);
    expect(w).toEqual([["Wählen: Erinnern · Nicht umkehrbar", "unumkehrbar"], ["Wählen: Umplanen · Umkehrbar", "umkehrbar"], ["Wählen: Vorschlagen · Vorbereitend", "vorbereitend"],
      ["Wählen: Unterschrift · Zustimmungspflichtig", "zustimmungspflichtig"], ["Wählen: Fall · Art nicht festgelegt", OFFEN]]);
    expect(r.z.allesText()).toContain("Erinnern (Erinnerung senden · Nicht umkehrbar)");
  });
  for (const [option, art] of [["Erinnern", "unumkehrbar"], ["Unterschrift", "zustimmungspflichtig"], ["Fall", OFFEN]]) {
    it(`${art} : aucun ordre sans la case ET « Verbindlich ausführen » ; puis EXACTEMENT l'appel d'AUS`, async () => {
      const ref = await parcours(karte(...BASIS), option);                              // AUS : un clic = l'ordre
      const a = await parcours(AN, option);
      expect(a.x.handeln).not.toHaveBeenCalled();                                    // le clic n'a fait qu'ouvrir la confirmation
      const r = a.r;
      expect(r.z.finde((k) => k.props["data-v2a"] === "bestaetigen")[0].props["data-natur"]).toBe(art);
      const go = () => r.knopf((b) => b.props["data-v2a"] === "bestaetigt")[0];
      expect(r.z.text(go())).toBe("Verbindlich ausführen"); expect(go().props.disabled).toBe(true);
      expect(go().props.onClick).toBeTypeOf("function");
      // la case décochée → toujours rien (le bouton désactivé n'est pas cliquable : on vérifie qu'aucun ordre n'est parti)
      const box = () => r.z.finde((k) => k.tag === "input" && k.props["data-v2a"] === "gesehen")[0];
      expect(box().props.type).toBe("checkbox"); expect(box().props.checked).toBe(false);
      box().props.onChange({ target: { checked: true } }); r.neu();
      expect(go().props.disabled).toBe(false); expect(a.x.handeln).not.toHaveBeenCalled();
      await go().props.onClick(); await ruhe(); await ruhe(); r.neu();
      expect(a.x.handeln).toHaveBeenCalledTimes(1);
      expect(JSON.stringify(a.x.handeln.mock.calls)).toBe(JSON.stringify(ref.x.handeln.mock.calls));
      const ohneGesten = (z) => { const c = { ...z }; delete c.gesten; return c; };   // AN lit le registre pour la nature (gesten), rien d'autre
      expect(ohneGesten(a.x.zaehler)).toEqual(ohneGesten(ref.x.zaehler));
    });
  }
  it("umkehrbar : « Bestätigen » (sans case) ; vorbereitend : un clic ; « Abbrechen » : aucun ordre", async () => {
    const u = await parcours(AN, "Umplanen");
    expect(u.x.handeln).not.toHaveBeenCalled();
    expect(u.r.z.finde((k) => k.props["data-v2a"] === "gesehen")).toHaveLength(0);
    const ab = u.r.knopf((b) => b.props["data-v2a"] === "abbrechen")[0];
    ab.props.onClick(); u.r.neu();
    expect(u.r.z.finde((k) => k.props["data-v2a"] === "bestaetigen")).toHaveLength(0); expect(u.x.handeln).not.toHaveBeenCalled();
    u.r.knopf((b) => b.props["data-v2a"] === "waehlen" && u.r.z.text(b).startsWith("Wählen: Umplanen"))[0].props.onClick(); u.r.neu();
    const b = u.r.knopf((x) => x.props["data-v2a"] === "bestaetigt")[0];
    expect(u.r.z.text(b)).toBe("Bestätigen"); expect(b.props.disabled).toBe(false);
    await b.props.onClick(); await ruhe(); await ruhe();
    expect(u.x.handeln).toHaveBeenCalledTimes(1);
    const ref = await parcours(karte(...BASIS), "Vorschlagen");
    const v = await parcours(AN, "Vorschlagen");
    expect(v.x.handeln).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(v.x.handeln.mock.calls)).toBe(JSON.stringify(ref.x.handeln.mock.calls));
  });
  it("un geste disparu du registre après l'enregistrement : « Art nicht festgelegt », confirmation stricte", async () => {
    const x = dienste(); const r = await bildschirm(AN, x.d);
    await anlegen(r, "Baustelle B-9", [["Erinnern", "e.erinnern"], ["Abwarten", null]]);
    _bancGestenLeeren(); gesteRegistrieren(GESTEN[1]); r.neu();
    const k = r.knopf((b) => b.props["data-v2a"] === "waehlen")[0];
    expect(r.z.text(k)).toBe("Wählen: Erinnern · Art nicht festgelegt");
    k.props.onClick(); r.neu();
    expect(r.knopf((b) => b.props["data-v2a"] === "bestaetigt")[0].props.disabled).toBe(true);
    expect(x.handeln).not.toHaveBeenCalled();
    expect(r.z.allesText()).toContain("Unbekannter Schritt · Art nicht festgelegt");
  });
});

describe("③ règles", () => {
  const NEU = ["src/modules/v2/dossier/gestenNatur1220.js", `${DIR}/GestenNatur1220.jsx`];
  it("hôte : 175 lignes ; ni <select>, ni px (sauf 1px), ni « h », ni lookbehind, ni paie", () => {
    expect(fs.readFileSync(`${DIR}/EntscheidungAnlegen.jsx`, "utf8").split("\n").length).toBe(176);   // 175 lignes + fin de fichier
    for (const f of [...NEU, `${DIR}/EntscheidungAnlegen.jsx`]) {
      const src = fs.readFileSync(f, "utf8").replace(/\/\/.*$/gm, "");
      expect(/<select\b/.test(src), f).toBe(false); expect(/\b(?!1px)\d+px\b/.test(src), f).toBe(false); expect(/\d\s?h\b/.test(src), f).toBe(false);
      expect(/\(\?<[=!]/.test(src), f).toBe(false);
      expect(/from\s+["'][^"']*(lohn|woche\.js|vertretungQuelle|maLohnSicht|AbwesenheitenView|projekt)/i.test(src), f).toBe(false);
      expect(/gehalt|stundensatz|betrag|€/i.test(src), f).toBe(false);
    }
  });
  it("les fichiers neufs n'écrivent rien, n'appellent aucun serveur, n'ont pas d'horloge", () => {
    for (const f of NEU) {
      const src = fs.readFileSync(f, "utf8").replace(/\/\/.*$/gm, "");
      expect(src, f).not.toMatch(/supabase|rpc\(|fetch\(|Date\.now|new Date|localStorage|insert|update\(|upsert|delete\(/);
      expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/lib\/vernetzung\/|dossier\/speicher/);   // listes fermées des bancs stufe-v1 et speicher-r6
    }
  });
});
