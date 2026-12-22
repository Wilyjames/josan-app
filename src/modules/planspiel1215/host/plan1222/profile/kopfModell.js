// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/kopfModell.js — l'ouverture vue par la direction : quatre indicateurs et « Zuerst » (audit du Chef, ch. 3). PUR.
//  AUCUN calcul neuf : on montre côte à côte ce que les autres paquets ont déjà établi.
//   · Rückstand  : stunde/ (summe.verlust, chaque minute une fois, reste nommé) ; l'avenir menacé, à part : ville-chiffres/ (vorUns) ;
//   · Blockade   : alarme grave d'abord, même sans heures ; puis ce qui devient irréversible dans l'heure (ville-chiffres/, zuerst) ; puis
//                  le plus d'heures libérées, entre l'Engpass de stunde/ et le gain d'une seule cause (ville-chiffres/) ;
//   · Dringend   : ville-propagation/ (un incident = un dossier) et le canal d'alarme de motor/ ;
//   · Automatik  : ville-autopilot/ (28 jours) ; des actes, jamais des heures.
//  Pas lu = « nicht gelesen », en cours = « wird gelesen » : jamais un zéro ni un vert.
// ============================================================
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { minuten } from "../stunde/_vertrag.js";
import { std, wannDe, schichtName, schichtZeit } from "../ville-chiffres/zeit.js";
import { ursachenVon } from "../ville-chiffres/distinkt.js";

const TAG_MIN = 1440, KURZ = { unbesetzt: "Nicht besetzt", unbestaetigt: "Nicht bestätigt" };
const wer = (p) => DROLE_LABEL[p] || p || null;
const n = (k, eins, viele) => `${k} ${k === 1 ? eins : viele}`;
const LAEDT = "wird gelesen", FEHLT = "nicht gelesen";
const leer = (id, name, laedt) => ({ id, name, wert: laedt ? LAEDT : FEHLT, neben: null, zustand: "ungelesen", gelesen: false, laedt });

const FRIST_WORT = { ueberfaellig: "Frist überschritten", korrektur: "Korrektur nötig", verloren: "als ausgefallen festgestellt", wartet: "Antwort steht noch aus, Frist läuft", zu_pruefen: "noch zu prüfen" };
/** Où en est la Schicht au maillon où son heure manque : délai passé, réponse attendue ou perte constatée ne sont pas la même chose. */
function lageVon(s, M) {
  if (!s.besetzt) return "Posten nicht besetzt";
  const f = M && M.fristen.find((x) => x.nr === s.verlorenAn); if (!f) return null;
  const k = Object.keys(FRIST_WORT).find((y) => f[y].liste.some((x) => x.s.id === s.id));
  return k ? FRIST_WORT[k] : null;
}
const gruppe = (l, key, wort) => { const m = new Map(); for (const x of l) { const k = key(x); if (!m.has(k)) m.set(k, { id: k, name: wort(x), minuten: 0, schichten: 0 }); const g = m.get(k); g.minuten += x.minuten; g.schichten += 1; } return [...m.values()].sort((a, b) => b.minuten - a.minuten || String(a.name).localeCompare(String(b.name), "de")); };
const rest = (a) => ((a && a.gruende) || []).map((g) => ({ name: g.text, minuten: minuten(g.stunden) })).filter((g) => g.minuten);

export function rueckstand(stand, M) {
  const S = stand && stand.summe; if (!S || S.verlust == null) return null;
  const l = stand.schichten.filter((s) => s.gezaehlt !== false && s.verlorenAn != null).map((s) => { const u = ursachenVon(s), g = stand.glieder[s.verlorenAn - 1];
    return { id: s.id, s, minuten: minuten(s.stunden), name: schichtName(s), glied: g.label, ursache: u.length ? u[0].ursache : `noch nicht „${g.label}“`, wer: wer(u.length ? u[0].profil : g.profil), lage: lageVon(s, M) }; })
    .sort((a, b) => b.minuten - a.minuten || a.name.localeCompare(b.name, "de"));
  return { minuten: minuten(S.verlust), fenster: stand.fenster ? stand.fenster.text : null, offen: minuten(S.offen),
    projekte: stand.projekte.filter((p) => minuten(p.verlustStunden)).map((p) => ({ id: p.id, name: p.name, minuten: minuten(p.verlustStunden) })).sort((a, b) => b.minuten - a.minuten), projektRest: rest(S.projekte),
    ursachen: gruppe(l, (x) => x.ursache, (x) => x.ursache), schichten: l, schichtRest: rest(S.schichten),
    vorUns: M ? M.vorUns.minuten : null, vorUnsNichtGelesen: M ? M.vorUns.nichtGelesen : [] };
}

