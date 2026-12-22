// C2-PS-INTERIEURS-3 · 22.12.2026 — BANC du bâtiment dessiné « Einsatzleitung » (clé planspiel:innen_modell_1222) : le savoir par le VRAI
// hôte, le contrat, la géométrie, le rendu, le chemin innenLesen, la clé AUS, l'aller et le retour. Semaine inventée : _szene.js.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { INNEN_MODELL_SCHALTER } from "../../../../../../lib/planspielInnenModell1222.js";
import { innenLesen, innenQuellen } from "../../../../host/innen.js";
import { ansichtFuer } from "../../../../host/innenAnsichten.js";
import { beiRueckkehr, KNOPF_ID, ortGemerkt, ortMerken, rueckkehrFertig, rueckwegDa, rueckwegLeeren, rueckwegOffen, schirmOeffnen } from "../../../../host/rueckweg1222.js";
import { NG, ficheVon, fristText, objektVon, verbunden } from "../einsatzWoche.js";
import Ansicht from "../bild/Ansicht.jsx";
import { BAU_CSS } from "../bild/stil.js";
import { grundriss, HOECHSTENS, PAS, U, OFFEN_HOECHSTENS } from "../bild/geometrie.js";
import { raeumeVon, vertragFehler } from "../_vertrag.js";
import { einsatzleitungModell, STUFEN, stufeVon } from "../einsatzleitung.js";
import { domaeneLaden, NACHBARN, nachbarn } from "../register.js";
import { basis, freigabe, HEUTE, KW, mitEinweisung, modell } from "./_szene.js";

const html = (M) => renderToStaticMarkup(<Ansicht innen={{ modell1222: { ...einsatzleitungModell(M), ort: { schluessel: "profil:einsatzleiter", titel: "Einsatzleitung", ...nachbarn("profil", "einsatzleiter") } } }} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: "Einsatzleitung" }, { titel: "Einsatzleitung" }]} onZiel={() => {}} onZurueck={() => {}} />);
const wort = (h) => h.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\u00AD/g, "").replace(/\s+/g, " ");
const S = (M, id) => objektVon(M, id);
const arten = (o) => o.befunde.map((b) => b.art);
afterEach(() => { rueckwegLeeren(); schalterLeserSetzen(null); });

