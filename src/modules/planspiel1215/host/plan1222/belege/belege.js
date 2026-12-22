// ============================================================
//  C2-PLAN-QUELLEN · 22.12.2026 — BELEGE, FOTOS, DOKUMENTE dans chaque bâtiment (H.4 ; clé fix:planspiel_belege_heute_1222, AUS par défaut ;
//  fiche docs/schalter/fix-planspiel-belege-heute-1222.md). La table des chemins : wege.js. Les nombres : SEULEMENT des sources que l'intérieur
//  vient de lire (host/innen.js) ; aucune lecture de plus, aucun nom, aucun montant, aucun fichier ouvert. Source pas lue : « nicht gelesen » ;
//  chemin sans compte possible ici : « nicht gezählt ». Une fenêtre qui dessine un bâtiment prend `belegWege(domaene, quellen)`.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { BELEG_WEGE, STUFEN } from "./wege.js";

export const BELEGE_HEUTE_SCHALTER = "fix:planspiel_belege_heute_1222";
export function belegeHeuteAn(an = schalterAn) { try { return an(BELEGE_HEUTE_SCHALTER) === true; } catch { return false; } }

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (v == null ? "" : String(v).trim());
const nur = (l) => (Array.isArray(l) ? l.filter((x) => istObj(x) && !x.geloescht && !x.deletedAt) : null);
/** Des pièces → { erhalten, geprueft, angenommen, abgelehnt } ; chaque pièce compte une fois, à son dernier état. null = pas lu. */
const zaehle = (l, art) => { if (!l) return null; const z = { erhalten: 0, geprueft: 0, angenommen: 0, abgelehnt: 0 }; for (const x of l) { const a = art(x); if (a) z[a] += 1; } return z; };
const wort = (karte) => (v) => karte[txt(v)] || null;

const LN = wort({ hochgeladen: "erhalten", digital: "erhalten", geprueft: "angenommen", whatsapp: "angenommen", excel: "angenommen", abgelehnt: "abgelehnt" });
const TANK = wort({ eingereicht: "erhalten", geprueft: "geprueft" });
const RUECK = wort({ pruefung: "erhalten", akzeptiert: "angenommen", abgelehnt: "abgelehnt" });
const da = (f) => (x) => (f(x) ? "erhalten" : null);
const U = (q) => (istObj(q.uebersicht) ? q.uebersicht : {});
const PANNE = (x) => txt(x.typ) === "panne";

/** domaene → chemin → le compte, sur les sources de CET intérieur. */
const ZAEHLER = Object.freeze({
  kraftstoff: { tankbeleg: (q) => zaehle(istObj(q.leitstand) ? nur(q.leitstand.anfragen) : null, (a) => (istObj(a.beleg) ? TANK(a.beleg.status) : null)) },
  fuhrpark: {
    "fahrzeug-dokument": (q) => zaehle(nur(U(q).dokumente), da(() => true)),
    "fahrzeug-protokoll": (q) => zaehle(nur(U(q).protokolle), da((p) => !p.widerrufen && ((Array.isArray(p.fotoIds) && p.fotoIds.length) || p.unterschriftId))),
    "panne-foto": (q) => zaehle(nur(U(q).ereignisse), da((e) => PANNE(e) && e.fotoId)),
    "schaden-foto": (q) => zaehle(nur(U(q).ereignisse), da((e) => !PANNE(e) && e.fotoId)),
    "fahrzeug-ereignis-anhang": (q) => zaehle(nur(U(q).ereignisse), da((e) => e.dateiId)),
    "reparatur-rechnung": (q) => zaehle(nur(U(q).ereignisse), da((e) => e.rechnungDateiId)),
  },
  material: {
    "material-uebergabe-foto": (q) => zaehle(nur(U(q).bewegungen), da((b) => b.empfangFotoId)),
    "material-rueckgabe-foto": (q) => zaehle(nur(U(q).rueckgaben), (r) => (r.fotoId ? RUECK(r.status) : null)),
  },
  baustelle: { "ln-mitarbeiter": (q, ziel) => zaehle(Array.isArray(q.ln) ? q.ln.filter((x) => istObj(x) && (!ziel || txt(x.baustelle) === ziel)) : null, (x) => LN(x.status)) },
});

