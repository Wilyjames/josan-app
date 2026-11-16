// ============================================================
//  PROJEKTIERUNG · LA LISTE DE CONTRÔLE DU VORDRUCK, ÉVALUÉE (calcul pur)
//
//  Entrée : le plan lu et corrigé (`modell`, siplaModell.js), le résultat
//  calculé (`plan`, logic.js), les cases du Prüfer (`optionen.pruefliste`).
//  Sortie : chaque point du catalogue (prueflisteKatalog.js) avec son état,
//  sa preuve (la valeur trouvée), les compteurs par section et la liste de ce
//  qui bloque la Prüfung.
//
//  Trois principes :
//    · ce que le module contrôle DÉJÀ n'est pas refait : le point regarde si
//      l'alerte (son code) est sortie dans `plan.hinweise` ;
//    · ce que le lecteur ne lit pas (signatures, cases « Ausschlusskriterium »,
//      limites de la Betriebsstelle) n'est jamais supposé : le point est « à
//      cocher par le Prüfer » et reste ouvert tant qu'il n'est pas coché ;
//    · une case cochée vaut pour LA PREUVE vue ce jour-là : si la valeur
//      change, l'acquittement d'un écart tombe.
//
//  Forme de `optionen.pruefliste` :
//    { punkte: { [id]: { ok: true, wer: "Nom", wann: "ISO", bemerkung?: "…", beleg?: "…" } } }
// ============================================================
import { ABSCHNITTE, MODUS, PRUEFPUNKTE, SCHWERE, ZUSTAND_PUNKT } from "./prueflisteKatalog.js";
import { entscheidung } from "./regeln.js";

const Z = ZUSTAND_PUNKT;
/** Les codes rendus dans `hinweise` (phrases dans hinweisTextPruefliste.js). */
export const PRUEFLISTE_CODE = Object.freeze({
  ABWEICHUNG_SPERREND: "pruefliste_abweichung_sperrend",
  ABWEICHUNG: "pruefliste_abweichung",
  ANGABE_FEHLT_SPERREND: "pruefliste_angabe_fehlt_sperrend",
  ANGABE_FEHLT: "pruefliste_angabe_fehlt",
  PRUEFER_OFFEN: "pruefliste_pruefer_offen",
  NICHT_GELESEN: "pruefliste_nicht_gelesen",
});

const ok = (beleg = null) => ({ zustand: Z.ERFUELLT, beleg });
const offen = (beleg = null) => ({ zustand: Z.OFFEN, beleg });
const nz = (beleg = null) => ({ zustand: Z.NICHT_ZUTREFFEND, beleg });
const abw = (beleg = null) => ({ zustand: Z.ABWEICHUNG, beleg });

const leer = (t) => t == null || String(t).trim() === "";
const entfaellt = (t) => leer(t) || /^(entfällt|entfaellt|-+|—|keine?)\.?$/i.test(String(t).trim());
const glatt = (t) => String(t ?? "").replace(/\s+/g, " ").trim();
const kurz = (t, n = 80) => { const s = glatt(t); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };
const km = (x) => (typeof x === "number" && Number.isFinite(x) ? x.toFixed(3).replace(".", ",") : "—");
const schluessel = (g) => `${g.art}${g.nr}`;
const zahlVon = (x) => {
  if (typeof x === "number") return Number.isFinite(x) ? x : null;
  if (typeof x !== "string") return null;
  const t = x.trim().replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
};

/** « 09.03.2026 » (+ « 08:00 ») → nombre comparable aaaammjjhhmm ; sinon null. */
export function zeitZahl(datum, uhrzeit) {
  const d = String(datum || "").match(/^(\d\d)\.(\d\d)\.(\d{4})$/);
  if (!d) return null;
  const u = String(uhrzeit || "").match(/^(\d\d):(\d\d)$/);
  return Number(`${d[3]}${d[2]}${d[1]}${u ? u[1] + u[2] : "0000"}`);
}

