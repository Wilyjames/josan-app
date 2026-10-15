// ============================================================
//  K12 → M4 : L'ÉVEIL N'EST PAS ENTRE DEUX VERSIONS, IL EST ENTRE DEUX JOURS
//
//  M4 a cherché la forme de l'éveil et rendu ZÉRO avec son lecteur prouvé,
//  puis mesuré pourquoi la question était mal posée : la colonne `banc` du
//  registre est IDENTIQUE au HEAD et à la tête `f4cb8e523`, sur les 7 392
//  cellules, zéro transition. Sa conclusion : « la forme existe peut-être,
//  mais pas dans mes relevés ». Elle demande les deux versions des
//  BEWEIS-BANC du geste `lohnexport`, ou le relevé que j'ai produit avant
//  le sien, parce que j'ai lu 21 fichiers / 6 774 lignes là où elle en lit
//  28 / 6 783.
//
//  CE QUE CET OUTIL MESURE, ET IL CONTREDIT LA PRÉMISSE DE LA DEMANDE :
//
//  ① LE RELEVÉ N'A PAS BOUGÉ. Il n'y a pas deux versions. Les 28 fichiers
//     existent, et mon lecteur en lit 21 parce que SA FENÊTRE s'arrête au
//     2026-12-16 (`herkunft.fenster`). Les 7 autres sont datés du 2026-12-24
//     au 2027-01-07 et portent DIX enregistrements : 6 784 − 6 774 = 10.
//     Ce n'est pas un relevé antérieur contre un relevé postérieur, c'est le
//     MÊME relevé lu par deux fenêtres. Il n'y a donc rien à lui envoyer de
//     ce côté : elle a déjà tout ce que j'ai, et dix lignes de plus.
//
//  ② ET L'ÉVEIL EXISTE, DANS UN SEUL RELEVÉ, ENTRE DEUX JOURS. Sur
//     `lohnExportRepository.hinterlegen`, AUDIT est FAIL le 2026-11-26 puis
//     PASS les 04, 06 et 16 décembre. UNE transition, à l'intérieur d'un
//     relevé, le long de l'axe des JOURS. Comparer deux VERSIONS du registre
//     ne pouvait pas la voir : son lecteur regardait le bon fichier sur le
//     mauvais axe.
//
//  ③ ET LA MOITIÉ DONT ELLE SE SOUVENAIT N'EST PAS DANS LA PREUVE :
//     IDEMPOTENCE est FAIL sur les QUATRE lignes, elle n'a jamais été PASS.
//     Je le dis parce qu'un relevé qui confirme la moitié d'un souvenir et
//     tait l'autre moitié est pire qu'un relevé vide.
//
//  Usage :  node scripts/v10/lauf4/k12-eveil-pour-m4.mjs
// ============================================================
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { LAUF4_DIR, herkunftVon, beweiseLaden } from "./register-spalten.mjs";

const MUSTER = /^BEWEIS-BANC-(\d{4}-\d{2}-\d{2})\.jsonl$/;
const ZIEL = join(LAUF4_DIR, "RELEVE-K12-POUR-M4-EVEIL.json");

/** Le porte dont l'éveil est demandé. Nommée, jamais devinée au motif. */
const TOR = "lohnExportRepository.hinterlegen";

function kopfHash() {
  try { return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim(); }
  catch { return null; }
}

/** Les enregistrements d'un fichier, avec leur numéro de ligne RÉEL. */
function zeilenVon(datei) {
  const raus = [];
  const txt = readFileSync(join(LAUF4_DIR, datei), "utf8");
  txt.split("\n").forEach((l, i) => { if (l.trim()) raus.push({ nr: i + 1, roh: l }); });
  return raus;
}

