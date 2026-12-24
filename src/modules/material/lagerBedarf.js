// ============================================================
//  21.10.2026 · Wortlaut 555 · Proprietaire — LE LAGER CALCULE AVEC SES UNITÉS.
//
//  « il faut egalement que le laga sache calculer avec les messures..les
//  metres , stuck box usw...pour que le lagariste sache exactement ce qui
//  manque ou ce qui est disponible »
//
//  CE QUE L'ALERTE FAISAIT. `materialEngpass` (« Lagerbestand reicht
//  nicht ») ADDITIONNAIT les jours : 130 m de FA en Vorhaltung sur trois
//  jours devenaient 390 m, quand l'écran du Bedarf (`planBedarf`, clause 220)
//  et le radar (16.10, ordre de Proprietaire : « 10 Sh2 Scheibe de lundi à
//  vendredi, c'est 10, pas 50 ») disaient 130. Elle comparait le nombre du
//  plan au stock sans regarder l'unité, et les Box d'un ATWS ne comptaient
//  sur aucun article.
//
//  LA RÈGLE, UNE SEULE POUR TOUS LES LECTEURS DE CE BESOIN :
//   · le besoin se compte PAR ARTICLE ET PAR BAUSTELLE, le nom rattaché par
//     `materialName.js` (un seul article, sinon la question reste posée) ;
//   · les Kästen d'un même jour s'additionnent (deux équipes, deux lots) ;
//     la Vorhaltung est le plus gros jour, « jeden Tag neu » la somme ;
//   · le nombre est dans l'UNITÉ DE L'ARTICLE : une ligne sans unité parle
//     celle de l'article, une ligne de la même famille (m = Meter) compte,
//     une ligne d'une autre famille (Stück contre Meter) ne s'additionne
//     JAMAIS : elle est nommée dans `fremd`, et la position porte
//     `einheitKonflikt` — un chiffre faux serait pire qu'une question ;
//   · les Box d'un ATWS sont un besoin de l'article Box du Lager, avec la
//     même règle de jours.
//
//  Ce fichier ne lit ni le magasin ni l'horloge : l'appelant lui passe ses
//  lecteurs (`logic.js#materialEngpass`). Une seule assemblée, un seul calcul.
// ============================================================
import { clean } from "../../lib/format.js"; import { schalterAn } from "../../lib/schalterKarte.js"; import { berlinDatum, berlinTag, dayDate } from "../../lib/dates.js";
import { istAtws, boxenZahl } from "../../lib/atws.js";
import { artikelZuName, materialBasis, materialSchluessel, einheitFamilie, einheitWort, artikelEinheit } from "./materialName.js";

const R2 = (x) => Math.round(x * 100) / 100;
const plie = (s) => String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");

/** La ligne du Kasten derrière une ligne du Verlauf (`wi`, `bi`, `mi`). */
function kastenZeile(weeks, v) {
  const w = (weeks || [])[v.wi];
  const b = w && w.blocks && w.blocks[v.bi];
  return (b && b.mat && b.mat[v.mi]) || null;
}

/** 24.12.2026 (falsche Alarme) — LE BESOIN D'HIER NE MANQUE PLUS. Le plan additionnait toute la semaine : jeudi, l'alerte réclamait encore les pièces de
 *  lundi. Une ligne est derrière nous si son jour est passé ET : elle est « täglich » (chaque jour a la sienne), ou son Kasten n'a plus de jour devant lui.
 *  Une Vorhaltung dont le Kasten continue reste due ; une ligne sans jour écrit vaut pour tout le Kasten. */
function vorbei(weeks, v, heuteTag, ohneAusgang) {
  if (!v.dateIso || !heuteTag || berlinTag(v.dateIso) >= heuteTag) return false;
  const m = kastenZeile(weeks, v), w = (weeks || [])[v.wi], b = w && w.blocks && w.blocks[v.bi]; if (!b) return true;
  if (v.regel === "taeglich" && m && m.tag != null) return true;
  return ![0, 1, 2, 3, 4, 5, 6].some((d) => { const D = (b.days || [])[d] || {}; return (clean((b.titles || [])[d]) || clean(D.uhrzeit)) && !ohneAusgang(D.status) && berlinTag(dayDate(w.monday, d)) >= heuteTag; });
}