/** Le contexte d'une évaluation : tout ce que les points lisent, défendu. */
function kontext(modell, plan, haus) {
  const m = modell || {};
  const gleise = Array.isArray(m.gleise) ? m.gleise : [];
  const hinweise = (plan && Array.isArray(plan.hinweise) ? plan.hinweise : Array.isArray(m.hinweise) ? m.hinweise : []);
  const verfahren = {};
  for (const g of gleise) {
    const r = plan && Array.isArray(plan.rechnungen) ? plan.rechnungen.find((x) => x.gleis === schluessel(g)) : null;
    const e = r && (r.verfahren || r.fehler) ? r : entscheidung(g.art, g.massnahme, g.unter);
    verfahren[schluessel(g)] = e.fehler ? null : e;
  }
  const v = (g) => verfahren[schluessel(g)];
  return {
    m, plan: plan || null, haus: haus || {}, gleise, hinweise, v,
    kopf: m.kopf || {}, a1: Array.isArray(m.abschnitte1) ? m.abschnitte1 : [], texte: m.texte || {},
    a3: m.abschnitt3 || null, p3: (plan && plan.abschnitt3) || null,
    blaetter: plan && Array.isArray(plan.blaetter) ? plan.blaetter : [],
    gesperrt: (g) => { const e = v(g); return Boolean(e && (e.verfahren === "sperrung" || e.verfahren === "sperrung_fahrten_20")); },
    gewarnt: (g) => { const e = v(g); return Boolean(e && e.warnung); },
    mitWarnsystem: () => (plan && Array.isArray(plan.blaetter) ? plan.blaetter.some((b) => b.blattArt === "warnsystem") : gleise.some((g) => { const e = v(g); return e && e.blatt === "warnsystem"; })),
  };
}

const bezug = (h) => h.gleis || h.abschnitt || h.name || h.maschine || (h.km != null ? `km ${km(h.km)}` : "");
/** Les alertes déjà rendues par le module pour ce point. */
const alarmeVon = (k, punkt) => k.hinweise.filter((h) => punkt.bereits.includes(h.code));
const meldungText = (liste) => [...new Set(liste.map((h) => (bezug(h) ? `${h.code} (${bezug(h)})` : h.code)))].join("; ");

/** Pour chaque Abschnitt 1 : la valeur doit être là. */
const jeA1 = (k, lesen, wort) => {
  if (!k.a1.length) return offen("Abschnitt 1 fehlt");
  const werte = k.a1.map(lesen);
  return werte.some(leer) ? offen(`${wort} fehlt`) : ok(werte.map((w) => kurz(w, 60)).join(" | "));
};
/** Pour chaque voie : la liste de celles où `fehlt` est vrai. */
const jeGleis = (k, liste, fehlt, zeigen) => {
  if (!liste.length) return nz("kein Gleis betroffen");
  const ohne = liste.filter(fehlt).map(schluessel);
  return ohne.length ? offen(`fehlt für ${ohne.join(", ")}`) : ok(liste.map((g) => `${schluessel(g)}: ${zeigen(g)}`).join("; "));
};
/** Deux textes égaux, aux blancs près. */
const gleicherText = (a, b) => glatt(a).toLowerCase() === glatt(b).toLowerCase();

const REIHEN_31 = ["sperrung", "festeAbsperrung", "raeumzeit", "zuschlag", "frist", "annaeherungsstrecke", "signal", "arbeitsunterbrechung"];
/** Une cellule du tableau 3.1, ramenée à une valeur comparable. */
function zelle31(wert) {
  if (wert == null) return "";
  const z = zahlVon(wert);
  if (z != null) return String(z);
  const t = glatt(wert).toLowerCase();
  if (t === "" || /^(-+|—|gestrichen)$/.test(t)) return "";
  if (/^ja\b/.test(t)) return "ja";
  if (/^nein\b/.test(t)) return "nein";
  return t.replace("entfaellt", "entfällt");
}

/**
 * Le tableau 3.1 lu au plan contre le tableau calculé.
 * @returns {{verglichen:number, abweichungen:Array<{gleis:string, reihe:string, plan:string, modul:string}>}}
 */
export function tabelle31Abgleich(gelesen, berechnet) {
  const aus = { verglichen: 0, abweichungen: [] };
  for (const s of Array.isArray(berechnet) ? berechnet : []) {
    const sp = gelesen && gelesen[s.gleis];
    if (!sp || s.fehler) continue;
    for (const reihe of REIHEN_31) {
      const a = zelle31(sp[reihe]);
      // Une case vide au plan n'est pas un écart : elle n'est pas remplie.
      if (a === "") continue;
      const b = zelle31(s[reihe]);
      aus.verglichen += 1;
      // « gestrichen » (case barrée) se lit comme vide ou comme « Nein ».
      if (a !== b && !(b === "" && a === "nein" && s[reihe] === "gestrichen")) aus.abweichungen.push({ gleis: s.gleis, reihe, plan: String(sp[reihe]), modul: s[reihe] == null ? "leer" : String(s[reihe]) });
    }
  }
  return aus;
}

