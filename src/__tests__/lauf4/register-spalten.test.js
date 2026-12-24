// ============================================================
//  LAUF 4 · Wortlaut 541 — LES COLONNES BANC ET ÉCRAN, ÉPROUVÉES SUR DES EXEMPLES.
//
//  « le test doit retester le gate sweep et le seitenabdeckung mm a l ecran »
//  (clause 541, 11.10.2026). Le lecteur des preuves
//  (scripts/v10/lauf4/register-spalten.mjs) remplit les colonnes banc et
//  écran des deux registres. Le LAUF 4 n'a encore rien joué : ce banc lui
//  donne donc des preuves ÉCRITES ICI, dans un dossier temporaire, aux deux
//  formats qu'il lira :
//    · BEWEIS-BANC-<jour>.jsonl, le joueur du banc (lot K2) : l'id du geste,
//      le statut, et au besoin la porte et un verdict par contrôle ;
//    · BEWEIS-<jour>.jsonl, au format du LAUF 2 (lot K9) : id, tag,
//      profil_geste, rezept, statut, grund, lu, be, zeit…, sans porte ni
//      contrôle, que le Drehbuch du LAUF 4 donne par l'id.
//  Et il pose à côté ce qui ne doit JAMAIS colorer les colonnes : un tour de
//  septembre, un tour du bloc BE, un sous-dossier, un jour hors de la
//  fenêtre. Chaque règle de l'en-tête du module y est jouée une fois.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  beweisDateien, beweiseLaden, spaltenFuerTore, spaltenFuerFunktionen, verdictVon, letzteJeGeste,
  kontrollZiele, ankerAusDeckt, kontrolleAusDeckt, gruenMitBeweis, istTorName, KONTROLLEN, PASS, FAIL, OFFEN, OHNE,
  LAUF4_DIR, BEWEIS_ORDNER, FOLGEN, gesteEmpreinte, beweiseLesen,
  standVon, zelle, ausserRegisterSumme, BLOCKED, warumOffen, WARUM_OFFEN,
} from "../../../scripts/v10/lauf4/register-spalten.mjs";

const VOLL = "demoRepository.voll";
const LOESCHEN = "demoRepository.vollLoeschen";
const LISTE = "demoRepository.liste";

/** La colonne CODE de trois portes, telle que le balayage l'écrit. */
function codeVon(stand, extra = {}) { return { stand, ...extra }; }
const TORE = [
  {
    porte: LISTE, repository: "demoRepository", modul: "demo", datei: "src/modules/demo/repository.js", zeile: 10, schreibend: false,
    kontrollen: Object.fromEntries(KONTROLLEN.map((k) => [k, codeVon("ohne", { grund: "L" })])),
  },
  {
    porte: VOLL, repository: "demoRepository", modul: "demo", datei: "src/modules/demo/repository.js", zeile: 20, schreibend: true,
    kontrollen: Object.fromEntries(KONTROLLEN.map((k) => [k,
      k === "RÜCKWEG" ? codeVon("gruen", { beleg: "Symmetrisches Tor: vollLoeschen" })
        : k === "MISSING REASON" ? codeVon("ohne", { grund: "G0" })
          : codeVon("gruen", { zeile: 22, beleg: "await logEreignis({" })])),
  },
  {
    porte: LOESCHEN, repository: "demoRepository", modul: "demo", datei: "src/modules/demo/repository.js", zeile: 40, schreibend: true,
    kontrollen: Object.fromEntries(KONTROLLEN.map((k) => [k, codeVon("ohne", { grund: "R0" })])),
  },
];

/** Deux fonctions du registre de couverture, avec leurs attentes de campagne. */
const ZEILEN = [
  { anker: "mitarbeiter-demo", profil: "mitarbeiter", funktion: "Demo › Speichern", result: "PASS", rueckweg: "erwartet", monatLock: "erwartet", notification: "nicht erwartet", verlauf: "erwartet" },
  { anker: "lohn-demo-liste", profil: "lohn", funktion: "Demo › Liste", result: "FAIL", rueckweg: "nicht genannt", monatLock: "nicht genannt", notification: "nicht erwartet", verlauf: "nicht genannt" },
  { anker: "lohn-nie-gespielt", profil: "lohn", funktion: "Demo › Nie", result: "PASS", rueckweg: "nicht genannt", monatLock: "nicht genannt", notification: "nicht erwartet", verlauf: "nicht genannt" },
];

/** Le Drehbuch du LAUF 4, réduit à ce que l'écran ne dit pas. */
const G1 = "2026-11-26|mitarbeiter|demo-voll|M01";
const G2 = "2026-11-27|lohn|demo-liste";
const G3 = "2026-12-03|lohn|kontrolle-monat|demo";
const G4 = "2026-12-03|master|rueckweg|demo";
const DREHBUCH = [
  { id: G1, tag: "2026-11-26", tor: VOLL, kontrollen: ["GOOD ACTOR", "DOUBLE CLICK", "AUDIT"],
    deckt: ["funktion:BE|mitarbeiter|mitarbeiter-demo", `tor:${VOLL}`] },
  { id: G2, tag: "2026-11-27", tor: LISTE, deckt: ["funktion:BE|lohn|lohn-demo-liste"] },
  { id: G3, tag: "2026-12-03", tor: VOLL, kontrollen: ["CLOSED MONTH"], deckt: [`kontrolle:${VOLL}|CLOSED MONTH`] },
  { id: G4, tag: "2026-12-03", tor: null, deckt: [`kontrolle:${VOLL}|RÜCKWEG`, `kontrolle:${LOESCHEN}|GOOD ACTOR`] },
];

const jsonl = (...zeilen) => zeilen.map((z) => JSON.stringify(z)).join("\n") + "\n";
/** Une ligne au format du LAUF 2 : ce que le joueur d'écran écrit. */
const ecranZeile = (id, tag, statut, zeit, extra = {}) => ({
  id, tag, profil_geste: id.split("|")[1], spieler: "p-vt2609", rezept: "rz-demo", familie: "demo", text: "Demo",
  ref: {}, params: {}, statut, grund: statut === "PASS" ? "" : (extra.grund || "?"), lu: { karte: "…" }, assertions: [],
  exit: 0, dauer_s: 3, zeit, ...extra,
});

