// ============================================================
//  VT2609 · LE CLASSEUR DE DISPO DU LAUF 3 SE RELIT SANS PERDRE UNE LIGNE
//
//  Ce banc ne recopie pas l'implémentation du script : il confronte le
//  classeur que `scripts/dispo/lauf3-woche-klasseur.mjs` écrit au LECTEUR DE
//  LA MAISON (`src/lib/dispoImport.js`), puis le résultat de cette lecture au
//  SOL du monde (`datensatz.json`). Trois sources, trois auteurs différents :
//  si deux d'entre elles s'accordent et la troisième non, le banc le dit.
//
//  08.10.2026 · LES FORMES RÉELLES (décision 456 de la coordination). Le monde
//  de test est passé aux formes que le lecteur reconnaît : un nom de personne
//  sans chiffre (« Andrei Popescu », le code M06 restant dans l'id et dans le
//  compte) et une A-Nummer à la forme du classeur réel (« A9001002 »). Le
//  lecteur n'a pas bougé d'une ligne : c'est le MONDE qui s'est mis à la forme
//  du producteur, pas le producteur qui s'est relâché pour le monde.
//
//  CE QU'IL PROUVE, et pourquoi chaque fait a son témoin contraire :
//    ① le classeur de la SEMAINE rend EXACTEMENT les lignes du sol de la
//       semaine du 30.11 au 06.12 — l'homme et le CODE de sa fonction, qui est
//       ce que la paie lit — ni une de plus, ni une de moins ;
//    ② « Absperrposten » y est lu comme la fonction 100 (Wortlaut 463 ①), et
//       le témoin contraire est la ligne du sol qu'il remplace : le code lu
//       est celui du sol, donc pas un euro ne bouge ;
//    ③ « BED » y est lu comme la fonction 400 (Wortlaut 250 (4)) ;
//    ④ RÈGLE 466 AU VERT : « Helfer ATWS » et « ATWS Helfer » sont lues comme
//       des lignes de PERSONNEL, l'homme à sa place et le code 200. Le témoin
//       contraire est joué sur un classeur bâti dans ce banc même : la même
//       tête, avec un nom qui porte son code (« M06 Andrei Popescu »), repart
//       en note. La cause du manque de la veille est donc NOMMÉE et MESURÉE,
//       et elle est dans le nom, pas dans le lecteur ;
//    ⑤ l'A-Nummer se coupe du Kunde et va au champ `anr`, sans perte. Témoin
//       contraire : l'ancienne forme « A-VT2609-9001 » ne se coupe pas du tout
//       et le champ reste vide ;
//    ⑥ aucune cellule ne reste sans destination.
//
//  UN MANQUE RESTE, NOMMÉ, ET IL N'EST PAS DANS CE MONDE (cas ⑦). L'ÉCRITURE
//  posée par la voie du rôle est le sigle (« ARB ») et non le libellé de la
//  maison (« 200 ARB »), alors que la voie ordinaire de la fonction normalise.
//  Le code est le même, la paie ne bouge pas, mais la maison a écrit « pas de
//  fonction sans code » : la cellule du plan montre une écriture que la maison
//  ne tolère plus à l'affichage. La cause tient en une ligne de l'APP :
//  `DISPO_HELFER_MIT` (src/lib/dispoImport.js) porte le sigle au lieu du
//  libellé. Ce banc GARDE le manque au lieu de le taire ; il rougit le jour où
//  la coordination tranche cette ligne, et c'est exactement ce qu'on veut.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import * as XLSX from "xlsx";
import { dispoLesen, kundeAnrTeilen, DISPO_TAG_SPALTEN, spalteName } from "../../../lib/dispoImport.js";
import { funktionsCode } from "../../../lib/funktionen.js";

const DATENSATZ = JSON.parse(readFileSync(new URL("./datensatz.json", import.meta.url), "utf8"));
const MONTAG = "2026-11-30";
const SONNTAG = "2026-12-06";

const isoDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const TAGE = Array.from({ length: 7 }, (_, i) => { const d = new Date(`${MONTAG}T00:00:00`); d.setDate(d.getDate() + i); return isoDe(d); });
const nom = (id) => DATENSATZ.mitarbeiter.find((m) => m.id === id).name;
const keyVonName = Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.name, b.key]));

/** Le CODE est ce que la paie lit (`funktionsCode`, « paie lue par code ») :
 *  deux écritures du même code sont la même fonction. */
const code = (f) => funktionsCode(f) || `?${f}`;

/** Les lignes de plan du sol pour cette semaine, sous la forme comparable. */
function solLinien() {
  const out = new Set();
  for (const [maId, kal] of Object.entries(DATENSATZ.kalender.mitarbeiter)) {
    for (const s of kal.sonder) {
      if (!TAGE.includes(s.datum)) continue;
      out.add(`${s.datum}|${s.baustelle}|${code(s.funktion)}|${nom(maId)}`);
    }
  }
  return out;
}