/** Les bâtiments qui réunissent des chemins d'autres domaines. */
const GAST = Object.freeze({ baustelle: ["ln-mitarbeiter", "ln-buero-upload", "bautagebuch-foto", "material-uebergabe-foto", "tankbeleg-buero", "kontrolle-mangel-foto"] });
export function wegeVon(domaene) {
  if (domaene === "mitarbeiter") return BELEG_WEGE.filter((w) => w.wer.includes("mitarbeiter"));
  return BELEG_WEGE.filter((w) => w.domaene === domaene || (GAST[domaene] || []).includes(w.id));
}

const VON = { mitarbeiter: "Mitarbeiter", buero: "Büro", extern: "Auftraggeber per E-Mail" };
const liste = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`);
const zahlText = (z) => { const n = [["erhalten", "zu prüfen"], ["geprueft", "geprüft"], ["angenommen", "angenommen"], ["abgelehnt", "abgelehnt"]]; const t = n.filter(([k]) => z[k] > 0).map(([k, w]) => `${z[k].toLocaleString("de-DE")} ${w}`); return t.length ? t.join(", ") : "noch nichts erfasst"; };

/**
 * Les chemins d'un bâtiment, avec leur compte quand l'intérieur a lu de quoi compter.
 * → [{ id, name, von, geraet, prueft, stufen: [mots], bleibt, zahl: { … } | null, zahlText, satz }]
 */
export function belegWege(domaene, quellen = {}, { ziel = null } = {}) {
  const q = istObj(quellen) ? quellen : {}, Z = ZAEHLER[domaene] || {};
  return wegeVon(domaene).map((w) => {
    const f = Object.prototype.hasOwnProperty.call(Z, w.id) ? Z[w.id] : null;
    const zahl = (() => { try { return f ? f(q, txt(ziel) || null) : null; } catch { return null; } })();
    // « zu prüfen » seulement si quelqu'un prüft ce chemin : sinon « abgelegt »
    const text = !f ? "nicht gezählt" : !zahl ? "nicht gelesen" : w.prueft.length ? zahlText(zahl) : zahlText(zahl).replace("zu prüfen", "abgelegt");
    const von = w.wer.length > 3 ? "Büro" : liste([...new Set(w.wer.map((p) => VON[p] || DROLE_LABEL[p] || "Büro"))]);
    const prueft = liste(w.prueft.map((p) => DROLE_LABEL[p]).filter(Boolean));
    const weg = !w.bleibt ? "Die Datei wird gelesen und nicht aufbewahrt." : prueft ? `Prüfen: ${prueft}.` : "Niemand prüft diese Datei in der App.";
    return { id: w.id, name: w.name, von, geraet: w.geraet, prueft, stufen: [...w.stufen].map((s) => STUFEN[s]).filter(Boolean), bleibt: w.bleibt, zahl, zahlText: text,
      satz: `Von: ${von} (${w.geraet === "beide" ? "Handy oder Büro" : w.geraet}). ${weg}` };
  });
}

/** Le modèle + `belege1222`. AUS, refusé, bâtiment sans chemin : le même objet. */
export function belegeDazu(domaene, modell, quellen, { an = schalterAn, ziel = null } = {}) {
  if (!belegeHeuteAn(an) || !istObj(modell) || modell.verweigert === true) return modell;
  // le profil Kraftstoff n'a pas de domaines réunis (host/innen.js) : ses chemins, sans compte
  const l = domaene === "profil" ? (ziel === "kraftstoff" ? belegWege("kraftstoff").map((w) => ({ ...w, zahl: null, zahlText: "nicht gezählt" })) : []) : belegWege(domaene, quellen, { ziel });
  return l.length ? { ...modell, belege1222: l } : modell;
}
