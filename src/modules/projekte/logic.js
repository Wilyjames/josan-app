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
 *  sinon par A-Nummer (la liste du projet). Jamais par Kunde seul. */
export function gehoertZuProjekt(projekt, e) {
  if (!projekt || !e) return false;
  const pnr = clean(projekt.pnr).toLowerCase();
  if (pnr && clean(e.pnr).toLowerCase() === pnr) return true;
  const anrs = (projekt.anrs || []).map((a) => clean(a).toLowerCase()).filter(Boolean);
  return !!(anrs.length && anrs.includes(clean(e.anr).toLowerCase()));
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
        material[name] = R2((material[name] || 0) + (+m.menge || 1));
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
  for (const [name, menge] of Object.entries(ist.material || {})) {
    const s = sollMat.get(name.toLowerCase());
    if (s != null && menge > s)
      mach("mat:" + name.toLowerCase(), "material", `${name}: ${menge} geplant, ${s} vereinbart`, menge - s, "Stück", 0);
    else if (sollMat.size && s == null)
      mach("matf:" + name.toLowerCase(), "material", `${name} ist nicht im Soll vereinbart`, menge, "Stück", 0);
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

/** n°108 : LE BAUSTELLEN-REGISTER — toutes les Baustellen du plan,
 *  classées Kunde → Projekt-Nr → A-Nummer (avec Share-ID/SAP quand le
 *  jour les porte). Chaque entrée compte ses Schichten et ses semaines.
 *  Zéro double saisie : le plan est la seule source. */
export function baustellenRegister({ weeks = [] } = {}) {
  const je = new Map(); // kunde -> Map(schluessel -> eintrag)
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    const kunde = clean(e.kunde) || "— ohne Kunde —";
    const schluessel = [clean(e.baustelle), clean(e.pnr), clean(e.anr)].join("|").toLowerCase();
    if (!je.has(kunde)) je.set(kunde, new Map());
    const gruppe = je.get(kunde);
    if (!gruppe.has(schluessel))
      gruppe.set(schluessel, { baustelle: clean(e.baustelle) || "—", pnr: clean(e.pnr),
        anr: clean(e.anr), shareId: clean(e.shareId), sap: clean(e.sap),
        schichten: 0, wochen: new Set() });
    const g = gruppe.get(schluessel);
    g.schichten++; g.wochen.add(w.tag);
    if (!g.shareId && e.shareId) g.shareId = clean(e.shareId);
    if (!g.sap && e.sap) g.sap = clean(e.sap);
    if (!g.pnr && e.pnr) g.pnr = clean(e.pnr);
  }
  return [...je.entries()].map(([kunde, gruppe]) => ({
    kunde,
    eintraege: [...gruppe.values()]
      .map((g) => ({ ...g, wochen: [...g.wochen].sort() }))
      .sort((a, b) => (b.schichten - a.schichten) || a.baustelle.localeCompare(b.baustelle)),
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
