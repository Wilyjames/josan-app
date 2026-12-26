// JOSAN VOLL (Z1, 13.12.2026) — groupe « ressourcen » : les domaines de l'app que Josan lit.
// Contrat : ./vertrag.js. Chaque entrée : { id, titel, ansicht, objekte, beispiel, quelle, leser(p, welt) }.
//
// Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft, Material, Dokumente &
// Postfach, Pflichten & Qualifikationen, Stammdaten. Les lecteurs sont PURS :
// ils lisent `welt` (welt.wissen[r_*] rempli par quellen-ressourcen.js,
// welt.file = le monde de la file, welt.data = le plan) et appellent les
// fonctions de calcul DÉJÀ écrites des modules. Aucun réseau, aucune écriture.
//
// Interdits tenus ici : aucun montant (Tankgeld, Miete, Lohn), aucune donnée
// de santé (les pièces « medizinisch » sont filtrées par la source ET ici),
// aucune adresse privée ni téléphone (Stammdaten : noms et fonctions seuls).
import { antwort, nichtGemessen, quelleVon, ABSICHT, zahlWort } from "./vertrag.js";
import { normalisieren } from "../lesehilfe.js";
import { ansichtenVon } from "../../roles.js"; import { namenUngelesen } from "../../../modules/verwaltung/nameUngelesen1223.js";
import { berlinDatum, berlinTag } from "../../dates.js"; import { schalterAn } from "../../schalterKarte.js";
import { clean, gleicherName } from "../../format.js";
import { aktiveBaustellenNamen } from "../../woche.js";
import { KUNDEN_STANDARD } from "../../stammdaten.js";
import { normFunktion, funktionsCode } from "../../funktionen.js";
import { fahrzeugTuevQuelle } from "../../vorschau/fuhrpark.js";
import { materialRueckgabeQuelle } from "../../vorschau/material.js";
import {
  tuevInfo, statusInfo, wartungFaellig, mitarbeiterFuerFahrzeugAm, fahrzeugFuerMitarbeiterAm,
  fuehrerscheinStatus, fuehrerscheinBestand, panneStatusInfo, FAHRZEUG_STATUS,
} from "../../../modules/fuhrpark/logic.js";
import { kraftstoffOffenZahl, belegeFehlenZahl, belegFehlt, belegFehltSeitTagen } from "../../../modules/kraftstoff/logic.js";
import { plausibilitaet, plausiUmfeldAus, PLAUSI_WORT } from "../../../modules/kraftstoff/plausibilitaet.js";
import { bettenListe, belegungAm, maUnterkunftAm } from "../../../modules/unterkunft/logic.js";
import { freiePlaetze } from "../../../modules/fahrgemeinschaft/logic.js";
import { artikelStand, traegerAnteile, normName } from "../../../modules/material/logic.js";
import { bestandNiedrigNotifikationen, BESTAND_NIEDRIG_PRAEFIX } from "../../../modules/notifications/ereignisse.js";
import { laeuftAbListe, dokumenteVon, funktionenVon } from "../../../modules/verwaltung/logic.js";
import { postfachBaustellen } from "../../../modules/dateien/logic.js"; import { planbarFrageAn, fragtPlanbar, planbarAntwort } from "./planbar1224.js";

// ------------------------------------------------------------
//  Petits outils communs.
// ------------------------------------------------------------
const txt = (v) => clean(v == null ? "" : String(v));
const flach = (s) => ` ${normalisieren(s).replace(/ß/g, "ss").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()} `;
const hat = (p, a) => !!(p && Array.isArray(p.absichten) && p.absichten.includes(a));
const jetztVon = (welt) => {
  const j = welt && welt.jetzt;
  const d = j ? new Date(j) : new Date();
  return Number.isNaN(d.getTime()) ? new Date() : d;
};
const heuteVon = (welt) => berlinTag(jetztVon(welt));
const tag = (iso) => (txt(iso) ? berlinDatum(String(iso).slice(0, 10)) : "");
/** welt.file[k] : undefined = pas mesuré. */
const fileVon = (welt, k) => {
  const f = welt && welt.file;
  if (!f || typeof f !== "object" || !(k in f)) return undefined;
  return f[k];
};
const listeOder = (v) => (Array.isArray(v) ? v.filter(Boolean) : null);
const stamm = (welt) => (welt && welt.data && welt.data.stammdaten) || null;
const mitarbeiterVon = (welt) => { const s = stamm(welt); return s && Array.isArray(s.mitarbeiter) ? s.mitarbeiter.filter(Boolean) : null; };
const weeksVon = (welt) => (welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null);
const nameVon = (welt, id, ersatz = "") => {
  const m = (mitarbeiterVon(welt) || []).find((x) => x && txt(x.id) && txt(x.id) === txt(id));
  return txt(m && m.name) || txt(ersatz);
};
/** La personne que la phrase nomme (nom complet, ou nom de famille de 4 lettres et plus). */
function personImText(p, welt) {
  const n = flach(p && p.text);
  const liste = mitarbeiterVon(welt) || [];
  let best = null; let len = 0;
  for (const m of liste) {
    const voll = flach(m.name).trim();
    if (!voll) continue;
    if (n.includes(` ${voll} `) && voll.length > len) { best = m; len = voll.length; continue; }
    const teile = voll.split(" ").filter((t) => t.length >= 4);
    const nach = teile[teile.length - 1];
    if (nach && n.includes(` ${nach} `) && nach.length > len) { best = m; len = nach.length; }
  }
  return best;
}
/** Le droit d'un sous-domaine, par la même règle que la porte (vue du menu vivant). */
function darfHier(d, p) {
  if (!d) return false;
  if (!d.ansicht) return !!(p && p.drole);
  let menu = [];
  try { menu = ansichtenVon(p && p.drole) || []; } catch { menu = []; }
  return (Array.isArray(d.ansicht) ? d.ansicht : [d.ansicht]).some((a) => menu.includes(a));
}
/** Une phrase qui vise un SOUS-sujet d'un domaine large (« TÜV der Fahrzeuge ») est
 *  rendue au lecteur de ce sous-sujet — seulement si le profil a sa vue. */
function unterthema(p, welt, regeln) {
  if (!p || p.ueberblick) return null;
  const n = flach(p.text);
  for (const [re, id] of regeln) {
    if (!re.test(n)) continue;
    const d = DOMAENEN.find((x) => x.id === id);
    if (d && darfHier(d, p)) return d.leser(p, welt);
  }
  return null;
}
/** Aperçu : un kopf court et seulement l'ouvert ; rien d'ouvert → zeilen vides. */
const ueberblickAntwort = (kopf, zeilen, ziel) => antwort(kopf, zeilen && zeilen.length ? zeilen : [], { ziel, max: 5 });
/** Masque une pièce dont le nom laisse lire une donnée de santé. */
const MEDIZIN = /(arzt|aerzt|medizin|tauglich|untersuchung|gesundheit|impf|kranken|\bg ?2[0-9]\b|psych|seh ?test|hoer ?test|blut)/;
const ohneMedizin = (titel) => (MEDIZIN.test(flach(titel)) ? "vertraulicher Nachweis" : txt(titel));

// ------------------------------------------------------------
//  FUHRPARK
// ------------------------------------------------------------
const FZ_Q = "r_fuhrpark";
const fzName = (f) => [txt(f && f.kennzeichen), txt(f && f.name)].filter(Boolean).join(" · ") || "Fahrzeug";
const fuhrpark = (welt) => { const s = quelleVon(welt, FZ_Q); return s && typeof s === "object" ? s : null; };
/** Le titulaire du véhicule AUJOURD'HUI : la période du jour (Zuordnung), sinon le miroir du véhicule. */
function fahrerVon(f, src, welt) {
  const z = mitarbeiterFuerFahrzeugAm(src.zuordnungen || [], f.id, heuteVon(welt));
  if (z && txt(z.mitarbeiterId || z.mitarbeiterName)) return { name: txt(z.mitarbeiterName) || nameVon(welt, z.mitarbeiterId), seit: txt(z.von) };
  if (txt(f.mitarbeiterId)) return { name: nameVon(welt, f.mitarbeiterId, f.mitarbeiterName), seit: "" };
  return null;
}
function fahrzeugImText(p, src) {
  const n = flach(p.text).replace(/ /g, "");
  return (src.fahrzeuge || []).find((f) => {
    const k = flach(f && f.kennzeichen).replace(/ /g, "");
    return k.length >= 4 && n.includes(k);
  }) || null;
}

const FZ_UNTER = [
  [/ (tuv|tuev|hauptuntersuchung|wartung|inspektion)/, "fuhrpark_tuev"],
  [/ (fuhrerschein|fuehrerschein|fahrerlaubnis)/, "fuhrpark_fuehrerschein"],
  [/ (fahrzeuganfrage|anfrage|anfragen|panne|pannen)/, "fuhrpark_anfragen"],
];

