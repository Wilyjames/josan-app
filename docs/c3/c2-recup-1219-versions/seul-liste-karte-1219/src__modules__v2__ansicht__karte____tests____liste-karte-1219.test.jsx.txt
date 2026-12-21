// ============================================================
//  C2-LISTE-KARTE (compte 2, lot F32) — concept 10.2 « Liste oder Karte » dans la Lage V2 complète.
//  ① modèle : une tuile par Baustelle (site seulement), compteurs en mots, ordre (le plus en défaut d'abord) ; aucune ville,
//    aucune adresse, aucun nom de Mitarbeiter ne passe, même si la donnée d'entrée en porte.
//  ② clé AUS (absente, « aus », « AN », « true », « », « ein ») : le rendu de la Lage = le rendu du fichier d'AVANT, à l'octet.
//  ③ AN : boutons aria-pressed Liste | Karte ; Karte = tuiles, l'Einsatz choisi reste marqué ; note « keine Koordinaten ».
//  ④ gardes : V2LageVoll.jsx sans ligne ajoutée (4 lignes complétées) ; pas de <select>, pas de px hors 1px, pas de paie,
//    aucune écriture, aucun service de cartes.
//  Données : copie de référence 17.2 (inventée) + données INVENTÉES (X, Y, Z).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_LISTE_KARTE, listeKarteAn } from "../schalter.js";
import { ortKarte, ortZeile, KARTE_HINWEIS } from "../modell.js";
import { OrtKarte, Umschalter } from "../ListeKarte.jsx";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { einsatzListe } from "../../lage/modell.js";
import { kopieVerdikte, KOPIE_JETZT } from "../../lage/kopie.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const HOST = "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
const BASIS = "d5ad28b54b";   // origin/reprise/c2-zugang-1219, départ du lot
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 0 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const QUELLE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "Mo 14.12.2026, 18:00", kopf: null, quellen: {} });
const PROPS = () => ({ quelle: QUELLE(), kette: KETTE, einsaetze: null, heute: "2026-12-14", onGehZu: () => {}, dossierAn: true });
const liste = (gruppen) => ({ gruppen: ["blockiert", "fragil", "bereit"].map((z) => ({ key: z, eintraege: gruppen.filter((v) => v.zustand === z) })) });

describe("concept 10.2 « Liste oder Karte » · ① modèle", () => {
  it("copie 17.2 : une tuile par Baustelle, le site bloqué d'abord, compteurs en mots", () => {
    const t = ortKarte(einsatzListe(kopieVerdikte(), { jetzt: KOPIE_JETZT }));
    expect(t.map((x) => x.stufe)).toEqual(["blockiert", "fragil"]);
    expect(t.map((x) => x.ort).sort()).toEqual(["A", "B"]);
    expect(t.reduce((s, x) => s + x.gesamt, 0)).toBe(2);
    expect(ortZeile(t[0])).toBe("1 blockiert");
    expect(ortZeile(t[1])).toBe("1 fragil");
  });
  it("ordre : blockiert → fragil → bereit, puis nombre de blocages, puis le nom ; ordre interne de la Lage gardé", () => {
    const v = [
      { id: "1", zustand: "bereit", baustelle: "Z" }, { id: "2", zustand: "fragil", baustelle: "Y" }, { id: "3", zustand: "blockiert", baustelle: "X" },
      { id: "4", zustand: "blockiert", baustelle: "W" }, { id: "5", zustand: "blockiert", baustelle: "W" }, { id: "6", zustand: "bereit", baustelle: "W" },
    ];
    const t = ortKarte(liste(v));
    expect(t.map((x) => x.ort)).toEqual(["W", "X", "Y", "Z"]);
    expect(t[0].zaehler).toEqual({ blockiert: 2, fragil: 0, bereit: 1 });
    expect(t[0].eintraege.map((x) => x.id)).toEqual(["4", "5", "6"]);
    expect(ortZeile(t[0])).toBe("2 blockiert · 1 bereit");
  });
  it("jamais de ville, d'adresse, de coordonnée ni de nom de Mitarbeiter, même si l'entrée en porte", () => {
    const v = [{ id: "9", kurz: "E9", zustand: "fragil", baustelle: "X", tag: "Mo", team: "SI",
      stadt: "Mannheim", ort: "Heidelberg", adresse: "Teststraße 1", plz: "69117", lat: 49.4, lon: 8.7,
      mitarbeiter: "Erika Muster", name: "Max Muster", personen: [{ name: "Erika Muster", wohnort: "Mannheim" }] }];
    const t = ortKarte(liste(v));
    expect(Object.keys(t[0].eintraege[0]).sort()).toEqual(["baustelle", "id", "kurz", "tag", "team", "zustand"]);
    const html = r(h(OrtKarte, { liste: liste(v) }));
    for (const verboten of ["Mannheim", "Heidelberg", "Teststraße", "69117", "49.4", "8.7", "Erika", "Max Muster"]) expect(html).not.toContain(verboten);
    expect(html).toContain(KARTE_HINWEIS);
  });
  it("liste vide ou absente : aucune tuile, aucune erreur", () => {
    expect(ortKarte(null)).toEqual([]);
    expect(ortKarte({ gruppen: [] })).toEqual([]);
    expect(r(h(OrtKarte, { liste: { gruppen: [] } }))).not.toContain('class="v2k-ort"');
  });
});

