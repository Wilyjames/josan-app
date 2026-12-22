// ============================================================
//  PLANSPIEL · WENN-EINS P2 (compte 2, 22.12.2026) — DEUX OU TROIS POSSIBILITÉS, chacune RECALCULÉE en entier par le même moteur
//  (wennEinsModell1222.js → szenario/gesamt.js), puis comparées. Clé planspiel:wenn_eins_optionen_1222. Rien n'est écrit.
//   · « Ersatz »       : le résultat de P1 (le plan reste, seuls les postes vides sont remplis) ;
//   · « Ohne … »       : le même calcul sans la (les) personne(s) que la première possibilité propose — un vrai autre remplaçant ;
//   · « Tausch »       : pour un poste resté vide, le moteur nomme les personnes admises mais tenues ailleurs dans sa solution
//                        (motif IN_LOESUNG_ANDERSWO) ; on en libère UNE, on recalcule tout, on garde l'échange s'il perd moins d'heures ;
//   · « Verstärkung »  : autant de renforts supposés que de postes vides (`fiktiv` : jamais sûrs), pour dire ce qu'il faudrait ;
//   · « Absagen »      : ce qui ne tient pas est annulé (le nouvel Auftrag d'abord) ; ses gens redeviennent libres pour le reste.
//  Une possibilité qui ne change rien n'est pas montrée. PUR (l'arrêt au-delà du temps est décidé par `weiter`, passé).
// ============================================================
import { dauerVon, durchspielenAsync, nameVon, uhrText, FIKTIV } from "./wennEinsModell1222.js";
import { gruppenWort, PROFIL_JE_ART } from "./wennEins1222.js";
import { funktionText } from "../../v2/ansicht/szenarienEcht/modell.js";
import { stundenText } from "../../v2/kern/zeit.js";

const liste = (x) => (Array.isArray(x) ? x : []);
export const TAUSCH_MAX = 8;
export const BUCHSTABEN = Object.freeze(["A", "B", "C"]);

/** Ce que les événements empêchent en plus : les lignes « nicht möglich » qui ne l'étaient pas. */
export const neuUnmoeglich = (r) => liste(r && r.zeilen).filter((z) => z.nachher === "nicht_moeglich" && z.vorher !== "nicht_moeglich");
const minuten = (z) => z.reduce((s, x) => s + x.minuten, 0);

/** Audit 1222 (C5) — une recherche arrêtée avant la fin laisse des postes SANS personne à « zu bestätigen » : les heures de ces Schichten, par id.
 *  Elles comptent comme non couvertes, sinon une possibilité qui remplit moins de postes passerait devant une autre. */
export function ohnePerson(b, r) {
  const stand = new Map(liste(r.zeilen).map((z) => [z.id, z])), sicht = new Map([...b.gezeigt, ...r.roh.k.neu].map((x) => [x.engagementId, x])), out = new Map();
  for (const e of r.roh.g.jeEngagement) {
    const x = sicht.get(e.engagementId), z = stand.get(e.engagementId); if (!x || (z && z.nachher !== "zu_bestaetigen")) continue;
    const v = r.roh.g.personal.verdikte.find((y) => y.engagementId === e.engagementId), leer = e.luecken.filter((f) => f.domaene === "personal").reduce((n, f) => n + (Number(f.anzahl) || 0), 0);
    if (!leer || !v || v.zustand === "nicht_moeglich") continue;
    out.set(e.engagementId, (b.teilbar ? leer : liste(x.posten).reduce((n, p) => n + (Number(p.anzahl) || 0), 0)) * dauerVon(b, x.segment));
  }
  return out;
}