describe("le modèle : l'ÉTAT décide", () => {
  it("chaque état a sa cause, son responsable, son délai, ses heures et son seul geste", async () => {
    const M = await modell();
    const leer = S(M, "schicht:2-3").befunde[0];
    expect(leer).toMatchObject({ art: "luecke", schwere: "blockiert", zustaendig: "Einsatzleitung", fristText: "morgen, 06:00 Uhr" });
    expect(leer.gesten.map((g) => [g.titel, g.pfad])).toEqual([["Schicht besetzen", "/plan/kw51-2026/kasten-2"]]);
    expect(typeof leer.stunden).toBe("number");
    expect(arten(S(M, "schicht:1-3"))).toEqual(["abwesend", "tuev"]);
    expect(S(M, "schicht:2-4").befunde[0]).toMatchObject({ art: "unbestaetigt", schwere: "offen" });
    expect(arten(S(M, "schicht:1-1"))).toContain("durchfuehrung");
    expect(S(M, "schicht:0-0").befunde).toEqual([]); expect(S(M, "schicht:0-0").zustandText).toBe("erledigt");
    expect(ficheVon(M, "schicht:0-0").gesten).toEqual([]);                                     // finie : aucun geste
    expect(ficheVon(M, "schicht:3-5").gesten).toEqual([]);                                     // storniert : aucun geste
    expect(ficheVon(M, "schicht:0-3").gesten.map((g) => g.titel)).toEqual(["Schicht im Plan öffnen"]);
  });
  it("un véhicule sans TÜV arrête les Schichten à venir qu'il porte, jamais les passées, et ne compte qu'une fois", async () => {
    const M = await modell();
    expect(S(M, "schicht:1-2").zustand).toBe("blockiert"); expect(arten(S(M, "schicht:1-1"))).not.toContain("tuev");
    expect(M.befunde.filter((b) => b.art === "tuev")).toHaveLength(1);
    expect(M.zahl).toEqual({ schichten: 13, blockiert: 3, bereit: expect.any(Number) });
    expect(S(M, "schicht:1-2").bedingungen.find((b) => b.key === "fahrzeug").zustand).toBe("fehlt");
  });
  it("une personne nommée sans numéro dans le plan est la même personne ; deux du même nom : on ne devine pas", async () => {
    const b = basis(); b.weeks[0].blocks[3].pers[0].perDay.forEach((x) => { delete x.maId; });
    const M = await modell({ basisWert: b }); expect(S(M, "mitarbeiter:m8").schichten.length).toBeGreaterThan(0); expect(M.personen.filter((p) => p.titel === "Hugo Modell")).toHaveLength(1);
    const c = basis(); c.weeks[0].blocks[3].pers[0].perDay.forEach((x) => { delete x.maId; }); c.mitarbeiter.push({ id: "m99", name: "Hugo Modell" });
    expect(S(await modell({ basisWert: c }), "mitarbeiter:m8").schichten).toEqual([]);
  });
  it("sept maillons, huit conditions, une par une, avec leur profil ; un maillon non lu le dit", async () => {
    const s = S(await modell(), "schicht:1-3");
    expect(s.kette).toHaveLength(7); expect(s.bedingungen).toHaveLength(8);
    for (const x of [...s.kette, ...s.bedingungen]) { expect(x.profil).toBeTruthy(); expect(x.text).toBeTruthy(); }
    expect(s.kette.slice(5).map((x) => x.text)).toEqual(["steht noch aus", "steht noch aus"]);   // jeudi : pas encore dû
    for (const x of S(await modell(), "schicht:0-0").kette.slice(5)) { expect(x.zustand).toBe("ng"); expect(x.text).toContain(NG); }
  });
  it("Freigabe, Bilanz, Einweisung, System : les vraies lectures, le statut seul", async () => {
    const b = basis(); b.weeks = [mitEinweisung()]; b.diagnose = [{ tag: "2026-12-10", ziel: "plan", sqlstate: "42501", n: 2 }, { tag: "2026-12-11", ziel: "plan", sqlstate: "42501", n: 1 }];
    const M = await modell({ basisWert: b, freigabe }), text = (id, i) => S(M, id).kette[i].text, bed = (id, k) => S(M, id).bedingungen.find((x) => x.key === k);
    expect([text("schicht:0-0", 5), text("schicht:0-1", 5)]).toEqual(["Zeiten freigegeben", "0 von 2 Zeiten freigegeben"]);
    expect([text("schicht:0-0", 6), text("schicht:0-1", 6), text("schicht:3-0", 6)]).toEqual(["Stunden beim Auftrag abgerufen", "Stunden noch nicht abgerufen", "kein Auftrag mit Stunden hinterlegt"]);
    expect(M.kette.slice(5).map((k) => k.text)).toEqual(["1 von 4 Schichten", "1 von 4 Schichten"]); expect(M.kette[5].stunden).toBeNull();   // jamais une heure de la paie
    expect([bed("schicht:0-0", "einweisung").text, bed("schicht:2-2", "einweisung").text, bed("schicht:0-1", "einweisung").text]).toEqual(["erfolgt", "noch zu machen", "keine Einweisung vorgeschrieben"]);
    expect(arten(S(M, "schicht:2-2"))).toContain("einweisung"); expect(bed("schicht:0-0", "system").text).toBe("1 wiederholter Fehler in 14 Tagen");
    expect(M.nichtGelesen).not.toContain("Freigabe der Zeiten");
    const ohne = S(await modell(), "schicht:0-0").bedingungen.find((x) => x.key === "system"); expect(ohne).toMatchObject({ zustand: "ng" }); expect(ohne.text).toContain("Geschäftsführung und Administrator");
  });
  it("les liens : la Schicht allume ses personnes, son véhicule, son logement, rien d'autre", async () => {
    const V = verbunden(await modell(), "schicht:1-3");
    expect([...V.ids].sort()).toEqual(["baustelle:1", "fahrzeug:f2", "haus:h1", "mitarbeiter:m3", "mitarbeiter:m4", "mitarbeiter:m5", "schicht:1-3", "tag:3"]);
    expect(V.linien.filter((l) => l.art === "gefahr").map((l) => l.nach).sort()).toEqual(["fahrzeug:f2", "mitarbeiter:m5"]);
  });
  it("sans le droit de l'écran : pas de lien, le nom de celui qui le tient", async () => {
    const M = await modell({ rechte: ["plan"] });
    const g = S(M, "fahrzeug:f2").befunde[0].gesten;
    expect(g.length).toBeGreaterThan(0); for (const x of g) expect(x).toMatchObject({ link: null, pfad: null, wer: "Fuhrpark" });
  });
  it("les délais se disent depuis aujourd'hui", () => {
    expect(fristText(HEUTE, "2026-12-16", "06:00")).toBe("heute, 06:00 Uhr");
    expect(fristText(HEUTE, "2026-12-15")).toBe("seit gestern offen (15.12.2026)");
    expect(fristText(HEUTE, "2026-12-19")).toBe("in 3 Tagen (19.12.2026)");
    expect(fristText(null, "2026-12-19")).toBe(NG);
  });
});