let DIR;
beforeAll(() => {
  DIR = mkdtempSync(join(tmpdir(), "lauf4-register-"));
  // ── le banc ───────────────────────────────────────────────
  writeFileSync(join(DIR, "BEWEIS-BANC-2026-11-26.jsonl"), jsonl(
    { id: G1, tag: "2026-11-26", uhr: "2026-11-26T05:40", statut: "PASS", zeit: "2026-10-12T08:00:00Z",
      kontrollen: { "GOOD ACTOR": "PASS", "DOUBLE CLICK": "PASS", "AUDIT": "FAIL" } },
  ));
  writeFileSync(join(DIR, "BEWEIS-BANC-2026-11-27.jsonl"), jsonl(
    { id: G2, tag: "2026-11-27", statut: "PASS", zeit: "2026-10-12T08:01:00Z" },
  ));
  writeFileSync(join(DIR, "BEWEIS-BANC-2026-12-03.jsonl"), jsonl(
    { id: G3, tag: "2026-12-03", statut: "PASS", zeit: "2026-10-12T08:02:00Z" },
    // un essai nommé par `deckt`, un verdict par contrôle
    { id: G4, tag: "2026-12-03", statut: "PASS", zeit: "2026-10-12T08:03:00Z", kontrollen: { "RÜCKWEG": "PASS", "GOOD ACTOR": "nicht gespielt" } },
  ));
  // ── l'écran, au format du LAUF 2 ──────────────────────────
  writeFileSync(join(DIR, "BEWEIS-2026-11-26.jsonl"), jsonl(
    ecranZeile(G1, "2026-11-26", "BLOCKED", "2026-10-20T08:00:00Z", { grund: "session perdue" }),
    ecranZeile(G1, "2026-11-26", "PASS", "2026-10-20T09:00:00Z"),
    // un geste hors du Drehbuch qui nomme son ancre (le canal `be` du LAUF 2)
    ecranZeile("2026-11-26|mitarbeiter|frei|1", "2026-11-26", "PASS", "2026-10-20T09:30:00Z", { be: ["mitarbeiter-demo"] }),
  ));
  writeFileSync(join(DIR, "BEWEIS-2026-11-27.jsonl"), jsonl(
    ecranZeile(G2, "2026-11-27", "FAIL", "2026-10-21T08:00:00Z", { grund: "la liste affiche 3 au lieu de 4" }),
  ));
  // ── ce qui ne doit JAMAIS colorer les colonnes ────────────
  const VERT_PARTOUT = jsonl(ecranZeile(G2, "2026-11-27", "PASS", "2026-12-31T23:59:00Z", { be: ["lohn-nie-gespielt"] }));
  writeFileSync(join(DIR, "BEWEIS-2026-09-24.jsonl"), VERT_PARTOUT);         // un tour de septembre
  writeFileSync(join(DIR, "BEWEIS-BE-lohn.jsonl"), VERT_PARTOUT);            // un tour du bloc BE
  writeFileSync(join(DIR, "BEWEIS-H2-lohn.jsonl"), VERT_PARTOUT);            // un tour de H2
  writeFileSync(join(DIR, "BEWEIS-2026-12-17.jsonl"), VERT_PARTOUT);         // le lendemain de la fenêtre
  writeFileSync(join(DIR, "BEWEIS-BANC-2026-11-25.jsonl"), VERT_PARTOUT);    // le J0, avant la fenêtre
  mkdirSync(join(DIR, "PROBE"));
  writeFileSync(join(DIR, "PROBE", "BEWEIS-2026-11-28.jsonl"), VERT_PARTOUT); // un sous-dossier
});
afterAll(() => { if (DIR) rmSync(DIR, { recursive: true, force: true }); });

const laden = () => beweiseLaden({ dir: DIR, gesten: DREHBUCH });

describe("LAUF 4 · register-spalten · ce qu'il lit (clause 541)", () => {
  it("① le dossier est celui du LAUF 4, et rien d'autre", () => {
    expect(BEWEIS_ORDNER).toBe("docs/AUTOPILOT/VT2609/LAUF-4");
    expect(LAUF4_DIR.replace(/\\/g, "/").endsWith(BEWEIS_ORDNER)).toBe(true);
  });

  it("② chaque côté lit ses fichiers du premier niveau, dans la fenêtre du 26.11 au 16.12 seulement", () => {
    expect(beweisDateien(DIR, "banc").map((d) => d.name))
      .toEqual(["BEWEIS-BANC-2026-11-26.jsonl", "BEWEIS-BANC-2026-11-27.jsonl", "BEWEIS-BANC-2026-12-03.jsonl"]);
    expect(beweisDateien(DIR, "ecran").map((d) => d.name))
      .toEqual(["BEWEIS-2026-11-26.jsonl", "BEWEIS-2026-11-27.jsonl"]);
  });

  it("③ un tour de septembre, du bloc BE, de H2, hors fenêtre ou d'un sous-dossier ne colore rien", () => {
    const f = spaltenFuerFunktionen(ZEILEN, TORE, laden());
    const nie = f.zeilen.find((z) => z.anker === "lohn-nie-gespielt");
    expect(nie.result, "vert dans la campagne").toBe("PASS");
    expect(nie.banc.stand).toBe(OFFEN);
    expect(nie.ecran.stand, "vert en septembre, jamais rejoué : nicht gespielt").toBe(OFFEN);
  });

  it("④ le verdict : PASS est PASS ; un statut absent, inconnu, BLOCKED ou OHNE est FAIL ; « nicht gespielt » ne colore rien", () => {
    expect(verdictVon("PASS")).toBe(PASS);
    expect(verdictVon("pass")).toBe(PASS);
    for (const x of ["FAIL", "BLOCKED", "OHNE", "BLOCKED_JOUR", "", undefined, null, "vert"]) expect(verdictVon(x)).toBe(FAIL);
    for (const x of ["nicht gespielt", "offen", "SKIP", "übersprungen"]) expect(verdictVon(x)).toBe(null);
  });

  it("⑤ un geste rejoué ne compte qu'une fois : sa dernière ligne, à l'horloge de la ligne", () => {
    const b = laden();
    const g1 = b.ecran.letzte.find((z) => z.id === G1);
    expect(g1.roh).toBe("PASS");
    expect(g1.zeile).toBe(2);
    // sans horloge, le jour du fichier puis la ligne tranchent
    const ohne = letzteJeGeste([
      { id: "x", zeit: "", dateiTag: "2026-11-27", datei: "BEWEIS-2026-11-27.jsonl", zeile: 1, roh: "PASS" },
      { id: "x", zeit: "", dateiTag: "2026-11-26", datei: "BEWEIS-2026-11-26.jsonl", zeile: 9, roh: "FAIL" },
    ]);
    expect(ohne[0].roh).toBe("PASS");
  });

  it("⑥ ce que la ligne d'écran ne dit pas, le Drehbuch le dit par l'id", () => {
    const b = laden();
    const g1 = b.ecran.letzte.find((z) => z.id === G1);
    expect(g1.imDrehbuch).toBe(true);
    expect(g1.tor).toBe(VOLL);
    expect(g1.kontrollen).toEqual(["GOOD ACTOR", "DOUBLE CLICK", "AUDIT"]);
    const frei = b.ecran.letzte.find((z) => z.id === "2026-11-26|mitarbeiter|frei|1");
    expect(frei.imDrehbuch).toBe(false);
    expect(frei.be).toEqual(["mitarbeiter-demo"]);
  });
});

