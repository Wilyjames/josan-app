// ============================================================
//  JOSAN HANDELN (S2-HANDELN, 23.12.2026, ABNAHME-2 point 3) — QUI REMPLACE QUI : LA LISTE DU PLANUNGSASSISTENT, PAS UNE DEUXIÈME.
//
//  Pour la même Schicht (325 BÜP, Testdorf BÜ), Josan nommait Ida et Sverre (les Wege de la ville, une combinaison sur la semaine), le
//  Planungsassistent Kira, Lasse, Mila et Oda. Ici Josan joue LE calcul du Planungsassistent (wochenLots.js `ersatzLauf`, wochenVorschlag.js
//  `vorschlagLauf`, le même juge, le même ordre choisi par la maison) : mêmes noms, même ordre, mêmes raisons.
//  Ordre : sans obstacle, puis Nachweis manquant ou échu, puis repos et heures ; chaque obstacle est dit. Gesperrt par l'app : jamais proposé.
//  LIRE seulement. Clé `josan:zwilling_eins_1223` (par l'appelant, planspielFassung/josan/kopf.js). Pas lu : null ou { gelesen: false }, jamais une liste vide.
// ============================================================
import { dayDate, isoDay, berlinTag } from "../../lib/dates.js";
import { clean, splitUhrzeit } from "../../lib/format.js";
import { standAusKontext } from "./handelnTausch.js";

const code = (f) => (/^\s*(\d{3})\b/.exec(clean(f)) || [])[1] || clean(f).toLowerCase();
const effektiv = (z) => clean(z && z.abgerechnet) || clean(z && z.gemeldet);
const NICHT = Object.freeze({ gelesen: false });

/** L'ordre des propositions en vigueur dans la maison, le même que le Wochenplan (App.jsx, `baremHeute`). Pas lu : l'ordre ordinaire. */
async function gewichteHeute() {
  const [{ baremRepository }, L] = await Promise.all([import("../einsatzsteuerung/repository.js"), import("../einsatzsteuerung/logic.js")]);
  const a = L.baremAnzeige(await baremRepository.lesen().catch(() => []), berlinTag(new Date()));
  return L.gewichteFuer(a.strategie, a.aktiv && a.aktiv.gewichte);
}
async function werkzeug({ weeks, ctxFuer }) {
  const [S, W, V, { inRuhe }, { richterHolen }, { medizinVorab }, gewichte] = await Promise.all([import("../planenSmart/planung/saetze.js"), import("../../lib/planung/wochenLots.js"), import("../../lib/planung/wochenVorschlag.js"),
    import("../../lib/planung/inRuhe.js"), import("../planenSmart/planung/laden.js"), import("../verwaltung/medizinUrteil.js"), gewichteHeute()]);
  const richter = async (week, d) => { const ctx = ctxFuer(dayDate(week.monday, d)); return richterHolen({ matrix: (ctx && ctx.tuerKontext && ctx.tuerKontext.distanzMatrix) || null, ersatz: standAusKontext(weeks, ctx) }); };
  return { S, W, V, inRuhe, richter, medizinVorab, gewichte };
}
const wochenAb = (weeks, von, bis) => weeks.filter((w) => { const m = w && w.monday && Array.isArray(w.blocks) ? dayDate(w.monday, 0) : null; return m && isoDay(m) <= bis && isoDay(dayDate(w.monday, 6)) >= von; });
/** Une Schicht déjà finie ne se remplace plus. Sans heure lisible, elle compte jusqu'au soir. */
function vorbei(week, s, jetzt) {
  const iso = isoDay(dayDate(week.monday, s.d)), heute = berlinTag(jetzt), t = ((week.blocks[s.bi].days || [])[s.d] || {}).uhrzeit, [von, bis] = splitUhrzeit(t || "");
  if (iso !== heute || !von || !bis || bis <= von) return iso < heute;
  return bis <= jetzt.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
}
const plaetze = (zeile) => (zeile && zeile.vorschlag ? [{ name: zeile.vorschlag, fakten: zeile.fakten }, ...zeile.alternativen] : []);