/** Les chiffres comparables d'un résultat (minutes, personnes : jamais un id). */
export function kennzahlen(b, r) {
  const je = [...r.roh.je.values()], ersatz = je.flatMap((x) => x.ersatz.map((rid) => ({ rid, min: dauerVon(b, x.segment) })));
  const fiktiv = ersatz.filter((x) => String(x.rid).startsWith(FIKTIV)), echt = ersatz.filter((x) => !String(x.rid).startsWith(FIKTIV));
  const abgesagt = r.zeilen.filter((z) => z.abgesagt), summe = (l) => l.reduce((s, x) => s + x.min, 0), offen = [...ohnePerson(b, r).values()].reduce((s, m) => s + m, 0);
  return {
    nichtMoeglich: r.nachher.minutenNichtMoeglich, schichten: r.nachher.nichtMoeglich,
    abgesagt: minuten(abgesagt), abgesagtSchichten: abgesagt.length,
    fiktiv: summe(fiktiv), fiktivPersonen: fiktiv.length,
    bestaetigen: summe(ersatz), offen,
    geaendert: new Set([...echt.map((x) => x.rid), ...je.flatMap((x) => x.wechselt)]).size,
    verlust: r.nachher.minutenNichtMoeglich + minuten(abgesagt) + summe(fiktiv) + offen,   // ce qui n'est pas couvert par quelqu'un de l'équipe
  };
}
const fingerabdruck = (r) => JSON.stringify([...r.roh.je].map(([id, x]) => [id, [...x.ersatz].sort(), [...x.wechselt].sort()]).sort()) + r.zeilen.map((z) => `${z.id}${z.nachher}`).sort().join();

/** Les postes vides des Schichten perdues : [{ eid, funktion, anzahl, segment, ort }] (moteur : `luecken`, domaine personnel). */
export function leerePosten(r) {
  const weg = new Map(neuUnmoeglich(r).map((z) => [z.id, z]));
  return r.roh.g.jeEngagement.filter((e) => weg.has(e.engagementId)).flatMap((e) => e.luecken.filter((f) => f.domaene === "personal").map((f) => ({ eid: e.engagementId, funktion: String(f.funktion), anzahl: f.anzahl, segment: e.segment, ort: e.baustelle })));
}
/** Qui pourrait tenir un poste vide mais est tenu ailleurs dans la solution (jamais sur un chantier caché à ce lecteur). */
export function tauschKandidaten(b, r) {
  const offen = new Map(b.gezeigt.map((x) => [x.engagementId, x])), out = new Map();
  for (const p of leerePosten(r)) {
    const v = r.roh.g.personal.verdikte.find((y) => y.engagementId === p.eid);
    for (const t of liste(v && v.detail && v.detail.teams)) for (const slot of t.posten) if (!slot.ressourceId && slot.funktion === p.funktion)
      for (const k of slot.kandidaten) if (k.zulaessig && k.gruende.includes("IN_LOESUNG_ANDERSWO"))
        for (const z of r.roh.g.personal.zuteilungen) if (z.ressourceId === k.ressourceId && z.fest && z.engagementId !== p.eid && offen.has(z.engagementId)) out.set(`${z.ressourceId}§${z.engagementId}`, { rid: z.ressourceId, eid: z.engagementId });
  }
  return [...out.values()];
}
/** Les renforts supposés : un par poste vide, valable pour cette seule Schicht. */
export const verstaerkungFuer = (posten) => posten.flatMap((p, i) => Array.from({ length: p.anzahl }, (_, n) => {
  const s = [{ von: p.segment.von, bis: p.segment.bis }];
  return { typ: "person", id: `${FIKTIV}${p.funktion}|${i}|${n}`, verfuegbar: s, eigenschaften: { funktionen: { [p.funktion]: { gueltig: s } }, sperren: [], nein: [], unsicher: [], fiktiv: true, baustellen: [p.ort], anzeige: "Verstärkung" } };
}));

const namenKurz = (b, ids) => { const n = [...new Set(ids.map((r) => nameVon(b, r)))]; return n.length <= 2 ? n.join(" und ") : `${n[0]} und ${n.length - 1} weiteren`; };
const zaehlen = (posten) => { const m = new Map(); for (const p of posten) m.set(p.funktion, (m.get(p.funktion) || 0) + p.anzahl); return [...m].map(([f, n]) => `${n} × ${funktionText(f)}`).join(", "); };

/**
 * → { optionen: [{ id, name, satz, r, k, empfohlen }], tauschGeprueft, tauschMoeglich, abgebrochen }
 * @param r0       le résultat de P1 pour ces événements
 * @param rechnen  welt → résultat (Worker ou page) ; @param weiter  () => boolean (temps écoulé ou écran quitté → false)
 */
