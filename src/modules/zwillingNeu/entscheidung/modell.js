// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — UNE ENTSCHEIDUNG = UN FALL DU PLANSPIEL AVEC SES OPTIONS. PUR, rien n'est lu ni écrit ici.
//  Entrée : FAELLE et ENTSCHIEDEN, les mêmes objets que la page du Planspiel (planspielFassung/direkt). Aucun deuxième calcul :
//  les heures, les personnes et les textes sont ceux du Fall ; ici on range, on écarte ce qui ne peut plus se faire, on dit ce qui n'est pas lu.
//   · un Weg impossible n'est jamais offert : il est compté dans `raus`, avec sa raison ;
//   · une donnée absente vaut « nicht gelesen », jamais 0, jamais un mot inventé ;
//   · `nachricht` : le choix, dans la forme que l'app sait déjà lire (planspielFassung/geste/vertrag.js). Le même chemin que « In der App übernehmen ».
// ============================================================
import { ort, PROFILE } from "../../planspielFassung/geste/vertrag.js";
import { berlin } from "../../planspielFassung/direkt/kontext.js";
import { AUTO_SORTE, huerdeVon } from "../../planspielFassung/direkt/wegeFolge.js";
import { SORTE } from "../kern/worte.js";
import { antwortenVon, bedingungVon, fallsWort, fkt, satz, fristWort, gruppeVon, klar, mittelVon, schichtenVon, tageVon, tagKurz, verlustVon, wegTitel, zeitraumVon, zieleVon } from "./worte.js";

export const NICHT = "nicht gelesen";
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim(), eins = (l) => [...new Set(l.filter(Boolean))];
/** Les sortes où l'on choisit entre des Wege. Les autres (Tankbeleg, Aufgabe, Rechnung …) sont des tâches : elles restent dans « Mein digitaler Zwilling ». */
const MIT_WAHL = new Set(["Niemand eingeteilt", "Stelle unbesetzt", "Kein passendes Fahrzeug", "Pflicht vor dem Einsatz", "Zusage fehlt", "Zusage abgelehnt", "Absage gemeldet", "TÜV abgelaufen", "Nachweis abgelaufen", "Antrag offen", "Unterkunft", "Material nicht bereit", "Fahrzeug benötigt", "Panne oder Schaden"]);
const TAG = 1440, SCHLIMM = new Set(["offen", "verloren", "blockiert", "faellt_weg"]);
export const PROFIL_NAME = Object.freeze({ master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", statistiker: "Statistiker", projektmanager: "Projektmanager",
  lohn: "Lohn", kraftstoff: "Kraftstoff", unterkunft: "Unterkunft", fuhrpark: "Fuhrpark", fahrgemeinschaft: "Fahrgemeinschaft", verwaltung: "Verwaltung", material: "Material", lnb: "Leistungsnachweise", qm: "Qualitätsmanagement", mitarbeiter: "Mitarbeiter", sakra: "Sakra" });
/** « 7,5 Std. » ; null = nicht gelesen. */
export const std = (n) => (typeof n === "number" && Number.isFinite(n) ? `${String(Math.round(n * 10) / 10).replace(".", ",")} Std.` : NICHT);

