// ============================================================
//  PROJEKTE & NACHTRÄGE — la logique pure (n°108).
//
//  Le PROJEKT (Maßnahme) : Kunde + Projekt-Nr (+ Share-ID/SAP pour FWD)
//  + A-Nummern. Les Baustellen s'y rattachent par leurs NUMÉROS (n°107) —
//  aucune double saisie : le IST vient du plan (weekEinsaetze), classé
//  KW par KW, par mois, par an, valorisé au tableau de prix du projet
//  (catalogue par Kunde, ajustable par projet).
//
//  Les NACHTRÄGE : la machine détecte les CANDIDATS (heures dépassées,
//  fonction hors devis, matériel au-delà, hors Zeitraum, Ausfallschicht —
//  « quand il y a le Ausfallschicht ça coupe toujours », budget 80/100 %) ;
//  l'homme erfasst → eingereicht → genehmigt/abgelehnt → abgerechnet.
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";

export const PROJEKTE_KEY = "state:projekte";
export const NACHTRAG_KEY = "state:nachtraege";
export const KATALOG_KEY = "state:kundenkataloge";

export const NACHTRAG_STATUS = ["erfasst", "eingereicht", "genehmigt", "abgelehnt", "abgerechnet"];
export const NACHTRAG_TYP = {
  stunden: "Stunden über Soll",
  funktion_fremd: "Funktion außerhalb des Solls",
  material: "Material über Soll",
  zeitraum: "Einsatz außerhalb des Zeitraums",
  ausfall: "Ausfallschicht (bezahlt)",
  budget: "Budget-Schwelle erreicht",
  frei: "Frei erfasst",
};

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
/** Code d'une fonction — « 100 SI » → « 100 » (la clé des prix/Soll). */
export const fnCode = (funktion) => String(funktion || "").trim().split(/\s+/)[0] || "";

/** Prix de VENTE €/h d'un code : le projet d'abord, sinon le catalogue
 *  du Kunde, sinon 0 (le candidat sort avec menge, sans € inventé). */
export function preisVon(projekt, katalogKunde, code) {
  const p = projekt && projekt.preise && projekt.preise[code];
  if (p != null && p !== "") return +p || 0;
  const k = katalogKunde && katalogKunde[code];
  return k != null && k !== "" ? (+k || 0) : 0;
}

/** Un Einsatz appartient-il au projet ? Par Projekt-Nr d'abord (n°107),
 *  sinon par A-Nummer, sinon par NOM rattaché à la main (n°112 :
 *  projekt.baustellen). Jamais par Kunde seul. */
export function gehoertZuProjekt(projekt, e) {
  if (!projekt || !e) return false;
  const pnr = clean(projekt.pnr).toLowerCase();
  if (pnr && clean(e.pnr).toLowerCase() === pnr) return true;
  const anrs = (projekt.anrs || []).map((a) => clean(a).toLowerCase()).filter(Boolean);
  if (anrs.length && anrs.includes(clean(e.anr).toLowerCase())) return true;
  const namen = (projekt.baustellen || []).map((n) => clean(n).toLowerCase()).filter(Boolean);
  return !!(namen.length && namen.includes(clean(e.baustelle).toLowerCase()));
}

/** n°112 : les VORSCHLÄGE — les grappes du registre (même Kunde) qui
 *  n'appartiennent PAS encore au projet. « übernehmen » versera leurs
 *  numéros et leur nom dans le projet — jamais automatique (n°34). */
export function baustellenVorschlaegeFuerProjekt({ weeks = [], projekt } = {}) {
  if (!projekt) return [];
  const kKey = clean(projekt.kunde).toLowerCase();
  const gruppe = baustellenRegister({ weeks }).find((g) => clean(g.kunde).toLowerCase() === kKey);
  if (!gruppe) return [];
  const drin = (c) =>
    (c.pnrs || []).some((p) => clean(projekt.pnr).toLowerCase() === clean(p).toLowerCase() && clean(p)) ||
    (c.anrs || []).some((a) => (projekt.anrs || []).map((x) => clean(x).toLowerCase()).includes(clean(a).toLowerCase())) ||
    (c.namen || []).some((n) => (projekt.baustellen || []).map((x) => clean(x).toLowerCase()).includes(clean(n).toLowerCase()));
  return gruppe.eintraege.filter((c) => !drin(c));
}

