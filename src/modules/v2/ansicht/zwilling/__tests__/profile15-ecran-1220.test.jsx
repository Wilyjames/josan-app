// V2-PROFILE15 (compte 3, 20.12.2026) — concept §11 : l. 831 (tableau des 15 profils rapproché des droits réels, sans créer de
// permission), l. 859 (fonction · profil · compte · personne ; une personne, plusieurs fonctions), l. 868 (capacité = plages de travail).
// Clé concept:v2_profile15_ecran_1220 (AUS). Lancé sous bank-wache, 1 worker, TZ=UTC puis Europe/Berlin.
//  ① clé AUS (absente, "aus", "AN", "1", true) = la base À L'OCTET, CALCULÉE à l'exécution (merge-base, _basisAbdruck.js ; aucune empreinte
//     figée) sur 9 scènes ; contre-épreuve : l'écart injecté dans la base se voit ; clé AN seule (echte AUS / sans reel / MA) : octet.
//  ② clé AN + echte AN + reel AN : 3 boutons, 15 fiches dans l'ordre du concept, droits = ceux de la table lue, rien de créé ; sans
//     source : « nicht gelesen » / « nicht gemessen », jamais 0 ; aucune trace de paie, de motif, d'id, de ville, de Planspiel.
//  ③ le calcul pur : comptes / personnes (une personne, plusieurs fonctions), « Funktion besetzt », capacité plafonnée à 10 Std.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from "vitest";
import { basisAbdruck } from "../../../anschluss/__tests__/_basisAbdruck.js";
import { zeigen, SZENEN, PROFILE15 } from "./_profile15Szenen.jsx";
import { OrganisationEcht } from "../OrganisationEcht.jsx";
import { organisationBild, kontenJeProfil, rechteQuelle, kapazitaetText } from "../../../arbeit/organisation.js";
import { PROFILE_15 } from "../../../arbeit/profile15.js";
import { alsProfil, rechteLeeren, ZEILEN } from "./_rechteLokal1219.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { rechteTabelle, ROLLE_ZU_DROLE } from "../../../../../lib/rechteSpeicher.js";

const WURZEL = process.cwd();
const stellen = (ms) => vi.setSystemTime(new Date(ms));
const bild = (n, extra) => zeigen(n, extra, { stellen });
const knoepfe = (html) => [...html.matchAll(/data-modus-wahl="([a-z]+)"/g)].map((m) => m[1]);
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ");

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); rechteLeeren(); });