const AUF = /^(.+?) auf „/, BETT = /^Bett (suchen )?für „/;
/** Les deux formes d'une étape (Kombination : une Schicht et son équipe ; Simkern : une ligne par personne, lit ou véhicule) → les faits d'un Weg. */
function lesen(o) {
  const personen = new Map(), fahrzeuge = [], fahrten = [], betten = [], schichten = new Map(); let ganz = true;
  const schicht = (s) => { const id = txt(s.schichtId) || txt(s.objekt) || txt(s.text); if (!schichten.has(id)) schichten.set(id, { id: txt(s.schichtId), objekt: s.objekt || null, von: s.von ?? null, bis: s.bis ?? null, baustelle: txt(s.baustelle), personen: [], fahrzeug: null }); return schichten.get(id); };
  const person = (S, q) => { S.personen.push(q); const da = personen.get(q.id || q.name) || { ...q, offen: [] }; da.sicher = da.sicher && q.sicher; da.offen = eins([...da.offen, ...q.offen]); personen.set(q.id || q.name, da); };
  for (const s of L(o.schritte)) {
    const S = schicht(s);
    if (Array.isArray(s.personen)) {
      for (const p of s.personen) {
        const offen = p.sicher ? [] : eins(L(p.gruende).flatMap((g) => (txt(g).split(/noch zu bestätigen:\s*/)[1] || "").split(/;\s*/)));
        person(S, { name: txt(p.person), id: txt(p.personId), funktion: txt(p.funktion), sicher: p.sicher === true, offen });
        fahrten.push(txt(p.fahrt) || NICHT); betten.push(txt(p.unterkunft) || NICHT);
      }
      const f = s.fahrzeug;
      if (!f) fahrzeuge.push("kein Fahrzeug nötig");
      else if (!f.name) fahrzeuge.push(NICHT);
      else { fahrzeuge.push(f.art === "bleibt" ? `${f.name} bleibt beim Team` : `${f.name}${f.fahrer ? `, fährt ${f.fahrer}` : ""}`); if (f.art !== "bleibt" && f.neu !== false) S.fahrzeug = { name: f.name, id: txt(f.id), fahrer: txt(f.fahrer), fahrerId: txt(f.fahrerId) }; }
      continue;
    }
    ganz = false;
    const offen = eins(L(s.zuBestaetigen).map(txt)), t = txt(s.text), fn = AUF.exec(t);
    if (s.fahrzeugId || s.fahrzeug) { if (s.fahrzeug) { S.fahrzeug = { name: txt(s.fahrzeug), id: txt(s.fahrzeugId), fahrer: txt(s.person), fahrerId: txt(s.personId) }; fahrzeuge.push(`${txt(s.fahrzeug)}${s.person ? `, fährt ${txt(s.person)}` : ""}`); } else fahrzeuge.push(NICHT); }
    else if (BETT.test(t)) betten.push(/^Bett suchen/.test(t) ? "kein Bett frei: Unterkunft suchen" : "Bett im Haus frei");
    else if (s.personId && fn) person(S, { name: txt(s.person), id: txt(s.personId), funktion: fn[1], sicher: !offen.length, offen });
  }
  return { personen: [...personen.values()], fahrzeuge: eins(fahrzeuge), fahrten: eins(fahrten), betten: eins(betten), schichten: [...schichten.values()], ganz };
}

/** Le problème est un véhicule : un Weg qui n'en nomme aucun ne le règle pas. Seulement pour les Wege du moteur, qui disent jusqu'à quand le parc est jugé (`fahrzeugeBis`) ; ailleurs le véhicule est dans le texte. Parc lu = aucun ne convient ; « nicht gelesen » seulement si la lecture a manqué. "" = un véhicule est nommé. */
export function ohneWagen(o, f = lesen(o)) {
  if (o.fahrzeugeBis === undefined || f.fahrzeuge.some((x) => x !== NICHT && x !== "kein Fahrzeug nötig")) return "";
  return o.fahrzeugeBis === null || f.fahrzeuge.includes(NICHT) ? "Fahrzeug nicht gelesen." : `Kein freies Fahrzeug bis ${o.fahrzeugeBis}.`;
}
/** Pourquoi ce Weg ne peut plus être choisi ; "" = il peut. `jetzt` : minutes depuis 1970, comme les Schichten du moteur. */
export function unmoeglich(o, { jetzt, gesperrt = new Set() }, f = lesen(o)) {
  if (!L(o.schritte).length) return "Es gibt keinen Schritt dafür.";
  if (o.gerettet === 0) return "Es wird keine Stunde gerettet.";
  if (f.schichten.some((s) => s.bis != null && s.bis <= jetzt)) return "Eine Schicht davon ist schon vorbei.";
  if (f.personen.some((p) => !p.name)) return "Eine Person ist nicht mehr in den Stammdaten.";
  const zu = f.schichten.flatMap((s) => s.personen.filter((p) => gesperrt.has(`${s.objekt}|${p.id}`)))[0];
  return zu ? `${zu.name} darf hier nicht arbeiten.` : "";
}

