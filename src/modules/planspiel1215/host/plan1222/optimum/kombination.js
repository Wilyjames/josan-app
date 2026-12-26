// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM · P1 — LA MEILLEURE COMBINAISON : Ersatz + Fahrt + Unterkunft + Fahrzeug, choisis ENSEMBLE
//  (konzept/1-KONZEPT.md §6 « Deux ou trois options classées par heures débloquées pour toute la chaîne, avec leurs effets
//  croisés » et §7 n° 8). Signature et formes : _vertrag.js. PUR : ni réseau, ni horloge, ni écriture.
//
//  QUI JUGE. Rien n'est jugé une seconde fois : la personne (qualification, Sperre, Verfügbarkeit, repos de 11 Std., déjà
//  inscrite ailleurs) par v2/personal/motor.js ; le véhicule et le conducteur par v2/ressourcen/fahrzeug.js ; le lit par
//  v2/ressourcen/betten.js ; le matériel par v2/ressourcen/material.js. S'y ajoute la limite des 60 Std. par semaine du
//  Planungsassistent (planung/wochenVorschlag.js#WOCHE_MAX_MINUTEN, égalité prouvée par le banc). Ce fichier choisit.
//  Chaque option rendue est ensuite REJOUÉE dans gesamtPruefen : son état est celui du juge commun.
//
//  CE QUI NE BOUGE PAS : toute Einteilung du plan, sauf celles des Schichten nommées dans `opt.beweglich` (non confirmées).
//  Une équipe est indivisible (sauf `teilbar`) : ses heures ne se débloquent que si elle est complète, conduite et transportée.
// ============================================================
import { personalPruefen, RUHE_STANDARD } from "../../../../v2/personal/motor.js";
import { fahrzeugEignung, fahrerStand, FZ_TEXT } from "../../../../v2/ressourcen/fahrzeug.js";
import { bettenPruefen } from "../../../../v2/ressourcen/betten.js";
import { materialPruefen } from "../../../../v2/ressourcen/material.js";
import { arbzgArbeitsMinuten } from "../../../../../lib/pauseRegel.js";
import { gesamtPruefen } from "../../../../v2/szenario/gesamt.js";
import { ueberlappt, istSegment, stundenText, tagVon, berlinTeile, isoWoche, ohne, tageZwischen } from "../../../../v2/kern/zeit.js";
import { zuNah, TAG_HOECHSTENS } from "../../../../v2/personal/ruhe1225.js";
import { besteK, verbinden, V, NULL_V, vergleich } from "./suche.js";
import { stoerungLesen, stoerungAnwenden, optionAnwenden, faelltAus, liste, txt, gleich, netto, verlustBei, verlassen } from "./weltStoerung.js";
import { KRITERIEN } from "./_vertrag.js"; import { preisLeser } from "./preise.js";
import { ohneFunktionFiltern } from "../simkern/ohneFunktion1225.js";

export { optionAnwenden, stoerungAnwenden, KRITERIEN };

export const REGELN = Object.freeze({
  wocheMaxMinuten: 3600,          // planung/wochenVorschlag.js#WOCHE_MAX_MINUTEN
  pendelnMaxMinuten: 180,         // unterkunft/entscheidung.js#ENTSCHEIDUNG_PARAMETER_STANDARD.kandidatAbMinuten
  pendelnMaxKm: 400,              // … .kandidatAbKm
});
export const GRENZE_KNOTEN = 50000;
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const std = stundenText;

/** Les minutes de travail d'une durée brute (Pause déduite). */
export const arbeitsMinuten = arbzgArbeitsMinuten;
const dauer = (s) => s.bis - s.von;
const plaetzeVon = (e) => liste(e.posten).reduce((n, p) => n + Math.max(0, Math.trunc(Number(p && p.anzahl)) || 0), 0);
export const uhr = (m) => berlinTeile(m).uhr;

const TEXT = {
  AUSFALL: "Eine eingeteilte Person fällt aus",
  FAHRZEUG_WEG: "Das zugeordnete Fahrzeug fällt aus",
  FAHRER_WEG: "Der Fahrer der Fahrgemeinschaft fällt aus",
  BETT_WEG: "Die Unterkunft des Teams fällt weg",
  FAHRER_OHNE_SCHEIN: "Der Fahrer des Teams hat keinen gültigen Führerschein mehr",
  FAHRZEUG_OFFEN: "Kein nutzbares Fahrzeug oder kein zulässiger Fahrer im Team",
  SCHON_OFFEN: "Ein Posten war schon offen",
  WOCHE: "käme über 60 Std. in dieser Woche",
  TAG: "käme über 10 Std. an diesem Tag",
  FEST: "bleibt bei der eigenen Schicht (eingeteilt)",
  RUHE: "zu wenig Ruhe zur eigenen Schicht",
  ZU_SPAET: "käme erst nach dem Ende der Schicht an",
  AUSGEFALLEN: "fällt selbst aus",
  VORBEI: "Die Schicht ist schon vorbei",
  MATERIAL: "Material fehlt: ohne Material wird die Schicht auch mit Ersatz nicht frei",
  KEIN_KANDIDAT: "Für diese Funktion ist niemand zulässig",
  KEIN_FAHRZEUG: "Kein zulässiges Fahrzeug oder kein zulässiger Fahrer",
  KNAPP: "Alle zulässigen Personen oder Fahrzeuge werden für andere Schichten gebraucht",
};

/** La Fahrzeit d'une personne vers une Baustelle, telle que l'appelant l'a lue ; null = non lue. */
function wegLeser(wege) {
  if (typeof wege === "function") return (id, e) => { const w = wege(id, e); return w && w.minuten != null && Number.isFinite(Number(w.minuten)) ? w : null; };
  const m = new Map(liste(wege).filter((w) => w && w.minuten != null && Number.isFinite(Number(w.minuten))).map((w) => [`${w.personId}|${txt(w.baustelle).toLowerCase()}`, w]));
  return (id, e) => m.get(`${id}|${txt(e.baustelle).toLowerCase()}`) || null;
}
/** Le permis d'une personne : l'appelant, sinon ce que le monde en dit, sinon « unbekannt ». */
function scheinLeser(welt, quelle) {
  const m = new Map();
  for (const r of liste(welt.personal && welt.personal.ressourcen)) if (r && r.eigenschaften && r.eigenschaften.fuehrerschein) m.set(r.id, r.eigenschaften.fuehrerschein);
  for (const e of liste(welt.engagements)) for (const f of liste(e && e.fahrzeug && e.fahrzeug.fahrer)) if (f && f.personId) m.set(f.personId, f.fuehrerschein);
  return (id) => (typeof quelle === "function" ? quelle(id) : quelle && quelle[id]) || m.get(id) || "unbekannt";
}

/** Le jugement du personnel pour quelques Schichten : le reste du plan est figé (aucune recherche : grenzeKnoten 0). */
function personalUrteil(welt, engagements) {
  const p = welt.personal || {};
  const r = personalPruefen({ ...p, bedarfe: engagements.map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: e.segment, posten: e.posten, ...(e.teilbar === true ? { teilbar: true } : {}) })), grenzeKnoten: 0, schnell: true });
  const je = new Map(), passend = ohneFunktionFiltern(p.ressourcen, engagements);
  for (const v of r.verdikte) {
    const nr = new Map();
    je.set(v.engagementId, v.detail.teams.flatMap((t) => t.posten).map((x) => {
      const n = (nr.get(x.funktion) || 0) + 1; nr.set(x.funktion, n);
      return { platz: `${x.funktion}#${n}`, funktion: x.funktion, personId: x.fest ? x.ressourceId : null, sicher: x.sicher, kandidaten: passend(v.engagementId, x.funktion, x.kandidaten) };
    }));
  }
  return je;
}

/** Des groupes de Schichten qui se gênent toutes entre elles (même moment ou repos trop court) : la base du couplage. */
function gleichzeitigVon(ruhe) {
  return (E) => {
    const idx = E.map((_, i) => i).sort((a, b) => E[a].segment.von - E[b].segment.von);
    const out = [];
    for (const i of idx) {
      const g = out.find((l) => l.every((j) => stoeren(E[i].segment, E[j].segment, ruhe)));
      if (g) g.push(i); else out.push([i]);
    }
    return out.filter((g) => g.length > 1);
  };
}
const stoeren = zuNah;
const WOCHEN = new Map();                                         // « 2026-12-21 » → sa semaine : un calendrier ne change pas
const wocheVonTag = (t) => { let k = WOCHEN.get(t); if (!k) { const w = isoWoche(t); k = typeof w === "object" ? `${w.jahr}-${w.kw ?? w.woche}` : String(w); if (WOCHEN.size > 2000) WOCHEN.clear(); WOCHEN.set(t, k); } return k; };