function leseFahrzeuge(p, welt) {
  const weiter = unterthema(p, welt, FZ_UNTER);
  if (weiter) return weiter;
  const T = "Fahrzeuge"; const ziel = { view: "fzliste" };
  const src = fuhrpark(welt);
  if (!src || !Array.isArray(src.fahrzeuge)) return nichtGemessen(T, ziel);
  const fz = src.fahrzeuge.filter(Boolean);
  const jeStatus = Object.fromEntries(FAHRZEUG_STATUS.map((s) => [s, fz.filter((f) => (txt(f.status) || "verfuegbar") === s).length]));
  if (p.ueberblick) {
    const werk = fz.filter((f) => f.status === "werkstatt");
    return ueberblickAntwort(`Fuhrpark: ${zahlWort(werk.length, "Fahrzeug", "Fahrzeuge")} in der Werkstatt`,
      werk.map((f) => ({ text: fzName(f), ziel })), ziel);
  }
  const einzel = fahrzeugImText(p, src);
  if (einzel) {
    const wer = fahrerVon(einzel, src, welt); const tuev = schalterAn("josan:zwilling_eins_1223") === true ? tuevInfo(einzel.tuevBis, new Date(`${heuteVon(welt)}T10:00:00Z`)) : null;   // 24.12, une journée à la voix : « Ist … einsatzbereit? » disait « verfügbar » avec un TÜV échu
    if (tuev && tuev.stufe === "abgelaufen") return antwort(`${fzName(einzel)} darf nicht fahren: Der TÜV ist seit dem ${berlinDatum(einzel.tuevBis)} abgelaufen.`, [{ text: wer ? `Zugeordnet ist es heute ${wer.name}.` : "Heute ist es niemandem zugeordnet.", ziel }], { ziel });
    return antwort(wer ? `${fzName(einzel)} fährt heute ${wer.name}.` : `${fzName(einzel)} ist heute niemandem zugeordnet.`,
      [{ text: `Status: ${statusInfo(einzel.status).label}`, ziel }], { ziel });
  }
  const person = personImText(p, welt);
  if (person) {
    const fid = fahrzeugFuerMitarbeiterAm(src.zuordnungen || [], person.id, heuteVon(welt));
    const f = fz.find((x) => x.id === fid) || fz.find((x) => txt(x.mitarbeiterId) && x.mitarbeiterId === person.id);
    return antwort(f ? `${txt(person.name)} fährt heute ${fzName(f)}.` : `${txt(person.name)} hat heute kein Fahrzeug zugeordnet.`, [], { ziel });
  }
  const statusSatz = FAHRZEUG_STATUS.filter((s) => jeStatus[s]).map((s) => `${jeStatus[s]} ${statusInfo(s).label}`).join(", ");
  const kopf = `${zahlWort(fz.length, "Fahrzeug", "Fahrzeuge")} im Fuhrpark${statusSatz ? ` (${statusSatz})` : ""}.`;
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  return antwort(kopf, fz.map((f) => {
    const wer = fahrerVon(f, src, welt);
    return { text: `${fzName(f)} — ${statusInfo(f.status).label} — ${wer ? wer.name : "niemand zugeordnet"}`, ziel };
  }), { ziel });
}

function leseZuordnung(p, welt) {
  const T = "Fahrzeug-Zuordnungen"; const ziel = { view: "fzzuord" };
  const src = fuhrpark(welt);
  const bedarf = listeOder(fileVon(welt, "fahrzeugBedarf"));
  if (p.ueberblick) {
    if (!bedarf) return nichtGemessen(T, ziel);
    return ueberblickAntwort(`Fuhrpark: ${zahlWort(bedarf.length, "Einsatz braucht", "Einsätze brauchen")} noch ein Fahrzeug`,
      bedarf.map((b) => ({ text: [txt(b.baustelle), tag(b.tag)].filter(Boolean).join(" · ") || "Fahrzeug benötigt", ziel })), ziel);
  }
  if (!src || !Array.isArray(src.fahrzeuge)) return nichtGemessen(T, ziel);
  const person = personImText(p, welt);
  if (person) {
    const fid = fahrzeugFuerMitarbeiterAm(src.zuordnungen || [], person.id, heuteVon(welt));
    const f = src.fahrzeuge.find((x) => x && x.id === fid);
    return antwort(f ? `${txt(person.name)} ist heute ${fzName(f)} zugeordnet.` : `${txt(person.name)} ist heute kein Fahrzeug zugeordnet.`, [], { ziel });
  }
  const zeilen = []; let frei = 0;
  for (const f of src.fahrzeuge.filter(Boolean)) {
    if (f.status === "stillgelegt") continue;
    const wer = fahrerVon(f, src, welt);
    if (!wer) { frei += 1; continue; }
    zeilen.push({ text: `${fzName(f)} → ${wer.name}${wer.seit ? ` (seit ${tag(wer.seit)})` : ""}`, ziel });
  }
  if (bedarf && bedarf.length) zeilen.push({ text: `${zahlWort(bedarf.length, "Einsatz braucht", "Einsätze brauchen")} noch ein Fahrzeug.`, ziel });
  return antwort(`${zahlWort(zeilen.length - (bedarf && bedarf.length ? 1 : 0), "Fahrzeug ist", "Fahrzeuge sind")} heute zugeordnet, ${frei} frei.`, zeilen, { ziel });
}

function leseTuev(p, welt) {
  const T = "TÜV & Wartung"; const ziel = { view: "fzwartung" };
  const src = fuhrpark(welt);
  const jetzt = jetztVon(welt);
  let faellig; let unbekannt;
  if (src && Array.isArray(src.fahrzeuge)) {
    faellig = wartungFaellig(src.fahrzeuge.filter((f) => f && f.status !== "stillgelegt"), jetzt)
      .map((x) => ({ name: fzName(x.fahrzeug), stufe: x.tuev.stufe, frist: txt(x.fahrzeug.tuevBis).slice(0, 10), tage: x.tuev.tage }));
    unbekannt = (fahrzeugTuevQuelle({ fahrzeuge: src.fahrzeuge, jetzt }) || []).filter((x) => x.stand === "unbekannt");
  } else {
    const f = listeOder(fileVon(welt, "fahrzeugTuevLaeuftAb"));
    if (!f) return nichtGemessen(T, ziel);
    faellig = f.filter((x) => x.stand !== "unbekannt").map((x) => ({ name: txt(x.name), stufe: txt(x.stand), frist: txt(x.frist) }));
    unbekannt = f.filter((x) => x.stand === "unbekannt");
  }
  const satz = (x) => (x.stufe === "abgelaufen" ? `${x.name}: TÜV abgelaufen seit ${tag(x.frist)}` : `${x.name}: TÜV fällig am ${tag(x.frist)}`);
  const dringend = faellig.filter((x) => x.stufe === "abgelaufen" || x.stufe === "dringend");
  const abgelaufen = faellig.filter((x) => x.stufe === "abgelaufen").length;
  const ohne = unbekannt.map((x) => ({ text: `${txt(x.name)}: kein TÜV-Datum eingetragen`, ziel }));
  if (p.ueberblick) {
    const offen = [...dringend.map((x) => ({ text: satz(x), ziel })), ...ohne];
    return ueberblickAntwort(`Fuhrpark: ${zahlWort(offen.length, "Fahrzeug", "Fahrzeuge")} mit TÜV fällig, abgelaufen oder ohne Datum`, offen, ziel);
  }
  const kopf = faellig.length || ohne.length
    ? `${zahlWort(faellig.length, "Fahrzeug hat", "Fahrzeuge haben")} TÜV in den nächsten 60 Tagen fällig oder abgelaufen (${abgelaufen} abgelaufen)${ohne.length ? `, ${ohne.length} ohne TÜV-Datum` : ""}.`
    : "Kein Fahrzeug hat TÜV in den nächsten 60 Tagen fällig.";
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  return antwort(kopf, [...faellig.map((x) => ({ text: satz(x), ziel })), ...ohne], { ziel });
}

function leseFzAnfragen(p, welt) {
  const T = "Fahrzeugpostfach"; const ziel = { view: "fzpostfach" };
  const src = fuhrpark(welt);
  if (!src || !Array.isArray(src.fahrzeugAnfragen)) return nichtGemessen(T, ziel);
  const fzVon = new Map((src.fahrzeuge || []).filter(Boolean).map((f) => [f.id, f]));
  const anfragen = src.fahrzeugAnfragen.filter((a) => a && a.status !== "erledigt");
  const pannen = (src.ereignisse || []).filter((e) => e && e.typ === "panne" && e.panneStatus !== "erledigt" && e.status !== "erledigt" && !e.deletedAt);
  const zeilen = [
    ...anfragen.map((a) => ({ text: `Fahrzeug-Anfrage von ${txt(a.maName) || nameVon(welt, a.maId, "Mitarbeiter")}${a.createdAt ? ` (seit ${tag(a.createdAt)})` : ""}`, ziel })),
    ...pannen.map((e) => ({ text: `Panne ${fzName(fzVon.get(e.fahrzeugId))} — ${panneStatusInfo(e.panneStatus || e.status, e).label}`, ziel })),
  ];
  const kopf = `${zahlWort(anfragen.length, "Fahrzeug-Anfrage ist", "Fahrzeug-Anfragen sind")} offen, ${zahlWort(pannen.length, "Panne", "Pannen")} nicht erledigt.`;
  if (p.ueberblick) return ueberblickAntwort(`Fuhrpark: ${anfragen.length} Fahrzeug-Anfragen und ${pannen.length} Pannen offen`, zeilen, ziel);
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  return antwort(kopf, zeilen, { ziel });
}

function leseFuehrerschein(p, welt) {
  const T = "Führerscheine"; const ziel = { view: "fzfuehrerschein" };
  const geplant = listeOder(fileVon(welt, "fuehrerscheinLaeuftAb"));
  const src = fuhrpark(welt);
  const ma = mitarbeiterVon(welt);
  const fsOk = src && src.fuehrerscheine && typeof src.fuehrerscheine === "object" && ma;
  const heuteFs = heuteVon(welt), kommt = (x) => x.stand !== "fehlt" && !!x.frist && String(x.frist).slice(0, 10) >= heuteFs;   // Z0 24.12 : la liste compte aussi le permis qui finit avant une Schicht à venir ; « abgelaufen seit 05.01.2027 » était faux
  const fahrerZeilen = (geplant || []).map((x) => ({
    text: `${txt(x.person || x.name)}: ${x.stand === "fehlt" ? "kein Führerschein erfasst" : kommt(x) ? `Führerschein läuft am ${tag(x.frist)} ab` : `Führerschein abgelaufen${x.frist ? ` seit ${tag(x.frist)}` : ""}`} — fährt ${kommt(x) ? "danach " : ""}an geplanten Schichttagen`, ziel }));
  const bald = (geplant || []).filter(kommt).length, ohne = (geplant || []).length - bald, baldSatz = bald ? `${zahlWort(bald, "eingeplanter Fahrer hat", "eingeplante Fahrer haben")} an einer späteren Schicht keinen gültigen Führerschein mehr.` : "";
  if (p.ueberblick) {
    if (!geplant) return nichtGemessen(T, ziel);
    return ueberblickAntwort(`Fuhrpark: ${zahlWort(geplant.length, "eingeplanter Fahrer", "eingeplante Fahrer")} ohne gültigen Führerschein`, fahrerZeilen, ziel);
  }
  if (!fsOk && !geplant) return nichtGemessen(T, ziel);
  const person = fsOk ? personImText(p, welt) : null;
  if (person) {
    const st = fuehrerscheinStatus(src.fuehrerscheine[person.id], jetztVon(welt));
    return antwort(`${txt(person.name)}: ${st.label}.`, [], { ziel });
  }
  const zeilen = [...fahrerZeilen];
  let kopf = geplant ? [ohne || !bald ? `${zahlWort(ohne, "eingeplanter Fahrer hat", "eingeplante Fahrer haben")} keinen gültigen Führerschein.` : "", baldSatz].filter(Boolean).join(" ") : "";
  if (fsOk) {
    const b = fuehrerscheinBestand(src.fuehrerscheine, ma, jetztVon(welt));
    kopf = `${kopf ? `${kopf} ` : ""}Erfasst: ${b.erfasst} von ${b.gesamt}; ${b.abgelaufen} abgelaufen, ${b.laeuftAb} laufen in 60 Tagen ab, ${b.fehlt} fehlen.`;
    for (const m of ma) {
      const st = fuehrerscheinStatus(src.fuehrerscheine[m.id], jetztVon(welt));
      if (st.status === "abgelaufen" || st.status === "laeuft_ab") zeilen.push({ text: `${txt(m.name)}: ${st.label}`, ziel });
    }
  }
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  return antwort(kopf, zeilen, { ziel, ...(geplant ? {} : { grenze: "Die Fahrer der geplanten Schichten sind auf diesem Gerät noch nicht geprüft." }) });
}