describe("ce qui n'est pas lu se dit, jamais un faux 0", () => {
  it("aucune source sauf le plan : tout le reste « nicht gelesen »", async () => {
    const b = basis(); delete b.lnState; delete b.mitarbeiter;
    const M = await modell({ basisWert: b, quellen: {}, sperren: null });
    expect(M.fahrzeuge).toBeNull(); expect(M.haeuser).toBeNull();
    expect(M.nichtGelesen).toEqual(expect.arrayContaining(["Mitarbeiter", "Abwesenheiten", "Leistungsnachweise", "Fahrzeuge", "Unterkünfte", "Tankanfragen", "Freigabe der Zeiten", "Abrufe beim Auftrag"]));
    const s = S(M, "schicht:0-2");
    for (const k of ["person", "fahrzeug", "fahrt", "unterkunft", "kraftstoff"]) expect(s.bedingungen.find((x) => x.key === k).zustand).toBe("ng");
    expect(M.kette[4]).toMatchObject({ stunden: null, text: NG });
    const t = wort(html(M)); expect(t).toMatch(/Nicht gelesen: .*Fahrzeuge.*Unterkünfte/); expect(t).not.toMatch(/\b0 (von|Std)/);
  });
  it("une Schicht sans heure : ses heures ne sont pas comptées, et c'est dit", async () => {
    const b = basis(); b.weeks[0].blocks[2].days[3].uhrzeit = "";
    const M = await modell({ basisWert: b });
    expect(S(M, "schicht:2-3").befunde[0].stunden).toBe(NG); expect(M.ohneDauer).toBe(1);
    expect(wort(html(M))).toContain("1 Schicht ohne vollständige Uhrzeit");
  });
  it("plan non lu, semaine sans plan : la phrase juste, le geste, aucune Schicht inventée", async () => {
    const b = basis(); delete b.weeks;
    expect(wort(html(await modell({ basisWert: b })))).toContain("Der Wochenplan ist nicht gelesen");
    const M = await modell({ kw: "2026-W53" }), t = wort(html(M));
    expect(M.schichten).toEqual([]); expect(t).toContain("Für KW 53 ist noch kein Wochenplan angelegt"); expect(t).toContain("Wochenplan öffnen");
  });
  it("les règles de l'app ne répondent pas : null (la vue d'hier), jamais une semaine vide", async () => {
    expect(await modell({ regeln: async () => { throw new Error("x"); } })).toBeNull();
  });
});