/** Un seul obstacle : { art, id (lieu), titel, minuten | null, profil, regel, schichten[] } ; null = pas lu ; { art: "keine" } = rien. */
export function blockade(stand, M, alarm = null) {
  if (alarm && alarm.akut) { const a = alarm.meldungen.find((x) => x.akut); return { art: "alarm", ort: null, titel: a.titel, minuten: null, wer: wer("chefin"), warum: "Eine Gefahr für Menschen steht immer vorn, auch ohne Stunden.", beleg: `${a.ort}${a.zeitText ? `, ${a.zeitText}` : ""}`, schichten: [], regeln: [] }; }
  if (!stand || !M) return null;
  const zeilen = (ids) => { const m = new Set(ids); return stand.schichten.filter((s) => m.has(s.id)).map((s) => ({ id: s.id, s, name: schichtName(s), minuten: minuten(s.stunden) })); };
  const erst = M.zuerst.find((x) => x.art === "team" && /unumkehrbar/.test(x.regel));
  const U = M.vorUns.ursachen, eng = stand.engpass;
  const ausU = (u, warum, ids = u.schichten) => { const b = stand.bedingungen.find((x) => x.key === u.key); return { art: "ursache", ort: b ? `bed.${u.key}` : u.key === "unbesetzt" ? "g2" : "g3", titel: u.ursache, kurz: b ? b.label : KURZ[u.key] || u.ursache, minuten: u.minuten, ursache: u.key, wer: wer(u.profil), warum, beleg: b && b.messung.istQuelle ? b.messung.istQuelle : "Wochenplan", schichten: zeilen(ids), regeln: [] }; };
  if (erst) { const s = erst.team.erste, u = ursachenVon(s)[0], voll = U.find((x) => x.key === u.key); return { ...ausU({ ...voll, minuten: erst.team.minuten }, `Beginn ${wannDe(erst.team.beginn)}: danach ist es nicht mehr zu retten.`, stand.schichten.filter((x) => x.baustelle === s.baustelle && x.datum === s.datum && ursachenVon(x).length).map((x) => x.id)), sofort: true }; }
  const best = [...U].sort((a, b) => b.gewinn - a.gewinn)[0] || null, engMin = eng ? minuten(eng.stunden) : 0;
  if (best && best.gewinn > engMin) return ausU(best, best.gewinn > best.minuten ? `Ist das gelöst, können ${std(best.gewinn)} wieder laufen: ${std(best.minuten)} direkt, der Rest im selben Team. Mehr bringt kein anderes Hindernis.` : `Ist das gelöst, sind ${std(best.gewinn)} zurück. Mehr bringt kein anderes Hindernis.`);
  if (eng) { const g = stand.glieder[eng.nr - 1]; return { art: "glied", nr: eng.nr, ort: `g${eng.nr}`, titel: eng.label, minuten: engMin, wer: wer(eng.profil), warum: `${eng.satz}.`.replace(/\.\.$/, "."), beleg: g.messung.istQuelle, belegZeit: g.messung.istZeit, schichten: zeilen(stand.schichten.filter((s) => s.gezaehlt !== false && s.verlorenAn === eng.nr).map((s) => s.id)), regeln: (eng.ursachen || []).map((u) => u.regel) }; }
  if (best) return ausU(best, "Eine Lösung allein bringt noch keine Stunde zurück: Es fehlt noch etwas anderes.");
  return stand.summe && stand.summe.verlust != null && !M.vorUns.nichtGelesen.length ? { art: "keine", schichten: [], regeln: [] } : null;
}

/** Rouge : échéance passée ou dans les 24 heures ; orange : plus tard, ou sans échéance lue. Un incident = une ligne, quel que soit le nombre de métiers. */
export function dringend(vorfaelle, alarm, jetzt) {
  const V = vorfaelle && vorfaelle.stand, a = alarm && Array.isArray(alarm.meldungen) ? alarm.meldungen.filter((x) => x.akut) : [];
  if (!V && !a.length) return null;
  const l = [...a.map((x) => ({ id: x.id, alarm: true, rot: true, titel: x.titel, wo: x.ort, frist: null, fristText: "sofort", minuten: null, einsaetze: 0, profile: [] })),
    ...((V && V.vorgaenge) || []).filter((v) => !v.vorbei && !v.zu).map((v) => ({ id: v.id, alarm: false, rot: !!v.prioritaet || (v.frist != null && v.frist - jetzt <= TAG_MIN), titel: v.titel, wo: v.wo, frist: v.frist, fristText: v.fristText || "ohne gelesene Frist", minuten: v.minuten, einsaetze: v.offen || 0, folge: v.folge,
      profile: v.profile.map((p) => p.name), handelt: (v.profile.find((p) => p.rolle === "handelt") || {}).name || null }))]
    .sort((x, y) => y.alarm - x.alarm || y.rot - x.rot || (x.frist ?? Infinity) - (y.frist ?? Infinity) || (y.minuten || 0) - (x.minuten || 0));
  const fehlt = [...(!V ? ["Vorfälle"] : vorfaelle.fehlt || []), ...(V && vorfaelle.fakten === false ? ["Meldungen des Servers"] : []), ...((alarm && alarm.nichtGelesen) || []).map((x) => x.text)];
  return { liste: l, rot: l.filter((x) => x.rot).length, orange: l.filter((x) => !x.rot).length, fehlt };
}