// ------------------------------------------------------------
//  KRAFTSTOFF
// ------------------------------------------------------------
const KF_Q = "r_kraftstoff";
const KF_UNTER = [
  [/ (plausib|unplausib|auffallig|ungewohnlich|verdacht|kritisch)/, "kraftstoff_plausibel"],
  [/ (beleg|belege|tankbeleg|quittung|ticket|kassenbon)/, "kraftstoff_belege"],
];
const kfAnfragen = (welt) => { const s = quelleVon(welt, KF_Q); return s && Array.isArray(s.anfragen) ? s.anfragen.filter(Boolean) : null; };
const kfWer = (a, welt) => txt(a.name) || txt(a.maName) || nameVon(welt, a.maId, "Mitarbeiter");
const kfSchicht = (a) => { const s = a.schichtInfo || {}; return [txt(s.baustelle), tag(s.datum || a.datum)].filter(Boolean).join(" · "); };

function leseKfAnfragen(p, welt) {
  const weiter = unterthema(p, welt, KF_UNTER);
  if (weiter) return weiter;
  const T = "Kraftstoff-Anfragen"; const ziel = { view: "fuel" };
  const alle = kfAnfragen(welt);
  const zahl = alle ? kraftstoffOffenZahl(alle) : fileVon(welt, "kraftstoffOffen");
  if (typeof zahl !== "number") return nichtGemessen(T, ziel);
  const offen = alle ? alle.filter((a) => a.status === "eingereicht") : [];
  const zeilen = offen.map((a) => ({ text: `${kfWer(a, welt)}${kfSchicht(a) ? ` — ${kfSchicht(a)}` : ""}${a.createdAt ? ` (eingereicht ${tag(a.createdAt)})` : ""}`, ziel }));
  if (p.ueberblick) return ueberblickAntwort(`Kraftstoff: ${zahlWort(zahl, "Anfrage wartet", "Anfragen warten")} auf Entscheidung`, zahl ? (zeilen.length ? zeilen : [{ text: `${zahl} offen`, ziel }]) : [], ziel);
  const kopf = `${zahlWort(zahl, "Kraftstoff-Anfrage wartet", "Kraftstoff-Anfragen warten")} auf Entscheidung.`;
  if (hat(p, ABSICHT.ZAEHLEN) || !alle) return antwort(kopf, [], { ziel, ...(alle ? {} : { grenze: "Die Namen sind auf diesem Gerät noch nicht gelesen." }) });
  return antwort(kopf, zeilen, { ziel });
}

function leseKfBelege(p, welt) {
  const T = "Tankbelege"; const ziel = { view: "fuel" };
  const alle = kfAnfragen(welt);
  const zahl = alle ? belegeFehlenZahl(alle) : fileVon(welt, "belegeFehlen");
  if (typeof zahl !== "number") return nichtGemessen(T, ziel);
  const jetzt = jetztVon(welt);
  const fehlen = alle ? alle.filter((a) => belegFehlt(a, jetzt)) : [];
  const zeilen = fehlen.map((a) => { const t = belegFehltSeitTagen(a, jetzt); return { text: `${kfWer(a, welt)}${kfSchicht(a) ? ` — ${kfSchicht(a)}` : ""}${t != null ? ` (fehlt seit ${t} ${t === 1 ? "Tag" : "Tagen"})` : ""}`, ziel }; });
  if (p.ueberblick) return ueberblickAntwort(`Kraftstoff: ${zahlWort(zahl, "Tankbeleg fehlt", "Tankbelege fehlen")}`, zahl ? (zeilen.length ? zeilen : [{ text: `${zahl} fehlen`, ziel }]) : [], ziel);
  const kopf = zahl ? `${zahlWort(zahl, "Tankbeleg fehlt", "Tankbelege fehlen")} noch.` : "Es fehlt kein Tankbeleg.";
  if (hat(p, ABSICHT.ZAEHLEN) || !alle) return antwort(kopf, [], { ziel });
  return antwort(kopf, zeilen, { ziel });
}

function leseKfPlausibel(p, welt) {
  const T = "Kraftstoff-Plausibilität"; const ziel = { view: "fuel" };
  const alle = kfAnfragen(welt);
  if (!alle) return nichtGemessen(T, ziel);
  const offen = alle.filter((a) => a.status === "eingereicht");
  const urteile = offen.map((a) => ({ a, u: plausibilitaet(a, plausiUmfeldAus(a, alle)) }));
  const auffaellig = urteile.filter((x) => x.u.stufe !== "plausibel");
  // Le motif détaillé porte des montants : Josan nomme la personne et la stufe, jamais l'argent.
  const zeilen = auffaellig.map(({ a, u }) => ({ text: `${kfWer(a, welt)}${kfSchicht(a) ? ` — ${kfSchicht(a)}` : ""}: ${PLAUSI_WORT[u.stufe] || u.stufe}`, ziel }));
  if (p.ueberblick) return ueberblickAntwort(`Kraftstoff: ${zahlWort(auffaellig.length, "offene Anfrage ist", "offene Anfragen sind")} nicht plausibel`, zeilen, ziel);
  const kopf = offen.length
    ? `${auffaellig.length} von ${offen.length} offenen Kraftstoff-Anfragen brauchen einen zweiten Blick.`
    : "Keine offene Kraftstoff-Anfrage zu prüfen.";
  return antwort(kopf, hat(p, ABSICHT.ZAEHLEN) ? [] : zeilen, { ziel, grenze: "Die Gründe mit Beträgen stehen im Modul Kraftstoff." });
}

// ------------------------------------------------------------
//  UNTERKUNFT
// ------------------------------------------------------------
const UK_Q = "r_unterkuenfte";
const unterkuenfte = (welt) => { const s = quelleVon(welt, UK_Q); return Array.isArray(s) ? s.filter((u) => u && !u.deletedAt && !u.archiviert) : null; };

function leseUnterkunftFehlt(p, welt) {
  const T = "Fehlende Unterkünfte"; const ziel = { view: "unterkunft" };
  const fehlt = listeOder(fileVon(welt, "unterkunftFehlt"));
  if (!fehlt) return nichtGemessen(T, ziel);
  const zeilen = fehlt.map((x) => ({ text: `${txt(x.person) || txt(x.name)}${x.baustelle ? ` — ${txt(x.baustelle)}` : ""}${x.tag ? ` ab ${tag(x.tag)}` : ""}: ${txt(x.grund) || "kein Bett"}`, ziel }));
  if (p.ueberblick) return ueberblickAntwort(`Unterkunft: ${zahlWort(fehlt.length, "Person braucht", "Personen brauchen")} noch ein Bett für den Plan`, zeilen, ziel);
  const kopf = fehlt.length ? `${zahlWort(fehlt.length, "Person hat", "Personen haben")} für den Plan noch kein passendes Bett.` : "Für den Plan der Woche hat jede Person ein passendes Bett.";
  return antwort(kopf, hat(p, ABSICHT.ZAEHLEN) ? [] : zeilen, { ziel });
}

function leseUnterkunft(p, welt) {
  const weiter = unterthema(p, welt, [[/ (fehlt|fehlen|fehlende|ohne bett|kein bett|keine unterkunft|manque|missing|brauch)/, "unterkunft_fehlt"]]);
  if (weiter) return weiter;
  const T = "Unterkunft"; const ziel = { view: "unterkunft" };
  if (p.ueberblick) {
    const fehlt = listeOder(fileVon(welt, "unterkunftFehlt"));
    if (fehlt) return leseUnterkunftFehlt(p, welt);
  }
  const uk = unterkuenfte(welt);
  if (!uk) return nichtGemessen(T, ziel);
  const heute = heuteVon(welt);
  const satzFlach = flach(p.text), haus = uk.find((u) => txt(u.name).length > 3 && satzFlach.includes(flach(u.name)));   // MA-1 25.12 : « Pension Probe » ist das Haus, nicht Frau Probe
  if (haus) { const b = bettenListe(haus).length, k = belegungAm(haus, heute).length; return antwort(`${txt(haus.name)}: heute ${k} von ${b} Betten belegt, ${Math.max(0, b - k)} frei.`, [], { ziel }); }
  const person = personImText(p, welt);
  if (person) {
    const r = maUnterkunftAm(uk, txt(person.id), heute) || maUnterkunftAm(uk, txt(person.name), heute);
    return antwort(r ? `${txt(person.name)} wohnt heute in ${txt(r.unterkunft.name) || "einer Unterkunft"}${r.belegung && r.belegung.bett ? ` (Bett ${txt(r.belegung.bett)})` : ""}.`
      : `${txt(person.name)} hat heute keine Unterkunft eingetragen.`, [], { ziel });
  }
  let betten = 0; let belegt = 0;
  const zeilen = uk.map((u) => {
    const b = bettenListe(u).length; const k = belegungAm(u, heute).length;
    betten += b; belegt += k;
    return { text: `${txt(u.name) || "Unterkunft"}${u.baustelle ? ` (${txt(u.baustelle)})` : ""}: ${k} von ${b} Betten belegt, ${Math.max(0, b - k)} frei`, ziel };
  });
  const kopf = `${zahlWort(uk.length, "Unterkunft", "Unterkünfte")} mit ${betten} Betten: heute ${belegt} belegt, ${Math.max(0, betten - belegt)} frei.`;
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, uk.length > 1 ? zeilen : [], { ziel });   // plusieurs maisons : où sont les lits libres
  if (p.ueberblick) return ueberblickAntwort(kopf, [], ziel);
  return antwort(kopf, zeilen, { ziel });
}

