// ============================================================
//  PLANSPIEL · WENN-EINS P10 (compte 2, 22.12.2026, audit du Chef AU-6.15 et §8 ; clé planspiel:plan_konzept_1222) — DES VARIANTES VRAIMENT DIFFÉRENTES
//  pour des postes perdus : « Ersatz » (quelqu'un de libre), « Tausch » (quelqu'un tenu ailleurs change de Schicht : ce que cela ouvre là-bas est dit),
//  « Verstärkung » (de l'extérieur), « Absagen » (seulement si rien ne tient). Chacune est RECALCULÉE en entier par le même moteur.
//   · référence « ohne Eingriff » : ce qui tombe si personne ne fait rien ; c'est à elle que chaque gain se compare ;
//   · une variante absente dit pourquoi (`weg`), les personnes refusées sont comptées par motif, jamais nommées ;
//   · les contraintes de la personne (`grenzen`) valent pour tout le calcul : { ohne: [rid], mit: rid|null, keinTausch, keinExtern } ;
//   · aucune variante meilleure que « ohne Eingriff » : « keine geprüfte Lösung », rien n'est recommandé.
//  Autres événements (véhicule, lit, nouvel Auftrag…) : les possibilités de wennEinsOptionen1222.js, avec la même référence. PUR.
// ============================================================
import { dauerVon, durchspielenAsync, nameVon, uhrText, FIKTIV } from "./wennEinsModell1222.js";
import { kennzahlen, neuUnmoeglich, optionenRechnen, TAUSCH_MAX } from "./wennEinsOptionen1222.js";
import { funktionText } from "../../v2/ansicht/szenarienEcht/modell.js";
import { stundenText } from "../../v2/kern/zeit.js";

const liste = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x));
const RUHE = 660;
export const OHNE_GRENZEN = Object.freeze({ ohne: Object.freeze([]), mit: null, keinTausch: false, keinExtern: false });
export const grenzenKey = (g) => (g ? JSON.stringify([[...liste(g.ohne)].sort(), g.mit || null, !!g.keinTausch, !!g.keinExtern]) : "");

/** Les postes que l'événement vide : [{ eid, rolle, weg, segment, ort }]. */
export function verlorenePosten(b, r) {
  const seg = new Map(b.gezeigt.map((x) => [x.engagementId, x])), out = [];
  for (const [eid, x] of r.roh.je) { const s = seg.get(eid); if (s) for (const z of liste(b.l.a.eingabe.zuteilungen)) if (z.engagementId === eid && !z.zweitfunktion && x.weg.includes(z.ressourceId)) out.push({ eid, rolle: txt(z.rolle), weg: z.ressourceId, segment: s.segment, ort: s.baustelle }); }
  return out.sort((p, q) => p.segment.von - q.segment.von);
}
/** Si personne ne fait rien : { minuten, schichten, ab } — les Schichten que l'événement touche et que rien ne répare tout seul. */
export function ohneEingriff(b, r) {
  const vorher = new Set(r.zeilen.filter((z) => z.vorher === "nicht_moeglich").map((z) => z.id)); let minuten = 0, schichten = 0, ab = null;
  for (const z of r.zeilen) {
    if (z.vorher === "neu" || vorher.has(z.id) || z.nachher === "entfaellt") continue;   // un nouvel Auftrag non pris n'est pas une perte ; ce qui était déjà impossible ne l'est pas à cause de l'événement
    const x = r.roh.je.get(z.id), weg = x ? x.weg.length : 0; if (!weg && !z.fahrzeug && z.nachher !== "nicht_moeglich") continue;
    minuten += weg && b.teilbar && !z.fahrzeug && z.nachher !== "nicht_moeglich" ? weg * dauerVon(b, x.segment) : z.minuten; schichten += 1; ab = ab == null ? z.von : Math.min(ab, z.von);
  }
  return { minuten, schichten, ab };
}