/**
 * Les places à remplacer et, pour chacune, la liste du Planungsassistent.
 * @param o.welt      { data: { weeks, stammdaten }, ctxFuer } de l'hôte ; sans contexte lu : { gelesen: false }
 * @param o.person    son nom : toutes ses places entre `von` et `bis`
 * @param o.stellen   ou : (week) => [{ bi, pi, d }], des places choisies par l'appelant (occupées ou ouvertes)
 * @returns { gelesen: true, stellen: [{ iso, zeit, baustelle, funktion, ersetzt, personen: [{ name, gut, offen, tun }], keiner }] }
 */
export async function ersatzLesen({ welt = null, person = null, stellen = null, von, bis, jetzt = new Date(), teile = werkzeug } = {}) {
  const data = (welt && welt.data) || {}, weeks = Array.isArray(data.weeks) ? data.weeks : null;
  if (!weeks || !welt || typeof welt.ctxFuer !== "function") return NICHT;
  const T = await teile({ weeks, ctxFuer: welt.ctxFuer }), out = [];
  for (const week of wochenAb(weeks, von, bis)) {
    const l = (stellen ? stellen(week, T.S) : T.S.stellenVon(week, person)).filter((s) => { const iso = isoDay(dayDate(week.monday, s.d)); return iso >= von && iso <= bis && !vorbei(week, s, jetzt); });
    for (const s of l) {
      const b = week.blocks[s.bi], z = b.pers[s.pi].perDay[s.d], ersetzt = effektiv(z), basis = { week, ctxFuer: welt.ctxFuer, gewichte: T.gewichte };
      const r = await T.medizinVorab(async () => { const richter = await T.richter(week, s.d);
        return T.inRuhe(ersetzt ? T.W.ersatzLauf({ ...basis, punkt: { ...s, name: ersetzt, art: "tuer" }, richter }) : T.V.vorschlagLauf({ ...basis, tage: [s.d], richter })); });
      if (!r || !r.gemessen) return NICHT;
      const zeile = ersetzt ? r.zeile : r.zeilen.find((x) => x.bi === s.bi && x.pi === s.pi && x.d === s.d);
      out.push({ iso: isoDay(dayDate(week.monday, s.d)), zeit: clean(((b.days || [])[s.d] || {}).uhrzeit), baustelle: clean((b.titles || [])[s.d]), funktion: clean(z.funktion), ersetzt,
        personen: plaetze(zeile).map((p) => ({ name: p.name, gut: T.V.vorschlagGruende(p.fakten).map((g) => g.text), offen: T.V.zuBestaetigen(p.fakten), tun: !!(p.fakten && p.fakten.machbar && p.fakten.machbar.nachrang) })), keiner: zeile && !zeile.vorschlag ? T.V.offenText(zeile) : "" });
    }
  }
  return { gelesen: true, stellen: out };
}

/** « Wer kann am … die 325 BÜP in Testdorf BÜ übernehmen? » : les places de cette fonction, de ce lieu, de ce jour. Occupées ou ouvertes ; les ouvertes d'abord. */
export const stellenFuer = ({ tag, funktion = "", text }) => (week, S) => {
  const B = S.baustelleIm(text, week), l = [];
  if (!B || B.mehrdeutig) return [];
  for (const bi of B.kaesten) (week.blocks[bi].pers || []).forEach((p, pi) => ((p && p.perDay) || []).forEach((z, d) => {
    if (isoDay(dayDate(week.monday, d)) !== tag || !clean(z && z.funktion) || (funktion && code(z.funktion) !== funktion) || clean((week.blocks[bi].titles || [])[d]) !== B.titel) return;
    if (/storniert/i.test(clean(((week.blocks[bi].days || [])[d] || {}).status))) return;
    l.push({ bi, pi, d, frei: !effektiv(z) });
  }));
  return l.some((x) => x.frei) ? l.filter((x) => x.frei) : l;
};
/** Les places OUVERTES des Schichten que la ville nomme (« <Woche>|<Kasten>|<Tag> »). */
export const offeneStellen = (ids) => (week) => ids.flatMap((id) => {
  const [tag, bi, d] = String(id).split("|"), b = tag === String(week.tag) ? week.blocks[+bi] : null;
  return ((b && b.pers) || []).flatMap((p, pi) => { const z = p && p.perDay && p.perDay[+d]; return z && clean(z.funktion) && !effektiv(z) ? [{ bi: +bi, pi, d: +d }] : []; });
});
