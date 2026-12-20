// ============================================================
//  V2-MZ · BANC DES NOMS, VARIANTE --anonym « ressource sans anzeige » (ordre COORD2, 19.12.2026, revue SELBST point 1).
//  La FORME DE DONNÉE est construite ICI (pas attendue de V2) : une ressource du Wochenplan dont la fiche Stammdaten n'a
//  NI nom NI Kürzel (donc pas d'anzeige : personenLesen tombe sur l'id). Personnes ERFUNDEN, ids inventés : jamais une vraie personne.
//  La vraie chaîne V2 : echterPlan (anschluss/echt.js) → la case du plan → leserMitNamen (anschluss/namenSicht.js, clé injectée).
//  Critères :
//    · 15 profils du bureau : la ressource sans nom est dite « eine Person » ; l'autre garde son vrai nom ; 0 uuid, 0 Kennung ;
//    · le Mitarbeiter : « Du » pour lui-même, « eine Person » pour l'autre, aucun nom, 0 uuid ;
//    · CONTRE-ÉPREUVES : (1) clé des noms AUS → l'uuid de la ressource est visible et le détecteur le relève ;
//      (2) la même ressource AVEC son nom → le vrai nom, jamais « eine Person » (le mot vient bien du nom absent).
//  Lancer seul, sous le surveillant de paie, UTC puis Europe/Berlin, --maxWorkers=1. Aucune paie lue, aucun réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { echterPlan } from "../../modules/v2/anschluss/echt.js";
import { leserMitNamen, BUERO, EINE_PERSON } from "../../modules/v2/anschluss/namenSicht.js";

const U1 = "7e1a0c2d-4b6f-4a1e-9c3d-000000000001";   // le compte MA (« Erika Beispiel », ERFUNDEN)
const U3 = "7e1a0c2d-4b6f-4a1e-9c3d-000000000003";   // la ressource sans anzeige (ERFUNDEN)
const SELBST = "Erika Beispiel", DRITTER = "Hans Muster";
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const KENNUNG = [/KW\d{1,2}-\d{4}\|\d+\|\d+/, /\bname:\p{L}/u];
const HEUTE = "2026-12-15";

const zelle = (gemeldet, maId) => { const pd = Array(7).fill(null); pd[1] = { gemeldet, maId, funktion: "SI" }; return { perDay: pd }; };
/** Le Wochenplan : une Schicht le Di 15.12.2026, 2 × SI, U1 et U3 inscrits (le plan porte le nom saisi dans la case). */
function stand(u3Fiche) {
  const days = Array(7).fill(null).map(() => ({})); days[1] = { uhrzeit: "06:00-14:00", status: "Geplant" };
  const week = { monday: "2026-12-14T00:00:00Z", tag: "KW51-2026", blocks: [{ titles: ["Teststelle Nord"], days, soll: [{ funktion: "SI", anzahl: 2 }],
    pers: [zelle(SELBST, U1), zelle(DRITTER, U3)] }] };
  const fu = { funktionen: ["SI"] };
  return { weeks: [week], week, sd: { mitarbeiter: [{ id: U1, name: SELBST, ...fu }, { id: U3, ...fu, ...u3Fiche }] } };
}
// la forme : NI nom NI Kürzel ⇒ pas d'anzeige (personenLesen : anzeige = kuerzel || id)
const OHNE_ANZEIGE = {};
const MIT_NAME = { name: DRITTER };

/** Ce que l'écran affiche du plan pour `profil` : chaque case (wer) et les textes du verdict, passés par la règle des noms. */
function gelesen(s, profil, { an = true, selbst = null } = {}) {
  const p = echterPlan(s, { heute: HEUTE });
  const L = leserMitNamen({ profil }, s, selbst ? { maId: selbst } : null, () => an);
  const t = (x) => (L.namenText ? L.namenText(x) : x);
  const zeilen = p.zeilen.map((z) => ({ wer: z.posten.map((q) => (q.wer == null ? "offen" : t(q.wer))),
    texte: z.verdikt ? [z.verdikt.zeile, ...(z.verdikt.gruende || []), ...(z.verdikt.fehlend || [])].filter(Boolean).map(t) : [] }));
  return { zeilen, alles: zeilen.flatMap((z) => [...z.wer, ...z.texte]).join("\n") };
}
/** Le détecteur du banc (mêmes motifs que namen.mjs) : → liste de relevés. */
function relevés(text) {
  const aus = [];
  if (UUID.test(text)) aus.push("uuid");
  for (const re of KENNUNG) if (re.test(text)) aus.push("Kennung");
  return aus;
}

describe("banc des noms --anonym : ressource sans anzeige → « eine Person »", () => {
  it("la forme est bien construite : sans nom ni Kürzel, la case du plan brute porte l'id (pas d'anzeige)", () => {
    const p = echterPlan(stand(OHNE_ANZEIGE), { heute: HEUTE });
    expect(p.zeilen).toHaveLength(1);
    const wer = p.zeilen[0].posten.map((q) => q.wer);
    expect(wer).toContain(U3);   // personenLesen : anzeige = kuerzel || id → l'id ; c'est la forme que la règle des noms doit couvrir
  });

  it.each(BUERO)("bureau %s : « eine Person » pour la ressource sans anzeige, le vrai nom pour l'autre, 0 uuid, 0 Kennung", (profil) => {
    const g = gelesen(stand(OHNE_ANZEIGE), profil);
    expect(g.zeilen[0].wer).toEqual(expect.arrayContaining([SELBST, EINE_PERSON]));
    expect(g.alles).not.toContain(DRITTER);
    expect(relevés(g.alles)).toEqual([]);
  });

  it("Mitarbeiter (U1) : « Du » pour lui, « eine Person » pour l'autre, aucun nom, 0 uuid", () => {
    const g = gelesen(stand(OHNE_ANZEIGE), "mitarbeiter", { selbst: U1 });
    expect(g.zeilen[0].wer).toEqual(expect.arrayContaining(["Du", EINE_PERSON]));
    expect(g.alles).not.toContain(SELBST);
    expect(g.alles).not.toContain(DRITTER);
    expect(relevés(g.alles)).toEqual([]);
  });

  it("CONTRE-ÉPREUVE 1 : clé des noms AUS → l'uuid de la ressource est visible et le détecteur le relève (bureau)", () => {
    for (const profil of BUERO) {
      const g = gelesen(stand(OHNE_ANZEIGE), profil, { an: false });
      expect(g.alles).toContain(U3);
      expect(relevés(g.alles)).toContain("uuid");
      expect(g.alles).not.toContain(EINE_PERSON);
    }
  });

  it("CONTRE-ÉPREUVE 2 : la même ressource AVEC son nom → le vrai nom au bureau, jamais « eine Person »", () => {
    for (const profil of BUERO) {
      const g = gelesen(stand(MIT_NAME), profil);
      expect(g.zeilen[0].wer).toEqual(expect.arrayContaining([SELBST, DRITTER]));
      expect(g.alles).not.toContain(EINE_PERSON);
      expect(relevés(g.alles)).toEqual([]);
    }
  });
});