/**
 *  `lagerPositionen(zeilen, inventar, { weeks, now, ende, ohneAusgang, mengeZahl, ohneVergangenes })`
 *
 *  `zeilen` : les lignes de `materialVerlauf(weeks)`. Rend une position par
 *  article (ou par nom non rattaché) et par Baustelle :
 *  `{ artikel, name, planNamen, kandidaten, baustelle, einheit, benoetigt,
 *     fremd, einheitKonflikt, regel, dateIso, zeilen }`.
 */
export function lagerPositionen(zeilen, inventar = [], {
  weeks = [], now = new Date(), ende = () => null, ohneAusgang = () => false, mengeZahl = Number, ohneVergangenes = false,
} = {}) {
  const box = artikelZuName("Box", inventar); const zuName = new Map(), enden = new Map(); const treffen = (n, id) => { const k = `${typeof n}:${n}\u0001${typeof id}:${id}`; if (!zuName.has(k)) zuName.set(k, artikelZuName(n, inventar, id)); return zuName.get(k); }; const endeVon = (bs) => { if (!enden.has(bs)) enden.set(bs, ende(bs)); return enden.get(bs); }; // K4-PERF-MATERIAL 30.10 : un rattachement par (nom, id) et une fin par Baustelle, pas par ligne
  const gruppen = new Map(), heuteTag = berlinTag(now);
  const nehmen = (v, { name, artikelId, menge, einheit, quelle }) => {
    const treffer = treffen(name, artikelId);
    const art = treffer.artikel;
    const k = (art ? `a:${art.id}` : `n:${materialSchluessel(materialBasis(name).basis)}`) + `|${plie(v.baustelle)}`;
    if (!gruppen.has(k)) {
      gruppen.set(k, {
        artikel: art, name: art ? clean(art.name) : clean(name), planNamen: new Set(),
        kandidaten: treffer.kandidaten.map((a) => clean(a.name)), baustelle: v.baustelle,
        jeTag: new Map(), taeglich: false, dateIso: "", zeilen: 0, quellen: new Set(), einheitText: "",
      });
    }
    const g = gruppen.get(k);
    g.planNamen.add(clean(name));
    g.quellen.add(quelle);
    g.zeilen += 1;
    if (v.regel === "taeglich") g.taeglich = true;
    if (v.dateIso && (!g.dateIso || v.dateIso < g.dateIso)) g.dateIso = v.dateIso; if (v.dateIso && berlinTag(v.dateIso) >= berlinTag(now) && (!g.abTag || berlinTag(v.dateIso) < g.abTag)) g.abTag = berlinTag(v.dateIso);   // A4 23.12 : le prochain jour à servir, pas le premier du plan
    if (!g.einheitText && clean(einheit)) g.einheitText = clean(einheit);
    const tag = v.dateIso || `${v.wi || 0}|${v.dtag != null ? v.dtag : "?"}`;
    if (!g.jeTag.has(tag)) g.jeTag.set(tag, new Map());
    const proFamilie = g.jeTag.get(tag);
    const f = einheitFamilie(einheit);
    proFamilie.set(f, (proFamilie.get(f) || 0) + (menge || 0));
  };

  for (const v of zeilen || []) {
    if (!v || !clean(v.name) || !clean(v.baustelle)) continue;
    // Un jour storniert ou Ausfall ne sort pas de matériel (n°182, Wortlaut 116).
    if (ohneAusgang(v.dayStatus)) continue;
    if (ohneVergangenes && vorbei(weeks, v, heuteTag, ohneAusgang)) continue;
    const e = endeVon(v.baustelle);
    if (e && e < now) continue; // chantier passé : pas d'alerte
    nehmen(v, { name: v.name, artikelId: v.artikelId, menge: mengeZahl(v.menge) || 0, einheit: v.einheit, quelle: "plan" });
    const m = kastenZeile(weeks, v);
    const art = treffen(v.name, v.artikelId).artikel;
    const bx = m && istAtws(m, art) ? boxenZahl(m.boxen) : null;
    if (bx > 0) {
      nehmen(v, { name: box.artikel ? box.artikel.name : "Box", artikelId: box.artikel ? box.artikel.id : "",
        menge: bx, einheit: "", quelle: "atws-box" });
    }
  }

  const out = [];
  for (const g of gruppen.values()) {
    // L'unité de référence : celle de l'article ; sans article, la première
    // unité écrite au plan.
    const einheit = g.artikel ? artikelEinheit(g.artikel) : g.einheitText;
    const ref = einheitFamilie(einheit);
    const tage = [];
    const fremd = new Map();
    for (const proFamilie of g.jeTag.values()) {
      let n = 0;
      for (const [f, menge] of proFamilie) {
        if (!f || f === ref) n += menge;
        else (fremd.get(f) || fremd.set(f, []).get(f)).push(menge);
      }
      tage.push(n);
    }
    const falten = (werte) => R2(g.taeglich ? werte.reduce((s, w) => s + w, 0) : werte.reduce((s, w) => Math.max(s, w), 0));
    out.push({
      artikel: g.artikel, artikelId: g.artikel ? g.artikel.id : null,
      name: g.name, planNamen: [...g.planNamen], kandidaten: g.kandidaten,
      baustelle: g.baustelle, einheit, benoetigt: falten(tage),
      fremd: [...fremd].map(([familie, werte]) => ({ einheit: einheitWort(familie), menge: falten(werte) })).filter((x) => x.menge > 0),
      einheitKonflikt: [...fremd.values()].some((w) => w.some((x) => x > 0)),
      regel: g.taeglich ? "taeglich" : "vorhaltung",
      ausAtwsBoxen: g.quellen.has("atws-box"),
      dateIso: g.dateIso, zeilen: g.zeilen, ...(g.abTag ? { abTag: g.abTag } : {}),
    });
  }
  return out;
}

