// ============================================================
//  M40-D1 (05.12.2026, équipe C « Offenbach », lot D1) — ABRUF PROPOSÉ À LA FREIGABE D'UN LN.
//  Clé CLIENT `projekte:ln_abruf_vorschlag_1204` (AUS = absente ou autre valeur que « an » = hier à l'octet : rien n'appelle
//  ce module). Fiche : docs/schalter/projekte-ln-abruf-vorschlag-1204.md.
//
//  Décisions M10 (DECISIONS-M10-1204.md) : pt 7 et 31 (la proposition, confirmée d'un clic par la Leitung ; rien ne part seul),
//  pt 32 (4 projets à 1 Los), pt 102 (la table lettre du LN → position du LV, ici EN DONNÉES), pt 103 (1 ZSS par personne et par
//  jour d'Einsatz), pt 104 (le code touche M13 et M11 : seulement des diffs proposés, rien dans leurs fichiers).
//  M40-D1B (05.12), décision 113 : UNE SEULE ZSS par personne et par jour (et non une par groupe), au groupe de la fonction qui a le
//  plus d'heures ce jour-là pour cette personne ; égalité → 01.01 (Sicherungsaufsicht). M (Bahnerder) n'est pas candidat : sa ligne
//  03.02.0010 ne change pas, ses heures du jour (SVS, et NZ / FZ portées par le LN : D50 de M40) sont montrées « zuzuordnen » (motif `bahnerder_stunden`), pour information. La
//  personne se reconnaît à son nom après trim, réduction des espaces et minuscules. Le jour est celui de la ligne du LN (jour de
//  début d'une Schicht qui passe minuit, comme hier). Rien n'est recalculé : les heures sont celles que le LN porte (SVS).
//
//  Module PUR : aucune lecture, aucune écriture, aucune date du jour, aucun calcul de paie. Il LIT ce que le LN porte déjà
//  (colonnes InfraGO `taetigkeit`, `tag`, `von`, `bis`, `svs`, `nz`, `fz` remplies par la Vorbereitung, lnw.js#lnwStunden) et n'en
//  recalcule aucune. Règle de la maison : quand une donnée manque, la ligne reste « zuzuordnen » (à affecter), JAMAIS devinée :
//    · nuit (0030) et jour férié (0050) : la fenêtre « Nachtarbeit » et le calendrier du contrat manquent (pt 102 a) ;
//    · lettre K (pt 102 b) — 12.12.2026, réponse de la propriétaire : K = « BüP (Bahnübergangsposten) », un Sicherungs-/Absperrposten ;
//      sous la clé projekte:ln_stand_massgeblich_1211 K → groupe 01.02 (K_BUEP_GRUPPE) et n'est plus « à clarifier » ; AUS : hier ;
//    · lettres D, H, P, Q, U, V, W : aucune position dans ce LV (Nachtrag possible) ;
//    · lettre absente ou inconnue, jour de semaine absent, heures absentes, nom absent (ZSS), position absente du LV du Los ;
//    · dimanche d'une Schicht qui passe minuit (la part du dimanche n'est pas écrite sur le LN).
//  Les Zulagen S'AJOUTENT aux heures d'Einsatz (0010) : un dimanche compte en 0010 ET en 0040 (pt 102).
//  Le matériel (03.01, 03.02.0020/0030) ne vient pas des lignes de personnes : saisi à part, comme aujourd'hui.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { zahlVon } from "../lnwMaterial.js";
import { aktuelleVersion, letzteFreigabe } from "../dokument/objekt.js";