export async function optionenRechnen(b, ereignisse, r0, { rechnen, weiter = () => true } = {}) {
  const spiel = (eingriff) => durchspielenAsync(b, ereignisse, rechnen, eingriff);
  const out = [], sicht = new Set();
  const dazu = (id, name, satz, r) => { if (!r || r.fehler || out.length >= 3) return false; const f = fingerabdruck(r); if (sicht.has(f)) return false; sicht.add(f); const ids = [...r.roh.je.values()].flatMap((x) => x.ersatz).filter((y) => !String(y).startsWith(FIKTIV)); out.push({ id, name, satz, r, k: kennzahlen(b, r), wer: ids.length ? namenKurz(b, ids) : "" }); return true; };
  const ersatz0 = [...r0.roh.je.values()].flatMap((x) => x.ersatz.map((rid) => ({ rid, von: x.segment.von }))), verloren = neuUnmoeglich(r0);
  dazu("ersatz", ersatz0.length ? "Ersatz" : "Plan lassen", ersatz0.length ? `Der Plan bleibt. Es ${new Set(ersatz0.map((x) => x.rid)).size === 1 ? "springt" : "springen"} ein: ${namenKurz(b, ersatz0.map((x) => x.rid))}.` : "Der Plan bleibt, niemand springt ein.", r0);
  let geprueft = 0, moeglich = 0, abgebrochen = false;
  if (verloren.length) {
    // ① un échange : une personne tenue ailleurs, libérée ; gardé seulement s'il perd moins d'heures que « Ersatz »
    const kand = tauschKandidaten(b, r0); moeglich = kand.length;
    let best = null;
    for (const x of kand.slice(0, TAUSCH_MAX)) {
      if (!weiter()) { abgebrochen = true; break; }
      const r = await spiel({ loesen: [x] }); geprueft += 1;
      if (!r || r.fehler) continue;
      const k = kennzahlen(b, r), vor = best ? best.k : out[0].k;
      if (k.verlust < vor.verlust || (best && k.verlust === vor.verlust && k.geaendert < vor.geaendert)) best = { r, k, x };
    }
    if (best) dazu("tausch", "Tausch", `${nameVon(b, best.x.rid)} wechselt die Schicht.`, best.r);
    // ② ce qu'il faudrait de l'extérieur
    const leer = leerePosten(r0);
    if (!weiter()) abgebrochen = true;
    if (leer.length && weiter()) { const r = await spiel({ verstaerkung: verstaerkungFuer(leer) }); if (r && !r.fehler && kennzahlen(b, r).nichtMoeglich < out[0].k.nichtMoeglich) dazu("verstaerkung", "Verstärkung", `Von außen gebraucht: ${zaehlen(leer)}. Die Zusage fehlt noch.`, r); }
    // ③ renoncer : le nouvel Auftrag d'abord (rien n'est encore promis), sinon les Schichten qui ne tiennent pas
    if (!weiter()) abgebrochen = true;
    else {
      const neu = r0.roh.k.neu.map((n) => n.engagementId), nurNeu = neu.length > 0;
      const r = await spiel({ absagen: nurNeu ? neu : verloren.map((z) => z.id) });
      const weg = r && !r.fehler ? kennzahlen(b, r).abgesagt : 0, verlust = weg ? ` Verloren gehen ${stundenText(weg)}.` : "";   // une annulation est une perte, dite comme telle
      if (nurNeu) dazu("ablehnen", "Ablehnen", neu.length === 1 ? `Der neue Auftrag wird nicht angenommen.${verlust}` : `Die neuen Aufträge werden nicht angenommen.${verlust}`, r);
      else dazu("absagen", "Absagen", `Abgesagt: ${verloren.map((z) => `${z.wo} ${z.wann}`).slice(0, 3).join("; ")}${verloren.length > 3 ? ` und ${verloren.length - 3} weitere` : ""}.${verlust}`, r);
    }
  } else if (ersatz0.length) {
    // tout tient : d'autres remplaçants — d'abord sans aucun de ceux proposés, sinon sans l'un d'eux
    let ohne = [];
    for (let i = 0; i < 2; i += 1) {
      const da = out[out.length - 1].r, jetzt = [...da.roh.je.values()].flatMap((x) => x.ersatz.map((rid) => ({ rid, von: x.segment.von }))), versuche = [[...ohne, ...jetzt], ...(jetzt.length > 1 ? jetzt.slice(0, 3).map((x) => [...ohne, x]) : [])];
      let gut = null;
      for (const o of versuche) { if (!weiter()) { abgebrochen = true; break; } const r = await spiel({ ohne: o }); const k = r && !r.fehler ? kennzahlen(b, r) : null; if (k && k.bestaetigen > 0 && k.verlust <= out[0].k.verlust && !neuUnmoeglich(r).length) { gut = { r, o }; break; } }
      if (!gut) break;
      const ids = [...gut.r.roh.je.values()].flatMap((x) => x.ersatz);
      if (!dazu(`ersatz${i + 2}`, i ? "Noch ein Ersatz" : "Anderer Ersatz", `Der Plan bleibt. Es ${new Set(ids).size === 1 ? "springt" : "springen"} ein: ${namenKurz(b, ids)}.`, gut.r)) break;
      ohne = gut.o;
    }
  }
  // recommandée : le moins d'heures non couvertes par l'équipe ; à égalité jamais d'annulation (le client garde sa Schicht), puis le moins d'aide extérieure (rien n'est promis), puis le moins de personnes changées
  const besser = (p, q) => p.k.verlust - q.k.verlust || p.k.abgesagt - q.k.abgesagt || p.k.fiktiv - q.k.fiktiv || p.k.geaendert - q.k.geaendert;
  const beste = out.reduce((m, o) => (!m || besser(o, m) < 0 ? o : m), null);
  return { optionen: out.map((o) => ({ ...o, empfohlen: out.length > 1 && o === beste })), tauschGeprueft: geprueft, tauschMoeglich: moeglich, abgebrochen };
}