/**
 *  `lagerVerteilen(positionen, { stand })` — le stock se donne au besoin le
 *  plus proche d'abord. `stand(artikel)` rend `{ imLager, jeBaustelle }`
 *  (`logic.js#artikelStand`). Chaque position reçoit `schonDort` (ce qui
 *  est déjà sur le chantier), `nochNoetig`, `imLager` (ce qu'il reste au
 *  Lager après les besoins plus proches), `reserviert` et `fehlt`.
 */
export function lagerVerteilen(positionen, { stand = () => null } = {}) {
  const reserviert = {};
  const staende = new Map();
  const standVon = (a) => { if (!staende.has(a.id)) staende.set(a.id, stand(a)); return staende.get(a.id); };
  return [...(positionen || [])]
    .sort((a, b) => String(a.dateIso).localeCompare(String(b.dateIso)))
    .map((p) => {
      if (!p.artikel) return { ...p, imBestand: false, imLager: 0, reserviert: 0, schonDort: 0, nochNoetig: p.benoetigt, fehlt: p.benoetigt };
      const st = standVon(p.artikel) || { imLager: 0, jeBaustelle: {} };
      const ort = Object.keys(st.jeBaustelle || {}).find((k) => plie(k) === plie(p.baustelle));
      const schonDort = ort ? st.jeBaustelle[ort] : 0;
      const nochNoetig = R2(Math.max(0, p.benoetigt - schonDort));
      const vorher = reserviert[p.artikel.id] || 0;
      const imLager = R2(Math.max(0, (st.imLager || 0) - vorher));
      reserviert[p.artikel.id] = R2(vorher + nochNoetig);
      return { ...p, imBestand: true, imLager, reserviert: vorher, schonDort, nochNoetig, fehlt: R2(Math.max(0, nochNoetig - imLager)) };
    });
}

/** La forme que l'alerte « Materialprüfung vor Einsatz » et la file
 *  `material_nicht_bereit` lisent : ce qui manque, ce qui n'est pas au
 *  Lager, et ce dont l'unité ne se compare pas. */
export function engpassZeilen(verteilt) {
  return (verteilt || [])
    .filter((p) => (p.benoetigt > 0 || p.einheitKonflikt) && (!p.imBestand || p.fehlt > 0 || p.einheitKonflikt))
    .map((p) => ({
      name: p.name, baustelle: p.baustelle, benoetigt: p.benoetigt,
      imBestand: p.imBestand, imLager: p.imLager, reserviert: p.reserviert, schonDort: p.schonDort,
      fehlt: p.fehlt, artikelId: p.artikelId, dateIso: p.dateIso || "",
      einheit: p.einheit, einheitKonflikt: p.einheitKonflikt, fremd: p.fremd,
      planNamen: p.planNamen, kandidaten: p.kandidaten, regel: p.regel, ...(p.abTag ? { abTag: p.abTag } : {}),
    }))
    .sort((a, b) => (a.imBestand - b.imBestand) || b.fehlt - a.fehlt);
}