export function besteKombination(welt = {}, stoerung = {}, opt = {}) {
  const regeln = { ...REGELN, ...(opt.regeln || {}) };
  const gefragt = Math.max(1, Math.trunc(Number(opt.anzahl)) || 3), anzahl = Math.max(gefragt, Math.trunc(Number(opt.suchen)) || 0);   // `suchen` : combien d'options sont comparées entre elles avant de n'en rendre que `anzahl` (à égalité, la première peut changer)
  const jetzt = Number.isInteger(opt.jetzt) ? opt.jetzt : null;
  const grenze = Number.isFinite(opt.grenzeKnoten) ? opt.grenzeKnoten : GRENZE_KNOTEN;
  const S = stoerungLesen(stoerung);
  let nach = stoerungAnwenden(welt, stoerung);
  const p0 = welt.personal || {};
  const ruhe = Number.isFinite(p0.regeln && p0.regeln.ruheMinuten) ? p0.regeln.ruheMinuten : RUHE_STANDARD;
  const alle = liste(nach.engagements).filter((e) => e && e.engagementId && istSegment(e.segment));
  const eVon = new Map(alle.map((e) => [e.engagementId, e]));
  const weg = wegLeser(opt.wege), scheinVon = scheinLeser(welt, opt.fuehrerscheine);
  const schein = (id, seg) => (faelltAus(S.scheine, id, seg) ? "ungueltig" : scheinVon(id));
  const gruppen = liste(opt.gruppen).filter((g) => g && istSegment(g.segment));

  // ---- ⓪ le conducteur sans permis : SA place s'ouvre (lui compris parmi les candidats) si personne d'autre du team n'a de permis
  //        valable ; le véhicule qui lui était attribué est à remettre pour cette Schicht. Le reste du team ne bouge pas.
  const ohneFahrer = new Map();                                  // engagementId → Set(personId)
  if (S.scheine.size) {
    for (const e of alle) {
      const g = gruppen.find((x) => liste(x.engagementIds).includes(e.engagementId));
      if (!e.fahrzeug && !g) continue;
      const team = [...new Set(liste(nach.personal.zuteilungen).filter((z) => z && z.engagementId === e.engagementId).map((z) => z.ressourceId))];
      const ohne_ = team.filter((id) => faelltAus(S.scheine, id, e.segment));
      if (ohne_.length && !team.some((id) => schein(id, e.segment) === "gueltig")) ohneFahrer.set(e.engagementId, new Set(ohne_));
    }
    if (ohneFahrer.size) nach = { ...nach,
      personal: { ...nach.personal, zuteilungen: liste(nach.personal.zuteilungen).filter((z) => !(z && ohneFahrer.has(z.engagementId) && ohneFahrer.get(z.engagementId).has(z.ressourceId))) },
      fahrzeug: nach.fahrzeug && { ...nach.fahrzeug, belegt: liste(nach.fahrzeug.belegt).flatMap((z) => {
        const segs = z && z.personId && istSegment(z.segment) ? alle.filter((e) => ohneFahrer.has(e.engagementId) && ohneFahrer.get(e.engagementId).has(z.personId)).map((e) => e.segment) : [];
        return segs.length ? ohne([z.segment], segs).map((segment) => ({ ...z, segment })) : [z];
      }) } };
  }
  const p1 = nach.personal;

  // ---- ① ce que le plan tient : par Schicht, avant et après --------------------------------
  const teamVon = (zut) => { const m = new Map(); for (const z of liste(zut)) if (z && z.engagementId) m.set(z.engagementId, [...(m.get(z.engagementId) || []), z]); return m; };
  const planVor = teamVon(p0.zuteilungen), planNach = teamVon(p1.zuteilungen);
  const ids = (m, id) => [...new Set((m.get(id) || []).map((z) => z.ressourceId))];

  const fahrzeugHaelt = (e) => {
    const team = ids(planNach, e.engagementId), belegt = liste(nach.fahrzeug.belegt);
    return fahrerStand(team.map((personId) => ({ personId, fuehrerschein: schein(personId, e.segment) }))).stand !== "fehlt"
      && nach.fahrzeug.fahrzeuge.some((f) => f && belegt.some((z) => z && z.ressourceId === f.id && z.personId && team.includes(z.personId) && istSegment(z.segment) && ueberlappt(z.segment, e.segment))
        && fahrzeugEignung(f, { engagementId: e.engagementId, baustelle: e.baustelle, segment: e.segment, personen: plaetzeVon(e), personIds: team }, { belegt }).ok);
  };

  // ---- ② les Schichten touchées --------------------------------------------------------------
  const ursachen = new Map();
  const ursache = (id, code) => { if (!eVon.has(id)) return; const l = ursachen.get(id) || []; if (!l.includes(code)) l.push(code); ursachen.set(id, l); };
  const gruppeWeg = new Map();                                   // engagementId → groupe dont le conducteur ou le véhicule manque
  for (const g of gruppen) {
    const s = g.fahrerId && faelltAus(S.scheine, g.fahrerId, g.segment), f = g.fahrerId && faelltAus(S.personen, g.fahrerId, g.segment), v = g.fahrzeugId && faelltAus(S.fahrzeuge, g.fahrzeugId, g.segment);
    if (!f && !v && !s) continue;
    for (const id of liste(g.engagementIds)) { gruppeWeg.set(id, g); ursache(id, f ? "FAHRER_WEG" : v ? "FAHRZEUG_WEG" : "FAHRER_OHNE_SCHEIN"); }
  }
  const wagenVon = new Map();                                    // personne → ses véhicules qui tombent
  if (S.fahrzeuge.size) for (const z of liste(welt.fahrzeug && welt.fahrzeug.belegt)) if (z && z.personId && S.fahrzeuge.has(z.ressourceId) && istSegment(z.segment)) wagenVon.set(z.personId, [...(wagenVon.get(z.personId) || []), z]);
  // la règle de la maison, à la minute : une Schicht déjà commencée finit normalement. Son véhicule ne la rouvre donc pas (l'équipe est sur place) ;
  // un véhicule qui ne sert plus compte pour les Schichten qui n'ont pas commencé.
  const rollt = (e) => jetzt != null && e.segment.von < jetzt;
  for (const e of alle) {
    const id = e.engagementId, vor = ids(planVor, id);
    if (vor.some((x) => faelltAus(S.personen, x, e.segment))) ursache(id, "AUSFALL");
    if (ohneFahrer.has(id)) ursache(id, "FAHRER_OHNE_SCHEIN");
    if (!rollt(e) && wagenVon.size && vor.some((p) => (wagenVon.get(p) || []).some((z) => ueberlappt(z.segment, e.segment) && faelltAus(S.fahrzeuge, z.ressourceId, e.segment)))) ursache(id, "FAHRZEUG_WEG");
    if (S.haeuser.size && e.bett && liste(e.bett.naechte).length && liste(welt.betten && welt.betten.unterkuenfte).some((u) => u && S.haeuser.has(txt(u.id))
      && ((txt(u.baustelle) && gleich(u.baustelle, e.baustelle)) || liste(u.belegungen).some((b) => b && b.maId && vor.includes(b.maId))))) ursache(id, "BETT_WEG");
  }
  const gewuenscht = Array.isArray(opt.umfang) ? opt.umfang.filter((id) => eVon.has(id)) : [];
  if (opt.umfang === "alle" || Array.isArray(opt.umfang)) {
    const pruefen = opt.umfang === "alle" ? alle : gewuenscht.map((id) => eVon.get(id));
    for (const [id, l] of personalUrteil(nach, pruefen.filter((e) => !ursachen.has(e.engagementId)))) if (l.some((x) => !x.personId)) ursache(id, "SCHON_OFFEN");
    // le véhicule attribué ne sert plus (TÜV, atelier) ou personne de l'équipe ne peut conduire : la Schicht ne tient pas non plus
    if (nach.fahrzeug && Array.isArray(nach.fahrzeug.fahrzeuge)) for (const e of pruefen) if (e.fahrzeug && !rollt(e) && !ursachen.has(e.engagementId) && !fahrzeugHaelt(e)) ursache(e.engagementId, "FAHRZEUG_OFFEN");
  }
  const umfang = [...ursachen.keys()].map((id) => eVon.get(id)).sort((a, b) => a.segment.von - b.segment.von || cmp(a.engagementId, b.engagementId));
  const vorbei = (e) => jetzt != null && e.segment.bis <= jetzt;

  // ---- ③ Schichten non confirmées, seulement si l'une de leurs personnes peut aider ------------
  const urteil0 = personalUrteil(nach, umfang);
  // qui demande seulement « qu'est-ce qui ne tient pas ? » n'a pas besoin de la recherche (schwach.js : elle coûtait deux secondes par lundi matin)
  if (opt.nurBetroffen === true) return { schreibt: false, kopie: true, betroffen: umfang.map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle || "", segment: { ...e.segment }, minuten: plaetzeVon(e) * netto(e.segment), geschuetzt: e.geschuetzt === true,
    ursachen: ursachen.get(e.engagementId).map((code) => ({ code, text: TEXT[code] })), offen: (urteil0.get(e.engagementId) || []).filter((x) => !x.personId).map((x) => ({ platz: x.platz, funktion: x.funktion })) })) };
  const offeneFn = new Set([...urteil0.values()].flat().filter((x) => !x.personId).map((x) => x.funktion));
  const moeglichIds = new Set();
  const fnVon = new Map(liste(p1.ressourcen).map((r) => [r.id, r]));
  const beweglich = [...new Set(liste(opt.beweglich).map(String))].map((id) => eVon.get(id)).filter((e) => e && !ursachen.has(e.engagementId) && !vorbei(e))
    .filter((e) => ids(planNach, e.engagementId).some((pid) => { const q = fnVon.get(pid) && fnVon.get(pid).eigenschaften && fnVon.get(pid).eigenschaften.funktionen; return !q || [...offeneFn].some((f) => q[f]); })
      && umfang.some((u) => stoeren(u.segment, e.segment, ruhe)));
  // les équipes mobiles quittent leur Schicht dans la copie : leurs membres redeviennent candidats, d'abord pour leur propre place
  const frei = new Set(beweglich.map((e) => e.engagementId));
  const kopie = frei.size ? { ...nach, personal: { ...p1, zuteilungen: liste(p1.zuteilungen).filter((z) => !frei.has(z.engagementId)) } } : nach;
  const bearbeitet = [...umfang, ...beweglich];
  const urteil = frei.size ? personalUrteil(kopie, bearbeitet) : urteil0;

  // ---- ④ matériel : une Schicht sans matériel ne se débloque pas avec un remplaçant -------------
  const ohneMaterial = new Set();
  if (nach.material && Array.isArray(nach.material.artikel)) {
    const bed = alle.filter((e) => liste(e.material).length).map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: e.segment, posten: e.material, geschuetzt: !!e.geschuetzt }));
    if (bed.some((b) => ursachen.has(b.engagementId))) for (const v of materialPruefen({ ...nach.material, bedarfe: bed }).verdikte) if (v.zustand === "nicht_moeglich") ohneMaterial.add(v.engagementId);
  }

  // ---- ⑤ les minutes déjà travaillées par semaine ------------------------------------------------
  const wochenKey = new Map();
  const woche = (e) => { if (!wochenKey.has(e)) { wochenKey.set(e, wocheVonTag(tagVon(e.segment.von))); } return wochenKey.get(e); };
  const last = new Map();                                         // personId → Map(semaine → minutes), hors des équipes rouvertes
  const tagLast = new Map();                                      // `personId|jour` → minutes de chaque service déjà tenu
  const gezaehlt = new Set();
  for (const z of liste(kopie.personal.zuteilungen)) {
    if (!z || !istSegment(z.segment) || z.zweitfunktion) continue;
    const k = `${z.ressourceId}|${z.engagementId}`;
    if (gezaehlt.has(k)) continue; gezaehlt.add(k);
    const pl = urteil.get(z.engagementId); if (pl && !pl.some((x) => x.personId === z.ressourceId)) continue;   // une place que son titre ne lui laisse plus : la personne n'y travaille pas
    const m = last.get(z.ressourceId) || new Map(), w = woche(eVon.get(z.engagementId) || z);
    m.set(w, (m.get(w) || 0) + arbeitsMinuten(dauer(z.segment))); last.set(z.ressourceId, m);
    const t = `${z.ressourceId}|${tagVon(z.segment.von)}`; tagLast.set(t, [...(tagLast.get(t) || []), arbeitsMinuten(dauer(z.segment))]);
  }
  const lastVon = (id, w) => (last.get(id) && last.get(id).get(w)) || 0;
  // une journée coupée (ruhe1225.js) se juge deux à deux ; trois petits services passaient donc à 12 Std. : ici, la somme du jour (25.12.2026, beweis-zufall.mjs)
  const tagJe = new Map(), tag = (e) => { if (!tagJe.has(e)) tagJe.set(e, tagVon(e.segment.von)); return tagJe.get(e); };
  const tagZuViel = (id, es) => {
    const m = new Map();
    for (const e of es) m.set(tag(e), [...(m.get(tag(e)) || []), arbeitsMinuten(dauer(e.segment))]);
    return [...m].some(([t, l]) => { const alle_ = [...l, ...(tagLast.get(`${id}|${t}`) || [])]; return alle_.length > 1 && alle_.reduce((n, x) => n + x, 0) > TAG_HOECHSTENS; });
  };
  const wocheOk = (id, es) => {
    if (tagZuViel(id, es)) return false;
    const m = new Map();
    for (const e of es) m.set(woche(e), (m.get(woche(e)) || 0) + arbeitsMinuten(dauer(e.segment)));
    return [...m].every(([w, n]) => lastVon(id, w) + n <= regeln.wocheMaxMinuten);
  };

  // ---- ⑥ les lits : qui a déjà le sien, combien restent libres par nuit et par lieu --------------
  const bettenGelesen = !!(nach.betten && Array.isArray(nach.betten.unterkuenfte));
  const bettWelt = (bedarfe) => bettenPruefen({ unterkuenfte: nach.betten.unterkuenfte, quellen: nach.betten.quellen || {}, bedarfe });
  const naechteVon = (e) => (e.bett && liste(e.bett.naechte).length ? e.bett.naechte : [tagVon(e.segment.von)]);
  const bettBelegt = new Map();                                   // `${eid}|${pid}` → hausId, si toutes ses nuits sont prouvées
  function bettenLesen(e, pids) {
    if (!bettenGelesen || !pids.length) return;
    const v = bettWelt([{ engagementId: e.engagementId, baustelle: e.baustelle, naechte: naechteVon(e), personen: pids.map((personId) => ({ personId })) }]).verdikte[0];
    const n = new Map();
    for (const z of liste(v.naechte)) for (const x of z.personen) if (x.art === "nachgewiesen") { const l = n.get(x.person) || []; l.push(x.haus); n.set(x.person, l); }
    for (const [pid, l] of n) if (l.length === naechteVon(e).length) bettBelegt.set(`${e.engagementId}|${pid}`, l[0]);
  }
  /** Les lits libres pour cette Schicht, nuit par nuit, une fois servies les équipes qui restent : [[hausId …]]. */
  const kapGemerkt = new Map();
  function freieBetten(e, brauchen) {
    const naechte = naechteVon(e), k = `${txt(e.baustelle).toLowerCase()}|${naechte.join(",")}`;
    if (!kapGemerkt.has(k)) {
      const andere = alle.filter((x) => x.bett && liste(x.bett.naechte).some((n) => naechte.includes(n)) && !frei.has(x.engagementId))
        .map((x) => ({ engagementId: x.engagementId, baustelle: x.baustelle, naechte: x.bett.naechte.filter((n) => naechte.includes(n)), personen: ids(planNach, x.engagementId).map((personId) => ({ personId })) })).filter((x) => x.personen.length);
      const v = bettWelt([...andere, { engagementId: "\u0000frei", baustelle: e.baustelle, naechte, anzahl: brauchen }]).verdikte.find((x) => x.engagementId === "\u0000frei");
      kapGemerkt.set(k, liste(v.naechte).map((z) => z.personen.filter((x) => x.art === "kapazitaet").map((x) => x.haus)));
    }
    return kapGemerkt.get(k);
  }

  // ---- ⑦ les candidats, place par place -----------------------------------------------------------
  const kandidatenAus = [];                                       // la liste lisible, tous compris
  const kGrund = new Map();
  const offenGruende = new Map();
  const einheiten = [];
  for (const e of bearbeitet) {
    const id = e.engagementId, plaetze = urteil.get(id) || [], mobil = frei.has(id);
    const fest = plaetze.filter((x) => x.personId);
    const offen = plaetze.filter((x) => !x.personId);
    const minuten = plaetzeVon(e) * netto(e.segment);
    const warumNicht = [];
    if (vorbei(e)) warumNicht.push({ code: "VORBEI", text: TEXT.VORBEI });
    if (ohneMaterial.has(id)) warumNicht.push({ code: "MATERIAL_FEHLT", text: TEXT.MATERIAL });
    const alteTeam = new Set(ids(planNach, id));
    // une même personne tenait deux fonctions (Doppelfunktion) : la remplaçante peut aussi les tenir toutes les deux
    const zweit = (planVor.get(id) || []).filter((z) => z.zweitfunktion && (mobil || faelltAus(S.personen, z.ressourceId, e.segment)));
    const partner = new Map();
    for (const z of zweit) {
      const haupt = (planVor.get(id) || []).find((x) => x.ressourceId === z.ressourceId && !x.zweitfunktion);
      const a = haupt ? offen.findIndex((x, i) => x.funktion === haupt.rolle && ![...partner.values()].includes(i)) : -1, b = offen.findIndex((x, i) => x.funktion === z.rolle && !partner.has(i) && i !== a);
      if (a >= 0 && b >= 0) partner.set(b, a);
    }
    const listen = offen.map((slot) => {
      const ok = [];
      for (const k of slot.kandidaten) {
        const g = k.gruende.filter((c) => c !== "IN_LOESUNG_ANDERSWO");
        const texte = k.text.split("; ");
        const gruende = g.map((code, i) => ({ code, text: texte[i] || code }));
        const eintrag = { engagementId: id, platz: slot.platz, funktion: slot.funktion, personId: k.ressourceId, stand: "ausgeschlossen", optionen: [], gruende };
        kandidatenAus.push(eintrag);
        kGrund.set(`${id}|${slot.platz}|${k.ressourceId}`, eintrag);
        if (!k.zulaessig) continue;
        const nein = (code, text) => { eintrag.gruende = [{ code, text }]; };
        if (faelltAus(S.personen, k.ressourceId, e.segment)) { nein("AUSGEFALLEN", TEXT.AUSGEFALLEN); continue; }
        // tenue par une Schicht de la demande qui, elle, ne bouge pas
        const eigene = bearbeitet.find((x) => (urteil.get(x.engagementId) || []).some((y) => y.personId === k.ressourceId) && stoeren(x.segment, e.segment, ruhe));
        if (eigene) { nein(ueberlappt(eigene.segment, e.segment) ? "ANDERWEITIG_EINGEPLANT" : "RUHE", ueberlappt(eigene.segment, e.segment) ? TEXT.FEST : TEXT.RUHE); continue; }
        if (tagZuViel(k.ressourceId, [e])) { nein("TAG", TEXT.TAG); continue; }
        if (!wocheOk(k.ressourceId, [e])) { nein("WOCHE", TEXT.WOCHE); continue; }
        const w = weg(k.ressourceId, e), min = w ? Math.max(0, Math.round(Number(w.minuten))) : null;
        const schonDa = (mobil && alteTeam.has(k.ressourceId)) || (ohneFahrer.has(id) && ohneFahrer.get(id).has(k.ressourceId));
        const ankunft = jetzt == null || schonDa ? null : jetzt + (min || 0);
        const uhrSpaet = ankunft == null ? 0 : Math.max(0, ankunft - e.segment.von), spaet = verlustBei(e.segment, uhrSpaet);   // l'horloge ; les heures perdues
        if (uhrSpaet >= dauer(e.segment)) { nein("ZU_SPAET", TEXT.ZU_SPAET); continue; }
        const fern = !!w && (min > regeln.pendelnMaxMinuten || (w.km != null && Number(w.km) > regeln.pendelnMaxKm));
        const brauchtBett = !schonDa && (fern || (!!e.bett && !w));   // une Fahrzeit lue et courte : pas de lit ; non lue : la règle V2 (un lit par personne)
        ok.push({ id: k.ressourceId, eintrag, urteilSicher: k.sicher, sicher: k.sicher, spaet, uhrSpaet, ankunft, umplan: mobil && !schonDa ? 1 : 0, weg: schonDa ? 0 : min || 0, w, wegUngelesen: !schonDa && !w, bettNoetig: brauchtBett, bett: "nein" });
        moeglichIds.add(k.ressourceId);
      }
      return ok;
    });
    const brauchen = [...new Set(listen.flat().filter((c) => c.bettNoetig).map((c) => c.id))];
    bettenLesen(e, brauchen);
    for (const c of listen.flat()) if (c.bettNoetig) c.bett = !bettenGelesen ? "ungelesen" : bettBelegt.has(`${id}|${c.id}`) ? "belegt" : "braucht";   // non lu : à confirmer, jamais « à chercher »
    // une personne qui reste mais dont la maison est perdue : un lit à trouver, quelle que soit l'option
    let verdraengt = [];
    if ((ursachen.get(id) || []).includes("BETT_WEG") && bettenGelesen && e.bett) {
      bettenLesen(e, fest.map((x) => x.personId));
      const vorherV = bettenPruefen({ unterkuenfte: welt.betten.unterkuenfte, bedarfe: [{ engagementId: id, baustelle: e.baustelle, naechte: naechteVon(e), personen: fest.map((x) => ({ personId: x.personId })) }] }).verdikte[0];
      verdraengt = [...new Set(fest.map((x) => x.personId))].filter((pid) => !bettBelegt.has(`${id}|${pid}`) && liste(vorherV.naechte).some((z) => z.personen.some((x) => x.person === pid && x.art !== "fehlt")));
    }
    const quellenOffen = (Array.isArray(p1.pflichtQuellen) ? p1.pflichtQuellen : Object.keys(p1.quellen || {})).some((q) => (p1.quellen || {})[q] !== "gelesen");
    offen.forEach((slot, i) => {
      if (listen[i].length) return;
      const zahl = new Map();
      for (const k of kandidatenAus) if (k.engagementId === id && k.platz === slot.platz) for (const g of k.gruende) zahl.set(g.text, (zahl.get(g.text) || 0) + 1);
      const haupt = [...zahl].sort((a, b) => b[1] - a[1] || cmp(a[0], b[0])).slice(0, 3).map(([t, n]) => `${n} × ${t}`).join("; ");
      warumNicht.push({ code: "KEIN_KANDIDAT", text: `${TEXT.KEIN_KANDIDAT} (${slot.funktion})${haupt ? `: ${haupt}` : ""}.` });
    });
    if (warumNicht.length) offenGruende.set(id, warumNicht);
    const fzBedarf = !!e.fahrzeug || gruppeWeg.has(id);
    einheiten.push({ id, e, segment: e.segment, minuten, gesch: e.geschuetzt === true, plaetze: plaetzeVon(e), muss: mobil,
      gesperrt: warumNicht.some((x) => e.teilbar !== true || x.code !== "KEIN_KANDIDAT"),   // teilbar : une place sans candidat ne bloque pas les autres
      fest, offen, unsicher: quellenOffen || fest.some((x) => !x.sicher) || verdraengt.length > 0 || (fzBedarf && !(nach.fahrzeug && Array.isArray(nach.fahrzeug.fahrzeuge))) || (!!e.bett && !bettenGelesen),
      fzBedarf, verdraengt, partner, listen });
  }
  // une équipe mobile déjà incomplète ou bloquée ne peut pas aider : elle garde son plan
  const mobilWeg = einheiten.filter((u) => u.muss && (u.gesperrt || u.offen.length !== u.plaetze - u.fest.length));
  if (mobilWeg.length) return besteKombination(welt, stoerung, { ...opt, beweglich: beweglich.map((e) => e.engagementId).filter((id) => !mobilWeg.some((u) => u.id === id)) });

  // ---- les préférences du bureau (concept 7.3, décision du Chef 20.12) : `welt.vorlieben` = [{ art: "fahrzeug"|"buero", ressourceId, baustelle? }].
  // Elles ne départagent QUE deux choix que tout le reste laisse à égalité, là où l'identifiant décidait. Sans elles : l'ordre d'hier, à l'identique.
  const vorlieben = liste(welt.vorlieben);
  const lieb = (art, id, e) => (vorlieben.some((p) => p && p.art === art && p.ressourceId === id && (!txt(p.baustelle) || gleich(p.baustelle, e.baustelle))) ? 0 : 1);

  // ---- ⑧ les véhicules -----------------------------------------------------------------------------
  const fzGelesen = !!(nach.fahrzeug && Array.isArray(nach.fahrzeug.fahrzeuge));
  const belegtVor = liste(welt.fahrzeug && welt.fahrzeug.belegt), belegtNach = liste(nach.fahrzeug && nach.fahrzeug.belegt);
  const jeFz = (l) => { const m = new Map(); for (const z of l) if (z) { const x = m.get(z.ressourceId); if (x) x.push(z); else m.set(z.ressourceId, [z]); } return (id) => m.get(id) || []; }, vorVon = jeFz(belegtVor), nachVon = jeFz(belegtNach);   // chaque véhicule ne regarde que ses propres affectations
  let gesperrteFz = new Set();                                    // options suivantes sans poste ouvert : un autre véhicule
  const fzGemerkt = new Map();
  /** Les véhicules possibles pour cette Schicht avec cette équipe, du plus simple au plus lourd. */
  function fahrzeugeFuer(u, team) {
    const k = `${u.id}|${[...team].sort().join(",")}|${[...gesperrteFz].join(",")}`;
    if (fzGemerkt.has(k)) return fzGemerkt.get(k);
    const fahrer = fahrerStand(team.map((personId) => ({ personId, fuehrerschein: schein(personId, u.segment) })));
    let l = [];
    if (fahrer.stand !== "fehlt") {
      const g = gruppeWeg.get(u.id);
      const bedarf = { engagementId: u.id, baustelle: u.e.baustelle, segment: u.segment, personen: u.plaetze, personIds: team };
      const uebergabeVon = (f) => vorVon(f.id).some((z) => z.personId && (S.personen.has(z.personId) || S.scheine.has(z.personId)) && istSegment(z.segment) && ueberlappt(z.segment, u.segment)) || !!(g && g.fahrzeugId === f.id);
      bedarf.eigeneFz = new Set(nach.fahrzeug.fahrzeuge.filter((f) => f && f.eigenschaften && f.eigenschaften.ohneTuevDatum === true && uebergabeVon(f)).map((f) => f.id));   // fix:fahrzeug_ohne_tuev_datum_1224 : le véhicule que cette équipe conduit déjà lui reste
      l = nach.fahrzeug.fahrzeuge.filter((f) => f && !gesperrteFz.has(f.id)).map((f) => {
        const x = fahrzeugEignung(f, bedarf, { belegt: nachVon(f.id) });
        if (!x.ok) return { f, ok: false, gruende: x.gruende };
        const eigen = nachVon(f.id).some((z) => z.personId && team.includes(z.personId) && istSegment(z.segment) && ueberlappt(z.segment, u.segment));
        const uebergabe = !eigen && uebergabeVon(f);
        return { f, ok: true, art: eigen ? "bleibt" : uebergabe ? "uebergabe" : "neu", sicher: x.sicher && fahrer.stand === "ok", wechsel: !eigen, fahrerId: fahrer.personId || null, gruende: x.gruende };
      });
    }
    const rang = { bleibt: 0, uebergabe: 1, neu: 2 };
    const gut = l.filter((x) => x.ok).sort((a, b) => (a.sicher === b.sicher ? 0 : a.sicher ? -1 : 1) || rang[a.art] - rang[b.art] || (Number(a.f.eigenschaften && a.f.eigenschaften.sitze) || 99) - (Number(b.f.eigenschaften && b.f.eigenschaften.sitze) || 99) || lieb("fahrzeug", a.f.id, u.e) - lieb("fahrzeug", b.f.id, u.e) || cmp(a.f.id, b.f.id));
    const r = { fahrer, gut, alle: l };
    fzGemerkt.set(k, r);
    return r;
  }
  const teamGanz = (u, neu) => [...new Set([...u.fest.map((x) => x.personId), ...neu])];
  /** Le choix commun des véhicules : au plus un par instant ; d'abord les heures sauvées, puis la certitude, puis les remises. */
  const fzLoesung = new Map();
  function fahrzeugeWaehlen(teams, bedingt, nochDrin = new Map()) {
    const l = [...teams].filter(([u]) => u.fzBedarf && fzGelesen).map(([u, neu]) => { const k = fahrzeugeFuer(u, teamGanz(u, neu)), egal = bedingt.has(u.id);
      // la Schicht attend déjà une confirmation : un véhicule incertain ne coûte rien de plus, la remise oui
      return { u, egal, minuten: nochDrin.has(u.id) ? nochDrin.get(u.id) : u.minuten, gut: egal ? [...k.gut].sort((a, b) => (a.wechsel ? 1 : 0) - (b.wechsel ? 1 : 0)) : k.gut }; }).sort((a, b) => a.u.segment.von - b.u.segment.von || cmp(a.u.id, b.u.id));
    const je = new Map();
    for (const [u] of teams) if (u.fzBedarf && !fzGelesen) je.set(u.id, { art: "nicht_gelesen", sicher: false, wechsel: false, f: null, fahrerId: null });
    const rest = new Set(l);
    while (rest.size) {                                           // par groupes de Schichten simultanées
      const g = [rest.values().next().value]; rest.delete(g[0]);
      for (let i = 0; i < g.length; i += 1) for (const y of rest) if (ueberlappt(g[i].u.segment, y.u.segment)) { g.push(y); rest.delete(y); }
      const key = g.map((x) => `${x.u.id}${x.egal ? "~" : ""}@${x.minuten}:${x.gut.slice(0, g.length).map((y) => `${y.f.id}${y.art}${y.sicher}`).join(",")}`).join(";");
      let beste = fzLoesung.get(key);
      if (!beste) {
        const wert = (x, c) => { const v = [...NULL_V]; if (!c) { v[V.VERLOREN] = x.minuten; if (x.u.gesch) v[V.GESCH] = x.minuten; } else { if (!c.sicher && !x.egal) v[V.BEDINGT] = x.minuten; if (c.wechsel) v[V.FZ] = 1; } return v; };
        const plusV = (a, b) => a.map((n, i) => n + b[i]);
        const kand = g.map((x) => [...x.gut.slice(0, g.length), null]);   // les g premiers suffisent : les autres Schichten n'en prennent que g − 1
        const unten = Array(g.length + 1).fill(NULL_V);
        for (let i = g.length - 1; i >= 0; i -= 1) unten[i] = plusV(unten[i + 1], wert(g[i], kand[i][0]));
        let bestV = null, best = null, knoten = 0;
        const lauf = (i, v, w) => {
          if (bestV && (vergleich(plusV(v, unten[i]), bestV) >= 0 || ++knoten > 4000)) return;
          if (i === g.length) { bestV = v; best = [...w]; return; }
          for (const c of kand[i]) {
            if (c && w.some((y, j) => y && y.f.id === c.f.id && ueberlappt(g[j].u.segment, g[i].u.segment))) continue;
            w.push(c); lauf(i + 1, plusV(v, wert(g[i], c)), w); w.pop();
          }
        };
        lauf(0, NULL_V, []);
        beste = best; fzLoesung.set(key, beste);
      }
      g.forEach((x, i) => je.set(x.u.id, beste[i] ? { ...beste[i], ...(x.gut.find((y) => y.f.id === beste[i].f.id) || {}) } : null));
    }
    return { je };
  }

  /** Le véhicule le moins cher pour cette équipe, sans les autres Schichten ; `neu` null : quelle que soit l'équipe. */
  const fzMinGemerkt = new Map();
  function fahrzeugMin(u, neu, bedingt = false) {
    if (neu) {
      const { gut } = fahrzeugeFuer(u, teamGanz(u, neu));
      if (!gut.length) return null;
      if (bedingt) return { wechsel: gut.some((x) => !x.wechsel) ? 0 : 1, sicher: true };
      return { wechsel: gut[0].wechsel ? 1 : 0, sicher: gut[0].sicher };       // gut est trié : sûr d'abord, puis sans remise
    }
    if (!fzMinGemerkt.has(u.id)) {
      const wer = new Set([...u.fest.map((x) => x.personId), ...u.posten.flatMap((p) => p.kandidaten.map((c) => c.id))]);
      fzMinGemerkt.set(u.id, { wechsel: belegtNach.some((z) => z && z.personId && wer.has(z.personId) && istSegment(z.segment) && ueberlappt(z.segment, u.segment)) ? 0 : 1, sicher: true });
    }
    return fzMinGemerkt.get(u.id);
  }

  const ungetan = (u) => {                                        // si l'on ne fait rien
    if (u.gesperrt || u.offen.length) return u.e.teilbar === true && !u.gesperrt ? u.offen.length * netto(u.segment) : u.minuten;
    if (!u.fzBedarf || !fzGelesen) return 0;
    return fahrzeugeFuer(u, teamGanz(u, [])).gut.some((x) => x.art === "bleibt") ? 0 : u.minuten;
  };
  // une Schicht arrêtée et déjà commencée a perdu le temps écoulé, quel que soit le remède : la recherche doit le savoir avant de classer
  for (const u of einheiten) u.sockel = jetzt == null || u.muss || !ungetan(u) ? 0 : verlustBei(u.segment, Math.max(0, jetzt - u.segment.von));

  // ---- ⑨ réduire les candidats sans perdre une solution ----------------------------------------------
  const offeneEinheiten = einheiten.filter((u) => !u.gesperrt);
  const m = offeneEinheiten.reduce((n, u) => n + u.offen.length, 0);
  // deux candidats ne sont pareils que si LEUR véhicule rend le même service pour cette Schicht : un véhicule à l'atelier, trop petit ou au TÜV passé ne vaut pas un véhicule qui roule (25.12.2026, beweis-zufall.mjs)
  const eigeneFz = new Map(), halterZahl = new Map(), fzJe = new Map(liste(nach.fahrzeug && nach.fahrzeug.fahrzeuge).filter(Boolean).map((f) => [f.id, f]));
  for (const z of belegtNach) if (z && z.personId && istSegment(z.segment)) { eigeneFz.set(z.personId, [...(eigeneFz.get(z.personId) || []), z]); halterZahl.set(z.ressourceId, (halterZahl.get(z.ressourceId) || new Set()).add(z.personId)); }
  const eigenKlasse = (u, id) => {
    const l = (eigeneFz.get(id) || []).filter((z) => ueberlappt(z.segment, u.segment)); if (!l.length) return "";
    const bedarf = { engagementId: u.id, baustelle: u.e.baustelle, segment: u.segment, personen: u.plaetze, personIds: teamGanz(u, [id]) };
    return [...new Set(l.map((z) => { const f = fzJe.get(z.ressourceId), x = f && fahrzeugEignung(f, bedarf, { belegt: nachVon(f.id) }); return `${x && x.ok ? (x.sicher ? "ja" : "offen") : "nein"}${f && f.eigenschaften && f.eigenschaften.ohneTuevDatum === true ? "~" : ""}${halterZahl.get(z.ressourceId).size > 1 ? z.ressourceId : ""}`; }))].sort().join();
  };
  const punkte = (c) => (c.sicher ? 0 : liste(c.eintrag && c.eintrag.gruende).length);   // à coût égal, la personne avec moins à confirmer est essayée d'abord
  const kosten = (c, e) => { const v = [...NULL_V]; v[V.VERLOREN] = c.spaet; v[V.UMPLAN] = c.umplan; v[V.BEDINGT] = c.sicher ? 0 : 1; v[V.BETT_FREI] = c.bett === "braucht" ? 1 : 0; v[V.WEG_UNGELESEN] = c.wegUngelesen ? 1 : 0; v[V.WEG] = c.weg; v[V.VORLIEBE] = vorlieben.length ? lieb("buero", c.id, e) : 0; return v; };
  for (const u of offeneEinheiten) {
    u.posten = u.offen.map((slot, i) => {
      const andere = u.partner.has(i) ? new Set(u.listen[u.partner.get(i)].map((c) => c.id)) : null;
      const gegen = [...u.partner].find(([, a]) => a === i);
      const zweitIds = gegen ? new Set(u.listen[gegen[0]].map((c) => c.id)) : null;
      const klassen = new Map();
      for (const c of [...u.listen[i]].sort((a, b) => vergleich(kosten(a, u.e), kosten(b, u.e)) || punkte(a) - punkte(b) || cmp(a.id, b.id))) {
        // chaque autre place n'occupe qu'une personne : au-delà de m − 1 + anzahl candidats équivalents, aucun ne peut plus servir
        const k = [u.fzBedarf ? schein(c.id, u.segment) : "", u.fzBedarf && fzGelesen && eigenKlasse(u, c.id), c.bett, c.sicher, c.spaet, c.umplan, andere && andere.has(c.id), zweitIds && zweitIds.has(c.id)].join("|");
        const l = klassen.get(k) || []; if (l.length < m - 1 + anzahl) l.push(c); klassen.set(k, l);
      }
      const rein = [...klassen.values()].flat().sort((a, b) => vergleich(kosten(a, u.e), kosten(b, u.e)) || punkte(a) - punkte(b) || cmp(a.id, b.id)).map((c, rang) => ({ ...c, rang, ...(vorlieben.length ? { vorliebe: lieb("buero", c.id, u.e) } : {}), auchPartner: !!(andere && andere.has(c.id)) }));
      return { key: slot.platz, funktion: slot.funktion, slot, kandidaten: rein, ...(u.partner.has(i) ? { partner: u.partner.get(i) } : {}) };
    });
    // le partenaire d'abord, puis la Doppelfunktion
    const ordnung = u.posten.map((_, i) => i).sort((a, b) => (u.partner.has(a) ? 1 : 0) - (u.partner.has(b) ? 1 : 0) || a - b);
    const neuIdx = new Map(ordnung.map((alt, neu) => [alt, neu]));
    u.posten = ordnung.map((i) => ({ ...u.posten[i], ...(u.posten[i].partner != null ? { partner: neuIdx.get(u.posten[i].partner) } : {}) }));
  }
  // teilbar : chaque place compte seule
  const zellen = offeneEinheiten.flatMap((u) => (u.e.teilbar === true && u.posten.length
    ? u.posten.map((p, i) => ({ ...u, id: `${u.id}\u0001${i}`, u, posten: [{ ...p, partner: undefined }], plaetze: 1, minuten: netto(u.segment), fzBedarf: false }))
    : [{ ...u, u }]));

  // ---- ⑩ les groupes indépendants, puis la recherche ---------------------------------------------------
  const wer = zellen.map((z) => new Set(z.posten.flatMap((p) => p.kandidaten.map((c) => c.id))));
  const engePersonen = new Set([...moeglichIds].filter((id) => {
    const w = new Map();
    zellen.forEach((z, i) => { if (wer[i].has(id)) w.set(woche(z.e), (w.get(woche(z.e)) || 0) + arbeitsMinuten(dauer(z.segment))); });
    return [...w].some(([k, n]) => lastVon(id, k) + n > regeln.wocheMaxMinuten) || tagZuViel(id, zellen.filter((_, i) => wer[i].has(id)).map((z) => z.e));
  }));
  const brauchtBett = zellen.map((z) => z.posten.some((p) => p.kandidaten.some((c) => c.bett === "braucht")) || z.verdraengt.length > 0);
  const verbunden = (i, j) => {
    const a = zellen[i], b = zellen[j];
    if (a.u.id === b.u.id) return true;
    const nah = stoeren(a.segment, b.segment, ruhe);
    for (const id of wer[i]) if (wer[j].has(id) && (nah || (engePersonen.has(id) && woche(a.e) === woche(b.e)))) return true;
    if (a.fzBedarf && b.fzBedarf && fzGelesen && ueberlappt(a.segment, b.segment)) return true;
    return brauchtBett[i] && brauchtBett[j] && bettenGelesen && naechteVon(a.e).some((n) => naechteVon(b.e).includes(n));
  };
  const gruppe = [], gesehen = new Set();
  zellen.forEach((_, s) => {
    if (gesehen.has(s)) return;
    const g = [s]; gesehen.add(s);
    for (let x = 0; x < g.length; x += 1) zellen.forEach((__, j) => { if (!gesehen.has(j) && verbunden(g[x], j)) { gesehen.add(j); g.push(j); } });
    gruppe.push(g.map((i) => zellen[i]));
  });
  const bedarfBetten = zellen.reduce((n, z) => n + z.posten.length + z.verdraengt.length, 0);
  const bettenVerteilen = (menge, zs) => {
    // d'abord les lits que le moins de lieux peuvent prendre ; une personne garde un lit pour toutes ses nuits
    let suchen = 0; const je = new Map(), weg0 = new Map();
    const faelle = zs.filter((z) => (menge.get(z.id) || 0) + z.verdraengt.length > 0).map((z) => ({ z, naechte: naechteVon(z.e), kap: bettenGelesen ? freieBetten(z.e, bedarfBetten) : [] }))
      .sort((a, b) => Math.min(...a.kap.map((l) => l.length)) - Math.min(...b.kap.map((l) => l.length)) || cmp(a.z.id, b.z.id));
    const andereHaus = (f, h) => faelle.filter((x) => x !== f && x.kap.some((l) => l.includes(h))).length;
    for (const f of faelle) {
      const haeuser = []; let n = (menge.get(f.z.id) || 0) + f.z.verdraengt.length;
      const zaehle = (l, h) => l.filter((x) => x === h).length;
      const alleH = [...new Set((f.kap[0] || []))].sort((a, b) => andereHaus(f, a) - andereHaus(f, b) || cmp(a, b));
      for (const h of alleH) while (n > 0 && f.naechte.every((iso, i) => zaehle(f.kap[i] || [], h) - (weg0.get(`${h}|${iso}`) || 0) > 0)) {
        f.naechte.forEach((iso) => weg0.set(`${h}|${iso}`, (weg0.get(`${h}|${iso}`) || 0) + 1)); haeuser.push(h); n -= 1;
      }
      suchen += n; je.set(f.z.id, haeuser);
    }
    return { suchen, je };
  };
  // ce qu'aucune combinaison ne sauve compte dans toutes les options : le coût annoncé est celui de toute la perturbation
  const verlorenFest = [...NULL_V];
  for (const u of einheiten) if (u.gesperrt && !u.muss) { verlorenFest[V.VERLOREN] += u.minuten; if (u.gesch) verlorenFest[V.GESCH] += u.minuten; }
  const loesen = () => {
    let gesamt = [{ v: verlorenFest, sig: "", wahl: new Map(), fahrzeuge: new Map(), betten: new Map() }], knoten = 0, vollstaendig = true;
    for (const g of gruppe) {
      const r = besteK(g, {
        anzahl, grenze,
        konflikt: (id, a, b) => stoeren(a.segment, b.segment, ruhe),
        woche: (id, es) => !engePersonen.has(id) || wocheOk(id, es.map((z) => z.e)),
        gleichzeitig: gleichzeitigVon(ruhe),
        betten: (menge) => bettenVerteilen(menge, g),
        bettKap: bettenGelesen ? (z) => (z.verdraengt.length ? null : { gruppe: `${txt(z.e.baustelle).toLowerCase()}|${naechteVon(z.e).join(",")}`, frei: Math.min(...freieBetten(z.e, bedarfBetten).map((l) => l.length)) }) : null,
        fahrzeuge: fahrzeugeWaehlen, fahrzeugMin: fzGelesen ? fahrzeugMin : null,
        fahrzeugMoeglich: fzGelesen ? (z, neu) => !z.fzBedarf || fahrzeugeFuer(z, teamGanz(z, neu)).gut.length > 0 : null,
      });
      knoten += r.knoten; vollstaendig = vollstaendig && r.vollstaendig;
      gesamt = verbinden(gesamt, r.loesungen, anzahl);
    }
    return { loesungen: gesamt, knoten, vollstaendig };
  };
  let r = loesen();
  if (!m && offeneEinheiten.some((u) => u.fzBedarf && fzGelesen)) {   // aucun poste ouvert : les options diffèrent par le véhicule
    const alle2 = [...r.loesungen];
    while (alle2.length < anzahl) {
      const f = alle2.flatMap((l) => [...l.fahrzeuge.values()].filter((x) => x && x.f && x.wechsel).map((x) => x.f.id));
      if (f.every((x) => gesperrteFz.has(x))) break;
      gesperrteFz = new Set(f); fzLoesung.clear();
      const x = loesen();
      if (!x.loesungen.length || [...x.loesungen[0].fahrzeuge.values()].every((y) => !y)) break;
      alle2.push(x.loesungen[0]);
    }
    r = { ...r, loesungen: alle2 };
    gesperrteFz = new Set();
  }

  // ---- ⑪ rendre lisible ---------------------------------------------------------------------------------
  const gefordert = einheiten.filter((u) => !u.muss);
  const minutenGefordert = gefordert.reduce((n, u) => n + u.minuten, 0);
  const vorher = { minutenGefordert, minutenVerloren: gefordert.reduce((n, u) => n + ungetan(u), 0), engagementIds: gefordert.map((u) => u.id) };
  vorher.stunden = { gefordert: std(minutenGefordert), verloren: std(vorher.minutenVerloren) };
  // une option qui ne sauve rien n'est pas une option (une équipe mobile laissée en place n'en est pas une non plus)
  const nutzbar = r.loesungen.filter((l) => zellen.some((z) => !z.muss && l.wahl.get(z.id)));
  // les maisons où seul le départ de la personne absente libère un lit : l'écran doit dire la condition
  const geraeumt = new Set();
  if (S.personen.size && bettenGelesen) {
    const n = (us, id) => liste((liste(us).find((x) => x && x.id === id) || {}).belegungen).reduce((z, b) => z + (b && S.personen.has(txt(b.maId)) ? tageZwischen(txt(b.von).slice(0, 10), txt(b.bis).slice(0, 10)).length + 1 : 0), 0);
    for (const x of nach.betten.unterkuenfte) if (x && n(welt.betten.unterkuenfte, x.id) > n(nach.betten.unterkuenfte, x.id)) geraeumt.add(x.id);
  }
  const kontext = { geraeumt, welt, nach, S, opt, regeln, ruhe, jetzt, einheiten, zellen, eVon, alle, planNach, bettBelegt, naechteVon, bettenGelesen, gruppen, scheinVon, ohneFahrer, kGrund, lastVon, woche, vorher, ungetan, gruppeWeg, frei, fzGelesen };
  const preis = opt.preis || preisLeser(opt.preise), gebaut = nutzbar.map((l, i) => { const o = optionBauen(l, i + 1, kontext); return { o, v: l.v, m: massVon(o, preis), i }; }), alleGeordnet = gleichstandOrdnen(gebaut), rangliste = alleGeordnet.slice(0, gefragt);
  // le prix a-t-il choisi la première ? Qui n'a pas le droit aux montants calcule sans lui, et doit pouvoir le savoir (zwillingNacht)
  const preisZaehlt = gebaut.some((x) => x.m.ct != null) && gleichstandOrdnen(gebaut.map((x) => ({ ...x, m: { ...x.m, ct: null } })))[0].i !== alleGeordnet[0].i;
  const optionen = rangliste.map((x, i) => Object.assign(x.o, { rang: i + 1, id: `option-${i + 1}` })), masse = rangliste.map((x) => x.m);
  // ce qui sépare chaque option des autres, pour l'écran : `gleich` = la première option aux mêmes critères et aux mêmes points à confirmer (entre elles, seul le prix peut encore changer l'ordre)
  optionen.forEach((x, i) => { const { punkte, personen, fahrten } = masse[i], m = { punkte, personen, fahrten };   // sans le prix : il ne sort pas d'ici
    x.mass = { ...m, gleich: 1 + rangliste.findIndex((y) => !vergleich(y.v, rangliste[i].v) && y.m.punkte === m.punkte), gegen: Object.fromEntries(rangliste.flatMap((y, n) => { if (n === i) return []; const u = unterschied(rangliste[i].v, y.v); return [[n + 1, u ? u.text : gleichauf(masse[i], y.m, "").text.replace(/^Gleich viele Stunden wie , aber |^Gleichwertig mit $/, "")]]; })) }; });
  optionen.forEach((x, i) => { const n = i === 0 ? 1 : 0; x.warum = warum(x, optionen[n], rangliste[i].v, rangliste[n] && rangliste[n].v, i, masse); });
  kandidatenErklaeren(kandidatenAus, optionen, kontext);
  const gerettet = new Set(optionen.flatMap((x) => x.wahl.filter((w) => w.zustand !== "nicht_moeglich").map((w) => w.engagementId)));
  const nichtGelesen = [...new Set([
    ...Object.keys(p1.quellen || {}).filter((q) => p1.quellen[q] !== "gelesen"),
    ...(fzGelesen || !gefordert.some((u) => u.fzBedarf) ? [] : ["Fahrzeuge"]), ...(bettenGelesen || !gefordert.some((u) => u.e.bett) ? [] : ["Unterkünfte"]),
    ...(m && kandidatenAus.some((k) => k.stand !== "ausgeschlossen" && !weg(k.personId, eVon.get(k.engagementId))) ? ["Fahrzeiten"] : []),
  ])].sort();
  return {
    schreibt: false, kopie: true, vertrag: 1, vorher,
    betroffen: gefordert.map((u) => ({ engagementId: u.id, baustelle: u.e.baustelle || "", segment: { ...u.segment }, minuten: u.minuten, geschuetzt: u.gesch,
      ursachen: (ursachen.get(u.id) || []).map((code) => ({ code, text: TEXT[code] })), offen: u.offen.map((x) => ({ platz: x.platz, funktion: x.funktion })) })),
    ...(preisZaehlt ? { preisZaehlt } : {}), optionen, kandidaten: kandidatenAus, fahrzeuge: opt.kurz === true ? [] : fahrzeugeErklaeren(optionen, kontext, fahrzeugeFuer, teamGanz),
    offen: gefordert.filter((u) => !gerettet.has(u.id)).map((u) => ({ engagementId: u.id, baustelle: u.e.baustelle || "", minuten: ungetan(u),
      gruende: offenGruende.get(u.id) || [u.fzBedarf && fzGelesen && !u.offen.length ? { code: "KEIN_FAHRZEUG", text: TEXT.KEIN_FAHRZEUG } : { code: "KNAPP", text: u.fzBedarf ? `${TEXT.KNAPP}, oder: ${TEXT.KEIN_FAHRZEUG}` : TEXT.KNAPP }] })),
    nichtGelesen, suche: { vollstaendig: r.vollstaendig, knoten: r.knoten, gruppen: gruppe.length },
  };
}

