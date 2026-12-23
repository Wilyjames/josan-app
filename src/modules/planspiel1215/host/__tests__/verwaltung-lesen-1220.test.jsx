// PS-C4 · 20.12.2026 — banc de fix:planspiel_innen_verwaltung_lesen_1220 (host/verwaltungLesen1220.js) : l'intérieur Verwaltung
// et la partie PSA de Material reçoivent une lecture de state:verwaltung SANS la Personalakte. DONNÉES INVENTÉES.
// ① AUS = l'octet du rendu clé ABSENTE, calculé dans le même processus (méthode 03:02Z, plus d'empreinte figée) ; ② AN : l'intérieur se remplit ;
// ③ données absentes → « nicht gelesen », table vide → 0 réel ; ④ rien du sensible ; ⑤ lecture seule, jamais state:personalakte.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InnenAnsicht from "../../lesen/innen/ansicht/InnenAnsicht.jsx";
import { innenLesen } from "../innen.js";
import { innenQuellenJe } from "../innenQuellenJe.js";
import { VERWALTUNG_LESEN_SCHALTER, verwaltungAuszug, verwaltungLesen1220, jeNeuBauen, JE_NEU_1220 } from "../verwaltungLesen1220.js";

const SPAETER = "planspiel:innen_modell_1222";   // clé née le 22.12, qui lit ces sources par elle-même : hors de « toutes les autres clés comme avant »
const nurAus = (k) => k !== VERWALTUNG_LESEN_SCHALTER && k !== SPAETER;
const alleAn = () => true;
// Méthode 03:02Z : plus d'empreinte figée. La référence AUS est calculée DANS CE PROCESSUS = le rendu avec la clé du lot ABSENTE
// (toutes les autres clés comme avant) ; chaque variante AUS doit la redonner à l'octet. Aucun fichier lu, aucun processus fils.
const SZENEN = [["verwaltung", "verwaltung"], ["material", "material"], ["verwaltung", "chefin"]];
const LESER_AUS = {
  "absente": (k) => (k === VERWALTUNG_LESEN_SCHALTER ? undefined : k !== SPAETER),
  "aus": (k) => (k === VERWALTUNG_LESEN_SCHALTER ? "aus" : k !== SPAETER),
  "AUS": (k) => (k === VERWALTUNG_LESEN_SCHALTER ? "AUS" : k !== SPAETER),
  "« »": (k) => (k === VERWALTUNG_LESEN_SCHALTER ? "" : k !== SPAETER),
  "lecteur qui lève": (k) => { if (k === VERWALTUNG_LESEN_SCHALTER) throw new Error("x"); return k !== SPAETER; },
  "illisible {}": (k) => (k === VERWALTUNG_LESEN_SCHALTER ? { an: true } : k !== SPAETER),
  "illisible \"true\"": (k) => (k === VERWALTUNG_LESEN_SCHALTER ? "true" : k !== SPAETER),
  "false": nurAus,
};
const octetChange = (s) => { const i = Math.floor(s.length / 2); return s.slice(0, i) + String.fromCharCode(s.charCodeAt(i) ^ 1) + s.slice(i + 1); };
const QUELLEN = { karte: {}, mitarbeiter: [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bernd Muster" }], baustellen: [], signale: [] };
const rendern = (r) => renderToStaticMarkup(h(InnenAnsicht, { innen: r.modell }));
const text = (html) => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const lies = (dom, profil, o = {}) => innenLesen({ domaene: dom }, { profil, heute: "2026-12-18", quellen: QUELLEN, ...o });
const ngIds = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);

// l'état de state:verwaltung, avec TOUT ce qui ne doit jamais sortir (marqueurs en capitales)
const STATE = {
  dokumentTypen: [
    { id: "t1", name: "SiPo-Schein", pflicht: true, kategorie: "schein" },
    { id: "t2", name: "G25 Untersuchung", pflicht: true, kategorie: "medizinisch" },
    { id: "t3", name: "Sozialversicherungsausweis", pflicht: false, kategorie: "dokument" },
    { id: "t4", name: "Erste-Hilfe-Nachweis", pflicht: false, kategorie: "schein" },
  ],
  maDokumente: [
    { id: "d1", mitarbeiterId: "m1", typId: "t1", ausgestelltAm: "2025-01-10", ablaufAm: "2026-12-19", dateiId: "DATEI-GEHEIM-1", fname: "GEHEIM-AKTE.pdf", notiz: "GEHEIME-NOTIZ", pruefung: { status: "geprueft", notiz: "PRUEFNOTIZ-GEHEIM" } },
    { id: "d2", mitarbeiterId: "m1", typId: "t2", ausgestelltAm: "2026-12-15", ablaufAm: "2026-12-19", fname: "MEDIZIN-GEHEIM.pdf" },
    { id: "d3", mitarbeiterId: "m2", typId: "t3", ausgestelltAm: "2026-12-15", ablaufAm: "2026-12-30" },
    { id: "d4", mitarbeiterId: "m2", typId: "t4", ausgestelltAm: "2026-11-01", ablaufAm: "2028-01-01", pruefung: { status: "unklar" } },
    { id: "d5", mitarbeiterId: "m2", typId: "t1", ausgestelltAm: "2020-01-01", ablaufAm: "2026-12-18", deletedAt: "2026-01-01" },
  ],
  schulungen: [{ id: "s1", mitarbeiterId: "m1", thema: "THEMA-GEHEIM", datum: "2026-12-16", ablaufAm: "2026-12-31", kosten: 99999, notiz: "KOSTEN-NOTIZ" }],
  psaArtikel: [
    { id: "a1", name: "Warnweste", kategorie: "Weste", groesse: "L", bestand: 2, mindest: 5, einheit: "Stk.", preis: 7777,
      ausgabeBuchungen: { x1: { menge: 1, abgebucht: 1, am: "2026-12-10", zurueck: null }, x2: { menge: 1, abgebucht: 1, zurueck: true, person: "PERSON-GEHEIM" } } },
  ],
  psaBestellungen: [{ id: "b1", artikelId: "a1", artikelName: "Warnweste", menge: 10, status: "bestellt", datum: "2026-12-17", betrag: 123456, lieferant: "LIEFERANT-GEHEIM", notiz: "BESTELL-NOTIZ" }],
  psaAusgaben: [{ id: "u1", mitarbeiterId: "m1", name: "AUSGABE-PERSON-GEHEIM", groesse: "XL" }],
  urlaubKonto: { m1: { anspruch: 30 } }, kostenPositionen: [{ id: "k1", betrag: 55555 }],
};
const GEHEIM = /GEHEIM|99999|7777|123456|55555|KOSTEN-NOTIZ|BESTELL-NOTIZ|PRUEFNOTIZ|Sozialversicherung|G25|MEDIZIN/;
const planAus = () => ({ verwaltung: { verwaltung: vi.fn(async () => ({ typen: [], dokumente: [] })) }, material: { verwaltung: vi.fn(async () => ({ psaArtikel: [], psaBestellungen: [] })) } });
const jeMit = (lesen) => (d, b, o) => innenQuellenJe(d, b, { ...o, je: {}, jeNeu: jeNeuBauen({ lesen }) });

describe("fix:planspiel_innen_verwaltung_lesen_1220", () => {
  it("① AUS : l'intérieur est celui d'avant, à l'octet ; rien n'est lu", async () => {
    // le rendu de chaque scène (JSON du résultat + renderToStaticMarkup), pour un lecteur de clés donné, avec un plan espion neuf
    const szenen = async (lesenAn) => {
      const plan = planAus(), aus = {};
      for (const [dom, profil] of SZENEN) {
        const r = await lies(dom, profil, { an: lesenAn, jeLaden: (d, b, o) => innenQuellenJe(d, b, { ...o, je: {}, jeNeu: plan }) });
        expect(r.art).toBe("innen");
        aus[`${dom}/${profil}`] = { html: rendern(r), json: JSON.stringify(r) };
      }
      return { plan, aus };
    };
    const ref = (await szenen(LESER_AUS["absente"])).aus;
    expect(Object.keys(ref)).toEqual(["verwaltung/verwaltung", "material/material", "verwaltung/chefin"]);
    expect(ref["verwaltung/chefin"].html).toBe(ref["verwaltung/verwaltung"].html);   // comme les empreintes d'avant : même intérieur pour ces 2 profils
    for (const [name, lesenAn] of Object.entries(LESER_AUS)) {
      const { plan, aus } = await szenen(lesenAn);
      for (const k of Object.keys(ref)) {
        expect(aus[k].html, `${name} ${k}`).toBe(ref[k].html);
        expect(aus[k].json, `${name} ${k}`).toBe(ref[k].json);
      }
      expect(plan.verwaltung.verwaltung).not.toHaveBeenCalled();
      expect(plan.material.verwaltung).not.toHaveBeenCalled();
      const basis = { karte: {} };
      expect(await innenQuellenJe("verwaltung", basis, { an: lesenAn, rechte: ["dokumente"], mod: { ANSICHTEN: ["dokumente"] }, je: {}, jeNeu: plan }), name).toBe(basis);
      expect(await innenQuellenJe("material", basis, { an: lesenAn, rechte: ["psakleidung"], mod: { ANSICHTEN: ["psakleidung"] }, je: {}, jeNeu: plan }), name).toBe(basis);
    }
    // contre-épreuve : un octet changé dans la référence fait rougir la comparaison
    for (const k of Object.keys(ref)) {
      const kaputt = octetChange(ref[k].html);
      expect(kaputt).not.toBe(ref[k].html);
      expect((await szenen(LESER_AUS["absente"])).aus[k].html).not.toBe(kaputt);
    }
    // la clé fait seule la différence : AN, la même scène donne un autre intérieur
    const an = await lies("verwaltung", "verwaltung", { an: alleAn, jeLaden: jeMit(async () => verwaltungAuszug(STATE)) });
    expect(rendern(an)).not.toBe(ref["verwaltung/verwaltung"].html);
    const planAn = planAus();
    expect(await innenQuellenJe("verwaltung", { karte: {} }, { an: alleAn, rechte: ["dokumente"], mod: { ANSICHTEN: ["dokumente"] }, je: {}, jeNeu: planAn })).not.toEqual({ karte: {} });
    expect(planAn.verwaltung.verwaltung).toHaveBeenCalledTimes(1);
  });

  it("② AN : l'intérieur Verwaltung se remplit (documents de la KW), sans la Personalakte ni le médical ni la paie", async () => {
    const r = await lies("verwaltung", "verwaltung", { an: alleAn, jeLaden: jeMit(async () => verwaltungAuszug(STATE)) });
    expect(r.art).toBe("innen");
    expect(ngIds(r)).not.toContain("verwaltung");
    const ids = r.modell.objekte.map((o) => o.id);
    expect(ids).toContain("dokument:d1");          // SiPo-Schein, expire 19.12.2026 (KW 51)
    expect(ids).not.toContain("dokument:d2");      // médical : ne sort pas
    expect(ids).not.toContain("dokument:d3");      // Sozialversicherung : ne sort pas
    expect(ids).not.toContain("dokument:d4");      // hors KW
    expect(ids).not.toContain("dokument:d5");      // supprimé
    const html = rendern(r), t = text(html);
    expect(t).toMatch(/SiPo-Schein/);
    expect(t).toMatch(/läuft diese Woche ab/);
    expect(GEHEIM.test(html)).toBe(false);
    expect(r.modell.stand.quellen.verwaltung).toBe("gelesen");
  });

  it("② AN : la partie PSA de Material se remplit — articles et commandes, jamais le prix ni le fournisseur ni la personne", async () => {
    const r = await lies("material", "verwaltung", { an: alleAn, jeLaden: jeMit(async () => verwaltungAuszug(STATE)) });   // le profil « verwaltung » a l'écran PSA & Kleidung
    expect(r.art).toBe("innen");
    expect(ngIds(r)).not.toContain("verwaltung");
    const ids = r.modell.objekte.map((o) => o.id);
    expect(ids).toContain("psaartikel:a1");
    expect(ids).toContain("psabestellung:b1");
    const html = rendern(r);
    expect(GEHEIM.test(html)).toBe(false);
    expect(/AUSGABE-PERSON|XL/.test(html)).toBe(false);
  });

  it("② Material sans l'écran PSA : la lecture de state:verwaltung ne part pas", async () => {
    const lesen = vi.fn(async () => verwaltungAuszug(STATE));
    const je = jeNeuBauen({ lesen });
    expect(await je.material.verwaltung({ rechte: ["material", "matverfolgung"] })).toBeNull();
    expect(await je.material.verwaltung({})).toBeNull();
    expect(lesen).not.toHaveBeenCalled();
    expect((await je.material.verwaltung({ rechte: ["psakleidung"] })).psaArtikel.length).toBe(1);
    expect(lesen).toHaveBeenCalledTimes(1);
  });

  it("③ lecture absente ou tombée → « nicht gelesen », jamais 0 ; registre vide en prod → 0 réel, pas un défaut", async () => {
    for (const lesen of [async () => null, async () => { throw new Error("réseau"); }]) {
      const r = await lies("verwaltung", "verwaltung", { an: alleAn, jeLaden: jeMit(lesen) });
      expect(r.art).toBe("innen");
      expect(ngIds(r)).toContain("verwaltung");
      expect(r.modell.stand.quellen.verwaltung).toBe("nicht gelesen");
      expect(text(rendern(r))).toMatch(/nicht gelesen/);
      const m = await lies("material", "material", { an: alleAn, jeLaden: jeMit(lesen) });
      expect(ngIds(m)).toContain("verwaltung");
    }
    const leer = await lies("verwaltung", "verwaltung", { an: alleAn, jeLaden: jeMit(async () => verwaltungAuszug(null)) });
    expect(ngIds(leer)).not.toContain("verwaltung");
    expect(leer.modell.objekte.filter((o) => o.art === "dokument").length).toBe(0);
    expect(leer.modell.stand.quellen.verwaltung).toBe("gelesen");
  });

  it("④ l'extrait est une LISTE BLANCHE : aucun champ sensible, aucun médical, aucune corbeille", () => {
    const a = verwaltungAuszug({ ...STATE, schulungenPapierkorb: [{ id: "x", thema: "KORB-GEHEIM" }], psaArtikelPapierkorb: [{ id: "y", name: "KORB-GEHEIM" }] });
    const j = JSON.stringify(a);
    expect(/GEHEIM|99999|7777|123456|55555|KOSTEN-NOTIZ|BESTELL-NOTIZ|PRUEFNOTIZ|G25|MEDIZIN/.test(j)).toBe(false);   // le nom d'un type non médical (Sozialversicherungsausweis) passe : c'est le lecteur qui le retire
    expect(/KORB-GEHEIM|dateiId|fname|notiz|kosten|betrag|lieferant|preis|person/i.test(j)).toBe(false);
    expect(a.dokumente.map((d) => d.id)).toEqual(["d1", "d3", "d4"]);   // d2 : médical ; d5 : supprimé (d3 est filtré plus loin, par le lecteur)
    expect(a.schulungen).toEqual([{ id: "s1", mitarbeiterId: "m1", datum: "2026-12-16", ablaufAm: "2026-12-31" }]);
    expect(Object.keys(a).sort()).toEqual(["dokumente", "psaArtikel", "psaBestellungen", "schulungen", "typen"]);
    expect(verwaltungAuszug(null)).toEqual({ typen: [], dokumente: [], schulungen: [], psaArtikel: [], psaBestellungen: [] });
    expect(verwaltungAuszug("kaputt").dokumente).toEqual([]);
  });

  it("⑤ lecture seule : UN sGet, sur state:verwaltung ; jamais state:personalakte ; lecture non sûre → null", async () => {
    const sGet = vi.fn(async () => STATE);
    const a = await verwaltungLesen1220({ ports: { sGet, sicher: () => true } });
    expect(sGet).toHaveBeenCalledTimes(1);
    expect(sGet.mock.calls[0][0]).toBe("state:verwaltung");
    expect(a.psaArtikel.length).toBe(1);
    expect(await verwaltungLesen1220({ ports: { sGet: async () => STATE, sicher: () => false } })).toBeNull();
    expect(await verwaltungLesen1220({ ports: { sGet: async (k, f, aus) => { aus.gefallen = "x"; return null; }, sicher: () => true } })).toBeNull();
    expect(await verwaltungLesen1220({ ports: { sGet: async () => { throw new Error("x"); }, sicher: () => true } })).toBeNull();
    expect(await verwaltungLesen1220({ ports: { sGet: async () => "kein objet", sicher: () => true } })).toBeNull();
    expect(verwaltungAuszug(await verwaltungLesen1220({ ports: { sGet: async () => null, sicher: () => true } })).dokumente).toEqual([]);   // absent sur le serveur : un registre vide, réel
    expect(Object.isFrozen(JE_NEU_1220)).toBe(true);
  });

  it("⑥ le fichier : aucune écriture, aucun rpc, aucune paie, aucun Projekte, aucune Personalakte lue", () => {
    const quelle = fs.readFileSync(path.join(__dirname, "..", "verwaltungLesen1220.js"), "utf8").replace(/\/\/.*$/gm, "");
    expect(/\b(sSet|sEntfernen|sSeriell|dualSchreiben|insert|upsert|delete|remove|setItem|rpc|fetch|setInterval|setTimeout|postMessage|sende|melde)\b|\.update\(/.test(quelle)).toBe(false);
    const imports = [...quelle.matchAll(/(?:import|from)\s*\(?\s*["']([^"']+)["']/g)].map((m) => m[1]).sort();
    expect(imports).toEqual(["../../../lib/leseFehler.js", "../../../lib/schalterKarte.js", "../../../lib/storage.js", "../../v2/anschluss/juges/richter.js", "../lesen/innen/_innen.js"]);   // 23.12. : le juge sans paie, pour « sperrt »
    expect(new RegExp(["l", "ohn"].join(""), "i").test(quelle.replace("RICHTER_OHNE_LOHN", ""))).toBe(false);
    expect(/projekt/i.test(quelle)).toBe(false);
    expect(quelle.includes("state:personalakte")).toBe(false);
  });
});