// ------------------------------------------------------------
//  FAHRGEMEINSCHAFT
// ------------------------------------------------------------
const FG_Q = "r_fahrgemeinschaften";
const FG_LEBEND = ["Bestätigt", "Problem"];
const fgPerson = (x) => txt(x && (x.name || x.maName));

function leseFahrgemeinschaft(p, welt) {
  const T = "Fahrgemeinschaften"; const ziel = { view: "fahrgemeinschaft" };
  const nachPlan = listeOder(fileVon(welt, "fahrtNachPlanaenderung"));
  const planZeilen = (nachPlan || []).map((x) => ({ text: `${txt(x.baustelle) || txt(x.name)}${x.tag ? ` ${tag(x.tag)}` : ""}: ${txt(x.grund)}${x.treffpunkt ? ` — Treffpunkt ${txt(x.treffpunkt)} prüfen` : ""}`, ziel }));
  if (p.ueberblick) {
    if (!nachPlan) return nichtGemessen(T, ziel);
    return ueberblickAntwort(`Fahrgemeinschaft: ${zahlWort(nachPlan.length, "Fahrt muss", "Fahrten müssen")} nach Planänderung geprüft werden`, planZeilen, ziel);
  }
  const roh = quelleVon(welt, FG_Q);
  const fgs = Array.isArray(roh) ? roh.filter(Boolean) : null;
  if (hat(p, ABSICHT.OFFEN) && nachPlan) {
    return antwort(nachPlan.length ? `${zahlWort(nachPlan.length, "Fahrgemeinschaft muss", "Fahrgemeinschaften müssen")} nach einer Planänderung geprüft werden (Platz und Treffpunkt).`
      : "Keine Fahrgemeinschaft muss nach einer Planänderung geprüft werden.", planZeilen, { ziel });
  }
  if (!fgs) return nichtGemessen(T, ziel);
  const heute = heuteVon(welt);
  const lebend = fgs.filter((f) => FG_LEBEND.includes(f.status) && txt(f.datum) >= heute)
    .sort((a, b) => txt(a.datum).localeCompare(txt(b.datum)));
  const person = personImText(p, welt);
  const liste = person ? lebend.filter((f) => gleicherName(fgPerson(f.fahrer), person.name) || (f.mitfahrer || []).some((m) => gleicherName(fgPerson(m), person.name))) : lebend;
  const frei = liste.reduce((s, f) => s + (f.plaetze != null ? freiePlaetze(f) : 0), 0);
  const zeilen = liste.map((f) => {
    const fr = f.plaetze != null ? `, ${freiePlaetze(f)} Plätze frei` : "";
    return { text: `${tag(f.datum)} ${txt(f.baustelle)} — Fahrer ${fgPerson(f.fahrer) || "offen"}, ${(f.mitfahrer || []).length} Mitfahrer${fr}${f.treffpunkt ? `, Treffpunkt ${txt(f.treffpunkt)}` : ""}${f.status === "Problem" ? " (Problem)" : ""}`, ziel };
  });
  const kopf = person
    ? (liste.length ? `${txt(person.name)} fährt in ${zahlWort(liste.length, "Fahrgemeinschaft", "Fahrgemeinschaften")} mit.` : `${txt(person.name)} ist in keiner kommenden Fahrgemeinschaft.`)
    : `${zahlWort(liste.length, "bestätigte Fahrgemeinschaft", "bestätigte Fahrgemeinschaften")} ab heute, ${frei} freie Plätze${nachPlan && nachPlan.length ? `; ${nachPlan.length} nach Planänderung zu prüfen` : ""}.`;
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  return antwort(kopf, [...planZeilen, ...zeilen], { ziel });
}

// ------------------------------------------------------------
//  MATERIAL
// ------------------------------------------------------------
const MAT_Q = "r_material";
const material = (welt) => { const s = quelleVon(welt, MAT_Q); return s && Array.isArray(s.inventar) && Array.isArray(s.bewegungen) ? s : null; };
const artName = (a) => txt(a && (a.name || a.bezeichnung)) || "Artikel";
function artikelImText(p, inventar) {
  const n = ` ${normName(p.text)} `;
  let best = null; let len = 0;
  for (const a of inventar) {
    const k = normName(artName(a));
    if (k.length >= 3 && n.includes(` ${k} `) && k.length > len) { best = a; len = k.length; }
  }
  return best;
}
const MAT_UNTER = [
  [/ (nachbestell|nachkauf|mindestbestand|mindestmenge|unter mindest|reorder|nachschub)/, "material_nachbestellung"],
  [/ (ausgabe|ausgegeben|ruckgabe|zuruckgeben|draussen|unterwegs|wer hat|bei wem|uberfallig|ueberfaellig)/, "material_ausgabe"],
];

function leseMaterialBestand(p, welt) {
  const weiter = unterthema(p, welt, MAT_UNTER);
  if (weiter) return weiter;
  const T = "Materialbestand"; const ziel = { view: "material" };
  const nb = listeOder(fileVon(welt, "materialNichtBereit"));
  if (p.ueberblick) {
    if (!nb) return nichtGemessen(T, ziel);
    return ueberblickAntwort(`Material: ${zahlWort(nb.length, "Schicht hat", "Schichten haben")} ihr Material nicht bereit`,
      nb.map((x) => ({ text: [txt(x.name), txt(x.baustelle), tag(x.tag)].filter(Boolean).join(" · ") || "Material nicht bereit", ziel })), ziel);
  }
  const m = material(welt);
  if (!m) return nichtGemessen(T, ziel);
  const inv = m.inventar.filter((a) => a && !a.deletedAt);
  const einzel = artikelImText(p, inv);
  if (einzel) {
    const st = artikelStand(einzel, m.bewegungen);
    return antwort(`${artName(einzel)}: ${st.imLager} im Lager, ${st.draussen} draußen, ${st.defekt} defekt (Bestand ${st.bestand}).`,
      Object.entries(st.jeBaustelle || {}).map(([b, n]) => ({ text: `${n} auf ${b}`, ziel: { view: "matverfolgung" } })), { ziel });
  }
  let draussen = 0;
  const zeilen = inv.map((a) => { const st = artikelStand(a, m.bewegungen); draussen += st.draussen; return { text: `${artName(a)}: ${st.imLager} im Lager, ${st.draussen} draußen`, ziel }; });
  const kopf = `${zahlWort(inv.length, "Artikel", "Artikel")} im Inventar; ${Math.round(draussen * 100) / 100} Stück sind draußen${nb && nb.length ? `; ${nb.length} Schichten ohne bereites Material` : ""}.`;
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  if (hat(p, ABSICHT.OFFEN) && nb) return antwort(kopf, nb.map((x) => ({ text: [txt(x.name), txt(x.baustelle), tag(x.tag)].filter(Boolean).join(" · "), ziel })), { ziel });
  return antwort(kopf, zeilen, { ziel });
}

function leseNachbestellung(p, welt) {
  const T = "Nachbestellung"; const ziel = { view: "material" };
  const m = material(welt);
  if (!m) return nichtGemessen(T, ziel);
  const inv = m.inventar.filter((a) => a && !a.deletedAt);
  const stand = new Map(inv.map((a) => [a.id, artikelStand(a, m.bewegungen)]));
  const niedrig = bestandNiedrigNotifikationen(inv, (a) => (stand.get(a.id) || {}).imLager);
  const ids = new Set(niedrig.map((n) => String(n.id || "").slice(BESTAND_NIEDRIG_PRAEFIX.length)));
  const liste = inv.filter((a) => ids.has(String(a.id)));
  const zeilen = liste.map((a) => ({ text: `${artName(a)}: verfügbar ${(stand.get(a.id) || {}).imLager}, Mindestbestand ${a.mindest}`, ziel }));
  if (p.ueberblick) return ueberblickAntwort(`Material: ${zahlWort(liste.length, "Artikel liegt", "Artikel liegen")} unter dem Mindestbestand`, zeilen, ziel);
  const kopf = liste.length ? `${zahlWort(liste.length, "Artikel liegt", "Artikel liegen")} unter dem Mindestbestand — nachbestellen.` : "Kein Artikel liegt unter dem Mindestbestand.";
  return antwort(kopf, hat(p, ABSICHT.ZAEHLEN) ? [] : zeilen, { ziel });
}

