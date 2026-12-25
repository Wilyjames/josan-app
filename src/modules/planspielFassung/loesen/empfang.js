// ============================================================
//  PLANSPIEL-FASSUNG · LÖSEN — L'OREILLE (JUMEAU-1, 24.12.2026 ; clé zwilling:loest_alles_1224). Le langage : lib/zwilling/loesen/vertrag.js.
//  La ville demande ses boutons, dit l'appui, demande le retour. L'app juge le droit de la SESSION, agit par les portes des écrans, répond chose par chose.
//  Seuls comptent un message de notre origine et venu de l'iframe de la ville (geste/vertrag.js#vonDerSeite).
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { vonDerSeite } from "../geste/vertrag.js";
import { darfPlanspiel } from "../rechte/planspielRechte.js";
import { KANAL, LOEST_SCHALTER, VERSION, URSACHEN, dingeRein, ids } from "../../../lib/zwilling/loesen/vertrag.js";
import { knoepfeFuer } from "../../../lib/zwilling/loesen/register.js";
import { machbarSatz } from "../../../lib/zwilling/machbarSatz1225.js"; import { ausfuehren, kannZurueck, machbarLesen, vorab as vorabLesen, vorabZeigen, wahlLesen, werJetzt, wissenLesen, zuruecknehmen } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { beweisStarten, dossierAn } from "../../../lib/zwilling/loesen/beweis-lauf.js";
import { druckMerken, druckPlan, druckVergessen, druckZurueck, merkzettel } from "../../../lib/zwilling/loesen/gelernt-speicher.js";
import { schrittWort } from "../../../lib/zwilling/loesen/beweis.js";
import { erinnertLesen } from "../../../lib/zwilling/loesen/erinnern.js";
import { relaisLesen, relaisSatz, schonMit } from "../../../lib/zwilling/loesen/relais.js";
import { mitGemeint } from "../../../lib/zwilling/loesen/meldung.js";
import { pfad as adresseVon, schirmName } from "../direkt/gesten/tabelle.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { stadtMerken } from "./stadtMerken.js";
import { beweisStand, beweisVon, beweisWeg, erledigtLegen } from "../../../components/loesen/erledigt.js";
import { dossierLesen } from "../../../lib/zwilling/dossierSpeicher1225.js";
import { fristText } from "../../../lib/zwilling/dossierLoesungen1225.js";
import { planGelesen, planKeys } from "./planGelesen1225.js";
import { loesungSchreiben } from "../team/gespraech.js";
import { LOESEN_DA, netzFehlt, wartenStatt, wartenWeg, wartetFuer } from "./warten1225.js";

export const AN_MARKE = "josan-planspiel-loesen-an", ARTEN = Object.freeze(["loesung-lesen", "loesung-wahl", "loesung-tun", "loesung-zurueck", "loesung-nachlesen", "loesung-vergessen", "dossier-lesen", "loesung-zurueck-geht", "loesung-wartet-weg"]);
const rechner = () => import("../../zwillingFolgen/dossierRechnen.js");
export const loestAn = (an = schalterAn) => { try { return an(LOEST_SCHALTER) === true; } catch { return false; } };
/** Die Rückwege der Drucke aus der Stadt : sie bleiben, auch wenn die Stadt zu- und wieder aufgeht. */
const RUECKWEGE = new Map();
/** So lange wartet die Stadt auf das, was hier wirklich geht, bevor sie Knöpfe zeigt (JUMEAU-2, 25.12.) : sonst stand « Genehmigen » einen Augenblick auch bei dem, der es nicht darf, und wechselte unter dem Finger. Dauert das Lesen länger, kommen die Knöpfe zuerst und werden danach neu gebaut, wie bisher. */
export const GEDULD = 600;
const TAKT = 20000, MERKEN = 200, txt = (v, n = 80) => (typeof v === "string" || typeof v === "number" ? String(v).slice(0, n) : "");

/** Die Stelle, an der nur ein Mensch entscheidet : als Adresse, die die Gesten der Stadt schon öffnen (direkt/gesten/anschluss.js). */
const oeffnenVon = (o) => { const pfad = o && adresseVon(o.view); return pfad ? { oeffnen: { text: txt(o.text), pfad, schirm: schirmName(o.view), seg: txt(o.lohnSeg) || null, anker: txt(o.anker) || null, monat: txt(o.monat, 7) || null } } : {}; };

