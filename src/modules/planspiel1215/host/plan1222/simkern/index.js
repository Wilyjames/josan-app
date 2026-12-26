// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LE MOTEUR UNIQUE : rechnen(eingang, ereignisse, opt) → ERGEBNIS (contrat : _vertrag.js).
//  PUR et SYNCHRONE : ni réseau, ni horloge, ni écriture ; l'état reçu n'est jamais modifié.
//  Le chemin : lire la copie (lesen.js) → poser les événements (ereignisse.js) → juger chaque Schicht sans chercher (lage.js),
//  avant et après → chercher la meilleure combinaison (optimum/) → rejouer chaque option avec le MÊME juge → ranger (wirkung.js).
// ============================================================
import { besteKombination, optionAnwenden, stoerungAnwenden } from "../optimum/kombination.js";
import { berlinMinuten } from "../../../../v2/kern/zeit.js";
import { vielleichtDa, NICHT_EINDEUTIG } from "../../../../v2/anschluss/personEindeutig1222.js";
import { RUHE_STANDARD } from "../../../../v2/personal/motor.js";
import { SIMKERN_VERTRAG, EREIGNIS } from "./_vertrag.js";
import { liste, istIsoTag, weltLesen, weltGemerkt, mitWochen, wochenZwischen, fahrerSetzen, scheinVon } from "./lesen.js";
import { ereignissePruefen, fensterTage, fakten, anwenden } from "./ereignisse.js";
import { schichtenLesen, schneiden, lageVon, plaetzeVon, wagenVon, nettoMinuten } from "./lage.js";
import { verlustJeGlied, ketteBauen, bedingungenBauen, profileBauen, markenBauen, vorzeichen } from "./wirkung.js";
import { optionLesen, nacharbeit, optionTitel } from "./optionen.js";
import { segmentWort, stundenText, satzRein } from "./worte.js";

export { EREIGNIS, FELDER, pflichtFelder, SIMKERN_VERTRAG } from "./_vertrag.js";
export { merkNeu } from "./lesen.js";
export { SIGNALE } from "./signale.js";
export { signalVerzeichnis } from "./signale117.js";
export { ablaufVerzeichnis } from "./ablaeufe.js";

const SCHNITT = {   // les causes que seul le moteur OPTIMUM voit : le conducteur du groupe, la maison
  FAHRER_WEG: { glied: 4, grund: { code: "FAHRER_WEG", text: "Der Fahrer der Fahrgemeinschaft fällt aus", bedingung: "fahrt" } },
  BETT_WEG: { glied: 4, grund: { code: "BETT_WEG", text: "Die Unterkunft des Teams fällt weg", bedingung: "unterkunft" } },
};
const nichts = (grund, mehr = {}) => ({ vertrag: SIMKERN_VERTRAG, schreibt: false, gelesen: false, grund, gerechnetFuer: null, ereignisse: [], abgelehnt: [], lage: null, kette: [], bedingungen: [], profile: [],
  schichten: [], woche: [], optionen: [], ohneOption: null, alarm: null, marken: [], summe: null, nichtGelesen: [], suche: null, ...mehr });

/** Ce qui ne dépend pas de l'événement : l'état avec ses semaines, la semaine lue et jugée. `merk` (opt.merk) : gardé pour les événements suivants (lesen.js, merkNeu). */
function vorher(E, montage, merk) {
  const je = merk ? merk.get(E.stand) || merk.set(E.stand, new Map()).get(E.stand) : null, k = `vorher|${montage.join()}`;
  if (je && je.has(k)) return je.get(k);
  const stand0 = mitWochen(E.stand, montage), alt = weltGemerkt(stand0, montage, merk), v = { stand0, alt, geplant: new Map(), S0: null };
  if (alt.gelesen) {
    for (const z of liste(alt.welt.personal.zuteilungen)) v.geplant.set(z.engagementId, [...(v.geplant.get(z.engagementId) || []), { ressourceId: z.ressourceId, rolle: String(z.rolle || "") }]);
    if (je) { v.S0 = schichtenLesen(alt.welt, { geplant: v.geplant }); je.set(k, v); }
  }
  return v;
}