function leseMaterialAusgabe(p, welt) {
  const T = "Material-Ausgabe"; const ziel = { view: "matverfolgung" };
  const m = material(welt);
  let ueber = listeOder(fileVon(welt, "materialRueckgabeUeberfaellig"));
  if (!ueber && m) ueber = materialRueckgabeQuelle({ inventar: m.inventar, bewegungen: m.bewegungen, weeks: weeksVon(welt), rueckgaben: m.rueckgaben || [], jetzt: jetztVon(welt) });
  const ueberZeilen = (ueber || []).map((x) => ({ text: `${txt(x.name)}${x.baustelle ? ` — ${txt(x.baustelle)}` : ""}: Rückgabe überfällig${x.frist ? ` seit ${tag(x.frist)}` : ""}`, ziel }));
  if (p.ueberblick) {
    if (!ueber) return nichtGemessen(T, ziel);
    return ueberblickAntwort(`Material: ${zahlWort(ueber.length, "Rückgabe ist", "Rückgaben sind")} überfällig`, ueberZeilen, ziel);
  }
  if (!m) return nichtGemessen(T, ziel);
  const inv = m.inventar.filter((a) => a && !a.deletedAt);
  const einzel = artikelImText(p, inv);
  const person = personImText(p, welt);
  // Qui tient quoi : le rejeu des mouvements du module (traegerAnteile), article × Baustelle.
  const halter = [];
  for (const a of einzel ? [einzel] : inv) {
    const st = artikelStand(a, m.bewegungen);
    for (const [baustelle, menge] of Object.entries(st.jeBaustelle || {})) {
      if (!(menge > 0)) continue;
      const { anteile, rest } = traegerAnteile(m.bewegungen, { artikelId: a.id, baustelle, menge });
      for (const t of anteile) halter.push({ name: txt(t.name) || "ohne Namen", artikel: artName(a), menge: t.menge, baustelle });
      if (rest > 0) halter.push({ name: "ohne Empfänger", artikel: artName(a), menge: rest, baustelle });
    }
  }
  const auswahl = person ? halter.filter((h) => gleicherName(h.name, person.name)) : halter;
  const zeilen = auswahl.map((h) => ({ text: `${h.name}: ${h.menge} × ${h.artikel}${h.baustelle && h.baustelle !== "—" ? ` (${h.baustelle})` : ""}`, ziel }));
  if (hat(p, ABSICHT.OFFEN) && !hat(p, ABSICHT.WER) && !person && !einzel) {
    return antwort(ueberZeilen.length ? `${zahlWort(ueberZeilen.length, "Rückgabe ist", "Rückgaben sind")} überfällig.` : "Keine Material-Rückgabe ist überfällig.", ueberZeilen, { ziel });
  }
  const kopf = person
    ? (auswahl.length ? `${txt(person.name)} hat ${zahlWort(auswahl.length, "Position", "Positionen")} Material draußen.` : `${txt(person.name)} hat kein Material draußen.`)
    : einzel ? `${artName(einzel)}: ${zahlWort(auswahl.length, "Position", "Positionen")} draußen.`
      : `${zahlWort(auswahl.length, "Position ist", "Positionen sind")} ausgegeben${ueber ? `, ${ueber.length} Rückgaben überfällig` : ""}.`;
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  return antwort(kopf, person || einzel ? zeilen : [...ueberZeilen, ...zeilen], { ziel });
}

// ------------------------------------------------------------
//  DOKUMENTE, POSTFACH, PFLICHTEN, QUALIFIKATIONEN
// ------------------------------------------------------------
const VW_Q = "r_verwaltung";
const verwaltung = (welt) => { const s = quelleVon(welt, VW_Q); return s && Array.isArray(s.maDokumente) && Array.isArray(s.dokumentTypen) ? s : null; };
const QUALI_KAT = ["schein", "pruefung"];
const ablaufSatz = (d) => (d.status === "abgelaufen" ? `abgelaufen seit ${tag(d.ablaufAm)}` : `läuft ab am ${tag(d.ablaufAm)}`);
function ablaufListe(welt, nurQuali) {
  const vw = verwaltung(welt);
  if (!vw) return null;
  return laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiterVon(welt) || [], jetztVon(welt))
    .filter((d) => d.kategorie !== "medizinisch" && (!nurQuali || QUALI_KAT.includes(d.kategorie)));
}
const dokZeile = (d, ziel) => ({ text: `${d.maFehlt ? (namenUngelesen() ? "Name nicht gelesen" : "nicht mehr vorhanden") : txt(d.maName)} — ${ohneMedizin(d.typName)}: ${ablaufSatz(d)}`, ziel });

function leseDokumente(p, welt) {
  const T = "Dokumente & Scheine"; const ziel = { view: "dokumente" };
  const liste = ablaufListe(welt, false);
  if (!liste) return nichtGemessen(T, ziel);
  const ab = liste.filter((d) => d.status === "abgelaufen").length;
  if (p.ueberblick) return ueberblickAntwort(`Dokumente: ${ab} abgelaufen, ${liste.length - ab} laufen bald ab`, liste.map((d) => dokZeile(d, ziel)), ziel);
  const person = personImText(p, welt);
  const auswahl = person ? liste.filter((d) => d.mitarbeiterId === person.id) : liste;
  const kopf = person
    ? (auswahl.length ? `${txt(person.name)}: ${zahlWort(auswahl.length, "Dokument ist", "Dokumente sind")} abgelaufen oder laufen bald ab.` : `${txt(person.name)}: kein Dokument abgelaufen oder bald fällig.`)
    : (liste.length ? `${zahlWort(liste.length, "Dokument", "Dokumente")}: ${ab} abgelaufen, ${liste.length - ab} laufen bald ab.` : "Kein Dokument ist abgelaufen oder läuft bald ab.");
  return antwort(kopf, hat(p, ABSICHT.ZAEHLEN) ? [] : auswahl.map((d) => dokZeile(d, ziel)), { ziel, grenze: "Medizinische Unterlagen nennt Wily nicht." });
}

function leseQualifikationen(p, welt) {
  const T = "Qualifikationen"; const ziel = { view: "dokumente" };
  const liste = ablaufListe(welt, true);
  const nichtPlanbar = fileVon(welt, "maNichtPlanbar"), fragt = planbarFrageAn() && fragtPlanbar(p.text), voll = fragt && (quelleVon(welt, VW_Q) || {}).voll, leuteP = fragt && mitarbeiterVon(welt);   // C4-ABNAHME-3 24.12 : seulement ce qui bloque, la règle du radar (wissen/planbar1224.js ; clé AUS : rien)
  if (fragt) return voll && leuteP ? planbarAntwort({ vw: voll, leute: leuteP, person: personImText(p, welt), profil: p.drole, jetzt: jetztVon(welt), einstellungen: (welt && welt.data && welt.data.stammdaten && welt.data.stammdaten.einstellungen) || null, ziel }) : nichtGemessen(T, ziel);
  if (!liste) {
    if (typeof nichtPlanbar === "number") return antwort(`${zahlWort(nichtPlanbar, "Mitarbeiter ist", "Mitarbeiter sind")} wegen eines Nachweises nicht planbar.`, [], { ziel, grenze: "Die einzelnen Scheine sind auf diesem Gerät noch nicht gelesen." });
    return nichtGemessen(T, ziel);
  }
  const ab = liste.filter((d) => d.status === "abgelaufen");
  if (p.ueberblick) return ueberblickAntwort(`Qualifikationen: ${zahlWort(ab.length, "Schein abgelaufen", "Scheine abgelaufen")}`, ab.map((d) => dokZeile(d, ziel)), ziel);
  const person = personImText(p, welt);
  if (person) {
    const vw = verwaltung(welt);
    const seine = dokumenteVon(vw.maDokumente, vw.dokumentTypen, person.id, jetztVon(welt)).filter((d) => QUALI_KAT.includes(d.kategorie));
    return antwort(seine.length ? `${txt(person.name)} hat ${zahlWort(seine.length, "Schein", "Scheine")} erfasst.` : `${txt(person.name)} hat keinen Schein erfasst.`,
      seine.map((d) => ({ text: `${ohneMedizin(d.typName)}: ${d.status === "abgelaufen" ? `abgelaufen seit ${tag(d.ablaufAm)}` : d.ablaufAm ? `gültig bis ${tag(d.ablaufAm)}` : "unbefristet"}`, ziel })), { ziel });
  }
  const kopf = `${zahlWort(ab.length, "Schein ist", "Scheine sind")} abgelaufen, ${liste.length - ab.length} ${liste.length - ab.length === 1 ? "läuft" : "laufen"} bald ab${typeof nichtPlanbar === "number" ? `; ${nichtPlanbar} Mitarbeiter ${nichtPlanbar === 1 ? "ist" : "sind"} deshalb nicht planbar` : ""}.`;
  return antwort(kopf, hat(p, ABSICHT.ZAEHLEN) ? [] : liste.map((d) => dokZeile(d, ziel)), { ziel });
}

function lesePflicht(p, welt) {
  const T = "Pflicht vor Einsatz"; const ziel = { view: "dokumente" };
  const l = listeOder(fileVon(welt, "pflichtVorEinsatz"));
  if (!l) return nichtGemessen(T, ziel);
  const zeilen = l.map((x) => ({ text: `${txt(x.person) || txt(x.baustelle) || txt(x.name)} — ${ohneMedizin(x.titel || x.title) || "Nachweis"}${x.tag ? ` ab ${tag(x.tag)}` : ""}: ${txt(x.grund)}`, ziel }));
  if (p.ueberblick) return ueberblickAntwort(`Pflichten: ${zahlWort(l.length, "Pflicht ist", "Pflichten sind")} vor dem Einsatz nicht gedeckt`, zeilen, ziel);
  const kopf = l.length ? `${zahlWort(l.length, "Pflicht ist", "Pflichten sind")} vor dem Einsatz nicht gedeckt.` : "Alle Pflichten vor den kommenden Einsätzen sind gedeckt.";
  return antwort(kopf, hat(p, ABSICHT.ZAEHLEN) ? [] : zeilen, { ziel });
}

function leseAuffaelligkeiten(p, welt) {
  const T = "Dokument-Auffälligkeiten"; const ziel = { view: "datencenter" };
  const l = listeOder(fileVon(welt, "dokumentAuffaelligkeiten"));
  if (!l) return nichtGemessen(T, ziel);
  const zeilen = l.map((x) => ({ text: `${txt(x.name) || txt(x.titel)}${x.grund ? ` — ${txt(x.grund)}` : ""}`, ziel }));
  if (p.ueberblick) return ueberblickAntwort(`Datencenter: ${zahlWort(l.length, "Auffälligkeit", "Auffälligkeiten")} in den Dokumenten`, zeilen, ziel);
  const kopf = l.length ? `${zahlWort(l.length, "Auffälligkeit", "Auffälligkeiten")} in den Dokumenten (Dublette, Zeiger ohne Ziel, Fassung, Rücklauf, ohne Zuordnung).` : "Keine Auffälligkeit in den Dokumenten.";
  return antwort(kopf, hat(p, ABSICHT.ZAEHLEN) ? [] : zeilen, { ziel });
}

