// ============================================================
//  PLANSPIEL · DIE KARTE ANTWORTET (compte 2, 22.12.2026, clé planspiel:karte_fuenf_fragen_1222, AUS par défaut).
//  Concept docs/planspiel-1215/konzept/1-KONZEPT.md §2 (un clic relie les trois plans), §3 (les cinq questions, partout),
//  §7 (les 6 gestes, sur chaque point).
//  MODULE PUR : ni React, ni réseau, ni horloge, aucune écriture. Il ne recalcule rien : il range, pour UN lieu de la ville
//  (Bahnhof, Baustelle, Bedingung, bâtiment) ou UNE Schicht, ce que la ville a déjà lu — les Einsatzzusagen et les 7 maillons
//  (lesen/engagement1221.js), le compte ouvert d'une Bedingung (miroir A5), les Abläufe en route (« Was läuft? »).
//  Ce qui n'est pas lu dit « nicht gelesen » ; jamais un 0 à la place, jamais un nom de personne, jamais un montant.
// ============================================================
import { URSACHE_WORT } from "./engagement1221.js";

export const NG = "nicht gelesen";
export const FRAGEN = Object.freeze(["Was ist geplant?", "Was ist getan?", "Welche Beweise gibt es?", "Was fehlt?", "Was bringt es weiter?"]);

