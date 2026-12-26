// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — la logique pure du câblage MA (maquette v22).
// ============================================================
import { zaehltImKopf } from "../maDesign2/plan/vorbei.js";   // MA-1 23.12 : Heute et Plan comptent la semaine pareil
import { weekIndexForDate, sakraOf } from "../../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";
import { alsBerlin, dayDate, isoDay } from "../../lib/dates.js"; import { zeitBerlinMaAn, berlinLokalMittag, schichtTagBerlin, berlinWand } from "../../lib/zeitBerlinMa1218.js";   // V2-MZ LOT 2 (18.12) : fix:zeit_berlin_ma_1218, AUS = rien
import { gleicherName, clean } from "../../lib/format.js";
import { maeClientAn } from "../bestaetigung/maeClient.js";
import { heuteHomonymAn } from "./homonymSchalter.js";
import { nurIchAn, meineId } from "./nurIch1219.js";   // I157c (19.12) : ma:sicht_nur_ich_1219, AUS = rien
import { schichtFindetStatt, schichtStartIso, checkinRef } from "../antraege/logic.js";
import { sakraBinIch } from "../../lib/sakraMaId.js";   // n°457 (clé ma:sakra_maid_1121, AUS) : « du bist Sakra » au maId, le juge du Plan
 export function abZeit(u) { const m = /^(?:ab\s+)?(\d{1,2})\s*[:hH.]\s*(\d{2})?$/i.exec(String(u == null ? "" : u).trim()); return m && +m[1] <= 24 && +(m[2] || 0) <= 59 ? `${m[1].padStart(2, "0")}:${m[2] || "00"}` : ""; }  /** AUDIT2-1113 A2-ma-04 — « ab 09:00 », « 09:00 », « 9 h » → « 09:00 » ; "" si l'Uhrzeit ne nomme pas un début seul. *  Même lecture que lib/woche.js `abZeit` (non exportée), bornée à 24:00. Pur. */
/** Somme des non-lus : Disposition + Baustellen + Abteilungen. */
export function teamUngelesenSumme({ dispo = 0, schichten = {}, privat = [], abteilungen = [], rest = 0 } = {}) {
  const s = Object.values(schichten || {}).reduce((a, v) => a + (Number(v) || 0), 0);
  const ab = [...(abteilungen || []), ...(privat || [])].reduce((a, f) => a + (Number(f && f.ungelesen) || 0), 0);
  return (Number(dispo) || 0) + s + ab + Math.max(0, Number(rest) || 0);   // nuit 1121 : rest = Alle Mitarbeiter, Gruppen, Sakra-Kanal, Brett (teamRest.js ; 0 sous AUS)
}


/** La semaine EN COURS (celle qui contient `jetzt`), ou null. */
export function aktuelleWoche(data, jetzt = new Date()) {
  if (!data || !Array.isArray(data.weeks)) return null;
  const i = weekIndexForDate(data, jetzt);
  return i >= 0 ? data.weeks[i] : null;
}

/** Ses Schichten d'aujourd'hui (qui ont lieu), avec l'équipe et la clé du check-in
 *  — la même clé que MaSonstigeAntraege (`<KW>:<block>:<tag>:<maId>`). */
export function heuteSchichten(data, name, maId = "", jetzt = new Date()) {
  // 11.11.2026 · audit maHeute (H1) : une Schicht de NUIT commencée hier (22:00–06:00) court encore après minuit.
  // Elle disparaissait à 00:00 (« Heute frei » en plein service). Tant qu'elle n'est pas finie, elle reste, marquée `vortag`.
  const j = berlinWand(new Date(jetzt)), gestern = new Date(j);   // 24.12 : le jour et l'heure de Berlin, pas ceux du téléphone
  gestern.setDate(gestern.getDate() - 1); gestern.setHours(12, 0, 0, 0); const heuteMittag = new Date(j); heuteMittag.setHours(12, 0, 0, 0);   // midi : la semaine se cherche déjà au jour de Berlin (weekIndexForDate)
  const jm = j.getHours() * 60 + j.getMinutes();
  const nacht = tagesSchichten(data, name, maId, gestern).filter((s) => { const e = schichtEndeMin(s); return e != null && e > 1440 && jm < e - 1440; });
  return [...nacht.map((s) => ({ ...s, vortag: true })), ...tagesSchichten(data, name, maId, heuteMittag)];
}