const PF_STATUS = { neu: "neu", in_bearbeitung: "in Bearbeitung", bearbeitet: "bearbeitet", archiviert: "archiviert" };
function lesePostfach(p, welt) {
  const T = "Baustellen-Postfach"; const ziel = { view: "postfach" };
  const offenPflicht = quelleVon(welt, "r_postfachOffen");
  const status = quelleVon(welt, "r_postfachStatus");
  const weeks = weeksVon(welt);
  const hatPflicht = typeof offenPflicht === "number";
  const hatStatus = status && typeof status === "object";
  if (!hatPflicht && !hatStatus && !weeks) return nichtGemessen(T, ziel);
  if (p.ueberblick) {
    if (!hatPflicht) return nichtGemessen(T, ziel);
    return ueberblickAntwort(`Postfach: ${zahlWort(offenPflicht, "Dokument hat", "Dokumente haben")} offene Pflichtangaben`, offenPflicht ? [{ text: `${offenPflicht} Dokumente zu ergänzen`, ziel }] : [], ziel);
  }
  const zeilen = [];
  if (hatPflicht) zeilen.push({ text: `${zahlWort(offenPflicht, "Dokument hat", "Dokumente haben")} offene Pflichtangaben.`, ziel });
  if (hatStatus) {
    const je = {};
    for (const v of Object.values(status)) { const s = txt(v && v.status); if (PF_STATUS[s]) je[s] = (je[s] || 0) + 1; }
    const teile = Object.keys(PF_STATUS).filter((k) => je[k]).map((k) => `${je[k]} ${PF_STATUS[k]}`);
    if (teile.length) zeilen.push({ text: `Dateien mit Bearbeitungsstand: ${teile.join(", ")}.`, ziel });
  }
  let baustellen = null;
  if (weeks) { try { baustellen = postfachBaustellen(weeks); } catch { baustellen = null; } }
  const kopf = baustellen ? `${zahlWort(baustellen.length, "Baustellen-Akte", "Baustellen-Akten")} im Postfach.` : "Baustellen-Postfach:";
  if (baustellen && !hat(p, ABSICHT.ZAEHLEN) && !hat(p, ABSICHT.OFFEN)) {
    for (const b of baustellen.slice(-8)) zeilen.push({ text: `${txt(b.title)}${b.kunde ? ` (${txt(b.kunde)})` : ""}`, ziel });
  }
  // J2 (13.12.2026) : la réponse tirée du plan seul taisait que les Pflichtangaben et les statuts n'étaient pas lus.
  const fehlt = [!hatPflicht ? "die offenen Pflichtangaben" : "", !hatStatus ? "der Bearbeitungsstand der Dateien" : ""].filter(Boolean);
  return antwort(kopf, zeilen, { ziel, ...(fehlt.length ? { grenze: `Auf diesem Gerät noch nicht gelesen: ${fehlt.join(" und ")}.` } : {}) });
}

// ------------------------------------------------------------
//  STAMMDATEN — noms et fonctions seuls ; jamais adresse, téléphone, date de naissance.
// ------------------------------------------------------------
function funktionenVonMa(m, welt) {
  const vw = verwaltung(welt);
  const roh = funktionenVon(m, vw && vw.maFunktionen);
  const liste = Array.isArray(roh) ? roh : (txt(roh) ? [roh] : []);
  const aus = liste.map((f) => normFunktion(f) || txt(f)).filter(Boolean);
  if (!aus.length && txt(m && m.funktion)) aus.push(normFunktion(m.funktion) || txt(m.funktion));
  return [...new Set(aus)];
}

function leseMitarbeiter(p, welt) {
  const T = "Mitarbeiter"; const ziel = { view: "stamm" };
  const ma = mitarbeiterVon(welt);
  if (!ma) return nichtGemessen(T, ziel);
  if (p.ueberblick) return ueberblickAntwort(`Stammdaten: ${zahlWort(ma.length, "aktiver Mitarbeiter", "aktive Mitarbeiter")}`, [], ziel);
  const person = personImText(p, welt);
  if (person) {
    const fn = funktionenVonMa(person, welt);
    return antwort(`${txt(person.name)} ist aktiver Mitarbeiter${fn.length ? ` — Funktionen: ${fn.join(", ")}` : ""}.`, [], { ziel });
  }
  const kopf = `${zahlWort(ma.length, "aktiver Mitarbeiter", "aktive Mitarbeiter")} in den Stammdaten.`;
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  return antwort(kopf, [...ma].sort((a, b) => txt(a.name).localeCompare(txt(b.name)))
    .map((m) => { const fn = funktionenVonMa(m, welt); return { text: `${txt(m.name)}${fn.length ? ` — ${fn.join(", ")}` : ""}`, ziel }; }), { ziel, max: 40 });
}

function leseFunktionen(p, welt) {
  const T = "Funktionen"; const ziel = { view: "stamm" };
  const ma = mitarbeiterVon(welt);
  if (!ma) return nichtGemessen(T, ziel);
  if (p.ueberblick) return ueberblickAntwort("Funktionen", [], ziel);
  const person = personImText(p, welt);
  if (person) {
    const fn = funktionenVonMa(person, welt);
    return antwort(fn.length ? `${txt(person.name)}: ${fn.join(", ")}.` : `${txt(person.name)} hat keine Funktion eingetragen.`, [], { ziel });
  }
  const je = new Map();
  for (const m of ma) for (const f of funktionenVonMa(m, welt)) { if (!je.has(f)) je.set(f, []); je.get(f).push(txt(m.name)); }
  // « Wer ist Sipo ? » : la fonction nommée dans la phrase.
  const n = flach(p.text);
  const genannt = [...je.keys()].find((f) => {
    const teile = flach(f).trim().split(" ");
    const code = funktionsCode(f);
    return teile.some((t) => t.length >= 2 && !/^\d+$/.test(t) && n.includes(` ${t} `)) || (code && n.includes(` ${code} `));
  });
  if (genannt) {
    const namen = je.get(genannt);
    return antwort(`${zahlWort(namen.length, "Mitarbeiter hat", "Mitarbeiter haben")} die Funktion ${genannt}.`, namen.map((x) => ({ text: x, ziel })), { ziel, max: 40 });
  }
  const sortiert = [...je.entries()].sort((a, b) => b[1].length - a[1].length);
  return antwort(`${zahlWort(sortiert.length, "Funktion ist", "Funktionen sind")} bei den aktiven Mitarbeitern eingetragen.`,
    hat(p, ABSICHT.ZAEHLEN) ? [] : sortiert.map(([f, l]) => ({ text: `${f}: ${l.length}`, ziel })), { ziel, max: 30 });
}

function leseBaustellen(p, welt) {
  const T = "Baustellen"; const ziel = { view: "stamm" };
  const weeks = weeksVon(welt);
  const sd = stamm(welt);
  if (!weeks && !sd) return nichtGemessen(T, ziel);
  const aktiv = weeks ? aktiveBaustellenNamen(weeks) : [];
  const stammNamen = sd && sd.baustellenAdr && typeof sd.baustellenAdr === "object" ? Object.keys(sd.baustellenAdr).filter(Boolean) : [];
  if (p.ueberblick) return ueberblickAntwort(`Baustellen: ${aktiv.length} im Plan`, [], ziel);
  const kopf = `${zahlWort(aktiv.length, "Baustelle ist", "Baustellen sind")} im geladenen Plan aktiv${stammNamen.length ? `, ${stammNamen.length} in den Stammdaten hinterlegt` : ""}.`;
  if (hat(p, ABSICHT.ZAEHLEN)) return antwort(kopf, [], { ziel });
  return antwort(kopf, aktiv.map((b) => ({ text: b, ziel: { view: "plan" } })), { ziel, max: 30 });
}

function leseKunden(p, welt) {
  const T = "Kunden"; const ziel = { view: "stamm" };
  const sd = stamm(welt);
  if (!sd) return nichtGemessen(T, ziel);
  if (p.ueberblick) return ueberblickAntwort("Kunden", [], ziel);
  const eigen = Array.isArray(sd.kunden) ? sd.kunden.map((k) => txt(typeof k === "string" ? k : k && typeof k.name === "string" ? k.name : k && k.name && k.name.name)).filter(Boolean) : [];
  const alle = [...new Set([...KUNDEN_STANDARD, ...eigen.filter((k) => !k.startsWith("[object"))])];   // A1 26.12 : ein kaputt gespeicherter Name wird nicht vorgelesen
  const kopf = `${zahlWort(alle.length, "Kunde ist", "Kunden sind")} in den Stammdaten.`;
  return antwort(kopf, hat(p, ABSICHT.ZAEHLEN) ? [] : alle.map((k) => ({ text: k, ziel })), { ziel, max: 30 });
}