describe("le contrat et le plan du bâtiment", () => {
  it("le modèle tient le contrat ; chaque Schicht une seule fois, à la première étape qui l'arrête", async () => {
    const M = await modell(), E = einsatzleitungModell(M);
    expect(vertragFehler(E)).toEqual([]);
    expect(E.objekte.filter((o) => o.art === "schicht")).toHaveLength(M.schichten.length);
    const wo = (id) => E.objekte.find((o) => o.id === id).stufe;
    expect(["schicht:2-3", "schicht:1-3", "schicht:2-4", "schicht:1-2", "schicht:0-3", "schicht:0-1", "schicht:3-5"].map(wo)).toEqual(["bedarf", "besetzung", "bestaetigung", "bereitstellung", "durchfuehrung", "nachweis", "bedarf"]);
    expect(stufeVon({ befunde: [{ art: "ln" }, { art: "abwesend" }] })).toBe("besetzung");
    expect(E.objekte.find((o) => o.id === "mitarbeiter:m1").stufe).toBeNull(); expect(wo("mitarbeiter:m10")).toBe("besetzung");   // libre : elle attend dans la pièce
  });
  it("rien n'est perdu : personnes, véhicules, logements, Baustellen, Schichten du modèle sont tous des objets", async () => {
    const M = await modell(), ids = new Set(einsatzleitungModell(M).objekte.map((o) => o.id));
    for (const o of [...M.schichten, ...M.personen, ...M.fahrzeuge, ...M.haeuser, ...M.baustellen]) expect(ids.has(o.id), o.id).toBe(true);
  });
  it("les pièces se suivent sans se couper ; ce qui est bloqué est devant la porte fermée ; le trop-plein est un groupe compté", async () => {
    const R = raeumeVon(einsatzleitungModell(await modell())), P = grundriss(R);
    P.raeume.forEach((r, i) => { expect(r.x1).toBeGreaterThan(r.x0); if (i) expect(r.x0).toBeGreaterThan(P.raeume[i - 1].x1); expect(r.sichtbar.length + r.gruppen.reduce((n, g) => n + g.objekte.length, 0)).toBe(r.objekte.length); expect(r.sichtbar.length + r.gruppen.length).toBeLessThanOrEqual(HOECHSTENS + 2);
      const z = r.sichtbar.filter((s) => s.o.zustand === "blockiert"), n = r.sichtbar.filter((s) => s.o.zustand !== "blockiert"); expect(r.zu).toBe(z.length > 0); if (z.length && n.length) expect(Math.max(...z.map((s) => s.x))).toBeGreaterThanOrEqual(Math.max(...n.map((s) => s.x))); });
    const G = grundriss(R, "bereitstellung").raeume.find((r) => r.id === "bereitstellung"); expect(G.gruppen).toEqual([]); expect(G.sichtbar).toHaveLength(8);
  });
  it("les places : deux étiquettes voisines ont toujours leur largeur ou leur hauteur, quel que soit le nombre", () => {
    for (const n of [1, 2, 3, 4, 9, 40]) {
      const r = { id: "a", objekte: Array.from({ length: n }, (_, i) => ({ id: `${i}`, zustand: "ok" })) }, P = grundriss([r], "a"), l = P.raeume[0].sichtbar.map((s) => P.pt(s.x, s.y));
      expect(l).toHaveLength(n <= OFFEN_HOECHSTENS ? n : OFFEN_HOECHSTENS - 1); l.forEach((a, i) => l.slice(i + 1).forEach((b) => expect(Math.abs(a[0] - b[0]) >= 2 * PAS * U - 1 || Math.abs(a[1] - b[1]) >= PAS * U - 1).toBe(true)));
    }
  });
  it("le contrat refuse ce qui ne se dessine pas", () => {
    expect(vertragFehler(null)).toEqual(["kein Modell"]);
    expect(vertragFehler({ frage: "Was?", achse: { stufen: [{ id: "a" }] }, nichtGelesen: [], objekte: [{ id: "x", art: "ufo", name: "X", stufe: "b", zustand: "blockiert" }] })).toEqual(["x: art ufo", "x: stufe b", "x: blockiert ohne Grund"]);
  });
  it("le registre : un domaine sans fichier n'a pas de bâtiment ; les voisins ont un nom et une adresse", async () => {
    expect(await domaeneLaden("gibtesnicht")).toBeNull(); expect(await domaeneLaden("_w1")).toBeNull();
    for (const n of Object.values(NACHBARN)) for (const x of [n.von, n.nach].filter(Boolean)) expect(x.ziel).toMatch(/^(innen|profil):[a-z]+$/);
  });
});

