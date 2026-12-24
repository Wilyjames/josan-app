// ============================================================
//  Planspiel 1215 · O4 « Was wäre, wenn? » — l'effet d'un RÉGLAGE, recalculé par les fonctions PURES qui existent déjà
//  dans l'app. Rien n'est réécrit, rien n'est écrit, rien n'est envoyé : c'est une lecture.
//  Les mêmes règles que les Probe du lot H2 (gesten/*.js : soll, fristen, vertretung, selbst, netz), appelées ici
//  directement, sans les portes serveur (ce fichier n'importe ni React, ni supabase, ni fetch).
//  Jamais la paie, jamais la Machbarkeit : elles restent grises (GRAU), sans aucun chiffre.
//
//  LECTURES EXISTANTES ATTENDUES (`quellen`, fournies par l'hôte H1 ; une lecture absente = « nicht gelesen ») :
//   · quellen.leitstand  = useLeitstandDaten(heute).daten (zwillingRegler/leitstand/laden.js · leitstandLesen) :
//        .soll     = RPC zwilling_soll_lesen      → { soll: [{ ziel, wert, einheit, art, stand }], darf_regeln }
//        .historie = RPC zwilling_kette_woche_lesen (Q6 AN : zwilling_kette_woche_spanne) → { zeilen: [{ montag, glied, stunden }] }
//   · quellen.gemessen   = les maillons mesurés, comme le Leitstand : ketteVoll(weeks, …).gemessen (Set ou tableau de nr)
//   · quellen.sollOptionen = q1SollOptionen(daten, heute) (zwillingRegler/q1Konzept) : { fristen, vertrag } — clé
//        zwilling:q1_konzept_1213 AUS : {} ou absent (le Leitstand fait de même)
//   · quellen.regler     = RPC zwilling_regler_lesen (reglerPorten().lesen, zwillingRegler/etape7/stand.js)
//                          → { fristen: [{ art, element, portee, portee_ref, wert, einheit, aktiv }], matrix: [{ profil, vertretung, abwesend }] }
//   · quellen.fristen    = RPC zwilling_fristen_wirksam (leitstandPorten().fristenWirksam) → { fristen } — sert si regler.fristen manque
//   · quellen.selbst     = RPC zwilling_selbststaendigkeit_lesen (selbstPorten().lesen) → { global, vorschau: [{ stufe, allein, … }], bereiche }
//   · quellen.netzVerlauf = steuerungRepository.verlauf(28) (tagesbericht/netzVorschlaege.js · RPC netz_zwilling_verlauf)
//   · quellen.versuche   = les brouillons de l'onglet « Einstellen » du Planspiel : [{ art, eingabe }], art ∈
//        "soll" { ziel: "gesamt" | "glied:2".."glied:7", geste: "ersetzen" | "bestaetigen" | "zuruecksetzen", wert (0..1) }
//        "fristen" { art, element, portee, ref, wert | null, einheit }
//        "vertretung" { profil, vertretung | "keine" }
//        "selbst" { stufe, bereich? }
//        "netz" { entwurf: { werte, stufen } }
//      Sans brouillon : les Vertretungen que le Zwilling propose (vorschlagFuer), et les deux gris.
//   · quellen.hebelFuer  = le profil dont on regarde les leviers (le bâtiment cliqué) ; par défaut le profil qui regarde.
//      Pas de lecture : les leviers sont des tables du code (HEBEL, leitstand/ziele.js:76 ; ZIEL_HEBEL, q1Konzept/aktoren.js:58),
//      lus par zieleDefinition + zielHebel, comme « Mein Regelkreis » (ziele.js:332), SANS les options des règles (OPTION_ZEILE) :
//      « Was wäre, wenn » ne joue que ces leviers (audit REPRISE, befund-profile.json). L'app ne calcule pas l'effet d'un
//      levier : il est dit « nicht gemessen », jamais inventé.
//   · quellen.messung    = RPC zwilling_messung_lesen (clé zwilling:messung_alles_1213) : présent → les 6 objectifs ajoutés
//      (extraZiele, messung/ziele.js), 52 en tout, comme profilZieleVoll (leitstand/ziele.js:267) ; absent → 46.
//
//  Sortie : { stand, eintraege: [{ id, art, titel, satz, zeilen: [{ text, vorher, nachher }], grau, stellt, quelle }],
//             nichtGemessen: [{ id, was, grund }] }
// ============================================================
import { vorschlagFuer, offeneVorschlaege, VERTRETUNG_VORSCHLAG } from "../../zwillingRegler/vertretungVorschlag.js";
import { entwurfAuswerten, ergebnisKurz } from "../../tagesbericht/netzSteuerung.js";
import { simuliereEinstellung, elementSchutz } from "../../../lib/zwilling/reglerSimulation.js";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { chiffresC1217An, zeitraumKurz } from "../../../lib/hotfixChiffresC1217.js";   // C8 17.12 C6 (hotfix:chiffres_c_1217) : « 18.11.–16.12. » ; AUS : les dates ISO
import { zielHebel } from "../../zwillingRegler/q1Konzept/aktoren.js";
import { EINSTELLEN_PROFILE, rechteInKarte } from "../../../lib/planspielRechtRein1223.js";
import { extraZiele } from "../../zwillingRegler/messung/ziele.js";
// 15.12 (REPRISE, garde H4 ④) : un lecteur ne tire jamais supabase, même transitivement. Les tables et fonctions de l'app que ce
//  lecteur emploie (kette.js, stundenKette.js, fristenWirken.js, selbst.js, leitstand/ziele.js : leurs modules tirent supabase) lui
//  sont DONNÉES par l'hôte (host/quellenLeser.js, quellen.code) ; sans elles, le lecteur rend « nicht gemessen », jamais une valeur.
export const CODE_NOETIG = Object.freeze(["sollJeGliederVoll", "anteileAusHistorie", "GLIEDER", "fristGefunden", "SELBST_BEREICHE", "SELBST_STUFEN", "vorschauSatz", "HEBEL", "zieleDefinition"]);
let C = {};

