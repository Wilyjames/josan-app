// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LES 53 MODÈLES COMME TRAJETS ENTRE FONCTIONS (concept §5). PUR.
//  Rien n'est recopié : l'étape vient du modèle LU au serveur (quellen.modelle, Leitung) ou, sans lui, de la répartition v2 ;
//  ses faits (condition de fin, geste, niveau, garde-fous) viennent du catalogue unifié (lib/zwilling/katalog.js).
//  Un modèle modifié depuis (autre fonction à la même place) ne reçoit PAS les faits d'une autre étape : « eingestuft: false ».
// ============================================================
import { katalogAktuell, niveauDefaut, niveauMax } from "../../../../../lib/zwilling/katalog.js";
import M1204 from "../../../../../lib/zwilling/katalogModelle-1204.gen.json";
import V2_DATEI from "../../../../tagesbericht/profilVerteilungV2.json";
import { ablaufModelle } from "../../../lesen/ablaeufe.js";
import { ABLAUF_IDS, ALARM, LOHN_NIE_GESPIELT, rattachement } from "./rattachement.js";
import { AKTION_TEXT, FUNKTION_TEXT, NIVEAU_TEXT, SCHUTZ_TEXT, endeText } from "./worte.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Les étapes d'un modèle lu au serveur, dans son ordre ; le profil manquant est complété par la répartition v2 (même titre). */
function schritteServer(m, v2) {
  return liste(m.schritte).slice().sort((a, b) => Number(a.nr) - Number(b.nr)).map((s) => {
    const w = liste(v2 && v2.schritte).find((x) => x.titelVarianten.includes(txt(s.titel)) && (!x.funktion_id || x.funktion_id === txt(s.funktion_id))) || null;
    const profile = liste(s.teile).length ? [...new Set(s.teile.map((t) => txt(t.profil)))] : txt(s.profil) ? [txt(s.profil)] : w ? w.profile : [];
    return { nr: Number(s.nr), titel: txt(s.titel), funktion: txt(s.funktion_id) || null, frist: zahl(s.frist_werktage), profile };
  });
}

/** Le niveau réglé d'une étape : l'étape d'abord, puis l'Ablauf (netz_motor_stufen, lu dans le relevé) ; sinon la Vorgabe. */
function niveauVon(id, f, stufen) {
  const max = niveauMax(f), vorgabe = niveauDefaut(f);
  const z = liste(stufen).filter((s) => s && s.aktion === f.aktion);
  const g = z.find((s) => s.art === "schritt" && s.element === `${id}#${f.nr}`) || z.find((s) => s.art === "ablauf" && s.element === id) || null;
  const roh = g && zahl(g.stufe) != null ? g.stufe : vorgabe;
  const wert = f.schutz.includes("paie") ? 0 : Math.min(roh, max);
  return { wert, max: f.schutz.includes("paie") ? 0 : max, text: NIVEAU_TEXT[wert], quelle: g ? "eingestellt" : "Vorgabe" };
}

/**
 * → { modelle: [MODELL], je: Map, quelle, nichtGelesen: [] }
 * MODELL = { id, name, quelle, ort (rattachement), alarm, nieGespielt, ketten[], schritte: [SCHRITT], wege: [{ von, nach, wechsel }] }
 * SCHRITT = { nr, titel, funktion, funktionName, profile[], frist, ende: { art, text }, aktion: { key, text }, niveau, schutz: [{ key, text }], eingestuft }
 */