describe("la vue", () => {
  it("six pièces nommées dans l'ordre, l'entrée, la sortie, la question et sa réponse ; ni liste ni tableau", async () => {
    const h = html(await modell()), t = wort(h), stellen = STUFEN.map((s) => t.indexOf(` ${s.name} `));
    for (const x of ["Steht die Woche?", "3 von 13 Schichten kommen nicht weiter", "Eingang, kommt aus Projekte", "Ausgang, weiter zu Berichte und Nachweise", "Do · Person abwesend", "TÜV abgelaufen", "Zum ersten Halt", "+ 3 Fahrzeuge", "Tür zu: Do · Person abwesend", "öffnet: Einsatzleitung", "öffnet: Fuhrpark"]) expect(t).toContain(x);
    expect([...stellen].sort((a, b) => a - b)).toEqual(stellen); expect(stellen[0]).toBeGreaterThan(0);
    expect(h).not.toMatch(/<(table|select|ul)\b/); expect(t.match(/Stadt › Einsatzleitung/g)).toHaveLength(1);
  });
  it("la fiche de chaque objet et de chaque pièce : questions, gestes, liens ; aucun mot technique, aucune date ISO", async () => {
    const M = await modell(), E = einsatzleitungModell(M);
    for (const o of [...E.objekte, ...E.achse.stufen]) {
      ortMerken({ kw: `profil:einsatzleiter|${KW}`, id: o.id, raum: null });
      const h = html(M), t = wort(h).replace(/Stadt ›.*?KW 51/, "");
      expect(h, o.id).toContain(`data-el-fiche="${o.id}"`);
      for (const q of o.art ? ["Was ist geplant?", "Was ist erledigt?", "Welche Nachweise gibt es?", "Was fehlt?", "Was bringt es voran?"] : ["Was passiert hier?", "Was steht hier?", "Wie weit ist es?"]) expect(t, o.id).toContain(q);
      expect(t, o.id).not.toMatch(/undefined|\[object|NaN|null|\bKat\b|\bKi\b|Quartier|Verteilung|Kasten|schicht:|\d{4}-\d{2}-\d{2}/);
    }
  });
  it("rem seulement (1px pour les traits) ; aucun mouvement hors de la requête ; chaque règle bat la remise à zéro de la ville", () => {
    expect(BAU_CSS.match(/\d*\.?\d+px/g).filter((x) => x !== "1px")).toEqual([]);
    const ohne = BAU_CSS.slice(0, BAU_CSS.indexOf("@media (prefers-reduced-motion")); expect(ohne).not.toMatch(/animation:|transition:(?!none)/);
    expect(BAU_CSS).not.toMatch(/(^|\n|\})\.(el-|gb-)/);
  });
});

