// PS-C6 · 20.12.2026 — banc de fix:planspiel_innen_listen_1220 (listes à plat des intérieurs Baustelle et Mitarbeiter).
//  ① AUS (absente, « aus », « ein », true, carte illisible) : le balisage est celui de la BASE 437ee538df, octet pour octet
//     (empreintes sha256 prises sur les fichiers de la base, mêmes cas, TZ=UTC et TZ=Europe/Berlin).
//  ② AN : chaque liste est rendue (date TT.MM.JJJJ, mot de statut) ; une source absente s'écrit « nicht gelesen », une liste lue
//     et vide « keine … » ; un Mitarbeiter ne voit que « Du » ; ni paie, ni motif d'absence, ni id, ni ville.
//  ③ aucune écriture, aucune lecture : le module de vue n'importe ni dépôt, ni Supabase, ni fetch.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { faelle, MA_MIT_LISTEN, BAU_OHNE_LISTEN } from "./_listen1220-faelle.jsx";

const { default: BaustelleAnsicht, BaustelleFrise } = await import("../baustelle.jsx");
const { default: MitarbeiterAnsicht } = await import("../mitarbeiter.jsx");
const { LISTEN_SCHALTER, datumLang, statusWort } = await import("../listen1220.jsx");
const { PIEGES } = await import("./bankdaten.js");

const KEY = "fix:planspiel_innen_listen_1220";
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16);
const sichtbar = (h) => h.replace(/<[^>]+>/g, " ");
const alle = () => faelle({ Frise: BaustelleFrise, BaustelleAnsicht, MitarbeiterAnsicht });
afterEach(() => schalterLeserSetzen(null));

// Empreintes de la BASE 437ee538df (baustelle.jsx et mitarbeiter.jsx d'avant), mêmes cas, UTC = Berlin.
const BASIS = {
  frise: ["8b3c7e90ceebbe28", 3573], friseOhneListen: ["9ba0fb79363a4737", 2971], baustelleAnsicht: ["47c67e68674c444b", 15675],
  mitarbeiter: ["d7b2af8d852e3e43", 4261], mitarbeiterListen: ["2fda80b94dc9e034", 4098], mitarbeiterSelbst: ["c03ab2cb4fde21e7", 4080],
  mitarbeiterOhneListen: ["6db71e34dc18f802", 4368],
};

describe("fix:planspiel_innen_listen_1220 — clé AUS = octet de la base", () => {
  it("le nom de la clé", () => expect(LISTEN_SCHALTER).toBe(KEY));
  it("AUS (clé absente) : les 7 cas rendent la base, octet pour octet", () => {
    const f = alle();
    for (const [k, [h, n]] of Object.entries(BASIS)) { expect(f[k].length, k).toBe(n); expect(sha(f[k]), k).toBe(h); }
  });
  it("AUS pour toute valeur non « an » et carte illisible", () => {
    for (const v of ["aus", "ein", "AN", true, 1, null]) {
      schalterLeserSetzen(() => ({ [KEY]: v }));
      const f = alle();
      for (const [k, [h]] of Object.entries(BASIS)) expect(sha(f[k]), `${k}=${String(v)}`).toBe(h);
    }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    const f = alle();
    for (const [k, [h]] of Object.entries(BASIS)) expect(sha(f[k]), k).toBe(h);
  });
  it("contre-épreuve : AN change le balisage (le banc voit la différence)", () => {
    schalterLeserSetzen(() => ({ [KEY]: "an" }));
    const f = alle();
    for (const k of ["frise", "mitarbeiter", "mitarbeiterListen"]) expect(sha(f[k]), k).not.toBe(BASIS[k][0]);
  });
});

