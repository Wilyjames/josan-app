// ============================================================
//  V2 · L5 RÉSILIENCE · ersatzEcht.js (C2-SIM-KERN, 22.12.2026) — « WER KANN EINSPRINGEN? » SUR LA LECTURE RÉELLE.
//  Clé fix:ersatz_echte_personen_1222, livrée AUS (fiche docs/schalter/fix-ersatz-echte-personen-1222.md).
//  Défaut : `besteZuteilung` (ersatz.js) lit une personne à la forme des bancs — `eigenschaften.funktionen` en LISTE et
//  `verfuegbar` REMPLI. La lecture réelle (personal/lesen/personenLesen.js) rend `funktionen` en OBJET (par fonction : gueltig,
//  offen, abgelaufen, gesperrt), `verfuegbar: []` et les jours sperren / nein / unsicher. Aucune personne réelle ne « passait » :
//  jamais de remplaçant, pour personne, dans Szenarien, « Jemand fällt aus », les Einzelpunkte et « Baustelle weg ».
//  AN : dès qu'une personne a la forme réelle, le calcul est celui du moteur Personal (personal/motor.js `personalPruefen`), qui
//  juge DÉJÀ cette forme pour tous les verdicts de l'app : titres, absences, « nein », 11 Std. de repos, une personne à un seul
//  endroit. Aucune règle neuve. Une disponibilité inconnue se dit « Verfügbarkeit nicht erfasst » : ni oui, ni non.
//   · `halten` : les autres personnes de la Schicht gardent leur poste (une Schicht confirmée ne bouge pas) ;
//   · `verloren` : celui qui tenait DEUX fonctions dans la même Schicht (Doppelfunktion du plan) est d'abord cherché en une
//     personne qui sait les deux, puis en deux personnes.
//  PUR (la clé mise à part) : kern + personal/motor.js. Rien n'est lu, écrit ni envoyé.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { personalPruefen, kandidatPruefen, grundText, GRUND, RUHE_STANDARD } from "../personal/motor.js";
import { liste, unbrauchbar, engagementsVon } from "./modell.js";

export const ERSATZ_ECHT = "fix:ersatz_echte_personen_1222";
export const ersatzEchtAn = () => { try { return schalterAn(ERSATZ_ECHT) === true; } catch { return false; } };

const NACHWEIS = new Set([GRUND.SCHEIN_NICHT_GELESEN, GRUND.NACHWEIS_OFFEN, GRUND.NACHWEIS_ABGELAUFEN_OFFEN, GRUND.NACHWEIS_FEHLT_OFFEN]);
const UND = "+";

/** Une personne telle que la lecture réelle la rend (et non la forme liste des bancs et de la copie d'exercice). */
export const istEchtePerson = (r) => {
  if (!r || r.typ !== "person") return false;
  const e = r.eigenschaften || {};
  return !Array.isArray(e.funktionen) && (e.funktionen === null || typeof e.funktionen === "object" || Array.isArray(e.sperren));
};
export const istEchteWelt = (welt) => liste(welt && welt.ressourcen).some(istEchtePerson);

const urteil = (r, funktion, segment, baustelle = "") => kandidatPruefen(r, { funktion, segment, baustelle }, [], RUHE_STANDARD);
/** La personne peut-elle tenir ce poste à ce moment ? (sans regarder ses autres Schichten) */
export const tauglich = (r, z) => urteil(r, z.rolle, z.segment).ok;

/** Les réserves en mots ; la disponibilité inconnue n'est ni un oui ni un non. */
function vorbehaltText(codes, funktion, quellen) {
  return codes.map((c) => (c !== GRUND.VERFUEGBARKEIT_OFFEN ? grundText(c, funktion)
    : quellen && quellen["Verfügbarkeit"] && quellen["Verfügbarkeit"] !== "gelesen" ? "Verfügbarkeit nicht gelesen" : "Verfügbarkeit nicht erfasst"));
}

/** Les personnes, avec une fonction composée « a+b » pour les Schichten où UNE personne tenait les deux. */
function mitDoppel(personen, doppel, erster) {
  if (!doppel.length) return personen;
  return personen.map((r) => {
    const e = r.eigenschaften || {};
    if (e.funktionen == null) return r;
    const f = { ...e.funktionen };
    for (const d of doppel) {
      const seg = erster.get(d.engagementId).segment;
      const u = d.rollen.map((x) => urteil(r, x, seg));
      if (!u.every((x) => !x.nein.some((g) => g === GRUND.FUNKTION_FEHLT || g === GRUND.SCHEIN_ABGELAUFEN || g === GRUND.DOSSIER_GESPERRT))) continue;
      const q = f[d.name] ? { gueltig: [...f[d.name].gueltig], offen: [...f[d.name].offen] } : { gueltig: [], offen: [] };
      q[u.some((x) => x.vorbehalt.some((g) => NACHWEIS.has(g))) ? "offen" : "gueltig"].push(seg);
      f[d.name] = q;
    }
    return { ...r, eigenschaften: { ...e, funktionen: f } };
  });
}