const MOTIV = Object.freeze({ FUNKTION_FEHLT: "andere Funktion", SCHEIN_ABGELAUFEN: "Nachweis nicht gültig", DOSSIER_GESPERRT: "laut Akte nicht einsetzbar", GESPERRT: "nicht einsetzbar in dieser Zeit", NICHT_VERFUEGBAR: "hat Nein gesagt", AUSSERHALB_VERFUEGBARKEIT: "nur zu anderen Zeiten", ANDERWEITIG_EINGEPLANT: "schon eingeteilt", IN_LOESUNG_ANDERSWO: "schon eingeteilt", RUHE: "zu wenig Ruhezeit", BAUSTELLE_NICHT_ZUGELASSEN: "für diese Baustelle nicht vorgesehen" });
const slotVon = (r, p) => { const v = r.roh.g.personal.verdikte.find((y) => y.engagementId === p.eid); return liste(v && v.detail && v.detail.teams).flatMap((t) => liste(t.posten)).filter((s) => s.funktion === p.rolle); };
const kandidatenVon = (r, p) => { const s = slotVon(r, p)[0]; return s ? s.kandidaten : []; };
/** Pourquoi les autres ne peuvent pas : « 3 × andere Funktion, 2 × schon eingeteilt ». `frei` : admis et libres. */
export function absagen(b, r, p, ohne = []) {
  const n = new Map(), frei = [], anderswo = [];
  for (const k of kandidatenVon(r, p)) {
    if (k.ressourceId === p.weg || txt(k.ressourceId).startsWith(FIKTIV)) continue;
    const sagt = (t) => n.set(t, (n.get(t) || 0) + 1);
    if (ohne.includes(k.ressourceId)) sagt("von dir ausgeschlossen");
    else if (k.zulaessig && k.gruende.includes("IN_LOESUNG_ANDERSWO") && konflikt(b, r, k.ressourceId, p)) { anderswo.push(k.ressourceId); sagt("schon eingeteilt"); }
    else if (k.zulaessig) frei.push(k.ressourceId);
    else sagt(MOTIV[k.gruende[0]] || "nicht einsetzbar");
  }
  return { frei, anderswo, text: [...n].sort((x, y) => y[1] - x[1]).map(([t, k]) => `${k} × ${t}`).join(", ") };
}
/** L'autre Schicht visible qui empêche cette personne (chevauchement ou moins de 11 Std. de repos), ou null. */
function konflikt(b, r, rid, p) {
  const z = r.roh.g.personal.zuteilungen.find((y) => y.ressourceId === rid && y.engagementId !== p.eid && y.segment.von < p.segment.bis + RUHE && p.segment.von < y.segment.bis + RUHE);
  return z ? { eid: z.engagementId, fest: !!z.fest, sichtbar: b.gezeigt.some((x) => x.engagementId === z.engagementId) } : null;
}

const ohnePunkt = (t) => t.replace(/\.$/, "");
const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const namen = (b, ids) => { const l = [...new Set(ids.filter((x) => !txt(x).startsWith(FIKTIV)))].map((x) => nameVon(b, x)); return l.length <= 2 ? l.join(" und ") : `${l[0]} und ${l.length - 1} weitere`; };
const vergleich = (p, q) => p.k.verlust - q.k.verlust || p.k.abgesagt - q.k.abgesagt || p.k.fiktiv - q.k.fiktiv || p.k.geaendert - q.k.geaendert;

/** Ce qu'une variante apporte, ce qu'elle demande, ce qu'elle ouvre ailleurs. `sicher` : 0 tant qu'une seule réponse manque (audit §8). `soll` : minutes perdues « ohne Eingriff » ; `basis` : déjà perdues avant l'événement. */
export function urteil(b, r, posten, soll, basis) {
  const k = kennzahlen(b, r), eigene = new Set(posten.map((p) => p.eid)), rest = Math.max(0, k.nichtMoeglich + k.abgesagt - basis), gewinn = Math.max(0, soll - rest);
  const oeffnet = r.zeilen.filter((z) => !eigene.has(z.id) && z.nachher === "nicht_moeglich" && z.vorher !== "nicht_moeglich").map((z) => ({ id: z.id, text: `${z.wo} ${z.wann}`, minuten: z.minuten }));
  const wer = [...new Set([...r.roh.je.values()].flatMap((x) => x.ersatz))], echt = wer.filter((x) => !txt(x).startsWith(FIKTIV));
  const fehlt = [...new Set(r.zeilen.filter((z) => eigene.has(z.id)).flatMap((z) => z.fehlt))];
  const bedingung = [...(echt.length ? [`${namen(b, echt)} ${echt.length === 1 ? "sagt" : "sagen"} zu`] : []), ...(wer.length > echt.length ? ["Zusage von außen", "Nachweise geprüft"] : []),
    ...new Set(r.zeilen.filter((z) => eigene.has(z.id)).flatMap((z) => z.vorbehalt).map((t) => t.replace(/^[^:]*: /, "")).filter((t) => !/^fiktiver|^Zusage fehlt/.test(t)))];
  return { k, gewinn, sicher: k.bestaetigen > 0 || k.abgesagt > 0 ? 0 : gewinn, rest, oeffnet, bedingung, fehlt };
}

/**
 * → { optionen: [{ id, name, satz, wer, r, k, u, empfohlen, abgeraten }], referenz, weg: [{ name, grund }], auch: [{ rid, name }], keine, tauschGeprueft, tauschMoeglich, abgebrochen }
 * `r0` : le résultat des événements seuls ; `rechnen`, `weiter` : comme optionenRechnen.
 */