export const NICHT_GEMESSEN = "nicht gemessen";
export const NICHT_GELESEN = "nicht gelesen";
export const LEITUNG = Object.freeze(["master", "chefin"]);
export const NUR_GF = Object.freeze(["chefin"]);
export const PROBE = "Nur durchgespielt: nichts wird gespeichert.";

/** Gris : visibles, jamais joués, jamais réglés. Aucun chiffre. */
export const GRAU = Object.freeze([
  Object.freeze({ id: "grau:lohn", art: "lohn", titel: "Lohn", satz: "Lohn bleibt außen: hier wird nichts eingestellt und nichts durchgespielt." }),
  Object.freeze({ id: "grau:machbarkeit", art: "machbarkeit", titel: "Machbarkeit", satz: "Die Machbarkeit prüft und entscheidet ein Mensch in der App. Hier wird sie nicht durchgespielt." }),
]);

const GESPERRT_GLIED = 6;   // Freigegeben : statut de la Freigabe, proche de la paie — jamais de Soll affiché
const istLohn = (v) => /lohn|paie/i.test(String(v == null ? "" : v));
const liste = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === "object" && !v.fehler ? v : null);
const name = (p) => DROLE_LABEL[p] || p;
const gliedName = (nr) => { const g = C.GLIEDER.find((x) => x.nr === nr); return g ? `Glied ${nr} · ${g.label}` : `Glied ${nr}`; };
/** Une part 0..1 → « 97 % », « 95,5 % » ; null → « nicht gemessen ». */
export const prozent = (x) => (x == null || !Number.isFinite(Number(x)) ? NICHT_GEMESSEN : `${String(Math.round(Number(x) * 1000) / 10).replace(".", ",")} %`);
const zahlText = (x, einheit = "") => (x == null || !Number.isFinite(Number(x)) ? NICHT_GEMESSEN : `${String(Math.round(Number(x) * 10) / 10).replace(".", ",")}${einheit}`);
const grauEintrag = (g) => ({ id: g.id, art: g.art, titel: g.titel, satz: g.satz, zeilen: [], grau: true, stellt: [], quelle: null });
const nein = (id, art, titel, text, stellt) => ({ id, art, titel, satz: text, zeilen: [], grau: false, nein: true, stellt, quelle: null });