/** Les lignes de personnel que le lecteur de la maison trouve dans un classeur. */
function gelesen(quelle) {
  const wb = typeof quelle === "string" ? XLSX.read(readFileSync(quelle), { cellDates: true }) : quelle;
  const r = dispoLesen(wb, { von: MONTAG, bis: SONNTAG });
  expect(r.wochen.length, "le lecteur reconnaît l'onglet de la semaine").toBe(1);
  const w = r.wochen[0];
  const linien = new Set();
  const schreibweisen = new Set();
  for (const blk of w.week.blocks) {
    for (const p of blk.pers) {
      p.perDay.forEach((pd, d) => {
        if (!pd.gemeldet) return;
        const key = keyVonName[blk.titles[d]] || blk.titles[d] || "?";
        linien.add(`${TAGE[d]}|${key}|${code(pd.funktion)}|${pd.gemeldet}`);
        schreibweisen.add(pd.funktion);
      });
    }
  }
  return { linien, schreibweisen, zellen: w.zellen, week: w.week, statistik: r.statistik };
}

let dossier;
let woche;
let regeln;

beforeAll(() => {
  dossier = mkdtempSync(join(tmpdir(), "vt2609-dispo-"));
  execFileSync(process.execPath, ["scripts/dispo/lauf3-woche-klasseur.mjs", "--ordner", dossier],
    { cwd: process.cwd(), stdio: "pipe" });
  woche = gelesen(join(dossier, "DISPO-LAUF3-KW49.xlsx"));
  regeln = gelesen(join(dossier, "DISPO-LAUF3-REGELN-463-466.xlsx"));
}, 120000);

