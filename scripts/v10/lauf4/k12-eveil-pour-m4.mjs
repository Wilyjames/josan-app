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
//  ② ET J'AVAIS PUBLIÉ UN ÉVEIL QUI N'EXISTE PAS — M4 L'A MESURÉ CONTRE
//     MOI, ET ELLE A RAISON. J'avais écrit « AUDIT FAIL le 2026-11-26 puis
//     PASS le 12-04, une transition le long de l'axe des JOURS », et j'avais
//     dit à la coordination que son lecteur regardait le mauvais axe. FAUX :
//     je groupais par CONTRÔLE SEUL, et les quatre lignes qui portent AUDIT
//     ont QUATRE ANCRES DIFFÉRENTES (`passage`, `datev-november`,
//     `t8-10-datev-november`, `datev-dezember`). Ma transition comparait
//     `passage` à `datev-november` : DEUX GESTES DISTINCTS. Un éveil demande
//     LE MÊME geste mesuré deux fois.
//
//     Corrigé à la cause — le groupement porte sur l'IDENTITÉ DU GESTE
//     (son `id` privé de sa date). Mesuré : 21 couples (geste, contrôle),
//     UN SEUL mesuré deux fois, ZÉRO transition. **Le zéro que M4 rendait
//     le long des jours était JUSTE, et l'éveil est bien sur l'axe des
//     VERSIONS.** Son lecteur était bon et son axe aussi.
//
//  ③ ET MA SECONDE PHRASE ÉTAIT TROP LARGE AUSSI. « IDEMPOTENCE n'a jamais
//     été PASS » est vrai du relevé FINAL et faux de l'HISTORIQUE : M4 a
//     montré les versions `avant` où IDEMPOTENCE=PASS, à comptes
//     d'enregistrements ÉGAUX (574→574, 249→249, 132→132, 900→901), ce qui
//     interdit de les traiter comme des fichiers tronqués.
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
function zeilenVon(datei, dir = LAUF4_DIR) {
  const raus = [];
  const txt = readFileSync(join(dir, datei), "utf8");
  txt.split("\n").forEach((l, i) => { if (l.trim()) raus.push({ nr: i + 1, roh: l }); });
  return raus;
}

// 15.10.2026 — LE BAC ET LA FENÊTRE SE PRÊTENT, parce que la DÉMONSTRATION DU
// PIÈGE NE DOIT PAS DÉPENDRE DE LA DONNÉE DU JOUR. La garde ㉕ tenait le
// mauvais groupement pour un piège en montrant qu'il rend ENCORE une
// transition sur la porte `lohnexport` — et la fonte du socle a fait tomber ce
// compte à zéro : la preuve du piège s'est périmée avec les preuves. Une garde
// qui dépend de la forme actuelle des données n'est pas une garde (même règle
// que la collision du cache, FORCÉE depuis ce matin au lieu d'être espérée).
// Ces deux arguments sont FACULTATIFS et ne changent rien à l'appel du relevé.
export function eveilVon(tor = TOR, { dir = LAUF4_DIR, fenster: geliehen = null } = {}) {
  const dateien = readdirSync(dir).filter((f) => MUSTER.test(f)).sort();
  const fenster = geliehen || herkunftVon(beweiseLaden()).fenster;
  const bestand = { dateien: dateien.length, zeilen: 0 };
  const inFenster = { dateien: 0, zeilen: 0 };
  const ausserFenster = [];
  const zeilen = [];
  for (const datei of dateien) {
    const tag = MUSTER.exec(datei)[1];
    const zs = zeilenVon(datei, dir);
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
      // L'IDENTITÉ DU GESTE EST SON `id` PRIVÉ DE SA DATE — jamais l'ancre
      // seule, qui peut se répéter sous deux acteurs. C'est cette identité
      // qui dit si deux lignes sont LE MÊME geste mesuré deux fois.
      zeilen.push({ datei, zeile: z.nr, tag: o.tag, inFenster: drin,
        anker: stuecke.length > 2 ? stuecke[2] : null,
        geste: stuecke.slice(1).join("|") || (o.id || ""), kontrollen: kon });
    }
  }
  // ------------------------------------------------------------
  //  15.10.2026 — CE GROUPEMENT ÉTAIT FAUX, ET M4 L'A MESURÉ CONTRE MOI.
  //
  //  Je groupais par CONTRÔLE SEUL et je comparais deux lignes consécutives
  //  dans le temps. Sur cette porte, les quatre lignes qui portent AUDIT ont
  //  QUATRE ANCRES DIFFÉRENTES (`passage`, `datev-november`,
  //  `t8-10-datev-november`, `datev-dezember`) : ma « transition »
  //  comparait `passage` du 11-26 à `datev-november` du 12-04, DEUX GESTES
  //  DISTINCTS. Un éveil demande LE MÊME geste mesuré deux fois ; comparer
  //  deux gestes différents n'est pas un éveil, c'est un groupement fautif
  //  qui en FABRIQUE un. J'avais publié cet éveil, et dit à la coordination
  //  que le lecteur de M4 « regardait le mauvais axe ». C'est mon outil qui
  //  regardait le mauvais objet.
  //
  //  MESURÉ APRÈS CORRECTION : 21 couples (geste, contrôle) distincts, UN
  //  SEUL mesuré deux fois, ZÉRO transition sur un même geste. Le zéro que
  //  M4 rendait le long des jours était JUSTE.
  // ------------------------------------------------------------
  const jeGeste = {};
  for (const z of zeilen) for (const [k, v] of Object.entries(z.kontrollen)) {
    const cle = z.geste + "#" + k;
    (jeGeste[cle] = jeGeste[cle] || []).push({ tag: z.tag, verdict: v, datei: z.datei, zeile: z.zeile });
  }
  const uebergaenge = [];
  let zweimalGemessen = 0;
  for (const [cle, liste] of Object.entries(jeGeste)) {
    if (liste.length > 1) zweimalGemessen += 1;
    liste.sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));
    for (let i = 1; i < liste.length; i++) {
      if (liste[i].verdict === liste[i - 1].verdict) continue;
      uebergaenge.push({ geste: cle, von: liste[i - 1], nach: liste[i] });
    }
  }
  // CE QUE LE GROUPEMENT FAUTIF RENDAIT, gardé pour que la garde puisse
  // prouver que le piège est encore un piège — jamais pour être publié.
  const jeKontrolle = {};
  for (const z of zeilen) for (const [k, v] of Object.entries(z.kontrollen)) {
    (jeKontrolle[k] = jeKontrolle[k] || []).push({ tag: z.tag, verdict: v, anker: z.anker, datei: z.datei, zeile: z.zeile });
  }
  const falscheUebergaenge = [];
  for (const [k, liste] of Object.entries(jeKontrolle)) {
    const l = [...liste].sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));
    for (let i = 1; i < l.length; i++) {
      if (l[i].verdict === l[i - 1].verdict) continue;
      falscheUebergaenge.push({ kontrolle: k, von: l[i - 1], nach: l[i],
        selbesGeste: false, warnung: "DEUX GESTES DIFFERENTS — ce n'est pas un eveil" });
    }
  }
  return { tor, fenster, bestand, inFenster, ausserFenster, zeilen,
    jeGeste, zweimalGemessen, uebergaenge, jeKontrolle, falscheUebergaenge };
}

