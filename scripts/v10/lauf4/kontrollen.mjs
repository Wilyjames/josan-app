// ============================================================
//  LAUF 4 · LES ESSAIS DU GATE SWEEP (Wortlaut 539 à 541, lot K4).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §5.
//  Le Gate Sweep (src/diagnose/gate-sweep.json) lisait le code : 502 portes
//  d'écriture, onze contrôles chacune, 4 039 « gruen » et 1 483 « sans objet »
//  avec leur code. Ce module en tire les ESSAIS : pour chacun des 5 522
//  contrôles, le geste qui le prouve, au banc puis à l'écran, placé dans les
//  21 jours de l'histoire (26.11 au 16.12.2026). Il écrit un fichier par jour :
//    docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/<AAAA-MM-JJ>.kontrolle.json
//
//  CE QUI VIENT D'OÙ.
//  1. Les portes, l'état de chaque contrôle, sa ligne de preuve et son code :
//     gate-sweep.json, relu ici, jamais recopié.
//  2. Les droits : la matrice de l'app (src/lib/roles.js, SCHREIB_BEREICHE,
//     DROLE_LABEL, DISPO_ALLOW, unentziehbar), importée telle quelle. Le
//     mauvais acteur est un profil RÉEL que la matrice n'autorise pas ; son
//     refus est la phrase de la garde (src/lib/torwache.js:80).
//  3. Les faits que seule la lecture de chaque porte donne (l'objet, le jour
//     où il existe dans l'histoire, le bon acteur, la saisie, la phrase exacte
//     de chaque refus avec sa ligne, la cloche, le Verlauf, le Rückweg) :
//     la table FAKTEN au bas de ce fichier, relevée porte par porte dans la
//     source par les sous-agents du lot, chaque motif revérifié à sa ligne.
//
//  LES PASSAGES (§5, colonne « Joué dans »). Un geste prouve UN passage : le
//  bon acteur écrit, et dans le même passage se jugent le double clic,
//  l'idempotence, l'Audit (lu dans le Verlauf), l'avis (lu dans la cloche du
//  destinataire) et les codes « sans objet » qui s'y vérifient. Un passage à
//  part pour le mauvais acteur, le droit retiré (un retrait par domaine,
//  toutes les portes du domaine essayées), le mois clos (les 03.12 et 04.12,
//  après la clôture de novembre), le motif manquant, la version périmée et le
//  Rückweg (en fin de journée). Chaque membre est nommé dans `kontrollen`,
//  et `pruefungen` dit, contrôle par contrôle, ce qu'on attend et d'où vient
//  l'attente ; `deckt` en est tiré mot pour mot.
//
//  Usage : node scripts/v10/lauf4/kontrollen.mjs            écrit les jours
//          node scripts/v10/lauf4/kontrollen.mjs --pruefen  compare seulement
//  Ce module ne joue rien, n'écrit sur aucune base, n'ouvre aucun réseau.
// ============================================================
import { readFileSync, writeFileSync, readdirSync, unlinkSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { RACINE, DREHBUCH_DIR, FENSTER, KONTROLLEN, pruefeGeste } from "./geste-schema.mjs";
import * as ROLLEN from "../../../src/lib/roles.js";

export const SWEEP_PFAD = join(RACINE, "src", "diagnose", "gate-sweep.json");
export const QUELLE = "kontrolle";

/** Les jours qui comptent pour le Gate Sweep (concept §5, §12). */
export const TAGE = Object.freeze({
  monatZu: "2026-12-03",     // novembre clos par Lohn (DREHBUCH-14-TAGE.md l.1133) : les refus du mois clos
  monatM2: "2026-12-04",     // le lendemain : ce qui écrit encore après la clôture (M2), puis le verrou levé et reposé (M0)
});

/** Le motif de la garde du domaine, mot pour mot (src/lib/torwache.js:80-81). */
export const WACHE_QUELLE = "src/lib/torwache.js:80";
export const wacheMotif = (drole, label) =>
  `Keine Berechtigung: Rolle „${ROLLEN.DROLE_LABEL[drole] || drole}“ darf im Bereich „${label}“ nicht schreiben`;

/** La collision du magasin et sa reprise sur l'état frais. */
export const KOLLISION = Object.freeze({
  motif: "Kollision: {key}", quelle: "src/supabase.js:289",
  reprise: "src/lib/storage.js:1505", // mitWiederholung : la mutation entière est rejouée sur l'état relu
});

/** Le geste de la Rechte-Matrix (Stammdaten › Schreibrechte › cocher/décocher une case). */
export const RECHTE_TOR = "stammdaten.rechtUmschalten";
export const RECHTE_HERKUNFT = "src/legacy/App.jsx:17973";
export const RECHTE_FUNKTION = "funktion:BE|master|master-schreibrecht-case";
export const UNENTZIEHBAR_QUELLE = "src/lib/roles.js:1847";

/** Les personnes du monde VT2609 (src/__tests__/vt2609/welt/datensatz.json). */
export const NAMEN = Object.freeze({
  master: "Wilfrid Nya", gf: "Bettina Rau", teamleiter: "Marco Lenz", einsatzleiter: "Marek Wolf",
  lohn: "Sabine Krug", verwaltung: "Petra Sommer", material: "Tim Reuter", fuhrpark: "Dennis Baum",
  kraftstoff: "Hakan Öz", unterkunft: "Rita Falk", fahrgemeinschaft: "Nils Broder", statistiker: "Jonas Reuter",
  lnb: "Carla Ihde", projektmanager: "Ruben Alt", qm: "Qualitätsmanagement",
});

/** L'ordre dans lequel on cherche un mauvais acteur : d'abord ceux qui voient l'écran. */
export const FALSCH_REIHE = Object.freeze([
  "statistiker", "qm", "projektmanager", "material", "fahrgemeinschaft", "unterkunft", "kraftstoff",
  "fuhrpark", "lnb", "verwaltung", "lohn", "einsatzleiter", "teamleiter", "gf",
]);

export const drole = (p) => (p === "gf" ? "chefin" : p);
export const profilVon = (d) => (d === "chefin" ? "gf" : d);
export const konto = (p, k) => (p === "mitarbeiter" ? k : `p-rolle-${drole(p)}`);
const BUERO = ROLLEN.ALLE_PROFILE.map(profilVon);

/** Le domaine de la matrice, lu dans roles.js. */
export function bereichVon(b) {
  const def = ROLLEN.SCHREIB_BEREICHE[b];
  if (!def) return null;
  return { bereich: b, label: def.label, standard: def.standard.map(profilVon), unentziehbar: ROLLEN.unentziehbar(b).map(profilVon) };
}
const sieht = (p, ansicht) => !!ansicht && (ROLLEN.DISPO_ALLOW[drole(p)] || []).includes(ansicht);

/** Un profil réel sans le droit du domaine : d'abord un qui voit l'écran (l'action y est refusée), sinon un autre (l'action y est absente). */
export function falscherAkteur(b, ansicht) {
  const B = bereichVon(b);
  if (!B) return null;
  const ohne = FALSCH_REIHE.filter((p) => !B.standard.includes(p));
  return ohne.find((p) => sieht(p, ansicht)) || ohne[0] || null;
}

const STRICH = /\s*[—–]\s*/g;
const glatt = (s) => (typeof s === "string" ? s.replace(STRICH, ", ") : s);
const kopie = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
const max = (a, b) => (a > b ? a : b);
const naechsterTag = (t) => { const d = new Date(t + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };

/** La saisie d'un autre profil : les champs qui nomment l'acteur prennent le sien. */
export function mitAkteur(eingabe, von, zu) {
  const e = kopie(eingabe) || {};
  for (const [k, v] of Object.entries(e)) {
    if (typeof v !== "string") continue;
    if (/^(rolle|drole|akteurRolle|vonRolle|profil)$/.test(k) && (v === drole(von) || v === von)) e[k] = drole(zu);
    else if (NAMEN[von] && v === NAMEN[von] && NAMEN[zu]) e[k] = NAMEN[zu];
  }
  return e;
}
/** La même saisie, le motif vidé. */
export function ohneGrund(eingabe) {
  const e = kopie(eingabe) || {};
  let gesetzt = false;
  for (const k of Object.keys(e)) if (/grund|begruendung|reason|motiv/i.test(k) && typeof e[k] !== "object") { e[k] = ""; gesetzt = true; }
  if (!gesetzt) e.grund = "";
  return e;
}

// ------------------------------------------------------------
//  LE GÉNÉRATEUR
// ------------------------------------------------------------
const PHASEN = ["A", "B", "C", "D", "E"]; // passages, droit retiré, mois clos, Rückwege, verrou du mois
const IM_DURCHGANG = new Set(["GOOD ACTOR", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION", "MISSING REASON", "RÜCKWEG"]);
const ERWARTUNG_GRUEN = {
  "GOOD ACTOR": "la porte écrit pour le bon rôle",
  "DOUBLE CLICK": "deux appels en vol : une seule écriture",
  "IDEMPOTENCE": "le geste rejoué ne double rien",
  "AUDIT": "l'acte est au journal, avec l'acteur et le motif ; lu dans le Verlauf de l'objet",
  "NOTIFICATION": "l'avis existe pour le bon destinataire, et pour lui seul ; la cloche du destinataire le montre",
  "WRONG ACTOR": "appelée sous un rôle sans droit : refus et motif ; à l'écran l'action est absente ou refusée, puis la base refuse la même écriture faite avec la session du profil",
  "LIVE RIGHT REMOVED": "le droit retiré dans la Rechte-Matrix pendant la session : refus",
  "CLOSED MONTH": "après la clôture de novembre, une écriture datée de novembre est refusée",
  "MISSING REASON": "sans motif : refus avec sa phrase",
  "STALE VERSION/CAS": "deux lectures puis deux écritures : la seconde heurte la version (collision nommée) et n'écrase rien",
  "RÜCKWEG": "le geste inverse remet l'état d'avant, relu à l'écran",
};

/**
 * Engendre les gestes de contrôle.
 * @returns {{ tage: Object<string, object[]>, bericht: object }}
 */
export function erzeugeKontrollen({ sweep = JSON.parse(readFileSync(SWEEP_PFAD, "utf8")), fakten = FAKTEN } = {}) {
  const tore = sweep.tore.filter((t) => t.schreibend);
  const schreibTore = new Map(tore.map((t) => [t.porte, t]));
  const bericht = { fehlendeFakten: [], ohneFalschen: [], rechtNichtEntziehbar: [], refusOhneMotif: [], codeWiderspruch: [], sweepIrrtum: [], rueckwegAbweichung: [], zweifel: [], verschmolzen: [] };
  const F = (p) => fakten[p];
  for (const t of tore) if (!F(t.porte)) bericht.fehlendeFakten.push(t.porte);
  if (bericht.fehlendeFakten.length) return { tage: {}, bericht };

  // ---- la forme d'un geste ----
  const akteurVon = (p, k) => ({ profil: p, konto: konto(p, k) });
  const pruefung = (t, K, extra = {}) => {
    const k = t.kontrollen[K];
    const p = { porte: t.porte, kontrolle: K, stand: k.stand };
    if (k.stand === "gruen") { p.zeile = `${t.datei}:${k.zeile}`; p.erwartung = ERWARTUNG_GRUEN[K]; }
    else { p.grund = k.grund; p.bedeutung = sweep.gruende[k.grund]; }
    return Object.assign(p, extra);
  };
  const geste = ({ tag, profil, k, familie, t, tor, eingabe, erwartet, lesen, pruefungen, text, nach, banc, ecran, extra }) => {
    const ziel = [...new Set(pruefungen.map((x) => x.porte))];
    const g = {
      id: `${tag}|${profil}|${familie}|${t ? t.porte : extra.objekt}#kontrolle`,
      tag, uhr: null,
      akteur: akteurVon(profil, k),
      quelle: QUELLE,
      herkunft: t ? `src/diagnose/gate-sweep.json#${t.porte} (${t.datei}:${t.zeile})` : extra.herkunft,
      tor,
      eingabe: eingabe || {},
      erwartet,
      lesen: lesen || [],
      kontrollen: [...new Set(pruefungen.map((x) => x.kontrolle))],
      pruefungen,
      deckt: [...pruefungen.map((x) => `kontrolle:${x.porte}#${x.kontrolle}`), ...ziel.map((p) => `tor:${p}`)],
      banc: banc || { spielbar: true },
      ecran: ecran || { spielbar: true },
      text: glatt(text),
    };
    if (extra && extra.deckt) g.deckt.push(...extra.deckt);
    if (extra && extra.funktion && extra.funktion.length) g.funktion = extra.funktion;
    if (nach && nach.length) g.nach = nach;
    return g;
  };
  const objektLesen = (f, p) => ({ profil: p, schirm: f.schirm, anker: f.anker || f.ansicht || "objekt" });
  const verlaufLeser = (p) => (sieht(p, "verlauf") ? p : "master");
  const motifVon = (o) => (o && o.motif ? { motif: o.motif, quelle: o.quelle || null } : null);
  const refus = (o, wo) => {
    if (o && o.motif) return { ergebnis: "refus", motif: o.motif, quelle: o.quelle || null };
    bericht.refusOhneMotif.push(wo);
    return { ergebnis: "refus", motif: "refus introuvable dans la source (voir le compte rendu K4)", quelle: null };
  };

  // ---- le domaine, le mauvais acteur, le détenteur dont on retire le droit ----
  const bereichDer = (f) => (f.recht && f.recht.bereich && bereichVon(f.recht.bereich)) || null;
  // le domaine de la garde de session (torWache) : celui du droit, ou celui que la source pose devant la porte
  const wacheDer = (f) => bereichDer(f) || (f.wache && bereichVon(f.wache)) || null;
  const lrrTore = new Map(); // domaine -> portes dont le droit se retire
  for (const t of tore) {
    const f = F(t.porte);
    if (t.kontrollen["LIVE RIGHT REMOVED"].stand !== "gruen") continue;
    const B = wacheDer(f);
    const schluessel = B ? B.bereich : `eigen:${t.porte}`;
    if (!lrrTore.has(schluessel)) lrrTore.set(schluessel, []);
    lrrTore.get(schluessel).push(t);
  }
  const halterVon = (schluessel, liste) => {
    if (schluessel.startsWith("eigen:")) {
      const f = F(liste[0].porte), r = f.recht || {};
      return r.halter && r.entziehbar ? { halter: r.halter, entziehbar: true } : { halter: f.akteur, entziehbar: false };
    }
    const B = bereichVon(schluessel);
    const moeglich = B.standard.filter((p) => p !== "master" && !B.unentziehbar.includes(p));
    const zahl = {};
    for (const t of liste) {
      const f = F(t.porte), r = f.recht || {};
      for (const a of [f.akteur, r.art === "eigen" ? r.halter : null]) if (a && moeglich.includes(a)) zahl[a] = (zahl[a] || 0) + 1;
    }
    const beste = Object.entries(zahl).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    if (beste) return { halter: beste[0], entziehbar: true };
    const erster = FALSCH_REIHE.find((p) => moeglich.includes(p));
    if (erster) return { halter: erster, entziehbar: true };
    // personne qu'on puisse retirer à l'écran : la Geschäftsführung, au banc seulement
    const ersatz = B.standard.find((p) => p !== "master") || "gf";
    return { halter: ersatz, entziehbar: false };
  };

  // ---- les jours ----
  const d0 = (t) => F(t.porte).tag;
  const R = (t) => t.kontrollen["RÜCKWEG"];
  // les paires Rückweg : H (RÜCKWEG gruen, porte symétrique S) et S (R0, hin = H) se jouent dans le passage de S
  const paarVon = new Map(); // S -> H
  const hinVon = (s) => (F(s.porte).hin && F(s.porte).hin.tor) || null;
  for (const t of tore) {
    if (R(t).stand !== "gruen") continue;
    const s = F(t.porte).rueckweg && F(t.porte).rueckweg.tor;
    const st = s && schreibTore.get(s);
    if (!st || R(st).grund !== "R0" || hinVon(st) !== t.porte || paarVon.has(s)) continue;
    paarVon.set(s, t.porte);
  }
  // le jour du passage : celui de l'objet ; pour une porte R0, celui de l'état qu'elle défait
  const passTag = new Map();
  const tagVon = (t, tiefe = 0) => {
    if (passTag.has(t.porte)) return passTag.get(t.porte);
    let tag = d0(t);
    if (R(t).grund === "R0" && tiefe < 8) {
      const h = paarVon.get(t.porte) || hinVon(t);
      const ht = h && schreibTore.get(h);
      if (ht && ht.porte !== t.porte) tag = tagVon(ht, tiefe + 1);
    }
    passTag.set(t.porte, tag);
    return tag;
  };
  for (const t of tore) tagVon(t);
  const phase = (t) => (R(t).grund === "R0" && (paarVon.has(t.porte) || schreibTore.has(hinVon(t) || "")) ? "D" : "A");

  // ---- les gestes, par jour et par phase ----
  const tage = {};
  const ablage = (tag, ph, g, rang = 0) => { ((tage[tag] ??= { A: [], B: [], C: [], D: [], E: [] })[ph]).push({ g, rang }); return g; };
  const passageId = new Map();
  const andererMA = (k) => (k === "p-vt2609-m02" ? "p-vt2609-m03" : "p-vt2609-m02");

  // ordre stable : module, puis porte
  const reihe = [...tore].sort((a, b) => a.modul.localeCompare(b.modul) || a.porte.localeCompare(b.porte));
  // une porte R0 se joue après la porte dont elle défait l'état
  const tiefe = (t, n = 0) => { const h = R(t).grund === "R0" ? (paarVon.get(t.porte) || hinVon(t)) : null; const ht = h && schreibTore.get(h); return ht && n < 8 && ht.porte !== t.porte ? 1 + tiefe(ht, n + 1) : 0; };

  for (const t of reihe) {
    const f = F(t.porte);
    const K = t.kontrollen;
    const tag = passTag.get(t.porte);
    const ph = phase(t);
    const rang = tiefe(t);
    const a = f.akteur;
    const ak = f.konto;
    if (f.zweifel) bericht.zweifel.push({ porte: t.porte, zweifel: glatt(f.zweifel) });
    const ohne = (k) => (f.ohne && f.ohne[k]) || null;
    const separat = (k) => {
      const o = ohne(k);
      if (K[k].stand !== "ohne" || !o) return false;
      if (!IM_DURCHGANG.has(k)) return true;
      if (k === "RÜCKWEG" && K[k].grund === "R2") return true;
      return o.ergebnis !== "ok" || !!o.tor || !!o.eingabe || !!o.akteur;
    };
    for (const k of KONTROLLEN) {
      const o = ohne(k);
      if (K[k].stand === "ohne" && o && o.ergebnis === "refus" && IM_DURCHGANG.has(k) && !o.tor)
        bericht.codeWiderspruch.push({ porte: t.porte, kontrolle: k, grund: K[k].grund, motif: o.motif, quelle: o.quelle });
    }

    // ① MISSING REASON gruen : avant le passage, quand l'état permet le geste
    const vorher = [];
    if (K["MISSING REASON"].stand === "gruen") {
      vorher.push(ablage(tag, ph, geste({
        tag, profil: a, k: ak, familie: "ohne-grund", t, tor: t.porte,
        eingabe: ohneGrund(f.eingabe), erwartet: refus(f.grund, `${t.porte}#MISSING REASON`),
        lesen: [objektLesen(f, a)],
        pruefungen: [pruefung(t, "MISSING REASON", { ergebnis: "refus", ...motifVon(f.grund) })],
        text: `${NAMEN[a] || a} tente ${t.porte} sans motif : refus (${f.objekt})`,
        extra: { funktion: f.funktion },
      }), rang));
    }
    if (separat("MISSING REASON")) vorher.push(ohneEssai("MISSING REASON", null));
    // ② le passage du geste
    const im = [];
    im.push(pruefung(t, "GOOD ACTOR", { ergebnis: "ok" }));
    const werte = [];
    const lesen = [objektLesen(f, a)];
    // Un contrôle vert s'essaie sur ce qu'il affirme ; ce que la lecture de la source en dit reste à côté (`gelesen`).
    if (K["DOUBLE CLICK"].stand === "gruen") {
      im.push(pruefung(t, "DOUBLE CLICK", { ergebnis: "ok", zaehlt: "une seule écriture", ...(f.doppel.ergebnis === "refus" ? { zweiterAufruf: { ergebnis: "refus", ...motifVon(f.doppel) } } : {}), gelesen: glatt(f.doppel.zaehlt) }));
      werte.push({ was: "écritures après deux appels en vol", wert: 1 });
    }
    if (K["IDEMPOTENCE"].stand === "gruen") {
      im.push(pruefung(t, "IDEMPOTENCE", { ergebnis: "ok", gelesen: glatt(f.idempotenz.verhalten), quelle: f.idempotenz.quelle || null }));
      werte.push({ was: "écritures après la répétition du geste", wert: 1 });
    }
    if (K["AUDIT"].stand === "gruen") {
      im.push(pruefung(t, "AUDIT", { ergebnis: "ok", aktion: f.audit.aktion, quelle: f.audit.quelle || null }));
      lesen.push({ profil: verlaufLeser(a), schirm: "verlauf", anker: "verlauf-zeile", wert: f.audit.aktion });
    }
    if (K["NOTIFICATION"].stand === "gruen") {
      const echte = f.glocke.filter((x) => x.an && !x.keine);
      if (echte.length) {
        im.push(pruefung(t, "NOTIFICATION", { ergebnis: "ok", an: echte.map((x) => x.an) }));
        for (const gl of echte) lesen.push({ profil: gl.profil, ...(gl.konto ? { konto: gl.konto } : {}), schirm: "glocke", anker: "glocke", wert: gl.typ || gl.an, ...(gl.bedingung ? { bedingung: glatt(gl.bedingung) } : {}) });
      } else {
        // le vert du Gate Sweep cite une ligne qui n'envoie aucun avis : l'essai dit ce que la source fait
        bericht.sweepIrrtum.push({ porte: t.porte, kontrolle: "NOTIFICATION", lecture: "aucun destinataire dans la source", zeile: `${t.datei}:${K["NOTIFICATION"].zeile}` });
        im.push(pruefung(t, "NOTIFICATION", { ergebnis: "ok", erwartung: "la ligne citée par le Gate Sweep n'envoie aucun avis : aucune cloche ne sonne pour ce geste (vert du Gate Sweep contredit par la source)" }));
        for (const gl of f.glocke) lesen.push({ profil: gl.profil, ...(gl.konto ? { konto: gl.konto } : {}), schirm: "glocke", anker: "glocke", zustand: "aucun avis de ce geste" });
      }
    }
    for (const k of KONTROLLEN) {
      if (K[k].stand !== "ohne" || separat(k) || !IM_DURCHGANG.has(k)) continue;
      const o = ohne(k);
      im.push(pruefung(t, k, { ergebnis: "ok", erwartung: glatt(o.essai) }));
      if (k === "AUDIT") lesen.push({ profil: verlaufLeser(a), schirm: "verlauf", anker: "verlauf-zeile", zustand: "aucune ligne de ce geste" });
      if (k === "NOTIFICATION") lesen.push({ profil: a, ...(ak ? { konto: ak } : {}), schirm: "glocke", anker: "glocke", zustand: "aucun avis de ce geste" });
    }
    // la paire Rückweg : ce passage défait aussi l'écriture de H
    const h = paarVon.get(t.porte);
    const nach = [];
    if (h) {
      const ht = schreibTore.get(h);
      im.push(pruefung(ht, "RÜCKWEG", { ergebnis: "ok", erwartung: `${ERWARTUNG_GRUEN["RÜCKWEG"]} : ${t.porte} défait l'écriture de ${h}` }));
      bericht.verschmolzen.push({ hin: h, rueckweg: t.porte });
    }
    if (R(t).grund === "R0") { const hp = h || hinVon(t); if (hp && passageId.has(hp)) nach.push(passageId.get(hp)); }
    const pass = ablage(tag, ph, geste({
      tag, profil: a, k: ak, familie: "passage", t, tor: t.porte, eingabe: f.eingabe,
      erwartet: { ergebnis: "ok", ...(werte.length ? { werte } : {}) },
      lesen, pruefungen: im, nach: [...nach, ...vorher.map((x) => x.id)].filter((x, i, l) => l.indexOf(x) === i),
      text: `${NAMEN[a] || a} : ${f.objekt} (${t.porte}), passage du geste`,
      extra: { funktion: f.funktion },
    }), rang);
    passageId.set(t.porte, pass.id);

    // ③ WRONG ACTOR
    if (K["WRONG ACTOR"].stand === "gruen") {
      const r = f.recht || {};
      let w = null, erw = null, banc = null, ecran = null, quelle = null;
      if (r.art === "eigen") { w = r.falsch; erw = refus(r, `${t.porte}#WRONG ACTOR`); }
      else {
        const B = bereichDer(f);
        w = B ? falscherAkteur(B.bereich, f.ansicht) : null;
        if (w) { erw = { ergebnis: "refus", motif: wacheMotif(drole(w), B.label), quelle: WACHE_QUELLE }; quelle = WACHE_QUELLE; }
        else {
          w = "mitarbeiter";
          bericht.ohneFalschen.push({ porte: t.porte, bereich: B ? B.bereich : null, grund: glatt(r.keinFalscher || "aucun profil de bureau sans ce droit") });
          erw = { ergebnis: "refus", motif: "action absente de l'app du Mitarbeiter (aucun profil de bureau n'est sans ce droit)", quelle: null };
          banc = { spielbar: false, motif: glatt(`aucun profil de la matrice n'est sans le droit ${B ? B.bereich : "?"} (src/lib/roles.js, SCHREIB_BEREICHE) ; la garde se tait devant une session Mitarbeiter (src/lib/torwache.js:77) : la porte appelée au banc accepterait. ${r.keinFalscher || ""}`).trim() };
        }
      }
      const wk = w === "mitarbeiter" ? (r.konto || (a === "mitarbeiter" ? andererMA(ak) : "p-vt2609-m01")) : undefined;
      ablage(tag, ph, geste({
        tag, profil: w, k: wk, familie: "falscher-akteur", t, tor: t.porte, eingabe: mitAkteur(f.eingabe, a, w), erwartet: erw,
        lesen: [objektLesen(f, w)], banc, ecran,
        pruefungen: [pruefung(t, "WRONG ACTOR", { ergebnis: "refus", motif: erw.motif, quelle: erw.quelle, sieht: sieht(w, f.ansicht), ...(r.art === "eigen" ? { garde: "eigen" } : { bereich: (bereichDer(f) || {}).bereich || null }) })],
        nach: [pass.id],
        text: `${NAMEN[w] || w} (sans le droit) tente ${t.porte} : refus${sieht(w, f.ansicht) ? ", l'action est visible et refusée" : ", l'action est absente de son écran"}`,
        extra: { funktion: f.funktion },
      }), rang);
    }
    // ④ STALE VERSION/CAS gruen : deux onglets, le second écrit depuis une lecture périmée
    if (K["STALE VERSION/CAS"].stand === "gruen") {
      const B = bereichDer(f);
      const zweiter = a === "mitarbeiter" ? a : ((B && B.standard.find((p) => p !== a && p !== "master")) || a);
      const c = f.cas;
      const erw = c.ergebnis === "refus" ? refus(c, `${t.porte}#STALE`) : { ergebnis: "ok" };
      erw.werte = [{ was: "collision du magasin", wert: KOLLISION.motif, quelle: KOLLISION.quelle }, { was: "état final", wert: glatt(c.endzustand) }];
      ablage(tag, ph, geste({
        tag, profil: zweiter, k: zweiter === "mitarbeiter" ? ak : undefined, familie: "veraltet", t, tor: t.porte,
        eingabe: { ...mitAkteur(c.zweite, a, zweiter), _zweitesOnglet: { gelesenVor: pass.id } }, erwartet: erw,
        lesen: [objektLesen(f, a), objektLesen(f, zweiter)],
        pruefungen: [pruefung(t, "STALE VERSION/CAS", { ergebnis: erw.ergebnis, ...(c.ergebnis === "refus" ? motifVon(c) : {}), kollision: KOLLISION, endzustand: glatt(c.endzustand) })],
        nach: [pass.id],
        text: `${NAMEN[zweiter] || zweiter}, second onglet ouvert avant le passage, écrit ${t.porte} depuis sa lecture périmée : collision, reprise sur l'état frais`,
        extra: { funktion: f.funktion },
      }), rang);
    }
    // ⑤ les essais « sans objet » qui ne tiennent pas dans le passage
    for (const k of KONTROLLEN) {
      if (!separat(k) || k === "MISSING REASON") continue;
      ohneEssai(k, pass);
    }
    function ohneEssai(k, pass) {
      const o = ohne(k);
      const code = K[k].grund;
      let ftag = tag, fph = ph;
      if (k === "CLOSED MONTH") { ftag = max(tag, code === "M2" || code === "M0" ? TAGE.monatM2 : TAGE.monatZu); fph = code === "M0" ? "E" : "C"; }
      else if (k === "LIVE RIGHT REMOVED") fph = "B";
      else if (k === "RÜCKWEG") fph = "D";
      const p2 = o.akteur && (o.akteur !== "mitarbeiter" || o.konto) ? o.akteur : a;
      const k2 = p2 === "mitarbeiter" ? (o.konto || ak) : undefined;
      const tor2 = o.tor || t.porte;
      const erw = o.ergebnis === "refus" ? refus(o, `${t.porte}#${k}`) : { ergebnis: "ok" };
      return ablage(ftag, fph, geste({
        tag: ftag, profil: p2, k: k2, familie: `ohne-${code.toLowerCase()}`, t, tor: tor2,
        eingabe: o.eingabe ? o.eingabe : (k === "MISSING REASON" ? ohneGrund(f.eingabe) : mitAkteur(f.eingabe, a, p2)),
        erwartet: erw,
        lesen: [objektLesen(f, p2)],
        pruefungen: [pruefung(t, k, { ergebnis: erw.ergebnis, ...(o.ergebnis === "refus" ? motifVon(o) : {}), erwartung: glatt(o.essai), ...(o.tor ? { ueber: o.tor } : {}) })],
        nach: ftag === tag && pass && PHASEN.indexOf(fph) >= PHASEN.indexOf(ph) ? [pass.id] : [],
        text: `${k} (${code}) de ${t.porte} : ${glatt(o.essai)}`,
        extra: { funktion: f.funktion },
      }), fph === "E" ? 10 - tiefe(t) : rang + (k === "RÜCKWEG" ? 50 : 0));
    }
    // ⑥ CLOSED MONTH gruen : après la clôture de novembre
    if (K["CLOSED MONTH"].stand === "gruen") {
      const ctag = max(tag, TAGE.monatZu);
      ablage(ctag, "C", geste({
        tag: ctag, profil: a, k: ak, familie: "monat-zu", t, tor: t.porte, eingabe: f.monat.eingabe,
        erwartet: refus(f.monat, `${t.porte}#CLOSED MONTH`), lesen: [objektLesen(f, a)],
        pruefungen: [pruefung(t, "CLOSED MONTH", { ergebnis: "refus", ...motifVon(f.monat) })],
        nach: ctag === tag && PHASEN.indexOf("C") >= PHASEN.indexOf(ph) ? [pass.id] : [],
        text: `${NAMEN[a] || a} écrit ${t.porte} daté de novembre après la clôture : refus`,
        extra: { funktion: f.funktion },
      }), rang);
    }
    // ⑦ RÜCKWEG gruen qui n'est pas porté par le passage de la porte symétrique
    if (R(t).stand === "gruen") {
      const sym = ((R(t).beleg || "").match(/Symmetrisches Tor: (\w+)/) || [])[1];
      const symTor = sym ? `${t.repository}.${sym}` : null;
      if (f.rueckweg && symTor && f.rueckweg.tor !== symTor) bericht.rueckwegAbweichung.push({ porte: t.porte, sweep: symTor, quelle: f.rueckweg.tor });
    }
    if (R(t).stand === "gruen" && !([...paarVon.values()].includes(t.porte))) {
      const rw = f.rueckweg;
      ablage(tag, "D", geste({
        tag, profil: a, k: ak, familie: "rueckweg", t, tor: rw.tor, eingabe: rw.eingabe,
        erwartet: { ergebnis: "ok" }, lesen: [{ ...objektLesen(f, a), zustand: "l'état d'avant le passage" }],
        pruefungen: [pruefung(t, "RÜCKWEG", { ergebnis: "ok", ueber: rw.tor })],
        nach: [pass.id],
        text: `${NAMEN[a] || a} défait ${t.porte} par ${rw.tor} : l'état d'avant revient`,
        extra: { funktion: f.funktion },
      }), rang + 100);
    }
  }

  // ⑧ LIVE RIGHT REMOVED : un retrait par domaine, toutes les portes du domaine essayées, le droit rendu
  for (const [schluessel, liste] of [...lrrTore.entries()].sort((x, y) => x[0].localeCompare(y[0]))) {
    const tag = liste.map((t) => passTag.get(t.porte)).reduce(max);
    const { halter, entziehbar } = halterVon(schluessel, liste);
    const eigen = schluessel.startsWith("eigen:");
    const B = eigen ? null : bereichVon(schluessel);
    const objekt = eigen ? schluessel.slice(6) : schluessel;
    const ecran = entziehbar ? null : { spielbar: false, motif: eigen ? "la garde de cette porte ne lit pas la Rechte-Matrix : aucun droit ne s'y retire pendant la session" : `la Rechte-Matrix refuse de retirer ce droit (« Diese Profile behalten ihr Schreibrecht », ${UNENTZIEHBAR_QUELLE}, Q9)` };
    const banc = eigen && !entziehbar ? { spielbar: false, motif: "la garde de cette porte ne lit pas la matrice des droits : aucun retrait à jouer" } : null;
    // une porte « eigen » qui se dit entziehbar retire son droit par sa propre voie (décrite dans recht) : pas de cadre Rechte-Matrix
    if (!entziehbar) bericht.rechtNichtEntziehbar.push({ bereich: objekt, halter, tore: liste.map((t) => t.porte) });
    const entzug = eigen ? null : ablage(tag, "B", geste({
      tag, profil: "master", familie: "rechte-entzug", t: null, tor: RECHTE_TOR,
      eingabe: { bereich: schluessel, rolle: drole(halter), an: false }, erwartet: { ergebnis: "ok" },
      lesen: [{ profil: halter, schirm: "glocke", anker: "glocke", wert: "Schreibrecht entzogen" }],
      pruefungen: [], ecran,
      text: `Le Master retire le droit « ${B.label} » à ${NAMEN[halter] || halter} pendant que son écran est ouvert`,
      extra: { objekt: `${schluessel}|${halter}`, herkunft: `${RECHTE_HERKUNFT} (rechtUmschalten)`, deckt: [RECHTE_FUNKTION] },
    }));
    const ids = [];
    for (const t of liste) {
      const f = F(t.porte);
      const motif = eigen ? (f.recht && f.recht.motif) : wacheMotif(drole(halter), B.label);
      const erw = motif ? { ergebnis: "refus", motif, quelle: eigen ? f.recht.quelle : WACHE_QUELLE } : refus(null, `${t.porte}#LIVE RIGHT REMOVED`);
      const g = ablage(tag, "B", geste({
        tag, profil: halter, k: halter === "mitarbeiter" ? f.konto : undefined, familie: "recht-entzogen", t, tor: t.porte,
        eingabe: mitAkteur(f.eingabe, f.akteur, halter), erwartet: erw, lesen: [objektLesen(f, halter)],
        pruefungen: [pruefung(t, "LIVE RIGHT REMOVED", { ergebnis: "refus", motif: erw.motif, quelle: erw.quelle, halter, ...(eigen ? { garde: "eigen" } : { bereich: schluessel }) })],
        nach: entzug ? [entzug.id] : [passageId.get(t.porte)].filter((x) => x && tag === passTag.get(t.porte) && phase(t) === "A"),
        banc, ecran,
        text: `${NAMEN[halter] || halter}, droit retiré dans la même session, tente ${t.porte} : refus`,
        extra: { funktion: f.funktion },
      }));
      ids.push(g.id);
    }
    if (!eigen) ablage(tag, "B", geste({
      tag, profil: "master", familie: "rechte-rueckgabe", t: null, tor: RECHTE_TOR,
      eingabe: { bereich: schluessel, rolle: drole(halter), an: true }, erwartet: { ergebnis: "ok" },
      lesen: [{ profil: halter, schirm: "glocke", anker: "glocke", wert: "Schreibrecht erhalten" }],
      pruefungen: [], ecran, nach: ids,
      text: `Le Master rend le droit « ${B.label} » à ${NAMEN[halter] || halter}`,
      extra: { objekt: `${schluessel}|${halter}`, herkunft: `${RECHTE_HERKUNFT} (rechtUmschalten)`, deckt: [RECHTE_FUNKTION] },
    }));
  }

  // ---- l'ordre du jour et l'heure ----
  const aus = {};
  for (const tag of Object.keys(tage).sort()) {
    const T = tage[tag];
    const liste = [];
    for (const ph of ["A", "B", "C", "D", "E"]) {
      const stabil = T[ph].map((x, i) => ({ ...x, i }));
      stabil.sort((x, y) => x.rang - y.rang || x.i - y.i);
      liste.push(...stabil.map((x) => x.g));
    }
    // 18:00 à 23:59, dans l'ordre : chaque geste vient après ceux dont il dépend
    const schritt = Math.max(1, Math.ceil(liste.length / 359));
    liste.forEach((g, i) => {
      const m = 18 * 60 + Math.floor(i / schritt);
      g.uhr = `${tag}T${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    });
    aus[tag] = liste;
  }
  return { tage: aus, bericht };
}

/** Le contenu d'un fichier de jour, tel qu'il s'écrit. */
export function tagesDatei(tag, gesten) {
  return JSON.stringify({
    tag, quelle: QUELLE,
    _note: "Engendré par scripts/v10/lauf4/kontrollen.mjs (lot K4) depuis src/diagnose/gate-sweep.json, src/lib/roles.js et la table FAKTEN. Ne pas éditer à la main : relancer le générateur.",
    gesten,
  }, null, 1) + "\n";
}

/** Écrit (ou compare) les fichiers de jour ; rend la liste des écarts. */
export function schreibeKontrollen({ pruefen = false, dir = DREHBUCH_DIR } = {}) {
  const { tage, bericht } = erzeugeKontrollen();
  const abw = [];
  if (bericht.fehlendeFakten.length) return { abw: [`faits absents pour ${bericht.fehlendeFakten.length} porte(s)`], bericht, tage };
  const soll = new Map(Object.entries(tage).map(([t, g]) => [`${t}.${QUELLE}.json`, tagesDatei(t, g)]));
  const ist = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith(`.${QUELLE}.json`)) : [];
  for (const n of ist) if (!soll.has(n)) { abw.push(`en trop : ${n}`); if (!pruefen) unlinkSync(join(dir, n)); }
  for (const [n, inhalt] of soll) {
    const p = join(dir, n);
    if (!existsSync(p) || readFileSync(p, "utf8") !== inhalt) { abw.push(`diffère : ${n}`); if (!pruefen) writeFileSync(p, inhalt); }
  }
  return { abw, bericht, tage };
}

/** Les comptes du compte rendu, mesurés sur les gestes engendrés. */
export function zaehle(tage) {
  const gesten = Object.values(tage).flat();
  const proKontrolle = {}, proTag = {}, proFamilie = {}, proCode = {};
  for (const k of KONTROLLEN) proKontrolle[k] = { gruen: 0, ohne: 0, gestes: new Set() };
  for (const g of gesten) {
    const fam = g.id.split("|")[2];
    proFamilie[fam] = (proFamilie[fam] || 0) + 1;
    const T = (proTag[g.tag] ??= { gestes: 0, kontrollen: 0, refus: 0 });
    T.gestes++; T.kontrollen += g.pruefungen.length; if (g.erwartet.ergebnis === "refus") T.refus++;
    for (const p of g.pruefungen) {
      proKontrolle[p.kontrolle][p.stand]++; proKontrolle[p.kontrolle].gestes.add(g.id);
      if (p.stand === "ohne") { const c = (proCode[p.grund] ??= { n: 0, imDurchgang: 0, eigenesEssai: 0 }); c.n++; if (g.kontrollen.includes("GOOD ACTOR")) c.imDurchgang++; else c.eigenesEssai++; }
    }
  }
  for (const k of KONTROLLEN) proKontrolle[k].gestes = proKontrolle[k].gestes.size;
  return { gesten: gesten.length, proKontrolle, proTag, proFamilie, proCode };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv.includes("--bericht")) {
  const { tage, bericht } = erzeugeKontrollen();
  console.log(JSON.stringify({ ...zaehle(tage), bericht }, null, 1));
} else if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const pruefen = process.argv.includes("--pruefen");
  const { abw, bericht, tage } = schreibeKontrollen({ pruefen });
  const n = Object.values(tage).reduce((s, g) => s + g.length, 0);
  const fehler = Object.values(tage).flat().flatMap((g) => pruefeGeste(g));
  for (const x of fehler) console.error(x);
  console.log(`LAUF 4 · kontrollen : ${n} gestes sur ${Object.keys(tage).length} jours ; ${fehler.length} faute(s) de schéma ; ${abw.length} fichier(s) ${pruefen ? "à régénérer" : "réécrit(s)"}.`);
  for (const [k, v] of Object.entries(bericht)) if (Array.isArray(v) && v.length) console.log(`  ${k} : ${v.length}`);
  process.exit(fehler.length || (pruefen && abw.length) || bericht.fehlendeFakten.length ? 1 : 0);
}

// ============================================================
//  LES FAITS RELEVÉS DANS LA SOURCE, PORTE PAR PORTE.
//  Relevés par les sous-agents du lot K4 (un groupe de modules chacun),
//  chaque motif revérifié à sa ligne de source (± 3 lignes) avant d'entrer
//  ici. Une porte = une ligne. Champs : objekt, tag, tagBeleg, akteur, konto,
//  ansicht, schirm, anker, funktion, eingabe, recht, grund, monat, doppel,
//  idempotenz, cas, audit, glocke, rueckweg, hin, ohne, zweifel.
// ============================================================
// <FAKTEN>
export const FAKTEN = {};
// </FAKTEN>
