// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — L'UNTERKUNFT, KALENDERWOCHE PAR
//  KALENDERWOCHE. Pur, sans React : le banc le lit tel quel.
//
//  Inhaber, 30.10 ~22:55 : « dans le module Unterkunft aussi un excellent
//  système de navigation Kalenderwoche par Kalenderwoche ».
//
//  Pour UNE KW : qui dort où (les séjours qui touchent la semaine), la
//  Belegung de chaque maison nuit par nuit (`koepfeAm`, la source unique des
//  têtes, Zuordnungen comprises), les places libres, le besoin tiré du plan
//  (les hommes planifiés dans la semaine, jugés par `maHausStatus`, la même
//  règle que la colonne 🏠 du Wochenplan) et les conflits (maison
//  surbookée, même lit deux fois, même homme dans deux maisons, homme
//  planifié sans lit). Rien n'est écrit ; aucune règle n'est recopiée.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { dayDate, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { adresseZerlegen, baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { kwAus, kwVon, kwMontag, kwGleich } from "../gemeinsam/modulNavigation.js";
import { koepfeAm, belegungenUeberlappen, doppelBelegungen, maHausStatus, zeitraumUeberlappt } from "./logic.js";

/** P039-3 — L'ADRESSE D'UN EINSATZ, UNE SEULE RÈGLE POUR LE MODULE (registre :
 *  « Eine Adresse je Baustelle, für die ganze App ») : l'adresse du Kasten si
 *  elle est COMPLÈTE (PLZ et Ort) ; sinon celle du registre si elle l'est ;
 *  sinon ce qu'on a (Kasten d'abord). Un Treffpunkt libre (« Güterbahnhof
 *  Karlsruhe ») ne cache plus l'adresse complète du registre. */
export function einsatzAdresse(kastenAdr, buch, baustelle) {
  const kasten = clean(kastenAdr);
  const register = clean(baustellenAdresse(buch || {}, baustelle || ""));
  const komplett = (a) => { const z = adresseZerlegen(a); return !!(a && z.plz && z.ort); };
  if (komplett(kasten)) return kasten;
  if (komplett(register)) return register;
  return kasten || register;
}

/** Les sept jours (lundi → dimanche) d'une KW, en « AAAA-MM-JJ ». */
export function kwTage(kw) {
  const m = kwMontag(kw);
  return m ? Array.from({ length: 7 }, (_, i) => berlinTagPlus(m, i)) : [];
}

/** Les statuts d'une maison dans la semaine (filtre « Status »). */
export const KW_HAUS_STATUS = Object.freeze({
  frei: "Plätze frei", voll: "Voll", ueberbelegt: "Überbelegt", leer: "Leer", ohne_plaetze: "Ohne Platzzahl",
});

const ortVon = (adresse) => clean(adresseZerlegen(adresse).ort);

/** Qui est planifié, où et quels jours DANS la KW — la même lecture du plan
 *  que `planEintraege` (UnterkunftBereich) : nom abgerechnet SEUL (hotfix 14.11),
 *  jour annulé (`niemandVorOrt`) ignoré. */
export function planImKw(weeks = [], kw) {
  const je = new Map();
  for (const w of weeks || []) {
    if (!w || !kwGleich(kwVon(w.monday ? new Date(w.monday) : null), kw)) continue;
    for (const b of w.blocks || []) for (let d = 0; d < 7; d++) {
      const titel = clean(b && b.titles && b.titles[d]);
      if (!titel || titel === "—") continue;
      if (niemandVorOrt((b.days && b.days[d] && b.days[d].status) || "")) continue;
      const tag = berlinTag(dayDate(w.monday, d));
      for (const p of b.pers || []) {
        const pd = p && p.perDay && p.perDay[d];
        const name = clean(pd && pd.abgerechnet);   // hotfix 14.11 : abgerechnet als seul, jamais gemeldet
        if (!name || !tag) continue;
        const k = `${titel.toLowerCase()}\u0000${name.toLowerCase()}`;
        const e = je.get(k) || { baustelle: titel, name, tage: [], kastenAdr: clean(b.addr), zeiten: {} };
        if (!e.tage.includes(tag)) e.tage.push(tag);
        // r363.6 (Unterkunft-Bedarf) : die Schichtzeit des Tages, wie der Plan sie trägt — additiv.
        const uhr = clean(b.days && b.days[d] && b.days[d].uhrzeit); if (uhr) e.zeiten[tag] = uhr;
        je.set(k, e);
      }
    }
  }
  return [...je.values()].map((e) => ({ ...e, tage: e.tage.sort() }));
}