export const LN_ABRUF_VORSCHLAG_SCHALTER = "projekte:ln_abruf_vorschlag_1204";
/** Seul « an » allume ; toute erreur = AUS. */
export const lnAbrufVorschlagAn = () => { try { return schalterAn(LN_ABRUF_VORSCHLAG_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v).trim());
/** « 01.01.0010. » (texte du LV) et « 01.01.0010 » (clé de l'app) sont la même position. */
export const posNr = (v) => txt(v).replace(/\.$/, "");
const rund = (x) => Math.round(x * 100) / 100;
/** Décision 113 (c) : la clé « personne » — trim, espaces multiples réduits à un, minuscules (« Max  Muster » = « max muster »). */
export const personSchluessel = (v) => txt(v).replace(/\s+/g, " ").toLowerCase();

// ---- la table de la décision 102, en données -------------------------------------------------------------------------------
const gruppe = (g) => Object.freeze({ stunden: `${g}.0010`, zss: `${g}.0020`, nacht: `${g}.0030`, sonntag: `${g}.0040`, feiertag: `${g}.0050` });
/** Lettre de la légende InfraGO (lnwVordruck.js INFRAGO_LEGENDE) → positions du LV. `null` = « — » dans la table 102. */
export const ABRUF_TABELLE = Object.freeze({
  C: gruppe("01.01"),   // Sakra (Sicherungskraft) = Sicherungsaufsicht
  O: gruppe("01.01"),   // SAS (Sicherungs- und Aufsichtskraft)
  A: gruppe("01.02"),   // Sipo (Sicherungsposten)
  F: gruppe("01.02"),   // HIB
  L: gruppe("01.02"),   // HIBüP (12.12 : Bahnübergangshilfsposten, libellé corrigé sous ln_stand_massgeblich_1211 ; table inchangée)
  M: Object.freeze({ stunden: null, zss: "03.02.0010", nacht: null, sonntag: null, feiertag: null }),   // Bahnerder : la Zulage seule
});
/** pt 102 b : à vérifier sur le formulaire papier — tant que ce n'est pas fait, « zuzuordnen ». */
export const BUCHSTABE_ZU_KLAEREN = Object.freeze(["K"]);
/** 12.12 · K = BüP (Bahnübergangsposten) → Sicherungspersonal 01.02, sous la clé projekte:ln_stand_massgeblich_1211 seulement. */
export const K_BUEP_GRUPPE = gruppe("01.02");
export const K_BUEP_SCHALTER = "projekte:ln_stand_massgeblich_1211";
export const kBuepAn = () => { try { return schalterAn(K_BUEP_SCHALTER) === true; } catch { return false; } };
/** pt 102 : aucune position dans ce LV. */
export const BUCHSTABE_OHNE_POSITION = Object.freeze(["D", "H", "P", "Q", "U", "V", "W"]);
/** pt 102 a : sans la fenêtre « Nachtarbeit » ni le calendrier du contrat, 0030 et 0050 ne se proposent pas. */
export const OHNE_QUELLE = Object.freeze(["nacht", "feiertag"]);

/** Les motifs d'une ligne « zuzuordnen », en mots (libellés de l'écran ; la Leitung choisit la position). */
export const GRUND_TEXT = Object.freeze({
  nacht: "Nachtarbeit: Zeitfenster des Vertrags fehlt",
  feiertag: "Feiertag: Kalender des Vertrags fehlt",
  buchstabe_k: "Buchstabe K (BüP): Zuordnung auf dem Papierformular zu prüfen",
  ohne_position: "Funktion ohne Position in diesem LV (Nachtrag möglich)",
  buchstabe_fehlt: "Tätigkeit (Buchstabe) fehlt oder unbekannt",
  tag_fehlt: "Wochentag fehlt",
  stunden_fehlen: "Stunden (SVS) fehlen",
  name_fehlt: "Name fehlt: Zulage je Person und Tag nicht zählbar",
  sonntag_mitternacht: "Sonntag in einer Schicht über Mitternacht: Anteil nicht auf dem LN",
  nicht_im_lv: "Position fehlt im LV des Loses",
  bahnerder_stunden: "Bahnerder: Stunden ohne Position in der Tabelle (zur Information; Zulage 03.02.0010 je Person und Tag)",
  material_aufstellen: "Sh2 aufstellen / umsetzen / außer Betrieb: Vorgang nicht auf dem LN (nur Stück je Tag)",   // 11.12 · ln_stand_massgeblich_1211
});
export const QUELLE_TEXT = Object.freeze({ stunden: "Einsatzstunden", zss: "Zulage je Person und Einsatztag", nacht: "Nachtarbeit", sonntag: "Sonntag", feiertag: "Feiertag", material: "Material je Tag" });

// ---- 11.12/12.12.2026 · projekte:ln_stand_massgeblich_1211 — compléments de la MÊME table (aucune seconde table) ----------
//  Clé AUS : la proposition D1 et ses bancs, à l'octet.
//  ① Clé AN (propriétaire 12.12) : la fenêtre Nachtarbeit = celle de l'app, le calendrier = les jours fériés posés dans l'app ; le LN
//    InfraGO porte déjà ces heures (colonnes NZ / FZ, lnw.js#lnwStunden) et il FAIT FOI : NZ → <groupe>.0030, FZ → <groupe>.0050
//    du groupe de la lettre (M garde sa règle : heures « bahnerder_stunden », pour information). Dimanche : toujours le jour (0040).
//  ② Clé AN : K = « BüP (Bahnübergangsposten) » → groupe 01.02 (voir K_BUEP_GRUPPE).
//  ③ OPT-IN (`optionen.material`, la consommation des LN envoyés seulement) — les colonnes matériel InfraGO que le LN porte (ligne
//    de la Sakra, une valeur par jour, lnwMaterial.js) : EG (Erdungsgarnitur, Stück am Tag) → 03.02.0020 (Erdungsvorrichtung, d) ;
//    Sh2 (Stück am Tag) → 03.01.0020 (Sh2 vorhalten, d : Stück × Tag) ; 03.01.0010 (aufstellen, St), 03.01.0030 (umsetzen),
//    03.01.0040 (außer Betrieb) et 03.02.0030 (Erdungsseil) ne sont PAS sur le LN : jamais devinés. GSM-R : aucune position.
export const MATERIAL_TABELLE = Object.freeze({ eg: "03.02.0020", sh2: "03.01.0020" });

const uhr = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(txt(s)); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
/** Une Schicht passe-t-elle minuit ? null = on ne sait pas (heure absente ou illisible). */
const ueberMitternacht = (von, bis) => { const a = uhr(von), b = uhr(bis); return a == null || b == null ? null : b <= a; };
const tagVon = (z) => { const t = txt(z.tag).toUpperCase().slice(0, 2); return ["MO", "DI", "MI", "DO", "FR", "SA", "SO"].includes(t) ? t : ""; };
const stundenVon = (v) => { const n = zahlVon(v); return n == null ? null : n; };

/**
 *  LES LIGNES DE PERSONNEL D'UN LN, telles que le document les porte (tables « blattN » du gabarit InfraGO), sans la ligne vide
 *  qui suit chaque jour. Lit les cellules telles quelles (corrections comprises : elles sont écrites dans la cellule).
 *  → [{ name, tag, datum, von, bis, taetigkeit, svs, nz, fz }]
 */
export function lnZeilenAusDokument(dok, { material = false } = {}) {   // material : 11.12 · ln_stand_massgeblich_1211 (colonnes EG / Sh2 / GSM-R) ; sans : hier
  const T = dok && typeof dok === "object" && dok.tabellen && typeof dok.tabellen === "object" ? dok.tabellen : {};
  const namen = Object.keys(T).filter((k) => /^blatt\d+$/.test(k)).sort((a, b) => Number(a.slice(5)) - Number(b.slice(5)));
  const aus = [];
  for (const k of namen) for (const r of Array.isArray(T[k]) ? T[k] : []) {
    if (!r || typeof r !== "object" || r.leer === true) continue;
    aus.push({ name: txt(r.name), tag: txt(r.tag), datum: txt(r.datumLang || r.datum), von: txt(r.von), bis: txt(r.bis),
      taetigkeit: txt(r.taetigkeit), svs: r.svs ?? null, nz: r.nz ?? null, fz: r.fz ?? null, ...(material ? { eg: r.eg ?? null, sh2: r.sh2 ?? null, gsmr: r.gsmr ?? null } : {}) });
  }
  return aus;
}

/** Les positions du LV du Los : un tableau de positions ({ nr }) ou d'OZ, ou un Los ({ positionen }). → Set des OZ, ou null (LV non fourni). */
function lvSet(lv) {
  const liste = Array.isArray(lv) ? lv : lv && Array.isArray(lv.positionen) ? lv.positionen : null;
  if (!liste) return null;
  return new Set(liste.map((p) => posNr(p && typeof p === "object" ? p.nr : p)).filter(Boolean));
}

/**
 *  LA PROPOSITION d'un LN (décisions 102, 103). `lnZeilen` : lnZeilenAusDokument(dok) ou la même forme ; `lv` : les positions du Los.
 *  → lignes `{ position, menge, quelle }` (+ `buchstaben`) ; une ligne « zuzuordnen » porte `position: null`, son `grund` et, quand
 *  la table la connaît, la position `kandidat`. Quantités ≥ 0, arrondies au centième ; une ligne à 0 n'est pas rendue.
 *  Ordre : les positions (ordre du LV), puis les « zuzuordnen » (ordre des motifs).
 */
export function abrufVorschlag(lnZeilen, lv = null, optionen = null) {   // optionen : { material } — 11.12 · ln_stand_massgeblich_1211 ; absent = hier
  const imLv = lvSet(lv);
  const opt = optionen && typeof optionen === "object" ? optionen : null;
  const kBuep = kBuepAn();   // 12.12 · clé ln_stand_massgeblich_1211 : K = BüP → 01.02, NZ → 0030, FZ → 0050 ; AUS : « zuzuordnen » comme hier
  const tabelle = (b) => ABRUF_TABELLE[b] || (kBuep && b === "K" ? K_BUEP_GRUPPE : undefined);
  const sicher = new Map();      // position → { menge, quelle, buchstaben:Set }
  const offen = new Map();       // grund|quelle|kandidat|buchstabe → { … }
  const zssTage = new Map();     // position → Set("name|datum") — M (03.02.0010) seulement, comme hier
  const zssPersonTag = new Map();  // décision 113 : "name|datum" → Map(position ZSS → { h, buchstaben:Set })
  const plus = (pos, quelle, menge, b) => {
    if (!(menge > 0)) return;
    if (imLv && !imLv.has(pos)) { zu("nicht_im_lv", quelle, menge, b, pos); return; }
    const x = sicher.get(pos) || { menge: 0, quelle, buchstaben: new Set() };
    x.menge += menge; x.buchstaben.add(b); sicher.set(pos, x);
  };
  function zu(grund, quelle, menge, b, kandidat = null) {
    if (!(menge >= 0)) return;
    const k = [grund, quelle, kandidat || "", b || ""].join("|");
    const x = offen.get(k) || { grund, quelle, kandidat, buchstabe: b || null, menge: 0, zeilen: 0 };
    x.menge += menge; x.zeilen += 1; offen.set(k, x);
  }
  for (const z of Array.isArray(lnZeilen) ? lnZeilen : []) {
    if (!z || typeof z !== "object" || z.leer === true) continue;
    const b = txt(z.taetigkeit).toUpperCase();
    if (opt && opt.material) for (const [spalte, pos] of Object.entries(MATERIAL_TABELLE)) { const m = stundenVon(z[spalte]); if (m > 0) plus(pos, "material", m, b || "Material"); }
    if (opt && opt.material && stundenVon(z.sh2) > 0) zu("material_aufstellen", "material", 0, null, "03.01.0010");
    const h = stundenVon(z.svs);
    const hatZeiten = !!(txt(z.von) || txt(z.bis));
    if (h == null || !(h > 0)) {                       // pas d'heures : une Ausfall (rien), ou des heures qui manquent
      if (hatZeiten) zu("stunden_fehlen", "stunden", 0, b || null);
      continue;
    }
    const nz = stundenVon(z.nz) || 0, fz = stundenVon(z.fz) || 0;
    const t = tabelle(b);
    if (!t) {                                          // pas de position pour cette lettre : toute la ligne reste à affecter
      const grund = BUCHSTABE_ZU_KLAEREN.includes(b) ? "buchstabe_k" : BUCHSTABE_OHNE_POSITION.includes(b) ? "ohne_position" : "buchstabe_fehlt";
      zu(grund, "stunden", h, b || null);   // la ligne entière : la Zulage suivra la position que la Leitung donnera
      continue;
    }
    // ① les heures d'Einsatz (0010) — M (Bahnerder) n'en a pas (« — » de la table 102)
    if (t.stunden) plus(t.stunden, "stunden", h, b);
    // ② la Zulage par personne et par jour d'Einsatz (pt 103, décision 113) : UNE par (nom, jour), attribuée après la boucle au
    //    groupe qui a le plus d'heures ; M garde sa Zulage 03.02.0010 propre, comptée une fois par (nom, jour) comme hier
    if (t.zss) {
      const name = personSchluessel(z.name), tag = txt(z.datum);
      if (!name || !tag) zu("name_fehlt", "zss", 1, b, t.zss);
      else if (!t.stunden) { const s = zssTage.get(t.zss) || new Set(); const k = `${name}|${tag}`; if (!s.has(k)) { s.add(k); plus(t.zss, "zss", 1, b); } zssTage.set(t.zss, s); }
      else {
        const k = `${name}|${tag}`; const gruppen = zssPersonTag.get(k) || new Map();
        const g = gruppen.get(t.zss) || { h: 0, buchstaben: new Set() }; g.h += h; g.buchstaben.add(b); gruppen.set(t.zss, g); zssPersonTag.set(k, gruppen);
      }
    }
    if (!t.stunden) {                                  // M : heures « zuzuordnen » pour information (113 b), ni dimanche ni position
      zu("bahnerder_stunden", "stunden", h, b);
      // D50 de M40 : ses heures NZ / FZ du LN aussi, sous le même motif (la règle 102 a ne les montre pas pour M : aucun double)
      if (nz > 0) zu("bahnerder_stunden", "nacht", nz, b);
      if (fz > 0) zu("bahnerder_stunden", "feiertag", fz, b);
      continue;
    }
    // ③ le dimanche (0040) : le jour de la ligne le dit ; une Schicht sur deux jours ne dit pas sa part de dimanche
    const wt = tagVon(z);
    const mitternacht = ueberMitternacht(z.von, z.bis);
    if (!wt) zu("tag_fehlt", "sonntag", h, b, t.sonntag);
    else if (mitternacht === true && (wt === "SO" || wt === "SA")) zu("sonntag_mitternacht", "sonntag", h, b, t.sonntag);
    else if (wt === "SO") plus(t.sonntag, "sonntag", h, b);
    // ④ nuit (0030) et jour férié (0050) : les heures que le LN porte, à affecter faute de la source du contrat (pt 102 a)
    //    12.12 · clé ln_stand_massgeblich_1211 AN : le LN fait foi — NZ et FZ (fenêtre et fériés de l'app) vont à 0030 / 0050
    if (nz > 0) { if (kBuep) plus(t.nacht, "nacht", nz, b); else zu("nacht", "nacht", nz, b, t.nacht); }
    if (fz > 0) { if (kBuep) plus(t.feiertag, "feiertag", fz, b); else zu("feiertag", "feiertag", fz, b, t.feiertag); }
  }
  // ② bis (décision 113 a) : la ZSS du jour va au groupe qui a le plus d'heures ; égalité → 01.01 (Sicherungsaufsicht)
  const VORRANG = ABRUF_TABELLE.C.zss;
  for (const gruppen of zssPersonTag.values()) {
    let best = null;
    for (const [pos, g] of gruppen) {
      if (!best) { best = [pos, g]; continue; }
      const d = rund(g.h) - rund(best[1].h);
      if (d > 0 || (d === 0 && (pos === VORRANG || (best[0] !== VORRANG && pos < best[0])))) best = [pos, g];
    }
    const [pos, g] = best; const bs = [...g.buchstaben].sort();
    plus(pos, "zss", 1, bs[0]);
    const x = sicher.get(pos); if (x) for (const l of bs) x.buchstaben.add(l);
  }
  const ordnung = imLv ? [...imLv] : [];
  const rang = (p) => { const i = ordnung.indexOf(p); return i < 0 ? Number.MAX_SAFE_INTEGER : i; };
  const zeilen = [...sicher.entries()].sort(([a], [b]) => rang(a) - rang(b) || (a < b ? -1 : a > b ? 1 : 0))
    .map(([position, x]) => ({ position, menge: rund(x.menge), quelle: x.quelle, buchstaben: [...x.buchstaben].sort() }))
    .filter((x) => x.menge > 0);
  const GR = Object.keys(GRUND_TEXT);
  const zuordnen = [...offen.values()].sort((a, b) => GR.indexOf(a.grund) - GR.indexOf(b.grund) || txt(a.buchstabe).localeCompare(txt(b.buchstabe)) || txt(a.quelle).localeCompare(txt(b.quelle)))
    .map((x) => ({ position: null, menge: rund(x.menge), quelle: x.quelle, grund: x.grund, kandidat: x.kandidat, buchstaben: x.buchstabe ? [x.buchstabe] : [], zeilen: x.zeilen }));
  return [...zeilen, ...zuordnen];
}

/**
 *  LES PROPOSITIONS D'UN PROJET, rangées À CÔTÉ de ses Lose : chaque LN Büro du projet (`lnProjekt`) dont la version en vigueur
 *  est freigegeben (objekt.js#letzteFreigabe) et qui n'est PAS déjà un Abruf d'un Los (même LN-Nr. : idempotent, pt 7).
 *  Rien n'est écrit : `los.abrufe` ne change qu'à la confirmation de la Leitung (abrufAusVorschlag + la porte existante).
 *  → [{ losId, ln, dokId, version, zeilen }]  (losId null si le projet a plusieurs Lose : la Leitung choisit)
 */
// D38 (M40) : le calcul est MÉMOÏSÉ par identité des deux entrées (le projet et la liste des documents, tels que la requête les rend) :
// un second rendu avec les mêmes objets ne recalcule rien. WeakMap : rien n'est retenu quand l'écran lâche ses objets.
const MEMO = new WeakMap();
export function abrufVorschlaegeFuerProjekt(projekt, dokumente) {
  if (projekt && typeof projekt === "object" && Array.isArray(dokumente)) {
    const proProjekt = MEMO.get(dokumente) || new WeakMap(); MEMO.set(dokumente, proProjekt);
    if (proProjekt.has(projekt)) return proProjekt.get(projekt);
    const r = Object.freeze(vorschlaegeRechnen(projekt, dokumente)); proProjekt.set(projekt, r); return r;
  }
  return vorschlaegeRechnen(projekt, dokumente);
}
/** Le LN en vigueur de chaque chaîne du projet : { ln, dok (version en vigueur), frei (freigegeben ?) } par LN-Nr. */
function lnStaende(p, dokumente) {
  const liste = (Array.isArray(dokumente) ? dokumente : []).filter((d) => d && typeof d === "object" && txt(d.lnProjekt) === txt(p.id));
  const aus = new Map();
  for (const w of new Set(liste.map((d) => txt(d.wurzel) || txt(d.id)))) {
    const d = aktuelleVersion(liste, w);
    if (d && txt(d.lnNummer)) aus.set(txt(d.lnNummer), { ln: txt(d.lnNummer), dok: d, frei: !!letzteFreigabe(d) });
  }
  return aus;
}
function vorschlaegeRechnen(projekt, dokumente) {
  const p = projekt && typeof projekt === "object" ? projekt : null;
  if (!p || !txt(p.id)) return [];
  const lose = Array.isArray(p.lose) ? p.lose.filter(Boolean) : [];
  const schon = new Set(lose.flatMap((l) => (Array.isArray(l.abrufe) ? l.abrufe : []).map((a) => txt(a && a.ln))).filter(Boolean));
  const aus = [];
  for (const { ln, dok: d, frei } of lnStaende(p, dokumente).values()) {
    if (!frei || schon.has(ln)) continue;
    const los = lose.length === 1 ? lose[0] : null;
    aus.push({ losId: los ? txt(los.id) || null : null, ln, dokId: txt(d.id), version: d.version || 1,
      zeilen: abrufVorschlag(lnZeilenAusDokument(d), los ? los.positionen : null) });
  }
  return aus.sort((a, b) => (a.ln < b.ln ? -1 : a.ln > b.ln ? 1 : 0));
}

/**
 *  LA CONFIRMATION DE LA LEITUNG → l'Abruf que la porte existante écrit (LnErfassen#onSpeichern : { ln, rechnungNr, datum, mengen }).
 *  `wahl` : { [index de ligne]: position choisie } — la Leitung peut CHANGER la position d'une ligne ou en donner une à une ligne
 *  « zuzuordnen » ; une position vide retire la ligne. Les lignes sans position ne partent pas. Rend null s'il ne reste rien.
 */
export function abrufAusVorschlag(vorschlag, { wahl = {}, datum = null } = {}) {
  const v = vorschlag && typeof vorschlag === "object" ? vorschlag : null;
  if (!v || !txt(v.ln)) return null;
  const mengen = {};
  (Array.isArray(v.zeilen) ? v.zeilen : []).forEach((z, i) => {
    const pos = posNr(Object.prototype.hasOwnProperty.call(wahl, i) ? wahl[i] : z && z.position);
    const m = z ? Number(z.menge) : NaN;
    if (!pos || !(m > 0)) return;
    mengen[pos] = rund((mengen[pos] || 0) + m);
  });
  // `ausLn` (D38) : d'où vient l'Abruf (le document et SA version libérée) — pour signaler une version libérée plus récente ou un LN retiré
  return Object.keys(mengen).length ? { ln: txt(v.ln), rechnungNr: "", datum: datum || null, mengen, ...(txt(v.dokId) ? { ausLn: { dokId: txt(v.dokId), version: Number(v.version) || 1 } } : {}) } : null;
}

/**
 *  D38 (M40) · LA PORTE, IDEMPOTENTE : l'updater à passer à `onLos` (la porte existante). Un Abruf du même LN-Nr. déjà dans le Los →
 *  le Los RENDU TEL QUEL (deux clics, deux onglets : un seul Abruf ; l'updater s'applique sur l'état frais relu par la porte).
 */
export function abrufHinzufuegen(abruf) {
  return (los) => {
    const l = los && typeof los === "object" ? los : {};
    const abrufe = Array.isArray(l.abrufe) ? l.abrufe : [];
    if (!abruf || !txt(abruf.ln) || abrufe.some((a) => a && txt(a.ln) === txt(abruf.ln))) return l;
    return { ...l, abrufe: [...abrufe, abruf] };
  };
}

/**
 *  D38 (M40) · UN LN CONFIRMÉ PUIS MODIFIÉ OU RETIRÉ : l'Abruf confirmé ne change JAMAIS (rien n'est écrit ici) ; l'écart est rendu
 *  pour être SIGNALÉ. → [{ losId, ln, art, text }] avec art :
 *   · « nicht_mehr_freigegeben » : la version en vigueur du LN n'est plus libérée (Freigabe retirée, ou version neuve non libérée) ;
 *   · « nicht_gefunden »         : le LN n'est plus parmi les documents du projet ;
 *   · « neue_fassung »           : une AUTRE version du LN est libérée et en vigueur que celle d'où l'Abruf est venu.
 *  Ne juge que les Abrufe nés d'une proposition (`ausLn`) : un Abruf saisi à la main n'est pas jugé (hier).
 */
export const ABWEICHUNG_TEXT = Object.freeze({
  nicht_mehr_freigegeben: "LN nach der Übernahme nicht mehr freigegeben — Abruf unverändert, bitte prüfen",
  nicht_gefunden: "LN nicht mehr vorhanden — Abruf unverändert, bitte prüfen",
  neue_fassung: "Neue freigegebene Fassung des LN nach der Übernahme — Abruf unverändert, bitte prüfen",
});
export function abrufAbweichungen(projekt, dokumente) {
  const p = projekt && typeof projekt === "object" ? projekt : null;
  if (!p || !txt(p.id)) return [];
  const st = lnStaende(p, dokumente);
  const aus = [];
  for (const l of Array.isArray(p.lose) ? p.lose.filter(Boolean) : []) for (const a of Array.isArray(l.abrufe) ? l.abrufe : []) {
    const ln = txt(a && a.ln);
    const her = a && a.ausLn && typeof a.ausLn === "object" ? a.ausLn : null;
    if (!ln || !her) continue;
    const s = st.get(ln);
    const art = !s ? "nicht_gefunden" : !s.frei ? "nicht_mehr_freigegeben" : null;
    const neu = !art && (txt(s.dok.id) !== txt(her.dokId) || (Number(s.dok.version) || 1) !== (Number(her.version) || 1));
    const was = art || (neu ? "neue_fassung" : null);
    if (was) aus.push({ losId: txt(l.id) || null, ln, art: was, text: ABWEICHUNG_TEXT[was] });
  }
  return aus;
}
