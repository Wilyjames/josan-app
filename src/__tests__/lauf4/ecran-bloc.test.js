// ============================================================
//  LAUF 4 · K9 · LE DOSSIER DE JEU D'UN BLOC (demande du 15.10.2026 :
//  « prépare le bloc des 7 jours »).
//
//  CE BANC GARDE LA DÉFINITION DU DOSSIER, pas ses chiffres — même discipline
//  que `ecran-jours-murs` : le bloc S'ALLONGE quand CET ferme des gabarits,
//  donc « 7 jours » et « 762 gestes » écrits ici seraient faux au train
//  suivant. Ce qui est tenu :
//    ① le bloc par défaut est MESURÉ (le plus long bloc mûr d'affilée), et
//       aucun bloc de la carte n'est plus long ;
//    ② les comptes et les BASCULES sortent de l'ordre de jeu, pas d'un total ;
//    ③ un compte que la campagne n'a pas est NOMMÉ avant le jour du jeu ;
//    ④ un lecteur sans compte ne fait pas tomber le dossier : il se COMPTE ;
//    ⑤ sur le socle, la carte se tient : anzahl = jouables + écartés + fautes.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { blockDossier, laengsterBlock, warteArt, ecartArt, KAMPAGNE_KONTEN } from "../../../scripts/v10/lauf4/ecran/bloc.mjs";
import { joursMurs } from "../../../scripts/v10/lauf4/ecran/jours-murs.mjs";

const geste = (id, tag, extra = {}) => ({
  id: `${tag}|${id}`, tag, uhr: `${tag}T06:00`, quelle: "v3",
  akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" },
  tor: null, eingabe: {}, erwartet: { ergebnis: "ok" }, deckt: ["tor:x"], text: id,
  lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.karte" }], ...extra,
});

function dossier(gestenParTag, jours = null) {
  const dir = mkdtempSync(join(tmpdir(), "lauf4-bloc-"));
  for (const [tag, gesten] of Object.entries(gestenParTag))
    writeFileSync(join(dir, `${tag}.v3.json`), JSON.stringify({ tag, quelle: "v3", gesten }));
  try { return blockDossier({ drehbuch: dir, jours: jours || Object.keys(gestenParTag).sort() }); }
  finally { rmSync(dir, { recursive: true, force: true }); }
}