/** Les évaluations, par nom (`pruefung` du catalogue). Chacune rend { zustand, beleg }. */
const PRUEFUNG = {
  immer: () => ({ zutreffend: true, beleg: null }),
  nurCodes: (k) => (k.plan ? ok(null) : offen("Plan nicht berechnet")),

  kopfNummer: (k) => (leer(k.kopf.nummer) ? offen("keine Nummer gelesen") : ok(k.kopf.nummer)),
  kopfBetra: (k) => (leer(k.kopf.betra) ? offen("keine Betra-Nummer eingetragen") : ok(k.kopf.betra)),
  kopfGueltigkeit: (k) => {
    const a = k.kopf.inKraft;
    const b = k.kopf.ausserKraft;
    if (!a || !b) return offen(`In Kraft: ${a ? a.datum : "fehlt"}, Außer Kraft: ${b ? b.datum : "fehlt"}`);
    const text = `${a.datum} ${a.uhrzeit} bis ${b.datum} ${b.uhrzeit}`;
    const za = zeitZahl(a.datum, a.uhrzeit);
    const zb = zeitZahl(b.datum, b.uhrzeit);
    if (za == null || zb == null) return offen(text);
    return za < zb ? ok(text) : abw(text);
  },
  kopfEingang: (k) => {
    const e = zeitZahl(k.kopf.eingang);
    const a = k.kopf.inKraft && zeitZahl(k.kopf.inKraft.datum);
    if (e == null || a == null) return nz("Eingangsdatum oder Beginn nicht gelesen");
    const text = `Eingang ${k.kopf.eingang}, in Kraft ab ${k.kopf.inKraft.datum}`;
    return e <= a ? ok(text) : abw(text);
  },
  gueltigkeitDauer: (k) => {
    const a = k.kopf.inKraft && zeitZahl(k.kopf.inKraft.datum);
    const b = k.kopf.ausserKraft && zeitZahl(k.kopf.ausserKraft.datum);
    const tage = k.a1.flatMap((x) => [...String(x.dauer || "").matchAll(/\b(\d\d\.\d\d\.\d{4})\b/g)].map((m) => m[1]));
    if (a == null || b == null) return offen("Gültigkeit nicht gelesen");
    if (!tage.length) return offen("kein Datum in 1.4 gelesen");
    const ausser = [...new Set(tage)].filter((t) => { const z = zeitZahl(t); return z < a || z > b; });
    const text = `1.4: ${[...new Set(tage)].join(", ")}; gültig ${k.kopf.inKraft.datum} bis ${k.kopf.ausserKraft.datum}`;
    return ausser.length ? abw(`${text}; außerhalb: ${ausser.join(", ")}`) : ok(text);
  },

  a1Vorhanden: (k) => (k.a1.length ? ok(`${k.a1.length} Abschnitt(e) 1`) : offen("Abschnitt 1 fehlt")),
  a1Arbeiten: (k) => jeA1(k, (a) => a.arbeiten, "Art der Arbeiten"),
  a1Ort: (k) => {
    if (!k.a1.length) return offen("Abschnitt 1 fehlt");
    const teile = k.a1.map((a) => (!a.ort ? null : a.ort === "bahnhof" ? (leer(a.betriebsstelle) ? null : `Bahnhof ${kurz(a.betriebsstelle, 40)}`) : (leer(a.strecke) ? null : `Freie Strecke ${kurz(a.strecke, 40)}`)));
    return teile.includes(null) ? offen("Ort oder Betriebsstelle/Strecke fehlt") : ok(teile.join(" | "));
  },
  a1Km: (k) => {
    if (!k.a1.length) return offen("Abschnitt 1 fehlt");
    const text = k.a1.map((a) => `von km ${km(a.kmVon)} bis km ${km(a.kmBis)}`).join(" | ");
    if (k.a1.some((a) => a.kmVon == null || a.kmBis == null)) return offen(text);
    // Un chantier ponctuel d'un seul point peut avoir von = bis.
    return k.a1.some((a) => a.kmVon > a.kmBis || (a.kmVon === a.kmBis && a.art !== "punktuell")) ? abw(text) : ok(text);
  },
  a1KmBetriebsstelle: (k) => ({ zutreffend: k.a1.length > 0, beleg: k.a1.map((a) => `${kurz(a.betriebsstelle || a.strecke || "ohne Angabe", 40)}: km ${km(a.kmVon)} bis ${km(a.kmBis)}`).join(" | ") || null }),
  a1KmGleise: (k) => {
    const mitKm = k.a1.filter((a) => a.kmVon != null && a.kmBis != null);
    const gl = k.gleise.filter((g) => g.kmVon != null && g.kmBis != null);
    if (!mitKm.length || !gl.length) return nz("keine vergleichbaren Kilometerangaben");
    const u = Math.min(...mitKm.map((a) => Math.min(a.kmVon, a.kmBis)));
    const o = Math.max(...mitKm.map((a) => Math.max(a.kmVon, a.kmBis)));
    // Une voie voisine peut ne longer qu'une partie du chantier ; la voie de
    // travail doit le couvrir, et aucune voie ne doit en être détachée.
    const daneben = gl.filter((g) => {
      const gu = Math.min(g.kmVon, g.kmBis);
      const go = Math.max(g.kmVon, g.kmBis);
      return g.art === "agl" ? gu > u + 1e-9 || go < o - 1e-9 : go < u - 1e-9 || gu > o + 1e-9;
    });
    const text = `Arbeitsstelle km ${km(u)} bis ${km(o)}; ${gl.map((g) => `${schluessel(g)} km ${km(g.kmVon)} bis ${km(g.kmBis)}`).join("; ")}`;
    return daneben.length ? abw(`${text}; nicht gedeckt: ${daneben.map(schluessel).join(", ")}`) : ok(text);
  },
  a1Art: (k) => {
    if (!k.a1.length) return offen("Abschnitt 1 fehlt");
    if (k.a1.some((a) => !a.art)) return offen("Art der Arbeitsstelle nicht angekreuzt");
    if (k.a1.some((a) => a.art === "punktuell" && !(a.punkte || []).length)) return offen("punktuelle Arbeitsstelle ohne Arbeitsort");
    return ok(k.a1.map((a) => `${a.art}${a.laengeM != null ? ` ${String(a.laengeM).replace(".", ",")} m` : ""}${a.art === "punktuell" ? ` (${a.punkte.length} Arbeitsorte)` : ""}`).join(" | "));
  },
  a1Dauer: (k) => jeA1(k, (a) => a.dauer, "Dauer der Arbeiten"),
  a1Beschaeftigte: (k) => jeA1(k, (a) => a.beschaeftigte, "Zahl der Beschäftigten"),
  a1Raeumzeit: (k) => jeA1(k, (a) => a.raeumzeitText, "Räumzeit"),

  gleisOderKeins: (k) => {
    const n = k.gleise.filter((g) => g.art === "agl").length;
    if (n && k.m.keinArbeitsgleis) return abw(`${n} Arbeitsgleis(e) und zugleich „kein Arbeitsgleis vorhanden“`);
    if (n) return ok(`${n} Arbeitsgleis(e)`);
    return k.m.keinArbeitsgleis ? ok("kein Arbeitsgleis vorhanden") : offen("weder Arbeitsgleis noch Erklärung");
  },
  nachbarOderKeins: (k) => {
    const n = k.gleise.filter((g) => g.art === "ngl").length;
    if (n && k.m.keinNachbargleis) return abw(`${n} Nachbargleis(e) und zugleich „kein Nachbargleis vorhanden“`);
    if (n) return ok(`${n} Nachbargleis(e)`);
    return k.m.keinNachbargleis ? ok("kein Nachbargleis vorhanden") : offen("weder Nachbargleis noch Erklärung");
  },
  // La mesure 1 est la plus haute des deux listes ; toute mesure plus basse
  // demande que les mesures au-dessus soient exclues, case par case.
  rangfolge: (k) => {
    const tiefer = k.gleise.filter((g) => typeof g.massnahme === "number" && g.massnahme > 1);
    return { zutreffend: tiefer.length > 0, beleg: tiefer.length ? tiefer.map((g) => `${schluessel(g)}: Maßnahme ${g.massnahme}, auszuschließen ${g.massnahme === 2 ? "1" : `1 bis ${g.massnahme - 1}`}`).join("; ") : "überall die ranghöchste Maßnahme" };
  },
  gesperrtNachbar: (k) => {
    const zu = k.gleise.filter(k.gesperrt);
    if (!zu.length) return nz("kein gesperrtes Gleis");
    const widerspruch = zu.filter((g) => g.unter && g.unter.warnungAtwsSipo);
    const nachbarn = k.gleise.filter((g) => g.art === "ngl");
    const ohne = nachbarn.filter((g) => !k.v(g));
    const text = `gesperrt: ${zu.map(schluessel).join(", ")}; Nachbargleise: ${nachbarn.length ? nachbarn.map((g) => `${schluessel(g)} Maßnahme ${g.massnahme ?? "—"}`).join(", ") : k.m.keinNachbargleis ? "keine vorhanden" : "keine beschrieben"}`;
    if (widerspruch.length) return abw(`${text}; Warnung im gesperrten Gleis angekreuzt: ${widerspruch.map(schluessel).join(", ")}`);
    if (ohne.length) return offen(`${text}; ohne Maßnahme: ${ohne.map(schluessel).join(", ")}`);
    if (!nachbarn.length && !k.m.keinNachbargleis && zu.some((g) => g.art === "agl")) return offen(text);
    return ok(text);
  },
  sicherungsunternehmen: (k) => (leer(k.m.sicherungsunternehmen) ? offen("kein Unternehmen gelesen") : ok(kurz(k.m.sicherungsunternehmen))),
  vzulJeGleis: (k) => jeGleis(k, k.gleise, (g) => g.vZulKmh == null, (g) => `${g.vZulKmh} km/h`),
  fahrtenJeGleis: (k) => jeGleis(k, k.gleise, (g) => g.fahrten == null, (g) => (g.fahrten ? "Ja" : "Nein")),
  vJeOffenesGleis: (k) => jeGleis(k, k.gleise.filter((g) => !k.gesperrt(g) && g.fahrten !== false), (g) => !(g.vArbeitKmh > 0), (g) => `${g.vArbeitKmh} km/h`),
  gesperrtFahrten: (k) => {
    const zu = k.gleise.filter((g) => k.v(g) && k.v(g).verfahren === "sperrung");
    if (!zu.length) return nz("kein Gleis ohne Fahrten gesperrt");
    const falsch = zu.filter((g) => g.fahrten === true || g.vArbeitKmh > 0);
    const text = zu.map((g) => `${schluessel(g)}: Fahrten ${g.fahrten == null ? "—" : g.fahrten ? "Ja" : "Nein"}, ${g.vArbeitKmh ?? "—"} km/h`).join("; ");
    return falsch.length ? abw(text) : ok(text);
  },
  text210: (k) => (entfaellt(k.texte["2.10"]) ? offen("2.10 leer") : ok(kurz(k.texte["2.10"]))),
  text211: (k) => (leer(k.texte["2.11"]) ? offen("2.11 leer") : ok(kurz(k.texte["2.11"]))),
  text212: (k) => (leer(k.texte["2.12"]) ? offen("2.12 leer") : ok(kurz(k.texte["2.12"]))),
  text213: (k) => {
    const mit = k.gleise.filter((g) => g.unter && g.unter.besondere);
    if (!mit.length) return nz("keine besondere Sicherungsmaßnahme angekreuzt");
    return entfaellt(k.texte["2.13"]) ? offen(`angekreuzt für ${mit.map(schluessel).join(", ")}, 2.13 leer`) : ok(kurz(k.texte["2.13"]));
  },
  text214: (k) => {
    const mit = k.gleise.filter((g) => g.zusatzIn214);
    if (!mit.length) return nz("kein Verweis auf 2.14 angekreuzt");
    return entfaellt(k.texte["2.14"]) ? offen(`Verweis für ${mit.map(schluessel).join(", ")}, 2.14 leer`) : ok(kurz(k.texte["2.14"]));
  },
  text215: (k) => {
    const mit = k.gleise.filter((g) => { const e = k.v(g); return e && String(e.verfahren).startsWith("feste_absperrung") && g.vArbeitKmh > 120 && g.vArbeitKmh <= 160; });
    if (!mit.length) return nz("keine Feste Absperrung zwischen 121 und 160 km/h");
    return entfaellt(k.texte["2.15"]) ? offen(`${mit.map((g) => `${schluessel(g)} ${g.vArbeitKmh} km/h`).join(", ")}, 2.15 leer`) : ok(kurz(k.texte["2.15"]));
  },
  text216: (k) => (entfaellt(k.texte["2.16"]) ? nz("2.16 ohne Angabe") : ok(kurz(k.texte["2.16"]))),

  tabelleRechenbar: (k) => {
    if (!k.plan || !Array.isArray(k.plan.tabelle31)) return offen("Plan nicht berechnet");
    const ohne = k.plan.tabelle31.filter((s) => s.fehler);
    return ohne.length ? offen(ohne.map((s) => `${s.gleis}: ${s.fehler}`).join("; ")) : ok(`${k.plan.tabelle31.length} Spalte(n) berechnet`);
  },
  annaeherungJeWarngleis: (k) => {
    if (!k.plan || !Array.isArray(k.plan.tabelle31)) return offen("Plan nicht berechnet");
    const warn = k.plan.tabelle31.filter((s) => !s.fehler && s.signal === "Ja");
    if (!warn.length) return nz("kein gewarntes Gleis");
    const ohne = warn.filter((s) => !(s.frist > 0) || !(s.annaeherungsstrecke > 0));
    const text = warn.map((s) => `${s.gleis}: ${s.frist} s, ${s.annaeherungsstrecke} m`).join("; ");
    return ohne.length ? offen(text) : ok(text);
  },
  tabelleAbgleich: (k) => {
    if (!k.m.tabelle31 || !Object.keys(k.m.tabelle31).length) return nz("im gelesenen Plan ist die Tabelle 3.1 nicht ausgefüllt");
    if (!k.plan || !Array.isArray(k.plan.tabelle31)) return offen("Plan nicht berechnet");
    const r = tabelle31Abgleich(k.m.tabelle31, k.plan.tabelle31);
    if (!r.verglichen) return nz("keine ausgefüllte Zelle in der Tabelle 3.1 des Plans");
    return r.abweichungen.length
      ? abw(r.abweichungen.map((a) => `${a.gleis} ${a.reihe}: Plan ${a.plan}, Modul ${a.modul}`).join("; "))
      : ok(`${r.verglichen} Werte verglichen, keine Abweichung`);
  },
  nebenDemGleis: (k) => {
    if (!k.a3) return nz("Abschnitt 3 im gelesenen Plan nicht ausgefüllt");
    const a = k.a1.some((x) => x.nebenDemGleis);
    const text = `1.3: ${a ? "angekreuzt" : "nicht angekreuzt"}; Abschnitt 3: ${k.a3.nebenDemGleis ? "angekreuzt" : "nicht angekreuzt"}`;
    return a === Boolean(k.a3.nebenDemGleis) ? ok(text) : abw(text);
  },
  text32: (k) => {
    const mit = k.gleise.filter((g) => g.unter && g.unter.warngeberAufMaschinen);
    if (!mit.length) return nz("keine zusätzlichen Warnsignalgeber auf Fahrzeugen angekreuzt");
    const wert = k.a3 && k.a3["3.2"];
    return entfaellt(wert) ? offen(`angekreuzt für ${mit.map(schluessel).join(", ")}, 3.2 ohne Fahrzeuge`) : ok(kurz(wert));
  },
  text34: (k) => {
    const soll = k.texte["2.10"];
    const ist = (k.a3 && k.a3["3.4"]) || (k.p3 && k.p3["3.4"]);
    if (leer(ist)) return offen("3.4 leer");
    if (k.a3 && !leer(k.a3["3.4"]) && !leer(soll) && !gleicherText(k.a3["3.4"], soll)) return abw(`3.4: ${kurz(k.a3["3.4"], 50)}; 2.10: ${kurz(soll, 50)}`);
    return ok(kurz(ist));
  },
  text35: (k) => {
    const gelesen = k.a3 && k.a3["3.5"];
    if (!k.mitWarnsystem()) return entfaellt(gelesen) ? nz("kein Warnsystem gefordert") : abw(`kein Warnsystem gefordert, 3.5 im Plan: ${kurz(gelesen, 50)}`);
    if (!k.plan) return offen("Plan nicht berechnet");
    if (!k.blaetter.some((b) => b.blattArt === "warnsystem")) return offen("kein Blatt für das Warnsystem berechnet");
    if (k.a3 && !leer(gelesen) && entfaellt(gelesen)) return abw(`Warnsystem gefordert, 3.5 im Plan: ${kurz(gelesen, 50)}`);
    return leer(k.p3 && k.p3["3.5"]) ? offen("3.5 leer") : ok(`${kurz((k.a3 && gelesen) || k.p3["3.5"], 50)}; ${k.blaetter.length} Blatt/Blätter`);
  },
  text36: (k) => {
    if (!k.mitWarnsystem()) return nz("kein Warnsystem gefordert");
    if (!k.plan) return offen("Plan nicht berechnet");
    const wert = k.p3 && k.p3["3.6"];
    return leer(wert) ? offen("3.6 leer: Kennzeichnung der Warnbereichsgrenzen fehlt") : ok(kurz(wert));
  },
  text37: (k) => {
    const asp = k.gleise.filter((g) => { const e = k.v(g); return e && e.verfahren === "absperrposten"; });
    if (!asp.length) return nz("kein Absperrposten gewählt");
    const wert = (k.a3 && k.a3["3.7"]) || (k.p3 && k.p3["3.7"]);
    return leer(wert) ? offen(`Absperrposten für ${asp.map(schluessel).join(", ")}, 3.7 leer`) : ok(kurz(wert));
  },
  text38: (k) => {
    const soll = k.texte["2.11"];
    const ist = k.p3 && k.p3["3.8"];
    if (leer(soll) && leer(ist)) return offen("2.11 und 3.8 leer");
    if (!gleicherText(ist, soll)) return abw(`3.8: ${kurz(ist, 50) || "leer"}; 2.11: ${kurz(soll, 50) || "leer"}`);
    return ok(kurz(ist));
  },

  anlageProjektierung: (k) => {
    const noetig = k.plan ? k.plan.projektierungNoetig === true : k.gleise.some((g) => { const e = k.v(g); return e && e.projektierung; });
    if (!noetig) return nz("weder Warnsystem noch Sicherungsposten gewählt");
    if (!k.plan) return offen("Plan nicht berechnet");
    if (!k.blaetter.length) return offen("kein Blatt berechnet");
    return leer(k.p3 && k.p3.anlagen) ? offen("Feld „Anlagen“ leer") : ok(`${k.blaetter.length} Blatt/Blätter; Anlagen: ${kurz(k.p3.anlagen, 50)}`);
  },
  anlageSkizze: (k) => {
    const liste = Array.isArray(k.m.anlagen) ? k.m.anlagen : [];
    const zu1 = liste.filter((a) => a.zu === "Abschnitt 1");
    if (zu1.length) return ok(`Anlage zu Abschnitt 1 auf Seite ${zu1.map((a) => a.seite).join(", ")}`);
    return offen(liste.length ? `${liste.length} Anlage(n), keine zu Abschnitt 1` : "keine Anlage im gelesenen Plan");
  },
  anlageFesteAbsperrung: (k) => {
    const fa = k.gleise.filter((g) => { const e = k.v(g); return e && String(e.verfahren).startsWith("feste_absperrung"); });
    if (!fa.length) return nz("keine Feste Absperrung gewählt");
    if (!k.plan) return offen("Plan nicht berechnet");
    const liste = Array.isArray(k.plan.festeAbsperrungen) ? k.plan.festeAbsperrungen : [];
    const ohne = fa.filter((g) => { const f = liste.find((x) => x.gleis === schluessel(g)); return !f || f.fehler; });
    return ohne.length ? offen(`nicht berechnet für ${ohne.map(schluessel).join(", ")}`) : ok(`berechnet für ${fa.map(schluessel).join(", ")}`);
  },
  anlage3: (k) => ({ zutreffend: Boolean(k.p3 && k.p3.anlage3), beleg: k.p3 && k.p3.anlage3 ? `2.12: ${kurz(k.texte["2.12"], 60)}` : "keine Ausschaltung von ATWS-Ketten" }),
  anlagenGenannt: (k) => {
    const genannt = (k.a3 && k.a3.anlagen) || (k.p3 && k.p3.anlagen) || "";
    const seiten = Array.isArray(k.m.anlagen) ? k.m.anlagen.length : 0;
    return { zutreffend: !leer(genannt) || seiten > 0, beleg: `genannt: ${kurz(genannt, 50) || "nichts"}; ${seiten} Anlagenseite(n) im gelesenen Plan` };
  },
};