/** Le choix, prêt pour la feuille « Übernehmen » de l'app ; null si l'app ne saurait pas retrouver les Schichten. */
export function nachricht(e, w, { wochenTag, stand, ruf }) {
  // l'identifiant de la Schicht dans l'app ; sinon sa place dans la ville, qui ne vaut que pour la semaine lue
  const id = (s) => { if (ort(s.id)) return s.id; const m = /^schicht:(\d{1,3})-([0-6])$/.exec(txt(s.objekt)); return m ? `${wochenTag}|${m[1]}|${m[2]}` : null; };
  const mit = w.schichten.filter((s) => s.personen.length || s.fahrzeug);
  if (!mit.length && !w.hand.length) return null;
  if (mit.some((s) => !id(s) || !s.baustelle)) return null;
  const bett = w.schichten.map(id).filter(Boolean);
  const offen = w.hand.map((h) => ({ profil: h.profil, text: h.text }));
  if (/Unterkunft suchen/.test(w.bett) && !offen.some((x) => x.profil === "unterkunft")) offen.push({ profil: "unterkunft", name: "Unterkunft", z: "f", titel: "Bett fehlt", text: "Für diesen Weg ist kein Bett frei.", ids: bett });
  if (w.fahrtOffen) offen.push({ profil: "fahrgemeinschaft", name: "Weg", z: "w", titel: w.fahrt.includes(NICHT) ? "Fahrzeit nicht gelesen" : "Fahrzeit noch nicht geprüft", text: "Ob die Person rechtzeitig ankommt, ist noch zu klären.", ids: bett });
  for (const p of w.personen) for (const t of p.offen) offen.push({ profil: "einsatzleiter", name: "Qualifikation", z: "w", titel: `${p.name}: ${t}`, text: `${p.name}: ${t}` });
  return { kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf, titel: `${e.titel}: ${w.titel}`.slice(0, 120), grund: e.warum || "", stand, fall: txt(e.id), weg: w.titel,
    schichten: mit.map((s) => ({ id: id(s), bau: s.baustelle, von: s.von, personen: s.personen.map(({ name, id: pid, funktion }) => ({ name, id: pid, funktion })), fahrzeug: s.fahrzeug })),
    faelltAus: e.faelltAus, offen };
}

/** Pourquoi on ne sait pas si quelqu'un d'autre décide aujourd'hui (direkt/dran.js, hand) : dit, jamais tu. */
const VERTRETUNG = Object.freeze({ "Abwesenheit für dieses Profil nicht sichtbar": "Vertretung nicht gelesen" });
const ORT_PROFIL = Object.freeze({ einsatzleitung: "einsatzleiter", berichte: "lnb" });
/** Dieselben Personen für dieselben Schichten, nur die Tage getauscht : für die Entscheidung ein und derselbe Weg. Der erste bleibt, seine Zeile sagt, wer wann kommt. */
const tauschKey = (w) => JSON.stringify([w.personen.map((p) => `${p.id || p.name}|${p.funktion}`).sort(), w.schichten.map((s) => `${s.id}|${s.personen.length}|${s.fahrzeug ? `${s.fahrzeug.name}|${s.fahrzeug.fahrer}` : ""}`).sort(), w.gerettet, w.sicher, w.huerde, w.bedingung, w.bett, w.fahrt]);
function ohneTausch(wege) { const da = new Set(); return wege.filter((w) => { if (w.personen.length < 2) return true; const k = tauschKey(w); if (da.has(k)) return false; da.add(k); return true; }); }
/** Mehrere Personen und nicht alle an jeder Schicht : bei jeder steht ihr Tag. */
function mitTagen(f, heute) {
  const mit = f.schichten.filter((s) => s.personen.length && s.von != null); if (!heute || f.personen.length < 2 || f.personen.every((p) => mit.every((s) => s.personen.some((q) => q.id === p.id)))) return f.personen;
  return f.personen.map((p) => ({ ...p, wann: tageVon(mit.filter((s) => s.personen.some((q) => q.id === p.id)).map((s) => berlin(s.von * 60000).tag), heute) }));
}
function wegAus(o, i, kosten, auto, heute) {
  const f = lesen(o), geld = typeof kosten === "function" ? kosten(f.schichten) : null, zeile = (l) => (l.length ? l.join("; ") : f.ganz ? "" : NICHT);
  // pas de temps de trajet lu : la distance déjà connue des Mehrkosten le dit, en estimation ; il reste à vérifier (fahrtOffen)
  const roh = zeile(f.fahrten), fahrtOffen = roh.includes(NICHT), weg = fahrtOffen && typeof kosten === "function" && kosten.fahrt ? kosten.fahrt(f.schichten) : "";
  const fahrt = !weg ? roh : roh === NICHT ? weg : roh.replace(/(Fahrzeit |Fahrt )?nicht gelesen/, weg);
  // un jour où seul le véhicule change : dit, sinon on cherche qui vient ce jour-là
  const leer = f.personen.length && heute ? f.schichten.filter((s) => s.fahrzeug && !s.personen.length && s.von != null).map((s) => berlin(s.von * 60000).tag) : [], nurWagen = leer.length ? ` · ${tageVon(leer, heute)}: nur das Fahrzeug würde wechseln, keine neue Person` : "";
  const hand = L(o.handarbeit).map((h) => ({ text: txt(h && h.text), profil: ORT_PROFIL[h && h.ort] || txt(h && h.ort) })).filter((h) => h.text && PROFILE.includes(h.profil) && !/^Im Wochenplan (eintragen|austauschen):/.test(h.text));
  const ohneBett = f.betten.some((b) => /Unterkunft suchen/.test(b)), offen = eins(f.personen.filter((p) => !p.sicher).flatMap((p) => (p.offen.length ? p.offen.flatMap((x) => x.split(/;\s*/)).filter(Boolean) : ["Zusage"])));
  return { nr: i + 1, huerde: huerdeVon(o), bedingung: bedingungVon(ohneBett, offen), offen, titel: wegTitel(o.titel, f.personen, [...new Map(f.schichten.filter((s) => s.fahrzeug).map((s) => [s.fahrzeug.name, s.fahrzeug])).values()], auto), zeitraum: heute ? tageVon(f.schichten.filter((s) => s.von != null).map((s) => berlin(s.von * 60000).tag), heute) : "", gerettet: o.gerettet ?? null, sicher: o.sicher ?? null, zuKlaeren: o.gerettet != null && o.sicher != null ? Math.max(0, Math.round((o.gerettet - o.sicher) * 10) / 10) : null,
    personen: mitTagen(f, heute), fahrzeug: zeile(f.fahrzeuge) + nurWagen, fahrt, fahrtOffen, bett: zeile(f.betten), kosten: typeof kosten === "string" ? kosten : geld ? geld.zahl : NICHT, kostenDazu: geld ? geld.dazu : "",
    schichten: f.schichten, hand, warum: L(o.warum).map(txt).filter(Boolean), neben: eins(L(o.nebenwirkungen).map((n) => `${fkt(n.text)}${n.stunden ? ` (${std(n.stunden)})` : ""}`)) };
}

