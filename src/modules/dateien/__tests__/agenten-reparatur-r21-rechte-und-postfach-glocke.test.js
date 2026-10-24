// ============================================================
//  R21 · REPARATION DU 03.09.2026 — LE DROIT S'EXPRIME, ET CE QUI ENTRE
//  NOTIFIE QUI DOIT LIRE.
//
//  Deux defauts avaient ete MESURES a 15 h sans pouvoir etre repares :
//
//   ④ `src/lib/roles.js` `SCHREIB_BEREICHE` n'avait AUCUN domaine
//      fichiers/Postfach. `darfSchreiben("dateien", …)` rendait donc `false`
//      pour tout le monde, master compris : le droit n'etait pas mal regle,
//      il etait INEXPRIMABLE. Le seul garde du retrait a l'ecran valait
//      `typeof updateWeek === "function"` — un mode d'affichage.
//   ⑤ Rien ne NOTIFIAIT qui doit lire quand une piece entre au Postfach :
//      l'osmose de l'entree 36 s'arretait au cache (`invalidateFotos`
//      rafraichit l'ecran DEJA OUVERT ; ce n'est pas un avis).
//
//  LA DECISION SUR ④ EST UNE MESURE, PAS UN ARBITRAGE (meme forme que Q25
//  pour `buero`) : le domaine porte EXACTEMENT les profils qui ecrivaient
//  deja de fait — les quatre listes de `BaustellenPostfach.jsx` (DARF_LN,
//  DARF_RECH, DARF_TANK, DARF_FOTO) et les categories de
//  `datencenter/logic.js` qui posent un statut par
//  `dateienRepository.statusSetzen`. Personne ne gagne ni ne perd un droit ;
//  le droit devient LISIBLE et REGLABLE.
//
//  CE BANC EST LA NON-REGRESSION. Les it() de mesure d'origine vivent dans
//  `agenten-axe-r21-a1-a8-a10-*` et `agenten-axe-r21-a4-a11-a12-a15-*`,
//  retournes en preuve verte le meme jour.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import {
  SCHREIB_BEREICHE, DROLE_ORDER, darfSchreiben, schreibRollen, unentziehbar,
  schreibRechteFehler, DARF_RECHTE_AENDERN,
} from "../../../lib/roles.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY, DATEIEN_BEREICH } from "../repository.js";
import {
  notificationsRepository, postfachEingangNotif, POSTFACH_EINGANG_PRAEFIX, _resetDemo,
} from "../../notifications/repository.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { ttFor } from "../../../i18n.js";
import { KATEGORIEN } from "../../datencenter/logic.js";