describe("LAUF 4 · K9 · le dossier de jeu d'un bloc de jours mûrs", () => {
  it("① le bloc par défaut est mesuré, et aucun bloc de la carte n'est plus long", () => {
    const b = laengsterBlock();
    const carte = joursMurs();
    expect(b.jours.length).toBeGreaterThan(0);
    for (const autre of carte.blocs) expect(autre.length).toBeLessThanOrEqual(b.jours.length);
    // il est fait de jours MÛRS, et ses dates se suivent au calendrier
    const murs = new Set(carte.tage.filter((t) => t.mur).map((t) => t.tag));
    for (const j of b.jours) expect(murs.has(j), j).toBe(true);
    const jour = (d) => Math.round(Date.parse(`${d}T00:00:00Z`) / 86400000);
    for (let i = 1; i < b.jours.length; i++) expect(jour(b.jours[i])).toBe(jour(b.jours[i - 1]) + 1);
  }, 60000);

  it("② les bascules de compte sortent de l'ordre de jeu, et ce n'est pas le nombre de comptes", () => {
    const a = { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" };
    const b = { profil: "lohn", konto: "p-rolle-lohn" };
    // deux comptes, mais QUATRE gestes qui alternent : trois bascules, et c'est
    // le coût que paie la conductrice. Un total de comptes ne le dirait pas.
    const r = dossier({ "2026-12-10": [
      geste("a", "2026-12-10", { akteur: a, uhr: "2026-12-10T06:00" }),
      geste("b", "2026-12-10", { akteur: b, uhr: "2026-12-10T07:00" }),
      geste("c", "2026-12-10", { akteur: a, uhr: "2026-12-10T08:00" }),
      geste("d", "2026-12-10", { akteur: b, uhr: "2026-12-10T09:00" }),
    ] });
    expect(r.tage[0].konten).toEqual(["p-rolle-einsatzleiter", "p-rolle-lohn"]);
    expect(r.tage[0].bascules).toBe(3);
    expect(r.tage[0].von).toBe("06:00");
    expect(r.tage[0].bis).toBe("09:00");
    // et le plan est l'ordre de `ordneTag` : l'heure d'abord
    expect(r.tage[0].plan).toEqual(["2026-12-10|a", "2026-12-10|b", "2026-12-10|c", "2026-12-10|d"]);
  });

  it("③ un compte que la campagne n'a pas est nommé AVANT le jour du jeu", () => {
    // Aucune garde statique ne l'arrête : `kontoPruefen` ne vérifie que la
    // forme du nom, et `anmelden.mjs --konten` prend la liste telle quelle.
    // Sans ce relevé, la panne arrive à la connexion, le jour du jeu.
    const r = dossier({ "2026-12-10": [geste("x", "2026-12-10", { akteur: { profil: "mitarbeiter", konto: "p-vt2609-m99" }, lesen: [] })] });
    expect(r.unbekannteKonten).toEqual([{ konto: "p-vt2609-m99", geburt: [] }]);
    const propre = dossier({ "2026-12-10": [geste("y", "2026-12-10")] });
    expect(propre.unbekannteKonten).toEqual([]);
    expect(KAMPAGNE_KONTEN).toContain("p-rolle-einsatzleiter");

    // ET LA DISTINCTION QUI CHANGE LE REMÈDE : un compte que le JEU crée ne
    // peut pas être ouvert d'avance sans démentir le geste qui le crée. Le
    // dossier nomme le geste de naissance au lieu de conclure à sa place.
    const ne = dossier({ "2026-12-10": [
      geste("naissance", "2026-12-10", { tor: "admin-accounts.invite", eingabe: { body: { email: "vt2609.m99@josan-test.invalid" } }, lesen: [] }),
      geste("w", "2026-12-10", { akteur: { profil: "mitarbeiter", konto: "p-vt2609-m99" }, uhr: "2026-12-10T08:00", lesen: [] }),
    ] });
    expect(ne.unbekannteKonten[0].konto).toBe("p-vt2609-m99");
    expect(ne.unbekannteKonten[0].geburt).toEqual(["2026-12-10|naissance"]);

    // ET LE GESTE RESTE AU BLOC AVEC SA DÉPENDANCE NOMMÉE (décision de la
    // coordination du 15.10) : il n'est ni écarté, ni compté comme une faute.
    // Un geste qui nomme ce qui lui manque est honnête ; un geste retiré
    // disparaît des comptes et on l'oublie.
    // (le geste de naissance de ce décor porte une porte sans recette, donc il
    // compte UNE faute qui est la sienne ; ce qui est tenu ici est que le geste
    // de M99, lui, reste au bloc et compte parmi les jouables.)
    expect(ne.tage[0].uebersprungen).toBe(0);
    expect(ne.tage[0].spielbar).toBe(1);
    expect(ne.tage[0].wartetAufKonto.map((w) => w.id)).toEqual(["2026-12-10|w"]);
    expect(ne.tage[0].wartetAufKonto[0].warum).toMatch(/NAÎT dans le bloc/);
    expect(ne.summe.wartetAufKonto).toBe(1);
    // et un compte de la campagne n'attend rien
    expect(propre.tage[0].wartetAufKonto).toEqual([]);
  });

  it("④ un lecteur mitarbeiter sans compte se compte, il ne fait pas tomber le dossier", () => {
    // `kontoFuerLeser` JETTE dans ce cas (c'est le « sans compte » du leseplan).
    // Un bloc forcé peut contenir un jour retenu : le dossier doit le DIRE.
    const r = dossier({ "2026-12-10": [geste("z", "2026-12-10", {
      lesen: [{ profil: "mitarbeiter", schirm: "ma/heute", anker: "ma-heute-liste" }],
    })] });
    expect(r.tage[0].kontoFehler).toBeGreaterThan(0);
    expect(r.summe.kontoFehler).toBe(r.tage[0].kontoFehler);
  });

  it("⑤ chaque dépendance de la porte D est nommée, et l'inconnue le dit", () => {
    expect(warteArt("dépendance de la porte D : le lecteur lohn attend l'état « coché en gris »").nom)
      .toMatch(/état écrit en phrase/);
    expect(warteArt("dépendance de la porte D : aucun pas de sa recette n'agit (geh)").nom)
      .toMatch(/porte qui part au montage/);
    expect(warteArt("une dépendance que personne n'a prévue")).toMatchObject({ nom: "autre dépendance (non classée)", schliesst: "à classer" });

    // ET CHAQUE ÉCART AUSSI, parce qu'un écarté n'est pas une perte définitive :
    // faute d'ancre il REVIENT dès qu'ANC la pose, cascade sans geste propre il
    // ne reviendra jamais, et un défaut rapporté est un RÉSULTAT du test.
    expect(ecartArt("src/modules/x.jsx ne porte aucun data-anker sur ses boutons")).toMatchObject({ bei: "ANC" });
    expect(ecartArt("aucun écran propre : cascade de Stammdaten › Mitarbeiter entfernen")).toMatchObject({ bei: "personne (structurel)" });
    expect(ecartArt("l'écran passe toujours heute() comme terme, sans champ de date ; défaut rapporté").bei)
      .toMatch(/résultat du test/);
    expect(ecartArt("un motif que personne n'a prévu")).toMatchObject({ nom: "autre motif (non classé)", bei: "à classer" });
  });

  it("⑥ mesuré sur le socle : le dossier se tient, et il ne contient que des jours mûrs", () => {
    const r = blockDossier();
    expect(r.jours.length).toBeGreaterThan(0);
    for (const t of r.tage) {
      expect(t.fehler, t.tag).toBe(0);                       // un bloc mûr n'a pas de faute
      expect(t.plan.length, t.tag).toBe(t.anzahl);
      expect(t.spielbar + t.uebersprungen + t.fehler, t.tag).toBe(t.anzahl);
      expect(t.wartetAufD, t.tag).toBeLessThanOrEqual(t.spielbar);
    }
    expect(r.konten.length).toBeGreaterThan(0);
    // toute dépendance portée par le bloc est nommée avec ce qui la ferme,
    // et tout écart avec le lot chez qui il reviendrait
    for (const w of r.warten) expect(String(w.schliesst).trim(), w.nom).not.toBe("");
    for (const e of r.ecarts) expect(String(e.bei).trim(), e.nom).not.toBe("");
    expect(r.ecarts.reduce((n, e) => n + e.zahl, 0)).toBe(r.summe.uebersprungen);
  }, 60000);
});