/**
 * La semaine de l'Unterkunft.
 * @returns {{ kw, tage, haeuser, schlaefer, bedarf, konflikte, summe }}
 */
export function kwBelegung({ kw, unterkuenfte = [], zuordnungen = [], weeks = [], mitarbeiter = [],
  baustellenAdr = {}, regeln = null } = {}) {
  const k = kwAus(kw) || kwVon(new Date());
  const tage = kwTage(k);
  const von = tage[0], bis = tage[6];
  const fenster = { von, bis };
  const konflikte = [];
  const schlaefer = [];

  const haeuser = (unterkuenfte || []).filter(Boolean).map((u) => {
    const plaetze = +u.plaetze || 0;
    const imKw = ((u.belegungen) || []).filter((b) => b && b.von && belegungenUeberlappen(b, fenster));
    const leute = imKw.map((b) => {
      const ab = b.von > von ? b.von : von;
      const ende = b.bis && b.bis < bis ? b.bis : bis;
      const naechte = tage.filter((t) => t >= ab && t <= ende).length;
      return { name: clean(b.name) || clean(b.maId), maId: clean(b.maId), bett: clean(b.bett), von: b.von, bis: b.bis || "",
        baustelle: clean(b.baustelle) || clean(u.baustelle), naechte, haus: clean(u.name), hausId: u.id };
    }).sort((a, b) => a.name.localeCompare(b.name, "de"));
    const jeNacht = tage.map((t) => koepfeAm(u, t, zuordnungen));
    const belegtMax = Math.max(0, ...jeNacht);
    const status = !plaetze ? "ohne_plaetze" : belegtMax > plaetze ? "ueberbelegt"
      : belegtMax === plaetze ? "voll" : belegtMax === 0 ? "leer" : "frei";
    const eigene = [];
    if (status === "ueberbelegt") {
      const n = jeNacht.findIndex((x) => x > plaetze);
      eigene.push({ art: "ueberbelegt", haus: clean(u.name), tag: tage[n], text: `${clean(u.name)}: ${belegtMax}/${plaetze} belegt` });
    }
    for (let i = 0; i < imKw.length; i++) for (let j = i + 1; j < imKw.length; j++) {
      const a = imKw[i], b = imKw[j];
      if (clean(a.bett) && clean(a.bett).toLowerCase() === clean(b.bett).toLowerCase()
        && zeitraumUeberlappt(a.von, a.bis, b.von, b.bis))
        eigene.push({ art: "bett", haus: clean(u.name), text: `${clean(u.name)} · ${clean(a.bett)}: ${clean(a.name)} und ${clean(b.name)}` });
    }
    konflikte.push(...eigene);
    schlaefer.push(...leute);
    const baustellen = [...new Set([clean(u.baustelle), ...leute.map((x) => x.baustelle),
      ...(zuordnungen || []).filter((z) => z && z.unterkunftId === u.id && !z.beendet && zeitraumUeberlappt(z.von, z.bis, von, bis))
        .map((z) => clean(z.baustelle))].filter(Boolean))];
    return { id: u.id, name: clean(u.name), adresse: clean(u.adresse), ort: ortVon(u.adresse), baustelle: baustellen[0] || "",
      baustellen, plaetze, jeNacht, belegtMax, frei: Math.max(0, plaetze - belegtMax), status, schlaefer: leute,
      konflikte: eigene.length };
  }).sort((a, b) => a.name.localeCompare(b.name, "de"));

  for (const d of doppelBelegungen(unterkuenfte, von, { bis }))
    konflikte.push({ art: "doppelt", name: d.ma, text: `${d.ma}: ${d.orte.join(" und ")}` });

  // Le besoin du plan : un homme planifié dans la semaine, sans lit une nuit
  // où il travaille, et que la règle de la maison juge « fehlt ».
  const startVon = (n) => { const m = (mitarbeiter || []).find((x) => x && gleicherName(x.name, n)); return (m && m.start) || ""; };
  const je = new Map();
  for (const p of planImKw(weeks, k)) {
    const adr = einsatzAdresse(p.kastenAdr, baustellenAdr, p.baustelle);
    const ohneTage = [], st = new Set();
    for (const t of p.tage) {
      const s = maHausStatus({ maStart: startVon(p.name), baustellenAdr: adr, unterkuenfte, maIdOderName: p.name,
        datum: t, baustelle: p.baustelle, regeln }).stufe;
      st.add(s);
      if (s === "fehlt") ohneTage.push(t);
    }
    const stufe = st.has("fehlt") ? "fehlt" : st.has("pruefung") ? "pruefung"
      : (st.has("vorhanden") || st.has("andere_baustelle")) ? "vorhanden" : "nicht_notwendig";
    const b = je.get(p.baustelle.toLowerCase()) || { baustelle: p.baustelle, ort: ortVon(adr), adresse: adr,
      eingeplant: [], mitBett: [], ohneBett: [], pruefen: [], ohneBedarf: [] };
    b.eingeplant.push(p.name);
    if (stufe === "vorhanden") b.mitBett.push(p.name);
    else if (stufe === "fehlt") { b.ohneBett.push(p.name); konflikte.push({ art: "ohne_bett", name: p.name, text: `${p.name} (${p.baustelle}): kein Bett ${ohneTage.length} Nacht/Nächte` }); }
    else if (stufe === "pruefung") b.pruefen.push(p.name);
    else b.ohneBedarf.push(p.name);
    je.set(p.baustelle.toLowerCase(), b);
  }
  // « nicht_notwendig » (proche, pas de besoin) tombe dans `ohneBedarf` : on ne
  // lui invente ni un lit ni un manque. « pruefung » (adresse manquante) se dit à part.
  const bedarf = [...je.values()].sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de"));

  const summe = {
    haeuser: haeuser.length, plaetze: haeuser.reduce((s, h) => s + h.plaetze, 0),
    belegt: haeuser.reduce((s, h) => s + h.belegtMax, 0), frei: haeuser.reduce((s, h) => s + h.frei, 0),
    schlaefer: schlaefer.length, eingeplant: bedarf.reduce((s, b) => s + b.eingeplant.length, 0),
    ohneBett: bedarf.reduce((s, b) => s + b.ohneBett.length, 0), konflikte: konflikte.length,
  };
  return { kw: k, tage, haeuser, schlaefer, bedarf, konflikte, summe };
}

/** Les champs de la recherche (Person, Unterkunft, Baustelle, Ort) — pour `nav.treffer`. */
export const KW_SUCHFELDER = Object.freeze([
  "name", "ort", "adresse", "baustellen", (h) => (h.schlaefer || []).map((s) => s.name),
]);
/** Les filtres : Baustelle (une des Baustellen de la maison), Unterkunft (id), Status. */
export const KW_PRUEFER = Object.freeze({
  baustelle: (h, w) => (h.baustellen || []).some((b) => b === w),
  unterkunft: (h, w) => String(h.id) === String(w),
  status: (h, w) => (w === "konflikt" ? h.konflikte > 0 : h.status === w),
});
export const BEDARF_SUCHFELDER = Object.freeze(["baustelle", "ort", "adresse", "eingeplant"]);
export const BEDARF_PRUEFER = Object.freeze({
  baustelle: (b, w) => b.baustelle === w,
  unterkunft: () => true,
  status: (b, w) => (w === "konflikt" ? b.ohneBett.length > 0 : true),
});
