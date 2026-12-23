// S5-LAGE · 23.12.2026 — la Lage, la bande et le bouton J sur la liste commune : même chose, même ordre, même chiffre.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { BEISPIEL_TEILE, BEISPIEL_JETZT } from "../../zwillingNeu/kern/beispiel.js";
import { bandVon, dimensionenVon, horizonteVon, knopfVon, lageListe, spaeterFuer, zusatzVon } from "../lageListe.js";
import { BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { AUFSCHUB_KEY, spaeter } from "../../../lib/smart/aufschub.js";
import LageNeu from "../components/LageNeu.jsx";
import JosanBand from "../components/JosanBand.jsx";

const P = "einsatzleiter", jetzt = BEISPIEL_JETZT;
const liste = { ...wasLiegtBei({ profil: P, teile: BEISPIEL_TEILE, jetzt }), gelesen: true, vertagt: 0, fakten: BEISPIEL_TEILE.FILES[P].faelle };
const leer = { ...wasLiegtBei({ profil: "qm", teile: BEISPIEL_TEILE, jetzt }), gelesen: true, vertagt: 0, fakten: [] };
const ungelesen = { ...wasLiegtBei({ profil: "chefin", teile: BEISPIEL_TEILE, jetzt }), gelesen: false, vertagt: 0, fakten: [] };
const malen = (l, mehr = {}) => renderToStaticMarkup(<LageNeu liste={l} jetzt={jetzt} name="Erika Beispiel" auftraege={[]} lektionen={[]} oeffnen={() => {}} {...mehr} />);

describe("la bande d'un écran", () => {
  it("ce qui se règle ici, dans l'ordre de la liste ; trois au plus, le reste compté", () => {
    const hier = liste.eintraege.filter((e) => e.ziel.view === "plan"), b = bandVon(liste, "plan");
    expect(hier.length).toBeGreaterThan(0);
    expect(b.saetze.map((x) => x.id)).toEqual(hier.slice(0, 3).map((e) => e.id));
    expect(b.saetze.length + b.weitere).toBe(hier.length);
    expect(b.anderswo).toBe(liste.eintraege.length - hier.length);
  });
  it("rien ici : la chose la plus urgente d'ailleurs est nommée, avec son bouton ; le bouton J ne la compte pas ici", () => {
    const b = bandVon(liste, "kosten"), html = renderToStaticMarkup(<JosanBand beifahrer={b} kompakt onGehZu={() => {}} />);
    expect(b.saetze.map((x) => x.id)).toEqual([liste.eintraege[0].id]);
    expect(html).toContain("Am dringendsten"); expect(html).toContain(`+${liste.eintraege.length - 1}`); expect(html).not.toContain("Hier ist nichts zu entscheiden");
    expect(knopfVon(liste, b)).toMatchObject({ gelesen: true, zahl: 0, anderswo: liste.eintraege.length });
  });
  it("rien nulle part : elle se tait ; pas lu : elle le dit, sans nombre", () => {
    expect(bandVon(leer, "plan").grund).toBe(BEIFAHRER_GRUND.NICHTS);
    const b = bandVon(ungelesen, "plan"); expect(b.gelesen).toBe(false);
    expect(knopfVon(ungelesen, b)).toMatchObject({ gelesen: false, zahl: null });
    expect(bandVon(null, "plan").gelesen).toBe(false);
  });
  it("sur la Lage elle se tait, et le bouton J porte le compte de la Lage", () => {
    const b = bandVon(liste, "lage", { stumm: true });
    expect(b.saetze).toEqual([]); expect(knopfVon(liste, b).zahl).toBe(liste.eintraege.length);
    expect(malen(liste)).toContain(`${liste.eintraege.length} offen`);
  });
  it("les phrases que seul le plan connaît viennent après, jamais deux fois", () => {
    const eins = liste.eintraege.find((e) => e.ziel.view === "plan"), zusatz = zusatzVon("plan", { planSaetze: [{ id: "plan|x", text: "Schicht ohne Pause", schwere: "orange" }, { id: eins.id, text: "doppelt" }], lektionen: null });
    const b = bandVon(liste, "plan", { zusatz }), n = liste.eintraege.filter((e) => e.ziel.view === "plan").length;
    expect(b.saetze.length + b.weitere).toBe(n + 1);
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
    const ohne = { ...wasLiegtBei({ profil: "fuhrpark", teile: { FILES: BEISPIEL_TEILE.FILES }, jetzt }), gelesen: true, fakten: [] }, o = Object.fromEntries(dimensionenVon(ohne).map((x) => [x.id, x.zahl]));
    expect([o.kette, o.zwilling]).toEqual([null, null]);
    expect(malen(ungelesen)).toContain("Wird gelesen"); expect(malen(ungelesen)).not.toMatch(/liegt gerade nichts/);
  });
  it("au plus cinq choses, un bouton chacune, dans l'ordre de la liste ; Josan n'est pas en haut", () => {
    const html = malen(liste), erste = html.slice(0, html.indexOf("Nach Thema") > 0 ? html.indexOf("Nach Thema") : undefined);
    expect([...erste.matchAll(/zn-karte[^>]*data-eintrag="([^"]+)"/g)].map((m) => m[1])).toEqual(liste.vorn.map((e) => e.id));
    expect(liste.vorn.length).toBeLessThanOrEqual(5); expect(erste).not.toContain("Josan");
  });
  it("vide et tout lu : « Bei dir liegt gerade nichts. » ; vide mais il manque une lecture : « Soweit gelesen »", () => {
    expect(malen({ ...leer, nichtGelesen: [] })).toContain("Bei dir liegt gerade nichts.");
    expect(malen({ ...leer, nichtGelesen: ["Aufgaben"] })).toContain("Soweit gelesen, liegt nichts bei dir.");
  });
  it("l'ancienne Lage ne se calcule pas tant qu'on ne l'ouvre pas", () => {
    let n = 0; expect(malen(liste, { alt: () => { n += 1; return null; } })).toContain("Alle Zahlen und Ansichten"); expect(n).toBe(0);
  });
});

describe("« Später »", () => {
  const F = (id, rest = {}) => ({ id, regel: "aufgabe_ueberfaellig", schwere: "orange", text: id, anzahl: 1, stand: "", objekte: [], ...rest });
  const speicher = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  it("reporte tous les faits que la ligne couvre ; la chose quitte la Lage, la bande et le bouton J ensemble", () => {
    const fakten = [F("a"), F("b")], l = { eintraege: [], fakten }, a = spaeterFuer({ ids: ["fall-1", "a", "b"] }, l);
    expect(a.gleiche.map((x) => x.id)).toEqual(["a", "b"]);
    const sp = speicher(); spaeter(sp, { aufgabe: a, wer: "Probe", jetzt: new Date(jetzt).toISOString() });
    expect(JSON.parse(sp.getItem(AUFSCHUB_KEY)).map((x) => x.id)).toEqual(["a", "b"]);
  });
  it("un fait inconnu de la liste : rien n'est écrit", () => { expect(spaeterFuer({ ids: ["weg"] }, { fakten: [] })).toBe(null); });
  it("sans état du serveur : pas lu, jamais une liste vide", () => {
    const l = lageListe({ drole: P, jetzt, speicher: null, stand: null }); expect(l.gelesen).toBe(false); expect(l.nichtGelesen.length).toBeGreaterThan(0);
  });
});