/** Un Fall → une Entscheidung ; null si ce Fall n'a pas de Wege à choisir (c'est alors une tâche, pas une décision). */
export function entscheidungAus(f, { jetzt, profil = null, liegtBei = null, kosten = null, heute = "", minuteVon = () => null } = {}) {
  // une option sans étape est un Handgriff de l'app (« An den Tankbeleg erinnern ») : elle sert de bouton, pas de Weg
  const optionen = L(f && f.optionen).filter((o) => L(o && o.schritte).length), griffe = L(f && f.optionen).filter((o) => o && !L(o.schritte).length && o.ziel).map((o) => ({ name: txt(o.titel), ziel: o.ziel }));
  if (!f || !f.id || !MIT_WAHL.has(txt(f.sorte))) return null;
  const gesperrt = new Set(), kand = f.rechnung && /\|(\d+)\|(\d+)$/.exec(txt(f.rechnung.kand));
  if (kand) for (const k of L(f.ersatz && f.ersatz.ausgeschlossenBsp)) gesperrt.add(`schicht:${kand[1]}-${kand[2]}|${txt(k.personId)}`);
  const wege = [], raus = [], auto = AUTO_SORTE.test(txt(f.sorte)); let wagen = "";
  optionen.forEach((o, i) => { let g = unmoeglich(o, { jetzt, gesperrt }); if (!g && auto) { g = ohneWagen(o); wagen ||= g; } if (g) raus.push({ titel: wegTitel(o.titel, lesen(o).personen, []), grund: fkt(g) }); else wege.push(wegAus(o, i, kosten, auto, heute)); });
  const wer = txt(liegtBei && liegtBei.profil) || txt(f.zustaendig), fuer = txt(liegtBei && liegtBei.fuer), folgen = L(f.folgen).map((x) => ({ text: fkt(x.was), stunden: x.stunden ?? null, zustand: txt(x.zustand) })).filter((x) => x.text);
  const bisMin = f.fristMin ?? null, ohne = f.ohneOption, tag = (/^\d\d\.\d\d\.\d{4}/.exec(txt(f.frist)) || [])[0];   // le jour est déjà dit par l'échéance : pas une seconde fois dans le titre
  const vorbei = bisMin != null && bisMin <= jetzt, sch = schichtenVon(f, { min: jetzt, minuteVon }), k = klar(f, sch, { min: jetzt, heute }), alt = fkt(f.titel);
  return { id: txt(f.id), tag: sch.length ? tagKurz(sch[0].tag) : `${vorbei && tagKurz(f.fristIso) ? "seit " : ""}${tagKurz(f.fristIso)}`, sucht: f.sucht === true, sorte: txt(f.sorte), titel: k.titel || (tag ? alt.replace(` am ${tag}`, "") : alt), was: k.was || satz(f.was), warum: satz(f.ursache), antworten: antwortenVon(f, sch, heute), mittel: mittelVon(f), verlust: heute ? verlustVon(f.stunden, zeitraumVon(f, { minuteVon }, heute)) : "", gruppe: gruppeVon(f, sch), beginn: sch.length ? sch[0].von : null, bisWort: heute && fristWort(f.fristIso, { heute, vorbei }) || (txt(f.frist) ? `${vorbei ? "überfällig seit" : "bis"} ${txt(f.frist)}` : "ohne Frist"), wo: txt(f.baustelle), bis: txt(f.frist), bisIso: txt(f.fristIso), bisMin, vorbei, dringend: bisMin != null && bisMin - jetzt < TAG,
    stunden: f.stunden ?? null, profil: wer, profilName: `${PROFIL_NAME[wer] || NICHT}${fuer ? ` (vertritt ${PROFIL_NAME[fuer] || fuer})` : liegtBei && liegtBei.offen ? ` (${VERTRETUNG[txt(liegtBei.offen)] || txt(liegtBei.offen)})` : ""}`, profilKurz: PROFIL_NAME[wer] || NICHT, meine: !!profil && wer === profil, person: txt(f.person), personId: txt(f.personId), folgen, folge: folgen.find((x) => SCHLIMM.has(x.zustand)) || folgen[0] || null,
    faelltAus: L(f.rechnung && f.rechnung.ev).filter((x) => x.art === "ausfall" && f.person && String(x.personId) === String(f.personId)).map((x) => ({ name: txt(f.person), id: txt(x.personId), von: x.von, bis: x.bis })),
    // l'ordre commun à l'app, au Planspiel et à Josan : direkt/wegeFolge.js
    wege: ohneTausch(wege.sort((a, b) => a.huerde - b.huerde || (b.gerettet ?? -1) - (a.gerettet ?? -1) || a.nr - b.nr)), raus, ohneWeg: wege.length ? null : { text: ohne && ohne.text === NICHT ? "Die Wege sind nicht gelesen." : wagen || "Die App findet keinen möglichen Weg.", gruende: eins([...L(Array.isArray(ohne) ? ohne : ohne && ohne.gruende).map(fkt), ...raus.filter((r, i) => r.grund !== wagen || raus.findIndex((x) => x.grund === wagen) === i).map((r) => (r.grund === wagen ? `${r.titel}, aber ohne Fahrzeug.` : `${r.titel}: ${r.grund}`))]) },
    ziel: L(f.gesten).find((g) => g && g.ziel) || null, ziele: zieleVon(f, griffe, wege.length > 0, wege.length > 0 && wege[0].schichten.some((s) => s.fahrzeug), auto), vorschlag: fallsWort(f), weitere: txt(f.weitere),
    // dieselbe Sache in der Form der gemeinsamen Liste (kern/liste.js#ausFall) : daraus kommen die Knöpfe « Der Zwilling löst » (components/loesen)
    zeile: { art: "fall", id: txt(f.id), ids: [txt(f.id)], regel: (SORTE[f.sorte] || [])[0] || txt(f.sorteId) || txt(f.sorte), was: txt(f.titel), wo: txt(f.baustelle) || null, person: txt(f.person) || null, tag: txt(f.fristIso).slice(0, 10) || null, anzahl: 1, objekte: L(f.objekte).map(txt).filter(Boolean) } };
}