export function modelleBauen({ modelle = null, verteilung = V2_DATEI, stufen = null, funktionNamen = null } = {}) {
  const server = Array.isArray(modelle) ? new Map(modelle.filter((m) => m && !m.archiviert && liste(m.schritte).length).map((m) => [txt(m.id), m])) : null;
  const v2 = new Map(ablaufModelle(verteilung).map((a) => [a.id, a]));
  const kat = new Map(katalogAktuell().map((z) => [z.id, z]));
  const roh = new Map(M1204.modelle.map((m) => [m.id, m]));
  const name = (f) => (f ? (funktionNamen && txt(funktionNamen[f])) || FUNKTION_TEXT[f] || f : null);

  const aus = ABLAUF_IDS.map((id) => {
    const srv = server ? server.get(id) || null : null, v = v2.get(id) || null;
    const basis = srv ? schritteServer(srv, v) : liste(v && v.schritte).map((s) => ({ nr: s.nr, titel: s.titel, funktion: s.funktion_id, frist: s.frist, profile: s.profile }));
    const fakten = kat.has(id) ? kat.get(id).schritte : null, frist0 = liste(roh.get(id) && roh.get(id).schritte);
    // une étape insérée après le relevé du catalogue décale les suivantes : on aligne par la fonction, dans l'ordre
    let k = 0;
    const schritte = basis.map((s) => {
      const quelle = fakten || frist0, fn = (x) => x && (x.funktion || x.funktion_id);
      let f = quelle[k] || null;
      if (f && s.funktion && fn(f) !== s.funktion) f = null; else k += 1;
      const ein = !!(fakten && f), e = ein ? f : null;
      const funktion = s.funktion || fn(f) || null;
      return Object.freeze({
        nr: s.nr, titel: s.titel, funktion, funktionName: name(funktion), profile: Object.freeze([...s.profile]),
        frist: s.frist != null ? s.frist : f ? zahl(f.frist != null ? f.frist : f.frist_werktage) : null,
        ende: e ? endeText(e.ende) : { art: null, text: "Nicht hinterlegt" },
        aktion: e ? { key: e.aktion, text: AKTION_TEXT[e.aktion] || e.aktion } : null,
        niveau: e ? niveauVon(id, e, stufen) : null,
        schutz: Object.freeze(e ? e.schutz.map((key) => ({ key, text: SCHUTZ_TEXT[key] || key })) : []),
        lohn: funktion === "personal_lohn" || !!(e && e.schutz.includes("paie")), eingestuft: ein,
      });
    });
    return Object.freeze({
      id, name: txt(srv && srv.name) || txt(v && v.name) || id, quelle: srv ? "server" : "verteilung", ort: rattachement(id),
      alarm: ALARM.includes(id), nieGespielt: LOHN_NIE_GESPIELT.includes(id), ketten: Object.freeze([...liste(kat.has(id) && kat.get(id).kette)]),
      schritte: Object.freeze(schritte),
      wege: Object.freeze(schritte.slice(1).map((s, i) => ({ von: schritte[i].nr, nach: s.nr, vonFunktion: schritte[i].funktion, nachFunktion: s.funktion, wechsel: schritte[i].funktion !== s.funktion }))),
    });
  });
  const nichtGelesen = server ? [] : [{ quelle: "Ablauf-Vorlagen", text: "Ablauf-Vorlagen nicht gelesen: gezeigt wird die hinterlegte Fassung." }];
  if (!Array.isArray(stufen)) nichtGelesen.push({ quelle: "Netz-Steuerung", text: "Eingestellte Stufen nicht gelesen: gezeigt wird die Vorgabe." });
  return { modelle: aus, je: new Map(aus.map((m) => [m.id, m])), quelle: server ? "server" : "verteilung", nichtGelesen };
}

/** Les passages entre fonctions, additionnés : ce que la carte dessine quand aucun Ablauf n'est choisi. */
export function funktionsWege(modelle) {
  const m = new Map();
  for (const a of modelle) for (const w of a.wege) if (w.wechsel && w.vonFunktion && w.nachFunktion) {
    const k = `${w.vonFunktion}>${w.nachFunktion}`, x = m.get(k) || { von: w.vonFunktion, nach: w.nachFunktion, anzahl: 0, ablaeufe: [] };
    x.anzahl += 1; if (!x.ablaeufe.includes(a.id)) x.ablaeufe.push(a.id); m.set(k, x);
  }
  return [...m.values()].sort((a, b) => b.anzahl - a.anzahl || a.von.localeCompare(b.von) || a.nach.localeCompare(b.nach));
}