/** Une case du Prüfer, lue avec méfiance. */
function eintragVon(pruefliste, id) {
  const e = pruefliste && pruefliste.punkte && typeof pruefliste.punkte === "object" ? pruefliste.punkte[id] : null;
  return e && typeof e === "object" && e.ok === true && !leer(e.wer) ? e : null;
}

function punktAuswerten(punkt, k, pruefliste) {
  const eintrag = eintragVon(pruefliste, punkt.id);
  const basis = { ...punkt, bereits: [...punkt.bereits], verweis: [...punkt.verweis], erwaehnt: [...new Set(k.hinweise.filter((h) => punkt.verweis.includes(h.code)).map((h) => h.code))], alarmCodes: [], quittiert: false, wer: null, wann: null, bemerkung: (pruefliste && pruefliste.punkte && pruefliste.punkte[punkt.id] && pruefliste.punkte[punkt.id].bemerkung) || null };
  const mitEintrag = (r) => ({ ...basis, ...r, wer: eintrag ? eintrag.wer : null, wann: eintrag ? eintrag.wann || null : null });
  const fn = PRUEFUNG[punkt.pruefung];
  if (!fn) return mitEintrag({ zustand: Z.OFFEN, beleg: null, blockiert: punkt.schwere !== SCHWERE.INFO });

  if (punkt.modus === MODUS.PRUEFER) {
    const r = fn(k);
    if (!r.zutreffend) return { ...basis, zustand: Z.NICHT_ZUTREFFEND, beleg: r.beleg, blockiert: false };
    const erledigt = Boolean(eintrag);
    return mitEintrag({ zustand: erledigt ? Z.ERFUELLT : Z.OFFEN, beleg: r.beleg, quittiert: erledigt, blockiert: !erledigt && punkt.schwere !== SCHWERE.INFO });
  }

  let r = fn(k);
  const alarme = alarmeVon(k, punkt);
  // Une alerte déjà rendue par le module fait l'écart, quelle que soit la valeur lue.
  if (alarme.length) r = abw([r.beleg, meldungText(alarme)].filter(Boolean).join("; "));
  const schlecht = r.zustand === Z.OFFEN || r.zustand === Z.ABWEICHUNG;
  // Acquitté seulement pour la preuve vue : si elle change, l'acquittement tombe.
  const quittiert = schlecht && punkt.schwere !== SCHWERE.SPERREND && Boolean(eintrag) && (eintrag.beleg ?? null) === (r.beleg ?? null);
  const blockiert = schlecht && (punkt.schwere === SCHWERE.SPERREND || (punkt.schwere === SCHWERE.ZU_QUITTIEREN && !quittiert));
  return { ...basis, ...r, alarmCodes: alarme.map((h) => h.code), quittiert, wer: quittiert ? eintrag.wer : null, wann: quittiert ? eintrag.wann || null : null, blockiert };
}