describe("LAUF 4 · register-spalten · le Gate Sweep à trois colonnes", () => {
  it("⑦ rien de joué : banc et écran valent « nicht gespielt » partout, jamais vert", () => {
    const leer = mkdtempSync(join(tmpdir(), "lauf4-leer-"));
    try {
      const g = spaltenFuerTore(TORE, beweiseLaden({ dir: leer, gesten: DREHBUCH }));
      for (const t of g.tore) for (const k of KONTROLLEN) {
        // 07.11.2026 (K12) : la cellule non jouée DIT pourquoi. Sans un seul
        // fichier de preuve, il n'y a que deux raisons possibles : aucun geste
        // ne la vise, ou ses jours n'ont pas été joués. Rien d'autre.
        for (const s of ["banc", "ecran"]) {
          const c = t.kontrollen[k][s];
          expect(c.stand).toBe(OFFEN);
          expect(Object.keys(c).sort()).toEqual(["stand", "warum"]);
          expect(["kein Geste", "wartet"]).toContain(c.warum.art);
        }
      }
      // Les QUATRE états comptent, et leur somme est la surface entière : un
      // bloqué rangé parmi les non joués ferait croire la campagne en retard,
      // et rangé parmi les rouges accuserait l'app (13.10, audit M6).
      expect(g.summe.banc).toEqual({ pass: 0, fail: 0, blockiert: 0, ohneObjekt: 0, nichtGespielt: TORE.length * KONTROLLEN.length });
    } finally { rmSync(leer, { recursive: true, force: true }); }
  }, 90000);   // un balayage entier de l'app : 38 s mesurées dans la série (4 bancs à la fois) ; le délai, pas la mesure

  it("⑧ la colonne CODE reste celle du balayage, à sa place", () => {
    const g = spaltenFuerTore(TORE, laden());
    for (const t of g.tore) for (const k of KONTROLLEN) {
      const { banc, ecran, ...code } = t.kontrollen[k];
      expect(code).toEqual(TORE.find((x) => x.porte === t.porte).kontrollen[k]);
      expect(banc && ecran).toBeTruthy();
    }
  });

  it("⑨ porte d'écriture : seuls les contrôles NOMMÉS sont prouvés, chacun avec son verdict et sa preuve", () => {
    const g = spaltenFuerTore(TORE, laden());
    const v = g.tore.find((t) => t.porte === VOLL).kontrollen;
    expect(v["GOOD ACTOR"].banc).toEqual({ stand: PASS, beweis: { geste: G1, datei: "BEWEIS-BANC-2026-11-26.jsonl", zeile: 1 }, n: 1 });
    expect(v["DOUBLE CLICK"].banc.stand).toBe(PASS);
    expect(v["AUDIT"].banc.stand, "le verdict par contrôle l'emporte sur celui de la ligne").toBe(FAIL);
    expect(v["AUDIT"].banc.beweis.statut).toBe("FAIL");
    expect(v["IDEMPOTENCE"].banc.stand, "un contrôle que le geste ne nomme pas n'est pas prouvé").toBe(OFFEN);
    expect(v["CLOSED MONTH"].banc.beweis).toMatchObject({ geste: G3, datei: "BEWEIS-BANC-2026-12-03.jsonl", zeile: 1 });
    // l'écran : le geste bloqué puis rejoué vert
    expect(v["GOOD ACTOR"].ecran).toEqual({ stand: PASS, beweis: { geste: G1, datei: "BEWEIS-2026-11-26.jsonl", zeile: 2 }, n: 1 });
    expect(v["CLOSED MONTH"].ecran.stand).toBe(OFFEN);
  });

  it("⑩ un essai nommé par « kontrolle:<porte>|<CONTRÔLE> » se pose sur sa porte ; « nicht gespielt » ne colore rien", () => {
    const g = spaltenFuerTore(TORE, laden());
    expect(g.tore.find((t) => t.porte === VOLL).kontrollen["RÜCKWEG"].banc).toMatchObject({ stand: PASS, beweis: { geste: G4, zeile: 2 } });
    expect(g.tore.find((t) => t.porte === LOESCHEN).kontrollen["GOOD ACTOR"].banc.stand).toBe(OFFEN);
  });

  it("⑪ porte de lecture : ses onze contrôles disent « ohne Objekt », jamais le verdict emprunté du geste", () => {
    // 13.10.2026 — CORRECTION D'UNE LOI QUE J'AVAIS ÉCRITE MOI-MÊME, sur une
    // mesure de la fenêtre de coordination, vérifiée ici.
    //
    // Ce banc exigeait l'inverse : « la lecture prouve ses onze contrôles,
    // au banc vert, à l'écran rouge ». Le geste touchait la porte, et son
    // verdict GLOBAL était estampillé sur les ONZE cases. Mesuré sur le rejeu
    // de K2 : 187 cellules de portes de lecture portaient ainsi un verdict
    // emprunté, dont 73 ROUGES — 8,5 % de tous les rouges du banc. Onze
    // rouges nés d'un seul geste échoué, sur onze contrôles que personne n'a
    // joués et dont la colonne CODE du même registre dit « ohne » : rien ne
    // leur est demandé. Trouvé sur `chatRepository.dispoSenden`, dont la
    // preuve ne porte aucune liste de contrôles.
    //
    // Une case que personne n'a mesurée le DIT. La preuve reste citée (le
    // geste, son fichier, sa ligne, son statut, son motif), et l'échec du
    // geste se compte là où il appartient : au geste, dans la Seitenabdeckung.
    const g = spaltenFuerTore(TORE, laden());
    const l = g.tore.find((t) => t.porte === LISTE).kontrollen;
    for (const k of KONTROLLEN) {
      expect(l[k].banc.stand, `${k} au banc`).toBe(OHNE);
      expect(l[k].ecran.stand, `${k} à l'écran`).toBe(OHNE);
      // La preuve n'est pas perdue : elle est citée telle quelle, motif compris.
      expect(l[k].ecran.beweis).toMatchObject({ geste: G2, datei: "BEWEIS-2026-11-27.jsonl", zeile: 1, statut: "FAIL", grund: "la liste affiche 3 au lieu de 4" });
    }
    // Et aucune de ces onze cases n'est comptée comme un rouge ni un vert.
    const etats = KONTROLLEN.flatMap((k) => ["banc", "ecran"].map((sp) => l[k][sp].stand));
    expect(etats.filter((x) => x === FAIL), "un rouge fabriqué sur une porte de lecture").toEqual([]);
    expect(etats.filter((x) => x === PASS), "un vert fabriqué sur une porte de lecture").toEqual([]);
    expect(g.summe.ecran.ohneObjekt).toBe(KONTROLLEN.length);
  });

  it("⑫ un vert cite TOUJOURS son geste, son fichier et sa ligne, et la ligne porte ce geste", () => {
    const g = spaltenFuerTore(TORE, laden());
    let gruen = 0;
    for (const t of g.tore) for (const k of KONTROLLEN) for (const s of ["banc", "ecran"]) {
      const c = t.kontrollen[k][s];
      if (c.stand !== PASS) { expect(gruenMitBeweis(c)).toBe(false); continue; }
      gruen++;
      expect(gruenMitBeweis(c)).toBe(true);
      const zeile = readFileSync(join(DIR, c.beweis.datei), "utf8").split("\n")[c.beweis.zeile - 1];
      expect(JSON.parse(zeile).id).toBe(c.beweis.geste);
    }
    // 13.10.2026 — ce plancher valait 10 quand la porte de LECTURE
    // estampillait onze verts empruntés (banc ⑪). Ces onze ne sont plus des
    // verts, et le plancher mesure maintenant les seuls verts PROUVÉS des
    // portes d'écriture : il ne descend pas au hasard, il perd exactement ce
    // qui n'était pas mesuré.
    expect(gruen).toBeGreaterThan(5);
    expect(gruenMitBeweis({ stand: PASS })).toBe(false);
    expect(gruenMitBeweis({ stand: PASS, beweis: { geste: G1, datei: "BEWEIS-2026-11-26.jsonl" } })).toBe(false);
  });

  it("⑬ une porte, un contrôle ou une ancre inconnus sont « verwaist », jamais avalés", () => {
    const index = new Map(TORE.map((t) => [t.porte, t]));
    const r = kontrollZiele({ tor: "fooRepository.bar", kontrollen: ["GOOD ACTOR"], deckt: [], verdikt: PASS }, index);
    expect(r.verwaist.join()).toMatch(/porte inconnue « fooRepository.bar »/);
    const r2 = kontrollZiele({ tor: VOLL, kontrollen: ["TRIPLE CLICK"], deckt: [`kontrolle:${VOLL}|QUADRUPLE`], verdikt: PASS }, index);
    expect(r2.verwaist.join()).toMatch(/contrôle inconnu « TRIPLE CLICK »/);
    expect(r2.verwaist.join()).toMatch(/contrôle inconnu « QUADRUPLE »/);
    const r3 = kontrollZiele({ tor: null, kontrollen: ["NOTIFICATION"], deckt: [], verdikt: PASS }, index);
    expect(r3.ohneTor.join(), "des contrôles nommés sans porte sont dits, pas devinés").toMatch(/NOTIFICATION/);
    expect(r3.ziele).toEqual([]);
    const fremd = spaltenFuerFunktionen(ZEILEN, TORE, {
      drehbuch: [], banc: { alle: [], letzte: [], dateien: [], unlesbar: [] },
      ecran: { alle: [], dateien: ["BEWEIS-2026-11-26.jsonl"], unlesbar: [],
        letzte: [{ id: "x", datei: "BEWEIS-2026-11-26.jsonl", zeile: 1, verdikt: PASS, roh: "PASS", deckt: ["funktion:BE|lohn|lohn-erfunden"], be: [] }] },
    });
    expect(fremd.verwaist.ecran.join()).toMatch(/ancre inconnue « lohn-erfunden »/);
  });

  it("⑭ les deux formes d'un élément couvert se lisent", () => {
    expect(ankerAusDeckt("funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen")).toBe("mitarbeiter-schicht-bestaetigen");
    expect(ankerAusDeckt("funktion:akte-r1")).toBe("akte-r1");
    expect(ankerAusDeckt("tor:x.y")).toBe(null);
    expect(kontrolleAusDeckt("kontrolle:lohnRepository.speichern|STALE VERSION/CAS"))
      .toEqual({ porte: "lohnRepository.speichern", kontrolle: "STALE VERSION/CAS" });
  });
});