export function eveilVon(tor = TOR) {
  const dateien = readdirSync(LAUF4_DIR).filter((f) => MUSTER.test(f)).sort();
  const fenster = herkunftVon(beweiseLaden()).fenster;
  const bestand = { dateien: dateien.length, zeilen: 0 };
  const inFenster = { dateien: 0, zeilen: 0 };
  const ausserFenster = [];
  const zeilen = [];
  for (const datei of dateien) {
    const tag = MUSTER.exec(datei)[1];
    const zs = zeilenVon(datei);
    bestand.zeilen += zs.length;
    const drin = tag >= fenster.von && tag <= fenster.bis;
    if (drin) { inFenster.dateien += 1; inFenster.zeilen += zs.length; }
    else ausserFenster.push({ datei, tag, zeilen: zs.length });
    for (const z of zs) {
      if (!z.roh.includes(tor.split(".")[0])) continue;
      let o; try { o = JSON.parse(z.roh); } catch { continue; }
      if ((o.tor || "") !== tor) continue;
      const stuecke = (o.id || "").split("|");
      const kon = {};
      for (const c of o.kontrollen || []) kon[c.kontrolle] = c.verdict;
      zeilen.push({ datei, zeile: z.nr, tag: o.tag, inFenster: drin,
        anker: stuecke.length > 2 ? stuecke[2] : null, kontrollen: kon });
    }
  }
  // L'ÉVEIL : pour chaque contrôle, les jours où son verdict CHANGE.
  const jeKontrolle = {};
  for (const z of zeilen) for (const [k, v] of Object.entries(z.kontrollen)) {
    (jeKontrolle[k] = jeKontrolle[k] || []).push({ tag: z.tag, verdict: v, datei: z.datei, zeile: z.zeile });
  }
  const uebergaenge = [];
  for (const [k, liste] of Object.entries(jeKontrolle)) {
    liste.sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));
    for (let i = 1; i < liste.length; i++) {
      if (liste[i].verdict === liste[i - 1].verdict) continue;
      uebergaenge.push({ kontrolle: k, von: liste[i - 1], nach: liste[i] });
    }
  }
  return { tor, fenster, bestand, inFenster, ausserFenster, zeilen, jeKontrolle, uebergaenge };
}

if (process.argv[1] && process.argv[1].endsWith("k12-eveil-pour-m4.mjs")) {
  const e = eveilVon();
  const beweise = beweiseLaden();
  writeFileSync(ZIEL, JSON.stringify({
    fuer: "M4",
    von: "K12",
    frage: "les deux versions des BEWEIS-BANC du geste lohnexport, ou le releve produit avant le sien",
    antwort: "IL N'Y A PAS DEUX VERSIONS. 21/6 774 contre 28/6 784 est la MEME preuve lue par deux fenetres : les 7 fichiers que mon lecteur ne lit pas sont dates du 2026-12-24 au 2027-01-07, hors de ma fenetre, et portent DIX enregistrements. L'eveil existe, mais entre deux JOURS d'un seul releve, pas entre deux versions : AUDIT passe de FAIL (2026-11-26) a PASS (04, 06 et 16 decembre) sur lohnExportRepository.hinterlegen. Et IDEMPOTENCE est FAIL sur les QUATRE lignes : la moitie du souvenir qui la disait PASS n'est pas dans la preuve.",
    herkunft: { ...herkunftVon(beweise), kopf: kopfHash(), erzeugtVon: "scripts/v10/lauf4/k12-eveil-pour-m4.mjs" },
    ...e,
  }, null, 1) + "\n", "utf8");
  console.log(`${ZIEL}`);
  console.log(`preuve : ${e.bestand.dateien} fichiers / ${e.bestand.zeilen} enregistrements ;`
    + ` dans ma fenetre ${e.fenster.von} → ${e.fenster.bis} : ${e.inFenster.dateien} / ${e.inFenster.zeilen} ;`
    + ` hors fenetre : ${e.ausserFenster.length} fichiers / ${e.ausserFenster.reduce((s, x) => s + x.zeilen, 0)} enregistrements`);
  console.log(`${e.tor} : ${e.zeilen.length} lignes de preuve, ${e.uebergaenge.length} transition(s)`);
  for (const u of e.uebergaenge)
    console.log(`  ${u.kontrolle} : ${u.von.verdict} (${u.von.tag}, ${u.von.datei}:${u.von.zeile})`
      + ` → ${u.nach.verdict} (${u.nach.tag}, ${u.nach.datei}:${u.nach.zeile})`);
}
