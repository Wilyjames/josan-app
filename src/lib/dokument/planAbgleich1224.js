// ============================================================
//  24.12.2026 (ordre du Chef, les LN préparés des projets) — LE LN ET LE WOCHENPLAN D'AUJOURD'HUI, LIGNE À LIGNE.
//  Constat (production, lecture seule) : l'heure du 14.12. est au plan ; le LN, né le 11.12., garde « Arbeitszeit fehlt ». Depuis le 17.11. rien
//  ne se réécrit seul, et le seul geste reprenait le LN entier. Ici : ce que le plan sait et que la feuille n'a pas, avec UN geste par ligne, et
//  son retour. Le plan se lit par la même fassung que la naissance du LN (`lnwPlanFassung`) : jamais une deuxième règle d'heure ou de pause.
//  Une ligne prise porte la marque `ausPlan` et la couche d'une correction (« ln-manager ») : elle passe avant un plan plus ancien, comme elle.
// ============================================================
import { normDokument, offenePflicht, letzteFreigabe, refus, Z_ENTWURF, Z_ZU_ERGAENZEN } from "./objekt.js";
import { korrekturHerkunft } from "./korrektur.js";
import { zeilenSchluessel } from "../lnwStand.js";
import { lnwPlanFassungSchritte } from "../lnwPlanEingaben.js";
import { lnwBlaetter, LNW_TYPEN, LNW_VORLAGE_ID } from "../lnwVordruck.js";
import { gruppeDesDokuments } from "./fassungStand.js";
import { logEreignis } from "../verlauf.js";
import { dayDate, isoDay } from "../dates.js";
import { istBueroLn } from "./lnBueroKopf1212.js";

const txt = (v) => (v == null ? "" : String(v).trim());
/** Ce qui dépend de l'heure sur une ligne ; la fonction, le matériel et la remarque ne bougent pas. */
const ZEIT_FELDER = Object.freeze(["von", "bis", "pause", "svs", "uez", "nz", "sz", "fz"]);
const istBlatt = (t) => /^blatt\d+$/.test(t);
const marke = (r, feld) => (r && r.quellen && r.quellen[feld]) || null;
const vonHand = (r, feld) => { const q = marke(r, feld); return !!q && q.herkunft === korrekturHerkunft.herkunft && !q.ausPlan; };
const hatZeit = (r) => !!(txt(r.von) && txt(r.bis));
const spanne = (r) => `${txt(r.von)}–${txt(r.bis)}`;
const tage = (z) => { const out = []; const d = new Date(txt(z && z.von).slice(0, 10) + "T12:00:00Z"), e = txt(z && z.bis).slice(0, 10);
  for (let n = 0; n < 400 && Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) <= e; n += 1) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); } return out; };