/** @param sag (message) → la page ; les autres pièces : les vraies, ou celles d'un banc */
export function empfangNeu({ lauf = new Map(), wer = werJetzt, tun = ausfuehren, zurueck = zuruecknehmen, kann = kannZurueck, wahl = wahlLesen, wissen = wissenLesen, machbar = machbarLesen, erinnert = erinnertLesen, relais = relaisLesen, beweis = beweisStarten, darf = () => darfPlanspiel("lesen"), dossier = dossierAn, rechnen = rechner, warten = wartenStatt, wartet = wartetFuer, weg = wartenWeg, ohneNetz = netzFehlt, mappe = dossierLesen, vorab = tun === ausfuehren ? vorabLesen : null, vorabOffen = tun === ausfuehren ? vorabZeigen : null, geaendert = planGelesen, gespraech = loesungSchreiben, geduld = GEDULD } = {}) {
  /** `druckNr` geht mit : die Stadt lädt sich nach einem Druck neu und findet ihr « Rückgängig » über die Liste wieder (wilyPlattform1224/daten/stadtListe1225.js, fertig[].zurueck). */
  const merken = (ursache, dinge, w, r) => stadtMerken(ursache, dinge, w, r, { an: dossier, mappe });
  const BLICK = new Map();   // nr de l'appui → la relecture en cours (beweis-lauf.js, clé zwilling:dossier_1225)
  const GEZEIGT = new Map();   // ursache → les choses dont la page montre les boutons
  const GEHT = new Map();   // Ursache → was beim letzten Lesen gehen konnte, und ob die Seite « Vergessen » zeigen kann (gelernt.js)
  const LAUF = lauf;   // nr de l'appui → { zurueck, getan } : le retour reste ici, la page n'en connaît que l'existence
  const antworten = async (nr, r, m, ort = "", gewaehlt = null, plan = [], ursache = "") => {
    if (r.zurueck) { LAUF.set(nr, { zurueck: r.zurueck, getan: r.getan, ort, gewaehlt, plan, ursache }); if (LAUF.size > MERKEN) LAUF.delete(LAUF.keys().next().value); }
    m("loesung-stand", { ok: r.ok, getan: r.getan, nicht: r.nicht, text: r.text, namen: r.namen, hinweis: r.hinweis || "", worte: r.worte || {}, zurueck: !!r.zurueck, ...oeffnenVon(r.oeffnen) });
    if ((r.getan || []).length) geaendert(plan);
    if (!r.nachlesen) return undefined;   // la preuve arrive toute seule, après : la page n'attend rien
    const b = await beweis(r.nachlesen, (x) => { if (ort) beweisStand(ort, x); m("loesung-beweis", { von: nr, stand: x.stand, satz: x.satz, schritte: x.schritte.map((s) => ({ id: s.id, da: s.da, wort: schrittWort(s) })), offen: x.offen }); }); if (b && ort) beweisVon(ort, b); if (b) { BLICK.set(nr, b); if (BLICK.size > MERKEN) BLICK.delete(BLICK.keys().next().value); } return undefined;
  };
  async function annehmen(d, sag) {
    const nr = txt(d.nr), m = (art, x) => sag({ kanal: KANAL, v: VERSION, art, nr, ...x }), nein = (text) => m("loesung-stand", { ok: false, getan: [], nicht: [], text, namen: [], zurueck: false });
    if (!nr) return; if (d.v !== VERSION) return nein("Der Digitale Zwilling ist eine andere Fassung als die App. Bitte neu laden.");
    const w = wer(), ursache = txt(d.ursache), dinge = dingeRein(d.dinge); if (!w.drole || !darf()) return nein("Dein Profil hat den Digitalen Zwilling nicht offen.");
    if (d.art === "loesung-zurueck-geht") { const x = LAUF.get(txt(d.von)), r = x && !ohneNetz() ? await kann(x.zurueck, w) : { geht: true }; return m("loesung-zurueck-geht", { geht: r.geht !== false, text: r.text || "" }); }   // still, solange der Knopf dasteht : ist der Beleg inzwischen da, geht er weg, bevor jemand drückt
    if (d.art === "loesung-nachlesen") { const b = BLICK.get(txt(d.von)); return b ? b.neu() : undefined; }
    if (d.art === "loesung-wartet-weg") { const von = txt(d.von), gut = await weg(von); return m("loesung-stand", { ok: false, getan: [], nicht: [], text: gut ? "Nicht gesendet. Es wurde nichts geändert." : "Es ist schon unterwegs.", namen: [], zurueck: false, wartetWeg: gut ? von : "" }); }
    if (d.art === "loesung-zurueck" && ohneNetz() && LAUF.has(txt(d.von))) return m("loesung-stand", { ok: false, getan: [], nicht: [], text: "Ohne Netz lässt sich das nicht zurücknehmen. Es bleibt, wie es ist.", namen: [], zurueck: true, bleibt: txt(d.von) });
    if (d.art === "loesung-zurueck") {
      const x = LAUF.get(txt(d.von)); if (!x) return nein("Das lässt sich von hier nicht mehr zurücknehmen."); LAUF.delete(txt(d.von));
      const r = await zurueck(x.zurueck, x.getan, w); if (!r.ok) LAUF.set(txt(d.von), x); else { druckZurueck(x.gewaehlt, w); if (x.ursache) gespraech({ ursache: x.ursache, dinge: x.getan, text: /zurückgenommen|rückgängig/i.test(r.text || "") ? r.text : `Zurückgenommen: ${r.text}`, nr: `${txt(d.von)}:zurueck` }); const b = BLICK.get(txt(d.von)); BLICK.delete(txt(d.von)); if (b) (b.zurueck || b.aus)(); if (x.ort) { beweisWeg(x.ort); erledigtLegen(x.ort, null); } } if (r.ok) geaendert(x.plan); return m("loesung-stand", { ok: r.ok, getan: r.getan, nicht: r.nicht, text: r.text, namen: [], zurueck: false, zurueckgenommen: r.ok });
    }
    // 25.12. (zwilling:dossier_1225) : V1, V5 et la Machbarkeit, les mêmes que chez Wily. Clé éteinte, ou rien à juger : `da: false`, la page garde ce qu'elle a. Une lecture ratée se dit, jamais « Bereit ».
    if (d.art === "dossier-lesen") {
      const stand = (x) => m("dossier-stand", { ursache, da: false, fertig: true, loesungen: [], frist: "", machbar: null, ...x }); if (!dossier() || !Object.hasOwn(URSACHEN, ursache) || !dinge.length) return stand({});
      try { const R = await rechnen(); if (d.neu === true) await R.dossierNeuLesen(); const teil = (r, fertig) => stand({ da: true, fertig, loesungen: r.dossier.loesungen, frist: fristText(r.dossier.frist), machbar: r.machbar && Object.keys(r.machbar.je || {}).length > 1 ? { ...r.machbar, satz: machbarSatz(r.machbar) } : r.machbar });
        const r = await R.dossierRechnen({ art: ursache, dinge }, { wer: w, zeigen: (x) => { if (!x.machbar) teil(x, false); } }); return r ? teil(r, true) : stand({});
      } catch (e) { console.warn("[dossier]", e && e.message); return stand({ fehler: "Die Prüfung ist gerade nicht gelesen." }); }
    }
    if (!Object.hasOwn(URSACHEN, ursache) || !dinge.length) return d.art === "loesung-lesen" ? m("loesung-knoepfe", { ursache, knoepfe: [], zeilen: {} }) : nein("Diese Sache ist nicht bekannt. Es wurde nichts geändert.");
    if (d.art === "loesung-lesen") {
      GEZEIGT.set(ursache, dinge);
      const lernt = d.lernt === true; let geht = null, steht = false; const zeigen = () => { steht = true; GEHT.set(ursache, { geht, lernt }); return m("loesung-knoepfe", { ursache, ...knoepfeFuer(ursache, dinge, w, { geht, gelernt: lernt ? merkzettel(w) : null }) }); }; const lesen = ohneNetz() ? null : Promise.all([wissen({ ursache, dinge, wer: w }).then((neu) => { if (neu && steht) zeigen(); }, () => {}), machbar({ ursache, dinge, wer: w }).then((g) => { if (g) { geht = g; if (steht) zeigen(); } }, () => {})]);
      if (lesen) await Promise.race([lesen, new Promise((weiter) => { setTimeout(weiter, geduld); })]); zeigen(); for (const x of await wartet(ursache, dinge)) m("loesung-wartet", x); if (!lesen || ohneNetz()) return m("loesung-schon", { ursache, schon: {} }); if (vorabOffen) vorabOffen({ ursache, dinge, wer: w });   // ohne Netz wird nichts nachgelesen : kein Knopf fällt weg, weil eine Liste leer blieb
      const [mal, liegt] = await Promise.all([erinnert(ursache, ids(dinge)), lesen.then(() => relais(ursache, mitGemeint(ursache, dinge), w))]);   // la page ferme la question à « loesung-schon » : il part en dernier
      const schon = schonMit(mal, liegt), satz = relaisSatz(liegt, dinge.length); return Object.keys(schon).length ? m("loesung-schon", { ursache, schon, ...(satz ? { satz } : {}) }) : undefined;   // V7 : wo das Dossier gerade liegt
    }
    const blick = GEHT.get(ursache) || {}, zeile = d.zeile === true;
    if (d.art === "loesung-vergessen") { druckVergessen({ ursache, dinge, wer: w, zeile, geht: blick.geht }); return m("loesung-knoepfe", { ursache, ...knoepfeFuer(ursache, dinge, w, { geht: blick.geht, gelernt: merkzettel(w) }) }); }
    if (d.art === "loesung-wahl" && ohneNetz()) return m("loesung-wahl-da", { wahl: [], ungelesen: true });
    if (d.art === "loesung-wahl") return m("loesung-wahl-da", { wahl: await wahl({ ursache, loesung: txt(d.loesung), feld: txt(d.feld), dinge, wer: w }) });
    const eingabe = d.eingabe && typeof d.eingabe === "object" ? Object.fromEntries(Object.entries(d.eingabe).slice(0, 12).map(([k, v]) => [txt(k), txt(v, 500)])) : txt(d.eingabe, 500);
    if (vorab && !ohneNetz()) vorab({ ursache, loesung: txt(d.loesung), dinge, wer: w });   // liest schon, während das Netz gefragt wird ; geschrieben wird erst nach seinem Ja
    const spaeter = await warten({ nr, ursache, loesung: txt(d.loesung), dinge, eingabe }); if (spaeter) return spaeter.nein ? nein(spaeter.nein) : m("loesung-wartet", spaeter);   // ohne Netz fängt nichts an
    const takt = setInterval(() => m("loesung-laeuft", {}), TAKT);   // eine Tür kann eine Karte öffnen (Foto, Grund) : die Seite wartet, so lange jemand ausfüllt
    const wahlJetzt = blick.lernt ? druckPlan({ ursache, loesung: txt(d.loesung), dinge, wer: w, zeile, geht: blick.geht }) : null, r = await tun({ ursache, loesung: txt(d.loesung), dinge, eingabe, wer: w }).finally(() => clearInterval(takt)), gewaehlt = r.getan.length ? druckMerken(wahlJetzt, w) : null;
    // le plan avait changé, rien n'est écrit : les boutons refaits d'abord (« Ida einsetzen » au lieu de « Hanno einsetzen »), la phrase ensuite (vertrag.js : neu)
    if (r.neu) { const g = GEZEIGT.get(ursache), da = new Set(ids(g || [])), alle = dinge.every((x) => da.has(x.id)) ? g : dinge, k = knoepfeFuer(ursache, alle, w); m("loesung-knoepfe", { ursache, ...k, zeilen: { ...Object.fromEntries(ids(alle).map((x) => [x, []])), ...k.zeilen } }); }
    if (r.getan.length) gespraech({ ursache, dinge: r.getan, text: r.text, nr });   // JUMEAU-2 (zwilling:team_1225) : ce que la personne vient de décider s'écrit dans la conversation de ce problème, s'il y en a une
    return antworten(nr, r, m, merken(ursache, dinge, w, r.zurueck ? { ...r, druckNr: nr } : r), gewaehlt, planKeys(dinge), ursache);
  }
  /** Ein Druck, der gewartet hat, ist jetzt gesendet : dieselbe Antwort, unter seiner Nummer. */
  annehmen.gesendet = (id, r, sag, ort = "") => antworten(id, r, (art, x) => sag({ kanal: KANAL, v: VERSION, art, nr: id, ...x }), ort);
  return annehmen;
}
/** Écoute la page ; rend la fonction qui arrête. */
export function loesenAnschliessen({ fenster = window, annehmen = empfangNeu({ lauf: RUECKWEGE }) } = {}) {
  let sp = null, letzte = null, vorn = null; try { sp = fenster.sessionStorage; } catch { /* sans mémoire : la page garde ses boutons cachés */ }
  const hoeren = (e) => {
    const d = e.data; if (!d || d.kanal !== KANAL || !ARTEN.includes(d.art) || !vonDerSeite(e, fenster)) return; const an = e.source; vorn = an;
    const sag = (m) => { for (const f of vorn && vorn !== an ? [an, vorn] : [an]) try { f.postMessage(harmlos(m), fenster.location.origin); } catch { /* la page est partie : l'app garde son propre résultat */ } };   // la ville se recharge après un appui : ce qui arrive plus tard (la preuve) va aussi à celle qui est là maintenant
    letzte = sag; Promise.resolve(annehmen(d, sag)).catch((err) => { console.warn("[zwilling-loesen]", err && err.message); sag({ kanal: KANAL, v: VERSION, art: "loesung-stand", nr: txt(d.nr), ok: false, getan: [], nicht: [], text: "Das hat nicht geklappt. Bitte noch einmal versuchen.", namen: [], zurueck: false }); });
  };
  const da = (e) => { const x = e.detail; if (letzte && x && x.r && annehmen.gesendet) Promise.resolve(annehmen.gesendet(x.id, x.r, letzte, x.ort)).catch((err) => console.warn("[zwilling-loesen]", err && err.message)); };
  fenster.addEventListener("message", hoeren); fenster.addEventListener(LOESEN_DA, da); try { if (sp) sp.setItem(AN_MARKE, "1"); } catch { /* rien */ }
  return () => { fenster.removeEventListener("message", hoeren); fenster.removeEventListener(LOESEN_DA, da); try { if (sp) sp.removeItem(AN_MARKE); } catch { /* rien */ } };
}