const imZeitraum = (iso, zeitraum) => {
  if (!zeitraum || (!zeitraum.von && !zeitraum.bis)) return true;
  if (zeitraum.von && iso < String(zeitraum.von).slice(0, 10)) return false;
  if (zeitraum.bis && iso > String(zeitraum.bis).slice(0, 10)) return false;
  return true;
};

/** LE IST — tout ce que le plan sait du projet, classé par période.
 *  Zéro double saisie : weekEinsaetze est la seule source. */
export function projektIst({ weeks = [], projekt, katalogKunde = {} } = {}) {
  const stunden = {};            // code -> h (prestations comptées)
  const material = {};           // name -> menge (du plan, blocs du projet)
  const ausfaelle = [];          // « ça coupe toujours » — chaque Ausfall, candidat
  const ausserhalb = [];         // Einsätze hors Zeitraum
  const kw = new Map(), monat = new Map(), jahr = new Map();
  let schichten = 0, gesamtStunden = 0, verbraucht = 0;

  const periode = (map, key, label) => {
    if (!map.has(key)) map.set(key, { key, label, schichten: 0, stunden: 0, verbraucht: 0, baustellen: new Map() });
    return map.get(key);
  };

  for (const w of weeks || []) {
    if (!w || !w.blocks) continue;
    const bloeckeImProjekt = new Set();
    for (const e of weekEinsaetze(w)) {
      if (!gehoertZuProjekt(projekt, e)) continue;
      const d = dayDate(w.monday, e.tag);
      const iso = d ? isoDay(d) : null;
      const code = fnCode(e.funktion);
      const h = R2((e.net || 0) / 60);
      const istAusfall = /Ausfall/.test((e.wirk && e.wirk.label) || "");
      bloeckeImProjekt.add(e.block);

      if (istAusfall) {
        // n°108 : « quand il y a le Ausfallschicht ça coupe toujours » —
        // TOUJOURS candidate. Le € suit le prix de vente (bezahlt).
        const bezahlt = !!(e.wirk && e.wirk.lohn);
        ausfaelle.push({ id: e.id, datum: iso, baustelle: e.baustelle, name: e.name,
          funktion: e.funktion, stunden: h, bezahlt,
          betrag: bezahlt ? R2(h * preisVon(projekt, katalogKunde, code)) : 0 });
        continue;
      }
      if (!e.wirk || !e.wirk.zaehlt) continue; // storniert/gelöscht : dehors

      schichten++;
      gesamtStunden = R2(gesamtStunden + h);
      if (code) stunden[code] = R2((stunden[code] || 0) + h);
      const eur = R2(h * preisVon(projekt, katalogKunde, code));
      verbraucht = R2(verbraucht + eur);
      if (iso && !imZeitraum(iso, projekt && projekt.zeitraum))
        ausserhalb.push({ id: e.id, datum: iso, baustelle: e.baustelle, name: e.name, stunden: h,
          betrag: eur });

      for (const [map, key, label] of [
        [kw, w.tag, "KW " + w.tag],
        [monat, iso ? iso.slice(0, 7) : "?", iso ? iso.slice(0, 7) : "?"],
        [jahr, iso ? iso.slice(0, 4) : "?", iso ? iso.slice(0, 4) : "?"],
      ]) {
        const p = periode(map, key, label);
        p.schichten++; p.stunden = R2(p.stunden + h); p.verbraucht = R2(p.verbraucht + eur);
        const bKey = `${w.tag}|${e.block}`;
        if (!p.baustellen.has(bKey))
          p.baustellen.set(bKey, { key: bKey, weekTag: w.tag, bi: e.block,
            titel: e.baustelle, anr: e.anr || "", pnr: e.pnr || "" });
      }
    }
    // Matériel : les mouvements PLANIFIÉS des blocs du projet.
    for (const bi of bloeckeImProjekt) {
      const b = w.blocks[bi];
      for (const m of (b && b.mat) || []) {
        const name = clean(m.name); if (!name) continue;
        // AUDIT 06.08 (JOSAN-P1-029) — n°116 « STORNIERT = STORNIERT PARTOUT ».
        // Les Einsätze d'un jour annulé sont bien écartés plus haut
        // (`e.wirk.zaehlt`), mais le MATÉRIEL de ce même jour entrait dans l'Ist
        // du projet — et en ressortait en candidat Nachtrag FACTURABLE. On
        // proposait de facturer au client le matériel d'un chantier qui n'a pas
        // eu lieu.
        const tagStatus = clean((b.days && b.days[m.tag ?? 0] && b.days[m.tag ?? 0].status) || "");
        if (tagStatus === "Storniert") continue;
        // JOSAN-P1-030 — l'unité était ignorée : 400 Meter + 2 Rolle donnaient
        // « 402 » sous une étiquette « Stück » codée en dur, dans un PDF envoyé
        // au client. On agrège désormais par nom ET unité — additionner des
        // mètres et des rouleaux ne donne rien qui existe.
        const einheit = clean(m.einheit) || "";
        const k = einheit ? `${name} ${einheit}` : name;
        material[k] = R2((material[k] || 0) + (+m.menge || 1));
      }
    }
  }

  const fertig = (map) => [...map.values()]
    .map((p) => ({ ...p, baustellen: [...p.baustellen.values()] }))
    .sort((a, b) => String(a.key).localeCompare(String(b.key)));
  return { stunden, material, ausfaelle, ausserhalb, schichten, gesamtStunden, verbraucht,
    perioden: { kw: fertig(kw), monat: fertig(monat), jahr: fertig(jahr) } };
}