describe("LAUF 4 · register-spalten · la Seitenabdeckung à deux colonnes de plus", () => {
  it("⑮ chaque fonction porte banc et écran, avec la preuve du vert et le motif du rouge", () => {
    const f = spaltenFuerFunktionen(ZEILEN, TORE, laden());
    const demo = f.zeilen.find((z) => z.anker === "mitarbeiter-demo");
    expect(demo.banc).toEqual({ stand: PASS, beweis: { geste: G1, datei: "BEWEIS-BANC-2026-11-26.jsonl", zeile: 1 }, n: 1 });
    expect(demo.ecran.stand).toBe(PASS);
    expect(demo.ecran.n, "le geste du Drehbuch et le geste libre nommé par son ancre").toBe(2);
    const liste = f.zeilen.find((z) => z.anker === "lohn-demo-liste");
    expect(liste.banc.stand).toBe(PASS);
    expect(liste.ecran).toMatchObject({ stand: FAIL, beweis: { geste: G2, statut: "FAIL" } });
    expect(f.summe.banc).toEqual({ pass: 2, fail: 0, blockiert: 0, ohneObjekt: 0, nichtGespielt: 1 });
    expect(f.summe.beideGruen).toBe(1);
  });

  it("⑯ les colonnes de la campagne ne bougent pas", () => {
    const f = spaltenFuerFunktionen(ZEILEN, TORE, laden());
    f.zeilen.forEach((z, i) => {
      for (const k of Object.keys(ZEILEN[i])) expect(z[k]).toEqual(ZEILEN[i][k]);
    });
  });

  it("⑰ les suites se lisent dans les contrôles JOUÉS des portes de la fonction", () => {
    const f = spaltenFuerFunktionen(ZEILEN, TORE, laden());
    const demo = f.zeilen.find((z) => z.anker === "mitarbeiter-demo");
    expect(demo.tore).toEqual([VOLL]);
    expect(Object.keys(demo.folgen)).toEqual(Object.keys(FOLGEN));
    // Verlauf ← AUDIT : rouge au banc
    expect(demo.folgen.verlauf.banc).toMatchObject({ stand: FAIL, beweis: { tor: VOLL, kontrolle: "AUDIT", geste: G1 } });
    // mois clos ← CLOSED MONTH : vert au banc (essai du 03.12), non joué à l'écran
    expect(demo.folgen.monatLock.banc).toMatchObject({ stand: PASS, beweis: { tor: VOLL, kontrolle: "CLOSED MONTH", geste: G3, datei: "BEWEIS-BANC-2026-12-03.jsonl", zeile: 1 } });
    expect(demo.folgen.monatLock.ecran).toEqual({ stand: OFFEN, fehlt: VOLL });
    // Rückweg ← RÜCKWEG : vert au banc par l'essai nommé
    expect(demo.folgen.rueckweg.banc.stand).toBe(PASS);
    // avis ← NOTIFICATION : jamais joué
    expect(demo.folgen.notification.banc).toEqual({ stand: OFFEN, fehlt: VOLL });
    // une fonction sans porte connue n'a pas de suite jouée
    const nie = f.zeilen.find((z) => z.anker === "lohn-nie-gespielt");
    expect(nie.tore).toEqual([]);
    for (const k of Object.keys(FOLGEN)) expect(nie.folgen[k]).toEqual({ banc: { stand: OFFEN }, ecran: { stand: OFFEN } });
  });

  it("⑱ les portes d'une fonction viennent aussi du Drehbuch, avant qu'un geste soit joué", () => {
    const leer = mkdtempSync(join(tmpdir(), "lauf4-leer-"));
    try {
      const f = spaltenFuerFunktionen(ZEILEN, TORE, beweiseLaden({ dir: leer, gesten: DREHBUCH }));
      const demo = f.zeilen.find((z) => z.anker === "mitarbeiter-demo");
      expect(demo.tore).toEqual([VOLL]);
      expect(demo.banc.stand).toBe(OFFEN);
      expect(demo.folgen.verlauf.banc).toEqual({ stand: OFFEN, fehlt: VOLL });
    } finally { rmSync(leer, { recursive: true, force: true }); }
  });
});