// ------------------------------------------------------------
//  LES MAILLONS : les heures en jeu, avant et après
// ------------------------------------------------------------
const GLIEDER = Object.freeze([["personal", "Personal", null], ["fahrzeug", "Fahrzeug", "fuhrpark"], ["bett", "Unterkunft", "unterkunft"], ["material", "Material", "material"]]);
/** → [{ id, name, vorher, nachher } | { id, name, text }] ; une Schicht à qui deux choses manquent compte dans les deux maillons (dit à l'écran). */
export function glieder(b, r) {
  const sicht = new Set([...b.gezeigt.map((x) => x.engagementId), ...r.roh.k.neu.map((n) => n.engagementId)]);
  const seg = new Map([...b.gezeigt, ...r.roh.k.neu].map((x) => [x.engagementId, x.segment])), min = (e) => { const x = b.netto && seg.get(e.engagementId); return x ? Math.round((e.minuten.gefordert / (x.bis - x.von)) * dauerVon(b, x)) : e.minuten.gefordert; }, je = (g) => g.jeEngagement.filter((e) => sicht.has(e.engagementId));
  const V = je(b.l.g), N = je(r.roh.g), out = [{ id: "auftrag", name: "Auftrag", vorher: stundenText(r.vorher.minuten), nachher: stundenText(r.nachher.minuten), wort: "zu leisten" }];
  for (const [id, name, recht] of GLIEDER) {
    if (recht && !b.leser.darf[recht]) { out.push({ id, name, text: "keine Berechtigung" }); continue; }
    const da = (pruef, l) => l.filter((e) => !recht || (pruef[e.engagementId] && pruef[e.engagementId][id] && pruef[e.engagementId][id].geprueft));
    const v = da(b.l.pruef, V), n = da(r.roh.k.pruef, N);
    if (!v.length && !n.length) { out.push({ id, name, text: "nicht geprüft" }); continue; }
    const s = (l) => l.filter((e) => e.luecken.some((f) => f.domaene === id)).reduce((x, e) => x + min(e), 0), a = s(v), z = s(n);
    out.push({ id, name, vorher: stundenText(a), nachher: stundenText(z), wort: "nicht gedeckt", mehr: z > a, weniger: z < a });
  }
  const k = kennzahlen(b, r);
  out.splice(2, 0, { id: "bestaetigung", name: "Bestätigung", nachher: stundenText(k.bestaetigen), wort: "neu einzuholen", nur: true, mehr: k.bestaetigen > 0 });
  return out;
}

/**
 * Audit 1222 (C5) : LE GAIN, chantier par chantier. `ohne` = les heures perdues si personne ne réagit aux événements ; `mit` = celles
 * qui restent perdues avec cette possibilité ; `gewinn` = ohne − mit (négatif : ce chantier paie pour un autre). Une Schicht tenue
 * seulement par un renfort supposé reste perdue. Un chantier retiré par l'événement lui-même n'est pas une perte de la possibilité.
 */