/** Les mêmes personnes, sans les fonctions dont le titre manque ou est périmé — sauf le poste que quelqu'un tient déjà. */
function nurMitNachweis(personen, halten) {
  const haelt = new Set(halten.map((z) => `${z.ressourceId}|${z.rolle}`));
  return personen.map((r) => {
    const e = r.eigenschaften || {};
    if (e.funktionen == null) return r;
    const f = {};
    for (const [k, q] of Object.entries(e.funktionen)) {
      const ohne = haelt.has(`${r.id}|${k}`) ? [] : [...liste(q.fehlt), ...liste(q.abgelaufen)];
      f[k] = ohne.length ? { ...q, offen: liste(q.offen).filter((s) => !ohne.some((x) => x.von === s.von)) } : q;
    }
    return { ...r, eigenschaften: { ...e, funktionen: f } };
  });
}

/** Celui qui garde son poste n'est candidat pour AUCUN autre poste de la même Schicht (même s'il ne peut plus tenir le sien). */
function nurSeinPosten(personen, halten) {
  const je = new Map();
  for (const z of halten) if (z && z.segment) je.set(z.ressourceId, [...(je.get(z.ressourceId) || []), z]);
  if (!je.size) return personen;
  return personen.map((r) => {
    const l = je.get(r.id), e = r.eigenschaften || {};
    if (!l || e.funktionen == null) return r;
    const zu = (k) => l.filter((z) => !l.some((y) => y.engagementId === z.engagementId && String(y.rolle || "") === k)).map((z) => z.segment);
    return { ...r, eigenschaften: { ...e, funktionen: Object.fromEntries(Object.entries(e.funktionen).map(([k, q]) => { const s = zu(k); return [k, s.length ? { ...q, gesperrt: [...liste(q && q.gesperrt), ...s] } : q]; })) } };
  });
}

/** Les Doppelfunktionen perdues : [{ engagementId, rollen, name }] — seulement si le besoin compte bien les deux postes. */
function doppelVon(verloren, erster) {
  const je = new Map();
  for (const z of verloren) { const k = `${z.engagementId}|${z.ressourceId}`; if (!je.has(k)) je.set(k, { engagementId: z.engagementId, rollen: [] }); je.get(k).rollen.push(String(z.rolle || "")); }
  const out = [];
  for (const d of je.values()) {
    const b = erster.get(d.engagementId);
    const rollen = [...new Set(d.rollen)].sort();
    if (!b || rollen.length < 2 || !rollen.every((f) => liste(b.posten).some((p) => String(p.funktion) === f && p.anzahl > 0))) continue;
    if (!out.some((x) => x.engagementId === d.engagementId)) out.push({ engagementId: d.engagementId, rollen, name: rollen.join(UND) });
  }
  return out;
}

function einmal(welt, { ids, geschuetzt, fest, halten, maxKnoten, personen, doppel }) {
  const d = new Map(doppel.map((x) => [x.engagementId, x]));
  const bedarfe = liste(welt.bedarfe).filter((b) => b && ids.includes(b.engagementId)).map((b) => {
    const x = d.get(b.engagementId);
    const posten = !x ? b.posten : [...liste(b.posten).map((p) => (x.rollen.includes(String(p.funktion)) ? { ...p, anzahl: p.anzahl - 1 } : p)).filter((p) => p.anzahl > 0), { funktion: x.name, anzahl: 1, pflicht: true }];
    return { ...b, posten, geschuetzt: geschuetzt.includes(b.engagementId) || b.geschuetzt === true };
  });
  return personalPruefen({ bedarfe, ressourcen: personen, zuteilungen: [...fest, ...halten], quellen: welt.quellen || {}, pflichtQuellen: [], grenzeKnoten: maxKnoten, schnell: true });
}