/**
 * Toutes les décisions ouvertes, avec ou sans Weg : ce qui coûte une Schicht d'abord (en retard, puis la plus proche, puis la plus grosse perte), puis le reste par échéance. Une échéance sans heure vaut jusqu'à la fin de son jour. La Geschäftsführung et l'Administrator voient tout ; un autre profil aussi, mais « bei wem » est dit.
 * @param o { FAELLE, jetzt (ms), profil, dran: Map(Fall-Id → { profil, fuer }), minuteVon: (Tag, « HH:MM », Berlin) → minute,
 *          kosten: (schichten) => { zahl, dazu } (kosten.js), ou le mot à dire à la place }
 * @returns { offen, nichtGelesen } ; null si FAELLE n'est pas lu
 */
export function entscheidungen({ FAELLE, jetzt, profil = null, dran = null, minuteVon = () => null, kosten = null }) {
  if (!FAELLE || !Array.isArray(FAELLE.faelle)) return null;
  const min = Math.floor(jetzt / 60000), heute = berlin(jetzt).tag, offen = [];
  for (const f of FAELLE.faelle) { const m = /^(\d{4}-\d\d-\d\d)(?:T(\d\d:\d\d))?/.exec(txt(f && f.fristIso)), e = entscheidungAus(m ? { ...f, fristMin: minuteVon(m[1], m[2] || "23:59") } : f, { jetzt: min, profil, liegtBei: dran && dran.get(f.id), kosten, heute, minuteVon }); if (e) offen.push(e); }
  offen.sort((a, b) => a.gruppe - b.gruppe || (a.gruppe ? 0 : Number(b.vorbei) - Number(a.vorbei) || a.beginn - b.beginn || (b.stunden ?? -1) - (a.stunden ?? -1)) || (a.bisMin ?? 9e15) - (b.bisMin ?? 9e15) || Number(b.meine) - Number(a.meine) || 0);
  return { offen, vorlaeufig: FAELLE.vorlaeufig === true, nichtGelesen: L(FAELLE.nichtGelesen).map((x) => txt(x.sorte)).filter(Boolean) };
}