describe("fix:planspiel_innen_listen_1220 — clé AN : chaque liste est rendue", () => {
  const an = () => schalterLeserSetzen(() => ({ [KEY]: "an" }));
  it("Baustelle : Tagesberichte et Leistungsnachweise de KW 51 (date TT.MM.JJJJ + mot de statut)", () => {
    an();
    const v = sichtbar(alle().frise);
    for (const t of ["KW 51", "Berichte", "Tagesberichte", "Leistungsnachweise", "15.12.2026", "eingereicht", "14.12.2026", "geprüft"]) expect(v, t).toContain(t);
    for (const p of PIEGES) expect(v, p).not.toContain(p);
  });
  it("Baustelle sans aucune liste lue : « nicht gelesen » partout, jamais 0", () => {
    an();
    const v = sichtbar(alle().friseOhneListen);
    expect(v.match(/nicht gelesen/g).length).toBeGreaterThanOrEqual(4);   // Unterkunft, Tagesberichte, Leistungsnachweise, Material/Fahrzeuge
    expect(v).toContain("Material: nicht gelesen");
    expect(v).toContain("Fahrzeuge: nicht gelesen");
    expect(v).not.toMatch(/\b0 (Tagesberichte|Leistungsnachweise|Schichten)/);
  });
  it("Mitarbeiter : Tankanfragen, Tagesberichte, LN de la KW seulement (pas le 30.12., pas un autre MA)", () => {
    an();
    const v = sichtbar(alle().mitarbeiterListen);
    for (const t of ["Tankanfragen", "Tagesberichte", "Leistungsnachweise", "16.12.2026", "abgelehnt", "15.12.2026", "eingereicht", "14.12.2026", "geprüft"]) expect(v, t).toContain(t);
    expect(v).not.toContain("30.12.2026");
    for (const p of [...PIEGES, "87", "betrag"]) expect(v, p).not.toContain(p);
    // les 3 listes de m1 : 1 entrée chacune (m2 n'est pas affiché ici)
    expect(v.match(/\d{2}\.\d{2}\.2026/g).filter((d) => ["15.12.2026", "16.12.2026", "14.12.2026"].includes(d)).length).toBeGreaterThanOrEqual(3);
  });
  it("Mitarbeiter sans ces sources : « nicht gelesen », jamais 0 ni liste vide inventée", () => {
    an();
    const v = sichtbar(alle().mitarbeiterOhneListen);
    for (const t of ["Tankanfragen", "Tagesberichte", "Leistungsnachweise"]) expect(v, t).toContain(t);
    expect(v.match(/nicht gelesen/g).length).toBeGreaterThanOrEqual(3);
  });
  it("un Mitarbeiter voit « Du » et lui seul ; jamais un autre nom, un motif d'absence ou une ville", () => {
    an();
    const v = sichtbar(alle().mitarbeiterSelbst);
    expect(v).toContain("Du");
    for (const p of [...PIEGES, "Anna Muster", "Bert Beispiel", "Cem Celik", "m2", "m3"]) expect(v, p).not.toContain(p);
  });
  it("liste lue et vide : « keine in KW 51 » (réel) ; date illisible : « Datum nicht gelesen » ; statut inconnu : rien", () => {
    an();
    const leer = { domaene: "baustelle", kw: "2026-W51", stand: { heute: "2026-12-16" }, objekte: { schichten: [], unterkunft: [], tagesberichte: [], ln: [{ datum: "kaputt", status: "xyz_code" }] } };
    const v = sichtbar(require_render(leer));
    expect(v).toContain("keine in KW 51");
    expect(v).toContain("Datum nicht gelesen");
    expect(v).not.toContain("xyz_code");
    expect(datumLang("2026-12-04")).toBe("04.12.2026");
    expect(statusWort("GEPRUEFT")).toBe("geprüft");
    expect(statusWort("zahlung_offen")).toBe("");
  });
});

import { renderToStaticMarkup } from "react-dom/server";
function require_render(innen) { return renderToStaticMarkup(<BaustelleFrise innen={innen} />).replace(/<style>[\s\S]*?<\/style>/g, ""); }

describe("fix:planspiel_innen_listen_1220 — rien ne s'écrit, rien ne se lit", () => {
  const src = fs.readFileSync(path.resolve(__dirname, "../listen1220.jsx"), "utf8");
  it("imports : seulement schalterKarte et _spezial.js ; aucun dépôt, Supabase, fetch, stockage", () => {
    const imports = [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
    expect(imports.sort()).toEqual(["../../../../../lib/schalterKarte.js", "./_spezial.js"]);
    expect(src).not.toMatch(/\b(insert|update|upsert|delete|rpc|fetch|sGet|sSet|supabase|localStorage|XMLHttpRequest)\b\s*\(/i);
    expect(src).not.toMatch(/repository|Repository|supabase/);
  });
  it("règles d'interface : pas de <select>, pas de px sauf 1px, pas de lookbehind, jamais « h » pour les heures, pas de paie", () => {
    expect(src).not.toMatch(/<select/i);
    expect([...src.matchAll(/(\d*\.?\d+)px/g)].map((m) => m[1]).filter((n) => n !== "1")).toEqual([]);
    expect(src).not.toMatch(/\(\?<[=!]/);
    expect(src).not.toMatch(new RegExp(["loh" + "n", "gehalt", "betrag", "preis"].join("|"), "i"));   // le nom de la paie n'est pas écrit en clair ici
  });
  it("les sources de test : les champs de paie et de motif sont présents dans la source (piège) mais absents de l'écran", () => {
    expect(JSON.stringify(MA_MIT_LISTEN)).toContain("Krankheit");
    expect(Object.keys(BAU_OHNE_LISTEN)).toEqual(["baustellen", "mitarbeiter", "schichten"]);
  });
});
