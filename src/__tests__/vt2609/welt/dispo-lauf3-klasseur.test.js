// ============================================================
//  VT2609 · LE CLASSEUR DE DISPO DU LAUF 3 SE RELIT SANS PERDRE UNE LIGNE
//
//  Ce banc ne recopie pas l'implémentation du script : il confronte le
//  classeur que `scripts/dispo/lauf3-woche-klasseur.mjs` écrit au LECTEUR DE
//  LA MAISON (`src/lib/dispoImport.js`), puis le résultat de cette lecture au
//  SOL du monde (`datensatz.json`). Trois sources, trois auteurs différents :
//  si deux d'entre elles s'accordent et la troisième non, le banc le dit.
//
//  CE QU'IL PROUVE, et pourquoi chaque fait a son témoin contraire :
//    ① le classeur de la SEMAINE rend EXACTEMENT les lignes du sol de la
//       semaine du 30.11 au 06.12, ni une de plus, ni une de moins ;
//    ② « Absperrposten » y est lu comme la fonction 100 (Wortlaut 463 ①), et
//       le témoin contraire est la ligne du sol qu'il remplace : le code lu
//       est celui du sol, donc pas un euro ne bouge ;
//    ③ « BED » y est lu comme la fonction 400 (Wortlaut 250 (4)) ;
//    ④ le classeur des RÈGLES porte en plus les deux têtes « Helfer ATWS » et
//       « ATWS Helfer », et le lecteur NE les lit PAS comme des fonctions :
//       elles tombent en note. Ce banc GARDE ce manque au lieu de le taire
//       (cause nommée : `personenName` refuse un nom qui porte un chiffre, et
//       les quinze noms de ce monde portent leur code). Le jour où la cause
//       est corrigée, ce cas-ci rougit, et c'est exactement ce qu'on veut :
//       un banc qui dit quand un manque a cessé d'exister.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import * as XLSX from "xlsx";
import { dispoLesen } from "../../../lib/dispoImport.js";

const DATENSATZ = JSON.parse(readFileSync(new URL("./datensatz.json", import.meta.url), "utf8"));
const MONTAG = "2026-11-30";
const SONNTAG = "2026-12-06";

const isoDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const TAGE = Array.from({ length: 7 }, (_, i) => { const d = new Date(`${MONTAG}T00:00:00`); d.setDate(d.getDate() + i); return isoDe(d); });
const nom = (id) => DATENSATZ.mitarbeiter.find((m) => m.id === id).name;
const keyVonName = Object.fromEntries(DATENSATZ.baustellen.map((b) => [b.name, b.key]));

/** Les lignes de plan du sol pour cette semaine, sous la forme comparable. */
function solLinien() {
  const out = new Set();
  for (const [maId, kal] of Object.entries(DATENSATZ.kalender.mitarbeiter)) {
    for (const s of kal.sonder) {
      if (!TAGE.includes(s.datum)) continue;
      out.add(`${s.datum}|${s.baustelle}|${s.funktion}|${nom(maId)}`);
    }
  }
  return out;
}

/** Les lignes de personnel que le lecteur de la maison trouve dans un classeur. */
function geleseneLinien(pfad) {
  const r = dispoLesen(XLSX.read(readFileSync(pfad), { cellDates: true }), { von: MONTAG, bis: SONNTAG });
  expect(r.wochen.length, "le lecteur reconnaît l'onglet de la semaine").toBe(1);
  const w = r.wochen[0];
  const linien = new Set();
  for (const blk of w.week.blocks) {
    for (const p of blk.pers) {
      p.perDay.forEach((pd, d) => {
        if (!pd.gemeldet) return;
        const key = keyVonName[blk.titles[d]] || blk.titles[d] || "?";
        linien.add(`${TAGE[d]}|${key}|${pd.funktion}|${pd.gemeldet}`);
      });
    }
  }
  return { linien, zellen: w.zellen, statistik: r.statistik };
}

let dossier;
let woche;
let regeln;

beforeAll(() => {
  dossier = mkdtempSync(join(tmpdir(), "vt2609-dispo-"));
  execFileSync(process.execPath, ["scripts/dispo/lauf3-woche-klasseur.mjs", "--ordner", dossier],
    { cwd: process.cwd(), stdio: "pipe" });
  woche = geleseneLinien(join(dossier, "DISPO-LAUF3-KW49.xlsx"));
  regeln = geleseneLinien(join(dossier, "DISPO-LAUF3-REGELN-463-466.xlsx"));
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
  });

  it("② « Absperrposten » est lu comme la fonction 100 (Wortlaut 463 ①), sur la ligne du sol", () => {
    const cellule = woche.zellen.find((z) => String(z.wert) === "Absperrposten");
    expect(cellule, "le classeur porte la tête « Absperrposten »").toBeTruthy();
    expect(cellule.art).toBe("personal");
    expect(cellule.regel).toBe("funktion:100");
    // Et la ligne qu'elle remplace est bien une ligne 100 SI du sol : c'est
    // ce qui garantit qu'aucun euro ne bouge.
    const cent = [...woche.linien].filter((x) => x.endsWith(`|100 SI|${x.split("|")[3]}`));
    expect(cent.length, "au moins une ligne 100 SI reste lue dans la semaine").toBeGreaterThan(0);
  });

  it("③ « BED » est lu comme la fonction 400 (Wortlaut 250 (4))", () => {
    const cellule = woche.zellen.find((z) => String(z.wert) === "BED");
    expect(cellule, "le classeur porte la tête « BED »").toBeTruthy();
    expect(cellule.art).toBe("personal");
    expect(cellule.regel).toBe("funktion:400");
  });

  it("④ le classeur des règles porte les deux têtes Helfer, et le lecteur ne les lit PAS comme des fonctions", () => {
    for (const kopf of ["Helfer ATWS", "ATWS Helfer"]) {
      const cellule = regeln.zellen.find((z) => String(z.wert) === kopf);
      expect(cellule, `le classeur des règles porte la tête « ${kopf} »`).toBeTruthy();
      // LE MANQUE, GARDÉ : la tête part en note, pas en fonction. Cause :
      // `personenName` (dispoImport.js) refuse « M06 Andrei Popescu » parce
      // que le nom porte un chiffre, donc la voie du rôle du Wortlaut 440 ne
      // s'ouvre jamais sur ce monde.
      expect(cellule.art, `${kopf} : si ce cas rougit, la cause a été corrigée — relire la décision du script`).toBe("hinweis");
      expect(cellule.feld).toBe("z.hinweise[]");
    }
    // Témoin contraire : ces deux têtes ne sont PAS dans le classeur de la
    // semaine, celui qui part à l'import réel — il ne perd donc rien.
    for (const kopf of ["Helfer ATWS", "ATWS Helfer"]) {
      expect(woche.zellen.find((z) => String(z.wert) === kopf),
        `${kopf} ne doit pas être dans le classeur de l'import réel`).toBeFalsy();
    }
    // Et c'est la SEULE différence entre les deux classeurs : deux lignes.
    expect(solLinien().size - regeln.linien.size).toBe(2);
  });

  it("⑤ aucune cellule du classeur ne reste sans destination", () => {
    const perdues = woche.zellen.filter((z) => !z.ziel && z.art !== "etikette");
    expect(perdues.map((z) => `${z.adresse}=${z.wert}`), "cellules sans cible").toEqual([]);
  });
});