/** Un seul chantier, son délai, ses heures : la réponse en dix secondes. */
export function zuerstVon(stand, M, D, fehlt = []) {
  if (!stand || !M) return null;
  const je = new Map();
  for (const t of M.vorUns.teams) { const k = t.baustelle || "Baustelle fehlt"; if (!je.has(k)) je.set(k, { name: k, minuten: 0, beginn: t.beginn, teams: [] }); const x = je.get(k); x.minuten += t.minuten; x.beginn = Math.min(x.beginn, t.beginn); x.teams.push(t); }
  const l = [...je.values()].sort((a, b) => (b.beginn - M.jetzt <= 60) - (a.beginn - M.jetzt <= 60) || b.minuten - a.minuten || a.beginn - b.beginn);
  if (l.length) return { art: "bedroht", name: l[0].name, minuten: l[0].minuten, frist: wannDe(l[0].beginn), text: `Frist ${wannDe(l[0].beginn)}`, stundenText: `${std(l[0].minuten)} bedroht`, weitere: l.length - 1, fehlt: [...M.vorUns.nichtGelesen, ...fehlt], vorlaeufig: fehlt.length > 0,
    schichten: M.vorUns.schichten.filter((x) => (x.s.baustelle || "Baustelle fehlt") === l[0].name).map((x) => ({ id: x.s.id, s: x.s, name: schichtName(x.s), minuten: minuten(x.s.stunden), beginn: (schichtZeit(x.s) || {}).beginn, ursachen: x.ursachen.map((u) => `${u.ursache} (${wer(u.profil)})`) })) };
  if (D && D.projekte.length) return { art: "rueckstand", name: D.projekte[0].name, minuten: D.projekte[0].minuten, frist: null, text: "schon fällig", stundenText: `${std(D.projekte[0].minuten)} im Rückstand`, weitere: D.projekte.length - 1, schichten: [] };
  return { art: "nichts", fehlt: [...M.vorUns.nichtGelesen, ...fehlt] };
}

/** `automatik` = zahl de ville-autopilot/modell.js ; `laedt` : { stand, vorfaelle, automatik } vrais tant que la première lecture court. */
export function kopfModell({ stand = null, M = null, alarm = null, vorfaelle = null, automatik = null, laedt = {}, fehlt = [], jetzt }) {
  const D = rueckstand(stand, M), B = blockade(stand, M, alarm), V = dringend(vorfaelle, alarm, jetzt), A = automatik, Z = zuerstVon(stand, M, D, fehlt);
  const dazu = D && D.vorUns ? `dazu ${std(D.vorUns)} bedroht` : D ? D.fenster : null;
  const naechste = V && V.liste.find((x) => x.frist != null && x.frist > jetzt);
  const kacheln = [
    D ? { id: "rueckstand", name: "Rückstand", wert: std(D.minuten), neben: dazu, zustand: D.minuten ? "spaet" : "ok", gelesen: true } : leer("rueckstand", "Rückstand", laedt.stand),
    !B ? leer("blockade", "Blockade", laedt.stand) : B.art === "keine" ? { id: "blockade", name: "Blockade", wert: "keine", neben: null, zustand: "ok", gelesen: true }
      : { id: "blockade", name: "Blockade", wert: B.kurz || B.titel, neben: B.minuten == null ? "sofort handeln" : `${std(B.minuten)} ${B.art === "glied" ? "zu wenig" : "hängen daran"}`, zustand: "blockiert", gelesen: true },
    V ? { id: "dringend", name: "Dringend", wert: V.liste.length ? n(V.liste.length, "Vorfall", "Vorfälle") : V.fehlt.length ? FEHLT : "nichts", neben: V.liste.length ? naechste ? `bis ${wannDe(naechste.frist)}` : `${V.rot} rot, ${V.orange} orange` : null, 
      zustand: V.rot ? "blockiert" : V.liste.length ? "spaet" : V.fehlt.length ? "ungelesen" : "ok", gelesen: V.liste.length > 0 || !V.fehlt.length } : leer("dringend", "Dringend", laedt.vorfaelle),
    A ? { id: "automatik", name: "Automatik", wert: n(A.getan, "Aktion", "Aktionen"), neben: A.fehler ? `${A.fehler} blockiert` : A.wartet ? `${A.wartet} ${A.wartet === 1 ? "wartet" : "warten"}` : "in 28 Tagen", zustand: A.fehler ? "blockiert" : A.wartet ? "spaet" : A.getan ? "ok" : "neutral", gelesen: true } : leer("automatik", "Automatik", laedt.automatik),
  ];
  return { zuerst: Z, laedt: !!laedt.stand, kacheln, rueckstand: D, blockade: B, dringend: V, automatik: A };
}