describe("① clé AUS = la base à l'octet (CALCULÉE) ; contre-épreuves", () => {
  let F;
  beforeAll(() => { F = basisAbdruck({ wurzel: WURZEL, szenen: "../../ansicht/zwilling/__tests__/_profile15Szenen.jsx" }); }, 900000);
  it("la base est calculée (merge-base, aucun sha dans le banc) et rend les scènes", () => {
    expect(F.sha).toMatch(/^[0-9a-f]{40}$/);
    expect(Object.keys(F.html).sort()).toEqual(Object.keys(SZENEN).sort());
  });
  for (const n of Object.keys(SZENEN)) {
    it(`scène ${n} : clé absente, "aus", "AN", "1", true → octet identique à la base`, () => {
      for (const extra of [{}, { [PROFILE15]: "aus" }, { [PROFILE15]: "AN" }, { [PROFILE15]: "1" }, { [PROFILE15]: true }]) {
        const x = bild(n, extra);
        expect(Buffer.compare(Buffer.from(x, "utf8"), Buffer.from(F.html[n], "utf8")), `${n} ${JSON.stringify(extra)}`).toBe(0);
      }
    });
  }
  it("clé AN seule, mais echte AUS / sans zwilling_reel / profil sans accès : octet identique à la base", () => {
    for (const n of ["kopieStart", "kopieOrganisation", "echtOhneReel", "mitarbeiter"]) {
      expect(bild(n, { [PROFILE15]: "an" }), n).toBe(F.html[n]);
    }
  });
  it("CONTRE-ÉPREUVE : clé AN + echte AN + reel AN → le mode Organisation change (3e bouton, 15 fiches), le reste non", () => {
    const x = bild("echtOrganisation", { [PROFILE15]: "an" });
    expect(x).not.toBe(F.html.echtOrganisation);
    expect(knoepfe(F.html.echtOrganisation)).toEqual(["unternehmen", "karte"]);
    expect(knoepfe(x)).toEqual(["unternehmen", "karte", "organisation"]);
    expect((x.match(/data-org-zeile/g) || []).length).toBe(15);
    expect(bild("echtStart", { [PROFILE15]: "an" })).not.toBe(F.html.echtStart);   // le bouton est là dès l'ouverture
    expect(knoepfe(bild("echtStart", { [PROFILE15]: "an" }))).toEqual(["unternehmen", "karte", "organisation"]);
  });
  it("CONTRE-ÉPREUVE : un écart injecté dans la base (V2Zwilling.jsx du worktree) → la comparaison est ROUGE", () => {
    const M = basisAbdruck({ wurzel: WURZEL, szenen: "../../ansicht/zwilling/__tests__/_profile15Szenen.jsx", mutation: (dir) => {
      const f = path.join(dir, "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"); const alt = fs.readFileSync(f, "utf8");
      const satz = 'aria-label={tt("Ansicht")}';
      if (alt.split(satz).length - 1 !== 1) throw new Error("NON PROUVÉ : repère absent de la base");
      fs.writeFileSync(f, alt.replace(satz, 'aria-label={tt("Ansicht") + "X"}'));
    } });
    expect(bild("echtStart")).not.toBe(M.html.echtStart);
    expect(bild("echtStart")).toBe(F.html.echtStart);
  }, 900000);
  it("base introuvable → Error « NON PROUVÉ » (jamais un vert)", () => {
    expect(() => basisAbdruck({ wurzel: WURZEL, ref: "origin/reprise/gibt-es-nicht-1220", szenen: "_profile15Szenen.jsx" })).toThrow(/^NON PROUVÉ/);
  });
});

