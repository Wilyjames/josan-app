// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — UNE ENTSCHEIDUNG = UN FALL DU PLANSPIEL AVEC SES OPTIONS. PUR, rien n'est lu ni écrit ici.
//  Entrée : FAELLE et ENTSCHIEDEN, les mêmes objets que la page du Planspiel (planspielFassung/direkt). Aucun deuxième calcul :
//  les heures, les personnes et les textes sont ceux du Fall ; ici on range, on écarte ce qui ne peut plus se faire, on dit ce qui n'est pas lu.
//   · un Weg impossible n'est jamais offert : il est compté dans `raus`, avec sa raison ;
//   · une donnée absente vaut « nicht gelesen », jamais 0, jamais un mot inventé ;
//   · `nachricht` : le choix, dans la forme que l'app sait déjà lire (planspielFassung/geste/vertrag.js). Le même chemin que « In der App übernehmen ».
// ============================================================
import { PROFILE } from "../../planspielFassung/geste/vertrag.js";

export const NICHT = "nicht gelesen";
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim(), eins = (l) => [...new Set(l.filter(Boolean))];
const TAG = 1440, SCHLIMM = new Set(["offen", "verloren", "blockiert", "faellt_weg"]);
export const PROFIL_NAME = Object.freeze({ master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", statistiker: "Statistiker", projektmanager: "Projektmanager",
  lohn: "Lohn", kraftstoff: "Kraftstoff", unterkunft: "Unterkunft", fuhrpark: "Fuhrpark", fahrgemeinschaft: "Fahrgemeinschaft", verwaltung: "Verwaltung", material: "Material", lnb: "Leistungsnachweise", qm: "Qualitätsmanagement", mitarbeiter: "Mitarbeiter", sakra: "Sakra" });
/** « 7,5 Std. » ; null = nicht gelesen. */
export const std = (n) => (typeof n === "number" && Number.isFinite(n) ? `${String(Math.round(n * 10) / 10).replace(".", ",")} Std.` : NICHT);

const AUF = /^(.+?) auf „/, BETT = /^Bett (suchen )?für „/;
/** Les deux formes d'une étape (Kombination : une Schicht et son équipe ; Simkern : une ligne par personne, lit ou véhicule) → les faits d'un Weg. */
function lesen(o) {
  const personen = new Map(), fahrzeuge = [], fahrten = [], betten = [], schichten = new Map(); let ganz = true;
  const schicht = (s) => { const id = txt(s.objekt) || txt(s.text); if (!schichten.has(id)) schichten.set(id, { objekt: s.objekt || null, von: s.von ?? null, bis: s.bis ?? null, baustelle: txt(s.baustelle), personen: [], fahrzeug: null }); return schichten.get(id); };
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
  const id = (o) => { const m = /^schicht:(\d{1,3})-([0-6])$/.exec(txt(o)); return m ? `${wochenTag}|${m[1]}|${m[2]}` : null; };
  const mit = w.schichten.filter((s) => s.personen.length || s.fahrzeug);
  if (!mit.length && !w.hand.length) return null;
  if (mit.some((s) => !id(s.objekt) || !s.baustelle)) return null;
  const bett = w.schichten.filter((s) => id(s.objekt)).map((s) => id(s.objekt));
  const offen = w.hand.map((h) => ({ profil: h.profil, text: h.text }));
  if (/Unterkunft suchen/.test(w.bett) && !offen.some((x) => x.profil === "unterkunft")) offen.push({ profil: "unterkunft", name: "Unterkunft", z: "f", titel: "Bett fehlt", text: "Für diesen Weg ist kein Bett frei.", ids: bett });
  if (w.fahrt.includes(NICHT)) offen.push({ profil: "fahrgemeinschaft", name: "Weg", z: "w", titel: "Fahrzeit nicht gelesen", text: "Ob die Person rechtzeitig ankommt, ist noch zu klären.", ids: bett });
  for (const p of w.personen) for (const t of p.offen) offen.push({ profil: "einsatzleiter", name: "Qualifikation", z: "w", titel: `${p.name}: ${t}`, text: `${p.name}: ${t}` });
  return { kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf, titel: `${e.titel}: ${w.titel}`.slice(0, 120), grund: e.warum || "", stand,
    schichten: mit.map((s) => ({ id: id(s.objekt), bau: s.baustelle, von: s.von, personen: s.personen.map(({ name, id: pid, funktion }) => ({ name, id: pid, funktion })), fahrzeug: s.fahrzeug })),
    faelltAus: e.faelltAus, offen };
}

const ORT_PROFIL = Object.freeze({ einsatzleitung: "einsatzleiter", berichte: "lnb" });
function wegAus(o, i) {
  const f = lesen(o), zeile = (l) => (l.length ? l.join("; ") : f.ganz ? "" : NICHT);
  const hand = L(o.handarbeit).map((h) => ({ text: txt(h && h.text), profil: ORT_PROFIL[h && h.ort] || txt(h && h.ort) })).filter((h) => h.text && PROFILE.includes(h.profil) && !/^Im Wochenplan (eintragen|austauschen):/.test(h.text));
  return { nr: i + 1, titel: txt(o.titel) || "Neu einteilen", gerettet: o.gerettet ?? null, sicher: o.sicher ?? null, zuKlaeren: o.gerettet != null && o.sicher != null ? Math.max(0, Math.round((o.gerettet - o.sicher) * 10) / 10) : null,
    personen: f.personen, fahrzeug: zeile(f.fahrzeuge), fahrt: zeile(f.fahrten), bett: zeile(f.betten), kosten: o.kosten && txt(o.kosten.text) ? txt(o.kosten.text) : NICHT,
    schichten: f.schichten, hand, warum: L(o.warum).map(txt).filter(Boolean), neben: L(o.nebenwirkungen).map((n) => `${txt(n.text)}${n.stunden ? ` (${std(n.stunden)})` : ""}`).filter(Boolean) };
}