// ------------------------------------------------------------
//  LES DOMAINES
// ------------------------------------------------------------
export const DOMAENEN = [
  { id: "fuhrpark_fahrzeuge", titel: "Fahrzeuge", ansicht: "fzliste", quelle: FZ_Q,
    beispiel: "Wer fährt welches Fahrzeug?",
    objekte: {
      de: ["fahrzeug", "fahrzeuge", "farzeug", "fahrzeuk", "fahrzueg", "fuhrpark", "fuhrpak", "flotte", "fahrzeugliste", "transporter", "sprinter", "kleinbus", "pkw", "lkw", "dienstwagen", "dienstauto", "firmenwagen", "firmenauto", "autos", "kennzeichen", "kfz", "wagen"],
      fr: ["vehicule", "vehicules", "vehicul", "voiture", "voitures", "camionnette", "flotte automobile", "parc automobile", "immatriculation"],
      en: ["vehicle", "vehicles", "vehicel", "car", "cars", "van", "vans", "fleet", "licence plate", "license plate"],
      tr: ["arac", "araclar", "araba", "arabalar", "filo", "plaka", "minibus"],
      pl: ["pojazd", "pojazdy", "samochod", "samochody", "flota", "auto firmowe", "tablica rejestracyjna"],
      ro: ["vehicul", "vehicule", "masina", "masini", "flota", "numar de inmatriculare", "duba"],
    },
    leser: leseFahrzeuge },
  { id: "fuhrpark_zuordnung", titel: "Fahrzeug-Zuordnungen", ansicht: "fzzuord", quelle: FZ_Q,
    beispiel: "Welches Auto ist wem zugeordnet?",
    objekte: {
      de: ["zuordnung", "zuordnungen", "fahrzeugzuordnung", "zugeordnet", "zuornung", "auto mitarbeiter", "wer fahrt", "wer faehrt", "fahrzeugbedarf", "fahrzeug benotigt"],
      fr: ["affectation vehicule", "affectations", "affecte", "qui conduit", "attribution vehicule"],
      en: ["vehicle assignment", "assignment", "assigned car", "who drives"],
      tr: ["arac atama", "atama", "kim suruyor"],
      pl: ["przydzial pojazdu", "przydzial", "kto jezdzi"],
      ro: ["alocare vehicul", "alocare", "cine conduce"],
    },
    leser: leseZuordnung },
  { id: "fuhrpark_tuev", titel: "TÜV & Wartung", ansicht: "fzwartung", quelle: FZ_Q,
    beispiel: "Welche Fahrzeuge brauchen bald TÜV?",
    objekte: {
      de: ["tuv", "tuev", "tuf", "hauptuntersuchung", "wartung", "wartungen", "wartug", "inspektion", "fahrzeugwartung", "tuvtermin"],
      fr: ["controle technique", "entretien", "entretien vehicule", "revision", "ct vehicule"],
      en: ["inspection", "mot", "maintenance", "vehicle inspection", "servicing"],
      tr: ["muayene", "arac muayenesi", "bakim", "servis bakimi"],
      pl: ["przeglad", "przeglad techniczny", "serwis", "konserwacja"],
      ro: ["itp", "inspectie tehnica", "revizie", "intretinere"],
    },
    leser: leseTuev },
  { id: "fuhrpark_anfragen", titel: "Fahrzeugpostfach", ansicht: "fzpostfach", quelle: FZ_Q,
    beispiel: "Welche Fahrzeug-Anfragen sind offen?",
    objekte: {
      de: ["fahrzeuganfrage", "fahrzeuganfragen", "fahrzeuganfarge", "fahrzeugwunsch", "fahrzeugpostfach", "panne", "pannen", "autopanne", "fahrzeug anfrage"],
      fr: ["demande de vehicule", "demandes de vehicule", "demande vehicule", "panne vehicule", "pannes"],
      en: ["vehicle request", "vehicle requests", "car request", "breakdown", "breakdowns"],
      tr: ["arac talebi", "arac talepleri", "ariza", "arac arizasi"],
      pl: ["wniosek o pojazd", "prosba o pojazd", "awaria", "awarie"],
      ro: ["cerere vehicul", "cereri vehicul", "pana", "defectiune"],
    },
    leser: leseFzAnfragen },
  { id: "fuhrpark_fuehrerschein", titel: "Führerscheine", ansicht: "fzfuehrerschein", quelle: FZ_Q,
    beispiel: "Welche Fahrer haben keinen gültigen Führerschein?",
    objekte: {
      de: ["fuhrerschein", "fuehrerschein", "fuhrerscheine", "furerschein", "fuehrerschien", "fuhrerschien", "fahrerlaubnis", "fahrerlaubniss", "lappen"],
      fr: ["permis", "permis de conduire", "permis conduire"],
      en: ["driving licence", "driving license", "driver license", "drivers licence"],
      tr: ["ehliyet", "surucu belgesi"],
      pl: ["prawo jazdy", "prawa jazdy"],
      ro: ["permis de conducere", "carnet de conducere"],
    },
    leser: leseFuehrerschein },

  { id: "kraftstoff_anfragen", titel: "Kraftstoff-Anfragen", ansicht: "fuel", quelle: KF_Q,
    beispiel: "Wie viele Kraftstoff-Anfragen sind offen?",
    objekte: {
      de: ["kraftstoff", "kraftstof", "krafstoff", "kraftsoff", "tankgeld", "tankanfrage", "tankanfragen", "kraftstoffanfrage", "tanken", "sprit", "spritgeld", "diesel", "benzin", "tankung"],
      fr: ["carburant", "carburants", "essence", "gasoil", "gazole", "demande de carburant", "plein"],
      en: ["fuel", "fuel request", "fuel requests", "petrol", "gasoline", "refuel"],
      tr: ["yakit", "yakit talebi", "benzin parasi", "mazot"],
      pl: ["paliwo", "wniosek o paliwo", "tankowanie", "benzyna"],
      ro: ["carburant", "combustibil", "cerere carburant", "motorina", "benzina"],
    },
    leser: leseKfAnfragen },
  { id: "kraftstoff_belege", titel: "Tankbelege", ansicht: "fuel", quelle: KF_Q,
    beispiel: "Welche Tankbelege fehlen noch?",
    objekte: {
      de: ["tankbeleg", "tankbelege", "tankbelg", "tankbelek", "tankquittung", "tankquittungen", "tankbon", "tankrechnung", "kraftstoffbeleg"],
      fr: ["ticket de carburant", "tickets de carburant", "recu carburant", "justificatif carburant", "ticket essence"],
      en: ["fuel receipt", "fuel receipts", "petrol receipt", "receipt missing"],
      tr: ["yakit fisi", "benzin fisi", "yakit makbuzu"],
      pl: ["paragon za paliwo", "paragony paliwo", "rachunek za paliwo"],
      ro: ["bon carburant", "bonuri carburant", "chitanta carburant"],
    },
    leser: leseKfBelege },
  { id: "kraftstoff_plausibel", titel: "Kraftstoff-Plausibilität", ansicht: "fuel", quelle: KF_Q,
    beispiel: "Welche Tankanfragen sind auffällig?",
    objekte: {
      de: ["plausibilitat", "plausibilitaet", "plausibel", "unplausibel", "plausiblitat", "plausibilitatsprufung", "tankbetrug"],
      fr: ["plausibilite", "plausible", "anomalie carburant", "suspect carburant"],
      en: ["plausibility", "plausible", "implausible", "fuel anomaly", "suspicious fuel"],
      tr: ["makullik", "yakit supheli", "yakit tutarsiz"],
      pl: ["wiarygodnosc", "podejrzane tankowanie", "niewiarygodne paliwo"],
      ro: ["plauzibilitate", "plauzibil", "suspect carburant"],
    },
    leser: leseKfPlausibel },

  { id: "unterkunft_betten", titel: "Unterkunft", ansicht: "unterkunft", quelle: UK_Q,
    beispiel: "Wie viele Betten sind heute frei?",
    objekte: {
      de: ["unterkunft", "unterkunfte", "unterkuenfte", "unterkuft", "unterkumft", "unterkunf", "bett", "betten", "bet", "zimmer", "monteurzimmer", "monteurwohnung", "wohnung", "wohnungen", "pension", "hotel", "quartier", "einquartierung", "schlafplatz", "schlafplatze"],
      fr: ["logement", "logements", "hebergement", "hebergements", "lit", "lits", "chambre", "chambres", "appartement", "hotel"],
      en: ["accommodation", "accomodation", "lodging", "bed", "beds", "room", "rooms", "housing", "flat", "hotel"],
      tr: ["konaklama", "yatak", "yataklar", "oda", "odalar", "daire", "kalacak yer"],
      pl: ["zakwaterowanie", "nocleg", "noclegi", "lozko", "lozka", "pokoj", "kwatera", "mieszkanie"],
      ro: ["cazare", "cazari", "pat", "paturi", "camera", "camere", "apartament"],
    },
    leser: leseUnterkunft },
  { id: "unterkunft_fehlt", titel: "Fehlende Unterkünfte", ansicht: "unterkunft", quelle: "file.unterkunftFehlt",
    beispiel: "Wer hat für den Plan noch keine Unterkunft?",
    objekte: {
      de: ["unterkunft fehlt", "fehlende unterkunft", "fehlende unterkunfte", "ohne unterkunft", "ohne bett", "kein bett", "keine unterkunft", "unterkunft nicht gebucht"],
      fr: ["logement manquant", "logements manquants", "sans logement", "pas de lit", "sans lit"],
      en: ["missing accommodation", "no accommodation", "without bed", "no bed"],
      tr: ["konaklama eksik", "yatak yok", "konaklamasiz"],
      pl: ["brak noclegu", "brak zakwaterowania", "bez lozka"],
      ro: ["fara cazare", "cazare lipsa", "fara pat"],
    },
    leser: leseUnterkunftFehlt },

  { id: "fahrgemeinschaft", titel: "Fahrgemeinschaften", ansicht: "fahrgemeinschaft", quelle: FG_Q,
    beispiel: "Wo ist der Treffpunkt der Fahrgemeinschaft morgen?",
    objekte: {
      de: ["fahrgemeinschaft", "fahrgemeinschaften", "fahrgemeinschft", "fahrgemeinshaft", "fahrgemenschaft", "mitfahrer", "mitfahrgelegenheit", "mitfahren", "treffpunkt", "treffpunkte", "sammelpunkt", "sammelfahrt", "fahrgem"],
      fr: ["covoiturage", "covoiturages", "co voiturage", "point de rendez vous", "rendez vous", "passager", "passagers", "places libres"],
      en: ["carpool", "car pool", "carpooling", "ride share", "rideshare", "meeting point", "passengers", "free seats"],
      tr: ["ortak yolculuk", "arac paylasimi", "bulusma noktasi", "yolcu", "bos koltuk"],
      pl: ["wspolny dojazd", "wspolne przejazdy", "miejsce zbiorki", "pasazer", "wolne miejsca"],
      ro: ["transport in comun", "carpool", "punct de intalnire", "pasager", "locuri libere"],
    },
    leser: leseFahrgemeinschaft },

  { id: "material_bestand", titel: "Materialbestand", ansicht: "material", quelle: MAT_Q,
    beispiel: "Wie viel Material ist im Lager?",
    objekte: {
      de: ["material", "materiel", "matrial", "materal", "materialbestand", "lager", "lagerbestand", "bestand", "inventar", "artikel", "gerat", "gerate", "geraet", "geraete", "werkzeug", "werkzeuge", "ausrustung", "ausruestung", "baken", "absperrung"],
      fr: ["materiel", "materiaux", "stock", "inventaire", "outillage", "outil", "outils", "equipement", "entrepot"],
      en: ["material", "materials", "equipment", "stock", "inventory", "warehouse", "tools", "gear"],
      tr: ["malzeme", "malzemeler", "depo", "stok", "envanter", "ekipman", "alet"],
      pl: ["material", "materialy", "magazyn", "zapas", "inwentarz", "sprzet", "narzedzia"],
      ro: ["material", "materiale", "depozit", "stoc", "inventar", "echipament", "scule"],
    },
    leser: leseMaterialBestand },
  { id: "material_nachbestellung", titel: "Nachbestellung", ansicht: "material", quelle: MAT_Q,
    beispiel: "Was muss nachbestellt werden?",
    objekte: {
      de: ["nachbestellung", "nachbestellen", "nachbestelt", "nachbestellt", "nachbestelung", "mindestbestand", "mindestmenge", "nachkaufen", "nachschub", "bestellen"],
      fr: ["reapprovisionnement", "recommander", "commander", "stock minimum", "rupture de stock"],
      en: ["reorder", "re order", "restock", "minimum stock", "low stock", "out of stock"],
      tr: ["yeniden siparis", "siparis verilmeli", "minimum stok", "stok azaldi"],
      pl: ["zamowic ponownie", "domowic", "stan minimalny", "niski stan", "brak na magazynie"],
      ro: ["recomanda", "comanda din nou", "stoc minim", "stoc redus"],
    },
    leser: leseNachbestellung },
  { id: "material_ausgabe", titel: "Material-Ausgabe", ansicht: "matverfolgung", quelle: MAT_Q,
    beispiel: "Wer hat welches Material?",
    objekte: {
      de: ["materialausgabe", "ausgabe", "ausgegeben", "ausgabeliste", "ruckgabe", "rueckgabe", "materialruckgabe", "ruckgaben", "zuruckgeben", "materialverfolgung", "material qr", "wer hat material"],
      fr: ["sortie de materiel", "sortie materiel", "materiel chez qui", "retour de materiel", "retour materiel", "qui a le materiel"],
      en: ["material issue", "issued material", "who has material", "material return", "returns overdue"],
      tr: ["malzeme cikisi", "malzeme kimde", "malzeme iadesi", "iade"],
      pl: ["wydanie materialu", "kto ma material", "zwrot materialu", "zwrot"],
      ro: ["iesire material", "cine are materialul", "returnare material", "retur"],
    },
    leser: leseMaterialAusgabe },

  { id: "dokumente_ablauf", titel: "Dokumente & Scheine", ansicht: "dokumente", quelle: VW_Q,
    beispiel: "Welche Dokumente laufen bald ab?",
    objekte: {
      de: ["dokument", "dokumente", "dokumnt", "dokoment", "dokumennte", "unterlagen", "nachweis", "nachweise", "papiere", "ablaufende dokumente", "abgelaufene dokumente", "aufenthaltstitel", "arbeitserlaubnis", "vertrag", "vertrage"],
      fr: ["document", "documents", "documents expires", "document expire", "justificatif", "justificatifs", "papiers", "titre de sejour"],
      en: ["document", "documents", "expired documents", "expiring documents", "paperwork", "papers", "work permit"],
      tr: ["belge", "belgeler", "evrak", "suresi dolan belge", "calisma izni"],
      pl: ["dokument", "dokumenty", "wygasajace dokumenty", "papiery", "pozwolenie na prace"],
      ro: ["document", "documente", "acte", "documente expirate", "permis de munca"],
    },
    leser: leseDokumente },
  { id: "dokument_auffaelligkeiten", titel: "Dokument-Auffälligkeiten", ansicht: "datencenter", quelle: "file.dokumentAuffaelligkeiten",
    beispiel: "Gibt es Auffälligkeiten in den Dokumenten?",
    objekte: {
      de: ["auffalligkeit", "auffalligkeiten", "auffaelligkeit", "auffaelligkeiten", "aufaelligkeit", "dublette", "dubletten", "doppeltes dokument", "zeiger ohne ziel", "falsche fassung", "dokumentenprufung", "datencenter"],
      fr: ["anomalie document", "anomalies documents", "anomalies de documents", "doublon", "doublons", "mauvaise version"],
      en: ["document anomaly", "document anomalies", "duplicate document", "duplicates", "wrong version"],
      tr: ["belge anomalisi", "belge tutarsizligi", "kopya belge", "yanlis surum"],
      pl: ["anomalia dokumentu", "anomalie dokumentow", "duplikat", "duplikaty", "zla wersja"],
      ro: ["anomalie document", "anomalii documente", "duplicat", "duplicate", "versiune gresita"],
    },
    leser: leseAuffaelligkeiten },
  { id: "postfach", titel: "Baustellen-Postfach", ansicht: "postfach", quelle: "r_postfachOffen",
    beispiel: "Was liegt im Postfach?",
    objekte: {
      de: ["postfach", "postfch", "posteingang", "baustellenpostfach", "baustellen postfach", "dateien", "datei", "dateiablage", "ablage", "pflichtangaben", "ergänzungen"],
      fr: ["boite de reception", "boite aux lettres", "fichiers", "fichier", "dossier chantier", "classement"],
      en: ["inbox", "mailbox", "files", "file storage", "site folder"],
      tr: ["gelen kutusu", "posta kutusu", "dosyalar", "dosya"],
      pl: ["skrzynka", "skrzynka odbiorcza", "pliki", "plik"],
      ro: ["inbox", "cutie postala", "fisiere", "fisier"],
    },
    leser: lesePostfach },

  { id: "pflicht_vor_einsatz", titel: "Pflicht vor Einsatz", ansicht: ["dokumente", "auditmappe", "qmcockpit"], quelle: "file.pflichtVorEinsatz",
    beispiel: "Welche Pflichten sind vor dem Einsatz nicht gedeckt?",
    objekte: {
      de: ["pflicht", "pflichten", "plicht", "pflicht vor einsatz", "pflichtnachweis", "pflichtnachweise", "deckung", "nicht gedeckt", "einsatzpflicht", "unterweisungspflicht"],
      fr: ["obligation", "obligations", "obligation avant intervention", "obligations non couvertes", "couverture des obligations"],
      en: ["obligation", "obligations", "requirement before deployment", "uncovered obligations", "compliance"],
      tr: ["yukumluluk", "yukumlulukler", "zorunluluk"],
      pl: ["obowiazek", "obowiazki", "wymog przed praca"],
      ro: ["obligatie", "obligatii", "cerinta inainte de interventie"],
    },
    leser: lesePflicht },
  { id: "qualifikationen", titel: "Qualifikationen", ansicht: "dokumente", quelle: VW_Q,
    beispiel: "Welche Scheine sind abgelaufen?",
    objekte: {
      de: ["qualifikation", "qualifikationen", "qualifikaton", "qualifikazion", "qualis", "befahigung", "befaehigung", "befahigungen", "schein", "scheine", "prufungsschein", "pruefungsschein", "prufungsnachweis", "zertifikat", "zertifikate", "sipo schein", "abgelaufene scheine", "nicht planbar"],
      fr: ["qualification", "qualifications", "titre", "titres", "titres echus", "certificat", "certificats", "habilitation", "habilitations"],
      en: ["qualification", "qualifications", "certificate", "certificates", "certification", "expired certificates"],
      tr: ["yeterlilik", "yeterlilikler", "sertifika", "sertifikalar", "belgesi doldu"],
      pl: ["kwalifikacja", "kwalifikacje", "certyfikat", "certyfikaty", "uprawnienia"],
      ro: ["calificare", "calificari", "certificat", "certificate", "atestat"],
    },
    leser: leseQualifikationen },

  { id: "stamm_mitarbeiter", titel: "Mitarbeiter", ansicht: "stamm", quelle: "data.stammdaten",
    beispiel: "Wie viele aktive Mitarbeiter haben wir?",
    objekte: {
      de: ["aktive mitarbeiter", "alle mitarbeiter", "mitarbeiterliste", "mitarbeiterzahl", "mitarbeiterstamm", "belegschaft", "personalstamm", "personalbestand", "stammdaten", "stammdaten mitarbeiter", "mitarbeter", "mitarbieter"],
      fr: ["salaries actifs", "employes actifs", "tous les employes", "liste des employes", "effectif", "donnees de base"],
      en: ["active employees", "all employees", "employee list", "staff list", "headcount", "master data"],
      tr: ["aktif calisanlar", "calisan listesi", "personel listesi", "tum calisanlar"],
      pl: ["aktywni pracownicy", "lista pracownikow", "wszyscy pracownicy", "stan zatrudnienia"],
      ro: ["angajati activi", "lista angajatilor", "toti angajatii", "personal activ"],
    },
    leser: leseMitarbeiter },
  { id: "stamm_funktionen", titel: "Funktionen", ansicht: "stamm", quelle: "data.stammdaten",
    beispiel: "Wer hat die Funktion Sipo?",
    objekte: {
      de: ["funktion", "funktionen", "funktoin", "funtion", "funktionsliste", "funktionskatalog", "welche funktion", "sicherungsposten", "sipo", "hilfsbediener"],
      fr: ["fonction", "fonctions", "liste des fonctions", "poste", "role du salarie"],
      en: ["function", "functions", "job role", "job roles", "position"],
      tr: ["gorev", "gorevler", "fonksiyon", "pozisyon"],
      pl: ["funkcja", "funkcje", "stanowisko", "stanowiska"],
      ro: ["functie", "functii", "post", "rol"],
    },
    leser: leseFunktionen },
  { id: "stamm_baustellen", titel: "Baustellen", ansicht: "stamm", quelle: "data.weeks",
    beispiel: "Welche Baustellen sind aktiv?",
    objekte: {
      de: ["aktive baustellen", "alle baustellen", "baustellenliste", "baustellenstamm", "welche baustellen", "laufende baustellen", "baustellen liste"],
      fr: ["chantiers actifs", "tous les chantiers", "liste des chantiers", "chantiers en cours"],
      en: ["active sites", "all sites", "construction sites", "site list", "job sites"],
      tr: ["aktif santiyeler", "santiye listesi", "tum santiyeler"],
      pl: ["aktywne budowy", "lista budow", "wszystkie budowy"],
      ro: ["santiere active", "lista santierelor", "toate santierele"],
    },
    leser: leseBaustellen },
  { id: "stamm_kunden", titel: "Kunden", ansicht: "stamm", quelle: "data.stammdaten",
    beispiel: "Welche Kunden haben wir?",
    objekte: {
      de: ["kunde", "kunden", "kundne", "kundenliste", "auftraggeber", "kundenstamm"],
      fr: ["client", "clients", "liste des clients", "donneur d ordre"],
      en: ["customer", "customers", "client", "clients", "customer list"],
      tr: ["musteri", "musteriler", "musteri listesi"],
      pl: ["klient", "klienci", "lista klientow", "zleceniodawca"],
      ro: ["client", "clienti", "lista clientilor"],
    },
    leser: leseKunden },
];