/** Autant d'options comparées partout (la nuit n'en rend qu'une, l'écran trois) : à égalité, la même arrive en tête. */
const SUCHEN = 3;
export function rechnen(eingang, ereignisse = [], opt = {}) {
  const E = eingang || {}, heute = E.heute;
  if (!istIsoTag(heute)) return nichts("Der heutige Tag fehlt.");
  const { gut: roh0, abgelehnt } = ereignissePruefen(ereignisse, { heute, katalog: E.katalog });
  const jetzt = Number.isInteger(E.jetzt) ? E.jetzt : berlinMinuten(heute, "00:00");
  const tage = fensterTage(roh0, heute); if (istIsoTag(opt.bis) && opt.bis > tage.bis) tage.bis = opt.bis;
  const montage = wochenZwischen(tage.von, tage.bis);
  if (!E.stand || !Array.isArray(E.stand.weeks) || !E.stand.weeks.length) return nichts("Der Wochenplan ist nicht gelesen.", { abgelehnt });
  const vor0 = vorher(E, montage, opt.merk || null), { stand0, alt, geplant } = vor0;
  if (!alt.gelesen) return nichts(alt.grund, { abgelehnt });
  const sonntag = alt.bis;
  // un écran peut nommer quelqu'un par « name:… » (sa case n'a pas d'id) : la même personne, si le nom est unique ; sinon refusé et dit
  const gut = [];
  for (const e of roh0) { const id = e.personId == null ? null : alt.idVon(e.personId); if (id && alt.mehrdeutig.has(id)) abgelehnt.push({ id: e.id, art: e.art, grund: NICHT_EINDEUTIG }); else gut.push(id ? { ...e, personId: id } : e); }

  // ---- ① poser ---------------------------------------------------------------------------------------------
  const stand1 = fakten(stand0, gut, { sonntag });
  const gelesen1 = stand1 === stand0 ? alt : weltLesen(stand1, montage);
  const A = anwenden(gelesen1.welt, alt.welt, gut, { sonntag, ln: E.ln, stand: E.stand, jetzt: Number.isInteger(E.jetzt) ? E.jetzt : null });
  abgelehnt.push(...A.abgelehnt);

  // ---- ② juger, avant et après, sans chercher ----------------------------------------------------------------
  const imBild = (s) => alt.inFenster(s.segment), vorbei = (s) => s.segment.bis <= jetzt;
  const S0 = vor0.S0 || schichtenLesen(alt.welt, { geplant });
  const weltDanach = fahrerSetzen(stoerungAnwenden(A.welt, A.stoerung), stand1);
  const S1 = schichtenLesen(weltDanach, { geplant });
  // la règle de la maison vaut aussi pour l'auto : une Schicht déjà partie finit avec lui, TÜV ou panne valent pour les suivantes (25.12.2026, beweis-wirkung.mjs)
  if (Number.isInteger(E.jetzt)) for (const [id, s] of S1) if (s.segment.von < jetzt && !vorbei(s) && S0.has(id) && [...s.gruende, ...S0.get(id).gruende].every((g) => g.bedingung === "fahrzeug")) S1.set(id, S0.get(id));
  // ce que la personne laisse : les places perdues par l'événement
  const nochDa = new Set(liste(weltDanach.personal.zuteilungen).map((z) => `${z.engagementId}|${z.ressourceId}|${z.rolle}`));
  const verloren = liste(alt.welt.personal.zuteilungen).filter((z) => !A.weg.has(z.engagementId) && (!nochDa.has(`${z.engagementId}|${z.ressourceId}|${z.rolle}`)
    || (S1.has(z.engagementId) && A.geaendert.has(z.engagementId) && !S1.get(z.engagementId).personen.includes(z.ressourceId))));

  // ---- ③ chercher --------------------------------------------------------------------------------------------
  const neuOffen = [...S1.values()].filter((s) => imBild(s) && !vorbei(s) && s.zustand === "offen" && (A.auchOffene || !S0.has(s.id) || S0.get(s.id).zustand !== "offen" || S0.get(s.id).minutenOffen < s.minutenOffen)).map((s) => s.id);
  // seul le conducteur manque (permis) : OPTIMUM cherche des personnes, pas un permis. On libère donc sa place dans CETTE Schicht, pour que
  // quelqu'un d'autre, avec permis, la prenne ; lui-même reste disponible ailleurs.
  const fahrerTausch = A.fahrerPruefen.filter((x) => { const s = S1.get(x.engagementId); return s && !vorbei(s) && s.zustand === "offen" && s.gruende.every((g) => g.code === "FAHRZEUG_FEHLT"); });
  let stoerungK = fahrerTausch.length ? { ...A.stoerung, ohnePersonen: [...A.stoerung.ohnePersonen, ...fahrerTausch.map((x) => ({ id: x.personId, ...S1.get(x.engagementId).segment }))] } : A.stoerung;
  // aussi les pannes que l'app connaît déjà : leur véhicule est cherché avec le reste. De même quand l'événement rouvre tout le tableau
  // (Baustelle finie, Schicht annulée, nouvelle personne) : c'est alors la même recherche que pour la semaine entière, véhicules compris,
  // sinon deux écrans donnent deux plans pour la même semaine (l'un avec les véhicules qui ne servent plus, l'autre sans).
  const ganz = opt.umfang === "alle" || A.auchOffene;
  if (ganz) {
    // seulement pour les heures où il manque : un TÜV qui finit jeudi ne retire pas le véhicule lundi (25.12.2026, beweis-zufall.mjs)
    const kaputt = [...S1.values()].filter((s) => (!opt.nurBild || imBild(s)) && s.gruende.some((g) => g.code === "FAHRZEUG_WEG")).flatMap((s) => wagenVon(weltDanach, s, new Set(s.personen)).map((id) => ({ id, von: s.segment.von, bis: s.segment.bis })));
    if (kaputt.length) stoerungK = { ...stoerungK, ohneFahrzeuge: [...stoerungK.ohneFahrzeuge, ...kaputt] };
  }
  for (const x of fahrerTausch) verloren.push(...liste(alt.welt.personal.zuteilungen).filter((z) => z.engagementId === x.engagementId && z.ressourceId === x.personId));
  // un nom que deux personnes portent travaille à ce moment-là : aucune des deux n'est proposée, repos compris
  const vielleicht = vielleichtDa(alt.welt.personal.zuteilungen, alt.mehrdeutig);
  if (vielleicht.length) stoerungK = { ...stoerungK, ohnePersonen: [...stoerungK.ohnePersonen, ...vielleicht.flatMap((z) => ohneEigene(z.ressourceId, { von: z.segment.von - RUHE_STANDARD, bis: z.segment.bis + RUHE_STANDARD }, alt.welt.personal.zuteilungen))] };
  // qui n'est que dans le plan garde sa place ; il n'est proposé nulle part ailleurs
  if (alt.fremd.length) stoerungK = { ...stoerungK, ohnePersonen: [...stoerungK.ohnePersonen, ...alt.fremd.flatMap((id) => ohneEigene(id, { von: 0, bis: 9e12 }, A.welt.personal.zuteilungen))] };
  const K = besteKombination(A.welt, stoerungK, { jetzt: Number.isInteger(E.jetzt) ? E.jetzt : null, anzahl: opt.anzahl || 3, suchen: SUCHEN, preise: E.preise || null, umfang: ganz ? (opt.nurBild ? liste(A.welt.engagements).filter((e) => alt.inFenster(e.segment)).map((e) => e.engagementId) : "alle") : Array.isArray(opt.umfang) ? opt.umfang : neuOffen, beweglich: opt.beweglich || [],
    wege: E.wege || null, gruppen: liste(E.gruppen).map((g) => ({ ...g, mitfahrerIds: liste(g.mitfahrerIds).filter((id) => !verloren.some((z) => String(z.ressourceId) === String(id) && liste(g.engagementIds).includes(z.engagementId))) })), huellen: E.huellen || null, fuehrerscheine: scheinVon(stand1, berlinMinuten(alt.bis, "23:59")), ...(opt.grenzeKnoten ? { grenzeKnoten: opt.grenzeKnoten } : {}) });
  /** Les coupures que le juge ne voit pas seul. `gerettet` : les Schichten qu'une option a réglées. */
  const zuschnitt = (S, { gerettet = new Set(), nachgearbeitet = false } = {}) => {
    for (const b of K.betroffen) {
      const s = S.get(b.engagementId); if (!s || vorbei(s) || gerettet.has(b.engagementId)) continue;
      for (const u of b.ursachen) {
        if (!SCHNITT[u.code]) continue;
        S.set(s.id, schneiden(S.get(s.id), SCHNITT[u.code]));
      }
    }
    for (const x of A.haengt) for (const id of x.engagementIds) {
      const s = S.get(id); if (!s) continue;
      S.set(id, nachgearbeitet ? { ...s, zustand: s.zustand === "offen" ? "offen" : "zu_bestaetigen" }
        : schneiden(s, { glied: x.glied, grund: { code: "HAENGT", text: x.ereignis.titel, bedingung: x.bedingung } }));
    }
    for (const e of gut) if (e.art === EREIGNIS.ausfall && e.bedingung && !nachgearbeitet) for (const z of verloren.filter((y) => y.ressourceId === String(e.personId))) {
      const s = S.get(z.engagementId); if (s && s.minutenOffen) S.set(s.id, { ...s, bed: { ...s.bed, [e.bedingung]: "rot" }, gruende: [...s.gruende, { code: "PERSON_REGEL", text: e.titel, bedingung: e.bedingung }] });
    }
    // une Schicht déjà finie garde l'état qu'elle avait, sauf ce qui la suit (LN, Bilanz)
    for (const s of [...S.values()]) if (vorbei(s) && S0.has(s.id) && !A.haengt.some((x) => x.engagementIds.includes(s.id))) S.set(s.id, S0.get(s.id));
    return [...S.values()].filter(imBild);
  };
  const vor = [...S0.values()].filter(imBild), nach = zuschnitt(S1);
  const weg = vor.filter((s) => A.weg.has(s.id));

  // ---- ④ ranger -----------------------------------------------------------------------------------------------
  const kette = ketteBauen(verlustJeGlied(vor), verlustJeGlied(nach, weg));
  const w = alt.welt, gelesen = { person_regel: !!(w.personal.quellen && w.personal.quellen.Qualifikationen === "gelesen"), einweisung: false, fahrzeug: !!(w.fahrzeug && Array.isArray(w.fahrzeug.fahrzeuge)),
    fahrt: Array.isArray(E.gruppen), unterkunft: !!(w.betten && Array.isArray(w.betten.unterkuenfte) && w.betten.unterkuenfte.length), material: !!(w.material && Array.isArray(w.material.artikel)), kraftstoff: false, system: false };
  const bedingungen = bedingungenBauen(vor, nach, { gelesen, hinweis: w.betten && Array.isArray(w.betten.unterkuenfte) && !w.betten.unterkuenfte.length ? { unterkunft: "Es ist noch keine Unterkunft angelegt." } : {} });   // aucune maison : ni « erfüllt », ni une panne de lecture
  const wirksam = gut.filter((e) => A.saetze.some((s) => s.id === e.id && s.wirkt));
  const profile = profileBauen(wirksam, kette, bedingungen);
  const alt1 = new Map(vor.map((s) => [s.id, s])), neu1 = new Map(nach.map((s) => [s.id, s]));
  const schichten = [...new Set([...alt1.keys(), ...neu1.keys()])].map((id) => {
    const a = alt1.get(id) || null, b = neu1.get(id) || null, s = b || a;
    const anders = !a || !b || a.zustand !== b.zustand || a.minuten !== b.minuten || a.minutenOffen !== b.minutenOffen || a.segment.von !== b.segment.von || a.segment.bis !== b.segment.bis || a.personen.join() !== b.personen.join();
    if (!anders) return null;
    return { schichtId: id, baustelle: s.baustelle, segment: s.segment, wann: segmentWort(s.segment), minuten: s.minuten, minutenOffen: b ? b.minutenOffen : a.minuten, vorher: a ? a.zustand : null, danach: b ? b.zustand : "faellt_weg", glied: b ? b.glied : 1,
      gruende: b ? b.gruende : [{ code: "FAELLT_WEG", text: "Die Schicht steht nicht mehr im Auftrag", bedingung: null }], personen: s.personen, verloren: verloren.filter((z) => z.engagementId === id).map((z) => z.ressourceId).filter((x, i, l) => l.indexOf(x) === i) };
  }).filter(Boolean).sort((x, y) => x.segment.von - y.segment.von || (x.schichtId < y.schichtId ? -1 : 1));
  const lageDanach = lageVon(nach);

  // ---- ⑤ les options, rejouées ----------------------------------------------------------------------------------
  const kontext = { stand: stand0, namen: alt.namen, verloren, gruppen: E.gruppen, ln: E.ln, abwesend: new Set(wirksam.filter((e) => [EREIGNIS.krank, EREIGNIS.unfall, EREIGNIS.ausfall].includes(e.art)).map((e) => String(gut.find((x) => x.id === e.id).personId))) };
  const nachB = A.haengt.length ? nacharbeit(A.haengt, { stand: E.stand }) : null;
  const optionBauen = (o, rang) => {
    const welt = o ? fahrerSetzen(optionAnwenden(A.welt, stoerungK, o, { fuehrerschein: scheinVon(stand1, berlinMinuten(alt.bis, "23:59")) }), stand1) : weltDanach;
    const wahl = new Map(o ? o.wahl.filter((x) => x.zustand !== "nicht_moeglich").map((x) => [x.engagementId, x]) : []);
    const S = schichtenLesen(welt, { geplant });
    for (const [id, x] of wahl) { const s = S.get(id); if (!s || s.zustand === "offen") continue;
      const spaet = Math.max(0, nettoMinuten(x.segment) - nettoMinuten({ von: Math.max(x.beginn, x.segment.von), bis: x.segment.bis })) * plaetzeVon({ posten: (A.welt.engagements.find((e) => e.engagementId === id) || {}).posten });
      S.set(id, { ...s, zustand: x.zustand === "bereit" ? s.zustand : "zu_bestaetigen", ...(spaet ? { minutenOffen: Math.min(s.minuten, spaet), glied: 4 } : {}) }); }
    const danach = zuschnitt(S, { gerettet: new Set(wahl.keys()), nachgearbeitet: true }), je = new Map(danach.map((s) => [s.id, s]));
    let gerettet = 0, sicher = 0, vorherOffen = 0;   // vorherOffen : les heures rendues à des Schichten déjà vides avant l'événement
    for (const s of nach) { const d = je.get(s.id); if (!d) continue; const m = s.minutenOffen - d.minutenOffen; gerettet += m; if (d.zustand === "gedeckt") sicher += m; const a = alt1.get(s.id); if (m > 0 && a) vorherOffen += Math.min(m, a.minutenOffen); }
    const lage = lageVon(danach), t = o ? optionLesen(o, kontext) : { schritte: [], aktionen: [], handarbeit: [], effekte: [] };
    if (nachB) { t.schritte.push(...nachB.schritte); t.handarbeit.push(...nachB.handarbeit); t.aktionen.push(...nachB.aktionen); }
    return { id: `option-${rang}`, rang, titel: o ? [optionTitel(o), nachB ? "Nacharbeiten" : ""].filter(Boolean).join(", ") : "Nacharbeiten",
      satz: gerettet > 0 ? `${stundenText(gerettet)} gerettet, davon ${stundenText(sicher)} sicher und ${stundenText(gerettet - sicher)} noch zu bestätigen.${wirksam.length && vorherOffen ? ` ${stundenText(vorherOffen)} davon waren schon vorher offen.` : ""}` : "Rettet keine Stunde.",
      minutenGerettet: gerettet, minutenSicher: sicher, minutenVorherOffen: wirksam.length ? vorherOffen : 0, minutenOffen: lage.minutenOffen, woche: danach.map(wocheZeile), stunden: { gerettet: stundenText(gerettet), sicher: stundenText(sicher), offen: stundenText(lage.minutenOffen) }, lage,
      effekte: effekteNetto(t.effekte, o, nach, danach, E.huellen), schritte: t.schritte, aktionen: t.aktionen.map((a, i) => ({ ...a, id: `a${i + 1}` })), handarbeit: t.handarbeit, mengen: { bettNaechte: bettNaechte(o), bis: alt.bis }, ...(opt.roh ? { kette: ketteBauen(verlustJeGlied(vor), verlustJeGlied(danach, weg)), bedingungen: bedingungenBauen(vor, danach, { gelesen }) } : {}), _o: o, _k: [...new Set([...danach.filter((s) => wahl.has(s.id)).flatMap((s) => s.klaeren || []), ...t.schritte.flatMap((x) => x.zuBestaetigen)].filter(Boolean))], warum: o ? [] : ["Ohne diese Nacharbeit bleiben die Stunden offen."] };
  };
  const roh = K.optionen.length ? K.optionen.map((o, i) => optionBauen(o, i + 1)) : nachB ? [optionBauen(null, 1)] : [];
  const optionen = roh.filter((o) => o.minutenGerettet > 0).map((o, i) => ({ ...o, rang: i + 1, id: `option-${i + 1}` }));
  // le juge nomme quelqu'un par son Kürzel ou, sans Kürzel, par son identifiant : à l'écran, le nom ; inconnu = « eine Person », jamais l'identifiant
  const rufname = liste(A.welt.personal && A.welt.personal.ressourcen).map((r) => [String((r.eigenschaften && r.eigenschaften.anzeige) || r.id), alt.namen.get(r.id) || "eine Person"]);
  const mitNamen = (t) => { let s = String(t); for (const [kurz, name] of rufname) if (s.includes(kurz)) for (const vor of [": ", "; "]) s = s.split(`${vor}${kurz} (`).join(`${vor}${name} (`); return s; };
    // le pourquoi : les heures d'ici (sans Pause), puis le critère qui a séparé deux options quand ce n'est pas une affaire d'heures
  optionen.forEach((o, i) => {
    const x = o._o, b = optionen[i === 0 ? 1 : 0], k = o._k; delete o._k; if (!opt.roh) delete o._o; if (!x) return;
    o.warum = [`${stundenText(o.minutenGerettet)} werden frei${o.minutenOffen ? `; ${stundenText(o.minutenOffen)} bleiben offen` : ""}.`];
    if (o.minutenGerettet > o.minutenSicher) o.warum.push(`Davon ${stundenText(o.minutenGerettet - o.minutenSicher)} erst nach Bestätigung${k.length ? `: ${k.slice(0, 3).map(mitNamen).join("; ")}` : ""}.`);
    if (!b) return;
    const wer = i === 0 ? "Option 2" : "Option 1", m = o.minutenGerettet - b.minutenGerettet, s = o.minutenSicher - b.minutenSicher;
    if (m) o.warum.push(`Gegen ${wer}: ${stundenText(Math.abs(m))} ${m > 0 ? "mehr" : "weniger"} gerettet.`);
    else if (s) o.warum.push(`Gegen ${wer}: ${stundenText(Math.abs(s))} ${s > 0 ? "mehr" : "weniger"} sicher.`);
    else o.warum.push(...x.warum.filter((w) => /^(VERGLEICH_|GLEICHWERTIG)/.test(w.code) && !/_(geschuetztVerloren|verloren|bedingt)$/.test(w.code)).map((w) => `${w.text}.`));
    o.warum = o.warum.map(satzRein);
  });
  const summe = kette.reduce((n, g) => n + g.minuten, 0);
  const unfall = wirksam.find((e) => e.art === EREIGNIS.unfall);
  return {
    vertrag: SIMKERN_VERTRAG, schreibt: false, gelesen: true, grund: null, gerechnetFuer: { heute, jetzt, von: alt.von, bis: alt.bis },
    ereignisse: A.saetze, abgelehnt, lage: { vorher: lageVon(vor), danach: lageDanach }, kette, bedingungen, profile, schichten, optionen,
    woche: nach.map(wocheZeile), ohneOption: optionen.length ? null : ohneOption(K, summe, schichten, weg), ...(K.preisZaehlt ? { preisZaehlt: true } : {}),
    alarm: unfall ? { text: "Arbeitsunfall: die Geschäftsführung wird sofort informiert.", profil: "chefin" } : null,
    marken: markenBauen(kette, bedingungen, profile), summe: { minuten: summe, stunden: Math.round((summe / 60) * 100) / 100, text: vorzeichen(summe) },
    nichtGelesen: [...new Set([...(alt.mehrdeutig.size ? [`${alt.mehrdeutig.size} ${alt.mehrdeutig.size === 1 ? "Name im Wochenplan ist" : "Namen im Wochenplan sind"} nicht eindeutig`] : []), ...alt.nichtGelesen, ...K.nichtGelesen])].sort(), suche: { vollstaendig: K.suche.vollstaendig, knoten: K.suche.knoten },
    // la page du direct rejoue une option et montre les candidats : ce que le calcul tient déjà, à la demande (planspielFassung/direkt/kern/eingang.js)
    ...(opt.roh ? { _k: { kandidaten: K.kandidaten, fahrzeuge: K.fahrzeuge, offen: K.offen, betroffen: K.betroffen }, _a: A.welt, _st: stoerungK, _danach: weltDanach, _schein: scheinVon(stand1, berlinMinuten(alt.bis, "23:59")) } : {}),
  };
}