describe("VT2609 · le classeur de Dispo du LAUF 3", () => {
  it("① le classeur de la semaine rend exactement les lignes du sol", () => {
    const sol = solLinien();
    const manquants = [...sol].filter((x) => !woche.linien.has(x));
    const enTrop = [...woche.linien].filter((x) => !sol.has(x));
    expect(manquants, `lignes du sol que le lecteur ne retrouve pas : ${manquants.join(" / ")}`).toEqual([]);
    expect(enTrop, `lignes que le lecteur trouve et que le sol ne porte pas : ${enTrop.join(" / ")}`).toEqual([]);
    // Le témoin positif : la semaine n'est pas vide, sinon « aucun écart »
    // serait vrai sans rien prouver.
    expect(sol.size).toBeGreaterThan(60);
    // Et le classeur des RÈGLES ne perd rien non plus : depuis la décision 456
    // les deux fichiers portent les mêmes quatre têtes, et la différence entre
    // eux est tombée à zéro ligne.
    expect(sol.size - regeln.linien.size, "le classeur des règles perd des lignes").toBe(0);
  });

  it("② « Absperrposten » est lu comme la fonction 100 (Wortlaut 463 ①), sur la ligne du sol", () => {
    const cellule = woche.zellen.find((z) => String(z.wert) === "Absperrposten");
    expect(cellule, "le classeur porte la tête « Absperrposten »").toBeTruthy();
    expect(cellule.art).toBe("personal");
    expect(cellule.regel).toBe("funktion:100");
    // Et la ligne qu'elle remplace est bien une ligne de code 100 du sol :
    // c'est ce qui garantit qu'aucun euro ne bouge.
    const cent = [...woche.linien].filter((x) => x.split("|")[2] === "100");
    expect(cent.length, "au moins une ligne de code 100 reste lue dans la semaine").toBeGreaterThan(0);
  });

  it("③ « BED » est lu comme la fonction 400 (Wortlaut 250 (4))", () => {
    const cellule = woche.zellen.find((z) => String(z.wert) === "BED");
    expect(cellule, "le classeur porte la tête « BED »").toBeTruthy();
    expect(cellule.art).toBe("personal");
    expect(cellule.regel).toBe("funktion:400");
  });

  it("④ règle 466 au VERT : « Helfer ATWS » et « ATWS Helfer » sont des lignes de personnel en code 200", () => {
    for (const kopf of ["Helfer ATWS", "ATWS Helfer"]) {
      for (const [quoi, lu] of [["la semaine", woche], ["les règles", regeln]]) {
        const cellule = lu.zellen.find((z) => String(z.wert) === kopf);
        expect(cellule, `${quoi} : le classeur porte la tête « ${kopf} »`).toBeTruthy();
        expect(cellule.art, `${quoi} · ${kopf}`).toBe("personal");
        expect(cellule.regel, `${quoi} · ${kopf}`).toBe("funktion-mit-zusatz");
      }
    }
    // Le code posé est bien 200 (Wortlaut 466, « je crois que Helfer atws =
    // arbeiter »), et il l'est SUR LA LIGNE DU SOL : c'est le cas ① qui le
    // prouve ligne à ligne, celui-ci compte les lignes concernées.
    const deuxCents = [...woche.linien].filter((x) => x.split("|")[2] === "200");
    expect(deuxCents.length, "des lignes de code 200 sont lues dans la semaine").toBeGreaterThan(1);
  });

  it("④ bis le témoin contraire : la même tête, sous un nom qui porte son code, repart en note", () => {
    // Un classeur minuscule bâti ici même, la même tête, deux noms : celui de
    // la forme réelle et celui de la veille. La CAUSE du manque de la veille se
    // mesure ainsi, au lieu d'être racontée.
    const bauen = (name) => {
      const z = {};
      const setz = (c, r, v) => { z[`${spalteName(c)}${r}`] = { t: "s", v: String(v) }; };
      const b = DISPO_TAG_SPALTEN[0];
      setz(b, 1, "30.11.26"); setz(b + 1, 1, "Mo");
      setz(b + 4, 1, "Gemeldet als"); setz(b + 5, 1, "Abgerechnet als");
      setz(b, 3, "VT2609-B02 Mannheim");
      setz(b + 1, 3, "LN"); setz(b + 2, 3, "LO"); setz(b + 3, 3, "RE");
      setz(b + 4, 3, "06:00-18:00"); setz(b + 5, 3, "DB InfraGO · RB Südwest A9001002");
      setz(b, 4, "Helfer ATWS"); setz(b + 1, 4, "X"); setz(b + 4, 4, name);
      const ws = { ...z, "!ref": `A1:${spalteName(b + 5)}5` };
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "30.11-06.12.26");
      return XLSX.read(XLSX.write(wb, { type: "buffer", bookType: "xlsx" }), { cellDates: true });
    };
    const forme = gelesen(bauen("Andrei Popescu"));
    const veille = gelesen(bauen("M06 Andrei Popescu"));
    const cellule = (lu) => lu.zellen.find((z) => String(z.wert) === "Helfer ATWS");
    // La forme réelle : une ligne de personnel, le code 200, l'homme à sa place.
    expect(cellule(forme).art, "forme réelle").toBe("personal");
    expect([...forme.linien]).toEqual(["2026-11-30|B02|200|Andrei Popescu"]);
    // La forme de la veille : la tête part en note, et AUCUNE ligne de
    // personnel ne naît. C'est la ligne de plan, et la ligne de paie avec
    // elle, qui se perdaient.
    expect(cellule(veille).art, "nom qui porte son code").toBe("hinweis");
    expect(cellule(veille).feld).toBe("z.hinweise[]");
    expect([...veille.linien]).toEqual([]);
  });

  it("⑤ l'A-Nummer se coupe du Kunde et va à son champ, sans perte", () => {
    const anrs = new Set();
    for (const blk of woche.week.blocks) for (const t of blk.days) if (t.anr) anrs.add(`${t.kunde}|${t.anr}`);
    // Les sept A-Nummern du monde, à la forme réelle que `ANR_FORMEN`
    // reconnaît, et jamais un Kunde qui traînerait encore son numéro.
    const lues = [...new Set([...anrs].map((x) => x.split("|")[1]))].sort();
    expect(lues).toEqual(["A9001001", "A9001002", "A9001003", "A9001004", "A9001005", "A9001006", "A9001007"]);
    for (const x of anrs) expect(x.split("|")[0], `le Kunde garde un numéro : ${x}`).not.toMatch(/A\d{4}/);
    // La coupe se reconstruit : rien du texte d'origine n'est perdu.
    const coupe = kundeAnrTeilen("DB InfraGO · RB Mitte A9001001");
    expect(coupe).toMatchObject({ kunde: "DB InfraGO · RB Mitte", anr: "A9001001", regel: "A-Nummer", verlustfrei: true });
    // Le témoin contraire : l'ancienne forme du monde ne se coupait pas, le
    // champ `anr` restait vide et le numéro partait dans le nom du Kunde.
    const vieux = kundeAnrTeilen("DB InfraGO · RB Mitte A-VT2609-9001");
    expect(vieux.anr).toBe("");
    expect(vieux.regel).toBe("kein Aktenzeichen");
    expect(vieux.kunde).toBe("DB InfraGO · RB Mitte A-VT2609-9001");
  });

  it("⑥ aucune cellule du classeur ne reste sans destination", () => {
    const perdues = woche.zellen.filter((z) => !z.ziel && z.art !== "etikette");
    expect(perdues.map((z) => `${z.adresse}=${z.wert}`), "cellules sans cible").toEqual([]);
  });

  it("⑦ le manque qui reste, nommé : la voie du rôle écrit le sigle et non le libellé de la maison", () => {
    // Les deux têtes Helfer posent « ARB » ; la voie ordinaire de la fonction
    // aurait posé « 200 ARB ». Le code est le même et la paie ne bouge pas,
    // mais la maison a écrit « pas de fonction sans code » et son écran ne
    // tolère plus le sigle nu. La cause est UNE LIGNE de l'app :
    // `DISPO_HELFER_MIT` porte le sigle au lieu du libellé.
    expect(woche.schreibweisen.has("ARB"),
      "si ce cas rougit, la ligne DISPO_HELFER_MIT a été tranchée : effacer ce cas").toBe(true);
    // Le témoin contraire, sur le même classeur : les lignes 200 que la Dispo
    // écrit en clair portent, elles, le libellé entier.
    expect(woche.schreibweisen.has("200 ARB"),
      "la voie ordinaire de la fonction normalise, elle").toBe(true);
    // Et la paie lit le code, pas l'écriture : les deux disent 200.
    expect(funktionsCode("ARB")).toBe("200");
    expect(funktionsCode("200 ARB")).toBe("200");
  });
});