const POSTFACH_SRC = readFileSync(new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");
const REPO_SRC = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const TAG = "15.02-21.02.27";
const KEY = `${TAG}|0`;
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const DISPO = { art: "dispo", drole: "einsatzleiter" };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

// ------------------------------------------------------------
describe("④ le domaine `dateien` existe, et il est une MESURE de l'existant", () => {
  it("le domaine est dans la matrice, etiquete, et sa liste est faite de vrais profils", () => {
    expect(Object.keys(SCHREIB_BEREICHE)).toContain(DATEIEN_BEREICH);
    const def = SCHREIB_BEREICHE.dateien;
    expect(def.label).toBe("Dateien & Postfach");
    expect(Array.isArray(def.standard)).toBe(true);
    for (const p of def.standard) expect([...DROLE_ORDER, "master"], p).toContain(p);
  });

  it("la liste REUNIT exactement les ecrivains de fait — les quatre listes de l'ecran", () => {
    // Lues A LA SOURCE : inventer une liste ici fermerait la porte a des gens
    // qui l'ont deja.
    const liste = (nom) => {
      const m = POSTFACH_SRC.match(new RegExp(`const ${nom}\\s*=\\s*\\[([^\\]]*)\\]`));
      return m[1].split(",").map((s) => s.trim().replace(/^"|"$/g, "")).filter(Boolean);
    };
    const ausSchirm = new Set([...liste("DARF_LN"), ...liste("DARF_RECH"), ...liste("DARF_TANK"), ...liste("DARF_FOTO")]);
    for (const p of ausSchirm) expect(SCHREIB_BEREICHE.dateien.standard, `${p} deposait deja`).toContain(p);
  });

  it("la liste COUVRE aussi les categories du Datencenter, qui ecrivent le MEME sidecar", () => {
    // `bearbStatusSetzen` delegue a `dateienRepository.statusSetzen` (n°250) :
    // le proprietaire declare de chaque categorie ecrit donc ce magasin.
    const besitzer = new Set((KATEGORIEN || []).flatMap((k) => k.rollen || []));
    for (const p of besitzer) expect(SCHREIB_BEREICHE.dateien.standard, `${p} pose un statut`).toContain(p);
  });

  it("aucun droit INVENTE : les profils qui voient sans ecrire aujourd'hui restent dehors", () => {
    for (const p of ["statistiker", "material", "projektmanager", "unterkunft", "fahrgemeinschaft"]) {
      expect(darfSchreiben("dateien", p), p).toBe(false);
    }
    for (const x of [null, undefined, "", "mitarbeiter", "toString", 0]) {
      expect(darfSchreiben("dateien", x), String(x)).toBe(false);
    }
  });

  // 24.10.2026, ORDRE DE WILFRID (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter ») — `unentziehbar` filtre `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
  it("reglable comme les quatorze autres, et Q9 protege les deux qui restent", () => {
    expect(schreibRollen("dateien", null)).toEqual(SCHREIB_BEREICHE.dateien.standard);
    expect(darfSchreiben("dateien", "material", { dateien: ["material"] })).toBe(true);
    expect(darfSchreiben("dateien", "lnb", { dateien: ["material"] }), "la surcharge remplace").toBe(false);
    expect(darfSchreiben("dateien", "master", { dateien: ["material"] }), "le master n'est jamais retirable").toBe(true);
    expect(unentziehbar("dateien")).toEqual(["master", "chefin"]);
    expect(darfSchreiben("dateien", "teamleiter"), "il ecrit toujours ses pieces").toBe(true);
    expect(schreibRechteFehler("dateien", [])).toMatch(/Mindestens eine Rolle/);
    expect(schreibRechteFehler("dateien", ["master", "chefin", "teamleiter"])).toBe(null);
    expect(schreibRechteFehler("dateien", ["master", "chefin"]), "le Teamleiter se decoche").toBeNull();
  });

  it("une surcharge inexploitable retombe sur le standard, jamais sur « personne »", () => {
    for (const roh of [[], ["controlling"], "nicht-eine-liste", null]) {
      expect(schreibRollen("dateien", { dateien: roh }), JSON.stringify(roh))
        .toEqual(SCHREIB_BEREICHE.dateien.standard);
    }
  });
});

// ------------------------------------------------------------
describe("④ les portes d'ecriture LISENT le domaine", () => {
  it("le garde de l'ecran est un droit, et l'ecran DIT son profil au magasin", () => {
    // 22.10.2026 (SIM5, X05) — meme desserrage que dans le banc A1, meme
    // raison, et la loi ne bouge pas : le mode d'affichage ET un droit,
    // ensemble. Le droit lu est desormais la GARDE du domaine, qui suit la
    // surcharge vivante ; l'ancien `darfSchreiben("dateien", drole)` obeissait
    // a la matrice d'usine et laissait l'ecran offrir un retrait que la porte
    // refusait.
    expect(POSTFACH_SRC, "le mode d'affichage ET un droit, ensemble")
      .toMatch(/const kannSchreiben = typeof updateWeek === "function" && !\w+;/);
    expect(POSTFACH_SRC, "…et le droit lu est la garde du domaine « dateien »")
      .toMatch(/const \w+ = useSchreibWache\("dateien", *"\w+"\)/);
    // 04.09.2026, ronde 7 — même correction que dans le banc A1 : la garde
    // porte sur « l'écran dit son profil » (`akteur, drole`), pas sur le
    // nombre d'arguments. Le 5ᵉ (`grund`) est né avec la corbeille des photos.
    expect(POSTFACH_SRC).toContain('fotoLoeschen(kasten.key, f.id, akteur, drole');
    expect(REPO_SRC, "le repository lit la matrice").toMatch(/darfSchreiben\(DATEIEN_BEREICH/);
  });

  it("le depot d'une photo : celui qui a le droit passe, celui qui ne l'a pas est refuse", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "Bild", von: "Dorian Hellmann" }, "einsatzleiter");
    expect((await dateienRepository.fotosList())[KEY]).toHaveLength(1);
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f2", name: "Bild 2", von: "X" }, "statistiker");
    expect((await dateienRepository.fotosList())[KEY], "le refuse n'ecrit rien").toHaveLength(1);
  });

  it("le retrait d'une photo : meme regle, et le refus n'ecrit NI magasin NI journal", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "Bild", von: "Dorian Hellmann" }, "einsatzleiter");
    const spurVorher = (await sGet(EVENTLOG_KEY, [])).length;
    await dateienRepository.fotoLoeschen(KEY, "foto-f1", "Sarah Kim", "material");
    expect((await dateienRepository.fotosList())[KEY]).toHaveLength(1);
    expect((await sGet(EVENTLOG_KEY, [])).length, "un refus n'est pas un acte").toBe(spurVorher);
    await dateienRepository.fotoLoeschen(KEY, "foto-f1", "Sarah Kim", "einsatzleiter", "Doppelt hochgeladen");
    expect((await dateienRepository.fotosList())[KEY]).toEqual([]);
  });

  it("le statut de suivi : meme regle, sur le sidecar du Datencenter", async () => {
    await dateienRepository.statusSetzen("foto:x", "bearbeitet", "Julia Frank", "projektmanager");
    expect((await dateienRepository.statusList())["foto:x"]).toBe(undefined);
    await dateienRepository.statusSetzen("foto:x", "bearbeitet", "Julia Frank", "verwaltung");
    expect((await dateienRepository.statusList())["foto:x"].status).toBe("bearbeitet");
    await dateienRepository.wiederherstellen("foto:x", "Julia Frank", "unterkunft");
    expect((await dateienRepository.statusList())["foto:x"].status, "et la restauration aussi").toBe("bearbeitet");
  });

  it("l'appelant qui SE TAIT passe comme hier — un defaut de droit ne devient pas une panne", async () => {
    // `bearbStatusSetzen` (Datencenter) et les hooks n'ont jamais porte de
    // `drole` : refuser un appelant muet fermerait des ecrans qui marchent.
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f9", name: "Bild", von: "Dorian Hellmann" });
    expect((await dateienRepository.fotosList())[KEY]).toHaveLength(1);
    await dateienRepository.statusSetzen("foto:foto-f9", "archiviert", "Einsatzleitung");
    expect((await dateienRepository.statusList())["foto:foto-f9"].status).toBe("archiviert");
  });
});

