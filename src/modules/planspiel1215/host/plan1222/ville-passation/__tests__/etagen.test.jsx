// K5 lots 2 à 5 : dossiers (11.1, 14.4), barrières (14.6), preuves (14.7). Données inventées ; aucune écriture réelle.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { dossierBauen, dossiersFuer, ergebnisseVon, nachweisTafel } from "../dossiers.js";
import { NAME, gestenFuer, schrankeVon, schrankenFuer } from "../schranken.js";
import { wiederAufnehmen, wiederPruefen } from "../wieder.js";
import { INVENTAR } from "../../../../../autopilotRessourcen/inventar.js";
import Haus from "../Haus.jsx";
import Schranken from "../Schranken.jsx";
import Nachweis from "../Nachweis.jsx";
import Stockwerke from "../Stockwerke.jsx";

const heute = "2026-12-22", name = (p) => p;
const auf = (status, o = {}) => ({ id: "t", status, deadline: "2026-12-21", refTabelle: "ketten", ...o });
const S = [{ nr: 1, titel: "Bestellen", profil: "material" }, { nr: 2, titel: "Prüfen", teile: [{ profil: "material", titel: "Menge" }, { profil: "unterkunft", titel: "Bett" }] }, { nr: 3, titel: "Melden", profil: "verwaltung" }, { nr: 4, titel: "Lohn", profil: "lohn" }];
const K = (a, b, o = {}) => ({ kette: { id: "k1", eroeffnetRolle: "chefin", kontext: { anlass: "probe_fall", folge: { modell: { id: "m", name: "Material" }, schritte: S } }, schritte: [{ code: "folge_1", versuche: 1 }, { code: "folge_2", versuche: 1 }], ...o },
  lage: [{ nr: 1, titel: "Bestellen", stand: "erledigt", aufgabe: auf("geprueft") },
    { nr: 2, titel: "Prüfen", stand: "offen", aufgabe: a, teile: [{ k: 1, profil: "material", titel: "Menge", aufgabe: a }, { k: 2, profil: "unterkunft", titel: "Bett", aufgabe: b }] },
    { nr: 3, titel: "Melden", stand: "spaeter", aufgabe: null }, { nr: 4, titel: "Lohn", stand: "spaeter", aufgabe: null }] });
const regler = { matrix: [{ profil: "material", konten: 1, abwesend: false, vertretung: "fuhrpark" }, { profil: "unterkunft", konten: 1, abwesend: true, vertretung: "fahrgemeinschaft" }, { profil: "fahrgemeinschaft", konten: 1 }, { profil: "verwaltung", konten: 0 }] };
const blockiert = auf("blockiert", { id: "t2", besitzerRolle: "unterkunft", blockGrund: "kein Platz" });
const D = (a = auf("erledigt"), b = blockiert) => dossierBauen(K(a, b), { heute, regler });