// ------------------------------------------------------------
//  UNE OPTION, LISIBLE — et rejugée par gesamtPruefen.
// ------------------------------------------------------------
const FAHRT_TEXT = { teamfahrzeug: "fährt im Teamfahrzeug mit", fahrgemeinschaft: "freier Platz in einer bestehenden Fahrgemeinschaft", eigene_anreise: "eigene Anreise", nicht_gelesen: "Fahrt nicht gelesen" };
const BETT_TEXT_O = { belegt: "Bett schon auf die Person belegt", frei: "freies Bett im Haus, noch zu belegen", suchen: "kein Bett frei: Unterkunft suchen", nicht_noetig: "kein Bett nötig", nicht_gelesen: "Unterkünfte nicht gelesen" };
const FZ_ART = { bleibt: "Fahrzeug bleibt beim Team", uebergabe: "Fahrzeug der ausgefallenen Person übergeben", neu: "freies Fahrzeug zuordnen", nicht_gelesen: "Fahrzeuge nicht gelesen" };
const FZ_UEBERGABE_SCHEIN = "Fahrzeug an eine Person mit gültigem Führerschein übergeben";
const BETT_GERAEUMT = "Bett der ausgefallenen Person, frei erst nach deren Abreise";

function optionBauen(l, rang, K) {
  const { einheiten, zellen, naechteVon, bettBelegt, bettenGelesen, jetzt, gruppen } = K;
  const wahl = [];
  const plaetzeFrei = new Map();                                  // groupe → places encore libres
  for (const u of einheiten) {
    if (u.gesperrt) continue;
    const meine = zellen.filter((z) => z.u.id === u.id);
    const neu = [];
    let voll = true;
    for (const z of meine) {
      const cs = l.wahl.get(z.id);
      if (!cs) { voll = false; continue; }
      const haeuser = [...(l.betten.get(z.id) || [])];
      z.posten.forEach((p, i) => { const c = cs[i]; neu.push({ p, c, haus: c.bett === "braucht" && !c.zweit ? haeuser.shift() || null : bettBelegt.get(`${u.id}|${c.id}`) || null }); });
    }
    if (!voll && !(u.e.teilbar === true && neu.length)) continue;
    if (u.muss && neu.every(({ c }) => !c.umplan)) continue;     // équipe mobile laissée comme elle était
    const fz = l.fahrzeuge.get(u.id) || null;
    const besetzung = [
      ...u.fest.map((x) => ({ platz: x.platz, funktion: x.funktion, personId: x.personId, neu: false, sicher: x.sicher, gruende: [{ code: "PLAN", text: "bleibt wie im Plan" }],
        fahrt: null, unterkunft: u.verdraengt.includes(x.personId) ? { art: "suchen", hausId: null, naechte: naechteVon(u.e), text: "Unterkunft fällt weg: neues Bett nötig" } : null })),
      ...neu.map(({ p, c, haus }) => {
        const naechte = naechteVon(u.e);
        let art = "nicht_gelesen", gruppeId = null;
        const g = gruppen.find((x) => liste(x.engagementIds).includes(u.id) && !K.gruppeWeg.has(u.id) && x.plaetze != null && Number(x.plaetze) - liste(x.mitfahrerIds).length - (plaetzeFrei.get(x.id) || 0) > 0);
        if (fz && fz.f) art = "teamfahrzeug";
        else if (g) { art = "fahrgemeinschaft"; gruppeId = g.id; plaetzeFrei.set(g.id, (plaetzeFrei.get(g.id) || 0) + 1); }
        else if (c.w) art = "eigene_anreise";
        const minuten = c.w ? c.weg : null;
        const bArt = !c.bettNoetig ? "nicht_noetig" : !bettenGelesen ? "nicht_gelesen" : c.bett === "belegt" ? "belegt" : haus ? "frei" : "suchen";
        return { platz: p.key, funktion: p.funktion, personId: c.id, neu: !(u.muss && !c.umplan) && !(K.ohneFahrer.has(u.id) && K.ohneFahrer.get(u.id).has(c.id)), sicher: c.sicher, ...(c.zweit ? { zweitfunktion: true } : {}),
          gruende: [{ code: "ZULAESSIG", text: c.sicher ? `für ${p.funktion} zulässig, frei und ausgeruht` : `für ${p.funktion} zulässig, noch zu bestätigen: ${c.eintrag.gruende.map((x) => x.text).join("; ")}` }],
          fahrt: { art, minuten, km: c.w && c.w.km != null ? c.w.km : null, ankunft: c.w && c.ankunft != null ? c.ankunft : null, gruppeId, quelle: (c.w && c.w.quelle) || null,
            text: `${FAHRT_TEXT[art]}${minuten == null ? (art === "nicht_gelesen" ? "" : ", Fahrzeit nicht gelesen") : `, ${minuten} Min.`}${c.w && jetzt != null && c.ankunft != null ? `, frühestens ${uhr(c.ankunft)} Uhr da` : ""}` },
          unterkunft: { art: bArt, hausId: bArt === "frei" || bArt === "belegt" ? haus : null, naechte, text: bArt === "frei" && K.geraeumt.has(haus) ? BETT_GERAEUMT : BETT_TEXT_O[bArt] }, _c: c };
      }),
    ].sort((a, b) => cmp(a.platz, b.platz));
    // l'horloge vaut pour toute la Schicht qui ne tourne pas : rien de ce que l'on décide maintenant ne commence avant maintenant
    // (un véhicule seul, un coéquipier déjà sur place). Sans cela, une Schicht presque finie comptait comme sauvée en entier.
    const stockt = u.e.teilbar === true ? neu.length > 0 : K.ungetan(u) > 0;
    const jetztSpaet = jetzt == null || u.muss || !stockt ? 0 : Math.max(0, jetzt - u.segment.von);
    const spaet = Math.max(jetztSpaet ? verlustBei(u.segment, jetztSpaet) : 0, ...neu.map(({ c }) => c.spaet || 0)), uhrSpaet = Math.max(jetztSpaet, ...neu.map(({ c }) => c.uhrSpaet || 0));
    const proPlatz = u.e.teilbar === true ? netto(u.segment) * neu.length : K.ungetan(u) ? u.minuten : 0;
    wahl.push({ engagementId: u.id, baustelle: u.e.baustelle || "", segment: { ...u.segment }, zustand: "bereit", geschuetzt: u.gesch, umgeplant: u.muss,
      beginn: u.segment.von + uhrSpaet, minutenEntsperrt: u.muss ? 0 : Math.max(0, proPlatz - spaet * (u.e.teilbar === true ? neu.length : u.plaetze)), besetzung,
      fahrzeug: !u.fzBedarf ? null : fz && fz.f ? { fahrzeugId: fz.f.id, fahrerId: fz.fahrerId, art: fz.art, sicher: fz.sicher, text: `${fz.art === "uebergabe" && K.ohneFahrer.has(u.id) ? FZ_UEBERGABE_SCHEIN : FZ_ART[fz.art]}${fz.sicher ? "" : `, noch zu bestätigen: ${[...fz.gruende.map((g) => g.text), ...(fz.fahrerId ? [] : [FZ_TEXT.FAHRER_UNSICHER])].join("; ") || "Angaben fehlen"}`}` }
        : { fahrzeugId: null, fahrerId: null, art: "nicht_gelesen", sicher: false, text: FZ_ART.nicht_gelesen },
      _unsicher: u.unsicher });
  }
  // le juge commun rejoue l'option : son état fait foi (le plus prudent des deux)
  const o = { wahl };
  const danach = optionAnwenden(K.welt, stoerungRoh(K), o, { fuehrerschein: K.scheinVon });
  const nur = new Set(wahl.map((x) => x.engagementId));
  const richten = (welche) => gesamtPruefen({ ...danach, engagements: danach.engagements.filter((e) => welche.has(e.engagementId)) });
  const urteil = nur.size ? richten(nur) : { jeEngagement: [] };
  for (const x of wahl) {
    let j = urteil.jeEngagement.find((y) => y.engagementId === x.engagementId);
    // le juge ne donne un véhicule qu'une fois par CHAÎNE de Schichten qui se chevauchent (A–C–B), même si A et B se suivent sans se
    // chevaucher. Le véhicule étant déjà choisi, cette Schicht est rejugée seule : les autres usages restent dans `belegt`.
    if (j && j.zustand === "nicht_moeglich" && x.fahrzeug && x.fahrzeug.fahrzeugId && j.luecken.length && j.luecken.every((f) => f.domaene === "fahrzeug"))
      j = richten(new Set([x.engagementId])).jeEngagement[0] || j;
    const unsicher = x._unsicher || x.besetzung.some((b) => !b.sicher || (b.unterkunft && ["frei", "suchen", "nicht_gelesen"].includes(b.unterkunft.art))) || (x.fahrzeug && !x.fahrzeug.sicher);
    x.zustand = j && j.zustand === "nicht_moeglich" ? "nicht_moeglich" : unsicher || !j || j.zustand !== "bereit" ? "zu_bestaetigen" : "bereit";
    if (x.zustand === "nicht_moeglich") { x.minutenEntsperrt = 0; x.gruende = j.luecken.map((f) => ({ code: "RICHTER", text: `Der gemeinsame Richter lehnt ab: ${f.funktion || f.typ || f.domaene} fehlt` })); }
    delete x._unsicher;
  }
  const entsperrt = wahl.reduce((n, x) => n + x.minutenEntsperrt, 0), bedingt = wahl.filter((x) => x.zustand !== "bereit").reduce((n, x) => n + x.minutenEntsperrt, 0);
  const minuten = { entsperrt, sicher: entsperrt - bedingt, bedingt, verloren: K.vorher.minutenVerloren - entsperrt };
  const option = { rang, id: `option-${rang}`, minuten, stunden: Object.fromEntries(Object.entries(minuten).map(([k, n]) => [k, std(n)])), kosten: Object.fromEntries(KRITERIEN.map((k, i) => [k.key, l.v[i]])), wahl, nebenwirkungen: [], warum: [] };
  option.nebenwirkungen = nebenwirkungen(option, K);
  for (const x of wahl) for (const b of x.besetzung) { if (b._c && !b._c.sicher) OFFEN.set(b, liste(b._c.eintrag && b._c.eintrag.gruende).map((g) => `${b.personId}|${g.code}|${g.text}`)); delete b._c; }
  return option;
}
const stoerungRoh = (K) => {
  const zu = (m) => [...m].flatMap(([id, l]) => l.map((s) => ({ id, von: s.von, bis: s.bis })));
  return { ohnePersonen: zu(K.S.personen), ohneFahrzeuge: zu(K.S.fahrzeuge), ohneHaeuser: [...K.S.haeuser], ohneFuehrerschein: zu(K.S.scheine) };
};