/**
 *  La vue du Lagerist : une ligne par article demandé, dans son unité.
 *  `{ artikel, name, einheit, imLager, schonDraussen, nochAuszugeben, fehlt,
 *     verfuegbar, einheitKonflikt, baustellen: [...] }` ; et à part les noms
 *  du plan qu'aucun article ne porte (`ohneArtikel`), avec les candidats
 *  quand plusieurs répondent.
 */
export function lagerUebersicht(verteilt, { stand = () => null } = {}) {
  const jeArtikel = new Map();
  const ohneArtikel = [];
  for (const p of verteilt || []) {
    if (!p.artikel) { ohneArtikel.push(p); continue; }
    if (!jeArtikel.has(p.artikel.id)) jeArtikel.set(p.artikel.id, { artikel: p.artikel, baustellen: [] });
    jeArtikel.get(p.artikel.id).baustellen.push(p);
  }
  const zeilen = [...jeArtikel.values()].map(({ artikel, baustellen }) => {
    const st = stand(artikel) || { imLager: 0 };
    const summe = (f) => R2(baustellen.reduce((s, p) => s + (p[f] || 0), 0));
    const nochAuszugeben = summe("nochNoetig");
    const imLager = R2(st.imLager || 0);
    return {
      artikel, artikelId: artikel.id, name: clean(artikel.name), einheit: artikelEinheit(artikel),
      imLager, benoetigt: summe("benoetigt"), schonDraussen: summe("schonDort"), nochAuszugeben,
      fehlt: R2(Math.max(0, nochAuszugeben - imLager)), verfuegbar: R2(Math.max(0, imLager - nochAuszugeben)),
      einheitKonflikt: baustellen.some((p) => p.einheitKonflikt),
      baustellen: baustellen.sort((a, b) => String(a.dateIso).localeCompare(String(b.dateIso))),
    };
  }).sort((a, b) => (b.fehlt > 0) - (a.fehlt > 0) || b.einheitKonflikt - a.einheitKonflikt || a.name.localeCompare(b.name));
  return { zeilen, ohneArtikel };
}

/** « 260 Meter », « 4 Stück », sans unité quand le plan n'en dit pas. */
export const mengeMitEinheit = (menge, einheit) => `${String(menge).replace(".", ",")}${clean(einheit) ? " " + clean(einheit) : ""}`;

/** Ce que la ligne courte de l'alerte dit. `tt` est la traduction de
 *  l'écran (ce fichier ne tire pas i18n.js). */
export function engpassKurz(e, tt = (s) => s) {
  if (!e.imBestand) return tt("nicht im Lagerbestand angelegt");
  if (e.einheitKonflikt && !(e.fehlt > 0)) return tt("Einheit passt nicht");
  return `${tt("fehlt")} ${mengeMitEinheit(e.fehlt, e.einheit)}${woUndWann(e, tt)}`;
}

/** La phrase du dépli : le besoin, le Lager, le manque, et le désaccord
 *  d'unité nommé avec ses nombres. */
export function engpassDetail(e, tt = (s) => s) {
  const teile = [`🚧 ${e.baustelle}`, `${tt("geplant")} ${mengeMitEinheit(e.benoetigt, e.einheit)}`];
  if (e.imBestand) {
    teile.push(`${tt("verfügbar")} ${mengeMitEinheit(e.imLager, e.einheit)}`);
    if (e.fehlt > 0) teile.push(`${tt("fehlt")} ${mengeMitEinheit(e.fehlt, e.einheit)}`);
  } else teile.push(tt("nicht im Lagerbestand angelegt"));
  const fremd = (e.fremd || []).map((f) => mengeMitEinheit(f.menge, f.einheit)).join(", ");
  if (fremd) teile.push(`${tt("Einheit passt nicht")}: ${fremd} ${tt("im Plan")}, ${tt("Lager führt")} ${e.einheit}`);
  if ((e.kandidaten || []).length > 1) teile.push(`${tt("Welcher Artikel?")} ${e.kandidaten.join(" / ")}`);
  return teile.join(" · ");
}

/** ressourcen:info_1223 (AUS : rien) — la ligne courte dit aussi où cela manque et quel jour on en a besoin. */
function woUndWann(e, tt) {
  if (schalterAn("ressourcen:info_1223") !== true) return "";
  return [clean(e.baustelle), e.abTag ? `${tt("ab")} ${berlinDatum(e.abTag).slice(0, 6)}` : ""].filter(Boolean).map((t) => ` · ${t}`).join("");
}