describe("11.1 un responsable par résultat", () => {
  it("une étape à deux parties fait deux pièces, un seul profil chacune", () => {
    const d = D(); expect(d.raeume.map((r) => [r.id, r.profil])).toEqual([["1", "material"], ["2.1", "material"], ["2.2", "unterkunft"], ["3", "verwaltung"], ["4", "lohn"]]);
    expect(d.pilot).toBe("chefin"); expect(d.beitragende).toEqual(["material", "unterkunft", "verwaltung", "lohn"]);
  });
  it("absent : le relais ; aucun compte : personne ; pas lu : pas mesuré", () => {
    const r = D().raeume; expect(r[2]).toMatchObject({ verantwortung: "nur_vertreter", vertreter: { profil: "fahrgemeinschaft" } }); expect(r[3].verantwortung).toBe("kein_verantwortlicher"); expect(r[0].verantwortung).toBe("ok");
    expect(dossierBauen(K(auf("offen"), auf("offen")), { heute }).raeume[0].verantwortung).toBe("nicht_gemessen");
  });
  it("angenommen n'est pas erledigt", () => { const r = D(auf("zugewiesen"), auf("in_arbeit")).raeume; expect([r[1].angenommen, r[1].stand]).toEqual([false, "offen"]); expect([r[2].angenommen, r[2].stand]).toEqual([true, "offen"]); });
  it("le bâtiment : dran d'abord ; pas lu = null ; abgebrochen et fini : absents", () => {
    expect(dossiersFuer(null, "material", { heute })).toBe(null); expect(dossiersFuer([K(auf("offen"), auf("offen"))], "material", { heute })[0].rolle).toBe("dran");
    expect(dossiersFuer([K(auf("offen"), auf("offen"))], "chefin", { heute })[0].rolle).toBe("pilot"); expect(dossiersFuer([K(auf("offen"), auf("offen"), { abgebrochen: { am: 1 } })], "material", { heute })).toEqual([]); expect(dossiersFuer([K(auf("offen"), auf("offen"))], "qm", { heute })).toEqual([]);
  });
});
describe("14.4 reprise partielle", () => {
  it("ce qui est fait reste, seul ce qui dépend s'arrête", () => {
    const d = D(); expect(d.wieder).toMatchObject({ behalten: ["1", "2.1"], gescheitert: ["2.2"], ausgesetzt: ["3", "4"], phase: "teilweise" });
    expect(d.raeume[2].alternative).toMatch(/Anderes Bett suchen/); expect(d.raeume[2].grund).toBe("kein Platz");
    // l'autre partie de la même étape ne dépend pas de l'échec
    expect(D(auf("offen")).wieder.ausgesetzt).toEqual(["3", "4"]); expect(D(auf("offen"), auf("offen")).wieder).toBe(null);
  });
  it("seul le profil responsable, ou son relais s'il est absent, reprend", () => {
    const r = D().raeume[2]; expect(wiederPruefen(r, { ich: "unterkunft", regler }).darf).toBe(true); expect(wiederPruefen(r, { ich: "fahrgemeinschaft", regler }).darf).toBe(true);
    for (const ich of ["chefin", "material", null]) expect(wiederPruefen(r, { ich, regler }).darf).toBe(false);
    expect(wiederPruefen(r, { ich: "material", vertritt: ["unterkunft"] }).darf).toBe(true); expect(wiederPruefen(r, { ich: "material", vertritt: ["qm"] }).darf).toBe(false); expect(wiederPruefen(r, { ich: null, vertritt: ["unterkunft"] }).darf).toBe(false);
    expect(wiederPruefen(r, { ich: "fahrgemeinschaft" }).darf).toBe(false); expect(wiederPruefen(D().raeume[0], { ich: "material", regler }).darf).toBe(false);
  });
  it("une seule écriture, sur cette tâche ; refus et panne se disent", async () => {
    const r = D().raeume[2], tun = vi.fn(async ({ status }) => ({ status })); expect((await wiederAufnehmen(r, { ich: "unterkunft", regler }, { todoStatus: tun })).ok).toBe(true); expect(tun.mock.calls).toEqual([[{ id: "t2", status: "in_arbeit", rolle: "unterkunft" }]]);
    // le relais : d'abord le juge du serveur, puis la même tâche, au nom du titulaire, avec le relais nommé
    const rel = { ich: "material", vertritt: ["unterkunft"] }, t2 = vi.fn(async ({ status }) => ({ status })), nein = async () => ({ darf: false, grund: "geschuetzt" });
    expect((await wiederAufnehmen(r, rel, { todoStatus: t2, richter: nein })).text).toMatch(/darf die Vertretung hier nicht/); expect(t2).not.toHaveBeenCalled();
    expect((await wiederAufnehmen(r, rel, { todoStatus: t2, richter: async () => ({ darf: true }) })).ok).toBe(true); expect(t2).toHaveBeenCalledTimes(1); expect(t2.mock.calls[0][0]).toMatchObject({ rolle: "unterkunft", wer: "Materialwirtschaft (Vertretung)" });
    // la suppléance est finie : plus de bouton ; écran encore ouvert de tout à l'heure : le serveur refuse, rien n'est écrit
    const aus = { ich: "material", vertritt: [], regler: { matrix: [{ profil: "unterkunft", abwesend: false, vertretung: "material" }] } }, t3 = vi.fn();
    expect(wiederPruefen(r, aus)).toMatchObject({ darf: false, grund: "Weitermachen kann nur das verantwortliche Profil." }); expect((await wiederAufnehmen(r, aus, { todoStatus: t3, richter: async () => ({ darf: true }) })).ok).toBe(false);
    expect((await wiederAufnehmen(r, rel, { todoStatus: t3, richter: async () => ({ darf: false, grund: "fremd" }) })).ok).toBe(false); expect(t3).not.toHaveBeenCalled();
    const nie = vi.fn(); expect((await wiederAufnehmen(r, { ich: "chefin", regler }, { todoStatus: nie })).ok).toBe(false); expect(nie).not.toHaveBeenCalled();
    expect((await wiederAufnehmen(r, { ich: "unterkunft", regler }, { todoStatus: async () => { throw new Error("weg"); } })).text).toBe("Nicht gespeichert: weg");
  });
  it("à l'écran : la porte fermée, le reste, et le bouton seulement pour qui peut", () => {
    const z = (ich) => renderToStaticMarkup(<Haus dossiers={dossiersFuer([K(auf("erledigt"), blockiert)], "unterkunft", { heute, regler })} profil="unterkunft" ich={ich} regler={regler} name={name} />);
    expect(z("unterkunft")).toMatch(/Hier weitermachen/); expect(z("unterkunft")).toMatch(/Bleibt fertig:<\/b> Bestellen, Menge/); expect(z("unterkunft")).toMatch(/Steht still:<\/b> Melden, Lohn/);
    expect(z("chefin")).not.toMatch(/Hier weitermachen/); expect(z("unterkunft").match(/data-ergebnis=/g)).toHaveLength(5); expect(z("unterkunft")).toMatch(/data-ergebnis="2\.2" data-stand="hakt" data-tuer="zu"/);
  });
});
describe("14.6 ce qui est autorisé", () => {
  const AN = { "concept:v2_ausfuehrung_1216": "an", "zwilling:autopilot_1214": "an", "autopilot:res_1214": "an" }, L = (o = {}) => ({ karte: AN, stufen: { res: 4, geld: 4 }, konten: 1, ...o });
  it("la première barrière fermée, dans l'ordre du concept", () => {
    expect(schrankeVon("res-uk-buchen", L()).halt).toBe(1); expect(schrankeVon("res-fg-analyse", L({ konten: null })).halt).toBe(2); expect(schrankeVon("res-fg-analyse", L({ karte: {} })).halt).toBe(3); expect(schrankeVon("res-fg-analyse", L({ karte: null })).halt).toBe(3);
    expect(schrankeVon("res-fg-analyse", L({ stufen: { res: 2 } })).halt).toBe(4); expect(schrankeVon("res-fg-analyse", L({ stufen: null })).halt).toBe(4); expect(schrankeVon("res-fg-analyse", L({ stufen: { res: 3 } })).halt).toBe(5); expect(schrankeVon("res-fg-bestaetigen", L()).halt).toBe(5);
    expect(schrankeVon("res-fg-analyse", L())).toMatchObject({ halt: null, allein: true });
  });
  it("Lexoffice et la paie : jamais ouverts sous leurs règles, quel que soit le niveau", () => {
    for (const n of [1, 2, 3, 4, 5]) for (const g of ["lexoffice_freigabe", "res-bussgeld-abzug", "res-kaution-abzug", "res-verlust-verschuldet"]) expect(schrankeVon(g, L({ stufen: { geld: n, res: n, lohn: n } })).halt).toBe(1);
  });
  it("l'origine du niveau est dite ; pas lu se dit", () => { expect(schrankeVon("res-fg-analyse", L()).herkunft).toMatch(/Stufe 4 kommt vom Bereich Ressourcen/); expect(schrankeVon("res-fg-analyse", L({ stufen: null })).herkunft).toMatch(/nicht gelesen/); });
  it("chaque geste de l'inventaire a un nom simple ; un bâtiment sans geste le dit", () => {
    for (const e of INVENTAR) expect(NAME[e.id], e.id).toBeTruthy(); expect(gestenFuer("qm")).toEqual([]); expect(renderToStaticMarkup(<Schranken schranken={[]} />)).toMatch(/alles ein Mensch/);
    expect(renderToStaticMarkup(<Schranken schranken={schrankenFuer("fuhrpark", { karte: AN, stufen: { res: 4 }, regler: { matrix: [{ profil: "fuhrpark", konten: 1 }] } })} />).match(/data-schranke=/g)).toHaveLength(6);
  });
});
describe("14.7 action et résultat", () => {
  it("relancer augmente les tentatives, pas les résultats", () => {
    const eins = nachweisTafel([K(auf("in_arbeit"), blockiert)], "unterkunft", { heute }).zahlen;
    const neu = nachweisTafel([K(auf("in_arbeit"), { ...blockiert, statusVerlauf: [{ von: "blockiert", nach: "in_arbeit" }, { von: "in_arbeit", nach: "blockiert" }] })], "unterkunft", { heute }).zahlen;
    expect([eins.dossiers, eins.versuche]).toEqual([1, 1]); expect([neu.dossiers, neu.versuche, neu.geschlossenMitBeleg]).toEqual([1, 2, 0]);
  });
  it("les marches : arrivé, réponse, vérifié ; « erledigt » n'est pas vérifié", () => {
    const n = (s) => nachweisTafel([K(auf(s), auf("offen"))], "material", { heute }).zeilen.find((z) => z.id === "k1#2.1").niveau;
    expect([n("zugewiesen"), n("in_arbeit"), n("erledigt"), n("geprueft")]).toEqual(["attestiert", "antwort", "antwort", "ergebnis_geprueft"]);
    expect(nachweisTafel(null, "material")).toBe(null); expect(renderToStaticMarkup(<Nachweis tafel={null} />)).toMatch(/nicht gelesen/);
    expect(renderToStaticMarkup(<Nachweis tafel={nachweisTafel([K(auf("offen"), blockiert)], "unterkunft", { heute })} />)).toMatch(/kein Platz/);
  });
});
describe("les étages", () => {
  const w = { dossiers: [], schranken: [], tafel: null, regler };
  it("un seul étage à la fois ; sans passation, on arrive aux dossiers", () => { const h = renderToStaticMarkup(<Stockwerke m={{ passationen: [], ungelesen: [] }} w={w} profil="qm" ich="chefin" name={name} />); expect(h.match(/role="tab"/g)).toHaveLength(3); expect(h).toMatch(/data-vp-stock="dossiers"/); expect(renderToStaticMarkup(<Stockwerke m={null} w={w} />)).toBe(""); });
  it("une étape sans tâche posée attend quelqu'un", () => { const e = K(null, null); e.lage[1] = { nr: 2, titel: "Prüfen", stand: "wartet", aufgabe: null }; expect(ergebnisseVon(e, heute)[1].stand).toBe("wartet"); });
});
