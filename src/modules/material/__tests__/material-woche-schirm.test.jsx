// ============================================================
//  11.11.2026 · RÉCAPITULATIF DE LA SEMAINE — MATERIAL, l'écran.
//  HOTFIX-FLOTTE, complément 2 de le propriétaire, point 4. Lecture seule.
//  TOUTES LES DONNÉES SONT FICTIVES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialWocheRecap from "../components/MaterialWocheRecap.jsx";
import MaterialModulKopf from "../components/MaterialModulKopf.jsx";

const MONTAG = "2026-11-09";
// L'HEURE EST FIXÉE : le loyer d'une location ouverte s'arrête à AUJOURD'HUI
// (`mietTage`), donc sans horloge figée ce banc dirait autre chose demain.
const HEUTE = "2026-11-11T10:00:00+01:00";   // mercredi de la semaine affichée
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(HEUTE)); });
afterEach(() => { vi.useRealTimers(); });
const inventar = [{ id: "a1", name: "Leitkegel", einheit: "Stück", preis: 14 }];
const bew = (tag, uhr, x) => ({ id: `${tag}-${uhr}-${x.typ}`, ts: new Date(`${tag}T${uhr}:00+01:00`).toISOString(), ...x });
const bewegungen = [
  bew("2026-11-09", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 20, baustelle: "Bahnhof Nord" }),
  bew("2026-11-12", "16:00", { artikelId: "a1", typ: "rueckgabe", menge: 8, baustelle: "Bahnhof Nord" }),
];
const miete = [{ id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" },
  baustelle: "Bahnhof Nord", beginn: "2026-11-09", rueckgabeGeplant: "2026-12-10", preisArt: "tag", preis: 45,
  nebenkosten: [{ art: "kaution", betrag: 500 }], status: "im_einsatz" }];
const mat = { inventar, bewegungen, miete, rueckgaben: [] };
const ecran = (drole, extra = {}) => renderToStaticMarkup(createElement(MaterialWocheRecap,
  { mat, weeks: [{ monday: MONTAG, blocks: [] }], week: { monday: MONTAG }, drole, ...extra }));