/** Même entrée et même sortie que `besteZuteilung` ; chaque Zuteilung porte en plus `vorbehalt` (réserves en mots, [] = sûr). */
export function zuteilungEcht(welt = {}, { engagements = null, geschuetzt = [], ohne = [], fest = [], halten = [], verloren = [], maxKnoten = 200000 } = {}) {
  const je = engagementsVon(welt.bedarfe);
  const erster = new Map([...je].map(([id, l]) => [id, l[0]]));
  const ids = (engagements ? liste(engagements) : [...je.keys()]).filter((x) => je.has(x));
  const weg = unbrauchbar(welt.ressourcen, ohne);
  const da = (z) => z && !weg.has(z.ressourceId);
  const personen = nurSeinPosten(liste(welt.ressourcen).filter((r) => r && r.typ === "person" && !weg.has(r.id)), liste(halten).filter(da));
  const byId = new Map(personen.map((r) => [r.id, r]));
  const opt = { ids, geschuetzt: liste(geschuetzt), fest: liste(fest).filter(da), halten: liste(halten).filter(da), maxKnoten };
  const doppel = doppelVon(liste(verloren).filter((z) => ids.includes(z.engagementId)), erster);
  const teile = (f) => { const x = doppel.find((d) => d.name === f); return x ? x.rollen : [f]; };
  //  PALIERS (la règle « seul gesperrt exclut » laisse passer aussi celui dont aucun titre n'est saisi, avec sa réserve) : on
  //  cherche d'abord parmi ceux dont le titre est là, puis parmi tous ; dans chaque palier la Doppelfonction d'abord en UNE personne.
  const streng = nurMitNachweis(personen, opt.halten);
  const stufen = [streng, personen].flatMap((p) => (doppel.length ? [[mitDoppel(p, doppel, erster), doppel], [p, []]] : [[p, []]]));
  let rest = ids, knoten = 0, vollstaendig = true, r = null;
  const roh = [];
  const rechne = (engs, [p, dd], mehr) => { const x = einmal(welt, { ...opt, ids: engs, fest: [...opt.fest, ...mehr], personen: p, doppel: dd }); knoten += x.suche.knoten; vollstaendig = vollstaendig && x.suche.vollstaendig; return x; };
  const offenVon = (x) => new Set(x.verdikte.filter((v) => v.fehlend.length).map((v) => v.engagementId));
  for (const stufe of stufen) {
    if (!rest.length) break;
    vollstaendig = true;
    r = rechne(rest, stufe, roh);
    const o = offenVon(r);
    roh.push(...r.zuteilungen.filter((z) => !o.has(z.engagementId)));
    rest = rest.filter((x) => o.has(x));
  }
  if (rest.length && rest.length < ids.length) {               // un choix d'un premier palier peut en bloquer un autre : tout ensemble
    const alle = rechne(ids, [personen, []], []), o = offenVon(alle);
    if (o.size < rest.length) { r = alle; rest = ids.filter((x) => o.has(x)); roh.splice(0, roh.length, ...alle.zuteilungen.filter((z) => !o.has(z.engagementId))); }
  }
  const offenIds = new Set(rest);
  const gedeckt = ids.filter((x) => !offenIds.has(x));
  const zuteilungen = roh.flatMap((z) => teile(z.rolle).map((rolle, i) => {
    const b = erster.get(z.engagementId) || {};
    return { ressourceId: z.ressourceId, engagementId: z.engagementId, segment: { ...z.segment }, rolle, ...(i ? { zweitfunktion: true } : {}),
      vorbehalt: vorbehaltText(urteil(byId.get(z.ressourceId), rolle, z.segment, b.baustelle).vorbehalt, rolle, welt.quellen) };
  }));
  const offen = !rest.length ? [] : r.verdikte.filter((v) => offenIds.has(v.engagementId)).map((v) => ({
    engagementId: v.engagementId,
    fehlend: v.fehlend.flatMap((f) => teile(f.funktion).map((funktion) => ({ ...f, funktion }))),
    postenOhneKandidat: v.detail.teams.flatMap((t) => t.posten.filter((p) => !p.ressourceId && !p.kandidaten.some((k) => k.zulaessig)).flatMap((p) => teile(p.funktion))),
  }));
  return {
    zuteilungen, gedeckt, offen, kosten: { bekannt: 0, posten: [], nichtGemessen: [] },
    unbestaetigt: [...new Set(zuteilungen.filter((z) => z.vorbehalt.length).map((z) => z.ressourceId))].sort(),
    abgebrochen: rest.length > 0 && !vollstaendig, knoten,
    geschuetztOffen: offen.filter((o) => opt.geschuetzt.includes(o.engagementId)).map((o) => o.engagementId),
    ausgeschlossen: [...weg.entries()].map(([id, warum]) => ({ id, warum })), echt: true,
  };
}

/** « Name (Verfügbarkeit nicht erfasst) » : une ligne par personne, ses réserves une fois. `zuteilungen` : les nouvelles. */
export function werMitVorbehalt(zuteilungen, nameVon) {
  const m = new Map();
  for (const z of liste(zuteilungen)) { if (!m.has(z.ressourceId)) m.set(z.ressourceId, new Set()); for (const t of liste(z.vorbehalt)) m.get(z.ressourceId).add(t); }
  return [...m].map(([id, v]) => (v.size ? `${nameVon(id)} (${[...v].join(", ")})` : nameVon(id)));
}