// ------------------------------------------------------------
describe("⑤ la cloche du Postfach — ce qui entre notifie qui doit lire (l'osmose de 36)", () => {
  it("une piece qui entre fait sonner l'Einsatzleitung, avec un `ziel` qui MENE au dossier", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "Gleisbereich", von: "Dorian Hellmann" }, "einsatzleiter");
    const box = (await notificationsRepository.list(DISPO)).filter((n) => n.typ === "postfach_eingang");
    expect(box).toHaveLength(1);
    expect(box[0].an).toBe("dispo:einsatzleiter");
    expect(box[0].prioritaet).toBe("info");
    expect(box[0].ziel).toMatchObject({ view: "postfach", weekTag: TAG, bi: 0 });
    expect(box[0].text).toContain("Gleisbereich");
  });

  it("UNE cloche par piece, JAMAIS DEUX — id derive de la piece, jamais tire au sort", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "A", von: "D" }, "einsatzleiter");
    const eins = (await notificationsRepository.list(DISPO)).find((n) => n.typ === "postfach_eingang");
    expect(eins.id).toBe(`${POSTFACH_EINGANG_PRAEFIX}${KEY}:f1`);
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "A", von: "D" }, "einsatzleiter");
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "A (v2)", von: "D" }, "einsatzleiter");
    const nach = (await notificationsRepository.list(DISPO)).filter((n) => n.typ === "postfach_eingang");
    expect(nach, "la seconde version nommee est un fait du dossier, pas une arrivee").toHaveLength(1);
    expect(nach[0].created_at, "la cloche ne rajeunit pas (defaut du 08.08)").toBe(eins.created_at);
    expect(REPO_SRC, "et la garde est lisible a la source").toMatch(/if \(!alt\) \{/);
  });

  it("deux pieces = deux cloches ; deux dossiers = deux adresses de dossier", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "A", von: "D" }, "einsatzleiter");
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f2", name: "B", von: "D" }, "einsatzleiter");
    await dateienRepository.fotoHinzufuegen(`${TAG}|3`, { fileId: "f3", name: "C", von: "D" }, "einsatzleiter");
    const box = (await notificationsRepository.list(DISPO)).filter((n) => n.typ === "postfach_eingang");
    expect(box).toHaveLength(3);
    expect(new Set(box.map((n) => n.id)).size).toBe(3);
    expect(box.find((n) => n.id.endsWith(":f3")).ziel.bi).toBe(3);
  });

  it("un depot REFUSE ne fait sonner personne — pas de cloche sans fait", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "A", von: "D" }, "statistiker");
    await dateienRepository.fotoHinzufuegen(KEY, null, "einsatzleiter");
    await dateienRepository.fotoHinzufuegen("", { fileId: "f1" }, "einsatzleiter");
    expect((await notificationsRepository.list(DISPO)).filter((n) => n.typ === "postfach_eingang")).toEqual([]);
  });

  it("l'emetteur ne fabrique aucun avis sans objet", () => {
    expect(postfachEingangNotif()).toBe(null);
    expect(postfachEingangNotif({ baustelleKey: KEY })).toBe(null);
    expect(postfachEingangNotif({ fileId: "f1" })).toBe(null);
  });

  it("le texte passe par tt(), et ses CINQ traductions sont RENDUES (aucune clef interpolee)", () => {
    for (const clef of ["Baustellen-Postfach", "Foto hinzugefügt", "Baustelle"]) {
      for (const l of SPRACHEN) {
        expect(ttFor(l, clef), `${clef} / ${l}`).toBeTruthy();
        expect(ttFor(l, clef), `${clef} / ${l} : traduit, pas recopie`).not.toBe(clef);
      }
    }
  });

  it("la cloche muette ne DEFAIT jamais un depot deja vrai (best-effort, comme la trace)", async () => {
    const echt = notificationsRepository.sende;
    notificationsRepository.sende = async () => { throw new Error("Glocke kaputt"); };
    try {
      const neu = await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "A", von: "D" }, "einsatzleiter");
      expect(neu[KEY], "la photo est au dossier malgre la cloche tombee").toHaveLength(1);
      expect((await sGet(BAUSTELLENFOTOS_KEY, {}))[KEY]).toHaveLength(1);
    } finally { notificationsRepository.sende = echt; }
  });
});