/** Les effets croisés : ce que l'option coûte ou déplace ailleurs dans la chaîne. */
function nebenwirkungen(option, K) {
  const out = [], neue = option.wahl.flatMap((x) => x.besetzung.filter((b) => b.neu && !b.zweitfunktion).map((b) => ({ x, b })));
  const sag = (art, text, xs, personIds = [], minuten = null) => out.push({ art, text, ...(minuten == null ? {} : { minuten }), engagementIds: [...new Set(xs.map((x) => x.engagementId))], personIds: [...new Set(personIds)] });
  for (const art of ["suchen", "frei"]) {
    const l = option.wahl.flatMap((x) => x.besetzung.filter((b) => b.unterkunft && b.unterkunft.art === art).map((b) => ({ x, b })));
    const n = l.reduce((s, y) => s + y.b.unterkunft.naechte.length, 0);
    if (n) sag(art === "suchen" ? "UNTERKUNFT_SUCHEN" : "UNTERKUNFT_BELEGEN", art === "suchen" ? `Unterkunft nötig: ${n} ${n === 1 ? "Personennacht" : "Personennächte"} ohne Bett` : `${n} ${n === 1 ? "freies Bett" : "freie Betten"} belegen`, l.map((y) => y.x), l.map((y) => y.b.personId));
  }
  const spaet = option.wahl.filter((x) => x.beginn > x.segment.von);
  for (const x of spaet) sag("SPAETER_BEGINN", `Beginn erst um ${uhr(x.beginn)} Uhr statt ${uhr(x.segment.von)} Uhr`, [x], [], x.beginn - x.segment.von);
  const fz = option.wahl.filter((x) => x.fahrzeug && (x.fahrzeug.art === "uebergabe" || x.fahrzeug.art === "neu"));
  for (const x of fz) sag(x.fahrzeug.art === "uebergabe" ? "FAHRZEUG_UEBERGABE" : "FAHRZEUG_NEU", x.fahrzeug.art === "uebergabe" ? (K.ohneFahrer.has(x.engagementId) ? FZ_UEBERGABE_SCHEIN : "Schlüssel und Fahrzeug der ausgefallenen Person übernehmen") : "Ein freies Fahrzeug zuordnen", [x], x.fahrzeug.fahrerId ? [x.fahrzeug.fahrerId] : []);
  for (const x of option.wahl.filter((y) => y.umgeplant)) sag("UMPLANUNG", "Diese nicht bestätigte Schicht wird neu besetzt", [x], x.besetzung.filter((b) => b.neu).map((b) => b.personId));
  const wahl = new Map(option.wahl.filter((x) => x.zustand !== "nicht_moeglich").map((x) => [x.engagementId, x]));
  for (const z of liste(K.welt.personal && K.welt.personal.zuteilungen)) if (z && !wahl.has(z.engagementId) && istSegment(z.segment) && !faelltAus(K.S.personen, z.ressourceId, z.segment) && verlassen(z, wahl, K.ruhe))
    sag("UMPLANUNG", "Diese Person verlässt eine Schicht, die ohne Fahrer ohnehin ausfällt, und hilft hier", [z], [z.ressourceId]);
  const fern = neue.filter((y) => y.b.fahrt && y.b.fahrt.minuten != null && y.b._c && y.b._c.bettNoetig && (y.b.fahrt.minuten > K.regeln.pendelnMaxMinuten || (y.b.fahrt.km || 0) > K.regeln.pendelnMaxKm));
  for (const y of fern) sag("WEITE_ANREISE", `Weite Anreise: ${y.b.fahrt.minuten} Min. Fahrt`, [y.x], [y.b.personId], y.b.fahrt.minuten);
  // la semaine de chaque remplaçant
  const je = new Map();
  for (const { x, b } of neue) { const k = `${b.personId}|${K.woche(K.eVon.get(x.engagementId))}`; je.set(k, [...(je.get(k) || []), x]); }
  for (const [k, xs] of je) {
    const [pid, w] = k.split("|"), n = K.lastVon(pid, w) + xs.reduce((s, x) => s + arbeitsMinuten(dauer(x.segment)), 0);
    if (n > K.regeln.wocheMaxMinuten * 0.8) sag("WOCHE_VOLL", `Kommt damit auf ${std(n)} von höchstens ${std(K.regeln.wocheMaxMinuten)} in dieser Woche`, xs, [pid], n);
  }
  if (K.opt.nebenwirkungen === false) return out;                // une question « et sans lui ? » répétée cent fois : seul le verdict compte
  // une Schicht déjà ouverte ailleurs que cette personne aurait pu sauver
  const belegt = neue.map(({ x, b }) => ({ pid: b.personId, seg: x.segment }));
  if (belegt.length) {
    const nah = K.alle.filter((e) => !K.einheiten.some((u) => u.id === e.engagementId) && neueNah(e, belegt, K.ruhe));
    K._offenCache = K._offenCache || new Map();
    const fehlt = nah.filter((e) => !K._offenCache.has(e.engagementId));
    if (fehlt.length) for (const [id, l] of personalUrteil(K.nach, fehlt)) K._offenCache.set(id, l.filter((s) => !s.personId));
    for (const e of nah) for (const s of K._offenCache.get(e.engagementId) || []) {
      const kann = s.kandidaten.filter((c) => c.zulaessig).map((c) => c.ressourceId);
      const weg = kann.filter((id) => belegt.some((b) => b.pid === id && stoeren(b.seg, e.segment, K.ruhe)));
      if (!weg.length) continue;
      const bleibt = kann.length - weg.length;
      sag("FEHLT_ANDERSWO", bleibt ? `Für eine andere offene Schicht (${s.funktion}) bleiben ${bleibt} statt ${kann.length} mögliche Personen` : `Für eine andere offene Schicht (${s.funktion}) bleibt damit niemand mehr`, [{ engagementId: e.engagementId }], weg, bleibt ? null : plaetzeVon(e) * netto(e.segment));
    }
  }
  // l'enveloppe LV, si l'appelant l'a lue
  const huellen = K.opt.huellen || null;
  if (huellen) {
    const jeBau = new Map();
    for (const x of option.wahl) if (x.minutenEntsperrt) jeBau.set(x.baustelle, [...(jeBau.get(x.baustelle) || []), x]);
    for (const [b, xs] of jeBau) {
      const h = huellen[b];
      if (!h || !Number.isFinite(Number(h.restMinuten))) continue;
      const n = xs.reduce((s, x) => s + x.minutenEntsperrt, 0), danach = Number(h.restMinuten) - n;
      sag("LV_HUELLE", danach >= 0 ? `LV-Hülle: ${std(h.restMinuten)} übrig, danach ${std(danach)}` : `LV-Hülle reicht nicht: ${std(-danach)} darüber`, xs, [], n);
    }
  }
  for (const g of K.gruppen) {
    if (!liste(g.engagementIds).some((id) => K.gruppeWeg.get(id) === g)) continue;
    const wer = [g.fahrerId, ...liste(g.mitfahrerIds)].filter((id) => id && !faelltAus(K.S.personen, id, g.segment));
    const xs = option.wahl.filter((x) => liste(g.engagementIds).includes(x.engagementId));
    sag("FAHRGEMEINSCHAFT", `${wer.length} ${wer.length === 1 ? "Person" : "Personen"} der Fahrgemeinschaft informieren${xs.length ? "" : ": die Fahrt ist noch offen"}`, xs.length ? xs : liste(g.engagementIds).map((engagementId) => ({ engagementId })), wer);
  }
  return out;
}
const neueNah = (e, belegt, ruhe) => belegt.some((b) => stoeren(b.seg, e.segment, ruhe));