describe("l'écran du récapitulatif", () => {
  it("montre la semaine, les chiffres et la ligne de la Baustelle", () => {
    const h = ecran("material");
    expect(h).toContain('data-anker="material-woche-recap"');
    expect(h).toContain("WOCHENRÜCKBLICK MATERIAL");
    expect(h).toContain("09.11.2026");
    expect(h).toContain("15.11.2026");
    expect(h).toContain('data-baustelle="Bahnhof Nord"');
    expect(h).toContain("ausgegeben");
  });

  it("les montants sont derrière mieteGeldSicht — la Materialwirtschaft les voit", () => {
    const h = ecran("material");
    expect(h).not.toContain('data-anker="material-woche-ohne-betraege"');
    expect(h).toContain("Mietkosten der Woche");
    expect(h).toMatch(/\d+,\d\d\s*€/);
  });

  it("LE LOYER NE FACTURE PAS L'AVENIR : la semaine en cours ne compte que jusqu'à aujourd'hui", () => {
    // Minibagger à 45 €/jour, Beginn le lundi 09.11, location encore ouverte.
    // La semaine affichée est celle du 09 au 15.11, mais `mietTage` s'arrête à
    // AUJOURD'HUI (mercredi 11.11) : 3 jours = 135 €, pas 7 × 45 = 315 €.
    // C'est la règle de `mietKosten`/`kostenImMonat` (miete.js), reprise telle
    // quelle — une location ouverte ne doit jamais présenter de loyer à venir.
    const h = ecran("material");
    expect(h).toContain("135,00 €");
    expect(h).not.toContain("315,00 €");
  });

  it("un profil sans vue des montants lit « — » et sait pourquoi", () => {
    const h = ecran("teamleiter");
    expect(h).toContain('data-anker="material-woche-ohne-betraege"');
    expect(h).toContain("Beträge sieht nur");
    // La Kaution de 500 € n'apparaît nulle part.
    expect(h).not.toContain("500");
  });

  it("le besoin de la semaine suivante le dit quand le plan ne dit rien — il ne l'invente pas", () => {
    const h = ecran("material");
    expect(h).toContain('data-anker="material-woche-naechste-leer"');
    expect(h).toContain("NÄCHSTE WOCHE");
  });

  // ------------------------------------------------------------
  //  11.11.2026 · REVUE DE MON PROPRE WAGON 5 — audit JOSAN-P1-027 ·
  //  n°109(b) : l'unité s'affiche PARTOUT où la Menge se montre. L'écran
  //  écrivait « Kabel · 60 » : 60 quoi ?
  // ------------------------------------------------------------
  const PLAN = [{ monday: MONTAG, blocks: [] }, { monday: "2026-11-16",
    blocks: [{ titles: ["Bahnhof Nord"], mat: [
      { name: "Kabel", menge: 60, einheit: "Meter", tag: 0 },
      { name: "Leitkegel", menge: 20, einheit: "Stück", tag: 0 }] }] }];
  const avecPlan = (inv) => renderToStaticMarkup(createElement(MaterialWocheRecap,
    { mat: { inventar: inv, bewegungen, miete: [], rueckgaben: [] }, weeks: PLAN,
      week: { monday: MONTAG }, drole: "material" }));

  it("le besoin de la semaine suivante écrit l'unité à côté de la quantité", () => {
    const h = avecPlan([...inventar, { id: "a3", name: "Kabel", einheit: "Meter" }]);
    expect(h).toContain("60 Meter");
    expect(h).toContain("20 Stück");
  });

  it("deux unités sur une Baustelle : le TOTAL ne revendique aucune unité", () => {
    const h = avecPlan([...inventar, { id: "a3", name: "Kabel", einheit: "Meter" }]);
    expect(h).toContain('data-anker="material-woche-einheiten-gemischt"');
    expect(h).not.toContain("80 Meter");
    expect(h).not.toContain("80 Stück");
  });

  it("une seule unité sur la Baustelle : le total la porte", () => {
    const h = renderToStaticMarkup(createElement(MaterialWocheRecap,
      { mat: { inventar, bewegungen, miete: [], rueckgaben: [] },
        weeks: [{ monday: MONTAG, blocks: [] }, { monday: "2026-11-16", blocks: [{ titles: ["Bahnhof Nord"],
          mat: [{ name: "Leitkegel", menge: 20, einheit: "Stück", tag: 0 }] }] }],
        week: { monday: MONTAG }, drole: "material" }));
    expect(h).toContain("20 Stück");
    expect(h).not.toContain('data-anker="material-woche-einheiten-gemischt"');
  });

  it("une semaine sans rien le dit au lieu de montrer un tableau de zéros", () => {
    const h = renderToStaticMarkup(createElement(MaterialWocheRecap,
      { mat: { inventar, bewegungen: [], miete: [], rueckgaben: [] }, weeks: [], week: { monday: MONTAG }, drole: "material" }));
    expect(h).toContain('data-anker="material-woche-leer"');
  });

  // §6.6 — la valeur de ce qui est perdu, derrière la vue des montants.
  const avecVerlust = (drole) => renderToStaticMarkup(createElement(MaterialWocheRecap, {
    mat: { inventar, miete: [], rueckgaben: [],
      bewegungen: [...bewegungen, bew("2026-11-10", "09:00",
        { artikelId: "a1", typ: "verlust", menge: 2, baustelle: "Bahnhof Nord" })] },
    weeks: [{ monday: MONTAG, blocks: [] }], week: { monday: MONTAG }, drole }));

  it("la valeur du Verlust s'affiche à côté du nombre", () => {
    const h = avecVerlust("material");
    expect(h).toContain('data-anker="material-woche-verlust-wert"');
    expect(h).toContain("28,00");
  });

  // Deux sortes d'argent, deux lignes, déjà tracées par la maison : le PRIX
  // DU CATALOGUE est ouvert à qui voit le module (`App.jsx:15896` écrit
  // `euro(a.preis)` sans garde, et l'analyse §6.6 de `MaterialLage` affiche
  // déjà en euros ce que la perte coûte) ; le PRIX DU LOUEUR est réservé à
  // `mieteGeldSicht`. La valeur du Verlust est du premier genre — quantité
  // perdue × prix de la fiche, deux colonnes déjà sous les yeux du lecteur.
  it("la valeur du Verlust se lit SANS la vue des montants — mais pas la Kaution", () => {
    const h = avecVerlust("teamleiter");
    expect(h).toContain('data-anker="material-woche-verlust-wert"');
    expect(h).toContain("28,00");
    expect(h).toContain("Beträge sieht nur");   // la phrase reste : elle parle des montants de LOCATION
  });

  it("sans perte, la tuile de valeur n'apparaît pas — pas de « 0,00 € » pour rien", () => {
    expect(ecran("material")).not.toContain('data-anker="material-woche-verlust-wert"');
  });

  it("l'écran n'offre AUCUN bouton d'écriture (lecture et analyse seulement)", () => {
    const h = ecran("material");
    expect(h).not.toMatch(/btn-dark|type="submit"/);
    for (const mot of ["speichern", "Speichern", "erfassen", "bestätigen", "löschen", "stornieren"]) expect(h).not.toContain(mot);
  });
});