// ------------------------------------------------------------
//  LA RELECTURE ADVERSARIALE DU 11.10 (agent Opus) : onze défauts, chacun
//  rejoué ici sur un dossier à lui, pour qu'aucun ne revienne.
// ------------------------------------------------------------
describe("LAUF 4 · register-spalten · ce que la relecture a trouvé", () => {
  const LESEN = "demoRepository.liste";
  /** Un dossier de preuves d'un seul cas, et ce que le lecteur en rend. */
  function fall(dateien, drehbuch = DREHBUCH, tore = TORE, zeilen = ZEILEN) {
    const d = mkdtempSync(join(tmpdir(), "lauf4-fall-"));
    try {
      for (const [name, inhalt] of Object.entries(dateien)) writeFileSync(join(d, name), inhalt);
      const b = beweiseLaden({ dir: d, gesten: drehbuch });
      return { b, g: spaltenFuerTore(tore, b), f: spaltenFuerFunktionen(zeilen, tore, b) };
    } finally { rmSync(d, { recursive: true, force: true }); }
  }
  const torK = (r, porte, k, s) => r.g.tore.find((t) => t.porte === porte).kontrollen[k][s];

  it("R1 · deux joueurs du même geste : le FAIL de l'un ne se cache pas derrière le PASS de l'autre", () => {
    const r = fall({ "BEWEIS-2026-11-26.jsonl": jsonl(
      ecranZeile(G1, "2026-11-26", "FAIL", "2026-10-20T08:00:00Z", { spieler: "m06", grund: "carte absente" }),
      ecranZeile(G1, "2026-11-26", "PASS", "2026-10-20T08:01:00Z", { spieler: "m07" }),
    ) });
    expect(torK(r, VOLL, "GOOD ACTOR", "ecran")).toMatchObject({ stand: FAIL, beweis: { zeile: 1, statut: "FAIL" }, n: 2 });
    expect(r.f.zeilen.find((z) => z.anker === "mitarbeiter-demo").ecran.stand).toBe(FAIL);
    // le même joueur rejoué, lui, se remplace
    const r2 = fall({ "BEWEIS-2026-11-26.jsonl": jsonl(
      ecranZeile(G1, "2026-11-26", "FAIL", "2026-10-20T08:00:00Z", { spieler: "m06" }),
      ecranZeile(G1, "2026-11-26", "PASS", "2026-10-20T08:01:00Z", { spieler: "m06" }),
    ) });
    expect(torK(r2, VOLL, "GOOD ACTOR", "ecran")).toMatchObject({ stand: PASS, beweis: { zeile: 2 }, n: 1 });
  });

  it("R2 · une ligne illisible, ou d'un autre jour que son fichier, est nommée et ne colore rien", () => {
    const r = fall({ "BEWEIS-2026-11-26.jsonl": [
      JSON.stringify(ecranZeile(G1, "2026-11-26", "PASS", "2026-10-20T08:00:00Z")),
      '{"id":"' + G1 + '","statut":"FA',
      JSON.stringify({ id: "BE|lohn|lohn-nie-gespielt", tag: "2026-10-07", be: ["lohn-nie-gespielt"], statut: "PASS" }),
    ].join("\n") + "\n" });
    expect(r.b.ecran.unlesbar.map((u) => u.zeile)).toEqual([2, 3]);
    expect(r.b.ecran.unlesbar[1].fehler).toMatch(/tag 2026-10-07 dans le fichier du 2026-11-26/);
    expect(r.g.quellen.ecran.unlesbar).toBe(2);
    expect(r.f.zeilen.find((z) => z.anker === "lohn-nie-gespielt").ecran.stand).toBe(OFFEN);
  });

  it("R2 bis · une lecture qui nomme NOTIFICATION la prouve pour la porte du geste dont elle dépend ; sans lui, « nicht zuordenbar »", () => {
    const LESUNG = "2026-11-26|lohn|glocke|demo";
    const mitNach = [...DREHBUCH, { id: LESUNG, tag: "2026-11-26", tor: null, kontrollen: ["NOTIFICATION"], nach: [G1],
      deckt: ["funktion:BE|mitarbeiter|mitarbeiter-demo"] }];
    const zeile = jsonl({ id: LESUNG, tag: "2026-11-26", statut: "FAIL", grund: "la cloche reste muette" });
    const r = fall({ "BEWEIS-BANC-2026-11-26.jsonl": zeile }, mitNach);
    expect(torK(r, VOLL, "NOTIFICATION", "banc")).toMatchObject({ stand: FAIL, beweis: { geste: LESUNG } });
    expect(r.g.summe.banc.fail).toBe(1);
    expect(r.g.ohneTor.banc).toEqual([]);
    const ohneNach = [...DREHBUCH, { ...mitNach[mitNach.length - 1], nach: [] }];
    const r2 = fall({ "BEWEIS-BANC-2026-11-26.jsonl": zeile }, ohneNach);
    expect(r2.g.ohneTor.banc.join()).toMatch(/NOTIFICATION nommés sans porte/);
    expect(r2.g.quellen.banc.nichtZuordenbar).toBe(1);
  });

  it("R3 · une porte de lecture garde le verdict NOMMÉ de chaque contrôle, et rien de plus", () => {
    const r = fall({ "BEWEIS-BANC-2026-11-26.jsonl": jsonl({ id: "x|lesen", tag: "2026-11-26", statut: "PASS", tor: LESEN,
      kontrollen: { AUDIT: "FAIL", NOTIFICATION: "FAIL" }, deckt: [`kontrolle:${LESEN}|NOTIFICATION`] }) });
    // NOMMÉ VAUT MESURÉ : ces deux-là portent leur propre verdict, et il tient.
    expect(torK(r, LESEN, "AUDIT", "banc").stand).toBe(FAIL);
    expect(torK(r, LESEN, "NOTIFICATION", "banc").stand).toBe(FAIL);
    // 13.10.2026 — ET NON NOMMÉ VAUT NON MESURÉ. Cette ligne attendait PASS :
    // le verdict GLOBAL du geste, emprunté à une case que la preuve ne nomme
    // pas. Mesuré sur le rejeu de K2, cet emprunt fabriquait 187 cellules dont
    // 73 rouges. La case le dit maintenant, et la preuve reste citée.
    expect(torK(r, LESEN, "GOOD ACTOR", "banc").stand).toBe(OHNE);
    expect(torK(r, LESEN, "GOOD ACTOR", "banc").beweis).toMatchObject({ geste: "x|lesen", statut: "PASS" });
  });

  it("R4 · une preuve dont l'empreinte ne répond plus au geste du Drehbuch n'est pas reportée : elle est nommée", () => {
    const joue = { ...DREHBUCH[0], kontrollen: ["GOOD ACTOR"] };
    const zeile = jsonl(ecranZeile(G1, "2026-11-26", "PASS", "2026-10-20T08:00:00Z", { empreinte: gesteEmpreinte(joue) }));
    const heute = [{ ...DREHBUCH[0], kontrollen: ["GOOD ACTOR", "AUDIT", "IDEMPOTENCE"] }, ...DREHBUCH.slice(1)];
    const r = fall({ "BEWEIS-2026-11-26.jsonl": zeile }, heute);
    expect(torK(r, VOLL, "AUDIT", "ecran").stand).toBe(OFFEN);
    expect(torK(r, VOLL, "GOOD ACTOR", "ecran").stand).toBe(OFFEN);
    expect(r.g.verwaist.ecran.join()).toMatch(/a changé depuis qu'il a été joué/);
    expect(r.f.verwaist.ecran.join()).toMatch(/a changé depuis qu'il a été joué/);
    // l'empreinte juste, elle, garde sa preuve
    const r2 = fall({ "BEWEIS-2026-11-26.jsonl": jsonl(ecranZeile(G1, "2026-11-26", "PASS", "2026-10-20T08:00:00Z", { empreinte: gesteEmpreinte(DREHBUCH[0]) })) });
    expect(torK(r2, VOLL, "AUDIT", "ecran").stand).toBe(PASS);
    expect(gesteEmpreinte(DREHBUCH[0])).toMatch(/^[0-9a-f]{8}$/);
  });

  it("R5 · au banc, l'ordre d'écriture tranche (son horloge est pilotée) ; à l'écran, l'horloge lue comme une date", () => {
    const r = fall({ "BEWEIS-BANC-2026-11-26.jsonl": jsonl(
      { id: G1, tag: "2026-11-26", statut: "PASS", zeit: "2026-11-26T11:30:00Z" },
      { id: G1, tag: "2026-11-26", statut: "FAIL", zeit: "2026-11-26T11:20:00Z", grund: "rejoué après correction" },
    ) });
    expect(torK(r, VOLL, "GOOD ACTOR", "banc")).toMatchObject({ stand: FAIL, beweis: { zeile: 2 } });
    const r2 = fall({ "BEWEIS-2026-11-26.jsonl": jsonl(
      ecranZeile(G1, "2026-11-26", "FAIL", "2026-10-20T08:00:00.500Z"),
      ecranZeile(G1, "2026-11-26", "PASS", "2026-10-20T08:00:00Z"),
    ) });
    expect(torK(r2, VOLL, "GOOD ACTOR", "ecran"), "08:00:00.500 vient après 08:00:00").toMatchObject({ stand: FAIL, beweis: { zeile: 1 } });
  });

  it("R6 · une fonction qui ne fait que lire n'a pas de suite : « ohne Objekt », jamais vert", () => {
    const r = fall({ "BEWEIS-BANC-2026-11-27.jsonl": jsonl({ id: G2, tag: "2026-11-27", statut: "PASS" }) });
    const liste = r.f.zeilen.find((z) => z.anker === "lohn-demo-liste");
    expect(liste.tore).toEqual([LESEN]);
    for (const f of Object.keys(FOLGEN)) expect(liste.folgen[f].banc).toEqual({ stand: OHNE, grund: "L" });
  });

  it("R8 · « FREI » (sans recette, laissé à l'agent) n'est pas joué : il ne colore rien", () => {
    expect(verdictVon("FREI")).toBe(null);
    const r = fall({ "BEWEIS-2026-11-26.jsonl": jsonl(ecranZeile(G1, "2026-11-26", "FREI", "2026-10-20T08:00:00Z")) });
    expect(torK(r, VOLL, "GOOD ACTOR", "ecran").stand).toBe(OFFEN);
  });

  it("R9 · un rouge sans statut garde un statut vide, que l'écran dit dans la langue du compte", () => {
    const r = fall({ "BEWEIS-BANC-2026-11-26.jsonl": jsonl({ id: G1, tag: "2026-11-26" }) });
    expect(torK(r, VOLL, "GOOD ACTOR", "banc")).toMatchObject({ stand: FAIL, beweis: { statut: "" } });
  });

  it("R12 · une PHRASE dans le champ `tor` n'est pas une porte inconnue : elle est nommée pour ce qu'elle est", () => {
    // Mesuré le 13.10 sur les preuves du banc : trois lignes portent une phrase
    // au lieu d'un nom. Les dire « porte inconnue » les rendait signables dans
    // la liste d'exclusions, et une liste qui porte « logEreignis
    // (src/lib/verlauf.js) » comme une porte n'est plus un acte.
    expect(istTorName("verlaufRepository.richtigstellen")).toBe(true);
    expect(istTorName("antrag.auNachreichen"), "la forme est bonne, la porte n'existe pas : c'est une autre faute").toBe(true);
    for (const x of ["logEreignis (src/lib/verlauf.js)", "", null, "deux mots", "a.b c"])
      expect(istTorName(x), String(x)).toBe(false);
    // Et ce que la règle ne doit PAS refuser, sous peine de casser une signature
    // juste : un trait d'union (une route de serveur) et un nom sans point (un
    // étage d'écran déjà signé). Éprouvé ici, et sur la liste signée entière.
    for (const x of ["admin-accounts.invite", "backupHerunterladen", "a.b"])
      expect(istTorName(x), String(x)).toBe(true);

    const index = new Map(TORE.map((t) => [t.porte, t]));
    const phrase = kontrollZiele({ tor: "logEreignis (src/lib/verlauf.js)", kontrollen: [], deckt: [], verdikt: PASS }, index);
    expect(phrase.verwaist.join()).toMatch(/ce n'est pas un nom de porte/);
    expect(phrase.verwaist.join(), "jamais le mot qu'une signature couvre").not.toMatch(/porte inconnue/);
    const inconnue = kontrollZiele({ tor: "antrag.auNachreichen", kontrollen: [], deckt: [], verdikt: PASS }, index);
    expect(inconnue.verwaist.join()).toMatch(/porte inconnue « antrag.auNachreichen »/);
    // et par `deckt` aussi, les deux portes d'entrée du lecteur
    const parDeckt = kontrollZiele({ tor: null, deckt: ["kontrolle:logEreignis (src/lib/verlauf.js)|AUDIT"], verdikt: PASS }, index);
    expect(parDeckt.verwaist.join()).toMatch(/ce n'est pas un nom de porte/);
  });

  it("R7 · une ligne sans tag prend le jour de son fichier", () => {
    const d = mkdtempSync(join(tmpdir(), "lauf4-tag-"));
    try {
      writeFileSync(join(d, "BEWEIS-BANC-2026-11-26.jsonl"), jsonl({ id: G1, statut: "PASS" }));
      const { zeilen, unlesbar } = beweiseLesen(d, "banc");
      expect(unlesbar).toEqual([]);
      expect(zeilen[0].tag).toBe("2026-11-26");
    } finally { rmSync(d, { recursive: true, force: true }); }
  });
});


// ============================================================
//  ⑯ LE QUATRIÈME ÉTAT, ET CE QUI TOMBE HORS DU REGISTRE (13.10.2026).
//
//  Deux mesures de ce jour, sur le rejeu de K2 (6 773 lignes de preuve), ont
//  fait poser les règles que ce bloc éprouve sur des exemples écrits ici :
//    · des 13 343 cibles de contrôle que les preuves posent, 6 115 (45,8 %)
//      ne sont PAS une réponse de l'app — 4 065 NICHT_SPIELBAR, 1 826 MONDE
//      et 224 FEHLER (c'est le banc qui a levé). Les compter en rouge
//      accusait l'app de ce que le monde n'avait pas semé : 3 938 rouges
//      annoncés pour 901 mesurés ;
//    · 419 lignes nomment une porte absente du registre. Onze d'entre elles
//      portaient une RÉPONSE de l'app (4 PASS, 7 FAIL) sur huit portes que le
//      registre n'a pas : la signature de TORE-AUSSER-REGISTER.json excusait
//      le nom et laissait tomber la mesure.
// ============================================================
describe("LAUF 4 · register-spalten · le quatrième état et le hors registre", () => {
  it("⑯ un refus du monde n'est pas un rouge de l'app, et un bloqué sans motif reste rouge", () => {
    expect(standVon("PASS", "")).toBe(PASS);
    expect(standVon("nicht gespielt", "")).toBe(null);
    // Les trois verdicts mesurés chez K2 qui ne sont pas une réponse de l'app.
    expect(standVon("NICHT_SPIELBAR", "le geste se joue à l'écran")).toBe(BLOCKED);
    expect(standVon("MONDE", "la semaine 07.12-13.12.26 n'existe pas au plan")).toBe(BLOCKED);
    expect(standVon("FEHLER", "le lecteur « rentab » a levé")).toBe(BLOCKED);
    // Sans motif, rien ne distingue un blocage d'un silence : il reste rouge.
    expect(standVon("NICHT_SPIELBAR", "")).toBe(FAIL);
    expect(standVon("MONDE", null)).toBe(FAIL);
    // Un vrai rouge de l'app, et un verdict que personne ne connaît : rouges.
    expect(standVon("FAIL", "mauvaise réponse")).toBe(FAIL);
    expect(standVon("ÉTRANGE", "avec un motif")).toBe(FAIL);
  });

  it("⑯ une cellule : un vrai FAIL ne se cache pas derrière un bloqué, un PASS l'emporte sur lui", () => {
    const l = (verdikt, roh, grund, zeile) => ({ verdikt, roh, grund, z: { id: "g", datei: "BEWEIS-BANC-2026-11-26.jsonl", zeile, zeit: "2026-11-26T08:0" + zeile, grund } });
    expect(zelle([]).stand).toBe(OFFEN);
    expect(zelle([l(BLOCKED, "MONDE", "rien de semé", 1)]).stand).toBe(BLOCKED);
    expect(zelle([l(BLOCKED, "MONDE", "rien de semé", 1)]).beweis.grund).toBe("rien de semé");
    // Un PASS l'emporte sur un bloqué, même joué AVANT lui.
    expect(zelle([l(PASS, "PASS", "", 1), l(BLOCKED, "MONDE", "rien de semé", 2)]).stand).toBe(PASS);
    // Un vrai rouge l'emporte sur tout : il ne se cache jamais.
    expect(zelle([l(PASS, "PASS", "", 1), l(BLOCKED, "MONDE", "x", 2), l(FAIL, "FAIL", "mauvais", 3)]).stand).toBe(FAIL);
    expect(zelle([l(FAIL, "FAIL", "mauvais", 1), l(BLOCKED, "MONDE", "x", 2)]).beweis.grund).toBe("mauvais");
  });

  it("⑯ une porte hors registre est comptée et NOMMÉE, et sa réponse perdue se voit", () => {
    const sous = mkdtempSync(join(tmpdir(), "lauf4-hors-"));
    try {
      // Trois lignes : une porte inconnue qui a VRAIMENT répondu PASS, la même
      // porte bloquée, et une valeur qui n'est pas un nom de porte.
      writeFileSync(join(sous, "BEWEIS-BANC-2026-11-26.jsonl"), jsonl(
        { id: "x1", tag: "2026-11-26", tor: "fremd.tor", statut: "PASS", kontrollen: ["GOOD ACTOR"], zeit: "2026-11-26T08:00" },
        { id: "x2", tag: "2026-11-26", tor: "fremd.tor", statut: "NICHT_SPIELBAR", grund: "se joue à l'écran", kontrollen: ["AUDIT"], zeit: "2026-11-26T09:00" },
        { id: "x3", tag: "2026-11-26", tor: "logEreignis (src/lib/verlauf.js)", statut: "NICHT_SPIELBAR", grund: "ce n'est pas un nom de porte", kontrollen: ["AUDIT"], zeit: "2026-11-26T10:00" },
      ), "utf8");
      const b = beweiseLaden({ dir: sous, gesten: [] });
      const g = spaltenFuerTore(TORE, b);
      const liste = g.ausserRegister.banc;
      expect(liste.length).toBe(3);
      // Chaque ligne cite sa porte, son fichier, sa ligne et d'où le nom vient.
      expect(liste[0]).toMatchObject({ name: "fremd.tor", istName: true, woher: "tor", stand: PASS, datei: "BEWEIS-BANC-2026-11-26.jsonl", zeile: 1 });
      expect(liste[1]).toMatchObject({ name: "fremd.tor", stand: BLOCKED, zeile: 2 });
      expect(liste[2]).toMatchObject({ istName: false, stand: BLOCKED, zeile: 3 });
      // Rien de tout cela ne colore une cellule : aucune de ces portes n'existe.
      expect(g.summe.banc).toEqual({ pass: 0, fail: 0, blockiert: 0, ohneObjekt: 0, nichtGespielt: TORE.length * KONTROLLEN.length });
      // Le résumé dit la perte : une réponse de l'app, et deux bloquées.
      const summe = g.summeAusserRegister.banc;
      expect(summe).toMatchObject({ zeilen: 3, mitVerdikt: 1, blockiert: 2, nichtGespielt: 0, keinName: 1 });
      expect(summe.namen.map((n) => n.name)).toEqual(["fremd.tor", "logEreignis (src/lib/verlauf.js)"]);
      expect(summe.namen[0]).toMatchObject({ zeilen: 2, mitVerdikt: 1, blockiert: 1 });
      expect(summe.namen[0].staende).toEqual({ PASS: 1, NICHT_SPIELBAR: 1 });
      // Et les phrases du banc disent la même chose, ligne pour ligne.
      expect(g.verwaist.banc.filter((v) => /porte inconnue|ce n'est pas un nom de porte/.test(v)).length).toBe(3);
      // Le même résumé, calculé à la main sur la même liste.
      expect(ausserRegisterSumme(liste)).toEqual(summe);
    } finally {
      rmSync(sous, { recursive: true, force: true });
    }
  });
});

describe("LAUF 4 · register-spalten · un « nicht gespielt » dit pourquoi (07.11.2026, K12)", () => {
  // Construit, jamais lu dans la donnée du jour : la garde du registre réel
  // (seiten-abdeckung.test.js, GARDE §11) mesure, celle-ci prouve la règle.
  const ctx = (zeilen = [], gesten = [], tage = []) => ({
    zeilenJe: new Map(zeilen.length ? [["f", zeilen]] : []),
    gestenJe: new Map(gesten.length ? [["f", gesten]] : []),
    tageGespielt: new Set(tage),
  });
  const L = (extra) => ({ id: "g1", seite: "ecran", datei: "BEWEIS-2026-11-26.jsonl", dateiTag: "2026-11-26", zeile: 3, roh: "SKIP", verdikt: null, grund: "non jouable à l'écran : porte x", ...extra });
  it("les cinq motifs, chacun depuis la seule donnée qui le fonde", () => {
    expect(WARUM_OFFEN).toEqual(["kein Geste", "nicht spielbar", "veraltet", "wartet", "ohne Zeile"]);
    expect(warumOffen("f", "ecran", ctx())).toEqual({ art: "kein Geste" });
    expect(warumOffen("f", "ecran", ctx([L()]))).toEqual({ art: "nicht spielbar", grund: "non jouable à l'écran : porte x",
      beweis: { geste: "g1", datei: "BEWEIS-2026-11-26.jsonl", zeile: 3, statut: "SKIP" } });
    expect(warumOffen("f", "ecran", ctx([L({ grund: "" })])).grund, "un non-joué sans phrase le DIT").toMatch(/sans motif/);
    expect(warumOffen("f", "ecran", ctx([L({ veraltet: true })])).art).toBe("veraltet");
    const g = [{ id: "g2", tag: "2026-12-05" }, { id: "g3", tag: "2026-11-26" }];
    expect(warumOffen("f", "ecran", ctx([], g, []))).toEqual({ art: "wartet", phase: "F", tage: ["2026-11-26", "2026-12-05"] });
    expect(warumOffen("f", "banc", ctx([], g, [])), "au banc, aucune phase n'est inventée").toEqual({ art: "wartet", tage: ["2026-11-26", "2026-12-05"] });
    expect(warumOffen("f", "ecran", ctx([], g, ["2026-11-26"])))
      .toEqual({ art: "ohne Zeile", gesten: 1, beispiele: ["g3"], tage: ["2026-11-26"] });
  });
  it("le motif ne change jamais l'état : la cellule reste « nicht gespielt »", () => {
    const f = spaltenFuerFunktionen(ZEILEN, TORE, laden());
    const nie = f.zeilen.find((z) => z.anker === "lohn-nie-gespielt");
    for (const s of ["banc", "ecran"]) {
      expect(nie[s].stand).toBe(OFFEN);
      expect(WARUM_OFFEN).toContain(nie[s].warum.art);
    }
    const demo = f.zeilen.find((z) => z.anker === "mitarbeiter-demo");
    expect(demo.banc.warum, "un vert ne porte pas de motif d'absence").toBeUndefined();
  });
});
