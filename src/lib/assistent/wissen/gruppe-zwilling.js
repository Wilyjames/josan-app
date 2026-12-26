// ============================================================
//  JOSAN VOLL (Z1, 13.12.2026) — groupe « zwilling » : Josan est la voix du Zwilling.
//  Concept Zwilling 1213, ch. 7, raccordement 7 (« Une seule voix ») : « Frage an Josan » répond avec la chaîne de
//  l'heure, les prévisions et les scénarios. Contrat : ./vertrag.js.
//
//  Les domaines lisent ce que l'hôte a déjà chargé (welt.data, welt.lnState, welt.file) et ce que
//  modules/assistent/wissen/quellen-zwilling.js a lu UNE fois par les portes des modules du Zwilling
//  (welt.wissen.zwilling*). Une clé du Zwilling éteinte ou un refus du serveur = null = « nicht gelesen ».
//  Lecteurs PURS et synchrones ; tous les calculs sont ceux des modules (stundenKette, kontrolle, vorausblick,
//  entscheidungen, meinZwillingFokus, ketteKompass, lageQuellen, bilanzWoche) — aucun n'est refait ici.
//
//  Faits protégés (ZWILLING_GESCHUETZT de lib/entscheidungen.js, GESCHUETZT de l'étape 2 : paie, absence, maladie) :
//  ils ne sortent jamais de leur écran d'origine — aucun de ces lecteurs ne les recopie ni ne les compte.
//  Aucun montant, aucun taux, aucune donnée de santé ; des profils, jamais une personne en tant que titulaire.
// ============================================================
import { ABSICHT, antwort, nichtGemessen, quelleVon, zahlWort, woerter } from "./vertrag.js";
import { DROLE_LABEL, ansichtenVon } from "../../roles.js";
import { schalterAn } from "../../schalterKarte.js";
import { berlinTag, dayDate, isoDay } from "../../dates.js"; import { einFensterAn, wochenEinFenster } from "../../einFenster1222.js"; import { ketteLage, zeitWort } from "./ketteGemeinsam1222.js";
import { entscheidungen, entscheidungenFuer, entscheidungRang, kritischZuerst, ZWILLING_GESCHUETZT } from "../../entscheidungen.js";
import { GESCHUETZT as ZUSTAND_GESCHUETZT, zustandAn } from "../../../modules/zwillingZustand/zustand.js";
import { verteilungAn } from "../../../modules/zwillingRegler/stand.js";
import {
  GLIEDER, STARTWERTE, stundenKetteAn, ketteSumme, wochenMessen, bedingungenMessen, bedingungsEinsaetze, sollAbleiten, sollJeGlied, frische, frischeText,
} from "../../../modules/zwillingRegler/stundenKette.js";
import { montagVon } from "../../../modules/zwillingRegler/stundenKetteLaden.js";
import { kontrolleAn, ART, befundZeile, traegerText, ursacheText, sortieren, profilName } from "../../../modules/zwillingRegler/etape6/kontrolle.js";
import { abdeckung4Wochen } from "../../../modules/zwillingRegler/etape6/vorausblick.js";
import { bedarfsprognose } from "../../bedarfsprognose.js"; import { nichtLesbar } from "../../nichtLesbar1223.js";
import { reglerAn, STUFEN } from "../../../modules/zwillingRegler/etape7/stand.js";
import { fokusEintraege, fristStatus } from "../../../modules/tagesbericht/meinZwillingFokus.js";
import { meinZwillingAn } from "../../../modules/tagesbericht/schalter.js";
import { VORRAT_STANDARD } from "../../../modules/tagesbericht/vorrat.js";
import { kettenLage, kettenSchritteWartend } from "../../ketten/ketteKompass.js"; import { ketteKlarAn } from "../../ketten/ketteKlar1226.js"; import { ketteKlarAntwort } from "./ketteKlarSatz1226.js";
import { SCHRITT_WORT } from "../../../modules/ketten/wortlaut.js";
import { lektionenFuerLage, baustellenDerWoche } from "../../../modules/erfahrung/lageQuellen.js"; import { lehreOrte } from "../../smart/erfahrungSaetze.js";
import { bilanzZeitraeume, bilanzDerWoche } from "../../smart/bilanzWoche.js"; import { vorausblickZusatz, teilweiseText, ablaufZeile } from "./vorausblickVoll.js";   // Z1 josan:voll_handeln_1213 (AUS : rien de plus)