/** Un Fall → une Entscheidung ; null si ce Fall n'a pas de Wege à choisir (c'est alors une tâche, pas une décision). */
export function entscheidungAus(f, { jetzt, profil = null, liegtBei = null } = {}) {
  if (!f || !f.id || !(L(f.optionen).length || f.ohneOption)) return null;
  const gesperrt = new Set(), kand = f.rechnung && /\|(\d+)\|(\d+)$/.exec(txt(f.rechnung.kand));
  if (kand) for (const k of L(f.ersatz && f.ersatz.ausgeschlossenBsp)) gesperrt.add(`schicht:${kand[1]}-${kand[2]}|${txt(k.personId)}`);
  const wege = [], raus = [];
  L(f.optionen).forEach((o, i) => { const g = unmoeglich(o, { jetzt, gesperrt }); if (g) raus.push({ titel: txt(o.titel) || "Neu einteilen", grund: g }); else wege.push(wegAus(o, i)); });
  const wer = txt(liegtBei) || txt(f.zustaendig), folgen = L(f.folgen).map((x) => ({ text: txt(x.was), stunden: x.stunden ?? null, zustand: txt(x.zustand) })).filter((x) => x.text);
  const bisMin = f.fristIso && /T/.test(f.fristIso) ? f.fristMin ?? null : null, ohne = f.ohneOption;
  return { id: txt(f.id), sorte: txt(f.sorte), titel: txt(f.titel), was: txt(f.was), warum: txt(f.ursache), wo: txt(f.baustelle), bis: txt(f.frist), bisIso: txt(f.fristIso), bisMin, vorbei: bisMin != null && bisMin <= jetzt, dringend: bisMin != null && bisMin - jetzt < TAG,
    stunden: f.stunden ?? null, profil: wer, profilName: PROFIL_NAME[wer] || NICHT, meine: !!profil && wer === profil, folgen, folge: folgen.find((x) => SCHLIMM.has(x.zustand)) || folgen[0] || null,
    faelltAus: L(f.rechnung && f.rechnung.ev).filter((x) => x.art === "ausfall" && f.person && String(x.personId) === String(f.personId)).map((x) => ({ name: txt(f.person), id: txt(x.personId), von: x.von, bis: x.bis })),
    wege: wege.sort((a, b) => (b.gerettet ?? -1) - (a.gerettet ?? -1) || a.nr - b.nr), raus, ohneWeg: wege.length ? null : { text: "Die App findet keinen möglichen Weg.", gruende: eins([...L(Array.isArray(ohne) ? ohne : ohne && ohne.gruende).map(txt), ...raus.map((r) => `${r.titel}: ${r.grund}`)]) },
    ziel: L(f.gesten).find((g) => g && g.ziel) || null, weitere: txt(f.weitere) };
}

/**
 * Toutes les décisions ouvertes : les miennes d'abord, puis la plus urgente. La Geschäftsführung et l'Administrator voient tout ; un autre profil aussi, mais « bei wem » est dit.
 * @param o { FAELLE, jetzt (ms), profil, dran: Map(Fall-Id → Profil), minuteVon: (« JJJJ-MM-TTTHH:MM », Berlin) → minute }
 * @returns { offen, nichtGelesen } ; null si FAELLE n'est pas lu
 */
export function entscheidungen({ FAELLE, jetzt, profil = null, dran = null, minuteVon = () => null }) {
  if (!FAELLE || !Array.isArray(FAELLE.faelle)) return null;
  const min = Math.floor(jetzt / 60000), offen = [];
  for (const f of FAELLE.faelle) { const m = /^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)$/.exec(txt(f && f.fristIso)), e = entscheidungAus(m ? { ...f, fristMin: minuteVon(m[1], m[2]) } : f, { jetzt: min, profil, liegtBei: dran && dran.get(f.id) }); if (e) offen.push(e); }
  const zeit = (e) => e.bisIso || "9999";
  offen.sort((a, b) => Number(b.meine) - Number(a.meine) || Number(!!b.wege.length) - Number(!!a.wege.length) || (zeit(a) < zeit(b) ? -1 : zeit(a) > zeit(b) ? 1 : 0));
  return { offen, nichtGelesen: L(FAELLE.nichtGelesen).map((x) => txt(x.sorte)).filter(Boolean) };
}

/** Ce qui a été décidé, dans le Planspiel ou ici : la même liste (ENTSCHIEDEN.wahlen), avec l'issue observée ensuite. null = nicht gelesen. */
export function entschieden(E, { zeit = (x) => x } = {}) {
  if (!E || !Array.isArray(E.wahlen)) return null;
  return E.wahlen.map((w) => {
    const g = w.grund, zu = w.zurueck;
    return { id: txt(w.id), um: zeit(w.um), titel: txt(w.titel), wo: [txt(w.person), txt(w.baustelle)].filter(Boolean).join(", "), von: PROFIL_NAME[txt(w.von)] || "", grund: g ? (g.t || `Grund geschützt (${g.zu})`) : "",
      schritte: txt(w.schritte), stand: zu ? `zurückgenommen${zu.um ? `, ${zeit(zu.um)}` : ""}` : txt(w.stand), zurueck: !!zu, noch: L(w.offen).length ? L(w.offen).map(txt).join("; ") : typeof w.offen === "string" ? txt(w.offen) : "",
      ausgang: txt(w.wirkung) || "noch nicht gemessen" };
  });
}