const hmMin = (t) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(String(t || "")); return m ? +m[1] * 60 + +m[2] : null; };
/** La fin de la Schicht, en minutes depuis le début de SON jour (> 1440 : elle finit le lendemain) — la règle de schichtPhase. */
function schichtEndeMin(s) {
  const v = hmMin(s && s.von), b = hmMin(s && s.bis);
  if (v == null) return null;
  const ende = b == null ? v + 8 * 60 : b;
  return ende <= v ? ende + 24 * 60 : ende;
}

/** 21.11.2026 (M8, homonymes) : « ma » Schicht — la règle du Plan (einsatzsteuerung/meineSchicht.js `istMeineSchicht`,
 *  ma/MaPlan.jsx:206). Sous maheute:homonym_maid_1121 (AUS par défaut, verdict M6) ET mae:client, quand la case ET la
 *  session portent un maId, lui seul décide ; sinon le nom. AUS : le nom seul, comme avant. */
function meineSchicht(e, name, maId) {
  if (nurIchAn()) return gleicherName(e && e.name, name) && meineId(e && e.maId, maId);   // I157c : AN, une case sans maId (ou sans fiche) n'est jamais « ma » Schicht
  if (!heuteHomonymAn()) return gleicherName(e && e.name, name);
  const zelle = clean((e && e.maId) || ""), fiche = clean(maId || "");
  if (maeClientAn() && zelle && fiche) return zelle === fiche;
  return gleicherName(e && e.name, name);
}

/** 21.11.2026 (M8, R9 local) : la Mappe (lib/sakra-mappe.js) lit ses Schichten par le NOM. Pour « Heute », la liste sans
 *  celles de l'autre fiche du même nom (même règle que `meineSchicht`). Clé AUS, mae:client AUS, session sans fiche,
 *  liste vide : la liste telle quelle, même référence. Pur. */
export function ohneHomonymSchichten(liste, data, name, maId) {
  const fiche = clean(maId || "");
  const nurId = nurIchAn();   // I157c (ma:sicht_nur_ich_1219) : AN, la règle de `meineSchicht` sans les deux clés d'avant ; sans fiche, rien n'est à moi
  if (nurId && Array.isArray(liste) && liste.length && !fiche) return [];
  if (!Array.isArray(liste) || !liste.length || !fiche || (!nurId && (!heuteHomonymAn() || !maeClientAn())) || !data || !Array.isArray(data.weeks)) return liste;
  const tags = new Set(liste.map((s) => s && s.einsatz && s.einsatz.weekTag).filter(Boolean));
  const fremd = new Set();
  for (const w of data.weeks) {
    if (!w || !tags.has(w.tag)) continue;
    for (const e of weekEinsaetze(w)) if (gleicherName(e.name, name) && !meineSchicht(e, name, maId)) fremd.add(w.tag + "|" + e.id);
  }
  return fremd.size ? liste.filter((s) => !(s && s.einsatz && fremd.has(s.einsatz.weekTag + "|" + s.einsatz.id))) : liste;
}

/** Ses Schichten du jour de `jetzt` (celles qui y COMMENCENT). */
function tagesSchichten(data, name, maId, jetzt) {
  const week = aktuelleWoche(data, jetzt);
  if (!week || !name) return [];
  const heute = isoDay(jetzt);
  const alle = weekEinsaetze(week);
  return alle
    .filter((e) => meineSchicht(e, name, maId) && schichtFindetStatt(e))
    .filter((e) => { const d = dayDate(week.monday, e.tag); return d && isoDay(d) === heute; })
    .map((e) => {
      const dd = dayDate(week.monday, e.tag);
      const team = alle.filter((x) => x.block === e.block && x.tag === e.tag && !meineSchicht(x, name, maId) && schichtFindetStatt(x))
        .map((x) => ({ id: x.id, name: x.name, funktion: x.funktion || "" }));
      let sak; try { sak = sakraOf(week, e.block, e.tag, (data && data.stammdaten) || {}, alle); } catch { sak = null; }
      const von = e.von || abZeit(e.uhrzeit);   /* AUDIT2-1113 A2-ma-04 : « ab 09:00 » commence à 09:00 (comme lib/woche.js abZeit) */ return { id: e.id, weekTag: week.tag, block: e.block, tag: e.tag, baustelle: e.baustelle, von, bis: e.bis || "",
        uhrzeit: e.uhrzeit || "", tp: e.tp || "", funktion: e.funktion || "", team,
        sakra: sak && sak.name ? sak.name : "", binSakra: !!(sak && sak.name && sakraBinIch(sak, { eins: alle, block: e.block, tag: e.tag }, name, maId)),   /* n°457 : AUS ou sans maId = gleicherName(sak.name, name), comme avant */
        ref: checkinRef(week, e, maId), dd, startIso: von ? schichtStartIso(dd, von) : null };   // A2-ma-04 : sans heure, rien n'est mesuré (H1) — jamais 07:00 inventé
    })
    .sort((a, b) => String(a.von).localeCompare(String(b.von)));
}