export async function variantenRechnen(b, ereignisse, r0, { rechnen, weiter = () => true, grenzen = OHNE_GRENZEN } = {}) {
  const posten = verlorenePosten(b, r0), basis = r0.vorher.minutenNichtMoeglich, referenz = ohneEingriff(b, r0), G = { ...OHNE_GRENZEN, ...(grenzen || {}) };
  if (!posten.length || liste(ereignisse).some((e) => e.art === "auftrag")) {
    const x = await optionenRechnen(b, ereignisse, r0, { rechnen, weiter });
    return { ...x, optionen: x.optionen.map((o) => ({ ...o, u: urteil(b, o.r, posten, referenz.minuten, basis) })), referenz, weg: [], auch: [], keine: false };
  }
  const ohne = G.ohne.flatMap((rid) => [...new Set(posten.map((p) => p.segment.von))].map((von) => ({ rid, von })));
  const spiel = (x = {}) => durchspielenAsync(b, ereignisse, rechnen, { ...x, ohne: [...ohne, ...liste(x.ohne)] });
  const frei0 = ohne.length ? await spiel() : r0, out = [], weg = []; let abgebrochen = false, geprueft = 0;
  if (!frei0 || frei0.fehler) return { optionen: [], referenz, weg, auch: [], keine: true, tauschGeprueft: 0, tauschMoeglich: 0, abgebrochen, fehler: true };
  const dazu = (id, name, satz, r, mehr = {}) => { const ids = [...r.roh.je.values()].flatMap((x) => x.ersatz); out.push({ id, name, satz, r, wer: namen(b, ids), ...mehr, u: urteil(b, r, posten, referenz.minuten, basis), k: kennzahlen(b, r) }); };
  const absage = posten.map((p) => absagen(b, frei0, p, G.ohne)), setzt = (rid) => posten.filter((p, i) => absage[i].frei.includes(rid)).map((p) => ({ rid, eid: p.eid, rolle: p.rolle }));

  // ① quelqu'un de libre : la personne demandée, sinon celle du récit de 05:43, sinon celle du calcul
  let A = null; const wunsch = [...(G.mit ? [setzt(G.mit)] : []), ...liste(ereignisse[0].wege).filter((w) => !G.ohne.includes(w.rid)).slice(0, G.mit ? 0 : 3).map((w) => [w])].filter((l) => l.length);
  for (const l of wunsch) { if (!weiter()) { abgebrochen = true; break; } const r = await spiel({ setzen: l }); if (r && !r.fehler && l.every((w) => { const x = r.roh.je.get(w.eid); return x && x.ersatz.includes(w.rid); })) { A = r; break; } }
  if (!A && !G.mit) A = frei0;
  const springt = A ? [...A.roh.je.values()].flatMap((x) => x.ersatz) : [];
  if (A && springt.length) dazu("ersatz", "Ersatz", `Der Plan bleibt. Es ${new Set(springt).size === 1 ? "springt" : "springen"} ein: ${namen(b, springt)}.`, A);
  else weg.push({ name: "Ersatz", grund: G.mit ? `${nameVon(b, G.mit)} kann hier nicht einspringen.` : `Niemand ist frei. ${absage[0].text || "Kein Kandidat gelesen"}.` });
  const auch = [...new Set(absage.flatMap((x) => x.frei))].filter((x) => !springt.includes(x)).slice(0, 6).map((rid) => ({ rid, name: nameVon(b, rid) }));

  // ② quelqu'un tenu ailleurs change de Schicht ; ce que cela ouvre là-bas est compté
  let moeglich = 0;
  if (G.keinTausch) weg.push({ name: "Tausch", grund: "Von dir ausgeschlossen: niemand soll seine Schicht wechseln." });
  else {
    const K = new Map(); let verdeckt = 0;
    posten.forEach((p, i) => { for (const rid of absage[i].anderswo) { const z = konflikt(b, frei0, rid, p); if (!z || !z.fest) continue; if (!z.sichtbar) { verdeckt += 1; continue; } const a = K.get(rid) || { loesen: [], setzen: [] }; a.loesen.push({ rid, eid: z.eid }); a.setzen.push({ rid, eid: p.eid, rolle: p.rolle }); K.set(rid, a); } });
    moeglich = K.size; let best = null;
    for (const [rid, x] of [...K].slice(0, TAUSCH_MAX)) {
      if (!weiter()) { abgebrochen = true; break; }
      const r = await spiel(x); geprueft += 1; if (!r || r.fehler) continue;
      const e = { r, rid, k: kennzahlen(b, r) }; if (!best || vergleich(e, best) < 0) best = e;
    }
    if (best) {
      const w = K.get(best.rid), wo = (eid) => { const x = b.gezeigt.find((y) => y.engagementId === eid); return x ? x.baustelle : ""; }, von = [...new Set(w.loesen.map((x) => wo(x.eid)))], nach = [...new Set(w.setzen.map((x) => wo(x.eid)))];
      const da = [...new Set(w.loesen.flatMap((x) => { const y = best.r.roh.je.get(x.eid); return y ? y.ersatz : []; }))];
      dazu("tausch", "Tausch", `${nameVon(b, best.rid)} geht von ${von.join(" und ")} nach ${nach.join(" und ")}.${da.length ? ` In ${von.join(" und ")} ${da.length === 1 ? "springt" : "springen"} ein: ${namen(b, da)}.` : ""}`, best.r);
    }
    else weg.push({ name: "Tausch", grund: moeglich ? "Kein Wechsel ließ sich rechnen." : verdeckt ? "Wer passt, arbeitet auf Baustellen ohne deine Berechtigung." : "Niemand mit der passenden Funktion ist zur selben Zeit anderswo eingeteilt." });
  }
  // ③ de l'extérieur : un renfort supposé par poste, jamais sûr
  if (G.keinExtern) weg.push({ name: "Verstärkung", grund: "Von dir ausgeschlossen: niemand von außen." });
  else if (!weiter()) abgebrochen = true;
  else {
    const V = posten.map((p, i) => { const s = [{ von: p.segment.von, bis: p.segment.bis }]; return { typ: "person", id: `${FIKTIV}${p.rolle}|${i}|0`, verfuegbar: s, eigenschaften: { funktionen: { [p.rolle]: { gueltig: s } }, sperren: [], nein: [], unsicher: [], fiktiv: true, baustellen: [p.ort], anzeige: "Verstärkung" } }; });
    const r = await spiel({ verstaerkung: V, setzen: posten.map((p, i) => ({ rid: V[i].id, eid: p.eid, rolle: p.rolle })) });
    if (r && !r.fehler) { const je = new Map(), tage = new Set(posten.map((p) => p.eid)).size; for (const p of posten) { const m = je.get(p.rolle) || new Map(); m.set(p.eid, (m.get(p.eid) || 0) + 1); je.set(p.rolle, m); }
      dazu("verstaerkung", "Verstärkung", `Von außen: ${[...je].map(([f, m]) => `${Math.max(...m.values())} × ${funktionText(f)}`).join(", ")}${tage > 1 ? ` für ${tage} Schichten` : ""}. Bett, Fahrt und Preis sind noch offen.`, r); }
    else weg.push({ name: "Verstärkung", grund: "Ließ sich nicht rechnen." });
  }
  // ④ renoncer : seulement si aucune variante ne tient les Schichten touchées
  const offen = neuUnmoeglich(A || frei0);
  if (!offen.length && A && springt.length) weg.push({ name: "Absagen", grund: "Nicht nötig: mit Ersatz hält jede Schicht." });
  else if (!weiter()) abgebrochen = true;
  else { const ids = (offen.length ? offen.map((z) => z.id) : posten.map((p) => p.eid)), r = await spiel({ absagen: ids }); if (r && !r.fehler) { const v = kennzahlen(b, r).abgesagt; dazu("absagen", "Absagen", `${mz(ids.length, "Schicht wird", "Schichten werden")} abgesagt. Verloren gehen ${ohnePunkt(stundenText(v))}.`, r); } }

  //  recommandée : le moins de pertes, jamais une annulation à égalité, puis sans aide extérieure, puis le moins de changements ; et seulement si elle fait mieux que ne rien faire
  const hilft = (o) => o.u.gewinn > 0 && o.id !== "absagen", beste = out.filter(hilft).reduce((m, o) => (!m || vergleich(o, m) < 0 ? o : m), null);
  const neun = (o) => o.u.oeffnet.reduce((s, x) => s + x.minuten, 0);
  const fertig = out.map((o) => ({ ...o, empfohlen: o === beste, abgeraten: o !== beste && neun(o) >= o.u.gewinn && neun(o) > 0 ? `Öffnet ${o.u.oeffnet.map((x) => x.text).slice(0, 2).join("; ")}: ${ohnePunkt(stundenText(neun(o)))}. fehlen dann dort.` : !o.u.gewinn && o.id !== "absagen" ? `Bringt nichts${o.u.fehlt.length ? `: es fehlt weiter ${o.u.fehlt.join(", ")}` : ""}.` : "" }));
  if (fertig.length > 3) { const i = fertig.findLastIndex((o) => !o.empfohlen && o.abgeraten), [x] = fertig.splice(i >= 0 ? i : 3, 1); weg.push({ name: x.name, grund: x.abgeraten || "Schwächer als die anderen drei." }); }
  return { optionen: fertig, referenz, weg, auch, keine: !beste, tauschGeprueft: geprueft, tauschMoeglich: moeglich, abgebrochen };
}
/** « Entscheiden bis » : le début de la première Schicht touchée — une limite sûre ; un délai plus court n'est pas inventé. */
export const spaetestens = (ref) => (ref && ref.ab != null ? uhrText(ref.ab) : null);