/** Le jour d'une ligne, « 14.12. », lu dans la période (InfraGO n'imprime que « 14. »). */
const tagText = (r, zeitraum) => { const l = txt(r.datumLang); if (/^\d{2}\.\d{2}\./.test(l)) return l.slice(0, 6); const t = tage(zeitraum).find((x) => x.slice(8, 10) + "." === l); return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.` : l; };
const zeilenVon = (tabellen) => Object.entries(tabellen || {}).filter(([t, l]) => istBlatt(t) && Array.isArray(l))
  .flatMap(([t, l]) => l.map((r, i) => ({ t, i, r, s: zeilenSchluessel(r) }))).filter((x) => x.s);
const jeSchluessel = (l) => { const m = new Map(); for (const x of l) m.set(x.s, [...(m.get(x.s) || []), x]); return m; };

/** Peut-on encore y toucher ? Ni signé, ni libéré, ni parti. */
export function planGesteMoeglich(dok) {
  const d = normDokument(dok);
  return !!d && (d.zustand === Z_ENTWURF || d.zustand === Z_ZU_ERGAENZEN) && !d.unterschriften.length && !d.verteilt && !letzteFreigabe(d);
}

/**
 *  En étapes : ce que le plan d'AUJOURD'HUI donnerait pour les JOURS de ce LN, ou `null` (plan non lu, Baustelle introuvable).
 *  Seules les semaines du LN entrent : une période réglée sur plusieurs mois mêlerait les « 14. » de chaque mois (InfraGO n'imprime que le jour) ;
 *  pour la même raison un LN où un numéro de jour revient (plus d'un mois) ne se compare pas.
 */
export function* planEntwurfSchritte(data, dok, bueroProjekte = null) {
  const z = dok && dok.zeitraum, lnTage = tage(z), alle = data && Array.isArray(data.weeks) ? data.weeks : [];
  if (!lnTage.length || new Set(lnTage.map((t) => t.slice(8, 10))).size !== lnTage.length) return null;
  const weeks = alle.filter((w) => w && [0, 1, 2, 3, 4, 5, 6].some((d) => lnTage.includes(isoDay(dayDate(w.monday, d)))));
  if (!weeks.length) return null;
  const g = gruppeDesDokuments(weeks, dok); yield;
  if (!g) return null;
  const projekt = txt(dok.lnProjekt);
  const f = yield* lnwPlanFassungSchritte({ ...data, weeks, ...(Array.isArray(bueroProjekte) && bueroProjekte.length ? { bueroProjekte, ...(projekt ? { bueroProjektId: projekt } : {}) } : {}) }, g);
  const l = f.vorbereitungen.filter((v) => tage(v.periode).some((t) => lnTage.includes(t)));
  if (!l.length) return null;
  const schichten = l.flatMap((v) => v.zeilen || []).map((x) => ({ sid: txt(x.sid), name: txt(x.name), tag: txt(x.datum).slice(0, 10), zeit: `${txt(x.von)}–${txt(x.bis)}` })).filter((x) => x.sid);   // la Schicht de chaque ligne, pour « Zeile aufnehmen »
  if (l.length === 1 && tage(l[0].periode).every((t) => lnTage.includes(t))) return { ...l[0].entwurf, schichten };
  const nurTage = new Set(lnTage.flatMap((t) => [`${t.slice(8, 10)}.`, `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`]));
  return { ...l[0].entwurf, schichten, zuErgaenzen: l.flatMap((v) => v.entwurf.zuErgaenzen || []),
    tabellen: { blatt1: l.flatMap((v) => zeilenVon(v.entwurf.tabellen).map((x) => x.r)).filter((r) => nurTage.has(txt(r.datumLang))) },
    felder: Object.assign({}, ...l.slice().reverse().map((v) => v.entwurf.felder || {})) };
}

/** Les Schichten que couvre une ligne du plan : par elles l'écran sait que ce jour a son LN (`sids`, lib/dokument/abgeleitet.js). */
const schichtenVon = (entwurf, n, z) => { const l = (entwurf && entwurf.schichten || []).filter((x) => x.name === n.name && tage(z).includes(x.tag) && `${x.tag.slice(8, 10)}.${x.tag.slice(5, 7)}.` === n.tag);
  const genau = l.filter((x) => x.zeit === `${txt(n.planZeile.von)}–${txt(n.planZeile.bis)}`); return [...new Set((genau.length ? genau : l).map((x) => x.sid))]; };
/** Une prise porte ses Schichten sur la ligne : avec la ligne (`name`), avec l'heure (`von`), ou seules (`sid`). */
const genommeneSids = (zeilen) => new Set(zeilen.flatMap((r) => ["name", "von", "sid"].flatMap((f) => { const q = marke(r, f); return (q && q.ausPlan && q.sids) || []; })));
/** Les Schichten que cette prise apporte : celles que le LN n'a pas, ou qu'une autre prise a déjà apportées (la dernière rendue les emporte). */
const neueSids = (d, entwurf, posten) => { if (!Array.isArray(d.sids)) return []; const da = genommeneSids(zeilenVon(d.tabellen).map((x) => x.r)); return schichtenVon(entwurf, posten, d.zeitraum).filter((s) => !d.sids.includes(s) || da.has(s)); };
const mitSids = (d, neu) => (neu.length ? { ...d, sids: [...new Set([...d.sids, ...neu])] } : d);
const ohneSids = (d, weg, bleibt) => { if (!Array.isArray(d.sids) || !weg) return d; const noch = genommeneSids(bleibt); return { ...d, sids: d.sids.filter((s) => !weg.includes(s) || noch.has(s)) }; };

/**
 *  PUR. Ce que le plan dit autrement. `null` : rien à comparer (jamais « aucun écart »).
 *    zeiten   le LN n'a pas l'heure, le plan l'a             (geste : übernehmen)
 *    anders   le LN a une autre heure, pas écrite à la main  (geste : übernehmen)
 *    neu      au plan, pas au LN                             (geste : Zeile aufnehmen ; LN Büro seulement)
 *    weg      au LN, plus au plan                            (dit, rien de retiré)
 *    planOhne l'heure n'est que sur le LN                    (dit, le plan l'attend encore)
 *    schicht  la ligne y est, mais sa Schicht est une autre au plan (geste : übernehmen ; sans elle le jour resterait « Fehlend »)
 *    genommen déjà repris du plan                            (geste : rückgängig)
 */
export function planAbgleich(dok, entwurf) {
  const d = normDokument(dok);
  if (!d || !d.tabellen || !entwurf || !entwurf.tabellen) return null;
  const aus = { zeiten: [], anders: [], neu: [], weg: [], planOhne: [], schicht: [], genommen: [], zeilen: 0, planZeilen: 0 };
  const hier = zeilenVon(d.tabellen), plan = jeSchluessel(zeilenVon(entwurf.tabellen)), z = d.zeitraum;
  aus.zeilen = hier.length;
  const eintrag = (x, p) => ({ key: `${x ? x.t + "|" + x.i : "neu"}|${(x || p).s}|${p ? spanne(p.r) : ""}`, tabelle: x ? x.t : null, zeile: x ? x.i : null, schluessel: (x || p).s,
    name: txt((x || p).r.name), tag: tagText((x || p).r, z), jetzt: x && hatZeit(x.r) ? spanne(x.r) : "", plan: p && hatZeit(p.r) ? spanne(p.r) : "", planZeile: p ? p.r : null });
  for (const x of hier) { const q = marke(x.r, "von"), n = marke(x.r, "name"), s = marke(x.r, "sid"); if ([q, n, s].some((m) => m && m.ausPlan)) aus.genommen.push({ ...eintrag(x, null), art: n && n.ausPlan ? "zeile" : q && q.ausPlan ? "zeit" : "schicht" }); }
  const fremd = (x, y) => { const e = eintrag(x, y), l = Array.isArray(d.sids) ? schichtenVon(entwurf, e, z) : []; if (l.length && !l.some((s) => d.sids.includes(s) || aus.schicht.some((v) => v.sids.includes(s)))) aus.schicht.push({ ...e, sids: l }); };   // une fois par Schicht
  for (const [s, l] of jeSchluessel(hier)) {
    let p = (plan.get(s) || []).slice(); plan.delete(s); aus.planZeilen += p.length;
    const rest = l.filter((x) => { const n = p.findIndex((y) => hatZeit(x.r) && spanne(y.r) === spanne(x.r)); if (n >= 0) fremd(x, p.splice(n, 1)[0]); return n < 0; });
    p = p.sort((a, b) => txt(a.r.von).localeCompare(txt(b.r.von)));
    for (const x of rest.sort((a, b) => (hatZeit(a.r) ? 1 : 0) - (hatZeit(b.r) ? 1 : 0))) {
      const y = p.shift();
      if (!y) aus.weg.push(eintrag(x, null));
      else if (!hatZeit(y.r)) { if (hatZeit(x.r)) aus.planOhne.push(eintrag(x, y)); }
      else if (!hatZeit(x.r)) aus.zeiten.push(eintrag(x, y));
      else if (!vonHand(x.r, "von") && !vonHand(x.r, "bis")) aus.anders.push(eintrag(x, y));
      else fremd(x, y);
    }
    for (const y of p) aus.neu.push(eintrag(null, y));
  }
  for (const l of plan.values()) for (const y of l) { aus.planZeilen += 1; aus.neu.push(eintrag(null, y)); }
  return aus;
}
/** Le plan a-t-il changé depuis ? (une heure qui manquait seulement n'est pas un changement : elle a son propre geste) */
export const planGeaendert = (a) => !!a && a.anders.length + a.neu.length + a.weg.length + a.schicht.length > 0;

const nein = (code, text) => ({ refus: { ...refus(code), code, text } });
const VERALTET = "Der Leistungsnachweis hat sich inzwischen geändert. Bitte neu öffnen.";
/** Un manque rouvert ramène « zu ergänzen » ; un manque fermé laisse l'état, comme « Bearbeiten ». La main qui l'a fait entre au Verlauf du document. */
function fertig(d, tabellen, zuErgaenzen, { am, von }, grund) {
  const neu = { ...d, tabellen, zuErgaenzen }, nach = offenePflicht(neu).length ? Z_ZU_ERGAENZEN : d.zustand;
  return { dokument: { ...neu, zustand: nach, geaendertAm: am, verlauf: [...(d.verlauf || []), { von: d.zustand, nach, am, wer: von || null, grund }] } };
}
/** Les lignes, remises en feuilles par la règle de la naissance (`lnwBlaetter` : un jour n'est pas coupé, une ligne vide le suit). Une feuille de plus
 *  prend sa tête (`b2_…`) au brouillon du plan ; sans elle : `null`. Une feuille de moins emporte la sienne. */
function neuBlaettern(d, zeilen, entwurf) {
  const typ = LNW_TYPEN.find((x) => LNW_VORLAGE_ID(x) === txt(d.vorlage)), alle = tage(d.zeitraum);
  if (!typ) return null;
  const iso = (r) => { const l = txt(r.datumLang); return alle.find((x) => l === x.slice(8, 10) + "." || l === `${x.slice(8, 10)}.${x.slice(5, 7)}.${x.slice(0, 4)}`) || ""; };
  const bl = lnwBlaetter(typ, zeilen.map((r) => ({ datum: iso(r), r }))), tabellen = { ...d.tabellen }, felder = { ...(d.felder || {}) }; let zu = d.zuErgaenzen || [];
  const vorher = Object.keys(tabellen).filter(istBlatt).length;
  for (let n = bl.length + 1; n <= vorher; n += 1) { delete tabellen[`blatt${n}`]; for (const k of Object.keys(felder)) if (k.startsWith(`b${n}_`)) delete felder[k]; zu = zu.filter((o) => !txt(o && o.feld).startsWith(`b${n}_`)); }
  for (let n = vorher + 1; n <= bl.length; n += 1) {
    const kopf = Object.entries((entwurf && entwurf.felder) || {}).filter(([k]) => k.startsWith(`b${n}_`)); if (!kopf.length) return null;
    for (const [k, v] of kopf) felder[k] = v;
    zu = [...zu, ...((entwurf.zuErgaenzen || []).filter((o) => txt(o && o.feld).startsWith(`b${n}_`)))];
  }
  bl.forEach((b, i) => { tabellen[`blatt${i + 1}`] = b.zeilen.map((x, k) => (x && x.r ? { ...x.r, nr: String(k + 1) } : { nr: String(k + 1), leer: true })); });
  return { d: { ...d, felder }, tabellen, zu };
}
/** Dans l'ordre d'une liste connue : le comparatif du plan (`inhaltSpur`) pèse aussi l'ordre. */
const ordnen = (l, wie) => l.slice().sort((a, b) => (wie.indexOf(a) + 1 || 99) - (wie.indexOf(b) + 1 || 99));
const MANQUE = /^Arbeitszeit — (.+), (\d{2})\.(\d{2})\.\d{4}$/;

/** PUR : une ligne du LN prend l'heure du plan (pause et heures comptées avec). Ce qu'une main a écrit reste. */
export function zeitUebernehmen(dok, posten, { am, von, entwurf = null }) {
  const d = normDokument(dok); if (!planGesteMoeglich(d)) return nein("zustand", "Dieser Leistungsnachweis ist schon unterschrieben oder freigegeben.");
  const alt = ((d.tabellen || {})[posten.tabelle] || [])[posten.zeile], p = posten.planZeile;
  if (!alt || !p || !hatZeit(p) || zeilenSchluessel(alt) !== posten.schluessel || (hatZeit(alt) ? spanne(alt) : "") !== posten.jetzt) return nein("veraltet", VERALTET);
  const felder = ZEIT_FELDER.filter((f) => f === "von" || f === "bis" || (!vonHand(alt, f) && (txt(alt[f]) !== txt(p[f]) || (marke(alt, f) || {}).ausPlan)));
  const frei = Array.isArray(alt.frei) ? alt.frei : [], planFrei = Array.isArray(p.frei) ? p.frei : [];
  const zeile = { ...alt }, quellen = { ...(alt.quellen || {}) }, stempel = { schicht: korrekturHerkunft.schicht, herkunft: korrekturHerkunft.herkunft, am, von: txt(von) || null, ausPlan: "zeit" };
  for (const f of felder) { zeile[f] = p[f] == null ? null : p[f]; quellen[f] = { ...stempel }; }
  zeile.frei = ordnen([...frei.filter((f) => !felder.includes(f)), ...planFrei.filter((f) => felder.includes(f))], planFrei);
  const liste = (d.zuErgaenzen || []), zu = liste.filter((o) => { const m = /^zeit_/.test(txt(o && o.feld)) ? MANQUE.exec(txt(o.label)) : null; return m && m[1] === txt(alt.name) && `${m[2]}.${m[3]}.` === posten.tag; });
  const tabelle = d.tabellen[posten.tabelle].map((r, i) => (i === posten.zeile ? zeile : r));
  const nochLeer = Object.values({ ...d.tabellen, [posten.tabelle]: tabelle }).filter(Array.isArray).flat().some((r) => zeilenSchluessel(r) === posten.schluessel && !hatZeit(r));
  const weg = nochLeer ? [] : zu;   // deux Schichten le même jour : le manque se ferme avec la dernière
  const q0 = marke(alt, "von"); if (q0 && q0.ausPlan) quellen.von = { ...quellen.von, vorher: q0.vorher, manques: [...(q0.manques || []), ...weg] };
  else quellen.von = { ...quellen.von, vorher: { werte: Object.fromEntries(felder.map((f) => [f, alt[f] == null ? null : alt[f]])), quellen: Object.fromEntries(felder.map((f) => [f, marke(alt, f)])), frei }, manques: weg };
  const dazuSids = neueSids(d, entwurf, posten), sids = [...new Set([...((q0 && q0.ausPlan && q0.sids) || []), ...dazuSids])]; if (sids.length) quellen.von.sids = sids;   // l'heure peut venir d'un autre Kasten : sa Schicht suit
  return fertig(mitSids(d, dazuSids), { ...d.tabellen, [posten.tabelle]: tabelle.map((r, i) => (i === posten.zeile ? { ...zeile, quellen } : r)) }, liste.filter((o) => !weg.includes(o)), { am, von },
    `Uhrzeit aus dem Wochenplan übernommen: ${posten.name}, ${posten.tag} ${posten.plan}`);
}

/** PUR : une ligne du plan entre au LN, à sa place dans le jour (l'ordre du plan). Un jour hors de la période du LN refuse : la période ne change pas ici. */
export function zeileAufnehmen(dok, posten, entwurf, { am, von }) {
  const d = normDokument(dok); if (!planGesteMoeglich(d)) return nein("zustand", "Dieser Leistungsnachweis ist schon unterschrieben oder freigegeben.");
  const a = planAbgleich(d, entwurf), n = a && a.neu.find((x) => x.key === posten.key); if (!n) return nein("veraltet", VERALTET);
  if (!tage(d.zeitraum).some((t) => `${t.slice(8, 10)}.${t.slice(5, 7)}.` === n.tag)) return nein("zeitraum", "Dieser Tag liegt nicht im Zeitraum des Leistungsnachweises. Bitte im Postfach „Nach Plan aktualisieren“ nehmen.");
  const plan = zeilenVon(entwurf.tabellen), rang = (s) => plan.findIndex((x) => x.s === s), hier = zeilenVon(d.tabellen).map((x) => x.r);
  const neu = { ...n.planZeile, quellen: { name: { schicht: korrekturHerkunft.schicht, herkunft: korrekturHerkunft.herkunft, am, von: txt(von) || null, ausPlan: "zeile" } } };
  const vor = hier.findIndex((r) => txt(r.datumLang) === txt(neu.datumLang) && rang(zeilenSchluessel(r)) > rang(n.schluessel));
  let nach = -1; hier.forEach((r, i) => { if (txt(r.datumLang) === txt(neu.datumLang)) nach = i + 1; });
  hier.splice(vor >= 0 ? vor : nach >= 0 ? nach : hier.length, 0, neu);
  // Ce que la ligne apporte de manquant (fonction sans code, heure) entre avec elle : jamais une ligne trouée sans le dire.
  const schon = new Set((d.zuErgaenzen || []).map((o) => txt(o && o.feld)));
  const dazu = (entwurf.zuErgaenzen || []).filter((o) => o && o.pflicht && !schon.has(txt(o.feld)) && ((/^funktion_/.test(txt(o.feld)) && !txt(neu.taetigkeit)) || (/^(zeit|ausfall)_/.test(txt(o.feld)) && txt(o.label).includes(` — ${n.name}, `))));
  if (dazu.length) neu.quellen.name.manques = dazu.map((o) => txt(o.feld));
  const dazuSids = neueSids(d, entwurf, n); if (dazuSids.length) neu.quellen.name.sids = dazuSids;
  const b = neuBlaettern(mitSids(d, dazuSids), hier, entwurf); if (!b) return nein("blatt_voll", "Dafür braucht der Leistungsnachweis ein weiteres Blatt. Bitte im Postfach „Nach Plan aktualisieren“ nehmen.");
  return fertig(b.d, b.tabellen, [...b.zu, ...dazu], { am, von }, `Zeile aus dem Wochenplan aufgenommen: ${n.name}, ${n.tag} ${n.plan}`);
}

/** PUR : la ligne est déjà juste, sa Schicht est une autre au plan (Kasten refait) : le LN prend la Schicht, la ligne ne bouge pas. */
export function schichtUebernehmen(dok, posten, entwurf, { am, von }) {
  const d = normDokument(dok); if (!planGesteMoeglich(d)) return nein("zustand", "Dieser Leistungsnachweis ist schon unterschrieben oder freigegeben.");
  const a = planAbgleich(d, entwurf), n = a && a.schicht.find((x) => x.key === posten.key); if (!n) return nein("veraltet", VERALTET);
  const marker = { schicht: korrekturHerkunft.schicht, herkunft: korrekturHerkunft.herkunft, am, von: txt(von) || null, ausPlan: "schicht", sids: n.sids };
  return fertig(mitSids(d, n.sids), { ...d.tabellen, [n.tabelle]: d.tabellen[n.tabelle].map((r, i) => (i === n.zeile ? { ...r, quellen: { ...(r.quellen || {}), sid: marker } } : r)) }, d.zuErgaenzen || [], { am, von },
    `Schicht aus dem Wochenplan übernommen: ${n.name}, ${n.tag} ${n.plan}`);
}

/** PUR : le geste inverse. L'heure d'avant revient avec son manque ; la ligne prise s'en va avec les siens. */
export function planZurueck(dok, posten, { am, von }) {
  const d = normDokument(dok); if (!planGesteMoeglich(d)) return nein("zustand", "Dieser Leistungsnachweis ist schon unterschrieben oder freigegeben.");
  const liste = ((d.tabellen || {})[posten.tabelle] || []).slice(), r = liste[posten.zeile], qn = marke(r, "name"), qv = marke(r, "von");
  if (!r || zeilenSchluessel(r) !== posten.schluessel) return nein("veraltet", VERALTET);
  const grund = `Übernahme aus dem Wochenplan zurückgenommen: ${posten.name}, ${posten.tag}`, zu = d.zuErgaenzen || [];
  if (qn && qn.ausPlan) {
    const bleibt = zeilenVon(d.tabellen).filter((x) => x.r !== r).map((x) => x.r), b = neuBlaettern(d, bleibt, null); if (!b) return nein("veraltet", VERALTET);
    return fertig(ohneSids(b.d, [...(qn.sids || []), ...((qv && qv.sids) || [])], bleibt), b.tabellen, b.zu.filter((o) => !(qn.manques || []).includes(txt(o && o.feld))), { am, von }, grund);
  }
  const ohneZeile = zeilenVon(d.tabellen).filter((x) => x.r !== r).map((x) => x.r), qs = marke(r, "sid");
  if (qs && qs.ausPlan && !(qv && qv.ausPlan)) {
    const { sid, ...quellen } = r.quellen, zeile = { ...r, quellen }; if (!Object.keys(quellen).length) delete zeile.quellen; liste[posten.zeile] = zeile;
    return fertig(ohneSids(d, sid.sids, [...ohneZeile, zeile]), { ...d.tabellen, [posten.tabelle]: liste }, zu, { am, von }, grund);
  }
  if (!qv || !qv.ausPlan || !qv.vorher) return nein("veraltet", VERALTET);
  const zeile = { ...r }, quellen = { ...r.quellen }, felder = Object.keys(qv.vorher.werte).filter((f) => (marke(r, f) || {}).ausPlan);
  for (const f of felder) { zeile[f] = qv.vorher.werte[f]; if (qv.vorher.quellen && qv.vorher.quellen[f]) quellen[f] = qv.vorher.quellen[f]; else delete quellen[f]; }
  zeile.frei = ordnen([...(r.frei || []).filter((f) => !felder.includes(f)), ...(qv.vorher.frei || []).filter((f) => felder.includes(f))], qv.vorher.frei || []);
  if (Object.keys(quellen).length) zeile.quellen = quellen; else delete zeile.quellen;
  liste[posten.zeile] = zeile;
  const schon = new Set(zu.map((o) => txt(o && o.feld)));
  return fertig(ohneSids(d, qv.sids, [...ohneZeile, zeile]), { ...d.tabellen, [posten.tabelle]: liste }, [...zu, ...(qv.manques || []).filter((o) => o && !schon.has(txt(o.feld)))], { am, von }, grund);
}

/** Les gestes que l'écran offre, dans son ordre. `nurZeit` : la carte qui ne montre que les heures ; `buero` : « Zeile aufnehmen » existe. */
export const planPosten = (a, { buero = false, nurZeit = false } = {}) => (!a ? [] : [...a.zeiten.map((x) => ["zeit", x]),
  ...(nurZeit ? [] : [...a.anders.map((x) => ["zeit", x]), ...a.schicht.map((x) => ["schicht", x]), ...(buero ? a.neu.map((x) => ["zeile", x]) : [])])]);
const einGeste = (dok, art, posten, entwurf, wer) => (art === "zeit" ? zeitUebernehmen(dok, posten, { ...wer, entwurf }) : art === "schicht" ? schichtUebernehmen(dok, posten, entwurf, wer)
  : art === "zeile" ? (istBueroLn(dok) ? zeileAufnehmen(dok, posten, entwurf, wer) : nein("zustand", VERALTET)) : planZurueck(dok, posten, wer));
const postenId = ([art, x]) => `${art}|${x.schluessel}|${x.jetzt}|${x.plan}`;
/** PUR : « Alle übernehmen », « Alle rückgängig ». Les gestes montrés (`gezeigt`), l'un après l'autre sur la même fiche, exactement ceux des boutons un par un,
 *  et rien que l'écran n'ait montré. Un geste refusé est laissé et dit, les autres passent. Rend `{ dokument, zahl, hinweis }` ou `{ refus }`. */
export function planAlle(dok, art, gezeigt, entwurf, wer) {
  const offen = (d) => { const a = planAbgleich(d, entwurf); return !a ? [] : art === "alle-zurueck" ? a.genommen.map((x) => ["zurueck", x]) : planPosten(a, { buero: istBueroLn(dok) }); };
  const soll = new Map(); for (const p of gezeigt) soll.set(postenId(p), (soll.get(postenId(p)) || 0) + 1);
  let d = dok, zahl = 0, hinweis = null;
  for (let n = 0; n < 1000; n += 1) {
    const p = offen(d).find((x) => soll.get(postenId(x)) > 0); if (!p) break;
    soll.set(postenId(p), soll.get(postenId(p)) - 1);
    const r = einGeste(d, p[0], p[1], entwurf, wer); if (r.refus) hinweis = r.refus; else { d = r.dokument; zahl += 1; }
  }
  return zahl ? { dokument: d, zahl, hinweis } : hinweis ? { refus: hinweis } : nein("veraltet", VERALTET);
}

/** Le geste, sur la fiche RANGÉE (relue), par la porte `speichern` : elle juge le droit et refuse un document parti ou signé. `art` : zeit | zeile | schicht | zurueck ; alle | alle-zurueck (`posten` : la liste montrée, UNE écriture). */
export async function planGeste(ablage, id, art, posten, { von = null, entwurf = null } = {}) {
  const am = new Date().toISOString(), dok = ((await ablage.liste()) || []).find((x) => x && x.id === id);
  if (!dok) return nein("unbekanntes_dokument", "Dieses Dokument gibt es nicht mehr.");
  if (!dok.tabellen) return nein("nur_kopf", VERALTET);
  const r = art === "alle" || art === "alle-zurueck" ? planAlle(dok, art, posten, entwurf, { am, von }) : einGeste(dok, art, posten, entwurf, { am, von });
  if (r.refus) return r;
  const s = await ablage.speichern(r.dokument, { von });
  if (!s || s.refus) return s || nein("keine_antwort", "Nicht gespeichert.");
  try { logEreignis({ aktion: "ausgangsdokument_korrigiert", domaene: "dateien", ref: { typ: "dokument", id: r.dokument.id, version: r.dokument.version, vorlage: r.dokument.vorlage },
    grund: r.zahl > 1 ? `Wochenplan: ${r.zahl} Zeilen ${art === "alle" ? "übernommen" : "zurückgenommen"}` : r.dokument.verlauf[r.dokument.verlauf.length - 1].grund, details: { ausPlan: art, wer: txt(von) || null } }); } catch { /* le Verlauf du document le porte */ }
  return r.zahl ? { ...s, zahl: r.zahl, hinweis: r.hinweis } : s;
}