/** Où en est la Schicht : avant, pendant (avec %), après. */
export function schichtPhase(s, jetzt = new Date()) {
  if (!s || !s.dd) return { phase: "vor", prozent: 0 };
  const hm = (t) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(String(t || "")); return m ? +m[1] * 60 + +m[2] : null; };
  const v = hm(s.von), b = hm(s.bis);
  if (v == null) return { phase: "vor", prozent: 0 };

  let ende = b == null ? v + 8 * 60 : b; if (ende <= v) ende += 24 * 60;
  /* AUDIT2-1113 (changement d'heure) : les minutes RÉELLES — l'heure murale « + 24 × 60 » faisait d'une nuit de 9 h une nuit de 8 h */ /* (« noch 4 Std. 30 Min. » au lieu de 5 h 30). Le jour de base reste celui de `jetzt` (hier si la Schicht a commencé hier, H1). */ const basis = new Date(berlinWand(jetzt)); basis.setHours(0, 0, 0, 0); if (s.vortag) basis.setDate(basis.getDate() - 1); const um = (min) => { const d = new Date(basis); d.setMinutes(min); return alsBerlin(d).getTime(); }; const t0 = um(v), t1 = um(ende), t = jetzt.getTime(); if (t < t0) return { phase: "vor", prozent: 0, minuten: Math.round((t0 - t) / 60000) };
  if (t >= t1) return { phase: "nach", prozent: 100 };
  return { phase: "laeuft", prozent: Math.round(((t - t0) / (t1 - t0)) * 100), minuten: Math.round((t1 - t) / 60000) };
}

const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
/** La semaine du LUNDI AU DIMANCHE (maquette v22), ses Schichten jour par jour. */
export function wocheMoSo(data, name, jetzt = new Date(), maId = "") {
  const nun = jetzt; const berlin = zeitBerlinMaAn(); if (berlin) jetzt = berlinLokalMittag(jetzt) || jetzt; const week = aktuelleWoche(data, jetzt);   // clé AN : la semaine lundi–dimanche de Berlin
  const heute = isoDay(jetzt);
  const montag = (() => { const d = new Date(jetzt); d.setHours(12, 0, 0, 0); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return d; })();
  const eins = week && name ? weekEinsaetze(week).filter((e) => meineSchicht(e, name, maId) && schichtFindetStatt(e)) : [];
  // R-MA1 (19.12, clé ma:sicht_nur_ich_1219, AUS = rien) : une case à SON nom sans maId (ou un compte sans maId) n'est pas attribuable —
  // la semaine n'est pas lue : chaque jour le porte (`ohneId`), WocheKarte dit « nicht gelesen », jamais « 0 Schichten / frei ».
  const ohneId = nurIchAn() && week && name ? weekEinsaetze(week).some((e) => e && gleicherName(e.name, name) && schichtFindetStatt(e) && (!clean(e.maId || "") || !clean(maId || ""))) : false;
  return WT.map((kurz, i) => {
    const d = new Date(montag); d.setDate(montag.getDate() + i);
    const iso = isoDay(d);
    const drin = week ? eins.filter((e) => { if (berlin) return schichtTagBerlin(week.monday, e.tag) === iso; const x = dayDate(week.monday, e.tag); return x && isoDay(x) === iso; }) : [];
    return { tag: iso, idx: i, kurz, nr: d.getDate(), heute: iso === heute, weekTag: week ? week.tag : null,
      schichten: drin.map((e) => ({ block: e.block, tag: e.tag, baustelle: e.baustelle, von: e.von || "", ...(zaehltImKopf(e, week, nun) ? {} : { zaehlt: false }) })), ...(ohneId ? { ohneId: true } : {}) };
  });
}

/** Les trois groupes de la maquette ; `g` = 0 Dringend, 1 Heute & morgen, 2 Später. */
export const AUFGABEN_GRUPPEN = Object.freeze([
  Object.freeze({ g: 0, wort: "Dringend", ton: "u" }),
  Object.freeze({ g: 1, wort: "Heute & morgen", ton: "" }),
  Object.freeze({ g: 2, wort: "Später", ton: "" }),
]);