export function jeBaustelle(b, r) {
  const m = new Map(), leer = ohnePerson(b, r);
  for (const z of r.zeilen) {
    if (z.nachher === "entfaellt" && !z.abgesagt) continue;
    const roh = r.roh.je.get(z.id), koepfe = (n) => Math.min(z.minuten, n * dauerVon(b, roh.segment)), getroffen = z.weg.length > 0 || z.vorher === "neu" || !!z.fahrzeug || z.vorher === "nicht_moeglich";
    const fiktiv = roh ? roh.ersatz.filter((x) => String(x).startsWith(FIKTIV)).length : 0, nurKoepfe = b.teilbar && roh && z.weg.length > 0 && !z.fahrzeug && z.vorher !== "nicht_moeglich";
    const ohne = !getroffen ? 0 : nurKoepfe ? koepfe(z.weg.length) : z.minuten;
    const mit = z.nachher === "nicht_moeglich" ? (z.teil ? z.teil.offen : z.minuten) : z.nachher === "entfaellt" ? z.minuten : fiktiv ? (b.teilbar ? koepfe(fiktiv) : z.minuten) : leer.get(z.id) || 0;
    const x = m.get(z.wo) || { ort: z.wo, ohne: 0, mit: 0 }; x.ohne += ohne; x.mit += mit; m.set(z.wo, x);
  }
  return [...m.values()].map((x) => ({ ...x, gewinn: x.ohne - x.mit })).filter((x) => x.ohne || x.mit).sort((x, y) => y.gewinn - x.gewinn || x.ort.localeCompare(y.ort, "de"));
}
/** Les postes tenus aujourd'hui par le plan que cette possibilité déplace : [« Nom (Baustelle, quand) »] ; vide = aucun. */
export const verschoben = (r) => r.zeilen.flatMap((z) => liste(z.wechselt).map((n) => `${n} (bisher ${z.wo}, ${z.wann})`));

/** Ce qui manque encore aux Schichten que cette possibilité tient (lit, matériel, véhicule) : [« 1 × Bett (Süd, …) »]. */
export const nochOffen = (r) => r.zeilen.filter((z) => z.nachher === "zu_bestaetigen" && z.fehlt.length && (z.weg.length || z.vorher === "neu" || liste(z.wechselt).length)).map((z) => `${z.fehlt.join(", ")} (${z.wo}, ${z.wann})`);

/** Qui est touché : [{ was, wer: [noms] }], dans l'ordre de l'effet ; les renforts supposés n'y sont pas (ce ne sont pas des personnes). */
export function betroffene(b, r) {
  const m = { weg: new Map(), ersatz: new Map(), wechselt: new Map(), frei: new Map() };
  for (const x of r.roh.je.values()) for (const f of Object.keys(m)) for (const rid of x[f]) if (!String(rid).startsWith(FIKTIV)) m[f].set(rid, nameVon(b, rid));
  for (const rid of m.wechselt.keys()) m.ersatz.delete(rid);
  for (const rid of [...m.ersatz.keys(), ...m.weg.keys()]) m.frei.delete(rid);
  return [["fällt aus", m.weg], ["springt ein", m.ersatz], ["wechselt die Schicht", m.wechselt], ["wird frei", m.frei]].filter(([, x]) => x.size).map(([was, x]) => ({ was, wer: [...x.values()].sort((p, q) => p.localeCompare(q, "de")) }));
}

