// ============================================================
//  LAUF 4 · LOT K6 · LA CONVERSION DES JOURS 8 À 14 (Wortlaut 540).
//
//  Wortlaut 540 : « est ce que toutes les fonctions , modules , le
//  seitenabdeckung , le gatesweep eest totalement simulé du debuta la fn? on
//  doit faire ce test de telle en sorte que tout cela soit resimuler au banc
//  et a l ecran du debut a la fin ». Concept :
//  docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3, §3 bis, §3 ter.
//
//  CE QUE CE BANC GARDE. Les 398 gestes en prose du Drehbuch v3 pour les
//  jours 8 à 14 (03.12 au 09.12.2026 : 87, 49, 52, 57, 48, 46 et 59) sont
//  convertis en gestes structurés, un fichier par jour :
//  docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/<jour>.v3.json. Ce banc relit ces
//  sept fichiers et les confronte à des sources écrites AILLEURS :
//    · le Drehbuch v3 lui-même (DREHBUCH-14-TAGE.json) : aucun geste en prose
//      perdu, aucune origine inventée, la chaîne, le maillon, les éléments
//      couverts, les ancres, les montants, les heures et les hommes gardés ;
//    · le Gate Sweep (src/diagnose/gate-sweep.json) : chaque porte nommée
//      existe, et un geste ne prétend prouver qu'un contrôle que le balayage
//      dit applicable à sa porte ;
//    · l'inventaire de l'app (APP-STRUKTUR-LAUF-3.json) : chaque élément
//      couvert existe ;
//    · le monde VT2609 (datensatz.json) : seuls ses hommes, ses chantiers et
//      ses véhicules sont nommés, rien n'est semé ;
//    · le schéma du geste (scripts/v10/lauf4/geste-schema.mjs).
//  Un `nach` ne renvoie qu'aux gestes de ce lot, et jamais à un geste plus
//  tardif. Chaque règle a son témoin contraire en fin de fichier : un banc
//  qui ne sait dire que « oui » ne dit rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pruefeGeste, liesDrehbuch, DREHBUCH_DIR, RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