/** n°109 : LE IST SE CORRIGE À LA MAIN — « ce qui est dans le Planung
 *  n'est pas toujours ce qui s'est réellement passé sur la Baustelle ».
 *  projekt.istKorrektur = { code: h } : une valeur saisie REMPLACE celle
 *  du plan pour CE code ; champ vidé = retour à l'automatique. Le budget
 *  consommé et les candidats suivent la valeur corrigée. */
export function mitIstKorrektur(ist, projekt, katalogKunde = {}) {
  const korr = (projekt && projekt.istKorrektur) || {};
  const stunden = { ...((ist && ist.stunden) || {}) };
  let korrigiert = false;
  for (const [code, v] of Object.entries(korr))
    if (v !== "" && v != null) { stunden[code] = R2(+v || 0); korrigiert = true; }
  let gesamtStunden = 0, verbraucht = 0;
  for (const [code, h] of Object.entries(stunden)) {
    gesamtStunden = R2(gesamtStunden + h);
    verbraucht = R2(verbraucht + h * preisVon(projekt, katalogKunde, code));
  }
  return { ...ist, stunden, gesamtStunden, verbraucht, korrigiert };
}

/** L'état du budget — global d'abord, le détail vit dans le Soll. */
export function budgetStand(projekt, ist) {
  const gesamt = +((projekt && projekt.budget && projekt.budget.gesamt) || 0);
  const verbraucht = (ist && ist.verbraucht) || 0;
  const quote = gesamt > 0 ? verbraucht / gesamt : null;
  return { gesamt, verbraucht: R2(verbraucht), rest: R2(gesamt - verbraucht), quote,
    stufe: quote == null ? "offen" : quote >= 1 ? "ueber" : quote >= 0.8 ? "warnung" : "ok" };
}

/** LES CANDIDATS — la machine détecte, l'homme décide (règle n°34).
 *  `vorhandene` = les Nachträge déjà erfasst (leur ref bloque le doublon). */