const leererZaehler = () => ({ [Z.ERFUELLT]: 0, [Z.OFFEN]: 0, [Z.NICHT_ZUTREFFEND]: 0, [Z.ABWEICHUNG]: 0, gesamt: 0, blockiert: 0, quittiert: 0 });
function zaehlen(punkte) {
  const z = leererZaehler();
  for (const p of punkte) { z[p.zustand] += 1; z.gesamt += 1; if (p.blockiert) z.blockiert += 1; if (p.quittiert) z.quittiert += 1; }
  return z;
}

/**
 * @param {object} modell        le plan lu et corrigé (siplaModell)
 * @param {object} plan          le résultat de planen() ; absent = les points calculés restent ouverts
 * @param {object} [pruefliste]  optionen.pruefliste
 * @param {{haus?:object}} [kontextOpt]
 * @returns {{punkte:Array, abschnitte:Array<{id,titel,zaehler,punkte}>, zaehler:object, blockiert:Array, abschliessbar:boolean, hinweise:Array}}
 */
export function prueflisteAuswerten(modell, plan, pruefliste, { haus } = {}) {
  const k = kontext(modell, plan, haus);
  const punkte = PRUEFPUNKTE.map((p) => punktAuswerten(p, k, pruefliste || null));
  const abschnitte = ABSCHNITTE.map((a) => { const eigene = punkte.filter((p) => p.abschnitt === a.id); return { id: a.id, titel: a.titel, zaehler: zaehlen(eigene), punkte: eigene }; });
  const blockiert = punkte.filter((p) => p.blockiert).map((p) => ({ id: p.id, abschnitt: p.abschnitt, rubrik: p.rubrik, frage: p.frage, zustand: p.zustand, schwere: p.schwere, modus: p.modus, beleg: p.beleg }));

  // Les alertes : seulement ce que le module ne disait pas déjà (un point dont
  // l'écart vient d'une alerte existante ne la répète pas).
  const hinweise = [];
  for (const p of punkte) {
    if (p.modus !== MODUS.AUTOMATISCH || !p.blockiert || p.alarmCodes.length) continue;
    const sperrend = p.schwere === SCHWERE.SPERREND;
    const code = p.zustand === Z.ABWEICHUNG
      ? (sperrend ? PRUEFLISTE_CODE.ABWEICHUNG_SPERREND : PRUEFLISTE_CODE.ABWEICHUNG)
      : (sperrend ? PRUEFLISTE_CODE.ANGABE_FEHLT_SPERREND : PRUEFLISTE_CODE.ANGABE_FEHLT);
    hinweise.push({ code, name: p.id, rubrik: p.rubrik, frage: p.frage, wert: p.beleg });
  }
  const prueferOffen = punkte.filter((p) => p.modus === MODUS.PRUEFER && p.blockiert).length;
  if (prueferOffen) hinweise.push({ code: PRUEFLISTE_CODE.PRUEFER_OFFEN, anzahl: prueferOffen });
  // Ce que le lecteur ne lit pas : dit une fois, pour que personne ne croie
  // que la liste a vu les signatures ou les Ausschlusskriterien.
  hinweise.push({ code: PRUEFLISTE_CODE.NICHT_GELESEN });

  return { punkte, abschnitte, zaehler: zaehlen(punkte), blockiert, abschliessbar: blockiert.length === 0, hinweise };
}