/** Les nuits pour lesquelles un lit est à trouver : une personne et une nuit ne comptent qu'une fois, même pour deux Schichten. */
const bettNaechte = (o) => new Set((o ? o.wahl : []).filter((x) => x.zustand !== "nicht_moeglich").flatMap((x) => x.besetzung.filter((b) => !b.zweitfunktion && b.unterkunft && b.unterkunft.art === "suchen").flatMap((b) => liste(b.unterkunft.naechte).map((n) => `${b.personId}|${n}`)))).size;
/** Les effets qui portent des heures, recomptés sans la Pause (OPTIMUM compte la durée de la Schicht). */
function effekteNetto(effekte, o, nach, danach, huellen) {
  if (!o) return effekte;
  const je = new Map(danach.map((s) => [s.id, s])), alt = new Map(nach.map((s) => [s.id, s]));
  return effekte.map((x) => {
    if (x.art === "FEHLT_ANDERSWO" && x.minuten != null) { const n = x.schichtIds.reduce((m, id) => m + ((alt.get(id) || {}).minuten || 0), 0); return { ...x, minuten: n || null }; }
    if (x.art === "LV_HUELLE") {
      const bau = (alt.get(x.schichtIds[0]) || {}).baustelle, h = huellen && huellen[bau]; if (!h) return x;
      const n = nach.filter((s) => s.baustelle === bau).reduce((m, s) => m + s.minutenOffen - (je.get(s.id) || s).minutenOffen, 0), rest = Number(h.restMinuten) - n;
      return { ...x, minuten: n, text: satzRein(rest >= 0 ? `Im Leistungsverzeichnis: ${stundenText(Number(h.restMinuten))} übrig, danach ${stundenText(rest)}.` : `Das Leistungsverzeichnis reicht nicht: ${stundenText(-rest)} darüber.`) };
    }
    return x;
  });
}
/** Un temps où quelqu'un n'est pas proposé, sans toucher aux Schichten qu'il tient déjà. */
function ohneEigene(id, zeit, zuteilungen) {
  let l = [zeit];
  for (const z of liste(zuteilungen)) if (z.ressourceId === id) l = l.flatMap((s) => (z.segment.von >= s.bis || z.segment.bis <= s.von ? [s] : [{ von: s.von, bis: z.segment.von }, { von: z.segment.bis, bis: s.bis }].filter((x) => x.von < x.bis)));
  return l.map((s) => ({ id, ...s }));
}
const wocheZeile = (s) => ({ schichtId: s.id, baustelle: s.baustelle, segment: s.segment, minuten: s.minuten, minutenOffen: s.minutenOffen, zustand: s.zustand, gruende: s.gruende });
function ohneOption(K, summe, schichten, weg) {
  if (!K.betroffen.length) {
    const offen = schichten.filter((s) => s.danach === "offen" && s.vorher !== "offen"), frage = schichten.filter((s) => s.danach === "zu_bestaetigen" && s.vorher === "gedeckt").length;
    if (offen.length) return { text: "Ein anderer Mensch oder ein anderes Fahrzeug hilft hier nicht. Zuerst die Ursache lösen.", gruende: [...new Set(offen.flatMap((s) => s.gruende.map((g) => `${s.baustelle}: ${g.text}`)))] };
    if (frage) return { text: `Keine Schicht wird offen, aber ${frage === 1 ? "eine Schicht muss" : `${frage} Schichten müssen`} neu bestätigt werden.`, gruende: [] };
    return weg.length && summe > 0 ? { text: "Hier hilft kein Ersatz: die Stunden fehlen im Auftrag.", gruende: [] } : { text: "Nichts zu retten: keine Schicht wird dadurch offen.", gruende: [] };
  }
  const gruende = [...new Set(K.offen.flatMap((o) => o.gruende.map((g) => `${o.baustelle}: ${g.text}`)))];
  return { text: K.suche.vollstaendig ? "Mit den heutigen Personen und Fahrzeugen ist keine Schicht zu retten." : "Suche unterbrochen: bisher keine Lösung gefunden.", gruende };
}

export { optionKosten, naechteKosten, kostenVon, mehrkosten, neuEntscheiden, centAus, euro } from "./kosten.js";
/** Plusieurs résultats côte à côte : l'état après l'événement, et la meilleure option de chacun. */
export const vergleichen = (ergebnisse) => liste(ergebnisse).map((r, index) => {
  const b = r && r.optionen && r.optionen[0];
  return { index, gelesen: !!(r && r.gelesen), minutenVerloren: r && r.summe ? r.summe.minuten : null, minutenOffen: r && r.lage ? r.lage.danach.minutenOffen : null,
    minutenGerettet: b ? b.minutenGerettet : 0, minutenOffenDanach: b ? b.minutenOffen : r && r.lage ? r.lage.danach.minutenOffen : null, effekte: b ? b.effekte.length : 0, aktionen: b ? b.aktionen.length : 0, titel: b ? b.titel : null };
});