export function nachtragKandidaten({ projekt, ist, katalogKunde = {}, vorhandene = [] } = {}) {
  if (!projekt || !ist) return [];
  const schon = new Set((vorhandene || [])
    .filter((n) => n.projektId === projekt.id && n.status !== "abgelehnt")
    .map((n) => n.ref).filter(Boolean));
  const out = [];
  const mach = (ref, typ, betreff, menge, einheit, betrag, detail) => {
    if (schon.has(ref)) return;
    out.push({ ref, typ, typLabel: NACHTRAG_TYP[typ], betreff, menge: R2(menge), einheit,
      betrag: R2(betrag), detail: detail || "" });
  };

  // 1 · Heures au-delà du Soll, code par code — et fonctions HORS devis.
  const soll = (projekt.sollStunden || {});
  const sollDa = Object.values(soll).some((v) => v !== "" && v != null);
  for (const [code, h] of Object.entries(ist.stunden || {})) {
    const s = soll[code];
    const preis = preisVon(projekt, katalogKunde, code);
    if (s != null && s !== "" && h > +s) {
      mach("st:" + code, "stunden", `Funktion ${code}: ${R2(h)} h geleistet, ${+s} h vereinbart`,
        h - s, "h", (h - s) * preis);
    } else if (sollDa && (s == null || s === "")) {
      mach("ff:" + code, "funktion_fremd", `Funktion ${code} ist nicht im Soll vereinbart`,
        h, "h", h * preis);
    }
  }
  // 2 · Matériel au-delà du prévu.
  const sollMat = new Map((projekt.sollMaterial || []).map((m) => [clean(m.name).toLowerCase(), +m.menge || 0]));
  for (const [k, menge] of Object.entries(ist.material || {})) {
    // JOSAN-P1-030 : la clé porte « nom unité » quand une unité est saisie.
    // Le Soll, lui, reste sans unité (`[{name, menge}]`) — on compare donc par
    // NOM, mais on affiche l'unité RÉELLE au lieu du « Stück » qui était en dur.
    const [name, einheit = ""] = String(k).split(" ");
    const eh = einheit || "Stück";
    const cle = name.toLowerCase() + (einheit ? ":" + einheit.toLowerCase() : "");
    const s = sollMat.get(name.toLowerCase());
    if (s != null && menge > s)
      mach("mat:" + cle, "material", `${name}: ${menge} ${eh} geplant, ${s} vereinbart`, menge - s, eh, 0);
    else if (sollMat.size && s == null)
      mach("matf:" + cle, "material", `${name} ist nicht im Soll vereinbart`, menge, eh, 0);
  }
  // 3 · Hors Zeitraum.
  for (const a of ist.ausserhalb || [])
    mach("zt:" + a.id, "zeitraum", `${a.datum} · ${a.baustelle} · ${a.name} — außerhalb des vereinbarten Zeitraums`,
      a.stunden, "h", a.betrag, a.datum);
  // 4 · Ausfallschichten — « ça coupe toujours ».
  for (const a of ist.ausfaelle || [])
    mach("af:" + a.id, "ausfall",
      `${a.datum || "?"} · ${a.baustelle} · ${a.name} — Ausfallschicht ${a.bezahlt ? "bezahlt" : "unbezahlt"}`,
      a.stunden, "h", a.betrag, a.datum);
  // 5 · Le budget approche du mur.
  const b = budgetStand(projekt, ist);
  if (b.stufe === "ueber")
    mach("bd:100", "budget", `Budget überschritten: ${b.verbraucht} € von ${b.gesamt} €`, 0, "", 0);
  else if (b.stufe === "warnung")
    mach("bd:80", "budget", `80 % des Budgets erreicht: ${b.verbraucht} € von ${b.gesamt} €`, 0, "", 0);

  return out.sort((x, y) => y.betrag - x.betrag);
}

/** Numéro du prochain Nachtrag d'un projet : N-001, N-002 … */
export function naechsteNachtragNr(nachtraege, projektId) {
  const n = (nachtraege || []).filter((x) => x.projektId === projektId).length + 1;
  return "N-" + String(n).padStart(3, "0");
}

/** n°108 + n°111 : LE BAUSTELLEN-REGISTER — classement STRICT.
 *  Deux entrées FUSIONNENT dès qu'elles partagent le même NOM, la même
 *  A-NUMMER ou la même PROJEKT-NR (transitif : A~B par le nom, B~C par
 *  l'A-Nummer → une seule ligne A+B+C). La ligne fusionnée rassemble
 *  TOUS ses numéros, additionne les Schichten, unit les semaines.
 *  Comparaisons insensibles à la casse/espaces. Le plan est la source. */
