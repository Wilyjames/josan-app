// S5-LAGE · 23.12.2026 — la Lage, la bande et le bouton J sur la liste commune : même chose, même ordre, même chiffre.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { BEISPIEL_TEILE, BEISPIEL_JETZT } from "../../zwillingNeu/kern/beispiel.js"; import { zahlenVon } from "../../zwillingNeu/kern/bestand.js";
import { bandMa, lageListeMa, bandVon, dimensionenVon, horizonteVon, knopfVon, lageListe, lageSatz, lageStart, sachenVon, sachenZahl, stellenVon, spaeterFuer, zusatzVon } from "../lageListe.js";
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
    const nr = (e) => [e.id, ...(e.ids || [])].map((i) => String(i).toLowerCase()), da = new Set(hier.flatMap(nr));
    expect(b.anderswo).toBe(liste.zeilen.filter((z) => !z.some((i) => da.has(i))).length);
  });
  it("« auf anderen Schirmen » compte les lignes de la Lage, pas les cas qu'elles réunissent (MAQUETTE, 24.12.)", () => {
    const e = (id, view) => ({ id, ids: [id], was: id, ziel: { view } }), l = { gelesen: true, eintraege: [e("h1", "plan"), e("a1", "ln"), e("a2", "ln"), e("a3", "ln"), e("b1", "kosten")], zeilen: [["h1"], ["a1", "a2", "a3"], ["b1"]] };
    expect(bandVon(l, "plan").anderswo).toBe(2); expect(bandVon({ ...l, zeilen: null }, "plan").anderswo).toBe(4);
  });
  it("rien ici : la chose la plus urgente d'ailleurs est nommée, avec son bouton ; le bouton J porte le même nombre que la Lage", () => {
    const b = bandVon(liste, "kosten"), html = renderToStaticMarkup(<JosanBand beifahrer={b} kompakt onGehZu={() => {}} />);
    expect(b.saetze.map((x) => x.id)).toEqual([liste.eintraege[0].id]);
    expect(html).toContain("Am dringendsten"); expect(b.anderswo).toBe(liste.zeilen.length);   // JUMEAU-1 24.12. : « in deiner Lage wartet etwas » dit le nombre de la Lage, plus les cas derrière ses lignes
    if (b.anderswo > 1) expect(html).toContain(`+${b.anderswo - 1}`); expect(html).not.toContain("Hier ist nichts zu entscheiden");
    expect(knopfVon(liste, b)).toMatchObject({ gelesen: true, zahl: liste.faelleOffen, zeilen: liste.zeilen.length, anderswo: liste.zeilen.length });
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
    const alle = [...liste.eintraege, ...liste.danach], h = Object.values(horizonteVon(liste, jetzt)).flat().flatMap((x) => x.eintraege);   // 26.12 : des choses (sachenVon), chacune avec ses faits ; aucun ne se perd
    expect(h.map((e) => e.id).sort()).toEqual(alle.map((e) => e.id).sort());
    expect(dimensionenVon(liste, { auftraege: [], lektionen: [] }).find((d) => d.id === "kompass").zahl).toBe(zahlenVon(liste).offen);   // 26.12 : le nombre de la phrase du haut, pas celui des faits
  });
  it("26.12 : une ligne du Kompass = une chose ; le même nombre en haut, dans « Was kommt » et dans la liste entière", () => {
    const e = (id, mehr = {}) => ({ ...liste.eintraege[0], id, ids: [id], art: "meldung", regel: "nachweis_laeuft_ab", ...mehr });
    const l = { ...liste, bestand: undefined, danach: [], eintraege: [e("a1"), e("a2"), e("a3", { person: "Ida Fantasius" }), e("b"), e("c", { ids: ["c1", "c2"] }), e("eigen", { regel: "aufgabe" })], zeilen: [["a1", "a2", "a3"], ["b"], ["c1"], ["c2"]] };
    const x = sachenVon(l); expect(x.map((y) => [y.id, y.eintraege.length, y.n, y.dazu])).toEqual([["a1", 3, 1, false], ["b", 1, 1, false], ["c", 1, 2, false], ["eigen", 1, 1, true]]);
    const k = dimensionenVon(l, { auftraege: [], lektionen: [] }).find((d) => d.id === "kompass"); expect([k.zahl, k.dazu]).toEqual([4, 1]); expect(zahlenVon(l).offen).toBe(4);
    expect(Object.values(horizonteVon(l, jetzt)).reduce((n, y) => n + sachenZahl(y), 0)).toBe(5);
  });
  it("sept dimensions ; ce qui n'est pas lu vaut null et se dit « nicht gelesen », jamais 0", () => {
    const d = Object.fromEntries(dimensionenVon(ungelesen, { auftraege: null, lektionen: undefined }).map((x) => [x.id, x.zahl]));
    expect(Object.keys(d)).toHaveLength(7);
    expect([d.kompass, d.vorschau, d.radar, d.assistent, d.erfahrung]).toEqual([null, null, null, null, null]);
    const ohne = { ...wasLiegtBei({ profil: "fuhrpark", teile: { FILES: BEISPIEL_TEILE.FILES }, jetzt }), gelesen: true }, o = Object.fromEntries(dimensionenVon(ohne).map((x) => [x.id, x.zahl]));
    expect([o.kette, o.zwilling]).toEqual([null, null]);
    expect(malen(ungelesen)).toContain("Wird gelesen"); expect(malen(ungelesen)).not.toMatch(/liegt gerade nichts/);
  });
  it("au plus cinq choses, un bouton chacune, dans l'ordre de la liste ; Wily n'est pas en haut", () => {
    const html = malen(liste), erste = html.slice(0, html.indexOf("Mehr zur Lage"));
    expect([...erste.matchAll(/zn-zeile[^>]*data-eintrag="([^"]+)"/g)].map((m) => m[1])).toEqual(liste.vorn.map((e) => e.id));
    expect(liste.vorn.length).toBeLessThanOrEqual(5); expect(erste).not.toContain("Wily");
  });
  it("« Mehr zur Lage » : la situation, trois à cinq causes par urgence, chaque nombre = sa liste", () => {
    const g = lageStart(liste, jetzt), alle = g.flatMap((x) => x.ursachen), html = malen(liste), oben = html.slice(html.indexOf("lage.ursachen"), html.indexOf("Nach Thema") > 0 ? html.indexOf("Nach Thema") : undefined);
    expect(alle.flatMap((u) => u.eintraege.map((e) => e.id)).sort()).toEqual(liste.eintraege.map((e) => e.id).sort());
    for (const x of g) expect(x.anzahl).toBe(x.ursachen.reduce((n, u) => n + u.eintraege.length, 0));
    expect(g.map((x) => x.k)).toEqual(["jetzt", "heute", "woche", "spaeter"].filter((k) => g.some((x) => x.k === k)));
    const vorn = alle.filter((u) => u.vorn); expect(vorn.length).toBeGreaterThanOrEqual(Math.min(3, alle.length)); expect(vorn.length).toBeLessThanOrEqual(5);
    expect([...oben.matchAll(/lgn-ursache" data-ton="[^"]*" data-eintrag="([^"]+)"/g)].map((m) => m[1])).toEqual(vorn.map((u) => u.eintraege[0].id));
    const da = new Set(vorn.flatMap((u) => u.eintraege.flatMap((e) => [e.id, ...e.ids]))); for (const e of liste.vorn) expect(e.ids.concat(e.id).some((x) => da.has(x)), e.id).toBe(true);
    expect(oben.indexOf("lage.satz")).toBeLessThan(oben.indexOf("lgn-ursache")); expect(oben).not.toContain("Wily");
  });
  it("une même cause fait une ligne qui porte le nombre et ouvre chaque chose ; une autre raison ou un autre jour reste à part", () => {
    const e = (id, mehr = {}) => ({ id, ids: [id], art: "meldung", was: "Etwas fehlt", wo: `Ort ${id}`, wann: null, warum: "Grund", warumDu: "Du", folge: "Folge", bis: "heute", dringend: true, ziel: { view: "plan", pfad: "/plan" }, regel: "r", geste: "Öffnen", anzahl: 1, tag: "2030-01-09", schwere: "rot", spaeter: [], meins: true, ...mehr });
    const J = Date.parse("2030-01-09T09:00:00Z"), l = { ...liste, vorn: [], gruppen: [], andere: null, eintraege: [e("a"), e("b"), e("c"), e("d", { warum: "Anderer Grund" }), e("x", { tag: "2030-01-14" }), e("y", { tag: "2030-01-02" })] }, g = lageStart(l, J);
    expect(g.map((x) => [x.k, x.anzahl, x.ursachen.map((u) => u.eintraege.length)])).toEqual([["jetzt", 1, [1]], ["heute", 4, [3, 1]], ["woche", 1, [1]]]);
    const html = malen(l, { jetzt: J }); expect(html).toContain("3 × Etwas fehlt"); expect(html).toContain("Ort a, Ort b und 1 weitere"); expect(html).toContain("Alle 3 zeigen"); expect(html).toContain("Schon überfällig");
    expect(stellenVon([e("a"), e("b", { wo: "Ort a" }), e("c"), e("d", { wo: null }), e("f", { wo: null })]).map((x) => x.n)).toEqual([2, 1, 1, 1]);
    expect(lageSatz(g, { plan: true, schichten: 4, leute: 3, baustellen: [1, 2], unbestaetigt: 1 })).toBe("Heute arbeiten 3 Personen auf 2 Baustellen, eine Schicht ist noch nicht bestätigt. Eine Sache ist schon überfällig. 4 Sachen sind heute noch zu retten.");
    expect(lageSatz(g, null)).not.toContain("Baustelle"); expect(lageSatz([], null)).toBe("");
  });
  it("vide et tout lu : « Bei dir liegt gerade nichts. » ; vide mais il manque une lecture : « Soweit gelesen »", () => {
    expect(malen({ ...leer, nichtGelesen: [] })).toContain("Bei dir liegt gerade nichts.");
    expect(malen({ ...leer, nichtGelesen: ["Aufgaben"] })).toContain("Soweit gelesen, liegt nichts bei dir.");
  });
  it("au premier dessin, seul le haut de la Lage se calcule ; ses autres vues se posent juste après, sans bouton (ordre du Chef, 24.12.)", () => {
    const n = []; const h = malen(liste, { alt: (teil) => { n.push(teil); return null; } }); expect(h).toContain('data-anker="lage.alles"'); expect(h).not.toContain("Alle Zahlen und Ansichten"); expect(n).toEqual(["oben"]);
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
    const leerMa = { gelesen: true, eintraege: [], danach: [], nichtGelesen: ["Deine Nachweise"] }; expect(bandMa(leerMa, "plan").saetze[0]).toMatchObject({ text: "Wily konnte nicht alles lesen", namen: ["Deine Nachweise"] });
    expect(bandMa({ ...leerMa, nichtGelesen: [] }, "plan").saetze).toEqual([]);
  });
});