describe("l'analyse à l'écran (second jalon)", () => {
  it("la tendance des six dernières semaines, avec l'écart", () => {
    const h = ecran("material");
    expect(h).toContain('data-anker="material-woche-trend"');
    expect(h).toContain("TENDENZ DER LETZTEN WOCHEN");
    expect(h).toContain('data-woche="2026-11-09"');
    expect(h).toContain('data-woche="2026-10-05"');     // six semaines en arrière
  });

  it("ce qui attire l'œil est nommé en clair, et le SIGNAL avec — jamais le code brut", () => {
    // Le plan du banc est vide : la location de « Bahnhof Nord » a un Beginn
    // passé et aucun jour au plan → signal (iii) de la décision Mietmaterial.
    const h = ecran("material");
    expect(h).toContain('data-anker="material-woche-anomalien"');
    expect(h).toContain('data-art="miete_signal"');
    expect(h).toContain("Mietmaterial: Rückgabe klären");
    expect(h).toContain("Baustelle nicht (mehr) im Plan");   // QUEL signal, pas seulement qu'il y en a un
    expect(h).not.toContain(">nicht_im_plan<");
  });

  it("une sortie rendue en partie n'est PAS signalée comme « rien rendu »", () => {
    // 20 sortis, 8 rendus : la règle demande « rien rendu », donc elle se tait.
    const h = ecran("material");
    expect(h).not.toContain('data-art="ausgang_ohne_plan"');
  });

  it("une semaine calme ne montre AUCUNE liste d'anomalies", () => {
    const h = renderToStaticMarkup(createElement(MaterialWocheRecap,
      { mat: { inventar, bewegungen: [], miete: [], rueckgaben: [] }, weeks: [], week: { monday: MONTAG }, drole: "material" }));
    expect(h).not.toContain('data-anker="material-woche-anomalien"');
  });

  it("le bouton CSV est là, et c'est le seul bouton d'action — il n'écrit pas dans l'app", () => {
    const h = ecran("material");
    expect(h).toContain('data-anker="material-woche-csv"');
    expect(h).toContain("CSV dieser Woche");
  });
});

describe("son hôte : « Lage & Analyse », replié, sans une ligne d'App.jsx", () => {
  const kopf = (seg) => renderToStaticMarkup(createElement(MaterialModulKopf,
    { seg, setSeg: () => {}, mat, weeks: [{ monday: MONTAG, blocks: [] }], week: { monday: MONTAG }, drole: "material", total: 1 }));

  it("sur « lage » il est là, REPLIÉ (le titre et la poignée, pas le tableau)", () => {
    const h = kopf("lage");
    expect(h).toContain('data-anker="material-woche-recap"');
    expect(h).toContain('data-anker="material-woche-klappe"');
    expect(h).toContain('aria-expanded="false"');
    expect(h).not.toContain('data-anker="material-woche-tbl"');
  });

  it("sur les autres Reiter il n'est pas monté du tout", () => {
    for (const seg of ["woche", "ar", "bestand", "abgleich", "verbrauch", "verfolgung", "verlauf", "miete"]) {
      expect(kopf(seg), seg).not.toContain('data-anker="material-woche-recap"');
    }
  });

  it("avec son propre Reiter (sans pli) il s'affiche d'emblée", () => {
    const h = ecran("material");
    expect(h).not.toContain('data-anker="material-woche-klappe"');
    expect(h).toContain('data-anker="material-woche-tbl"');
  });
});