// ------------------------------------------------------------
//  Soll (Ziel der Stunden) : sollJeGliederVoll + anteileAusHistorie (leitstand/kette.js), avant et après.
// ------------------------------------------------------------
function sollEintrag(i, e, quellen, ng) {
  const id = `soll:${i}`, titel = "Ziel der Stunden";
  const ziel = String(e.ziel || "");
  if (ziel === "glied:6") return grauEintrag({ id, art: "soll", titel, satz: GRAU[0].satz });
  if (ziel === "glied:1") return nein(id, "soll", titel, "Das Ziel von Glied 1 kommt aus dem Vertrag: hier wird es nicht eingestellt.", LEITUNG);
  if (!/^(gesamt|glied:[2-7])$/.test(ziel)) return nein(id, "soll", titel, "Dieses Ziel kennt die App nicht.", LEITUNG);
  if (!["ersetzen", "bestaetigen", "zuruecksetzen"].includes(e.geste)) return nein(id, "soll", titel, "Diese Geste kennt die App nicht.", LEITUNG);
  if (e.geste === "zuruecksetzen" && ziel === "gesamt") return nein(id, "soll", titel, "Das Gesamt-Ziel wird nur ersetzt.", LEITUNG);
  const w = Number(e.wert);
  if (e.geste !== "zuruecksetzen" && (e.wert == null || !Number.isFinite(w) || w <= 0 || w > 1)) return nein(id, "soll", titel, "Bitte einen Wert zwischen 0 und 100 % eingeben.", LEITUNG);
  const ls = obj(quellen.leitstand);
  const soll = ls && obj(ls.soll) ? ls.soll : null;
  const historie = ls && obj(ls.historie) ? ls.historie : null;
  if (!soll) ng.push({ id: `${id}:soll`, was: "Ziele der Leitung (zwilling_soll_lesen)", grund: NICHT_GELESEN });
  if (!historie) ng.push({ id: `${id}:historie`, was: "Wochen der Kette (zwilling_kette_woche_lesen)", grund: NICHT_GELESEN });
  const zeilen0 = liste(soll && soll.soll);
  const anteile = C.anteileAusHistorie(liste(historie && historie.zeilen));
  const gem = quellen.gemessen == null ? null : new Set(quellen.gemessen instanceof Set ? quellen.gemessen : liste(quellen.gemessen));
  const opt = { ...(obj(quellen.sollOptionen) || {}), ...(gem ? { gemessen: gem } : {}) };
  const rest = zeilen0.filter((z) => z && z.ziel !== ziel);
  const zeilen1 = e.geste === "zuruecksetzen" ? rest : [...rest, { ziel, wert: w, einheit: "anteil", art: e.geste === "bestaetigen" ? "bestaetigt" : "ersetzt", stand: "Probe" }];
  const vor = C.sollJeGliederVoll(zeilen0, anteile, opt);
  const nach = C.sollJeGliederVoll(zeilen1, anteile, opt);
  const out = [];
  for (let nr = 2; nr <= 7; nr += 1) {
    if (nr === GESPERRT_GLIED) continue;
    const a = vor[nr] ? vor[nr].wert : null, b = nach[nr] ? nach[nr].wert : null;
    if (gem && !gem.has(nr)) ng.push({ id: `${id}:glied:${nr}`, was: `${gliedName(nr)}: Ist`, grund: NICHT_GEMESSEN });
    if (a === b) continue;
    out.push({ text: gliedName(nr), vorher: prozent(a), nachher: prozent(b), quelleVorher: vor[nr] ? vor[nr].label : null,
      quelleNachher: nach[nr] ? nach[nr].label : null, gedeckelt: nach[nr] && nach[nr].gedeckelt ? nach[nr].gedeckelt : null });
  }
  // CORRECTIF 19.12 (PLANSPIEL-2) : la phrase dit l'effet, les lignes disent le changement (vorher → nachher) — plus de répétition
  const satz = out.length ? `Wenn du das so einstellst, ${out.length === 1 ? "ändert sich dieses Ziel" : "ändern sich diese Ziele"}. Glied 6 bleibt außen (Lohn).`
    : "Wenn du das so einstellst, bleibt das Ziel jedes Glieds gleich.";
  return { id, art: "soll", titel, satz, zeilen: out, grau: false, stellt: LEITUNG, quelle: "sollJeGliederVoll (zwillingRegler/leitstand/kette.js)" };
}