export function aufgabenGruppieren(liste = []) {
  return AUFGABEN_GRUPPEN.map((G) => ({ ...G, liste: (liste || []).filter((t) => t && (t.g ?? 1) === G.g) }))
    .filter((G) => G.liste.length);
}

/** L'anneau x/n : erledigt sur (erledigt + offen), en pour cent. */
export function aufgabenRing(offen = 0, erledigt = 0) {
  const n = (Number(offen) || 0) + (Number(erledigt) || 0);
  return { erledigt: Number(erledigt) || 0, gesamt: n, prozent: n ? Math.round(((Number(erledigt) || 0) / n) * 100) : 100 };
}

/** Disponibilité (M2, option c, A 10:54Z) : « pflegen » tant qu'UNE des trois semaines calendaires à venir (lundi–dimanche,
 *  la semaine en cours comptée à partir d'aujourd'hui) n'a aucun jour posé. La palette montre la rangée « Verfügbarkeit
 *  pflegen · kein Termin » dans les quatre moments de Heute, alors que le Profil (seed c1) a posé 18, 21 et 22.11 — tous
 *  dans la même semaine : quelques jours posés ne disent pas que les trois semaines sont tenues. Les trois semaines
 *  ont chacune au moins un jour → plus rien à pflegen. */
export function verfuegbarkeitOffen(verf, maId, jetzt = new Date(), wochen = 3) {
  if (!maId) return false;
  const mine = verf && verf[maId];
  if (!mine || typeof mine !== "object") return true;
  const t0 = new Date(jetzt); t0.setHours(12, 0, 0, 0);
  const mo = new Date(t0); mo.setDate(t0.getDate() - ((t0.getDay() + 6) % 7));
  for (let w = 0; w < wochen; w++) {
    let gepflegt = false;
    for (let i = 0; i < 7 && !gepflegt; i++) {
      const d = new Date(mo); d.setDate(mo.getDate() + w * 7 + i);
      if (d >= t0 && mine[isoDay(d)]) gepflegt = true;
    }
    if (!gepflegt) return true;
  }
  return false;
}

/** Ses Fahrgemeinschaften qui attendent son « Ich komme » (aujourd'hui et ensuite). */
export function fgOffen(fgListe, { maId = "", name = "", heuteIso = "" } = {}) {
  const clean = (s) => String(s || "").trim().toLowerCase();
  const ich = (x) => x && ((maId && x.maId === maId) || (!!clean(name) && clean(x.name) === clean(name)));   // rev-maheute 2 : un nom vide n'est personne
  const key = maId || clean(name);
  return (fgListe || []).filter((f) => f && (f.status === "Bestätigt" || f.status === "Problem") && String(f.datum || "") >= heuteIso
    && (ich(f.fahrer) || (f.mitfahrer || []).some(ich))   // MA-1 24.12 : au conducteur aussi, comme le 22.12. ; il répond maintenant dans son Profil (ProfilMaquette)
    && !(f.empfangen || {})[key]
    && !Object.entries(f.absagen || {}).some(([k]) => k === maId || k === clean(name)))
    .sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
}

/** Les trois derniers messages qui lui sont adressés (fil Disposition). */
export function neuInTeam(msgs, maId, max = 3) {
  return (msgs || []).filter((m) => m && m.maId === maId && m.from === "dispo")
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || ""))).slice(0, max);
}