// ------------------------------------------------------------
//  LA PROPAGATION DANS LA VILLE, pas à pas
// ------------------------------------------------------------
const PROFIL_NAME = Object.freeze({ "prof.teamleiter": "Teamleiter", "prof.fuhrpark": "Fuhrpark", "prof.unterkunft": "Unterkunft", "prof.verwaltung": "Verwaltung", "prof.projektmanager": "Projektmanager" });
const schichten = (n) => `${n} ${n === 1 ? "Schicht" : "Schichten"}`;
/** [{ titel, text, marken: { karte, orte, signal? } }] — la ville ne porte que des mots, les chiffres restent dans le texte. */
export function stadtSchritte(b, r0, namen, option, projekte = null) {
  const EL = "prof.einsatzleiter", S = "org.sinne", steps = [], karte = {};
  const pas = (titel, text, neu, orte, von = null) => { Object.assign(karte, neu); const nach = orte.filter((o) => o !== von); steps.push({ titel, text, marken: { karte: { ...karte }, orte: [...new Set([...(von ? [von] : []), ...orte])], ...(von && nach.length ? { signal: { von, nach } } : {}) } }); };
  pas("Es passiert", r0.ereignisse.map((e) => namen.get(e.id)).join(" · "), { [S]: ["Probe: Ereignis", "gold"] }, [S]);
  const z = r0.zeilen;
  pas("Die Einsatzleitung sieht es", z.length ? `${schichten(z.length)} im Spiel, zusammen ${stundenText(minuten(z))}` : "Keine Schicht dieser Woche wird anders.", { [EL]: z.length ? ["Probe: Schichten offen", "rot"] : gruppenWort([]) }, [EL], S);
  const orteVon = (l) => [...new Set(l.map((x) => x.wo).filter((o) => !/^Neuer Auftrag/.test(o)))].join(", ");
  const je = new Map();
  for (const e of r0.ereignisse) for (const p of PROFIL_JE_ART[e.art] || []) je.set(p, [...(je.get(p) || []), e]);
  for (const [p, ev] of je) {
    const hier = z.filter((x) => ev.some((e) => x.ursachen.includes(e.id)));
    pas(`${PROFIL_NAME[p] || "Stelle"} ist betroffen`, `${ev.map((e) => namen.get(e.id)).join(" · ")}${hier.length ? (orteVon(hier) ? `: ${orteVon(hier)}` : "") : ": keine Schicht wird dadurch anders"}`, { [p]: hier.length ? ["Probe: betroffen", "gold"] : gruppenWort([]) }, [p], EL);
  }
  const R = option ? option.r : r0, bau = {}, orte = [], namenBau = [];
  ["A", "B", "C"].forEach((k, i) => { const p = liste(projekte)[i], hier = p && p.name ? R.zeilen.filter((x) => x.wo === p.name) : []; if (hier.length) { bau[`bs.${k}`] = gruppenWort(hier); orte.push(`bs.${k}`); namenBau.push(p.name); } });
  if (option) pas(`Möglichkeit ${option.buchstabe}: ${option.name}`, option.satz, { "org.sim": ["Probe: durchgerechnet", "ok"] }, ["org.sim"], EL);
  // un effet croisé : la possibilité elle-même fait manquer un lit ou un véhicule, sans qu'un événement ne l'ait annoncé
  const sicht = glieder(b, R);
  for (const [id, p, text] of [["bett", "prof.unterkunft", "Mit der neuen Besetzung fehlt ein Bett"], ["fahrzeug", "prof.fuhrpark", "Mit der neuen Besetzung fehlt ein Fahrzeug"]]) {
    if (karte[p] || !sicht.some((x) => x.id === id && x.mehr)) continue;
    const hier = R.zeilen.filter((x) => x.fehlt.some((t) => (id === "bett" ? /Bett/ : /Fahrzeug|Fahrer|Sitz/).test(t)));
    pas(`${PROFIL_NAME[p]} ist betroffen`, `${text}${hier.length && orteVon(hier) ? `: ${orteVon(hier)}` : "."}`, { [p]: ["Probe: betroffen", "gold"] }, [p], option ? "org.sim" : EL);
  }
  if (orte.length) pas("Auf den Baustellen", namenBau.join(", "), bau, orte, EL);
  const n = R.nachher, ende = n.nichtMoeglich ? `${schichten(n.nichtMoeglich)} ${n.nichtMoeglich === 1 ? "bleibt" : "bleiben"} nicht möglich (${n.stundenNichtMoeglich}).` : "Keine Schicht bleibt unmöglich.";
  pas("So steht es danach", ende, { [EL]: gruppenWort(R.zeilen) }, [EL], option ? "org.sim" : null);
  return steps;
}
/** « bis Do 24.12.2026, 18:00 Uhr » : la première décision à prendre quand une Frist est supposée. */
export const ersteFrist = (r) => { const l = liste(r && r.zeilen).map((z) => z.entscheidung).filter((e) => e && !e.vorbei).sort((x, y) => x.bis - y.bis); return l.length ? uhrText(l[0].bis) : null; };