/**
 * Une case cochée, décochée, ou une remarque : rend le NOUVEL objet à écrire
 * par setzen("pruefliste", …). `ok: false` retire la case et garde la remarque.
 * @param {object} pruefliste  l'état actuel (ou rien)
 * @param {string} id          l'id du point
 * @param {{ok?:boolean, bemerkung?:string, beleg?:string|null}} aenderung
 * @param {{wer:string, wann:string}} wer  qui coche, quand (ISO) — exigé pour cocher
 * @returns {object|null}  null si la case ne peut pas être cochée (personne nommée)
 */
export function prueflisteSetzen(pruefliste, id, aenderung = {}, { wer, wann } = {}) {
  if (!PRUEFPUNKTE.some((p) => p.id === id)) return null;
  const punkte = { ...((pruefliste && pruefliste.punkte) || {}) };
  const alt = punkte[id] || {};
  const bemerkung = "bemerkung" in aenderung ? glatt(aenderung.bemerkung) : alt.bemerkung || "";
  let neu;
  if (aenderung.ok === true) {
    if (leer(wer)) return null;
    neu = { ok: true, wer: String(wer).trim(), wann: wann || null, ...(aenderung.beleg != null ? { beleg: aenderung.beleg } : {}) };
  } else if (aenderung.ok === false) neu = {};
  else neu = { ...alt };
  delete neu.bemerkung;
  if (bemerkung) neu.bemerkung = bemerkung;
  if (Object.keys(neu).length) punkte[id] = neu; else delete punkte[id];
  return { punkte };
}