describe("② clé AN : le tableau des quinze profils", () => {
  const AN = { [PROFILE15]: "an" };
  it("15 fiches, dans l'ordre du concept §11, avec question et première action mot pour mot", () => {
    const x = bild("echtOrganisation", AN);
    const namen = [...x.matchAll(/<article[^>]*data-profil="([a-z]+)"/g)].map((m) => m[1]);
    expect(namen).toEqual(PROFILE_15.map((p) => p.profil));
    const t = text(x);
    for (const p of PROFILE_15) { expect(t).toContain(p.name); expect(t).toContain(p.frage); expect(t).toContain(p.ersteAktion); }
  });
  it("droits = la table lue par l'app (nombre de vues « ansicht.* »), rien de créé", () => {
    const x = bild("echtOrganisation", AN);
    const ROLLE_ZU = ROLLE_ZU_DROLE;   // lib/rechteSpeicher.js : rôle serveur → profil de l'écran
    const erwartet = {};
    for (const z of ZEILEN) if (z.permission.startsWith("ansicht.") && ROLLE_ZU[z.rolle]) erwartet[ROLLE_ZU[z.rolle]] = (erwartet[ROLLE_ZU[z.rolle]] || 0) + 1;
    for (const p of PROFILE_15) {
      const m = new RegExp(`data-profil="${p.profil}"[\\s\\S]*?data-org-rechte="">([^<]*)<`).exec(x);
      expect(m, p.profil).toBeTruthy();
      expect(m[1], p.profil).toBe(erwartet[p.profil] ? `${erwartet[p.profil]} Ansichten konfiguriert` : "ohne Ansicht konfiguriert");
    }
    expect(text(x)).toContain("die Tabelle schafft kein Recht");
    expect(x).not.toMatch(/Recht(e)? (erteilt|vergeben|hinzu)/i);
  });
  it("sans source : Konten, Personen « nicht gelesen », Kapazität « nicht gemessen », Resultate « nicht gelesen » ; aucun 0 inventé", () => {
    const x = bild("echtOrganisation", AN);
    expect((x.match(/data-org-konten="">nicht gelesen</g) || []).length).toBe(15);
    expect((x.match(/data-org-personen="">nicht gelesen</g) || []).length).toBe(15);
    expect((x.match(/data-org-kapazitaet="">nicht gemessen</g) || []).length).toBe(15);
    expect(x).not.toContain("data-org-besetzt");
    const erg = [...x.matchAll(/data-org-ergebnisse="">([\s\S]*?)<\/div><div class="v2z-feld" data-org-vier/g)].map((m) => m[1]);
    expect(erg.length).toBe(15);
    for (const e of erg) { expect(text(e)).toContain("nicht gelesen"); expect(text(e)).not.toMatch(/\) 0\b/); }
  });
  it("table des droits pas lue : « Rechte nicht gelesen » (jamais le standard du code)", () => {
    schalterLeserSetzen(() => ({ [PROFILE15]: "an" }));
    alsProfil("chefin"); expect(rechteTabelle()).not.toBeNull();   // la table existe dans l'app ; l'écran reçoit « pas lue » (banc)
    const html = r(h(OrganisationEcht, { daten: { tabelle: null } }));
    expect((html.match(/data-org-rechte="">Rechte nicht gelesen</g) || []).length).toBe(15);
    expect(text(html)).toContain("Rechte nicht gelesen.");
  });
  it("MA / sans profil : « Keine Berechtigung », aucune fiche, aucun nom de profil (et V2Modi sans le bouton : octet de la base, ①)", () => {
    for (const p of ["mitarbeiter", ""]) {
      alsProfil(p);
      const html = r(h(OrganisationEcht, { daten: {} }));
      expect(html).toContain("Keine Berechtigung"); expect(html).not.toContain("data-org-zeile");
      for (const q of PROFILE_15) expect(html).not.toContain(q.name);
    }
  });
  it("aucune trace de paie, de motif d'absence, d'id technique, de ville, de Planspiel, de montant ; unités « Std. »", () => {
    for (const n of ["echtOrganisation", "echtOrganisationVerwaltung"]) {
      const x = bild(n, AN), t = text(x);
      expect(t).not.toMatch(/Planspiel|Urlaub|Krank|Elternzeit|Abwesenheitsgrund/);
      expect(t).not.toMatch(/\d[\d.,]* ?€/);
      expect(x).not.toMatch(/v2·|[0-9a-f]{8}-[0-9a-f]{4}-|MA-0\d|e0\d\b/);
      expect(t).not.toMatch(/\b\d+ ?h\b/);
      expect(t).toContain("Privater Grund ausgeblendet.");
      expect(t).toContain("Std.");
      expect(x).not.toMatch(/\d{2}\.\d{2}\.\d{2}\b/);
    }
  });
  it("sans données injectées, l'écran ne fait aucune lecture réseau ni écriture (source)", () => {
    for (const f of ["src/modules/v2/ansicht/zwilling/OrganisationEcht.jsx", "src/modules/v2/arbeit/organisation.js"]) {
      const q = fs.readFileSync(path.join(WURZEL, f), "utf8");
      expect(q).not.toMatch(/supabase|fetch\(|localStorage|sessionStorage|XMLHttpRequest|\.rpc\(|\.insert\(|\.update\(|\.upsert\(/);
      expect(q).not.toMatch(/(?:^|[^\w])\d+px\b|<select|\(\?<[=!]/);
    }
  });
  it("source : le branchement de V2Modi", () => {
    const q = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"), "utf8");
    expect(q).toMatch(/const org = kopieGesperrt\(\) && v2Profile15EcranAn\(\) && organisationErlaubt\(\);/);
    expect(q).toMatch(/\(org && x\.id === "organisation"\)/);
    expect(q).toMatch(/\{modus === "organisation" && org \? <OrganisationEcht \/> : null\}/);
    expect(q).toMatch(/\{modus === "szenarien" && !kopieGesperrt\(\) \?/);
  });
});

describe("③ le calcul pur (données injectées, inventées)", () => {
  const konten = [
    { konto: "k1", profil: "einsatzleiter", person: "p1" }, { konto: "k2", profil: "einsatzleiter", person: "p2" },
    { konto: "k3", profil: "teamleiter", person: "p1" }, { konto: "k4", profil: "fuhrpark", person: "p3" },
  ];
  it("Konten pas lus → « nicht gelesen », jamais 0", () => {
    const k = kontenJeProfil(null);
    for (const p of PROFILE_15) expect(k[p.profil]).toEqual({ stand: "nicht gelesen", konten: null, personen: null, mehrfach: null, besetzt: null });
  });
  it("une personne, plusieurs fonctions ; la fonction reste tant qu'un autre compte la porte", () => {
    const k = kontenJeProfil(konten, ["p1"]);
    expect(k.einsatzleiter).toEqual({ stand: "gelesen", konten: 2, personen: 2, mehrfach: 1, besetzt: true });   // p1 absent : k2 (p2) reste
    expect(k.teamleiter).toEqual({ stand: "gelesen", konten: 1, personen: 1, mehrfach: 1, besetzt: false });   // son seul compte est celui de p1
    expect(k.fuhrpark.besetzt).toBe(true);
    expect(k.chefin).toEqual({ stand: "gelesen", konten: 0, personen: 0, mehrfach: 0, besetzt: null });   // aucun compte lu pour ce profil : pas de « nein » inventé
    expect(kontenJeProfil(konten, null).einsatzleiter.besetzt).toBeNull();   // absences pas lues → pas de réponse
  });
  it("la capacité se déduit des plages (10 Std. par jour au plus), jamais du nombre de règles", () => {
    const plagen = [{ profil: "einsatzleiter", von: 0, bis: 720 }, { profil: "einsatzleiter", von: 1440, bis: 1440 + 300 }, { profil: "fuhrpark", von: 0, bis: 60 }];
    const b = organisationBild({ plagen });
    const z = Object.fromEntries(b.zeilen.map((x) => [x.profil, x.kapazitaetMin]));
    expect(z.einsatzleiter).toBe(600 + 300);   // 12 Std. plafonnées à 10, + 5 Std.
    expect(z.fuhrpark).toBe(60); expect(z.chefin).toBe(0);   // plages LUES : un profil sans plage n'a réellement aucune minute
    expect(kapazitaetText(900)).toBe("15 Std."); expect(kapazitaetText(630)).toBe("10,5 Std."); expect(kapazitaetText(null)).toBe("nicht gemessen");
    expect(organisationBild({}).zeilen.every((x) => x.kapazitaetMin === null)).toBe(true);
    expect(organisationBild({ plagen: [] , regeln: 99 }).zeilen.every((x) => x.kapazitaetMin === 0)).toBe(true);   // le nombre de règles n'entre pas
  });
  it("l'écran montre les données injectées (comptes, personnes, besetzt, Std.) sans un id", () => {
    alsProfil("chefin");
    const html = r(h(OrganisationEcht, { daten: { tabelle: rechteTabelle(), konten, abwesend: ["p1"], plagen: [{ profil: "einsatzleiter", von: 0, bis: 480 }] } }));
    const t = text(html);
    expect(t).toContain("2 · 1 mit mehreren Funktionen");   // Einsatzleitung : 2 personnes dont 1 à plusieurs fonctions
    expect(t).toContain("8 Std.");
    expect(html).toMatch(/data-org-besetzt="">ja</); expect(html).toMatch(/data-org-besetzt="">nein</);
    expect(html).not.toMatch(/\bp[123]\b|\bk[1-4]\b/);
  });
  it("rechteQuelle : table absente ou vide → null ; aucun droit « ansicht » → « ohne Ansicht »", () => {
    expect(rechteQuelle(null)).toBeNull(); expect(rechteQuelle(new Map())).toBeNull();
    const q = rechteQuelle(new Map([["sonder.x", new Set(["chefin"])], ["ansicht.plan", new Set(["teamleiter"])]]));
    expect(q.ansichtenVon("chefin")).toEqual([]); expect(q.ansichtenVon("teamleiter")).toEqual(["ansicht.plan"]); expect(q.istProfil("chefin")).toBe(true);
    const b = organisationBild({ tabelle: new Map([["sonder.x", new Set(["chefin"])], ["ansicht.plan", new Set(["teamleiter"])]]) });
    expect(b.zeilen.find((z) => z.profil === "chefin").rechte.stand).toBe("ohne Ansicht");
    expect(b.zeilen.find((z) => z.profil === "fuhrpark").rechte.stand).toBe("kein Profil in der Rechtematrix");
    expect(b.rechteZusaetzlich).toEqual([]);
  });
});