describe("concept 10.2 « Liste oder Karte » · ② clé AUS = hôte identique à l'octet", () => {
  it("le rendu de la Lage clé AUS = le rendu du V2LageVoll.jsx d'avant (même props)", async () => {
    const tmp = path.join(WURZEL, "src/modules/v2/ansicht/lage/.basis-liste-karte-1219.tmp.jsx");
    // l'hôte « d'avant » = l'hôte de la TÊTE moins les 4 ajouts exacts du montage cb5839e187 (chacun présent une seule fois) :
    // les textes posés ensuite par d'autres lots (C LANGUE 0f091c6ddc, null-statt-0 a131179421…) restent des deux côtés.
    const MONTAGE = [' import { useListeKarte } from "../karte/ListeKarte.jsx";   /* C2-LISTE-KARTE : Liste ↔ Karte (concept:v2_liste_karte_1219 ; AUS : rien) */',
      " const lk = useListeKarte();", "{lk.knopf}", "lk.karte ? lk.ansicht(liste, { gewaehlt, waehle: setWahl }) : "];
    let vorher = lies(HOST);
    for (const m of MONTAGE) { expect(vorher.split(m).length - 1, m).toBe(1); vorher = vorher.replace(m, ""); }
    expect(vorher).not.toMatch(/ListeKarte|\blk\./);
    fs.writeFileSync(tmp, vorher);
    try {
      const alt = await import(/* @vite-ignore */ tmp);
      for (const w of AUS_WERTE) {
        karte(w === undefined ? {} : { [V2_LISTE_KARTE]: w });
        expect(listeKarteAn(), String(w)).toBe(false);
        for (const startModus of ["prognose", "festgestellt", "simulation"]) {
          const p = { ...PROPS(), startModus };
          expect(r(h(LageVollAnsicht, p)), `${w} · ${startModus}`).toBe(r(h(alt.LageVollAnsicht, p)));
        }
      }
    } finally { fs.rmSync(tmp, { force: true }); }
  });
});

// I158d (19.12, C1 05:50Z n°1) : l'hôte « d'avant » figé (d5ad28b54b) ne diffère du rendu clé AUS de la tête QUE par deux
// changements de C1 (REPRISE), posés dans l'écran Lage hors du montage liste-karte, sous la seule clé de l'écran
// (concept:v2_ecran_lage_voll_1218) : C LANGUE 0f091c6ddc (V2LageVoll.jsx:84, « Schichten prüfen » → „Schichten prüfen“) et
// NULL-STATT-0 a131179421 (V2LageVoll.jsx:89, attribut data-v2l-gesamt). Chacun est présent UNE fois par rendu ; tout autre
// écart (un ajout sans clé, de qui que ce soit) fait rougir ce cas.
const C1_AENDERUNGEN = Object.freeze([
  ["Stornos stehen in « Schichten prüfen »", "Stornos stehen in „Schichten prüfen“"],   // 0f091c6ddc REPRISE (C LANGUE)
  ['<h3>Einsätze</h3><span class="v2e-leise">', '<h3>Einsätze</h3><span class="v2e-leise" data-v2l-gesamt="">'],   // a131179421 REPRISE (NULL-STATT-0)
]);
function mitC1(altHtml) {
  let s = altHtml;
  for (const [vor, nach] of C1_AENDERUNGEN) { if (s.split(vor).length - 1 !== 1) return null; s = s.replace(vor, nach); }
  return s;
}
describe("concept 10.2 « Liste oder Karte » · ②b clé AUS = l'hôte figé d5ad28b54b + les 2 changements C1 nommés, rien d'autre", () => {
  it("chaque valeur AUS, chaque mode : rendu de la tête = rendu figé avec exactement 0f091c6ddc et a131179421", async () => {
    const tmp = path.join(WURZEL, "src/modules/v2/ansicht/lage/.basis-liste-karte-1219-c1.tmp.jsx");
    fs.writeFileSync(tmp, basis(HOST));
    try {
      const alt = await import(/* @vite-ignore */ tmp);
      for (const w of AUS_WERTE) {
        karte(w === undefined ? {} : { [V2_LISTE_KARTE]: w });
        for (const startModus of ["prognose", "festgestellt", "simulation"]) {
          const p = { ...PROPS(), startModus };
          const erwartet = mitC1(r(h(alt.LageVollAnsicht, p)));
          expect(erwartet, `${w} · ${startModus} : changement C1 absent ou double`).not.toBe(null);
          expect(r(h(LageVollAnsicht, p)), `${w} · ${startModus}`).toBe(erwartet);
        }
      }
    } finally { fs.rmSync(tmp, { force: true }); }
  });
  it("contre-épreuve du juge : un octet de plus dans le rendu AUS → différent ; un changement C1 manquant → null", () => {
    const a = '<p>Stornos stehen in « Schichten prüfen »</p><h3>Einsätze</h3><span class="v2e-leise">2</span>';
    expect(mitC1(a)).toBe('<p>Stornos stehen in „Schichten prüfen“</p><h3>Einsätze</h3><span class="v2e-leise" data-v2l-gesamt="">2</span>');
    expect(mitC1(a) === mitC1(a) + " ").toBe(false);
    expect(mitC1(a.replace("« Schichten prüfen »", "x"))).toBe(null);
    expect(mitC1(a + a)).toBe(null);
  });
});

