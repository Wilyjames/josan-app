// ============================================================
//  JOSAN KETTE (Z1 · J2, 13.12.2026) — clé `josan:wissen_kette_1213` (AUS par défaut ; fiche
//  docs/schalter/josan-wissen-kette-1213.md). Concept Zwilling 1213, ch. 3 (la chaîne de l'heure,
//  les conditions, « le goulot commande »), ch. 11 (les boucles des profils), ch. 15 (Mein Zwilling,
//  Regler) ; ch. 8 : « Frage an Josan répond avec les données de l'app ».
//
//  Ce que la propriétaire a dit : « Josan ne lit pas tout ». Ce groupe fait répondre Josan avec :
//   · la chaîne de l'heure du Zwilling (stundenKette : wochenMessen, ketteSumme, maillons, goulot, Soll/Ist,
//     conditions) — « Was ist der Engpass? », « Soll und Ist der Kette? », « Welche Bedingungen blockieren Stunden? » ;
//   · Mein Regelkreis (étape 4 : profilRegelkreis sur la file du profil, kompassFuerProfil) et son poids
//     dans la boucle générale (raccord 7 : profilGewicht) — « Wie steht mein Regelkreis? », « Was soll ich zuerst tun? »,
//     et chaque objectif de départ du ch. 11 par ses mots (« Welche Belege sind nicht an Lexoffice gesendet? ») ;
//   · tous les Regelkreise (vue gfcockpit) — « Sind alle Regelkreise grün? » ;
//   · « Warum ist X rot? » : X = un maillon, une condition, un objectif du profil, un objectif du Regler.
//
//  Contrat : ./vertrag.js. Lecteurs PURS et synchrones : ils lisent welt.data.weeks, welt.lnState, welt.file
//  (déjà chargés par l'hôte) et welt.wissen.zwillingSoll / zwillingRegler (lus une fois par quellen-zwilling.js).
//  Aucun calcul n'est refait : ce sont ceux des modules du Zwilling.
//  Interdits tenus : aucun montant, aucun taux, aucune donnée de santé ; un fait protégé (paie, absence,
//  maladie) n'est jamais recopié — son texte ne sort pas de son écran ; dans la vue de tous les profils il
//  n'est pas compté non plus.
// ============================================================
import { ABSICHT, antwort as antwortRoh, nichtGemessen, quelleVon, zahlWort, woerter, domainScore } from "./vertrag.js";
import { schalterAn } from "../../schalterKarte.js";
import { DROLE_LABEL, ansichtenVon } from "../../roles.js";
import { berlinTag, dayDate, isoDay } from "../../dates.js"; import { einFensterAn, wochenEinFenster } from "../../einFenster1222.js";
import { entscheidungenFuer } from "../../entscheidungen.js"; import { ketteLage, zeitWort, offenWort } from "./ketteGemeinsam1222.js";
import { kompassFuerProfil } from "../../kompass.js";
import { istGeschuetzt } from "./gruppe-zwilling.js";
import {
  GLIEDER, BEDINGUNGEN, STARTWERTE, stundenKetteAn, ketteSumme, wochenMessen, bedingungenMessen, bedingungsEinsaetze, sollAbleiten, sollJeGlied, frische, frischeText,
} from "../../../modules/zwillingRegler/stundenKette.js";
import { montagVon } from "../../../modules/zwillingRegler/stundenKetteLaden.js";
import { PROFIL_REGELKREISE, GLIEDER as KREIS_GLIEDER, profilRegelkreis, gliedText, regelkreisAn } from "../../../modules/zwillingRegler/etape4/profilRegelkreis.js";
import { profilGewicht } from "../../../modules/zwillingRegler/raccord7/stimme.js";
import { raccord7An } from "../../../modules/zwillingRegler/raccord7/schalter.js";
import { reglerAn } from "../../../modules/zwillingRegler/etape7/stand.js";

