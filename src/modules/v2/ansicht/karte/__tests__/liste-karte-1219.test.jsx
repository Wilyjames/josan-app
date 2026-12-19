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
    // C2-INTEGRATION : d'autres lots complètent aussi V2LageVoll (audit-04-05, langue) → base = l'hôte de la vague sans liste-karte
    // (c2-langue @6697356a37 : diff avec l'intégration = exactement les 4 lignes de liste-karte), sinon le départ du lot.
    const aktuell = fs.readFileSync(path.join(WURZEL, HOST), "utf8");
    // C2-DEFAUTS-ESSAI-N (I72) : dans l'essai (ESSAI-N-PLUS, PRÊT reprise 2 @830bb310fd), V2LageVoll porte aussi des lots ACCEPTÉS
    // venus après la vague (pose n : NULL-STATT-0 a131179421 data-v2l-gesamt ; C2-ZUGANG-C1 PRÊT F41 0e97524152 : style de la Kette).
    // Base mise à jour : l'hôte ACTUEL moins les seuls ajouts de liste-karte (cb5839e187, calculés depuis son diff, chacun trouvé une fois).
    const imEssai = (() => { try { for (const c of ["d740a110be", "3fe2e0148c"]) execFileSync("git", ["merge-base", "--is-ancestor", c, "HEAD"], { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; } })();
    const ohneListeKarte = () => {
      const d = execFileSync("git", ["show", "--format=", "cb5839e187", "--", HOST], { cwd: WURZEL, encoding: "utf8" }).split("\n");
      const weg = d.filter((l) => /^-[^-]/.test(l)).map((l) => l.slice(1)), dazu = d.filter((l) => /^\+[^+]/.test(l)).map((l) => l.slice(1));
      expect(weg.length).toBe(dazu.length);
      let s = aktuell;
      weg.forEach((alt, i) => {
        const neu = dazu[i]; let a = 0; while (a < alt.length && alt[a] === neu[a]) a++;
        let e = 0; while (e < alt.length - a && alt[alt.length - 1 - e] === neu[neu.length - 1 - e]) e++;
        expect(alt.length, "liste-karte n'ajoute que des morceaux").toBe(a + e);
        const stueck = neu.slice(a, neu.length - e);
        expect(s.split(stueck).length - 1, stueck).toBe(1);
        s = s.replace(stueck, "");
      });
      const AKZEPTIERT = ["d740a110be", "3fe2e0148c", "ad4ec5687a", "0e97524152"];   // pose n · intégration PRÊT 6 · rouges-base · ZUGANG-C1 F41
      const istIn = (c, z) => { try { execFileSync("git", ["merge-base", "--is-ancestor", c, z], { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; } };
      for (const c of execFileSync("git", ["log", "--no-merges", "--format=%h", "6697356a37..HEAD", "--", HOST], { cwd: WURZEL, encoding: "utf8" }).split("\n").filter(Boolean))
        expect([c, AKZEPTIERT.some((z) => istIn(c, z))]).toEqual([c, true]);
      return s;
    };
    fs.writeFileSync(tmp, imEssai ? ohneListeKarte() : aktuell.includes("ArbeitsstandMarke") ? execFileSync("git", ["show", `6697356a37:${HOST}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8") : basis(HOST));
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

// C2-BANCS-UNIQUES (I90, garde venue de C2-CODIERT-GETESTET) : nos quatre compléments de V2LageVoll.jsx, à la chaîne près.
const LK = [[" import { useListeKarte } from \"../karte/ListeKarte.jsx\";   /* C2-LISTE-KARTE : Liste ↔ Karte (concept:v2_liste_karte_1219 ; AUS : rien) */", ""], [" const lk = useListeKarte();", ""], ["{lk.knopf}</div>", "</div>"],
  ["{lk.karte ? lk.ansicht(liste, { gewaehlt, waehle: setWahl }) : liste.gruppen.map(", "{liste.gruppen.map("]];
const ohneUns = (s) => LK.reduce((t, [a, b]) => { if (t.split(a).length - 1 !== 1) throw new Error(`complément absent ou double : ${a}`); return t.replace(a, b); }, s);

describe("concept 10.2 « Liste oder Karte » · ④ gardes", () => {
  it("l'hôte sans nos compléments : aucune trace de la Karte, autant de lignes, 4 lignes seulement (garde I77)", () => {
    const s = lies(HOST), o = ohneUns(s);
    expect(o).not.toMatch(/ListeKarte|\blk\.|useListeKarte|v2_liste_karte/);
    expect(o.split("\n").length).toBe(s.split("\n").length);
    expect(s.split("\n").map((l, i) => (l === o.split("\n")[i] ? null : i)).filter((i) => i != null)).toHaveLength(4);
  });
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