/** Le jour de semaine et la KW de l'en-tête (« Mo., 09.11.2026 · KW 46 »). */
export function kopfDatum(jetzt = new Date()) {
  const d = new Date(jetzt);
  const t = d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const wd = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - wd);
  const kw = Math.ceil(((x - Date.UTC(x.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
  return `${t} · KW ${kw}`;
}

/** Les lignes compactes : chacune mène à sa section de la Mappe (le « panneau »). */
export function alleszurSchichtZeilen(ms, { chatUngelesen = 0 } = {}) {
  if (!ms || !ms.einsatz) return [];
  const e = ms.einsatz;
  const liste = (x) => (x && Array.isArray(x.liste) ? x.liste : []);
  const kontakte = liste(ms.kontakte), hinweise = liste(ms.hinweise), doks = liste(ms.dokumente);
  const zuUnterschreiben = doks.filter((d) => d && Array.isArray(d.fuerMich) && d.fuerMich.length > 0 && d.offen > 0).length;
  const mat = ms.material || {};
  const erwartet = Array.isArray(mat.erwartet) ? mat.erwartet.length : 0;
  return [
    { k: "kontakte", ic: "👥", t: "Kontakte", s: kontakte.map((k) => k.name || k.rolle).filter(Boolean).slice(0, 3).join(" · ") || "—", n: kontakte.length, ziel: "sakra-mappe-kontakt" },
    { k: "hinweise", ic: "ℹ️", t: "Hinweise", s: hinweise.map((h) => h.text || h.titel).filter(Boolean).slice(0, 2).join(" · ") || "—", n: hinweise.length, ziel: "sakra-mappe-hinweis" },
    { k: "massnahme", ic: "🏗", t: "Arbeit & Sicherung", s: [e.kunde, e.anr ? "A-Nr. " + e.anr : "", e.funktion].filter(Boolean).join(" · ") || "—", n: 0, ziel: "sakra-mappe-fakten" },
    { k: "dokumente", ic: "📄", t: "Dokumente", s: doks.map((d) => d.wort || d.titel).filter(Boolean).slice(0, 4).join(", ") || "—", n: zuUnterschreiben || doks.length, dringend: zuUnterschreiben > 0, ziel: "sakra-mappe-dokument" },
    { k: "material", ic: "📦", t: "Material", s: erwartet ? `${erwartet} ${erwartet === 1 ? "Position" : "Positionen"}` : "—", n: erwartet, ziel: "sakra-mappe-material-erwartet" },
    { k: "chat", ic: "💬", t: "Schicht-Chat " + (e.baustelle || ""), s: "in Team", n: chatUngelesen, dringend: chatUngelesen > 0, ziel: null },
  ];
}

/** La Fahrgemeinschaft de CETTE Schicht (même jour, même Baustelle si elle est dite), et sa réponse. */
export function fgDerSchicht(fgListe, { maId = "", name = "", datum = "", baustelle = "" } = {}) {
  const clean = (s) => String(s || "").trim().toLowerCase();
  const nurId = nurIchAn();   // I157c (retour I156) : AN, la Fahrgemeinschaft est à moi par mon maId seul (jamais par le nom de l'homonyme)
  const ich = (x) => x && (nurId ? meineId(x.maId, maId) : ((maId && x.maId === maId) || (name && clean(x.name) === clean(name))));
  const key = nurId ? String(maId || "").trim() : maId || clean(name);
  const L = (fgListe || []).filter((f) => f && String(f.datum || "") === datum && (f.status === "Bestätigt" || f.status === "Problem")
    && (ich(f.fahrer) || (f.mitfahrer || []).some(ich)));
  const fg = L.find((f) => !baustelle || !f.baustelle || clean(f.baustelle) === clean(baustelle)) || L[0] || null;
  if (!fg) return null;
  const eigen = (m) => Object.entries(m || {}).some(([k]) => k === maId || (!nurId && k === clean(name)));
  return { fg, binFahrer: !!ich(fg.fahrer), zugesagt: !!(fg.empfangen || {})[key], abgesagt: eigen(fg.absagen) };
}

/** La Schicht que le héros montre quand il y en a plusieurs le même jour :
 *  celle qui LÂUFT, sinon la PROCHAINE, sinon la dernière finie. */
export function heuteHauptSchicht(heute = [], jetzt = new Date()) {
  if (!heute || !heute.length) return null;
  const mit = heute.map((s) => ({ s, p: schichtPhase(s, jetzt) }));
  const l = mit.find((x) => x.p.phase === "laeuft"); if (l) return l.s;
  const v = mit.find((x) => x.p.phase === "vor"); if (v) return v.s;
  return mit[mit.length - 1].s;
}

/** « Neu in Team » mêlé (maquette v22) : Disposition, fils de SES Baustellen et
 *  ses fils d'Abteilung — le dernier mot de chaque fil, du plus récent au plus
 *  ancien, sans ses propres messages. Lecture seule : rien n'est marqué lu. */
// FIX-HEUTE (A 18:02Z) : « neu » = déjà arrivé — un message daté après `jetzt` n'est pas encore là (dk-heute.png,
// lun. 06:40 : le fil BS-014 montre le dernier message d'avant, pas celui de 06:58). Sans `jetzt` : rien n'est filtré.
const schonDa = (ts, jetzt) => { if (!ts || jetzt == null) return true; const t = new Date(ts).getTime(); return !Number.isFinite(t) || t <= new Date(jetzt).getTime(); };
export function neuInTeamGemischt({ dispoMsgs = [], maId = "", michId = null, name = "", baustellen = [], abteilungen = [], privat = [], max = 3, jetzt = null } = {}) {
  // « mine » comme l'écran Team (MaChatSchichten:598) : vonId d'abord, sinon le nom
  const mein = (m) => (m.vonId ? m.vonId === michId : (!!name && m.vonName === name));
  const out = [];
  for (const m of (dispoMsgs || [])) if (m && m.maId === maId && m.from === "dispo" && schonDa(m.ts, jetzt))
    out.push({ id: "d-" + m.id, art: "dispo", wer: "Disposition", wo: "", text: m.text || "", ts: m.ts || "", ziel: { art: "dispo" } });
  for (const b of (baustellen || [])) {
    const L = (b && Array.isArray(b.messages) ? b.messages : []).filter((m) => m && !m.geloescht && !mein(m) && schonDa(m.ts, jetzt));
    const m = L[L.length - 1];
    if (m) out.push({ id: "b-" + b.konvId + "-" + (m.id || m.ts), art: "baustelle", wer: m.vonName || m.vonRolle || "Team", wo: b.baustelle || "",
      text: String(m.text || "").slice(0, 160), ts: m.ts || "", ziel: { art: "baustelle", konvId: b.konvId } });
  }
  for (const f of (abteilungen || [])) if (f && f.letzteTs && !f.archiviert && f.vomBuero && schonDa(f.letzteTs, jetzt))
    out.push({ id: "a-" + f.konvId, art: "abteilung", wer: f.letzterVon || (f.abteilung && f.abteilung.label) || "Abteilung",
      wo: (f.abteilung && (f.abteilung.label || f.abteilung.name)) || "", text: f.letzterText || "", ts: f.letzteTs, ziel: { art: "abteilung", konvId: f.konvId } });
  // A5 (23.12) : le dernier mot d'un collègue dans un fil privé (pas le mien)
  for (const f of (privat || [])) if (f && f.letzteTs && f.letzterVon !== name && schonDa(f.letzteTs, jetzt))
    out.push({ id: "p-" + f.konvId, art: "direkt", wer: f.letzterVon || f.partner, wo: "Privat", text: f.letzterText || "", ts: f.letzteTs, ziel: { art: "direkt", konvId: f.konvId, von: f.partner } });
  return out.sort((a, b) => String(b.ts).localeCompare(String(a.ts))).slice(0, max);
}

/** « Heute frei » : combien de choses ont leur Frist AUJOURD'HUI (ou sont déjà en retard).
 *  Mêmes sources que la liste à faire et que Für dich, aucune règle d'échéance recopiée :
 *   · liste à faire : groupe Dringend (g 0 : überfällig, in der App, vor Beginn…) ou `heute` posé par la source ;
 *   · Für dich (cartes de fuerDichAnsicht + Frist du serveur) : überfällig, ou Frist aujourd'hui (jour de Berlin).
 *  `fuerDich === null` = Für dich illisible (démo, hors ligne) : sans rien de daté côté liste, on rend null
 *  (« on ne sait pas »), jamais 0 — la page ne dit alors pas « Nichts mit Frist heute ». Idem si `gelesen` est faux. */
const berlinTag = (d) => { const x = new Date(d); return isNaN(x) ? null : x.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); };
export function fristHeuteZahl({ aufgaben = [], fuerDich = [], gelesen = true, jetzt = new Date() } = {}) {
  const a = (Array.isArray(aufgaben) ? aufgaben : []).filter((z) => z && (z.g === 0 || z.heute === true)).length;
  // Une source pas encore lue (Für dich illisible ou en vue empruntée ; Mappe, LN, FG, Kraftstoff : `gelesen` faux)
  // = on ne sait pas : n si du daté est déjà là, sinon null — jamais 0.
  if (fuerDich === null || gelesen === false) return a > 0 ? a : null;
  // « heute » STRICT (décision A, 08.11) : überfällig, ou la Frist tombe AUJOURD'HUI (jour de Berlin, comme le serveur).
  // « dringend » (< 6 h) ne suffit pas : après 18:00, une Frist de demain à l'aube l'est aussi. Sans `frist` : l'étiquette « heute HH:MM ».
  const heuteTag = berlinTag(jetzt);
  const f = (Array.isArray(fuerDich) ? fuerDich : []).filter((k) => k && (k.ueberfaellig
    || (k.frist ? berlinTag(k.frist) === heuteTag : /^heute\b/i.test(String(k.etikett || ""))))).length;
  return a + f;
}
