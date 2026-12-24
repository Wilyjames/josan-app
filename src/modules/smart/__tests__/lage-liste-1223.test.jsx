// S5-LAGE · 23.12.2026 — la Lage, la bande et le bouton J sur la liste commune : même chose, même ordre, même chiffre.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { BEISPIEL_TEILE, BEISPIEL_JETZT } from "../../zwillingNeu/kern/beispiel.js"; import { zahlenVon } from "../../zwillingNeu/kern/bestand.js";
import { bandMa, lageListeMa, bandVon, dimensionenVon, horizonteVon, knopfVon, lageListe, spaeterFuer, zusatzVon } from "../lageListe.js";
import { BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { AUFSCHUB_KEY, spaeter } from "../../../lib/smart/aufschub.js";
import LageNeu from "../components/LageNeu.jsx";
import JosanBand from "../components/JosanBand.jsx";

const P = "einsatzleiter", jetzt = BEISPIEL_JETZT;
const liste = { ...wasLiegtBei({ profil: P, teile: BEISPIEL_TEILE, jetzt }), gelesen: true };
const leer = { ...wasLiegtBei({ profil: "qm", teile: BEISPIEL_TEILE, jetzt }), gelesen: true };
const ungelesen = { ...wasLiegtBei({ profil: "chefin", teile: BEISPIEL_TEILE, jetzt }), gelesen: false };
const malen = (l, mehr = {}) => renderToStaticMarkup(<LageNeu liste={l} jetzt={jetzt} name="Erika Beispiel" auftraege={[]} lektionen={[]} oeffnen={() => {}} offen {...mehr} />);   // `offen` : les deux blocs du bas ouverts
const zu = (l, mehr = {}) => malen(l, { offen: false, ...mehr });
// 24.12 (COORD4) : un seul nombre partout, les lignes du Kompass ; à côté, ce qu'il ne connaît pas
const worte = (l, rot = 0) => { const z = zahlenVon(l); return `${z.offen} Zeilen${rot ? `, ${rot} dringend` : ""} · ${z.faelle} Fälle${z.weitere ? ` · ${z.weitere} ${z.weitere === 1 ? "weiterer Punkt" : "weitere Punkte"}` : ""}`; };

describe("la bande d'un écran", () => {
  it("ce qui se règle ici, dans l'ordre de la liste ; trois au plus, le reste compté", () => {
    const hier = liste.eintraege.filter((e) => e.ziel.view === "plan"), b = bandVon(liste, "plan");
    expect(hier.length).toBeGreaterThan(0);
    expect(b.saetze.map((x) => x.id)).toEqual(hier.slice(0, 3).map((e) => e.id));
    expect(b.saetze.length + b.weitere).toBe(hier.length);
    expect(b.anderswo).toBe(liste.eintraege.length - hier.length);
  });
  it("rien ici : la chose la plus urgente d'ailleurs est nommée, avec son bouton ; le bouton J porte le même nombre que la Lage", () => {
    const b = bandVon(liste, "kosten"), html = renderToStaticMarkup(<JosanBand beifahrer={b} kompakt onGehZu={() => {}} />);
    expect(b.saetze.map((x) => x.id)).toEqual([liste.eintraege[0].id]);
    expect(html).toContain("Am dringendsten"); expect(html).toContain(`+${liste.eintraege.length - 1}`); expect(html).not.toContain("Hier ist nichts zu entscheiden");
    expect(knopfVon(liste, b)).toMatchObject({ gelesen: true, zahl: liste.faelleOffen, zeilen: liste.zeilen.length, anderswo: liste.eintraege.length });
  });
  it("rien nulle part : elle se tait ; pas lu : elle le dit, sans nombre", () => {
    expect(bandVon(leer, "plan").grund).toBe(BEIFAHRER_GRUND.NICHTS);
    const b = bandVon(ungelesen, "plan"); expect(b.gelesen).toBe(false);
    expect(knopfVon(ungelesen, b)).toMatchObject({ gelesen: false, zahl: null });
    expect(bandVon(null, "plan").gelesen).toBe(false);
  });
  it("sur la Lage elle se tait, et le bouton J porte le compte de la Lage", () => {
    const b = bandVon(liste, "lage", { stumm: true });
    expect(b.saetze).toEqual([]); expect(knopfVon(liste, b).zahl).toBe(liste.faelleOffen);
    expect(malen(liste)).toContain(worte(liste));
  });
  it("les phrases que seul le plan connaît viennent après, jamais deux fois, et ne gonflent aucun nombre", () => {
    const eins = liste.eintraege.find((e) => e.ziel.view === "plan"), zusatz = zusatzVon("plan", { planSaetze: [{ id: "plan|x", text: "Schicht ohne Pause", schwere: "orange" }, { id: eins.id, text: "doppelt" }], lektionen: null });
    const b = bandVon(liste, "plan", { zusatz }), n = liste.eintraege.filter((e) => e.ziel.view === "plan").length;
    expect(b.weitere).toBe(Math.max(0, n - 3)); expect(b.saetze.length).toBe(Math.min(3, n + 1)); expect(knopfVon(liste, b).zahl).toBe(liste.faelleOffen);
    expect(zusatzVon("ln", { planSaetze: [{ id: "plan|x", text: "y" }] })).toEqual([]);
  });
});

describe("la Lage", () => {
  it("chaque chose est une seule fois dans les horizons ; le Kompass porte le compte entier", () => {
    const alle = [...liste.eintraege, ...liste.danach], h = Object.values(horizonteVon(liste, jetzt)).flat();
    expect(h.map((e) => e.id).sort()).toEqual(alle.map((e) => e.id).sort());
    expect(dimensionenVon(liste, { auftraege: [], lektionen: [] }).find((d) => d.id === "kompass").zahl).toBe(alle.length);
  });
  it("sept dimensions ; ce qui n'est pas lu vaut null et se dit « nicht gelesen », jamais 0", () => {
    const d = Object.fromEntries(dimensionenVon(ungelesen, { auftraege: null, lektionen: undefined }).map((x) => [x.id, x.zahl]));
    expect(Object.keys(d)).toHaveLength(7);
    expect([d.kompass, d.vorschau, d.radar, d.assistent, d.erfahrung]).toEqual([null, null, null, null, null]);
    const ohne = { ...wasLiegtBei({ profil: "fuhrpark", teile: { FILES: BEISPIEL_TEILE.FILES }, jetzt }), gelesen: true }, o = Object.fromEntries(dimensionenVon(ohne).map((x) => [x.id, x.zahl]));
    expect([o.kette, o.zwilling]).toEqual([null, null]);
    expect(malen(ungelesen)).toContain("Wird gelesen"); expect(malen(ungelesen)).not.toMatch(/liegt gerade nichts/);
  });
  it("au plus cinq choses, un bouton chacune, dans l'ordre de la liste ; Josan n'est pas en haut", () => {
    const html = malen(liste), erste = html.slice(0, html.indexOf("Mehr zur Lage"));
    expect([...erste.matchAll(/zn-zeile[^>]*data-eintrag="([^"]+)"/g)].map((m) => m[1])).toEqual(liste.vorn.map((e) => e.id));
    expect(liste.vorn.length).toBeLessThanOrEqual(5); expect(erste).not.toContain("Josan");
  });
  it("vide et tout lu : « Bei dir liegt gerade nichts. » ; vide mais il manque une lecture : « Soweit gelesen »", () => {
    expect(malen({ ...leer, nichtGelesen: [] })).toContain("Bei dir liegt gerade nichts.");
    expect(malen({ ...leer, nichtGelesen: ["Aufgaben"] })).toContain("Soweit gelesen, liegt nichts bei dir.");
  });
  it("l'ancienne Lage ne se calcule pas tant qu'on ne l'ouvre pas", () => {
    const n = []; expect(malen(liste, { alt: (teil) => { n.push(teil); return null; } })).toContain("Alle Zahlen und Ansichten"); expect(n).toEqual(["oben"]);
  });
  it("l'ordre du Chef (19:40) : le salut en une ligne, la Lage qu'il connaît, « Bei dir », la liste fermée, « Mehr zur Lage » fermé ; aucune explication sur la page", () => {
    const html = zu(liste, { alt: (teil) => <p>ALT-{teil}</p> }), rot = zahlenVon(liste, (e) => e.schwere === "rot" || e.dringend).rot;
    const stellen = ["lgn-gruss", "ALT-oben", "Bei dir", "Mehr zur Lage"].map((x) => html.indexOf(x)); expect(stellen).toEqual([...stellen].sort((a, b) => a - b)); expect(stellen[0]).toBeGreaterThan(0);
    expect(html).toContain(worte(liste, rot)); expect(html).not.toMatch(/zn-zeile|zn-karte|ALT-rest|Sonst:|Bis:|Mehr dazu|So denkt Josan mit|Deine Aufträge an Josan|Nicht gelesen/);
    expect(html.split(worte(liste, rot))).toHaveLength(2);   // une seule ligne le dit
    const laedt = zu({ ...liste, laedt: ["Aufgaben"] }), text = (x) => x.replace(/<[^>]+>/g, ""); expect(laedt).toContain("data-laedt"); expect(text(laedt)).toBe(text(zu({ ...liste, laedt: [] })));   // la marque ne change aucun mot, donc aucune hauteur
    { const k = (liste.karten || liste.eintraege).length, v = liste.vorn.length; if (k > v) expect(malen(liste)).toContain(`${worte(liste)} · ${v} von ${k} Karten`); expect(html).not.toContain("Karten"); }   // ouverte : les mots de Mein digitaler Zwilling
    expect(zu(ungelesen)).toContain("wird gelesen"); expect(zu(ungelesen)).not.toMatch(/\d+ offen/);
  });
});

describe("« Später »", () => {
  const speicher = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  it("reporte tous les faits que la ligne couvre ; la chose quitte la liste entière, et y revient le lendemain", () => {
    const e = liste.eintraege.find((x) => x.spaeter.length > 1), sp = speicher(); spaeter(sp, { aufgabe: spaeterFuer(e), wer: "Probe", jetzt: new Date(jetzt).toISOString() });
    const auf = JSON.parse(sp.getItem(AUFSCHUB_KEY)); expect(auf.map((x) => x.id)).toEqual(e.spaeter.map((x) => x.id));
    const bei = (z) => wasLiegtBei({ profil: P, teile: { ...BEISPIEL_TEILE, SPAETER: auf }, jetzt: z }), r = bei(jetzt);
    expect([...r.eintraege, ...r.danach].some((x) => x.id === e.id)).toBe(false); expect(r.vertagt.map((x) => x.id)).toContain(e.id);
    expect(malen({ ...r, gelesen: true })).toContain("Auf später gelegt"); expect(bei(jetzt + 2 * 864e5).vertagt).toEqual([]);
  });
  it("une phrase sans fait de la liste : rien n'est écrit", () => { expect(spaeterFuer({ ids: ["weg"] })).toBe(null); });
  it("sans état du serveur : pas lu, jamais une liste vide", () => {
    const l = lageListe({ drole: P, jetzt, speicher: null, stand: null }); expect(l.gelesen).toBe(false); expect(l.nichtGelesen.length).toBeGreaterThan(0);
  });
});

describe("le Mitarbeiter", () => {
  const MA = { schichten: [{ tag: "2030-01-10", von: "06:00", baustelle: "Musterstadt Nord", unbestaetigt: true }], naechste: null, horizonte: [{ kompass: { gelesen: true, punkte: [] }, nachweise: { gelesen: true, liste: [{ stueck: { name: "Ersthelfer", gueltigBis: "2030-01-02", stand: "abgelaufen" } }] } }] };
  const ma = lageListeMa({ lage: MA, personId: "p1", jetzt });
  it("la même liste que Z0, rangée par onglet ; ailleurs, la bande nomme la chose la plus urgente", () => {
    const z0 = wasLiegtBei({ profil: "mitarbeiter", personId: "p1", teile: { MA: MA }, jetzt }); expect(ma.eintraege.map((e) => e.id)).toEqual(z0.eintraege.map((e) => e.id)); expect(ma.eintraege.length).toBeGreaterThan(0);
    const tab = ma.eintraege[0].ziel.view; expect(["plan", "heute", "profil"]).toContain(tab); expect(bandMa(ma, tab).saetze[0]).toMatchObject({ id: ma.eintraege[0].id, anderswo: false, aktion: { view: tab } });
    expect(bandMa(ma, "stunden").saetze[0]).toMatchObject({ id: ma.eintraege[0].id, anderswo: true });
  });
  it("rien lu, ou pas tout : elle le dit ; tout lu et rien d'ouvert : elle se tait", () => {
    expect(bandMa(lageListeMa({ lage: null, jetzt }), "plan").gelesen).toBe(false);
    const leerMa = { gelesen: true, eintraege: [], danach: [], nichtGelesen: ["Deine Nachweise"] }; expect(bandMa(leerMa, "plan").saetze[0]).toMatchObject({ text: "Josan konnte nicht alles lesen", namen: ["Deine Nachweise"] });
    expect(bandMa({ ...leerMa, nichtGelesen: [] }, "plan").saetze).toEqual([]);
  });
});