/** Le premier critère qui sépare deux coûts, dit en mots. */
function unterschied(a, b) {
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) {
    if (i === V.VORLIEBE) return { key: "vorliebe", text: `sonst gleich gut, vom Büro ${a[i] < b[i] ? "bevorzugt" : "weniger bevorzugt"}` };
    const k = KRITERIEN[i], zeit = ["geschuetztVerloren", "verloren", "bedingt"].includes(k.key), n = Math.abs(a[i] - b[i]);
    return { key: k.key, text: `${a[i] < b[i] ? "weniger" : "mehr"} ${k.text} (${zeit ? std(n) : k.key === "wegMinuten" ? `${n} Min.` : n})` };
  }
  return null;
}
const OFFEN = new WeakMap();   // une place d'une option → ce qui reste à confirmer pour cette personne (rien dans le résultat rendu)
/**
 * À critères égaux (décision du 26.12.2026) : 1) moins de points à confirmer, 2) moins cher, si le prix est connu des deux côtés (`opt.preise`, optimum/preise.js, ou `opt.preis(option)` → centimes ou null ;
 * un prix inconnu ne compare rien et ne vaut jamais 0), 3) moins de personnes, 4) moins de trajets. L'ordre des critères (KRITERIEN) passe toujours avant.
 */
const massVon = (o, preis) => {
  const l = o.wahl.filter((x) => x.zustand !== "nicht_moeglich").flatMap((x) => x.besetzung.filter((b) => b.neu)), ct = preis ? preis(o) : null;
  return { punkte: new Set(l.flatMap((b) => OFFEN.get(b) || [])).size, ct: Number.isFinite(ct) ? ct : null, personen: new Set(l.map((b) => b.personId)).size, fahrten: l.filter((b) => b.fahrt.art === "eigene_anreise" || b.fahrt.art === "nicht_gelesen").length };
};
export function gleichstandOrdnen(l) {
  const out = [...l].sort((a, b) => vergleich(a.v, b.v) || a.m.punkte - b.m.punkte || a.m.personen - b.m.personen || a.m.fahrten - b.m.fahrten || a.i - b.i);
  // les prix connus se rangent entre eux, à leurs places ; une option sans prix garde la sienne
  for (let von = 0, bis; von < out.length; von = bis) {
    bis = von + 1; while (bis < out.length && !vergleich(out[von].v, out[bis].v) && out[von].m.punkte === out[bis].m.punkte) bis += 1;
    const platz = []; for (let i = von; i < bis; i += 1) if (out[i].m.ct != null) platz.push(i);
    const je = platz.map((i) => out[i]); je.map((x, i) => [x, i]).sort((a, b) => a[0].m.ct - b[0].m.ct || a[1] - b[1]).forEach(([x], n) => { out[platz[n]] = x; });
  }
  return out;
}
function gleichauf(a, b, wer) {
  const teil = (n, eins, viele) => (n ? `${Math.abs(n)} ${Math.abs(n) === 1 ? eins : viele} ${n < 0 ? "weniger" : "mehr"}` : "");
  const l = [teil(a.punkte - b.punkte, "offener Punkt", "offene Punkte"), a.ct != null && b.ct != null && a.ct !== b.ct ? (a.ct < b.ct ? "günstiger" : "teurer") : "", teil(a.personen - b.personen, "Person", "Personen"), teil(a.fahrten - b.fahrten, "Fahrt", "Fahrten")].filter(Boolean);
  return l.length ? { code: "VERGLEICH_gleichauf", text: `Gleich viele Stunden wie ${wer}, aber ${l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}` : l[0]}` } : { code: "GLEICHWERTIG", text: `Gleichwertig mit ${wer}` };
}
function warum(option, andere, v, w, i, mass) {
  const n = option.wahl.filter((x) => !x.umgeplant && x.zustand !== "nicht_moeglich").length;
  const out = [{ code: "STUNDEN", text: `${option.stunden.entsperrt} werden frei, in ${n} ${n === 1 ? "Schicht" : "Schichten"}${option.minuten.verloren > 0 ? `; ${option.stunden.verloren} bleiben verloren` : ""}` }];
  if (option.minuten.bedingt) out.push({ code: "BEDINGT", text: `davon ${option.stunden.bedingt} erst nach Bestätigung` });
  if (andere && w) { const u = unterschied(v, w); out.push(u ? { code: `VERGLEICH_${u.key}`, text: `${i === 0 ? "Besser als Option 2" : "Nach Option 1"}: ${u.text}` } : gleichauf(mass[i], mass[i === 0 ? 1 : 0], i === 0 ? "Option 2" : "Option 1")); }
  return out;
}

/** Chaque candidat : gewählt (dans quelle option), möglich (et ce qui l'a fait passer derrière), ausgeschlossen (et pourquoi). */
function kandidatenErklaeren(alleK, optionen, K) {
  const je = new Map();                                            // eid|platz → candidats de la recherche
  for (const u of K.einheiten) u.offen.forEach((slot, i) => je.set(`${u.id}|${slot.platz}`, new Map(u.listen[i].map((c) => [c.id, c]))));
  const kosten = (c) => { const v = [...NULL_V]; v[V.VERLOREN] = c.spaet; v[V.UMPLAN] = c.umplan; v[V.BEDINGT] = c.sicher && !["braucht", "ungelesen"].includes(c.bett) ? 0 : 1; v[V.BETT_FREI] = c.bett === "braucht" ? 1 : 0; v[V.WEG_UNGELESEN] = c.wegUngelesen ? 1 : 0; v[V.WEG] = c.weg; return v; };
  const besser = { 1: "käme später an", 2: "müsste umgeplant werden", 3: "wäre erst noch zu bestätigen", 5: "bräuchte noch ein Bett", 7: "Fahrzeit nicht gelesen", 8: "längere Fahrt" };
  const erste = optionen[0];
  for (const k of alleK) {
    const c = (je.get(`${k.engagementId}|${k.platz}`) || new Map()).get(k.personId);
    if (!c) continue;
    if (K.opt.kurz === true) { k.stand = "moeglich"; continue; }   // kurz : l'appelant ne lit ni les raisons des candidats ni les véhicules (schwach.js, une réponse par panne)
    k.optionen = optionen.filter((o) => o.wahl.some((x) => x.engagementId === k.engagementId && x.besetzung.some((b) => b.funktion === k.funktion && b.personId === k.personId))).map((o) => o.rang);
    k.stand = k.optionen.length ? "gewaehlt" : "moeglich";
    const x = erste && erste.wahl.find((y) => y.engagementId === k.engagementId);
    const b = x && x.besetzung.find((y) => y.platz === k.platz);
    const vorbehalt = k.gruende;
    if (k.optionen.includes(1)) { k.gruende = [{ code: "GEWAEHLT", text: "in Option 1 eingeteilt" }, ...vorbehalt]; continue; }
    if (!x || !b) { k.gruende = [{ code: "TEAM_UNVOLLSTAENDIG", text: "zulässig, aber die Schicht wird in Option 1 nicht vollständig" }, ...vorbehalt]; continue; }
    const anderswo = erste.wahl.find((y) => y !== x && y.besetzung.some((z) => z.neu && z.personId === k.personId) && stoeren(y.segment, x.segment, K.ruhe));
    if (anderswo) { k.gruende = [{ code: "ANDERSWO_BESSER", text: "wird in Option 1 für eine andere Schicht gebraucht" }, ...vorbehalt]; continue; }
    const g = je.get(`${k.engagementId}|${k.platz}`).get(b.personId);
    const i = g ? kosten(c).findIndex((n, j) => n !== kosten(g)[j]) : -1;
    const schlechter = i >= 0 && kosten(c)[i] > kosten(g)[i];
    k.gruende = [{ code: schlechter ? `NACHRANG_${KRITERIEN[i].key}` : "GLEICHWERTIG", text: schlechter ? `möglich, aber ${besser[i] || KRITERIEN[i].text}${i === V.WEG ? ` (${c.weg} statt ${g.weg} Min.)` : ""}` : i < 0 ? "gleichwertig möglich" : "möglich, passt aber schlechter zu Fahrer, Fahrzeug oder Bett des Teams" }, ...vorbehalt];
  }
}

function fahrzeugeErklaeren(optionen, K, fahrzeugeFuer, teamGanz) {
  const out = [], erste = optionen[0];
  if (!K.fzGelesen) return out;
  for (const u of K.einheiten) {
    if (!u.fzBedarf || u.gesperrt) continue;
    const x = erste && erste.wahl.find((y) => y.engagementId === u.id);
    const team = x ? [...new Set(x.besetzung.map((b) => b.personId))] : teamGanz(u, []);
    const r = fahrzeugeFuer(u, team);
    if (r.fahrer.stand === "fehlt") { out.push({ engagementId: u.id, fahrzeugId: null, stand: "ausgeschlossen", optionen: [], gruende: [{ code: "FAHRER_FEHLT", text: FZ_TEXT.FAHRER_FEHLT }] }); continue; }
    for (const f of r.alle) {
      const in_ = optionen.filter((o) => o.wahl.some((y) => y.engagementId === u.id && y.fahrzeug && y.fahrzeug.fahrzeugId === f.f.id)).map((o) => o.rang);
      out.push({ engagementId: u.id, fahrzeugId: f.f.id, stand: in_.length ? "gewaehlt" : f.ok ? "moeglich" : "ausgeschlossen", optionen: in_,
        gruende: f.ok ? [{ code: `FZ_${f.art.toUpperCase()}`, text: FZ_ART[f.art] }, ...f.gruende.map((g) => ({ code: g.code, text: g.text }))] : f.gruende.map((g) => ({ code: g.code, text: ohneKennzeichen(g.text) })) });
    }
  }
  return out;
}
/** Le juge préfixe son motif par le Kennzeichen et cite d'autres Schichten : l'écran le sait par `fahrzeugId`. */
const ohneKennzeichen = (t) => { const i = t.indexOf(": "); return (i >= 0 ? t.slice(i + 2) : t).replace(/ \([^()]*[|:][^()]*\)$/, ""); };