/** Ce qui a été décidé, dans le Planspiel ou ici : la même liste (ENTSCHIEDEN.wahlen), avec l'issue observée ensuite. null = nicht gelesen. */
export function entschieden(E, { zeit = (x) => x } = {}) {
  if (!E || !Array.isArray(E.wahlen)) return null;
  // nach einer Panne : wer den Rest später fertig macht, schließt auch die Zeile davor ; « Offen: Plan senden » stünde sonst noch da, wenn alles gesendet ist
  const danach = (w) => E.wahlen.some((x) => x !== w && !x.zurueck && txt(x.stand) === "übernommen" && txt(x.titel) && txt(x.titel) === txt(w.titel) && Date.parse(x.um) > Date.parse(w.um));
  return E.wahlen.map((w) => {
    const g = w.grund, zu = w.zurueck;
    return { id: txt(w.id), ms: Date.parse(w.um) || 0, um: zeit(w.um), titel: txt(w.titel), wo: [txt(w.person), txt(w.baustelle)].filter(Boolean).join(", "), von: PROFIL_NAME[txt(w.von)] || "", grund: g ? (g.t || `Grund geschützt (${g.zu})`) : "",
      schritte: txt(w.schritte), stand: zu ? `zurückgenommen${zu.um ? `, ${zeit(zu.um)}` : ""}` : txt(w.stand), zurueck: !!zu, noch: !zu && txt(w.stand) === "nur teilweise" && danach(w) ? "Der Rest ist danach erledigt worden." : L(w.offen).length ? L(w.offen).map(txt).join("; ") : typeof w.offen === "string" ? txt(w.offen) : "",
      ausgang: txt(w.wirkung) || "noch nicht gemessen" };
  });
}
/** Les cas déjà décidés après la lecture qui les montre encore : Fall-Id → l'heure (ms). Une décision reprise ne compte plus. Le journal ne garde aucun nom (geste/vertrag.js#wegFuerVerlauf) : le titre se compare sans le nom. PUR. */
export function ebenEntschieden(offen, gemacht, gelesen) {
  const M = new Map(), neu = L(gemacht).filter((w) => gelesen != null && w.ms > gelesen); if (!neu.length) return M;
  for (const e of L(offen)) { const t = `${e.person ? e.titel.split(e.person).join("die Person") : e.titel}: `, w = neu.filter((x) => x.titel.startsWith(t)).sort((a, b) => b.ms - a.ms)[0]; if (w && !w.zurueck) M.set(e.id, w.ms); }
  return M;
}
/** Ce qui manque à « Entschieden », groupé par sa raison : une liste vide n'est pas « rien décidé » si elle n'est pas lue en entier. PUR. */
export function lueckenVon(E) {
  const G = new Map(); for (const x of L(E && E.nichtGelesen)) { const weil = txt(x && x.weil) || NICHT, was = txt(x && x.was); if (was) G.set(weil, [...new Set([...(G.get(weil) || []), was])]); }
  return [...G].map(([weil, was]) => `${was.join(", ")}: ${weil}`);
}