const liste = (x) => (Array.isArray(x) ? x.filter((e) => e && typeof e === "object") : []);
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const R1 = (x) => Math.round(x * 10) / 10;
const TAG = /^\d{4}-\d{2}-\d{2}$/;
export const std = (n) => (zahl(n) == null ? NG : `${String(R1(n)).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d)(?=,|$))/g, ".")} Std.`);
const mehr = (n, ein, viele) => `${n} ${n === 1 ? ein : viele}`;
const datum = (iso) => (TAG.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
/** Le lundi (AAAA-MM-JJ) de la semaine d'un jour ; null si illisible. */
export function montagVon(iso) {
  if (!TAG.test(String(iso || ""))) return null;
  const d = new Date(`${iso}T12:00:00Z`); if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** L'écran de l'app où l'on agit, par lieu (les adresses de la coque ; les droits y sont jugés). Glied 6 : la paie reste dehors. */
export const ECRAN_GLIED = Object.freeze({ 1: ["projekte", "Projekte öffnen"], 2: ["plan", "Wochenplan öffnen"], 3: ["unbest", "Bestätigungen öffnen"], 4: ["durchfuehrung", "Durchführung öffnen"], 5: ["ln", "Leistungsnachweise öffnen"], 7: ["projekte", "Projekte öffnen"] });
export const ECRAN_BEDINGUNG = Object.freeze({ person_regel: ["dokumente", "Dokumente öffnen"], einweisung: ["qmcockpit", "QM-Übersicht öffnen"], fahrzeug: ["fzliste", "Fahrzeugliste öffnen"], fahrt: ["fahrgemeinschaft", "Fahrgemeinschaft öffnen"],
  unterkunft: ["unterkunft", "Unterkunft öffnen"], material: ["material", "Material öffnen"], kraftstoff: ["fuel", "Kraftstoff öffnen"], system: ["diagnose", "System-Zustand öffnen"] });
/** Où une condition de « Warum? » vit sur la carte, et quelle Bedingung elle est. */
const KNOTEN = Object.freeze({ Funktionen: "g2", "Bestätigungen": "g3", "Fahrer und Fahrzeug": "bed.fahrzeug", Material: "bed.material", Unterkunft: "bed.unterkunft", "Durchführung": "g4", "Nachweis (LN)": "g5", "Durchführung und Nachweis": "g4" });
const BED_KNOTEN = Object.freeze({ fahrzeug: "Fahrer und Fahrzeug", material: "Material", unterkunft: "Unterkunft" });
const TON = Object.freeze({ "geprüft": "ok", offen: "rot", unbekannt: "kommt" });
/** La cause d'une perte → le maillon où elle naît et le profil qui la lève. */
const URSACHE = Object.freeze({ unbesetzt: { glied: 2, profil: "einsatzleiter", wer: "Einsatzleitung" }, unbestaetigt: { glied: 3, profil: "einsatzleiter", wer: "Einsatzleitung" }, nicht_durchgefuehrt: { glied: 4, profil: "einsatzleiter", wer: "Einsatzleitung" } });

/**
 * Les heures en jeu d'une Schicht, NETTES (la pause n'est pas comptée), comme la Schicht et le Leitstand les comptent : chaque
 * poste menacé une fois ; par cause, les postes de cette cause. L'équipe compte entière : une seule cause levée rend tout.
 */
export function imSpiel(e) {
  const P = liste(e && e.posten), std1 = (L) => R1(L.reduce((s, p) => s + (zahl(p.stunden) || 0), 0));
  const je = { unbesetzt: P.filter((p) => !p.besetzt), unbestaetigt: P.filter((p) => p.besetzt && !p.bestaetigt), nicht_durchgefuehrt: P.filter((p) => p.durchgefuehrt === false) };
  const ursachen = Object.entries(je).filter(([, L]) => L.length).map(([art, L]) => ({ art, wort: URSACHE_WORT[art], stunden: std1(L) }));
  return { direkt: std1(P.filter((p) => !p.besetzt || !p.bestaetigt || p.durchgefuehrt === false)), ursachen, nachEiner: ursachen.length === 1 ? std1(P) : 0, nachAllen: ursachen.length ? std1(P) : 0 };
}
/** Les Schichten (Einsatzzusagen), la plus grande perte d'heures d'abord ; à égalité, la plus proche. */
export const nachStunden = (engs) => liste(engs).map((e) => ({ ...e, spiel: imSpiel(e) })).sort((a, b) => (b.spiel.direkt - a.spiel.direkt) || (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));
const summe = (L, f) => R1(L.reduce((s, x) => s + (zahl(f(x)) || 0), 0));

/** Les causes de plusieurs Schichten, additionnées et rangées par heures : [{ art, wort, stunden, schichten, glied, wer, profil }]. */
export function ursachenAus(engs) {
  const m = new Map();
  for (const e of liste(engs)) for (const u of imSpiel(e).ursachen) {
    const x = m.get(u.art) || { art: u.art, wort: u.wort, stunden: 0, schichten: 0, ...(URSACHE[u.art] || { glied: null, profil: null, wer: null }) };
    x.stunden = R1(x.stunden + (zahl(u.stunden) || 0)); x.schichten += 1; m.set(u.art, x);
  }
  return [...m.values()].sort((a, b) => (b.stunden - a.stunden) || ((a.glied || 9) - (b.glied || 9)));   // à heures égales : la cause la plus en amont
}

/** Le chemin des causes sur la carte : du profil qui la lève, par le maillon où elle naît, jusqu'au maillon touché. */
export function ursachenKette(ursache, bisGlied) {
  if (!ursache || !ursache.glied) return [];
  const bis = Math.max(ursache.glied, bisGlied || ursache.glied), ids = [`prof.${ursache.profil}`];
  for (let n = ursache.glied; n <= bis; n += 1) if (n !== 6) ids.push(`g${n}`);
  return ids;
}
const pfeile = (ids, text) => ids.slice(1).map((nach, i) => ({ von: ids[i], nach, art: "fehlt", text: i === 0 ? text : "" }));

/** Le délai d'une Schicht où quelque chose manque : son début ; déjà passé → dit « überfällig ». */
const fristVon = (e) => (!e ? "keine offene Frist" : e.vorbei ? `überfällig seit ${datum(e.iso)}` : `vor Beginn am ${datum(e.iso)}`);

/** Ce que dit un groupe de Schichten : prévu, fait, preuves, manque, causes, délai, heures. */
function ausSchichten(engs) {
  const L = nachStunden(engs), P = L.flatMap((e) => liste(e.posten)), offen = L.filter((e) => imSpiel(e).direkt > 0);
  const getan = P.filter((p) => p.durchgefuehrt === true).length, alt = L.filter((e) => e.vorbei).flatMap((e) => liste(e.posten)), ln = alt.filter((p) => p.ln === true).length;   // la case « LN » du Wochenplan : une coche, jamais une preuve pour un service à venir
  const std0 = summe(L, (e) => imSpiel(e).direkt), erste = [...offen].sort((a, b) => (a.iso < b.iso ? -1 : 1))[0] || null, U = ursachenAus(L);
  return { L, offen, U, std0, frist: fristVon(erste),
    geplant: `${mehr(L.length, "Schicht", "Schichten")} · ${mehr(P.length, "Funktion", "Funktionen")} · ${std(summe(L, (e) => e.teamStd))}`,
    getan: getan ? `${getan} von ${mehr(P.length, "Funktion", "Funktionen")} durchgeführt` : L.some((e) => e.vorbei) ? "Durchführung: noch kein Befund" : "Durchführung: noch nicht fällig",
    beweis: ln ? `Haken „LN“ im Wochenplan: ${ln} von ${mehr(alt.length, "vergangenen Funktion", "vergangenen Funktionen")}` : L.some((e) => e.vorbei) ? `Leistungsnachweis: ${NG}` : "Leistungsnachweis: noch nicht fällig",
    fehlt: U.length ? U.map((u) => `${u.wort}: ${std(u.stunden)}`).join(" · ") : "Im Wochenplan fehlt nichts." };
}
const wirkungVon = (L) => { const o = L.filter((e) => imSpiel(e).direkt > 0); if (!o.length) return "Keine Stunde ist bedroht."; return `${std(summe(o, (e) => imSpiel(e).nachEiner))} zurück, wenn je Schicht nur eine Ursache gelöst wird · ${std(summe(o, (e) => imSpiel(e).nachAllen))}, wenn alle gelöst sind.`; };
const kasten = (e) => (e && e.block != null && Number.isInteger(Number(e.block)) ? { art: "kasten", bi: Number(e.block) } : null);
const planWeg = (e) => ({ view: "plan", text: "Diese Schicht im Wochenplan öffnen", montag: montagVon(e.iso), objekt: kasten(e) });
const antworten = (a) => FRAGEN.map((frage, i) => ({ frage, antwort: a[i] || NG }));

/** UNE Schicht : ses maillons, ses profils et ses conditions, une par une. */
export function schichtFragen(e) {
  if (!e) return null;
  const x = ausSchichten([e]), top = x.U[0] || null, bed = liste(e.warum).filter((k) => KNOTEN[k.knoten]).map((k) => ({ name: k.knoten, zustand: k.zustand, text: k.text, wer: k.wer || null, ort: KNOTEN[k.knoten], ton: TON[k.zustand] || "kommt" }));
  const kette = top ? ursachenKette(top, 4) : [], weg = planWeg(e);
  const profile = ["prof.einsatzleiter", ...new Set(bed.map((b) => ({ "bed.fahrzeug": "prof.fuhrpark", "bed.material": "prof.material", "bed.unterkunft": "prof.unterkunft", g5: "prof.lnb" }[b.ort])).values())].filter(Boolean);
  return { art: "schicht", titel: `${e.baustelle} · ${e.datum} · ${e.plage}`,
    fragen: antworten([x.geplant, x.getan, x.beweis, x.fehlt, top ? `${top.wer}: ${top.art === "unbesetzt" ? "die freie Funktion besetzen" : top.art === "unbestaetigt" ? "die Bestätigung holen" : "die Durchführung klären"}` : "Kein Schritt offen."]),
    ursache: top ? `${top.wort} (${std(top.stunden)})` : "keine", zustaendig: top ? top.wer : "Einsatzleitung", frist: x.frist, stunden: std(x.std0),
    wirkung: wirkungVon([e]), bedingungen: bed, kette, pfeile: pfeile(kette, top ? top.wort : ""),
    licht: [...new Set(["g2", "g3", "g4", "g5", ...profile, ...bed.map((b) => b.ort)])], profile, schichten: [], weg };
}

/** PLAN 1222 (q.lage, clé AN seulement) : mesure, écart et heures en jeu viennent de l'état commun — les mêmes mots que l'étiquette et la fiche ; causes et chemins restent ceux de la gare. */
function mitLage(ort, r0, x) {
  const r = x.wer && ort.nr !== 6 ? { ...r0, zustaendig: x.wer } : r0;   // un seul nom par responsable, celui de l'étiquette
  const spiel = R1((zahl(x.verlust) || 0) + (zahl(x.offen) || 0)), wartet = zahl(x.wartet) || 0, alt = liste(r.fragen).map((f) => f.antwort), offen = spiel > 0 || wartet > 0;
  const fehlt = [x.verlust ? `${std(x.verlust)} ${x.wort || "fehlen"}` : "", x.offen ? `${std(x.offen)} noch in der Frist` : "", wartet ? `${std(wartet)} warten auf die Erfassung` : ""].filter(Boolean).join(" · ") || (x.gelesen ? "nichts offen" : NG);
  const e0 = ECRAN_GLIED[ort.nr], schritt = ort.nr === 6 ? alt[4] : offen ? `${r.zustaendig}: ${e0 ? e0[1].replace(/ öffnen$/, "") : "prüfen"}` : x.gelesen ? "Kein Schritt offen." : NG;
  return { ...r, fragen: antworten([ort.nr === 6 ? alt[0] : `Ziel: ${x.ziel}`, x.gemessen, x.gelesen ? x.quelle || NG : wartet ? "noch nicht erfasst" : NG, fehlt, schritt]),
    ursache: spiel > 0 ? (r.ursache === "keine" ? `Einzelne Ursache: ${NG}` : r.ursache) : wartet ? "noch nicht erfasst" : x.gelesen ? "keine" : NG,
    stunden: x.gelesen ? std(spiel) : wartet ? std(wartet) : NG, frist: x.verlust ? "überfällig" : offen && !/^(überfällig|keine offene Frist)$/.test(r.frist) ? r.frist : x.offen || wartet ? "läuft noch" : x.gelesen ? "keine offene Frist" : NG,
    wirkung: ort.nr === 6 ? r.wirkung : spiel > 0 ? r.wirkung === "Keine Stunde ist bedroht." ? `Bis zu ${std(spiel)} kommen am nächsten Bahnhof an.` : r.wirkung : wartet ? `${std(wartet)} zählen erst, wenn sie erfasst sind.` : x.gelesen ? "Keine Stunde ist bedroht." : `Wirkung in Stunden: ${NG}` };
}
function bahnhof(ort, q) { const r = bahnhofAlt(ort, q); return r && q.lage ? mitLage(ort, r, q.lage) : r; }
function bahnhofAlt(ort, q) {
  const g = liste(q.engagement && q.engagement.glieder).find((x) => x.nr === ort.nr) || null;
  if (ort.nr === 6) return { fragen: antworten(["Lohn bleibt außen: hier nur sichtbar.", g && g.wert != null ? `${std(g.wert)} freigegeben (nur der Status)` : NG, g && g.quelle ? g.quelle : NG, g && g.ueberfaellig ? `${std(g.ueberfaellig)} noch nicht freigegeben` : g && g.wert != null ? "nichts überfällig" : NG, "Kein Schritt im Planspiel."]),
    ursache: NG, zustaendig: "Lohnbüro (nur Status)", frist: g && g.frist ? `fällig ab ${g.frist}` : "keine offene Frist", stunden: g && g.wert != null ? std(g.ueberfaellig) : NG, wirkung: "Lohn wird hier nie durchgespielt.", bedingungen: [], kette: [], pfeile: [], schichten: [], weg: null };
  if (!g || g.wert == null) return leerAntwort(ort, g && g.wer, g && g.satz, ort.nr);
  const alle = liste(q.engagement.ketteEngagements || q.engagement.engagements), art = { 2: ["unbesetzt"], 3: ["unbesetzt", "unbestaetigt"], 4: ["nicht_durchgefuehrt"] }[ort.nr] || [];
  const hier = alle.filter((e) => imSpiel(e).ursachen.some((u) => art.includes(u.art))), U = ursachenAus(hier).filter((u) => art.includes(u.art)), top = U[0] || null;
  const spiel = R1((zahl(g.ueberfaellig) || 0) + (zahl(g.offen) || 0)), kette = top ? ursachenKette(top, ort.nr) : ort.nr > 1 && spiel > 0 ? [`g${ort.nr - 1 === 6 ? 5 : ort.nr - 1}`, `g${ort.nr}`] : [];
  const e0 = ECRAN_GLIED[ort.nr], S = nachStunden(hier), basis = g.nenner != null && ort.nr > 1 ? `${std(g.nenner)} sollen hier ankommen` : `${std(g.wert)} im Plan`;
  const weg = ort.nr === 2 && S[0] ? { ...planWeg(S[0]), text: "Dringendste Schicht im Wochenplan öffnen" } : e0 ? { view: e0[0], text: e0[1], montag: alle[0] ? montagVon(alle[0].iso) : null, objekt: null } : null;
  return { fragen: antworten([basis, std(g.wert), `${g.quelle || NG} · ${g.art === "gemessen" ? "gemessen" : g.art === "gezaehlt" ? "aus den Schichten gezählt" : "noch nicht fällig"}`,
    [g.ueberfaellig ? `${std(g.ueberfaellig)} überfällig` : "", g.offen ? `${std(g.offen)} warten noch` : ""].filter(Boolean).join(" · ") || "nichts offen", spiel > 0 || top ? `${g.wer}: ${e0 ? e0[1].replace(/ öffnen$/, "") : "prüfen"}` : "Kein Schritt offen."]),
  ursache: top ? U.map((u) => `${u.wort} (${std(u.stunden)})`).join(" · ") : spiel > 0 ? `Einzelne Ursache: ${NG}` : "keine", zustaendig: g.wer, frist: g.ueberfaellig ? "überfällig" : g.frist ? `fällig ab ${g.frist}` : "keine offene Frist", stunden: std(spiel),
  wirkung: S.length ? wirkungVon(S) : spiel > 0 ? `Bis zu ${std(spiel)} kommen am nächsten Bahnhof an.` : "Keine Stunde ist bedroht.", bedingungen: [], kette, pfeile: pfeile(kette, top ? top.wort : ""), schichten: S, weg };
}

function baustelle(ort, q) {
  const E = q.engagement; if (!E) return leerAntwort(ort, "Einsatzleitung");
  const x = ausSchichten(liste(E.engagements).filter((e) => e.baustelle === ort.name));
  if (!x.L.length) return { ...leerAntwort(ort, "Einsatzleitung"), fragen: antworten([`Keine Schicht in dieser Woche${E.kw ? ` (${E.kw})` : ""}.`, "nichts fällig", "nichts fällig", "nichts", "Kein Schritt offen."]), ursache: "keine", stunden: std(0), frist: "keine offene Frist", wirkung: "Keine Stunde ist bedroht." };
  const top = x.U[0] || null, erste = x.L[0], kette = top ? ursachenKette(top, 4) : [], K = new Map();
  x.L.forEach((e) => liste(e.warum).forEach((k) => { if (!KNOTEN[k.knoten]) return; const b = K.get(k.knoten) || { name: k.knoten, ort: KNOTEN[k.knoten], n: { "geprüft": 0, offen: 0, unbekannt: 0 }, wer: k.wer || null }; b.n[k.zustand] += 1; K.set(k.knoten, b); }));
  const bed = [...K.values()].map((b) => { const z = b.n.offen ? "offen" : b.n.unbekannt ? "unbekannt" : "geprüft"; return { name: b.name, ort: b.ort, zustand: z, ton: TON[z], wer: b.wer, text: `${b.n["geprüft"]} geprüft · ${b.n.offen} offen · ${b.n.unbekannt} unbekannt` }; });
  return { fragen: antworten([x.geplant, x.getan, x.beweis, x.fehlt, top ? `${top.wer}: zuerst ${erste.datum}, ${erste.plage}` : "Kein Schritt offen."]), ursache: top ? x.U.map((u) => `${u.wort} (${std(u.stunden)})`).join(" · ") : "keine", zustaendig: top ? top.wer : "Einsatzleitung",
    frist: x.frist, stunden: std(x.std0), wirkung: wirkungVon(x.L), bedingungen: bed, kette, pfeile: pfeile(kette, top ? top.wort : ""), schichten: x.L, weg: { ...planWeg(erste), text: x.std0 > 0 ? "Dringendste Schicht im Wochenplan öffnen" : "Erste Schicht im Wochenplan öffnen" } };
}

function bedingung(ort, q) {
  const e0 = ECRAN_BEDINGUNG[ort.key], n = zahl(ort.offen), knoten = BED_KNOTEN[ort.key], alle = liste(q.engagement && q.engagement.engagements), je = knoten ? alle.map((e) => ({ e, k: liste(e.warum).find((k) => k.knoten === knoten) })).filter((x) => x.k) : [];
  const zu = (z) => je.filter((x) => x.k.zustand === z), un = zu("unbekannt"), off = zu("offen");
  const fehlt = [n == null ? "" : n > 0 ? `${mehr(n, "offener Fall", "offene Fälle")}` : "kein offener Fall", off.length ? `${mehr(off.length, "Schicht", "Schichten")} offen` : "", un.length ? `${mehr(un.length, "Schicht", "Schichten")} nicht geprüft` : ""].filter(Boolean).join(" · ");
  const kette = [`prof.${ort.profil}`, `bed.${ort.key}`, "g4"], spiel = off.length ? summe(off, (x) => x.e.teamStd) : null;
  return { fragen: antworten([je.length ? `Für ${mehr(je.length, "Schicht", "Schichten")} der Woche nötig` : NG, knoten && je.length ? `Für ${zu("geprüft").length} von ${je.length} geprüft` : NG, knoten && je.length ? "Wochenplan" : n != null ? "offene Fälle im Kompass" : NG, fehlt || NG, n > 0 || off.length || un.length ? `${ort.profilName}: prüfen und liefern` : n === 0 ? "Kein Schritt offen." : NG]),
    ursache: n > 0 ? mehr(n, "offener Fall", "offene Fälle") : off.length ? off[0].k.text : un.length ? un[0].k.text : n === 0 ? "keine" : NG, zustaendig: ort.profilName, frist: off.length || un.length ? fristVon([...off, ...un].map((x) => x.e).sort((a, b) => (a.iso < b.iso ? -1 : 1))[0]) : n === 0 ? "keine offene Frist" : NG,
    stunden: spiel == null ? `in Stunden ${NG}` : std(spiel), wirkung: spiel == null ? `Wirkung in Stunden: ${NG}` : `Bis zu ${std(spiel)} hängen daran.`, bedingungen: [], kette, pfeile: pfeile(kette, "liefert"), schichten: nachStunden([...off, ...un].map((x) => x.e)),
    weg: e0 ? { view: e0[0], text: e0[1], montag: je[0] ? montagVon(je[0].e.iso) : null, objekt: null } : null };
}

function gebaeude(ort, q) {
  const G = liste(q.engagement && q.engagement.glieder).filter((g) => (ort.bahnhoefe || []).includes(g.nr) && g.nr !== 6), da = G.filter((g) => g.wert != null), D = liste(q.dossiers).filter((d) => d.id === ort.id);
  if (ort.lohn) return { ...leerAntwort(ort, ort.name), fragen: antworten(["Lohn bleibt außen: hier nur sichtbar.", NG, NG, NG, "Kein Schritt im Planspiel."]), weg: null };
  if (!da.length && !D.length && !(ort.bedingungen || []).length) return leerAntwort(ort, ort.name);
  const verlust = (g) => (zahl(g.ueberfaellig) || 0) + (zahl(g.offen) || 0), schlimm = [...da].sort((a, b) => verlust(b) - verlust(a))[0] || null, w = schlimm ? verlust(schlimm) : null;
  const bed = liste(ort.bedingungen), offenB = bed.filter((b) => zahl(b.offen) > 0), spaet = D.filter((d) => d.zustand === "eng");
  const fehlt = [w > 0 ? `${std(w)} bei „${schlimm.name}“` : "", ...offenB.map((b) => `${b.label}: ${mehr(b.offen, "offener Fall", "offene Fälle")}`), spaet.length ? `${mehr(spaet.length, "Ablauf", "Abläufe")} überfällig` : ""].filter(Boolean);
  const kette = w > 0 ? [ort.id, `g${schlimm.nr}`, ...(schlimm.nr < 5 ? [`g${schlimm.nr + 1}`] : [])] : offenB[0] ? [ort.id, `bed.${offenB[0].key}`, "g4"] : [];
  const e0 = w > 0 || !bed.length ? schlimm && ECRAN_GLIED[schlimm.nr] : ECRAN_BEDINGUNG[(offenB[0] || bed[0]).key];
  return { fragen: antworten([da.length ? da.map((g) => `${g.name}: ${g.nenner != null && g.nr > 1 ? std(g.nenner) : std(g.wert)}`).join(" · ") : bed.length ? `Liefert: ${bed.map((b) => b.label).join(", ")}` : NG, da.length ? da.map((g) => `${g.name}: ${std(g.wert)}`).join(" · ") : NG, da.length ? [...new Set(da.map((g) => g.quelle).filter(Boolean))].join(" · ") || NG : offenB.length || bed.some((b) => b.offen === 0) ? "offene Fälle im Kompass" : NG,
    fehlt.length ? fehlt.join(" · ") : da.length || bed.some((b) => b.offen === 0) ? "nichts offen" : NG, fehlt.length ? (w > 0 ? `„${schlimm.name}“ zuerst: dort liegen die meisten Stunden.` : "Die offenen Fälle zuerst.") : da.length ? "Kein Schritt offen." : NG]),
  ursache: fehlt[0] || (da.length ? "keine" : NG), zustaendig: ort.name, frist: schlimm && schlimm.ueberfaellig ? "überfällig" : schlimm && schlimm.frist ? `fällig ab ${schlimm.frist}` : da.length ? "keine offene Frist" : NG, stunden: w == null ? `in Stunden ${NG}` : std(w),
  wirkung: w > 0 ? `Bis zu ${std(w)} kommen am nächsten Bahnhof an.` : da.length ? "Keine Stunde ist bedroht." : `Wirkung in Stunden: ${NG}`, bedingungen: bed.map((b) => ({ name: b.label, ort: `bed.${b.key}`, zustand: b.offen == null ? "unbekannt" : b.offen > 0 ? "offen" : "geprüft", ton: b.offen == null ? "kommt" : b.offen > 0 ? "rot" : "ok", wer: null, text: b.offen == null ? NG : b.offen > 0 ? mehr(b.offen, "offener Fall", "offene Fälle") : "in Ordnung" })),
  kette, pfeile: pfeile(kette, ""), schichten: [], weg: e0 ? { view: e0[0], text: e0[1], montag: null, objekt: null } : null };
}
function leerAntwort(ort, wer, satz, glied) {
  const e0 = glied ? ECRAN_GLIED[glied] : null;
  return { fragen: antworten([NG, NG, NG, NG, NG]), hinweis: satz || "", ursache: NG, zustaendig: wer || NG, frist: NG, stunden: NG, wirkung: `Wirkung in Stunden: ${NG}`, bedingungen: [], kette: [], pfeile: [], schichten: [], weg: e0 ? { view: e0[0], text: e0[1], montag: null, objekt: null } : null };
}

/** PLAN 1222 (q.schild) : ce que l'étiquette du lieu dit d'ouvert est aussi dans la réponse ; la fiche ne dit plus « nichts offen » à côté de « 7 Fälle warten ». */
function mitSchild(ort, q, r) {
  const S = Array.isArray(q.schild) ? q.schild.filter((t) => typeof t === "string" && t) : [];
  if (!r || !S.length || ort.art === "bahnhof" || ort.art === "baustelle" || ort.lohn) return r;
  const alt = r.fragen.map((f) => f.antwort), rest = alt[3].split(" · ").filter((t) => !/^(nichts offen|kein offener Fall|nicht gelesen)$/.test(t) && !S.includes(t));
  return { ...r, fragen: antworten([alt[0], alt[1], alt[2], [...S, ...rest].join(" · "), alt[4] === "Kein Schritt offen." || alt[4] === NG ? `${r.zustaendig}: offene Fälle prüfen` : alt[4]]), ursache: r.ursache === "keine" || r.ursache === NG ? S[0] : r.ursache };
}
/**
 * ort : { id, art: "bahnhof"|"baustelle"|"bedingung"|"gebaeude", nr?, key?, name, profil?, profilName?, offen?, bahnhoefe?, bedingungen?, lohn? }
 * q   : { engagement (host/karteFragen1222.js#karteEngagement : la semaine entière, les maillons du Leitstand ; ou null), dossiers: [{ id: "prof.X", name, nr, text, zustand }] | null, autopilot: bool|null }
 */
export function karteFragen(ort, q = {}) {
  if (!ort || !ort.id) return null;
  const r = mitSchild(ort, q, ort.art === "bahnhof" ? bahnhof(ort, q) : ort.art === "baustelle" ? baustelle(ort, q) : ort.art === "bedingung" ? bedingung(ort, q) : gebaeude(ort, q));
  const nachbarn = ort.art === "bahnhof" ? [`g${ort.nr}`, ...(ort.halter || [])] : ort.art === "baustelle" ? ["g2", "g3", "g4", "g5", "prof.einsatzleiter"] : ort.art === "bedingung" ? [`prof.${ort.profil}`, "g4"] : [...(ort.bahnhoefe || []).map((n) => `g${n}`), ...liste(ort.bedingungen).map((b) => `bed.${b.key}`)];
  const licht = [...new Set([ort.id, ...nachbarn, ...r.bedingungen.map((b) => b.ort), ...r.kette])];
  return { art: ort.art, titel: ort.name, ...r, licht, profile: licht.filter((x) => /^prof\./.test(x)) };
}

/** Les Abläufe en route chez les profils allumés ; null = la liste n'est pas lue. */
export function ablaeufeBei(profile, dossiers) {
  if (!Array.isArray(dossiers)) return null;
  return liste(dossiers).filter((d) => (profile || []).includes(d.id));
}