describe("le chemin innenLesen et la clé", () => {
  const BASIS_AN = ["planspiel:innen_ansicht_1218", "planspiel:innen_profile_1218"];
  const lesen = (cles, o = {}) => { const an = (k) => cles.includes(k); return innenLesen({ domaene: "profil", ziel: "einsatzleiter" }, { profil: "einsatzleiter", heute: HEUTE, quellen: basis(), an, ...o }); };
  it("AN : la vue modèle ; AUS : la même réponse qu'hier, sans rien de nouveau", async () => {
    const r = await lesen([...BASIS_AN, INNEN_MODELL_SCHALTER]);
    expect(r).toMatchObject({ art: "innen", domaene: "profil" }); expect(r.modell.modell1222.objekte.filter((o) => o.art === "schicht").length).toBe(14);
    expect(r.modell.modell1222.ort).toMatchObject({ schluessel: "profil:einsatzleiter", titel: "Einsatzleitung" });
    const aus = await lesen(BASIS_AN); expect(aus.domaene).toBe("profil"); expect(JSON.stringify(aus)).not.toContain("1222");
    for (const k of Object.keys(aus.modell)) expect(JSON.stringify(r.modell[k]), k).toBe(JSON.stringify(aus.modell[k]));   // le modèle d'hier est gardé entier, sous « Alle bisherigen Angaben »
  });
  it("la vue : AUS celle d'hier elle-même ; AN le bâtiment, et la vue d'hier pour un lieu sans bâtiment", async () => {
    const G = await ansichtFuer("profil"); const r = await lesen([...BASIS_AN, INNEN_MODELL_SCHALTER]), aus = await lesen(BASIS_AN), p = (m) => ({ innen: m, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "x", ziel: "x" }], onZiel() {}, onZurueck() {} });
    schalterLeserSetzen(() => ({ [INNEN_MODELL_SCHALTER]: "an" }));
    try {
      const A = await ansichtFuer("profil"); expect(A).not.toBe(G); expect(await ansichtFuer("profil")).toBe(A);
      expect(renderToStaticMarkup(<A {...p(r.modell)} />)).toContain("data-einsatzmodell"); expect(renderToStaticMarkup(<A {...p(aus.modell)} />)).toBe(renderToStaticMarkup(<G {...p(aus.modell)} />));
      schalterLeserSetzen(null); const Z = await ansichtFuer("wennr3"); schalterLeserSetzen(() => ({ [INNEN_MODELL_SCHALTER]: "an" })); expect(await ansichtFuer("wennr3")).toBe(Z);
    } finally { schalterLeserSetzen(null); }
  }, 60000);
  it("un autre profil visité : le bâtiment de son métier, sinon celui de ses Abläufe ; le modèle d'hier reste entier", async () => {
    const f = (cles) => innenLesen({ domaene: "profil", ziel: "fuhrpark" }, { profil: "chefin", heute: HEUTE, quellen: basis(), an: (k) => cles.includes(k) });
    const aus = await f(BASIS_AN), eigen = await f([...BASIS_AN, INNEN_MODELL_SCHALTER]), beruf = await f([...BASIS_AN, INNEN_MODELL_SCHALTER, "planspiel:innen_fuhrpark_1218", "planspiel:innen_motor_1218"]), ohne = (r) => { const { modell1222, ...modell } = r.modell; return [modell1222, JSON.stringify({ ...r, modell })]; };
    for (const r of [eigen, beruf]) expect(ohne(r)[1]).toBe(JSON.stringify(aus));
    expect(ohne(eigen)[0].achse.stufen.map((s) => s.id)).toEqual(["signal", "kommt", "dran", "fertig"]); expect(ohne(beruf)[0].achse.stufen.map((s) => s.id)).toContain("werkstatt"); expect(ohne(beruf)[0].ort.schluessel).toBe("profil:fuhrpark");
  });
  it("innenQuellen : l'état des LN n'est ajouté que clé AN", () => {
    const q = { karte: {}, schalter: {}, leitstand: { weeks: [], lnState: { a: { st: "akzeptiert" } } } };
    expect("lnState" in innenQuellen(q, { an: () => false })).toBe(false);
    expect(innenQuellen(q, { an: (k) => k === INNEN_MODELL_SCHALTER }).lnState).toEqual(q.leitstand.lnState);
  });
  it("aucune écriture dans les fichiers du lot", () => {
    for (const p of ["host/innenModell1222.js", "host/Modell1222Ansicht.jsx", "host/innenModellEinsatz1222.js", "host/rueckweg1222.js", ...["_vertrag.js", "register.js", "einsatzWoche.js", "einsatzleitung.js", "uebernehmen.js", "ablaufWege.js", "bild/Ansicht.jsx", "bild/Fiche.jsx", "bild/Gebaeude.jsx", "bild/figuren.jsx", "bild/geometrie.js"].map((x) => `lesen/innen/modell1222/${x}`)]) {
      const t = readFileSync(new URL(`../../../../${p}`, import.meta.url), "utf8");
      expect(t, p).not.toMatch(/supabase|\.rpc\(|\.(insert|update|upsert)\(|localStorage|sessionStorage|setInterval|fetch\(/);
    }
  });
});

describe("l'aller et le retour", () => {
  const seite = () => {
    const el = () => ({ kinder: [], style: {}, setAttribute() {}, addEventListener(t, f) { this.klick = f; }, append(...k) { this.kinder.push(...k); }, remove() { d.da = d.da.filter((x) => x !== this); } });
    const d = { da: [], createElement: el, getElementById: (id) => d.da.find((x) => x.id === id) || null, body: { appendChild: (x) => d.da.push(x) }, reiter: 0, querySelector: () => ({ click: () => { d.reiter += 1; } }) };
    const hoerer = new Set(), w = { document: d, setTimeout: (f) => f(), addEventListener: (t, f) => hoerer.add(f), removeEventListener: (t, f) => hoerer.delete(f), location: { pathname: "/mein_zwilling" }, wege: [], PopStateEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); } }, dispatchEvent(e) { w.wege.push(e.type); for (const f of [...hoerer]) f(e); }, history: { pushState: (s, t, p) => { w.location.pathname = p; } } };
    return w;
  };
  it("ouvre l'écran sans recharger, pose le retour, revient et rend l'endroit jusqu'au premier geste", () => {
    const w = seite(); globalThis.document = w.document;
    try {
      ortMerken({ kw: KW, id: "schicht:1-3", raum: "besetzung" }); let n = 0; const ab = beiRueckkehr(() => { n += 1; });
      expect(schirmOeffnen("/plan/kw51-2026/kasten-1", { fenster: w })).toBe(true);
      expect(w.location.pathname).toBe("/plan/kw51-2026/kasten-1"); expect(rueckwegOffen()).toBe(true); expect(w.document.reiter).toBe(0); expect(n).toBe(0);
      const k = w.document.getElementById(KNOPF_ID); k.kinder[1].klick(); expect(w.location.pathname).toBe("/mein_zwilling"); expect(w.wege).toEqual(["popstate", "popstate"]);
      expect(w.document.reiter).toBe(1); expect(rueckwegOffen()).toBe(false); expect(n).toBe(1); expect(w.document.getElementById(KNOPF_ID)).toBeNull(); ab();   // l'onglet Planspiel est rouvert, une fois
      beiRueckkehr(() => { n += 1; })(); expect(n).toBe(2);   // un second remontage retrouve encore l'endroit
      rueckkehrFertig(); beiRueckkehr(() => { n += 1; })(); expect(n).toBe(2);
      expect(ortGemerkt(KW)).toMatchObject({ id: "schicht:1-3", raum: "besetzung" }); expect(ortGemerkt("2026-W52")).toBeNull();
      expect(rueckwegDa()).toBe(false);
    } finally { delete globalThis.document; }
  });
  it("une adresse étrangère : le lien normal agit, rien n'est posé", () => {
    const w = seite(); for (const p of ["https://x.test", "//x.test", null, ""]) expect(schirmOeffnen(p, { fenster: w })).toBe(false);
    expect(rueckwegOffen()).toBe(false);
  });
});