// 05.11.2026 — L'ANCRE DE LA PROSE SURVIT AUSSI PAR SON REMAP. ca552a957 a
//  remplacé, dans les champs d'écran, 261 noms de la prose par l'ancre que
//  l'app rend (table ANKER-REMAP-LAUF-4.json, preuve fichier:ligne). Un
//  lecteur peut aussi viser l'ancre par un SÉLECTEUR composé
//  (« [data-anker="X"][data-baustelle=…].on ») : l'ancre X qu'il nomme compte.
//  Une ancre calculée (« ma-anwesenheit- » + état) survit par son préfixe.
const REMAP = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-REMAP-LAUF-4.json"), "utf8")).remaps;
const imSelektor = (a) => [a, ...[...String(a || "").matchAll(/\[data-anker="([^"]+)"\]/g)].map((m) => m[1])];
const ueberlebt = (a, anker) => {
  if (anker.has(a)) return true;
  const z = REMAP[a] && REMAP[a].nach;
  if (!z) return false;
  return anker.has(z) || (z.endsWith("-") && [...anker].some((x) => typeof x === "string" && x.startsWith(z)));
};

const lire = (...p) => JSON.parse(readFileSync(join(RACINE, ...p), "utf8"));

export const TAGE = Object.freeze([
  "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
]);
/** Le nombre de gestes en prose par jour, tel que le concept §3 le donne. */
const PROSA_ZAHL = Object.freeze({
  "2026-12-03": 87, "2026-12-04": 49, "2026-12-05": 52, "2026-12-06": 57,
  "2026-12-07": 48, "2026-12-08": 46, "2026-12-09": 59,
});

const DREHBUCH = lire("docs", "AUTOPILOT", "VT2609", "DREHBUCH-14-TAGE.json");
const GATE = lire("src", "diagnose", "gate-sweep.json");
const STRUKTUR = lire("docs", "AUTOPILOT", "VT2609", "APP-STRUKTUR-LAUF-3.json");
const SOL = lire("src", "__tests__", "vt2609", "welt", "datensatz.json");

const TORE = new Map(GATE.tore.map((t) => [t.porte, t]));
const ELEMENTE = new Set(STRUKTUR.elemente.map((e) => `${e.art}:${e.id}`));
const INVENTAR_ARTEN = new Set(STRUKTUR.elemente.map((e) => e.art));
const MA_IDS = new Set(SOL.mitarbeiter.map((m) => m.id));
const BAUSTELLEN = new Set(SOL.baustellen.map((b) => b.key));
const BAUSTELLEN_NAMEN = new Set(SOL.baustellen.map((b) => b.name));
const KENNZEICHEN = new Set(SOL.fahrzeuge.map((f) => f.kennzeichen));

/** L'origine d'un geste structuré : « DREHBUCH-14-TAGE.json#<jour>/<profil>/<i> ». */
export const HERKUNFT = /^DREHBUCH-14-TAGE\.json#(\d{4}-\d{2}-\d{2})\/([a-z]+)\/(\d+)$/;
export const herkunftVon = (tag, profil, i) => `DREHBUCH-14-TAGE.json#${tag}/${profil}/${i}`;

/**
 * Exception nommée, et seulement elle : deux rattachements de Rechnung que la
 * prose date du 07.12 et du 08.12 (RE-VT2609-9005, RE-VT2609-9007) sont joués
 * dans la fenêtre de réouverture du mois que la chaîne T8 ⑨ ouvre et referme
 * le 06.12 (rechnungRepository.bestaetigen refuse toute pose dont la période
 * commence en novembre, mois clos depuis le 03.12 ; relevé de K7, décision de
 * la coordination du 11.10.2026). Un geste de cette liste peut porter un tag
 * antérieur au jour de sa prose ; aucun autre n'y a droit.
 */
export const REOUVERTURE_NOVEMBRE = new Set([
  herkunftVon("2026-12-07", "lnb", 0),
  herkunftVon("2026-12-08", "lnb", 1),
]);

/** Les gestes en prose des sept jours, chacun sous son origine. */
export function prosaGesten() {
  const m = new Map();
  for (const t of DREHBUCH.tage) {
    if (!TAGE.includes(t.datum)) continue;
    for (const [profil, liste] of Object.entries(t.profile))
      liste.forEach((g, i) => m.set(herkunftVon(t.datum, profil, i), { ...g, tag: t.datum, profil, i }));
  }
  return m;
}

/** Le compte qui joue : p-rolle-<profil>, le gf sous p-rolle-chefin, chaque Mitarbeiter sous p-vt2609-mNN. */
export function kontoFehler(akteur) {
  if (!akteur) return "akteur absent";
  const { profil, konto } = akteur;
  if (profil === "mitarbeiter") {
    const m = /^p-vt2609-(m\d\d)$/.exec(konto || "");
    return m && MA_IDS.has(m[1]) ? null : `compte de Mitarbeiter hors du monde : ${konto}`;
  }
  const soll = profil === "gf" ? "p-rolle-chefin" : `p-rolle-${profil}`;
  return konto === soll ? null : `compte ${konto} au lieu de ${soll}`;
}

/** Un élément couvert : de l'inventaire, une porte du Gate Sweep, une chaîne, un contrôle ou un lien. */
export function decktFehler(d) {
  const i = String(d).indexOf(":");
  const art = String(d).slice(0, i);
  const id = String(d).slice(i + 1);
  if (INVENTAR_ARTEN.has(art)) return ELEMENTE.has(`${art}:${id}`) ? null : `élément absent de l'inventaire : ${d}`;
  if (art === "tor") return TORE.has(id) ? null : `porte absente du Gate Sweep : ${d}`;
  if (art === "kette") return /^T([1-9]|1[0-7])$/.test(id) ? null : `chaîne inconnue : ${d}`;
  if (art === "kontrolle" || art === "lien") return id ? null : `${art} sans identifiant : ${d}`;
  return `sorte inconnue : ${d}`;
}

/** Les valeurs du monde nommées dans eingabe : hommes, chantiers, véhicules. */
export function weltFehler(eingabe) {
  const f = [];
  const gehe = (v, k) => {
    if (Array.isArray(v)) { v.forEach((x) => gehe(x, k)); return; }
    if (v && typeof v === "object") { for (const [kk, vv] of Object.entries(v)) gehe(vv, kk); return; }
    if (typeof v !== "string") return;
    if (/^(maId|ma|mitarbeiter|fahrer|mitfahrer|kollege|kollegeId|empfaenger|traeger|porteur)$/.test(k || "")) {
      const id = v.toLowerCase();
      if (/^m\d\d$/.test(id) && !MA_IDS.has(id)) f.push(`homme hors du monde : ${v}`);
    }
    if (/^(baustelle|nachBaustelle|vonBaustelle)$/.test(k || "") && /^(B\d\d|VT2609-B\d\d.*)$/.test(v) && !BAUSTELLEN.has(v) && !BAUSTELLEN_NAMEN.has(v))
      f.push(`chantier hors du monde : ${v}`);
    if (/^kennzeichen$/.test(k || "") && !KENNZEICHEN.has(v)) f.push(`véhicule hors du monde : ${v}`);
  };
  gehe(eingabe, null);
  return f;
}

const zahlen = (s) => [...String(s).matchAll(/(\d{1,3}(?: \d{3})+|\d+)(?:,(\d+))? €/g)]
  .map((m) => Number(m[1].replace(/ /g, "") + (m[2] ? "." + m[2] : "")));
const enthaeltZahl = (obj, n) => {
  const s = JSON.stringify(obj);
  const formen = [String(n), n.toFixed(2), n.toLocaleString("de-DE"), n.toLocaleString("de-DE", { minimumFractionDigits: 2 }),
    n.toLocaleString("fr-FR").replace(/\u202F|\u00A0/g, " ")];
  return formen.some((x) => new RegExp(`(^|[^\\d])${x.replace(/[.]/g, "\\.")}([^\\d]|$)`).test(s));
};

/** Les gestes structurés du lot : les sept fichiers de jour. */
export function lotLesen() {
  const dateien = {};
  for (const tag of TAGE) {
    const p = join(DREHBUCH_DIR, `${tag}.v3.json`);
    dateien[tag] = existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
  }
  return dateien;
}

/**
 * Juge les gestes d'un jour contre la prose et les registres. `alle` est
 * l'ensemble des gestes du lot (pour les `nach` entre jours). Rend la liste
 * des fautes, chacune nommée.
 */
export function pruefeTag(tag, datei, alle, prosa = prosaGesten()) {
  const f = [];
  if (!datei) return [`${tag}.v3.json absent`];
  if (datei.tag !== tag || datei.quelle !== "v3" || !Array.isArray(datei.gesten)) f.push(`${tag}.v3.json : forme { tag, quelle: "v3", gesten }`);
  const parId = new Map(alle.map((g) => [g.id, g]));
  for (const [i, g] of (datei.gesten || []).entries()) {
    const ort = `${tag}#${i}${g && g.id ? ` [${g.id}]` : ""}`;
    const nenne = (m) => f.push(`${ort} : ${m}`);
    for (const x of pruefeGeste(g)) nenne(x);
    if (!g || !g.id) continue;
    if (g.tag !== tag) nenne(`tag ${g.tag} dans le fichier du ${tag}`);
    if (!String(g.id).startsWith(`${tag}|`) || !String(g.id).endsWith("#v3")) nenne("l'id commence par le jour et finit par « #v3 »");
    if (g.quelle !== "v3") nenne("quelle vaut « v3 »");
    const kf = kontoFehler(g.akteur);
    if (kf) nenne(kf);
    // L'origine : un geste en prose des sept jours, du même jour ou de la veille (la nuit qui finit le matin).
    const h = HERKUNFT.exec(g.herkunft || "");
    if (!h) nenne(`herkunft illisible : ${g.herkunft}`);
    else if (!prosa.has(g.herkunft)) nenne(`herkunft désigne un geste en prose qui n'existe pas : ${g.herkunft}`);
    else {
      const veille = new Date(`${tag}T12:00:00`); veille.setDate(veille.getDate() - 1);
      const v = veille.toISOString().slice(0, 10);
      if (h[1] !== tag && h[1] !== v && !REOUVERTURE_NOVEMBRE.has(g.herkunft))
        nenne(`herkunft d'un autre jour que ce jour, la veille, ou la réouverture nommée : ${g.herkunft}`);
    }
    // La porte : celle du Gate Sweep ; les contrôles prouvés, ceux que le balayage dit applicables.
    if (g.tor) {
      const t = TORE.get(g.tor);
      if (!t) nenne(`porte absente du Gate Sweep : ${g.tor}`);
      else {
        // 15.10.2026 — LE FICHIER EST LA PROMESSE, LE NUMÉRO EST UN POINTEUR.
        //
        // Cette clause comparait `torOrt` au `datei:zeile` du registre, NUMÉRO
        // COMPRIS. Or le registre se régénère à chaque train (il suit l'app),
        // tandis que le `torOrt` d'un geste est figé à sa conversion : tout
        // correctif d'app qui insère des lignes dans un repository cité les
        // fait diverger. Mesuré le 15.10 : 128 écarts sur sept jours, et LA
        // SIGNATURE DU DIAGNOSTIC EST SANS APPEL — la ligne citée est TOUJOURS
        // antérieure à la réelle, de 12 à 60 lignes (lohn/buero 379→393 quinze
        // fois, kraftstoff 2534→2549 dix fois, material 2325→2337 huit fois).
        // Un décalage toujours DANS LE MÊME SENS prouve des insertions dans
        // l'app ; une faute du Drehbuch se répartirait des deux côtés.
        //
        // Ce qui se vérifie donc : LE FICHIER, strictement — une porte qui
        // change de fichier est un vrai défaut du Drehbuch. Le numéro, lui,
        // n'est plus asserté contre le registre : c'est le registre qui fait
        // foi sur l'emplacement, puisque lui seul est régénéré. « Un
        // instrument qui rougit quand l'app guérit empêche de corriger
        // l'app » (K3), et c'est la cinquième fois que la même famille mord.
        const dateiVon = (o) => String(o).replace(/:\d+$/, "");
        if (g.torOrt && dateiVon(g.torOrt) !== String(t.datei))
          nenne(`torOrt ${g.torOrt} nomme un autre fichier que le registre : ${t.datei}:${t.zeile}`);
        for (const k of g.kontrollen || []) {
          const st = t.kontrollen[k];
          if (!st || st.stand !== "gruen") nenne(`contrôle ${k} revendiqué sur ${g.tor}, où le Gate Sweep le dit « ${st ? `${st.stand} ${st.grund || ""}`.trim() : "absent"} »`);
        }
        if (!(g.deckt || []).includes(`tor:${g.tor}`)) nenne(`deckt ne nomme pas sa propre porte tor:${g.tor}`);
        if (t.schreibend && g.erwartet && g.erwartet.ergebnis === "ok" && !(Array.isArray(g.lesen) && g.lesen.length))
          nenne("une écriture acceptée nomme au moins un lecteur d'aval (lesen)");
      }
    } else if ((g.kontrollen || []).length) nenne("une lecture sans porte ne prouve aucun contrôle");
    for (const d of g.deckt || []) { const x = decktFehler(d); if (x) nenne(x); }
    for (const x of weltFehler(g.eingabe || {})) nenne(x);
    for (const n of g.nach || []) {
      const vor = parId.get(n);
      if (!vor) nenne(`nach renvoie hors du lot K6 : ${n}`);
      else if (n === g.id) nenne("nach renvoie au geste lui-même");
      else if (vor.uhr > g.uhr) nenne(`nach renvoie à un geste plus tardif : ${n}`);
    }
    for (const seite of ["banc", "ecran"]) if (!g[seite] || typeof g[seite].spielbar !== "boolean") nenne(`${seite}.spielbar absent`);
  }
  return f;
}

/**
 * La fidélité à la prose : chaque geste en prose du jour a au moins un geste
 * structuré qui le désigne, et l'ensemble de ses gestes garde sa chaîne et son
 * maillon, ses éléments couverts, ses ancres, ses montants, son numéro, ses
 * heures, son chantier et son homme.
 */
export function pruefeTreue(tag, alle, prosa = prosaGesten()) {
  const f = [];
  const nachHerkunft = new Map();
  for (const g of alle) if (g && g.herkunft) {
    if (!nachHerkunft.has(g.herkunft)) nachHerkunft.set(g.herkunft, []);
    nachHerkunft.get(g.herkunft).push(g);
  }
  for (const [h, p] of prosa) {
    if (p.tag !== tag) continue;
    const gs = nachHerkunft.get(h) || [];
    const nenne = (m) => f.push(`${h} « ${String(p.text).slice(0, 70)} » : ${m}`);
    if (!gs.length) { nenne("aucun geste structuré ne le désigne (geste perdu)"); continue; }
    if (p.kette && !gs.some((g) => g.kette === p.kette && g.glied === p.maillon)) nenne(`chaîne ${p.kette} maillon ${p.maillon} perdue`);
    const deckt = new Set(gs.flatMap((g) => g.deckt || []));
    for (const d of p.deckt || []) if (!deckt.has(d)) nenne(`élément couvert perdu : ${d}`);
    const anker = new Set(gs.flatMap((g) => [
      ...(g.lesen || []).flatMap((l) => imSelektor(l.anker)), ...((g.rezept && g.rezept.anker) || []), ...(g.ankerProsa || []),
    ]));
    for (const a of [...(p.anker || []), ...(p.ankerVorschlag || [])]) if (!ueberlebt(a, anker)) nenne(`ancre de la prose perdue : ${a}`);
    const daten = gs.map((g) => ({ eingabe: g.eingabe, erwartet: g.erwartet, lesen: g.lesen }));
    for (const z of zahlen(p.text)) if (!enthaeltZahl(daten, z)) nenne(`montant ${z} € absent des valeurs des gestes`);
    const nr = /\bnr (\d+)/.exec(p.text);
    if (nr && !gs.some((g) => g.eingabe && Number(g.eingabe.nr) === Number(nr[1]))) nenne(`numéro nr ${nr[1]} absent de eingabe.nr`);
    const ref = p.ref || {};
    if (ref.von && !gs.some((g) => g.eingabe && g.eingabe.von === ref.von && g.eingabe.bis === ref.bis)) nenne(`heures ${ref.von}-${ref.bis} absentes de eingabe`);
    if (ref.baustelle && !gs.some((g) => g.eingabe && String(g.eingabe.baustelle || "").includes(ref.baustelle))) nenne(`chantier ${ref.baustelle} absent de eingabe.baustelle`);
    if (ref.maId) {
      const M = ref.maId.toUpperCase();
      const nennt = (g) => String(g.id).includes(`|${M}`) || (g.akteur && g.akteur.konto === `p-vt2609-${ref.maId}`)
        || new RegExp(`"(${ref.maId}|${M})"`).test(JSON.stringify(g.eingabe || {}));
      if (!gs.some(nennt)) nenne(`l'homme ${M} n'est nommé par aucun de ses gestes`);
    }
  }
  return f;
}

/** Les chiffres du lot, mesurés : gestes par jour et par profil, portes appelées. */
export function lotZahlen(dateien) {
  const proTag = {}, proProfil = {}, tore = new Map();
  for (const [tag, d] of Object.entries(dateien)) {
    const gs = (d && d.gesten) || [];
    proTag[tag] = gs.length;
    for (const g of gs) {
      const p = g.akteur && g.akteur.profil;
      proProfil[tag] = proProfil[tag] || {};
      proProfil[tag][p] = (proProfil[tag][p] || 0) + 1;
      if (g.tor) tore.set(g.tor, (tore.get(g.tor) || 0) + 1);
    }
  }
  return { proTag, proProfil, tore };
}

const DATEIEN = lotLesen();
const ALLE = Object.values(DATEIEN).flatMap((d) => (d && d.gesten) || []);
const PROSA = prosaGesten();

describe("LAUF 4 · K6 · la source en prose des jours 8 à 14", () => {
  it("① le Drehbuch v3 porte au moins 87, 49, 52, 57, 48, 46 et 59 gestes en prose, 398 en tout", () => {
    // Plancher, jamais égalité (décision de la coordination du 13.10) : un
    // littéral qui rougirait si DREHBUCH-14-TAGE.json gagnait une phrase
    // serait un artefact en retard pour rien — seul un RECUL (une phrase
    // perdue) doit rougir ici.
    for (const tag of TAGE) expect([...PROSA.values()].filter((p) => p.tag === tag).length, tag).toBeGreaterThanOrEqual(PROSA_ZAHL[tag]);
    expect(PROSA.size).toBeGreaterThanOrEqual(398);
  });
});

describe.each(TAGE)("LAUF 4 · K6 · le jour %s converti", (tag) => {
  it("② le fichier du jour suit le schéma et les règles du lot (ids « #v3 », comptes, portes, contrôles, éléments, monde, nach)", () => {
    expect(pruefeTag(tag, DATEIEN[tag], ALLE, PROSA)).toEqual([]);
  });
  it("③ aucun geste en prose perdu ; chaîne, éléments, ancres, montants, heures, chantier et homme gardés", () => {
    expect(pruefeTreue(tag, ALLE, PROSA)).toEqual([]);
  });
});

describe("LAUF 4 · K6 · le lot entier", () => {
  it("④ le Drehbuch structuré du dossier est conforme au schéma (geste-schema.mjs, zéro faute)", () => {
    const { fehler } = liesDrehbuch();
    expect(fehler).toEqual([]);
  });
  it("⑤ chaque geste en prose a au moins un geste structuré, et le lot en compte au moins autant", () => {
    const vus = new Set(ALLE.map((g) => g.herkunft));
    expect([...PROSA.keys()].filter((h) => !vus.has(h))).toEqual([]);
    expect(ALLE.length).toBeGreaterThanOrEqual(PROSA.size);
    const z = lotZahlen(DATEIEN);
    expect(Object.values(z.proTag).reduce((a, b) => a + b, 0)).toBe(ALLE.length);
    expect(z.tore.size).toBeGreaterThan(0);
  });
  it("⑥ les ids du lot sont uniques sur les sept jours", () => {
    const ids = ALLE.map((g) => g.id);
    expect(ids.length - new Set(ids).size).toBe(0);
  });
});

describe("LAUF 4 · K6 · les témoins contraires", () => {
  const ein = herkunftVon("2026-12-03", "mitarbeiter", 0);
  const GUT = {
    id: "2026-12-03|mitarbeiter|schicht-bestaetigen|M01#v3", tag: "2026-12-03", uhr: "2026-12-03T07:40",
    akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" }, quelle: "v3", herkunft: ein,
    tor: "bestaetigungRepository.antwort", eingabe: { maId: "m01", baustelle: "B05", von: "13:00", bis: "19:00" },
    erwartet: { ergebnis: "ok" }, lesen: [{ profil: "einsatzleiter", schirm: "wochenplan", anker: "x" }],
    kontrollen: ["GOOD ACTOR"], deckt: ["tor:bestaetigungRepository.antwort"],
    banc: { spielbar: true }, ecran: { spielbar: true }, text: "M01 confirme sa Schicht",
  };
  const juge = (g) => pruefeTag("2026-12-03", { tag: "2026-12-03", quelle: "v3", gesten: [g] }, [g]).join(" | ");
  it("⑦ un geste juste passe ; chaque écart est nommé", () => {
    expect(juge(GUT)).toBe("");
    expect(juge({ ...GUT, id: "2026-12-03|mitarbeiter|x|M01" })).toMatch(/#v3/);
    expect(juge({ ...GUT, akteur: { profil: "mitarbeiter", konto: "p-vt2609-m16" } })).toMatch(/hors du monde/);
    expect(juge({ ...GUT, akteur: { profil: "gf", konto: "p-rolle-gf" } })).toMatch(/p-rolle-chefin/);
    expect(juge({ ...GUT, tor: "bestaetigungRepository.erfunden", deckt: ["tor:bestaetigungRepository.erfunden"] })).toMatch(/absente du Gate Sweep/);
    expect(juge({ ...GUT, deckt: ["funktion:BE|nirgends|nichts", "tor:bestaetigungRepository.antwort"] })).toMatch(/inventaire/);
    expect(juge({ ...GUT, deckt: [] })).toMatch(/deckt/);
    expect(juge({ ...GUT, herkunft: herkunftVon("2026-12-03", "mitarbeiter", 99) })).toMatch(/n'existe pas/);
    expect(juge({ ...GUT, herkunft: herkunftVon("2026-12-09", "lohn", 0) })).toMatch(/autre jour/);
    expect(juge({ ...GUT, nach: ["2026-11-26|mitarbeiter|schicht-bestaetigen|M01"] })).toMatch(/hors du lot/);
    expect(juge({ ...GUT, eingabe: { maId: "m17", baustelle: "B09" } })).toMatch(/hors du monde/);
    expect(juge({ ...GUT, lesen: [] })).toMatch(/lecteur/);
    expect(juge({ ...GUT, banc: undefined })).toMatch(/banc.spielbar/);
  });
  it("⑧ un contrôle que le Gate Sweep ne dit pas applicable à la porte ne se revendique pas", () => {
    const t = TORE.get("bestaetigungRepository.antwort");
    const ohne = Object.entries(t.kontrollen).find(([, v]) => v.stand !== "gruen");
    expect(ohne).toBeTruthy();
    expect(juge({ ...GUT, kontrollen: [ohne[0]] })).toMatch(/revendiqué/);
    expect(juge({ ...GUT, tor: null, kontrollen: ["GOOD ACTOR"], deckt: ["ansicht:datencenter"] })).toMatch(/ne prouve aucun contrôle/);
  });
  it("⑨ la fidélité se mesure : une prose sans geste, un montant ou une ancre perdus sont nommés", () => {
    const prosa = new Map([[ein, { text: "Anfrage nr 19 libérée : 1 300 €", tag: "2026-12-03", ankerVorschlag: ["ks-x"], kette: "T3", maillon: 2, deckt: ["klausel:222"], ref: { maId: "m01" } }]]);
    expect(pruefeTreue("2026-12-03", [], prosa).join()).toMatch(/perdu/);
    const f = pruefeTreue("2026-12-03", [{ ...GUT, eingabe: { betrag: 300 } }], prosa).join(" | ");
    expect(f).toMatch(/T3 maillon 2/);
    expect(f).toMatch(/klausel:222/);
    expect(f).toMatch(/ks-x/);
    expect(f).toMatch(/montant 1300/);
    expect(f).toMatch(/nr 19/);
    const juste = { ...GUT, kette: "T3", glied: 2, deckt: [...GUT.deckt, "klausel:222"], ankerProsa: ["ks-x"], eingabe: { maId: "m01", nr: 19, betrag: 1300 } };
    expect(pruefeTreue("2026-12-03", [juste], prosa)).toEqual([]);
  });
});