// ------------------------------------------------------------
//  Fristen : fristGefunden (leitstand/fristenWirken.js), « la plus précise gagne », avant et après.
// ------------------------------------------------------------
const EINHEIT_WORT = { werktage: "Werktage", tage: "Tage", stunden: "Std." };
const fristText = (f) => (f ? `${String(f.wert).replace(".", ",")} ${EINHEIT_WORT[f.einheit] || f.einheit}` : "Standard der App");

function fristEintrag(i, e, quellen, ng) {
  const id = `fristen:${i}`, titel = "Frist";
  const art = e.art, element = String(e.element || "").trim(), portee = e.portee || "firma";
  const ref = portee === "firma" ? "" : String(e.ref || "").trim();
  const einheit = e.einheit || "werktage";
  if (istLohn(element)) return grauEintrag({ id, art: "fristen", titel, satz: GRAU[0].satz });
  if (!["objektiv", "schritt", "relance", "vorwarnung", "veraltet"].includes(art) || !["firma", "projekt", "profil"].includes(portee)
    || !Object.prototype.hasOwnProperty.call(EINHEIT_WORT, einheit)) return nein(id, "fristen", titel, "Diese Angabe ist nicht gültig — bitte die Auswahl prüfen.", LEITUNG);
  if (!/^[A-Za-z0-9_#:.-]{1,120}$/.test(element)) return nein(id, "fristen", titel, "Zuerst ein Element wählen oder eingeben.", LEITUNG);
  if (portee !== "firma" && !ref) return nein(id, "fristen", titel, "Zuerst Profil oder Projekt wählen.", LEITUNG);
  const w = e.wert == null ? null : Number(e.wert);
  if (w != null && !(Number.isFinite(w) && w > 0 && w <= 3650)) return nein(id, "fristen", titel, "Bitte einen Wert über 0 eingeben.", LEITUNG);
  const r = obj(quellen.regler), f = obj(quellen.fristen);
  const l0 = r && Array.isArray(r.fristen) ? r.fristen : f && Array.isArray(f.fristen) ? f.fristen : null;
  if (!l0) ng.push({ id: `${id}:fristen`, was: "Fristen", grund: NICHT_GELESEN });
  const l = liste(l0);
  const gleich = (x) => x && x.art === art && x.element === element && (x.portee || "firma") === portee && String(x.portee_ref || "") === ref;
  const l1 = [...l.filter((x) => !gleich(x)), ...(w == null ? [] : [{ art, element, portee, portee_ref: ref, wert: w, einheit, aktiv: true, herkunft: "probe" }])];
  const ort = portee === "profil" ? { profil: ref } : portee === "projekt" ? { projekt: ref } : {};
  const vorher = C.fristGefunden(art, element, ort, l), nachher = C.fristGefunden(art, element, ort, l1);
  const zeile = { text: `${element}${ref ? ` · ${portee === "profil" ? name(ref) : ref}` : ""}`, vorher: l0 ? fristText(vorher) : NICHT_GELESEN, nachher: fristText(nachher) };
  return { id, art: "fristen", titel, satz: "Wenn du das so einstellst, gilt ab dann die neue Frist.", zeilen: [zeile], grau: false,
    stellt: LEITUNG, quelle: "fristGefunden (zwillingRegler/leitstand/fristenWirken.js)" };
}

// ------------------------------------------------------------
//  Vertretung : la matrice lue (zwilling_regler_lesen) + vorschlagFuer (vertretungVorschlag.js).
// ------------------------------------------------------------
function vertretungEintrag(id, e, matrix, { vorschlag = false } = {}) {
  const titel = "Vertretung";
  const profil = e.profil, v = e.vertretung == null || e.vertretung === "" || e.vertretung === "keine" ? null : e.vertretung;
  if (profil === "lohn" || v === "lohn") return grauEintrag({ id, art: "vertretung", titel, satz: GRAU[0].satz });
  const bekannt = (p) => Object.prototype.hasOwnProperty.call(VERTRETUNG_VORSCHLAG, p);
  if (!bekannt(profil) || (v != null && !bekannt(v))) return nein(id, "vertretung", titel, "Dieses Profil kennt die App nicht.", LEITUNG);
  if (v === profil) return nein(id, "vertretung", titel, "Ein Profil vertritt sich nicht selbst.", LEITUNG);
  const zeile = matrix ? matrix.find((m) => m && m.profil === profil) || null : null;
  const vorher = zeile ? (zeile.vertretung ? name(zeile.vertretung) : "keine") : NICHT_GELESEN;
  const heute = zeile && zeile.abwesend
    ? (v ? `Heute ist niemand da: ${name(v)} bekommt die Aufgaben.` : "Heute ist niemand da: die Aufgaben bleiben ohne Vertretung.") : "";
  const wirkung = v ? `übernimmt ${name(v)} die Aufgaben, wenn ${name(profil)} fehlt` : `bleiben die Aufgaben ohne Vertretung, wenn ${name(profil)} fehlt`;
  const satz = `${vorschlag ? "Vorschlag des Zwillings. " : ""}Wenn du das so einstellst, ${wirkung}.${heute ? ` ${heute}` : ""}`;
  return { id, art: "vertretung", titel: `${titel} · ${name(profil)}`, satz, zeilen: [{ text: name(profil), vorher, nachher: v ? name(v) : "keine" }],
    grau: false, vorschlag, stellt: LEITUNG, quelle: "vorschlagFuer (zwillingRegler/vertretungVorschlag.js) · zwilling_regler_lesen → matrix" };
}

// ------------------------------------------------------------
//  Selbstständigkeit : l'aperçu que le serveur a déjà calculé (vorschau) et vorschauSatz (selbst/selbst.js).
// ------------------------------------------------------------
function selbstEintrag(i, e, quellen, ng) {
  const id = `selbst:${i}`, titel = "Wie selbstständig";
  const bereich = e.bereich == null ? null : e.bereich, stufe = e.stufe == null ? null : Number(e.stufe);
  if (istLohn(bereich)) return grauEintrag({ id, art: "selbst", titel, satz: "Lohn bleibt immer bei dir: immer Stufe 1." });
  if (bereich != null && !C.SELBST_BEREICHE[bereich]) return nein(id, "selbst", titel, "Diesen Bereich kennt die App nicht.", NUR_GF);
  if (bereich == null && stufe == null) return nein(id, "selbst", titel, "Bitte eine Stufe wählen.", NUR_GF);
  const st = stufe == null ? null : C.SELBST_STUFEN.find((s) => s.n === stufe);
  if (stufe != null && !st) return nein(id, "selbst", titel, "Bitte eine Stufe von 1 bis 5 wählen.", NUR_GF);
  const lesen = obj(quellen.selbst);
  if (!lesen) ng.push({ id: `${id}:selbst`, was: "Selbstständigkeit (zwilling_selbststaendigkeit_lesen)", grund: NICHT_GELESEN });
  const vorher = !lesen ? null : bereich ? (liste(lesen.bereiche).find((b) => b && b.bereich === bereich) || {}).stufe ?? null : lesen.global ?? null;
  const vorschau = !bereich && lesen ? liste(lesen.vorschau).find((v) => v && v.stufe === stufe) || null : null;
  const zahlen = vorschau ? C.vorschauSatz(vorschau) : "";
  if (!bereich && !zahlen) ng.push({ id: `${id}:vorschau`, was: `Vorschau für Stufe ${stufe}`, grund: lesen ? NICHT_GEMESSEN : NICHT_GELESEN });
  const wo = bereich ? C.SELBST_BEREICHE[bereich] : "überall";
  const nachText = st ? `Stufe ${st.n} · ${st.satz}` : "wie überall";
  const zeile = { text: wo, vorher: vorher == null ? (lesen ? NICHT_GEMESSEN : NICHT_GELESEN) : `Stufe ${vorher}`, nachher: nachText };
  return { id, art: "selbst", titel, satz: `Wenn du das so einstellst, arbeitet der Zwilling ${bereich ? `im Bereich ${wo}` : "überall"} auf dieser Stufe${zahlen ? `: ${zahlen}` : ""}.`, zeilen: [zeile],
    grau: false, stellt: NUR_GF, quelle: "zwilling_selbststaendigkeit_lesen → vorschau · vorschauSatz (zwillingRegler/selbst/selbst.js)" };
}

// ------------------------------------------------------------
//  Netz : entwurfAuswerten (tagesbericht/netzSteuerung.js) + simuliereEinstellung (lib/zwilling/reglerSimulation.js),
//  quatre semaines rejouées avec l'ancien et le nouveau réglage.
// ------------------------------------------------------------
function netzEintrag(i, e, quellen, heute, ng) {
  const id = `netz:${i}`, titel = "Netz steuern";
  const verlauf = obj(quellen.netzVerlauf);
  if (!verlauf) {
    ng.push({ id: `${id}:verlauf`, was: "Verlauf des Netzes (netz_zwilling_verlauf, 28 Tage)", grund: NICHT_GELESEN });
    return { id, art: "netz", titel, satz: `Nicht durchgespielt: der Verlauf des Netzes ist ${NICHT_GELESEN}.`, zeilen: [], grau: false, stellt: LEITUNG, quelle: null };
  }
  const a = entwurfAuswerten(verlauf, e.entwurf);
  if (!a.anzahl) return nein(id, "netz", titel, "Keine Änderung im Entwurf.", LEITUNG);
  const lohn = Object.keys(a.p_werte).some(istLohn) || a.p_stufen.some((z) => istLohn(z.element) || elementSchutz(verlauf, a.alt.werte, z.art, z.element) === "paie");
  if (lohn) return grauEintrag({ id, art: "netz", titel, satz: GRAU[0].satz });
  const stichtag = /^\d{4}-\d{2}-\d{2}$/.test(String(verlauf.stichtag || "")) ? verlauf.stichtag : String(heute || "").slice(0, 10);
  let k;
  try { k = ergebnisKurz(simuliereEinstellung(verlauf, a.alt, a.neu, { stichtag })); }
  catch { return { id, art: "netz", titel, satz: `Nicht durchgespielt: ${NICHT_GELESEN}.`, zeilen: [], grau: false, stellt: LEITUNG, quelle: null }; }
  const z = (text, f, einheit = "") => ({ text, vorher: zahlText(f(k.alt), einheit), nachher: zahlText(f(k.neu), einheit) });
  const zeilen = [
    z("Von allein erledigt", (s) => s.ausgefuehrt),
    z("Vorgeschlagen", (s) => s.vorgeschlagen),
    z("Mit Einspruch", (s) => s.mit_einspruch),
    z("Erinnerungen", (s) => s.glocken),
    z("Schritte von allein geschlossen", (s) => s.auto_geschlossen),
    z("Mittlere Dauer", (s) => s.mittel_stunden, " Std."),
  ];
  for (const x of zeilen) if (x.vorher === NICHT_GEMESSEN || x.nachher === NICHT_GEMESSEN) ng.push({ id: `${id}:${x.text}`, was: x.text, grund: NICHT_GEMESSEN });
  const satz = `Vier Wochen nachgespielt (${chiffresC1217An() && zeitraumKurz(k.von, k.stichtag) ? zeitraumKurz(k.von, k.stichtag) : `${k.von} bis ${k.stichtag}`}), ${a.anzahl} ${a.anzahl === 1 ? "Änderung" : "Änderungen"}: `
    + `${k.geaendert} ${k.geaendert === 1 ? "Schritt läuft" : "Schritte laufen"} anders · ${k.hoch} höher · ${k.runter} niedriger · ${k.geschuetzt} geschützt.`;
  return { id, art: "netz", titel, satz, zeilen, grau: false, stellt: LEITUNG, quelle: "entwurfAuswerten + simuliereEinstellung (lib/zwilling/reglerSimulation.js)" };
}

// ------------------------------------------------------------
//  Leviers d'un profil : HEBEL[profil] + ZIEL_HEBEL, par objectif (zieleDefinition + zielHebel, sans OPTION_ZEILE).
// ------------------------------------------------------------
export const LEXOFFICE_SATZ = "Lexoffice läuft nie automatisch: ein Mensch löst es in der App aus.";
const HEBEL_GRAU = (text) => (/lexoffice/i.test(text) ? LEXOFFICE_SATZ : /machbarkeit/i.test(text) ? GRAU[1].satz : /lohn|vorschuss|urlaub/i.test(text) ? GRAU[0].satz : null);

function hebelEintraege(p, ng, mitMessung) {
  if (!p || !Object.prototype.hasOwnProperty.call(C.HEBEL, p)) return [];
  const titel = `Hebel · ${name(p)}`;
  if (p === "lohn") return [grauEintrag({ id: "hebel:lohn", art: "hebel", titel, satz: GRAU[0].satz })];
  const d = C.zieleDefinition(p);
  if (!d) return [];
  const out = [];
  for (const z of mitMessung ? [...d.ziele, ...extraZiele(p)] : d.ziele) {   // comme profilZieleVoll (ziele.js:267)
    const hebel = zielHebel(p, z.id, { profilHebel: C.HEBEL[p], regeln: [] });
    const zeilen = hebel.map((h) => { const g = HEBEL_GRAU(h.text); return { text: h.text, katalog: h.katalog, vorher: null, nachher: null, grau: !!g, ...(g ? { satz: g } : {}) }; });
    const spielbar = zeilen.filter((x) => !x.grau);
    const satz = !zeilen.length ? "Für dieses Ziel gibt es keinen Hebel im Katalog."
      : `${spielbar.length ? `Hebel: ${spielbar.map((x) => x.text).join(" · ")}. Was ein Hebel bewirkt, rechnet die App noch nicht: ${NICHT_GEMESSEN}.` : "Diese Hebel bleiben grau."}`;
    if (spielbar.length) ng.push({ id: `hebel:${p}:${z.id}:wirkung`, was: `Wirkung der Hebel · ${z.text}`, grund: NICHT_GEMESSEN });
    out.push({ id: `hebel:${p}:${z.id}`, art: "hebel", titel: `${titel} · ${z.text}`, satz, zeilen, grau: false, ohneHebel: !zeilen.length,
      stellt: [], quelle: "HEBEL (leitstand/ziele.js) · ZIEL_HEBEL + zielHebel (q1Konzept/aktoren.js)" });
  }
  return out;
}

/**
 * Le lecteur « Was wäre, wenn? ».
 * @param quellen voir l'en-tête
 * @param o       { profil, heute } — heute : « JJJJ-MM-TT » (ou ISO) donné par l'hôte ; jamais lu ici à l'horloge
 * → { stand, eintraege, nichtGemessen }
 */
export function lesenWasWaere(quellen = {}, { profil = null, heute = null } = {}) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const ng = [];
  const code = q.code && typeof q.code === "object" ? q.code : {};
  const fehlt = CODE_NOETIG.filter((k) => code[k] == null);
  if (fehlt.length) {   // le code de l'app n'a pas été transmis par l'hôte : rien n'est calculé, tout est « nicht gemessen »
    C = {};
    return { stand: { heute: heute == null ? null : String(heute), satz: PROBE, profil: profil || null }, eintraege: GRAU.map((g) => ({ ...grauEintrag(g), darfEinstellen: false })),
      nichtGemessen: [{ id: "code", was: `Tabellen der App (${fehlt.join(", ")})`, grund: NICHT_GELESEN }] };
  }
  C = code;
  const eintraege = [];
  const r = obj(q.regler);
  const matrix = r && Array.isArray(r.matrix) ? r.matrix : null;
  const versuche = liste(q.versuche);
  versuche.forEach((v, i) => {
    const art = v && v.art, e = (v && v.eingabe) || {};
    if (istLohn(art)) { eintraege.push(grauEintrag({ ...GRAU[0], id: `grau:lohn:${i}` })); return; }
    if (/machbar/i.test(String(art || ""))) { eintraege.push(grauEintrag({ ...GRAU[1], id: `grau:machbarkeit:${i}` })); return; }
    if (art === "soll") eintraege.push(sollEintrag(i, e, q, ng));
    else if (art === "fristen") eintraege.push(fristEintrag(i, e, q, ng));
    else if (art === "vertretung") {
      if (!matrix) ng.push({ id: `vertretung:${i}:matrix`, was: "Vertretungen", grund: NICHT_GELESEN });
      eintraege.push(vertretungEintrag(`vertretung:${i}`, e, matrix));
    } else if (art === "selbst") eintraege.push(selbstEintrag(i, e, q, ng));
    else if (art === "netz") eintraege.push(netzEintrag(i, e, q, heute, ng));
    else eintraege.push(nein(`unbekannt:${i}`, String(art || ""), "Einstellung", "Diese Einstellung kennt die App nicht.", LEITUNG));
  });
  if (!versuche.length) {
    if (!matrix) ng.push({ id: "vertretung:matrix", was: "Vertretungen", grund: NICHT_GELESEN });
    else for (const o of offeneVorschlaege(matrix)) {
      if (o.profil === "lohn" || o.vorschlag === "lohn") continue;   // Lohn bleibt außen (comme la maquette V23 et H2)
      eintraege.push(vertretungEintrag(`vertretung:vorschlag:${o.profil}`, { profil: o.profil, vertretung: o.vorschlag }, matrix, { vorschlag: true }));
    }
  }
  eintraege.push(...hebelEintraege(typeof q.hebelFuer === "string" ? q.hebelFuer : profil, ng, !!obj(q.messung)));
  for (const g of GRAU) eintraege.push(grauEintrag(g));
  // RECHTE-1223 (clé planspiel:rechte_1223 dans quellen.schalter) : Fristen et Vertretung = trois profils ; tout le reste = Administrator
  const an1223 = rechteInKarte(q.schalter), stellt = (e) => (!an1223 || !e.stellt.length ? e.stellt : e.art === "fristen" || e.art === "vertretung" ? EINSTELLEN_PROFILE : ["master"]);
  const darf = (e) => typeof profil === "string" && stellt(e).includes(profil);
  return {
    stand: { heute: heute == null ? null : String(heute), satz: PROBE, profil: profil || null },
    eintraege: eintraege.map((e) => ({ ...e, ...(an1223 ? { stellt: stellt(e) } : {}), darfEinstellen: !e.grau && darf(e) })),
    nichtGemessen: ng,
  };
}

/** La proposition de Vertretung d'une ligne de la matrice (réexport de la règle de l'app, pour l'hôte). */
export { vorschlagFuer };