export function baustellenRegister({ weeks = [] } = {}) {
  const norm = (x) => clean(x).toLowerCase();
  const je = new Map(); // kundeKey -> { label, index: Map(schluessel->cluster), cluster: [] }
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    // n°116 : un Schicht storniert n'existe plus — nulle part, registre compris.
    if (clean(e.status) === "Storniert") continue;
    const kKey = norm(e.kunde) || "—";
    if (!je.has(kKey)) je.set(kKey, { label: clean(e.kunde) || "— ohne Kunde —", index: new Map(), cluster: new Set() });
    const g = je.get(kKey);
    // les clés d'appartenance : nom / A-Nummer / Projekt-Nr
    const keys = [];
    if (norm(e.baustelle)) keys.push("n:" + norm(e.baustelle));
    if (norm(e.anr)) keys.push("a:" + norm(e.anr));
    if (norm(e.pnr)) keys.push("p:" + norm(e.pnr));
    if (!keys.length) keys.push("x:ohne");
    // trouver les clusters existants touchés par CES clés, et les fusionner
    const beruehrt = [...new Set(keys.map((k) => g.index.get(k)).filter(Boolean))];
    let c = beruehrt[0];
    if (!c) {
      c = { namen: new Map(), anrs: new Set(), pnrs: new Set(), shareIds: new Set(),
        saps: new Set(), schichten: 0, wochen: new Set(), schluessel: new Set() };
      g.cluster.add(c);
    }
    for (const alt of beruehrt.slice(1)) {           // fusion transitive
      for (const [n, z] of alt.namen) c.namen.set(n, (c.namen.get(n) || 0) + z);
      for (const s of ["anrs", "pnrs", "shareIds", "saps", "wochen", "schluessel"])
        for (const v of alt[s]) c[s].add(v);
      c.schichten += alt.schichten;
      g.cluster.delete(alt);
      for (const k of alt.schluessel) g.index.set(k, c);
    }
    // absorber l'entrée courante
    const name = clean(e.baustelle) || "—";
    c.namen.set(name, (c.namen.get(name) || 0) + 1);
    if (clean(e.anr)) c.anrs.add(clean(e.anr));
    if (clean(e.pnr)) c.pnrs.add(clean(e.pnr));
    if (clean(e.shareId)) c.shareIds.add(clean(e.shareId));
    if (clean(e.sap)) c.saps.add(clean(e.sap));
    c.schichten++; c.wochen.add(w.tag);
    for (const k of keys) { c.schluessel.add(k); g.index.set(k, c); }
  }
  return [...je.values()].map((g) => ({
    kunde: g.label,
    eintraege: [...g.cluster].map((c) => ({
      // le nom le plus fréquent porte la ligne ; les variantes restent visibles
      baustelle: [...c.namen.entries()].sort((a, b) => b[1] - a[1])[0][0],
      namen: [...c.namen.keys()],
      anrs: [...c.anrs].sort(), pnrs: [...c.pnrs].sort(),
      shareIds: [...c.shareIds].sort(), saps: [...c.saps].sort(),
      schichten: c.schichten, wochen: [...c.wochen].sort(),
    })).sort((a, b) => (b.schichten - a.schichten) || a.baustelle.localeCompare(b.baustelle)),
  })).sort((a, b) => a.kunde.localeCompare(b.kunde));
}

/** Les numéros (pnr/anr) vus dans le plan SANS projet — l'écran propose
 *  d'en créer un (Vorschlag, jamais automatique — n°34). */
export function unbekannteNummern({ weeks = [], projekte = [] } = {}) {
  const bekanntPnr = new Set((projekte || []).map((p) => clean(p.pnr).toLowerCase()).filter(Boolean));
  const bekanntAnr = new Set((projekte || []).flatMap((p) => p.anrs || []).map((a) => clean(a).toLowerCase()));
  const funde = new Map(); // pnr|anr -> {pnr, anr, kunde, baustelle}
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    const pnr = clean(e.pnr), anr = clean(e.anr);
    if (pnr && !bekanntPnr.has(pnr.toLowerCase())) {
      if (!funde.has("p:" + pnr.toLowerCase()))
        funde.set("p:" + pnr.toLowerCase(), { pnr, anr, kunde: e.kunde || "", baustelle: e.baustelle });
    } else if (!pnr && anr && !bekanntAnr.has(anr.toLowerCase())) {
      if (!funde.has("a:" + anr.toLowerCase()))
        funde.set("a:" + anr.toLowerCase(), { pnr: "", anr, kunde: e.kunde || "", baustelle: e.baustelle });
    }
  }
  return [...funde.values()];
}