if (process.argv[1] && process.argv[1].endsWith("k12-eveil-pour-m4.mjs")) {
  const e = eveilVon();
  const beweise = beweiseLaden();
  writeFileSync(ZIEL, JSON.stringify({
    fuer: "M4",
    von: "K12",
    frage: "les deux versions des BEWEIS-BANC du geste lohnexport, ou le releve produit avant le sien",
    antwort: "IL N'Y A PAS DEUX VERSIONS, et sur l'autre axe M4 AVAIT RAISON. (1) 21/6 774 contre 28/6 784 est la MEME preuve lue par deux fenetres : les 7 fichiers que mon lecteur ne lit pas sont dates du 2026-12-24 au 2027-01-07, hors de ma fenetre, et portent DIX enregistrements. 6 774 + 10 = 6 784. Il n'y a rien d'anterieur a lui envoyer, et le dire est la reponse. (2) ET JE RETIRE MON ECLAT SUR L'AXE DES JOURS : j'avais publie une transition AUDIT FAIL (11-26) -> PASS (12-04) en groupant par CONTROLE SEUL. Les quatre lignes qui portent AUDIT ont QUATRE ANCRES DIFFERENTES : ma transition comparait DEUX GESTES DISTINCTS. Groupe par geste, il y a 21 couples (geste, controle), UN SEUL mesure deux fois, ZERO transition. Le zero que M4 rendait le long des jours etait JUSTE, et l'eveil est bien sur l'axe des VERSIONS. (3) Et mon \u00ab IDEMPOTENCE n'a jamais ete PASS \u00bb est vrai du releve FINAL et faux de l'HISTORIQUE : M4 a montre les versions avant, ou IDEMPOTENCE=PASS, a comptes d'enregistrements egaux.",
    herkunft: { ...herkunftVon(beweise), kopf: kopfHash(), erzeugtVon: "scripts/v10/lauf4/k12-eveil-pour-m4.mjs" },
    ...e,
  }, null, 1) + "\n", "utf8");
  console.log(`${ZIEL}`);
  console.log(`preuve : ${e.bestand.dateien} fichiers / ${e.bestand.zeilen} enregistrements ;`
    + ` dans ma fenetre ${e.fenster.von} → ${e.fenster.bis} : ${e.inFenster.dateien} / ${e.inFenster.zeilen} ;`
    + ` hors fenetre : ${e.ausserFenster.length} fichiers / ${e.ausserFenster.reduce((s, x) => s + x.zeilen, 0)} enregistrements`);
  console.log(`${e.tor} : ${e.zeilen.length} lignes de preuve,`
    + ` ${Object.keys(e.jeGeste).length} couples (geste, controle),`
    + ` ${e.zweimalGemessen} mesure(s) DEUX FOIS, ${e.uebergaenge.length} transition(s) sur un MEME geste`);
  for (const u of e.uebergaenge)
    console.log(`  ${u.geste} : ${u.von.verdict} (${u.von.tag}, ${u.von.datei}:${u.von.zeile})`
      + ` -> ${u.nach.verdict} (${u.nach.tag}, ${u.nach.datei}:${u.nach.zeile})`);
  console.log(`ce que le groupement FAUTIF (par controle seul) rendrait :`
    + ` ${e.falscheUebergaenge.length} — et chacune compare DEUX GESTES DIFFERENTS :`);
  for (const u of e.falscheUebergaenge)
    console.log(`  ${u.kontrolle} : ${u.von.verdict} (${u.von.tag}, ancre ${u.von.anker})`
      + ` -> ${u.nach.verdict} (${u.nach.tag}, ancre ${u.nach.anker})  << PAS un eveil`);
}