// ------------------------------------------------------------
//  Petits outils (texte seulement).
// ------------------------------------------------------------
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const zahl = (x) => String(Math.round((Number(x) || 0) * 10) / 10).replace(".", ",");
const std = (h) => `${zahl(h)} Std.`;
const pz = (a) => `${String(Math.round(Number(a) * 1000) / 10).replace(".", ",")} %`;
const datum = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${String(iso).slice(8, 10)}.${String(iso).slice(5, 7)}.` : "");
const profil = (p) => DROLE_LABEL[p] || profilName(p) || txt(p);
const heuteVon = (welt) => berlinTag((welt && welt.jetzt) || new Date()) || isoDay(new Date());
const jetztVon = (welt) => (welt && welt.jetzt) || new Date();
const hat = (p, a) => liste(p && p.absichten).includes(a);
const LAGE = Object.freeze({ view: "lage" });

/** Paie, absence, maladie : ces faits restent sur leur écran d'origine. */
const GESCHUETZT_ALLE = new Set([...ZWILLING_GESCHUETZT, ...ZUSTAND_GESCHUETZT, "arbeitsunfall"]);
const regelAusId = (id) => txt(id).replace(/^kompass:/, "").split(":")[0];
export function istGeschuetzt(e) {
  if (!e) return true;
  return GESCHUETZT_ALLE.has(txt(e.regel)) || GESCHUETZT_ALLE.has(regelAusId(e.id));
}

/** Les semaines du plan entre le lundi précédent et celui de cette semaine (la fenêtre de l'écran « Kette der Stunde »). */
function wochenFenster(weeks, heute) {
  if (einFensterAn()) return wochenEinFenster(liste(weeks), heute);   // PLAN 1222 (fix:ein_fenster_1222) : la fenêtre de tous les écrans
  const mo = montagVon(heute);
  const vor = new Date(`${mo}T12:00:00Z`); vor.setUTCDate(vor.getUTCDate() - 7);
  const von = vor.toISOString().slice(0, 10);
  return liste(weeks).filter((w) => {
    const m = w && w.monday ? dayDate(w.monday, 0) : null;
    const iso = m ? isoDay(m) : "";
    return iso >= von && iso <= mo;
  });
}
function wocheVonHeute(weeks, heute) {
  const mo = montagVon(heute);
  return liste(weeks).find((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m && isoDay(m) === mo; }) || null;
}

// ------------------------------------------------------------
//  ① KETTE DER STUNDE — « Wo verlieren wir diese Woche Stunden? » (étape 3).
// ------------------------------------------------------------
/** Le Soll de chaque maillon, dans l'ordre des sources que l'écran sait lire ici (Leitung, Gesamt-Soll, Startwert). */
function sollDerGlieder(serverSoll) {
  const m = new Map(liste(serverSoll).map((s) => [s && s.ziel, s]));
  const gesamt = m.get("gesamt");
  const out = {};
  for (const g of GLIEDER) {
    if (g.nr === 1) continue;
    const l = m.get(`glied:${g.nr}`);
    out[g.nr] = sollAbleiten({
      leitung: l && l.einheit === "anteil" ? { wert: Number(l.wert), stand: l.stand } : null,
      gesamt: gesamt && g.nr >= 5 && gesamt.einheit === "anteil" ? { wert: Number(gesamt.wert), stand: gesamt.stand } : null,
      start: STARTWERTE[g.nr] != null ? { wert: STARTWERTE[g.nr] } : null,
    });
  }
  return out;
}

export function leseStundenkette(p, welt) {
  const T = "Kette der Stunde";
  const q = quelleVon(welt, "zwillingSoll");
  if (q === undefined || q === null || !stundenKetteAn()) return nichtGemessen(T, LAGE);
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null;
  if (!weeks) return { ...nichtGemessen(T, LAGE), grenze: "Der Wochenplan ist auf diesem Gerät noch nicht gelesen. Keine Zahl wird geschätzt, solange der Plan fehlt." };
  const heute = heuteVon(welt);
  const gem = ketteLage(q);   // PLAN 1222 : la chaîne du Leitstand ; null : la mesure d'hier
  if (gem && gem.fehlt) return { ...nichtGemessen(T, LAGE), grenze: "Die Zahlen des Leitstands sind gerade nicht gelesen. Keine Zahl wird geschätzt." };
  const m = wochenMessen(wochenFenster(weeks, heute), { lnState: welt.lnState && typeof welt.lnState === "object" ? welt.lnState : null, bis: heute, stand: q.stand || null });
  const kette = gem ? gem.kette : ketteSumme(m.jeProjekt), zeit = zeitWort(heute);
  const ziel = { view: "lage", anker: "zwilling.stundenkette" };
  const basis = kette.glieder[0].wirksam;
  if (basis == null) return antwort(`${T}: ${einFensterAn() ? "im gezählten Zeitraum" : "in dieser und der letzten Woche"} ist noch keine Stunde fällig.`, [], { ziel });
  const soll = gem ? gem.soll : sollDerGlieder(q.soll);
  const verlierer = kette.glieder.filter((g) => g.verlust > 0).sort((a, b) => b.verlust - a.verlust);
  const zeile = (g) => {
    const s = soll[g.nr];
    const sollH = s && basis != null ? sollJeGlied(basis, s.wert) : null;
    const proj = liste(g.jeProjekt).slice(0, 2).map((x) => `${x.projekt} ${std(x.verlust)}`).join(", ");
    return { text: `${g.label}: ${std(g.verlust)} verloren · zuständig: ${profil(g.profil)}${sollH != null && g.wirksam < sollH ? ` · Soll ${pz(s.wert)}` : ""}${proj ? ` · ${proj}` : ""}`, ziel };
  };
  const engpass = kette.engpass ? GLIEDER[kette.engpass - 1] : null;
  const nichtGem = kette.glieder.filter((g) => !g.gemessen).map((g) => g.label);
  const grenze = [
    nichtGem.length ? `Nicht gemessen: ${nichtGem.join(", ")}.` : "",
    !q.soll ? "Das Soll der Leitung ist nicht gelesen; es gelten die Startwerte." : "",
    `Stand der Messung: ${frischeText(frische(q.stand, jetztVon(welt)))}.`,
  ].filter(Boolean).join(" ");
  if (p.ueberblick) {
    return antwort(kette.luecke > 0 ? `Kette der Stunde: ${std(kette.luecke)} Lücke${engpass ? `, Engpass ${engpass.label}` : ""}` : `${T}: kein Verlust gemessen`,
      verlierer.slice(0, 3).map(zeile), { ziel });
  }
  const zeilen = verlierer.map(zeile);
  // Les conditions (ch. 3) : les faits de la file traduits en heures bloquées quand ils touchent une Schicht du plan.
  // J3 (13.12, reste de fix1) : sous josan:wissen_kette_1213, une condition bloque des heures À VENIR — les Schichten
  // d'aujourd'hui aux 4 semaines suivantes (bedingungsEinsaetze, comme l'écran de la chaîne) ; AUS : les deux semaines passées.
  const kommend = (() => { try { return schalterAn("josan:wissen_kette_1213") === true; } catch { return false; } })();
  let bedingungen;
  try {
    const faelle = welt.file ? entscheidungenFuer(p.drole, welt.file).filter((e) => !istGeschuetzt(e)) : [];
    bedingungen = bedingungenMessen(faelle, kommend ? bedingungsEinsaetze(weeks, heute, { lnState: welt.lnState && typeof welt.lnState === "object" ? welt.lnState : null, stand: q.stand || null }) : m.einsaetze).filter((b) => b.faelle > 0);
  } catch { bedingungen = []; }
  for (const b of bedingungen) {
    zeilen.push({ text: `Bedingung ${b.label}: ${b.stunden != null ? `${std(b.stunden)} blockiert (${zahlWort(b.faelle, "Fall", "Fälle")}${kommend ? ", nächste 4 Wochen" : ""})` : zahlWort(b.faelle, "Fall", "Fälle")} · zuständig: ${profil(b.profil)}`, ziel });
  }
  const kopf = kette.luecke > 0
    ? `${T} (${zeit}): ${std(basis)} beauftragt, ${std(kette.luecke)} verloren.${engpass ? ` Engpass: ${engpass.label} (${profil(engpass.profil)}).` : ""}`
    : `${T} (${zeit}): ${std(basis)} beauftragt, kein Verlust gemessen.`;
  return antwort(kopf, zeilen, { ziel, grenze });
}

// ------------------------------------------------------------
//  ② WAS DROHT / WAS KOMMT — Ablauf-Kontrolle et Vorausblick (étape 6).
// ------------------------------------------------------------
export function leseVorausblick(p, welt) {
  const T = "Ablauf-Kontrolle und Vorausblick";
  const k = quelleVon(welt, "zwillingAblaufKontrolle");
  const kontrolleGelesen = !!(k && Array.isArray(k.befunde)) && kontrolleAn();
  const data = welt && welt.data;
  let abdeckung = { stand: "nicht_gemessen", wochen: [] };
  if (data && Array.isArray(data.weeks)) {
    try {
      abdeckung = abdeckung4Wochen(bedarfsprognose({
        weeks: data.weeks, sd: data.stammdaten || null, verf: welt.verfuegbarkeit || null,
        antraege: Array.isArray(welt.antraege) ? welt.antraege : null, qualis: Array.isArray(welt.qualis) ? welt.qualis : null,
        projekte: null, jetzt: jetztVon(welt), ...vorausblickZusatz(welt),
      }));
    } catch { abdeckung = { stand: "nicht_gemessen", wochen: [] }; }
  }
  const prognoseGelesen = abdeckung.stand !== "nicht_gemessen";
  if (!kontrolleGelesen && !prognoseGelesen) return nichtGemessen(T, LAGE);
  const ziel = { view: "lage", anker: "zwilling.ablauf-kontrolle" };
  const befunde = kontrolleGelesen ? sortieren(k.befunde) : [];
  const befundZ = (b) => {
    const a = ART[b.art] || ART.uebersprungen;
    const warum = liste(b.ursachen).length ? ` · Warum: ${ursacheText(b.ursachen[0])}` : "";
    return { text: `${a.titel}: ${txt(b.name) || "Ablauf"} · Schritt ${b.nr}/${b.anzahl} · ${befundZeile(b)} · Träger: ${traegerText(b.traeger)}${warum}`, ziel };
  };
  const defizitWochen = abdeckung.wochen.filter((w) => w.defizit > 0);
  const wocheZ = (w) => ({
    text: `KW ${w.kw}: Bedarf ${zahl(w.bedarf)}, Kapazität ${zahl(w.kapazitaet)}, es fehlen ${zahl(w.defizit)}${w.funktionen.length ? ` (${w.funktionen.slice(0, 3).map((f) => `${f.funktion} ${zahl(f.defizit)}`).join(", ")})` : ""}`,
    ziel: { view: "plan" },
  });
  const grenzen = [
    !kontrolleGelesen ? "Die Ablauf-Kontrolle ist nicht gelesen." : "",
    !prognoseGelesen ? (nichtLesbar(abdeckung) ? `Die Vorschau der nächsten vier Wochen: ${nichtLesbar(abdeckung).kurz}.` : "Die Vorschau der nächsten vier Wochen ist nicht gelesen.") : "",
    abdeckung.stand === "teilweise" ? (teilweiseText(abdeckung) || "Die Vorschau ist nur teilweise gemessen (nicht alle Quellen sind auf diesem Gerät geladen).") : "",
  ].filter(Boolean).join(" ");
  if (p.ueberblick) {
    const z = [...befunde.slice(0, 3).map(befundZ), ...defizitWochen.slice(0, 2).map(wocheZ)];
    const teile = [befunde.length ? zahlWort(befunde.length, "Abweichung im Ablauf", "Abweichungen in Abläufen") : "", defizitWochen.length ? zahlWort(defizitWochen.length, "Woche mit Lücke", "Wochen mit Lücke") : ""].filter(Boolean);
    return antwort(teile.length ? `Es droht: ${teile.join(", ")}` : "Es droht nichts, soweit gelesen", z, { ziel });
  }
  const kopfTeile = [];
  if (kontrolleGelesen) kopfTeile.push(befunde.length ? `${zahlWort(befunde.length, "Abweichung", "Abweichungen")} in laufenden Abläufen (${befunde.filter((b) => b.art === "verspaetet").length} in Verzug)` : "keine Abweichung in laufenden Abläufen");
  if (prognoseGelesen) kopfTeile.push(defizitWochen.length ? `in ${zahlWort(defizitWochen.length, "der nächsten vier Wochen", "der nächsten vier Wochen")} fehlt Personal` : "die nächsten vier Wochen sind gedeckt");
  const zeilen = [...befunde.map(befundZ), ...(hat(p, ABSICHT.WER) ? [] : defizitWochen.map(wocheZ)), ...((z) => (z ? [z] : []))(ablaufZeile(welt))];
  return antwort(`Was droht: ${kopfTeile.join("; ")}.`, zeilen, { ziel, ...(grenzen ? { grenze: grenzen } : {}) });
}

// ------------------------------------------------------------
//  ③ WAS IST FÜR MICH OFFEN — la file unique (étape 2), le catalogue (étape 1), mes étapes d'Ablauf.
// ------------------------------------------------------------
export function leseMeinOffen(p, welt) {
  const T = "Für dich offen";
  const file = welt && welt.file;
  const mz = quelleVon(welt, "zwillingMeinZwilling");
  const kat = quelleVon(welt, "zwillingMeineAblaeufe");
  const verteilung = quelleVon(welt, "zwillingKatalog");
  const mzOk = !!(mz && typeof mz === "object");
  const katOk = !!(kat && Array.isArray(kat.schritte));
  if (!file && !mzOk && !katOk) return nichtGemessen(T, LAGE);
  const heute = heuteVon(welt);
  const jetzt = jetztVon(welt);
  let kompass = [];
  if (file) {
    try { kompass = entscheidungenFuer(p.drole, file).filter((e) => e && !e.nichtGemessen && !istGeschuetzt(e)); } catch { kompass = []; }
    kompass.sort((a, b) => kritischZuerst(a, b) || entscheidungRang(b, jetzt) - entscheidungRang(a, jetzt));
  }
  const schritte = fokusEintraege({
    schritte: mzOk && mz.schritte_gelesen !== false ? liste(mz.schritte) : [],
    auftraege: mzOk ? liste(mz.auftraege) : [],
    katalog: katOk ? kat.schritte : [],
    nurKatalog: katOk && rueckbauAn() && katalogVerteilungAn(),   // Z1 étape 8 : zwilling:alt_rueckbau_1213 — « Meine Schritte » lit le catalogue seul
  }, heute);
  const fristText = (f) => {
    const s = fristStatus(f, heute);
    return s === "ueberfaellig" ? ` · überfällig seit ${datum(f)}` : s === "heute" ? " · heute fällig" : f ? ` · Frist ${datum(f)}` : "";
  };
  const kompassZ = (e) => ({ text: `${txt(e.text) || "Entscheidung"}${e.frist ? fristText(e.frist) : ""}`, ziel: e.ziel ? { view: e.ziel, ...(e.anker ? { anker: e.anker } : {}) } : LAGE });
  const schrittZ = (s) => ({ text: `${s.art === "auftrag" ? "Auftrag" : `${txt(s.vorgang) || "Ablauf"}${s.nr ? ` · Schritt ${s.nr}${s.anzahl ? `/${s.anzahl}` : ""}` : ""}`}: ${txt(s.titel)}${fristText(s.frist)}${s.art === "katalog" ? " · zur Kenntnis" : ""}`, ziel: LAGE });
  let zeilen = [...schritte.map(schrittZ), ...kompass.map(kompassZ)];
  if (hat(p, ABSICHT.WANN)) {
    const mitFrist = [...schritte.filter((s) => s.frist).map((s) => ({ f: s.frist, z: schrittZ(s) })), ...kompass.filter((e) => e.frist).map((e) => ({ f: e.frist, z: kompassZ(e) }))]
      .sort((a, b) => String(a.f).localeCompare(String(b.f)));
    zeilen = mitFrist.map((x) => x.z);
  }
  const vertreten = verteilung && Array.isArray(verteilung.vertreten) ? verteilung.vertreten.filter((v) => v && v.durch === p.drole) : [];
  if (verteilungAn() && vertreten.length && !p.ueberblick) zeilen.unshift({ text: `Heute vertrittst du: ${vertreten.map((v) => profil(v.profil)).join(", ")} — deren Punkte kommen zu dir.`, ziel: LAGE });
  const grenzen = [
    !file ? "Die Entscheidungen des Kompass sind auf diesem Gerät noch nicht gelesen." : "",
    !mzOk && meinZwillingAn() ? "Deine Ablauf-Schritte (Mein digitaler Zwilling) sind nicht gelesen." : "",
    !katOk && verteilungAn() ? "Die Schritte aus dem Katalog sind nicht gelesen." : "",
    zustandAn() && !quelleVon(welt, "zwillingZustand") ? "Der gemeinsame Zustand des Servers ist nicht gelesen; die Liste zeigt, was dieses Gerät misst." : "",
    "Punkte zu Lohn und Abwesenheit stehen nur auf ihrem eigenen Bildschirm.",
  ].filter(Boolean).join(" ");
  const ueberfaellig = schritte.filter((s) => fristStatus(s.frist, heute) === "ueberfaellig").length
    + kompass.filter((e) => e.frist && fristStatus(e.frist, heute) === "ueberfaellig").length;
  const teile = [kompass.length ? zahlWort(kompass.length, "Entscheidung", "Entscheidungen") : "", schritte.length ? zahlWort(schritte.length, "Ablauf-Schritt oder Auftrag", "Ablauf-Schritte und Aufträge") : ""].filter(Boolean);
  if (p.ueberblick) return antwort(teile.length ? `Für dich: ${teile.join(", ")}` : `${T}: nichts`, zeilen.slice(0, 3), { ziel: LAGE });
  const kopf = teile.length
    ? `${T}: ${teile.join(" und ")}${ueberfaellig ? `, davon ${ueberfaellig} überfällig` : ""}.`
    : `${T}: gerade nichts, soweit gelesen.`;
  return antwort(kopf, zeilen, { ziel: LAGE, grenze: grenzen });
}

// ------------------------------------------------------------
//  ④ REGLER UND SELBSTSTÄNDIGKEIT (étape 7) — « Was wäre wenn » : FACH.SIMULATION.
// ------------------------------------------------------------
const SIMULATION_HINWEIS = "Ein „Was wäre, wenn …“ rechnet der Simulator im Regler (Reiter Szenarien); frag mich direkt „Was wäre, wenn …“, dann spiele ich es durch.";
export function leseRegler(p, welt) {
  const T = "Regler und Selbstständigkeit";
  const r = quelleVon(welt, "zwillingRegler");
  const a = quelleVon(welt, "zwillingAutonomie");
  const rOk = !!(r && typeof r === "object" && reglerAn());
  const aOk = !!(a && Array.isArray(a.zeilen) && reglerAn());
  if (!rOk && !aOk) return { ...nichtGemessen(T, LAGE), grenze: `Der Regler ist auf diesem Gerät noch nicht gelesen. ${SIMULATION_HINWEIS}` };
  const ziel = { view: "lage", anker: "zwilling.regler.karte" };
  const ziele = rOk ? liste(r.ziele) : [];
  const zielZ = (z) => {
    const q = z.ist && z.ist.quote;
    const soll = z.soll != null ? Number(z.soll) : 90;
    return { text: q == null ? `${txt(z.name)}: keine Schritte in den letzten 4 Wochen` : `${txt(z.name)}: Ist ${zahl(q)} % · Soll ${zahl(soll)} %${z.soll == null ? " (abgeleitet)" : ""}`, ziel };
  };
  const unter = ziele.filter((z) => z.ist && z.ist.quote != null && Number(z.ist.quote) < (z.soll != null ? Number(z.soll) : 90))
    .sort((x, y) => Number(x.ist.quote) - Number(y.ist.quote));
  if (p.ueberblick) return antwort(unter.length ? `Regler: ${zahlWort(unter.length, "Ziel", "Ziele")} unter Soll` : "Regler: alle Ziele im Soll", unter.slice(0, 3).map(zielZ), { ziel });
  const zeilen = [...unter.map(zielZ), ...ziele.filter((z) => !unter.includes(z)).map(zielZ)];
  let autonomieKopf = "";
  if (aOk) {
    const zeilenA = a.zeilen.filter(Boolean);
    const jeStufe = STUFEN.map((s) => [s, zeilenA.filter((z) => Number(z.stufe) === s.n).length]).filter(([, n]) => n > 0);
    autonomieKopf = ` Selbstständigkeit: ${jeStufe.map(([s, n]) => `${n} auf Stufe ${s.n} (${s.name})`).join(", ") || "keine Zeile"}.`;
    // Une ligne nommée dans la question (« Welche Stufe hat Ersatz bestätigen? »).
    const w = woerter(p.text).filter((x) => x.length >= 5);
    const treffer = w.length ? zeilenA.filter((z) => { const n = woerter(`${z.e} ${z.b} ${z.m}`); return w.some((x) => n.some((y) => y.startsWith(x))); }) : [];
    for (const z of treffer.slice(0, 8)) {
      const s = STUFEN[Number(z.stufe) - 1];
      zeilen.unshift({ text: `${txt(z.e)}: Stufe ${z.stufe}${s ? ` (${s.name})` : ""}${Number(z.grenze) < 4 ? ` · Grenze ${z.grenze}` : ""}${z.verlauf ? ` · 4 Wochen: ${z.verlauf.ausgefuehrt || 0} ausgeführt, ${z.verlauf.korrigiert || 0} korrigiert` : ""}`, ziel: { view: "lage", anker: "zwilling.regler.karte" } });
    }
  }
  const offeneSzenarien = rOk ? liste(r.szenarien).filter((s) => s && !s.angenommen_am && !s.verworfen_am) : [];
  if (offeneSzenarien.length) zeilen.push({ text: `${zahlWort(offeneSzenarien.length, "Szenario wartet", "Szenarien warten")} auf Übernahme oder Verwerfen.`, ziel });
  const kopf = `${T}: ${rOk ? (ziele.length ? `${zahlWort(ziele.length, "Ziel", "Ziele")}, ${unter.length} unter Soll.` : "noch kein Ablauf-Modell.") : "Ziele nicht gelesen."}${autonomieKopf}`;
  const wer = rOk && r.darf_regeln !== true ? "Einstellen kann nur die Geschäftsführung oder der Administrator." : "";
  return antwort(kopf, zeilen, { ziel, grenze: [wer, !aOk ? "Die Stufen der Selbstständigkeit sind nicht gelesen." : "", SIMULATION_HINWEIS].filter(Boolean).join(" ") });
}

// ------------------------------------------------------------
//  ⑤ ERFAHRUNG — les leçons qui valent pour la même situation (chantiers de la semaine).
// ------------------------------------------------------------
export function leseErfahrung(p, welt) {
  const T = "Erfahrung und Lehren";
  const lehren = quelleVon(welt, "zwillingLehren");
  if (lehren === undefined || lehren === null) return nichtGemessen(T, LAGE);
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null;
  const woche = weeks ? wocheVonHeute(weeks, heuteVon(welt)) : null;
  let orte = woche ? baustellenDerWoche(woche) : [];
  // La même situation : un chantier de la semaine nommé dans la question.
  const n = woerter(p.text).join(" ");
  const genannt = liste(orte).filter((b) => { const name = woerter(typeof b === "string" ? b : b && b.name).join(" "); return name && n.includes(name); });
  if (genannt.length) orte = genannt;
  // 26.12 : derselbe Tag, dieselben Baustellen und derselbe Knopf wie in der Lage (hier fiel der Knopf oft auf die Lage selbst zurück)
  const heute = heuteVon(welt), treffer = lektionenFuerLage(lehren, { baustellen: orte, ...(heute ? { heute } : {}), erlaubt: ansichtenVon(p.drole) || [] }) || [];
  const zeile = (l) => ({
    text: `${txt(l.text)}${l.baustelle ? ` · ${lehreOrte(l)}` : ""}${l.stand === "unklar" ? ` · gilt vielleicht${l.fehlt.length ? ` (unbekannt: ${l.fehlt.join(", ")})` : ""}` : ""}`,
    ziel: l.ziel && l.ziel.view ? l.ziel : LAGE,
  });
  const sicher = treffer.filter((l) => l.stand === "treffen");
  if (p.ueberblick) return antwort(sicher.length ? `Erfahrung: ${zahlWort(sicher.length, "Lehre gilt", "Lehren gelten")} diese Woche` : "Erfahrung: keine Lehre für diese Woche", sicher.slice(0, 3).map(zeile), { ziel: LAGE });
  const grenze = !woche ? "Der Wochenplan dieser Woche ist nicht gelesen: ohne Baustelle gibt es keine Situation, an der eine Lehre hängt." : "Geschlossene Lehren kommen nicht wieder.";
  const wo = genannt.length ? ` für ${genannt.map((b) => (typeof b === "string" ? b : b.name)).join(", ")}` : " für die Baustellen dieser Woche";
  return antwort(treffer.length ? `${T}${wo}: ${zahlWort(sicher.length, "Lehre gilt", "Lehren gelten")}${treffer.length > sicher.length ? `, ${treffer.length - sicher.length} vielleicht` : ""}.` : `${T}${wo}: keine Lehre.`,
    treffer.map(zeile), { ziel: LAGE, grenze });
}

// ------------------------------------------------------------
//  ⑥ KETTEN — ce qui court, ce qui attend qui, depuis quand.
// ------------------------------------------------------------
const KETTE_WORT = Object.freeze({
  abwesenheit: "Ersatz bei Abwesenheit", baustellenende: "Baustellenende", neuer_auftrag: "Neuer Auftrag", aufnahme: "Aufnahme",
  audit_probe: "Audit-Probe", erneuerung_nachweis: "Nachweis erneuern", erneuerung_tuev: "TÜV erneuern",
  erneuerung_fuehrerschein: "Führerschein erneuern", erneuerung_material: "Material erneuern", ersatz_schichten: "Ersatz für Schichten",
  funktion_folge: "Ablauf",
});
const schrittWort = (s) => SCHRITT_WORT[`kette.schritt.${s}`] || txt(s).replace(/_/g, " ");
export function leseKetten(p, welt) {
  const T = "Ketten";
  const ketten = quelleVon(welt, "zwillingKetten");
  if (!Array.isArray(ketten)) return nichtGemessen(T, LAGE);
  const lage = kettenLage(p.drole, ketten);
  if (!lage.gelesen) return nichtGemessen(T, LAGE); if (ketteKlarAn()) return ketteKlarAntwort(p, lage, { T, ziel: LAGE, schrittWort, profil });   // SMART · KETTE 26.12 : Wily dit la même chose que la carte (ketteKlarSatz1226.js)
  const art = (x) => (x === "freigabe" ? "wartet auf dein Ja" : x === "antwort" ? "wartet auf deine Antwort" : "wartet auf dich");
  const mir = lage.wartetAufDich.map((w) => ({ text: `${schrittWort(w.schritt)} — ${KETTE_WORT[w.kette] || "Kette"}${w.name ? ` · ${w.name}` : ""} · ${art(w.art)}${w.seit ? ` seit ${datum(berlinTag(w.seit))}` : ""}`, ziel: LAGE }));
  if (p.ueberblick) return antwort(mir.length ? `Ketten: ${zahlWort(mir.length, "Schritt wartet", "Schritte warten")} auf dich` : "Ketten: nichts wartet auf dich", mir.slice(0, 3), { ziel: LAGE });
  const zeilen = [...mir];
  if (hat(p, ABSICHT.WER) || hat(p, ABSICHT.LISTE) || hat(p, ABSICHT.STATUS)) {
    for (const w of liste(kettenSchritteWartend(ketten)).filter((x) => !x.fuer.includes(p.drole))) {
      zeilen.push({ text: `${schrittWort(w.schritt)} — ${KETTE_WORT[w.kette] || "Kette"}${w.name ? ` · ${w.name}` : ""} · wartet auf ${w.fuer.length ? w.fuer.map(profil).join(", ") : "ein anderes Profil"}`, ziel: LAGE });
    }
  }
  return antwort(`${T}: ${zahlWort(lage.laeuft, "läuft", "laufen")}, ${zahlWort(lage.wartetAufDich.length, "Schritt wartet", "Schritte warten")} auf dich, ${lage.wartetAufAndere || 0} auf andere Profile.`, zeilen, { ziel: LAGE });
}

// ------------------------------------------------------------
//  ⑦ NETZ — ce que mon profil reçoit : Signale, Aufträge, étapes, Vertretung (Mein digitaler Zwilling).
// ------------------------------------------------------------
const SIGNAL_TEXT = new Map(VORRAT_STANDARD.filter((x) => x && x.typ && x.aufgabe).map((x) => [x.typ, x.aufgabe]));
const signalText = (typ) => SIGNAL_TEXT.get(typ) || txt(typ).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
export function leseNetz(p, welt) {
  const T = "Netz: was du bekommst";
  const mz = quelleVon(welt, "zwillingMeinZwilling");
  if (!mz || typeof mz !== "object" || !meinZwillingAn()) return nichtGemessen(T, LAGE);
  const heute = heuteVon(welt);
  const funktionen = liste(mz.funktionen).map((f) => txt(f && (f.name || f.funktion || f))).filter(Boolean);
  const signale = liste(mz.signale).map((g) => ({ text: `Signal: ${signalText(g.typ)}${g.funktion ? ` · ${g.funktion}` : ""}`, ziel: LAGE }));
  const auftraege = liste(mz.auftraege).filter((a) => !(a.empfang && a.empfang.art))
    .map((a) => ({ text: `Auftrag: ${txt(a.titel) || "Auftrag"}${a.funktion ? ` · ${a.funktion}` : ""}${a.als === "vertretung" ? " · in Vertretung" : ""}${a.frist ? ` · Frist ${datum(a.frist)}` : ""}`, ziel: LAGE }));
  const schritte = mz.schritte_gelesen === false ? null : liste(mz.schritte);
  const v = mz.vertretung || {};
  const ichVertrete = liste(v.ich_vertrete).map((x) => ({ text: `Du vertrittst: ${txt(x.funktion)} · ${x.datum === heute ? "heute" : datum(x.datum)}`, ziel: LAGE }));
  const michVertreten = liste(v.mich_vertreten).length;
  if (p.ueberblick) {
    const offen = [...auftraege, ...signale];
    return antwort(offen.length ? `Netz: ${[auftraege.length ? zahlWort(auftraege.length, "Auftrag", "Aufträge") : "", signale.length ? zahlWort(signale.length, "Signal", "Signale") : ""].filter(Boolean).join(", ")}` : "Netz: nichts Neues", offen.slice(0, 3), { ziel: LAGE });
  }
  if (!funktionen.length && !(schritte && schritte.length)) return antwort("Dir ist heute keine Funktion zugeordnet: das Netz schickt dir gerade nichts.", ichVertrete, { ziel: LAGE });
  const kopf = `${T}${funktionen.length ? ` (Funktionen: ${funktionen.join(", ")})` : ""}: ${[
    schritte ? zahlWort(schritte.length, "Ablauf-Schritt", "Ablauf-Schritte") : "Ablauf-Schritte nicht gelesen",
    zahlWort(auftraege.length, "offener Auftrag", "offene Aufträge"), zahlWort(signale.length, "Signal", "Signale")].join(", ")}.`;
  const zeilen = [...auftraege, ...signale, ...ichVertrete,
    ...(michVertreten ? [{ text: `Für deine Funktionen ${michVertreten === 1 ? "ist 1 Vertretung" : `sind ${michVertreten} Vertretungen`} eingetragen.`, ziel: LAGE }] : [])];
  return antwort(kopf, zeilen, { ziel: LAGE });
}

// ------------------------------------------------------------
//  ⑧ BILANZ DER WOCHE — ce que la file est devenue ; les heures sauvées ne sont pas encore mesurées.
// ------------------------------------------------------------
export function leseBilanz(p, welt) {
  const T = "Bilanz der Woche";
  const wochen = quelleVon(welt, "zwillingBilanzWochen");
  if (wochen === undefined || wochen === null) return nichtGemessen(T, LAGE);
  const jetzt = jetztVon(welt);
  const zr = bilanzZeitraeume(wochen, { jetzt });
  const ziel = { view: "lage", anker: "lage.bilanz-tor" };
  const grenzeStunden = "Gerettete Stunden misst die Bilanz noch nicht: sie zählt Fälle, keine Stunden.";
  if (!Array.isArray(zr) || !zr.length) return antwort(`${T}: noch keine Momentaufnahme dieser Woche.`, [], { ziel, grenze: `Die Bilanz beginnt mit der ersten Momentaufnahme auf der Lage. ${grenzeStunden}` });
  let fileJetzt;
  try { fileJetzt = welt.file ? entscheidungen(welt.file) : null; } catch { fileJetzt = null; }
  const b = bilanzDerWoche(zr[0], { fileJetzt, akten: welt.file && Array.isArray(welt.file.akten) ? welt.file.akten : null });
  const n = (l) => (l && l.gelesen ? liste(l.liste).filter((x) => !GESCHUETZT_ALLE.has(regelAusId(x.id))).length : null);
  const teile = [
    ["erledigt (mit Handlung)", n(b.angenommen)], ["verschwunden, Ursache nicht gemessen", n(b.verschwunden)],
    ["vertagt", n(b.vertagt)], ["abgelehnt", n(b.abgelehnt)], ["als Entscheidung festgehalten", n(b.geschlossen)],
  ];
  const zeilen = teile.map(([w, x]) => ({ text: x == null ? `${w}: nicht gelesen` : `${x} ${w}`, ziel }));
  if (p.ueberblick) return antwort(`Bilanz: ${teile.filter(([, x]) => x).map(([w, x]) => `${x} ${w}`).join(", ") || "keine Bewegung"}`, [], { ziel });
  const kw = zr[0].kw ? `KW ${zr[0].kw}` : `seit ${datum(zr[0].von)}`;
  return antwort(`${T} (${kw}): ${teile.filter(([, x]) => x).map(([w, x]) => `${x} ${w}`).join(", ") || "keine Bewegung"}.`, zeilen, { ziel, grenze: grenzeStunden });
}

// ------------------------------------------------------------
//  ⑨ DIAGNOSE DES ZWILLINGS — quelles parties sont allumées, lues, et de quand date la mesure.
// ------------------------------------------------------------
const ORGANE = Object.freeze([
  { name: "Gemeinsamer Zustand", an: zustandAn, quelle: "zwillingZustand", stand: (d) => d.gelesenAm },
  { name: "Katalog-Verteilung", an: verteilungAn, quelle: "zwillingKatalog", stand: (d) => d.gelesenAm },
  { name: "Kette der Stunde", an: stundenKetteAn, quelle: "zwillingSoll", stand: (d) => d.stand, ansicht: "gfcockpit" },
  { name: "Ablauf-Kontrolle", an: kontrolleAn, quelle: "zwillingAblaufKontrolle", stand: (d) => d.stand || null },
  { name: "Regler", an: reglerAn, quelle: "zwillingRegler", stand: () => null },
  { name: "Mein digitaler Zwilling", an: meinZwillingAn, quelle: "zwillingMeinZwilling", stand: () => null },
]);
const an = (f) => { try { return f() === true; } catch { return false; } };
export function leseDiagnose(p, welt) {
  const T = "Zustand des Zwillings";
  const menu = new Set(ansichtenVon(p.drole) || []);
  const jetzt = jetztVon(welt);
  const organe = ORGANE.filter((o) => !o.ansicht || menu.has(o.ansicht));
  const befund = organe.map((o) => {
    if (!an(o.an)) return { o, art: "aus" };
    const d = quelleVon(welt, o.quelle);
    if (d === undefined || d === null) return { o, art: "nicht" };
    const s = o.stand(d);
    const f = s ? frische(s, jetzt) : null;
    return { o, art: f && f.stufe === "veraltet" ? "veraltet" : "gelesen", f };
  });
  const text = (b) => b.art === "aus" ? `${b.o.name}: ausgeschaltet`
    : b.art === "nicht" ? `${b.o.name}: an · nicht gelesen`
    : `${b.o.name}: an · gelesen${b.f ? ` ${frischeText(b.f)}` : ""}${b.art === "veraltet" ? " · veraltet" : ""}`;
  const plan = welt && welt.data && Array.isArray(welt.data.weeks);
  const zeilen = befund.map((b) => ({ text: text(b), ziel: LAGE }));
  zeilen.push({ text: plan ? "Wochenplan: gelesen" : "Wochenplan: nicht gelesen", ziel: { view: "plan" } });
  zeilen.push({ text: welt && welt.file ? "Entscheidungen des Kompass: gelesen" : "Entscheidungen des Kompass: nicht gelesen", ziel: LAGE });
  if (p.ueberblick) {
    const alt = befund.filter((b) => b.art === "veraltet");
    return antwort(alt.length ? `Zwilling: ${zahlWort(alt.length, "Messung ist veraltet", "Messungen sind veraltet")}` : "Zwilling: Messungen aktuell", alt.map((b) => ({ text: text(b), ziel: LAGE })), { ziel: LAGE });
  }
  const anZahl = befund.filter((b) => b.art !== "aus").length;
  const gelesen = befund.filter((b) => b.art === "gelesen" || b.art === "veraltet").length;
  return antwort(`${T}: ${anZahl} von ${befund.length} Teilen eingeschaltet, ${gelesen} gelesen.`, zeilen,
    { ziel: LAGE, grenze: "Eine Messung älter als 24 Stunden heißt „veraltet“ und gilt nicht als sicherer Wert." });
}

// ------------------------------------------------------------
//  LES DOMAINES.
// ------------------------------------------------------------
export const DOMAENEN = [
  {
    id: "zwilling_stundenkette", titel: "Kette der Stunde", ansicht: "gfcockpit", quelle: "zwillingSoll",
    beispiel: "Wo verlieren wir diese Woche Stunden?",
    objekte: {
      de: ["stundenkette", "kette der stunde", "verlieren wir", "stunden verlieren", "stunden verloren", "verlorene stunden", "stundenverlust", "engpass der woche", "goulot", "stundenlücke", "stundenkete", "stundekette"],
      fr: ["chaine des heures", "chaine de l heure", "perdons nous", "heures perdues", "perte d heures", "goulot d etranglement"],
      en: ["hour chain", "chain of hours", "hours lost", "losing hours", "lose hours", "bottleneck"],
      tr: ["saat zinciri", "saat kaybi", "kaybettigimiz saat", "saat kaybediyoruz"],
      pl: ["lancuch godzin", "tracimy godziny", "utracone godziny", "waskie gardlo"],
      ro: ["lantul orelor", "pierdem ore", "ore pierdute", "gatuire"],
    },
    leser: leseStundenkette,
  },
  {
    id: "zwilling_vorausblick", titel: "Was droht, was kommt", ansicht: "lage", quelle: "zwillingAblaufKontrolle",
    beispiel: "Was droht?",
    objekte: {
      de: ["droht", "was droht", "was kommt", "vorausblick", "ablaufkontrolle", "ablauf kontrolle", "schritt in verzug", "verzug", "übersprungen", "vorrausblick"],
      fr: ["menace", "ce qui menace", "qu est ce qui arrive", "a venir", "controle du deroulement", "en retard dans le deroulement"],
      en: ["threat", "what is coming", "what s coming", "outlook", "process control", "overdue step"],
      tr: ["tehdit", "ne geliyor", "ongoru", "gecikme"],
      pl: ["zagrozenie", "co nadchodzi", "prognoza ryzyka", "opoznienie"],
      ro: ["amenintare", "ce urmeaza", "perspectiva", "intarziere"],
    },
    leser: leseVorausblick,
  },
  {
    id: "zwilling_mein_offen", titel: "Für dich offen", ansicht: "lage", quelle: "zwillingMeineAblaeufe",
    beispiel: "Was ist für mich offen?",
    objekte: {
      de: ["für mich", "fuer mich", "bei mir", "liegt bei mir", "meine abläufe", "meine ablaufschritte", "meine schritte", "mein zwilling", "mein digitaler zwilling", "meine punkte"],
      fr: ["pour moi", "ouvert pour moi", "mes deroulements", "mes etapes", "mon jumeau"],
      en: ["for me", "my steps", "my processes", "my twin", "on my desk"],
      tr: ["benim icin", "bende ne var", "adimlarim", "ikizim"],
      pl: ["dla mnie", "moje kroki", "moj blizniak"],
      ro: ["pentru mine", "pasii mei", "geamanul meu"],
    },
    leser: leseMeinOffen,
  },
  {
    id: "zwilling_regler", titel: "Regler und Selbstständigkeit", ansicht: "lage", quelle: "zwillingRegler",
    beispiel: "Welche Stufe der Selbstständigkeit gilt?",
    objekte: {
      de: ["regler", "selbstständigkeit", "selbststaendigkeit", "autonomie", "autonomiestufe", "stufe der selbstständigkeit", "szenario", "szenarien", "sollwert", "regeler", "autonomi"],
      fr: ["regulateur", "reglage du jumeau", "autonomie", "niveau d autonomie", "scenario", "scenarios"],
      en: ["regulator", "autonomy", "autonomy level", "scenario", "scenarios"],
      tr: ["regulator", "otonomi", "ozerklik", "senaryo"],
      pl: ["regulator", "autonomia", "poziom autonomii", "scenariusz"],
      ro: ["regulator", "autonomie", "nivel de autonomie", "scenariu"],
    },
    leser: leseRegler,
  },
  {
    id: "zwilling_erfahrung", titel: "Erfahrung und Lehren", ansicht: "lage", quelle: "zwillingLehren",
    beispiel: "Welche Lehren gelten diese Woche?",
    objekte: {
      de: ["erfahrung", "erfahrungen", "lehre", "lehren", "lektion", "lektionen", "gelernt", "erfarung", "erfahung"],
      fr: ["experience", "lecon", "lecons", "retour d experience"],
      en: ["lesson", "lessons", "lessons learned", "experience"],
      tr: ["tecrube", "deneyim", "ders", "dersler"],
      pl: ["lekcja", "lekcje", "doswiadczenie"],
      ro: ["lectie", "lectii", "experienta"],
    },
    leser: leseErfahrung,
  },
  {
    id: "zwilling_ketten", titel: "Ketten", ansicht: "lage", quelle: "zwillingKetten",
    beispiel: "Welche Ketten laufen?",
    objekte: {
      de: ["kette", "ketten", "laufende ketten", "ersatzkette", "kettenschritt", "ketttte"],
      fr: ["chaine", "chaines", "chaine en cours"],
      en: ["chain", "chains", "running chains"],
      tr: ["zincir", "zincirler"],
      pl: ["lancuch", "lancuchy"],
      ro: ["lant", "lanturi"],
    },
    leser: leseKetten,
  },
  {
    id: "zwilling_netz", titel: "Netz und Signale", ansicht: "lage", quelle: "zwillingMeinZwilling",
    beispiel: "Welche Signale bekomme ich?",
    objekte: {
      de: ["signal", "signale", "meine signale", "netz", "das netz", "meine vertretung", "meine funktionen", "meine aufträge im netz", "singale"],
      fr: ["signal", "signaux", "le reseau", "mes fonctions", "ma suppleance"],
      en: ["signal", "signals", "the network", "my functions", "my deputy"],
      tr: ["sinyal", "sinyaller", "ag", "fonksiyonlarim"],
      pl: ["sygnal", "sygnaly", "siec", "moje funkcje"],
      ro: ["semnal", "semnale", "reteaua", "functiile mele"],
    },
    leser: leseNetz,
  },
  {
    id: "zwilling_bilanz", titel: "Bilanz der Woche", ansicht: "koord", quelle: "zwillingBilanzWochen", ueberblick: false,
    beispiel: "Wie ist die Bilanz der Woche?",
    objekte: {
      de: ["wochenbilanz", "bilanz der woche", "gerettete stunden", "stunden gerettet", "gesparte stunden", "wochenbilnaz"],
      fr: ["bilan de la semaine", "bilan hebdomadaire", "heures sauvees", "heures sauvegardees"],
      en: ["weekly review", "week balance", "hours saved", "saved hours"],
      tr: ["haftalik bilanco", "haftanin bilancosu", "kurtarilan saat"],
      pl: ["bilans tygodnia", "uratowane godziny"],
      ro: ["bilantul saptamanii", "ore salvate"],
    },
    leser: leseBilanz,
  },
  {
    id: "zwilling_diagnose", titel: "Zustand des Zwillings", ansicht: "lage", quelle: "zwillingZustand",
    beispiel: "Wie aktuell ist der Zwilling?",
    objekte: {
      de: ["zwilling", "digitaler zwilling", "zwilling diagnose", "zwillingsdiagnose", "frische der messung", "messungen", "zwiling", "zwilliing"],
      fr: ["jumeau", "jumeau numerique", "diagnostic du jumeau", "fraicheur des mesures"],
      en: ["twin", "digital twin", "twin diagnosis", "measurement freshness"],
      tr: ["ikiz", "dijital ikiz", "olcumler"],
      pl: ["blizniak", "cyfrowy blizniak", "pomiary"],
      ro: ["geaman", "geamanul digital", "masuratori"],
    },
    leser: leseDiagnose,
  },
];
// Z1 · étape 8 (13.12) : la même règle que l'écran « Mein Zwilling » (zwilling:alt_rueckbau_1213 + catalogue AN).
import { rueckbauAn } from "../../../modules/zwillingRegler/etape8/schalter.js";
import { verteilungAn as katalogVerteilungAn } from "../../../modules/zwillingRegler/stand.js";