export const KETTE_SCHALTER = "josan:wissen_kette_1213";
export function ketteWissenAn() {
  try { return schalterAn(KETTE_SCHALTER) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  Petits outils (texte seulement).
// ------------------------------------------------------------
/** `antwort` du contrat, sans le double point d'une phrase qui finit par « Std. ». */
const antwort = (kopf, ...rest) => antwortRoh(String(kopf).replace(/\.\.(?=\s|$)/g, "."), ...rest);
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const zahl = (x) => String(Math.round((Number(x) || 0) * 10) / 10).replace(".", ",");
const std = (h) => `${zahl(h)} Std.`;
const pz = (a) => `${String(Math.round(Number(a) * 1000) / 10).replace(".", ",")} %`;
/** Le nom du chantier, précédé de « Baustelle » seulement s'il ne le dit pas déjà. */
const ort = (n) => (/^baustelle\b/i.test(txt(n)) ? txt(n) : `Baustelle ${txt(n)}`);
const profil = (p) => DROLE_LABEL[p] || txt(p);
const heuteVon = (welt) => berlinTag((welt && welt.jetzt) || new Date()) || isoDay(new Date());
const jetztVon = (welt) => (welt && welt.jetzt) || new Date();
const hat = (p, a) => liste(p && p.absichten).includes(a);
const menuVon = (drole) => { try { return new Set(ansichtenVon(drole) || []); } catch { return new Set(); } };
const KETTE_ZIEL = Object.freeze({ view: "lage", anker: "zwilling.stundenkette" });
const KREIS_ZIEL = Object.freeze({ view: "lage", anker: "zwilling.regelkreis" });
const REGLER_ZIEL = Object.freeze({ view: "lage", anker: "zwilling.regler.karte" });
const SCHUTZ_TEXT = "Ein geschützter Punkt (Lohn oder Abwesenheit): Einzelheiten nur auf seinem eigenen Bildschirm.";

// ------------------------------------------------------------
//  ① LA MESURE DE LA CHAÎNE — la même fenêtre et le même Soll que l'écran « Kette der Stunde ».
// ------------------------------------------------------------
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

/** → { gelesen:false, antwort } | { gelesen:true, kette, basis, soll, m, q, glieder:[{…, soll, sollH, istAnteil, rot}] } */
export function ketteMessen(welt, titel = "Kette der Stunde") {
  const q = quelleVon(welt, "zwillingSoll");
  if (q === undefined || q === null || !stundenKetteAn()) return { gelesen: false, antwort: nichtGemessen(titel, KETTE_ZIEL) };
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null;
  if (!weeks) return { gelesen: false, antwort: { ...nichtGemessen(titel, KETTE_ZIEL), grenze: "Der Wochenplan ist auf diesem Gerät noch nicht gelesen. Keine Zahl wird geschätzt, solange der Plan fehlt." } };
  const heute = heuteVon(welt);
  const gem = ketteLage(q);   // PLAN 1222 : la chaîne du Leitstand ; null : la mesure d'hier
  if (gem && gem.fehlt) return { gelesen: false, antwort: { ...nichtGemessen(titel, KETTE_ZIEL), grenze: "Die Zahlen des Leitstands sind gerade nicht gelesen. Keine Zahl wird geschätzt." } };
  const m = gem ? null : wochenMessen(wochenFenster(weeks, heute), { lnState: welt.lnState && typeof welt.lnState === "object" ? welt.lnState : null, bis: heute, stand: q.stand || null });
  const kette = gem ? gem.kette : ketteSumme(m.jeProjekt);
  const basis = kette.glieder[0].wirksam;
  const soll = gem ? gem.soll : sollDerGlieder(q.soll);
  const glieder = kette.glieder.map((g) => {
    const s = soll[g.nr] || null;
    const sollH = s && basis != null ? sollJeGlied(basis, s.wert) : null;
    const istAnteil = g.gemessen && basis ? g.wirksam / basis : null;
    return { ...g, soll: s, sollH, istAnteil, rot: !!(g.gemessen && sollH != null && g.wirksam + (gem ? g.offen || 0 : 0) < sollH) };
  });
  // J3 (13.12, reste de fix1) : les conditions bloquent des heures À VENIR — les Schichten d'aujourd'hui aux 4 semaines
  // suivantes (bedingungsEinsaetze, la même mesure que l'écran de la chaîne), pas les deux semaines passées.
  let kommend = [];
  try { kommend = bedingungsEinsaetze(weeks, heute, { lnState: welt.lnState && typeof welt.lnState === "object" ? welt.lnState : null, stand: q.stand || null }); } catch { kommend = []; }
  return { gelesen: true, kette, basis, soll, m, q, glieder, kommend, zeit: zeitWort(heute), engpass: gem ? gem.engpass : null };
}
const stand = (k, welt) => `Stand der Messung: ${frischeText(frische(k.q.stand, jetztVon(welt))).replace(/\.$/, "")}.`;
const sollQuelle = (k) => (!k.q.soll ? "Das Soll der Leitung ist nicht gelesen; es gelten die Startwerte." : "");

function gliedZeile(g) {
  if (!g.gemessen) return { text: `${g.nr}. ${g.label}: nicht gemessen · zuständig: ${profil(g.profil)}`, ziel: KETTE_ZIEL };
  const ist = g.istAnteil != null ? ` (${pz(g.istAnteil)})` : "";
  const soll = g.soll ? ` · Soll ${pz(g.soll.wert)}${g.sollH != null ? ` = ${std(g.sollH)}` : ""}` : "";
  const verlust = g.verlust > 0 ? ` · ${std(g.verlust)} verloren` : "";
  return { text: `${g.rot ? "Rot" : "Im Soll"} · ${g.nr}. ${g.label}: Ist ${std(g.wirksam)}${ist}${soll}${verlust}${offenWort(g, std)} · zuständig: ${profil(g.profil)}`, ziel: KETTE_ZIEL };
}

/** Les maillons nommés dans une phrase (six langues, quelques mots chacun). */
const GLIED_WORTE = Object.freeze({
  1: ["beauftragt", "bestellt", "commandee", "commande", "ordered", "zamowion", "comandat", "siparis"],
  2: ["geplant", "planung", "planifiee", "planned", "zaplanowan", "planificat", "planlan"],
  3: ["bestatigt", "bestatigung", "confirmee", "confirmed", "potwierdzon", "confirmat", "onaylan"],
  4: ["durchgefuhrt", "durchfuhrung", "effectuee", "performed", "wykonan", "efectuat", "yapilan"],
  5: ["nachgewiesen", "nachweis", "leistungsnachweis", "prouvee", "proved", "proven", "udokumentowan", "dovedit", "kanitlan"],
  6: ["freigegeben", "freigabe", "validee", "validated", "released", "zatwierdzon", "validat", "onaylanmis"],
  7: ["bilanz", "bilan", "balance", "bilans", "bilant", "bilanco"],
});
export function gliedErkennen(text) {
  const w = woerter(text);
  for (const [nr, liste_] of Object.entries(GLIED_WORTE)) {
    if (liste_.some((r) => w.some((x) => x === r || (r.length >= 5 && x.startsWith(r))))) return GLIEDER[Number(nr) - 1];
  }
  // « LN » seul = la preuve (maillon 5).
  if (w.includes("ln")) return GLIEDER[4];
  return null;
}
const BEDINGUNG_WORTE = Object.freeze({
  person_regel: ["nachweis", "nachweise", "person in regel", "planbar", "personne en regle"],
  einweisung: ["einweisung", "eingewiesen", "instruite", "instruction"],
  fahrzeug: ["fahrzeug", "fahrer", "tuv", "fuhrerschein", "vehicule", "vehicle"],
  fahrt: ["fahrt", "fahrgemeinschaft", "trajet", "covoiturage"],
  unterkunft: ["unterkunft", "logement", "hebergement"],
  material: ["material", "materiel"],
  kraftstoff: ["kraftstoff", "tankgeld", "tankbeleg", "carburant"],
  system: ["system", "konto", "systeme"],
});
export function bedingungErkennen(text) {
  const w = woerter(text);
  const j = w.join(" ");
  for (const b of BEDINGUNGEN) {
    if ((BEDINGUNG_WORTE[b.key] || []).some((r) => (r.includes(" ") ? j.includes(r) : w.some((x) => x === r || (r.length >= 5 && x.startsWith(r)))))) return b;
  }
  return null;
}

// ------------------------------------------------------------
//  ② LE GOULOT — « Was ist der Engpass? » : le maillon qui perd le plus, et ce qui le débloque.
// ------------------------------------------------------------
function bedingungenFuer(p, welt, k) {
  try {
    const faelle = welt.file ? entscheidungenFuer(p.drole, welt.file).filter((e) => !istGeschuetzt(e)) : [];
    return bedingungenMessen(faelle, k.kommend);   // J3 : les 4 semaines à venir (hier : k.m.einsaetze, les deux semaines passées)
  } catch { return []; }
}

export function leseEngpass(p, welt) {
  const T = "Engpass der Kette";
  const k = ketteMessen(welt, T);
  if (!k.gelesen) return k.antwort;
  if (k.basis == null) return antwort(`${T}: ${einFensterAn() ? "im gezählten Zeitraum" : "in dieser und der letzten Woche"} ist noch keine Stunde fällig.`, [], { ziel: KETTE_ZIEL, grenze: stand(k, welt) });
  const eng = k.kette.engpass ? k.glieder[k.kette.engpass - 1] : null;
  if (!eng) return antwort(`${T}: kein Glied verliert Stunden (${std(k.basis)} beauftragt, ${k.zeit}).`, k.glieder.filter((g) => !g.gemessen).map(gliedZeile), { ziel: KETTE_ZIEL, grenze: [sollQuelle(k), stand(k, welt)].filter(Boolean).join(" ") });
  if (p.ueberblick) return antwort(`Engpass: ${eng.label} (${std(eng.verlust)} verloren)`, [gliedZeile(eng)], { ziel: KETTE_ZIEL });
  const zeilen = [gliedZeile(eng)];
  for (const x of liste(eng.jeProjekt).slice(0, 5)) zeilen.push({ text: `${ort(x.projekt)}: ${std(x.verlust)} verloren an ${eng.label}`, ziel: KETTE_ZIEL });
  const bed = bedingungenFuer(p, welt, k).filter((b) => b.faelle > 0).sort((a, b) => (b.stunden || 0) - (a.stunden || 0));
  for (const b of bed.slice(0, 3)) zeilen.push({ text: `Bedingung ${b.label}: ${b.stunden != null ? `${std(b.stunden)} blockiert` : zahlWort(b.faelle, "Fall", "Fälle")} · zuständig: ${profil(b.profil)}`, ziel: KETTE_ZIEL });
  const zweiter = k.glieder.filter((g) => g.verlust > 0 && g.nr !== eng.nr).sort((a, b) => b.verlust - a.verlust)[0];
  if (zweiter) zeilen.push({ text: `Danach: ${zweiter.label} mit ${std(zweiter.verlust)} verloren · zuständig: ${profil(zweiter.profil)}`, ziel: KETTE_ZIEL });
  zeilen.splice(1, 0, { text: "Was dieses Glied freimacht, geht bei allen Profilen vor.", ziel: KETTE_ZIEL });
  return antwort(k.engpass ? `Engpass: ${eng.nr}. ${eng.label} — ${std(k.engpass.stunden)} ${k.engpass.regel === "unter_soll" ? "unter dem Ziel" : "verloren"}; ganze Lücke ${std(k.kette.luecke)} (${k.zeit}).` : `Engpass: ${eng.nr}. ${eng.label} — ${std(eng.verlust)} von ${std(k.kette.luecke)} Lücke (${k.zeit}).`,
    zeilen, { ziel: KETTE_ZIEL, grenze: [sollQuelle(k), stand(k, welt)].filter(Boolean).join(" ") });
}

// ------------------------------------------------------------
//  ③ SOLL / IST DE CHAQUE MAILLON — « Soll und Ist der Kette? », « Wie steht das Glied Nachgewiesen? ».
// ------------------------------------------------------------
export function leseGlieder(p, welt) {
  const T = "Soll und Ist der Kette";
  const k = ketteMessen(welt, T);
  if (!k.gelesen) return k.antwort;
  if (k.basis == null) return antwort(`${T}: ${einFensterAn() ? "im gezählten Zeitraum" : "in dieser und der letzten Woche"} ist noch keine Stunde fällig.`, [], { ziel: KETTE_ZIEL, grenze: stand(k, welt) });
  const rot = k.glieder.filter((g) => g.rot);
  if (p.ueberblick) return antwort(rot.length ? `Kette: ${zahlWort(rot.length, "Glied unter Soll", "Glieder unter Soll")}` : "Kette: alle gemessenen Glieder im Soll", rot.slice(0, 3).map(gliedZeile), { ziel: KETTE_ZIEL });
  const g = gliedErkennen(p.text);
  if (g) {
    const x = k.glieder[g.nr - 1];
    const zeilen = [gliedZeile(x), ...liste(x.jeProjekt).slice(0, 6).map((j) => ({ text: `${ort(j.projekt)}: ${std(j.verlust)} verloren`, ziel: KETTE_ZIEL }))];
    return antwort(`${x.nr}. ${x.label}: ${!x.gemessen ? "nicht gemessen" : x.rot ? "unter Soll" : "im Soll"} (${k.zeit}, ${std(k.basis)} beauftragt).`, zeilen,
      { ziel: KETTE_ZIEL, grenze: [x.soll ? `Soll-Quelle: ${x.soll.label}.` : "", stand(k, welt)].filter(Boolean).join(" ") });
  }
  const ohne = k.glieder.filter((g) => !g.gemessen);
  const zeilenG = [...k.glieder.filter((g) => g.gemessen).map(gliedZeile),
    ...(ohne.length ? [{ text: `Nicht gemessen: ${ohne.map((g) => `${g.nr}. ${g.label}`).join(", ")}`, ziel: KETTE_ZIEL }] : [])];
  return antwort(`${T} (${k.zeit}): ${std(k.basis)} beauftragt, ${std(k.kette.luecke)} verloren, ${zahlWort(rot.length, "Glied", "Glieder")} unter Soll.`,
    zeilenG, { ziel: KETTE_ZIEL, grenze: [sollQuelle(k), stand(k, welt)].filter(Boolean).join(" ") });
}

// ------------------------------------------------------------
//  ④ LES CONDITIONS — « Welche Bedingungen blockieren Stunden? ».
// ------------------------------------------------------------
export function leseBedingungen(p, welt) {
  const T = "Bedingungen der Kette";
  const k = ketteMessen(welt, T);
  if (!k.gelesen) return k.antwort;
  if (!welt.file) return { ...nichtGemessen(T, KETTE_ZIEL), grenze: "Die Entscheidungen des Kompass sind auf diesem Gerät noch nicht gelesen: ohne sie ist keine Bedingung messbar." };
  const bed = bedingungenFuer(p, welt, k);
  const rot = bed.filter((b) => b.faelle > 0);
  const summe = rot.reduce((s, b) => s + (b.stunden || 0), 0);
  const z = (b) => ({ text: `${b.faelle ? "Rot" : "Grün"} · ${b.label}: ${b.faelle ? (b.stunden != null ? `${std(b.stunden)} blockiert (${zahlWort(b.faelle, "Fall", "Fälle")})` : zahlWort(b.faelle, "Fall", "Fälle")) : "nichts offen"} · zuständig: ${profil(b.profil)}`, ziel: KETTE_ZIEL });
  if (p.ueberblick) return antwort(rot.length ? `Bedingungen: ${zahlWort(rot.length, "rot", "rot")}${summe ? `, ${std(summe)} blockiert` : ""}` : "Bedingungen: alle grün", rot.slice(0, 3).map(z), { ziel: KETTE_ZIEL });
  const genannt = bedingungErkennen(p.text);
  // Une seule fois, pas sur chaque ligne : ce qui est compté en Fälle et pourquoi.
  const inFaellen = rot.some((b) => b.stunden == null);
  const grenze = `Gezählt sind nur Stunden einer geplanten Schicht von heute bis in vier Wochen, die ein Fall trifft; jede Stunde einmal.${inFaellen ? " Ohne solche Schicht steht der Fall in Fällen, nicht in Stunden." : ""} ${stand(k, welt)}`;
  if (genannt) {
    const b = bed.find((x) => x.key === genannt.key);
    if (b) return antwort(b.faelle ? `${b.label} ist rot: ${b.stunden != null ? `${std(b.stunden)} geplante Stunden blockiert (${zahlWort(b.faelle, "Fall", "Fälle")})` : `${zahlWort(b.faelle, "Fall", "Fälle")}, nicht in Stunden messbar`}. Zuständig: ${profil(b.profil)}.` : `${b.label} ist grün: nichts offen. Zuständig: ${profil(b.profil)}.`, [z(b)], { ziel: KETTE_ZIEL, grenze });
  }
  const gruen = bed.filter((b) => !b.faelle);
  const zeilen = [...rot.sort((a, b) => (b.stunden || 0) - (a.stunden || 0)).map(z),
    ...(gruen.length ? [{ text: `Grün: ${gruen.map((b) => b.label).join(", ")}`, ziel: KETTE_ZIEL }] : [])];
  return antwort(rot.length ? `${T}: ${zahlWort(rot.length, "Bedingung ist rot", "Bedingungen sind rot")}${summe ? `, ${std(summe)} geplante Stunden blockiert` : ""}.` : `${T}: alle grün, soweit gemessen.`,
    zeilen, { ziel: KETTE_ZIEL, grenze });
}

// ------------------------------------------------------------
//  ⑤ MEIN REGELKREIS — la boucle du profil (étape 4) sur SA file, son poids, ses trois actions.
// ------------------------------------------------------------
/** Les mots des objectifs de départ du ch. 11, par profil et par objectif (pour les questions sans domaine). */
export const ZIEL_WORTE = Object.freeze({
  chefin: { entscheidung_2t: ["sonderfall", "sonderfalle", "decision d autorite"], lv_takt: ["lv", "huelle", "hulle", "hullen", "huellen", "enveloppe"], kreise_gruen: ["regelkreise", "kreise", "boucles"] },
  teamleiter: { ablauf_frist: ["ablaufschritt", "ablaufschritte", "ablauf", "ablaufe", "etape d ablauf"], blockiert_2t: ["blockiert", "bloquee"], ziele_zu: ["wochenziele", "tagesziele", "tagesziel", "wochenziel"] },
  master: { konto_akte: ["konto", "konten", "personalakte", "dublette", "dubletten"], diagnose: ["diagnose"], schalter_fiche: ["schalter", "fiche", "ruckweg"] },
  einsatzleiter: { unbesetzt: ["unbesetzt", "decouvert"], plan_bestaetigt: ["plan bestatigt", "plan confirme"], abwesenheit_tag: ["abwesenheit qualifiziert", "qualifiziert"], einweisung_nachweis: ["einweisung", "gultigen nachweis"] },
  lohn: { monatsabschluss: ["monatsabschluss", "cloture"], ist_freigabe: ["freigabe", "istzeit", "ist zeit", "ist zeiten"], vorschuss_2t: ["vorschuss", "vorschusse", "avance"] },
  verwaltung: { nachweis_schicht: ["nachweis", "nachweise"], nicht_planbar: ["planbar"], stammdaten: ["stammdaten"] },
  lnb: { ln_3t: ["versendet", "versand", "envoye"], ln_unterschrift: ["unterschrift", "signature"], ruecklauf_2t: ["rucklauf", "ruecklauf", "rucklaufe"] },
  projektmanager: { lv_verbrauch: ["lv", "huelle", "hulle", "hullen", "verbrauch", "enveloppe"], nachtrag_frueh: ["nachtrag", "nachtrage"], ausser_lv: ["ausserhalb", "hors lv"] },
  kraftstoff: { beleg_48h: ["tankbeleg", "tankbelege", "beleg", "belege", "48"], lexoffice: ["lexoffice"], anfrage: ["anfrage", "anfragen"] },
  fuhrpark: { tuev: ["tuv"], fuehrerschein: ["fuhrerschein", "fuhrerscheine", "permis"], schaden: ["schaden", "schaeden", "dommage"] },
  material: { bereit: ["bereit", "pret"], rueckgabe: ["ruckgabe", "ruckgaben", "mietmaterial", "retour"] },
  unterkunft: { entscheidung: ["tankgeld", "entfernte schicht"], anpassung: ["buchung", "buchungen", "reservation"], leer: ["leer", "leere", "belegung", "vide"] },
  fahrgemeinschaft: { fahrt: ["fahrt", "fahrer", "trajet", "conducteur"] },
  qm: { nk_5t: ["nichtkonformitat", "nichtkonformitaten", "non conformite"], massnahme: ["massnahme", "massnahmen", "mesure"], wirksamkeit: ["wirksamkeit", "efficacite"], einweisung: ["einweisung", "einweisungen"] },
  statistiker: { wirtschaft: ["wirtschaftlichkeit", "wirtschaftlich", "rentabilite"], befund: ["befund", "befunde"] },
});
/** L'objectif du profil nommé par la phrase, ou null (la racine la plus longue gagne). */
export function zielErkennen(text, drole) {
  const def = ZIEL_WORTE[String(drole || "")];
  if (!def) return null;
  const w = woerter(text);
  let best = null; let score = 0;
  for (const [id, worte] of Object.entries(def)) {
    const s = domainScore({ objekte: { de: worte } }, w);
    if (s > score) { score = s; best = id; }
  }
  return best;
}

const STAND_WORT = { erreicht: "Im Soll", abweichung: "Rot", nicht_gemessen: "Nicht gemessen", nicht_messbar: "Noch nicht messbar", geschuetzt: "Eigener Bildschirm" };
const STAND_KOPF = { erreicht: "im Soll", nicht_gemessen: "nicht gemessen", nicht_messbar: "noch nicht messbar", geschuetzt: "nur auf seinem eigenen Bildschirm" };
const SCHUTZ_REGELN = new Set(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen", "lohn_pruefung", "krankmeldung", "arbeitsunfall"]);

/** La boucle d'un profil, lue sur la file de ce profil. `ohneSchutz` : la vue des AUTRES profils — les faits protégés ne sont pas comptés. */
function kreisVon(drole, welt, { ohneSchutz = false } = {}) {
  let kompass;
  try { kompass = kompassFuerProfil(drole, welt && welt.file ? welt.file : null, { jetzt: welt && welt.jetzt ? String(welt.jetzt) : "" }); } catch { kompass = { gelesen: false }; }
  if (ohneSchutz && kompass && kompass.gelesen) kompass = { ...kompass, aufgaben: liste(kompass.aufgaben).filter((a) => !istGeschuetzt(a)) };
  const r = profilRegelkreis(drole, kompass);
  if (!r) return null;
  if (ohneSchutz) {
    const def = PROFIL_REGELKREISE[drole];
    r.ziele = r.ziele.map((z, i) => (def.ziele[i].regeln.some((x) => SCHUTZ_REGELN.has(x)) ? { ...z, stand: "geschuetzt", faelle: null, stunden: null } : z));
  }
  return { r, kompass };
}
const KREIS_GLIED_NR = Object.fromEntries(Object.entries(KREIS_GLIEDER).map(([k, v]) => [k, v.nr]));
const kreisAn = () => { try { return regelkreisAn() || raccord7An(); } catch { return false; } };
const hText = (st, g) => (st == null ? "" : `${g ? "≈ " : ""}${std(st)}${g ? " (geschätzt)" : ""}`);
/** Sur une ligne de faits : « ≈ » suffit à dire l'estimation (pas « (geschätzt) » à chaque ligne). */
const hKurz = (st, g) => (st == null ? "" : `${g ? "≈ " : ""}${std(st)}`);
function zielZeile(z) {
  const det = z.stand === "abweichung" ? `: ${zahlWort(z.faelle, "Fall", "Fälle")}${z.stunden != null ? ` · ${hKurz(z.stunden, z.geschaetzt)} blockiert` : ""}` : "";
  return { text: `${STAND_WORT[z.stand] || z.stand} · ${z.text}${det}`, ziel: KREIS_ZIEL };
}
function aktionZeile(a, i) {
  const t = istGeschuetzt(a) ? SCHUTZ_TEXT : txt(a.text) || "Punkt";
  return { text: `${i + 1}. ${t}${a.stunden != null ? ` · macht ${hKurz(a.stunden, a.geschaetzt)} frei` : ""}`, ziel: a.aktion && a.aktion.view ? { view: a.aktion.view, ...(a.aktion.anker ? { anker: a.aktion.anker } : {}) } : KREIS_ZIEL };
}

export function leseRegelkreis(p, welt) {
  const T = "Mein Regelkreis";
  if (!kreisAn()) return { ...nichtGemessen(T, KREIS_ZIEL), grenze: "„Mein Regelkreis“ ist in dieser App noch nicht eingeschaltet." };
  if (!PROFIL_REGELKREISE[String(p.drole || "")]) return antwort(`${T}: für dein Profil ist kein Regelkreis beschrieben.`, [], { ziel: KREIS_ZIEL });
  const k = kreisVon(p.drole, welt);
  if (!k || !k.r.gelesen) return { ...nichtGemessen(T, KREIS_ZIEL), grenze: "Deine Entscheidungen (Kompass) sind auf diesem Gerät noch nicht gelesen: ohne sie wird kein Ziel als erreicht gezeigt." };
  const r = k.r;
  // « Sind alle Regelkreise grün? » de la Leitung : la vue de tous les profils.
  if (/\b(alle|alles|aller|tous|toutes|all)\b/.test(woerter(p.text).join(" ")) && woerter(p.text).some((w) => w.startsWith("regelkreise") || w === "kreise" || w === "boucles") && menuVon(p.drole).has("gfcockpit")) return leseAlleKreise(p, welt);
  const offen = r.ziele.filter((z) => z.stand === "abweichung");
  const gewicht = (() => { try { return profilGewicht({ profil: p.drole, welt: welt.file }); } catch { return { gelesen: false }; } })();
  const kopfLast = r.faelle === 0 ? "deine Liste blockiert nichts" : `deine Liste: ${zahlWort(r.faelle, "Fall", "Fälle")}${r.stunden != null ? `, ${hText(r.stunden, r.geschaetzt)} blockiert` : ""}`;
  if (p.ueberblick) return antwort(offen.length ? `Mein Regelkreis: ${zahlWort(offen.length, "Ziel rot", "Ziele rot")}` : "Mein Regelkreis: alle messbaren Ziele im Soll", offen.slice(0, 3).map(zielZeile), { ziel: KREIS_ZIEL });
  const zielId = p.ziel || zielErkennen(p.text, p.drole);
  if (zielId) {
    const i = PROFIL_REGELKREISE[p.drole].ziele.findIndex((z) => z.id === zielId);
    const z = r.ziele[i];
    const def = PROFIL_REGELKREISE[p.drole].ziele[i];
    const treffer = liste(k.kompass.aufgaben).filter((a) => def.regeln.includes(a.regel));
    const zeilen = [zielZeile(z), ...treffer.slice(0, 8).map(aktionZeile)];
    const grenze = z.stand === "nicht_messbar" ? "Die App misst dieses Ziel noch nicht: es wird nie als erreicht gezeigt."
      : z.stand === "nicht_gemessen" ? "Eine Quelle dieses Ziels ist auf diesem Gerät stumm: kein Wert wird geschätzt." : "Stunden ohne eigene Messung sind geschätzt (eine Schicht ≈ 8 Std.).";
    return antwort(`${z.text}: ${z.stand === "abweichung" ? `rot, ${zahlWort(z.faelle, "Fall", "Fälle")}` : STAND_KOPF[z.stand] || z.stand}.`, zeilen, { ziel: KREIS_ZIEL, grenze });
  }
  const erstes = /zuerst|als erstes|prioritat|wichtigste|d abord|en premier|first|priorit/.test(woerter(p.text).join(" "));
  const zeilen = erstes ? r.aktionen.map(aktionZeile) : [{ text: `${profil(p.drole)} · ${gliedText(r)}`, ziel: KREIS_ZIEL }, ...r.ziele.map(zielZeile), ...r.aktionen.map((a, i) => ({ ...aktionZeile(a, i), text: `Als Nächstes ${aktionZeile(a, i).text}` }))];
  if (gewicht && gewicht.gelesen && gewicht.anteil != null && !erstes) zeilen.push({ text: `Gewicht in der Gesamtschleife: ${zahl(gewicht.anteil)} % der blockierten Stunden`, ziel: KREIS_ZIEL });
  const kopf = erstes
    ? (r.aktionen.length ? `Zuerst, nach freigemachten Stunden: ${zahlWort(r.aktionen.length, "Aktion", "Aktionen")}.` : "Nichts zu tun: dein Regelkreis ist frei, soweit gemessen.")
    : `${T}: ${r.alleWahr ? "alles erledigt" : `${offen.length} von ${r.ziele.length} Zielen rot`}; ${kopfLast}.`;
  return antwort(kopf, zeilen, { ziel: KREIS_ZIEL, grenze: "Ziele sind Startwerte, bis die Leitung sie regelt. Stunden ohne eigene Messung sind geschätzt (eine Schicht ≈ 8 Std.)." });
}

/** Tous les profils (vue gfcockpit) : objectifs rouges et heures, sans fait protégé. */
export function leseAlleKreise(p, welt) {
  const T = "Alle Regelkreise";
  if (!kreisAn()) return { ...nichtGemessen(T, KREIS_ZIEL), grenze: "„Mein Regelkreis“ ist in dieser App noch nicht eingeschaltet." };
  if (!welt || !welt.file) return nichtGemessen(T, KREIS_ZIEL);
  const kreise = Object.keys(PROFIL_REGELKREISE).map((d) => ({ d, k: kreisVon(d, welt, { ohneSchutz: true }) })).filter((x) => x.k && x.k.r.gelesen);
  const rot = kreise.filter((x) => x.k.r.ziele.some((z) => z.stand === "abweichung"));
  const z = (x) => {
    const o = x.k.r.ziele.filter((y) => y.stand === "abweichung");
    const schutz = x.k.r.ziele.some((y) => y.stand === "geschuetzt") ? " · Lohn- und Abwesenheitsziele hier nicht gezählt" : "";
    return { text: `${o.length ? "Rot" : "Grün"} · ${profil(x.d)} (${gliedText(x.k.r)}): ${o.length ? `${zahlWort(o.length, "Ziel", "Ziele")} rot${x.k.r.stunden ? ` · ${hKurz(x.k.r.stunden, x.k.r.geschaetzt)} blockiert` : ""}` : "alle messbaren Ziele im Soll"}${schutz}`, ziel: KREIS_ZIEL };
  };
  rot.sort((a, b) => (b.k.r.stunden || 0) - (a.k.r.stunden || 0));
  if (p.ueberblick) return antwort(rot.length ? `Regelkreise: ${rot.length} von ${kreise.length} rot` : "Regelkreise: alle grün", rot.slice(0, 3).map(z), { ziel: KREIS_ZIEL });
  return antwort(rot.length ? `${T}: ${rot.length} von ${kreise.length} Profilen haben ein rotes Ziel.` : `${T}: alle ${kreise.length} Profile grün, soweit gemessen.`,
    [...rot.map(z), ...(() => { const g = kreise.filter((x) => !rot.includes(x)); return g.length ? [{ text: `Grün: ${g.map((x) => profil(x.d)).join(", ")}`, ziel: KREIS_ZIEL }] : []; })()], { ziel: KREIS_ZIEL, grenze: "Punkte zu Lohn und Abwesenheit zählen hier nicht: sie stehen nur auf ihrem eigenen Bildschirm. Nicht messbare Ziele gelten nie als grün. Stunden mit „≈“ sind geschätzt (eine Schicht ≈ 8 Std.)." });
}

// ------------------------------------------------------------
//  ⑥ « WARUM IST X ROT? » — un maillon, une condition, un objectif du profil, un objectif du Regler.
// ------------------------------------------------------------
export const WARUM = /\b(warum|wieso|weshalb|pourquoi|why|neden|dlaczego|de ce)\b/;
export const ROT = /\b(rot|rote|roter|gelb|orange|rouge|red|kirmizi|czerwon\w*|rosu)\b/;
export function istWarumRot(text) {
  const n = woerter(text).join(" ");
  return WARUM.test(n) && ROT.test(n);
}

export function leseWarum(p, welt) {
  const T = "Warum rot";
  const menu = menuVon(p.drole);
  const kette = menu.has("gfcockpit");
  // 1. Un maillon nommé (la chaîne est la vue de la Leitung).
  const g = gliedErkennen(p.text);
  if (g && kette) {
    const k = ketteMessen(welt, `${g.nr}. ${g.label}`);
    if (!k.gelesen) return k.antwort;
    const x = k.glieder[g.nr - 1];
    if (!x.gemessen) return antwort(`${x.nr}. ${x.label} ist nicht rot, sondern nicht gemessen: die Quelle fehlt auf diesem Gerät.`, [], { ziel: KETTE_ZIEL, grenze: stand(k, welt) });
    if (!x.rot && !(x.verlust > 0)) return antwort(`${x.nr}. ${x.label} ist nicht rot: Ist ${std(x.wirksam)}${x.sollH != null ? `, Soll ${std(x.sollH)}` : ""}.`, [gliedZeile(x)], { ziel: KETTE_ZIEL, grenze: stand(k, welt) });
    const vorher = k.glieder.slice(0, x.nr - 1).filter((y) => y.gemessen).pop();
    const zeilen = [gliedZeile(x)];
    if (vorher) zeilen.push({ text: `Vom vorigen Glied (${vorher.label}, ${std(vorher.wirksam)}) kommen ${std(x.wirksam)} hier an.`, ziel: KETTE_ZIEL });
    for (const j of liste(x.jeProjekt).slice(0, 5)) zeilen.push({ text: `${ort(j.projekt)}: ${std(j.verlust)} verloren`, ziel: KETTE_ZIEL });
    const bed = bedingungenFuer(p, welt, k).filter((b) => b.faelle > 0 && b.profil === x.profil);
    for (const b of bed) zeilen.push({ text: `Bedingung ${b.label}: ${b.stunden != null ? `${std(b.stunden)} blockiert` : zahlWort(b.faelle, "Fall", "Fälle")}`, ziel: KETTE_ZIEL });
    return antwort(`${x.nr}. ${x.label} ist rot, weil ${x.verlust > 0 ? `${std(x.verlust)} beim Übergang verloren gehen` : "das Ist unter dem Soll liegt"}${x.sollH != null ? ` (Ist ${std(x.wirksam)}, Soll ${std(x.sollH)})` : ""}. Zuständig: ${profil(x.profil)}.`,
      zeilen, { ziel: KETTE_ZIEL, grenze: [x.soll ? `Soll-Quelle: ${x.soll.label}.` : "", stand(k, welt)].filter(Boolean).join(" ") });
  }
  // 2. Une condition nommée (Leitung) — la même mesure que « Bedingungen ».
  const b = !g && kette ? bedingungErkennen(p.text) : null;
  if (b) return leseBedingungen(p, welt);
  // 3. Un objectif du Regelkreis de ce profil.
  const zielId = zielErkennen(p.text, p.drole);
  if (zielId && kreisAn()) return leseRegelkreis({ ...p, ziel: zielId }, welt);
  // 4. Un objectif du Regler (étape 7), nommé par ses mots.
  const r = quelleVon(welt, "zwillingRegler");
  if (r && typeof r === "object" && reglerAn()) {
    const w = woerter(p.text).filter((x) => x.length >= 5 && !["warum", "wieso", "weshalb"].includes(x));
    const z = liste(r.ziele).find((y) => { const n = woerter(y && y.name); return w.some((x) => n.some((m) => m.startsWith(x) || x.startsWith(m))); });
    if (z) {
      const q = z.ist && z.ist.quote; const soll = z.soll != null ? Number(z.soll) : 90;
      if (q == null) return antwort(`${txt(z.name)}: keine Schritte in den letzten 4 Wochen — nicht rot, sondern nicht gemessen.`, [], { ziel: REGLER_ZIEL });
      return antwort(Number(q) < soll ? `${txt(z.name)} ist rot: Ist ${zahl(q)} % pünktliche Schritte, Soll ${zahl(soll)} %${z.soll == null ? " (abgeleitet)" : ""}.` : `${txt(z.name)} ist nicht rot: Ist ${zahl(q)} %, Soll ${zahl(soll)} %.`,
        [], { ziel: REGLER_ZIEL, grenze: "Die Gründe einzelner Schritte zeigt die Ablauf-Kontrolle („Was droht?“)." });
    }
  }
  // 5. Rien de nommé : ce qui est rouge chez ce profil, et le goulot pour la Leitung.
  if (g && !kette) {
    // Le maillon que CE profil tient (Einsatzleitung : 2–4, LN : 5, Lohn : 6, Projektmanager : 1 et 7) : sa boucle répond.
    const eigene = PROFIL_REGELKREISE[String(p.drole || "")];
    const nrs = eigene ? (eigene.glieder || (eigene.glied ? [eigene.glied] : [])).map((x) => KREIS_GLIED_NR[x]) : [];
    if (nrs.includes(g.nr) && kreisAn()) {
      const a = leseRegelkreis({ ...p, text: "" }, welt);
      return a.gemessen ? { ...a, kopf: `${g.label} ist dein Glied${a.kopf.replace(/^Mein Regelkreis/, "")}`, grenze: `Die Kette in Stunden misst die Geschäftsführung. ${a.grenze || ""}`.trim() } : a;
    }
    return antwort(`Die Kette der Stunde (${g.label}) gehört nicht zu deinem Bereich.`, [], { grenze: "Frag die Geschäftsführung; dein eigener Teil steht in „Mein Regelkreis“." });
  }
  const kreis = kreisAn() ? leseRegelkreis({ ...p, ueberblick: false, text: "" }, welt) : null;
  if (kette) {
    const e = leseEngpass({ ...p, ueberblick: true }, welt);
    const kreisRot = kreis && kreis.gemessen ? kreis.zeilen.filter((x) => /^Rot/.test(x.text)) : [];
    if (e.gemessen && kreisRot.length) return antwort(`${T}: ich habe nicht erkannt, was du meinst. Gerade rot: ${e.kopf}, dazu ${zahlWort(kreisRot.length, "Ziel", "Ziele")} deines Regelkreises.`, [...e.zeilen, ...kreisRot], { ziel: KETTE_ZIEL });
    if (e.gemessen) return { ...e, kopf: `${T}: ich habe nicht erkannt, was du meinst. ${e.kopf}.` };
  }
  if (kreis && kreis.gemessen) return { ...kreis, kopf: `${T}: ich habe nicht erkannt, was du meinst. ${kreis.kopf}` };
  return { ...nichtGemessen(T, KREIS_ZIEL), grenze: "Nenne ein Glied der Kette, eine Bedingung oder eines deiner Ziele." };
}

// ------------------------------------------------------------
//  LES DOMAINES (actifs seulement sous la clé : voir stellen.js).
// ------------------------------------------------------------
export const DOMAENEN = [
  {
    id: "kette_engpass", titel: "Engpass der Kette", ansicht: "gfcockpit", quelle: "zwillingSoll",
    beispiel: "Was ist der Engpass?",
    objekte: {
      de: ["engpass", "engpaesse", "schwachstes glied", "schwachste glied", "schwaechstes glied", "am schwachsten", "flaschenhals", "engpas"],
      fr: ["goulot", "goulet", "maillon faible", "maillon le plus faible"],
      en: ["bottleneck", "weakest link"],
      tr: ["darbogaz", "en zayif halka"],
      pl: ["waskie gardlo", "najslabsze ogniwo"],
      ro: ["gatuire", "veriga slaba"],
    },
    leser: leseEngpass,
  },
  {
    id: "kette_glieder", titel: "Soll und Ist der Kette", ansicht: "gfcockpit", quelle: "zwillingSoll", ueberblick: false,
    beispiel: "Wie stehen Soll und Ist der Kette?",
    objekte: {
      de: ["soll und ist", "soll ist", "ist und soll", "glied der kette", "glieder der kette", "kettenglied", "kettenglieder", "das glied", "die glieder"],
      fr: ["maillon", "maillons", "soll et ist", "objectif et realise"],
      en: ["chain link", "chain links", "target and actual"],
      tr: ["zincir halkasi", "hedef ve gercek"],
      pl: ["ogniwo lancucha", "ogniwa", "cel i wykonanie"],
      ro: ["veriga", "verigile", "tinta si realizat"],
    },
    leser: leseGlieder,
  },
  {
    id: "kette_bedingungen", titel: "Bedingungen der Kette", ansicht: "gfcockpit", quelle: "zwillingSoll",
    beispiel: "Welche Bedingungen blockieren Stunden?",
    objekte: {
      de: ["bedingung", "bedingungen", "blockierte stunden", "stunden blockiert", "stunden sind blockiert", "blockieren stunden"],
      fr: ["condition", "conditions", "heures bloquees"],
      en: ["condition", "conditions", "blocked hours"],
      tr: ["kosul", "kosullar", "engellenen saat"],
      pl: ["warunek", "warunki", "zablokowane godziny"],
      ro: ["conditie", "conditii", "ore blocate"],
    },
    leser: leseBedingungen,
  },
  {
    id: "mein_regelkreis", titel: "Mein Regelkreis", ansicht: "lage", quelle: null,
    beispiel: "Wie steht mein Regelkreis?",
    objekte: {
      de: ["regelkreis", "regelkreise", "mein regelkreis", "meine ziele", "mein ziel", "unsere ziele", "zuerst tun", "als erstes tun", "meine prioritaten", "meine prioritat", "regelkries", "regelkeis"],
      fr: ["ma boucle", "mes objectifs", "boucle de regulation", "faire en premier", "mes priorites"],
      en: ["control loop", "my loop", "my goals", "my targets", "do first", "my priorities"],
      tr: ["kontrol dongusu", "hedeflerim", "once ne yapmali"],
      pl: ["petla regulacji", "moje cele", "moje priorytety"],
      ro: ["bucla de reglare", "obiectivele mele", "prioritatile mele"],
    },
    leser: leseRegelkreis,
  },
  {
    id: "kette_warum", titel: "Warum rot", ansicht: "lage", quelle: null, ueberblick: false,
    beispiel: "Warum ist Nachgewiesen rot?",
    objekte: { de: ["warum rot", "warum ist rot"], fr: ["pourquoi rouge"], en: ["why red"], tr: ["neden kirmizi"], pl: ["dlaczego czerwony"], ro: ["de ce rosu"] },
    leser: leseWarum,
  },
];