describe("concept 10.2 « Liste oder Karte » · ③ AN", () => {
  it("la Lage porte la bascule : Liste pressée à l'ouverture, Karte non ; la liste d'hier reste rendue", () => {
    karte({ [V2_LISTE_KARTE]: "an" });
    expect(listeKarteAn()).toBe(true);
    const html = r(h(LageVollAnsicht, PROPS()));
    expect(html).toContain('data-v2k-umschalter=""');
    expect(html).toMatch(/aria-pressed="true"[^>]*data-darstellung="liste"/);
    expect(html).toMatch(/aria-pressed="false"[^>]*data-darstellung="karte"/);
    expect(html).toContain('data-geste="v2l-einsatz"');
    expect(html).not.toContain("data-v2k-karte");
  });
  it("Umschalter : deux vrais boutons, groupe nommé ; Karte : tuiles, l'Einsatz choisi marqué", () => {
    const u = r(h(Umschalter, { wert: "karte", setze: () => {} }));
    expect(u.match(/<button type="button"/g).length).toBe(2);
    expect(u).toContain('role="group" aria-label="Darstellung"');
    const l = einsatzListe(kopieVerdikte(), { jetzt: KOPIE_JETZT });
    const id = l.gruppen[1].eintraege[0].id;
    const k = r(h(OrtKarte, { liste: l, gewaehlt: { id } }));
    expect(k.match(/class="v2k-ort"/g).length).toBe(2);
    expect(k).toMatch(new RegExp(`aria-pressed="true" data-geste="v2k-einsatz" data-verdikt="${id}"`));
    expect(k).toContain("Baustelle");
  });
});

describe("concept 10.2 « Liste oder Karte » · ④ gardes", () => {
  it("V2LageVoll.jsx : aucune ligne ajoutée ; les 4 compléments présents, une fois chacun", () => {
    const s = lies(HOST);
    expect(s.split("\n").length).toBe(basis(HOST).split("\n").length);
    for (const f of ['import { useListeKarte } from "../karte/ListeKarte.jsx";', "const lk = useListeKarte();", "{lk.knopf}</div>", "{lk.karte ? lk.ansicht(liste, { gewaehlt, waehle: setWahl }) : liste.gruppen.map("])
      expect(s.split(f).length - 1, f).toBe(1);
  });
  it("karte/ : pas de <select>, pas de px hors 1px, pas de paie, aucune écriture, aucun service de cartes", () => {
    const D = "src/modules/v2/ansicht/karte";
    for (const f of fs.readdirSync(path.join(WURZEL, D)).filter((n) => /\.(jsx?|mjs)$/.test(n))) {
      const s = lies(`${D}/${f}`);
      expect(s, f).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/supabase|lohn|AbwesenheitenView|vertretungQuelle|woche\.js/i);
      expect(s, f).not.toMatch(/\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\(|fetch\()/);
      expect(s, f).not.toMatch(/leaflet|maplibre|mapbox|openstreetmap|googleapis|tile\./i);
    }
  });
});
