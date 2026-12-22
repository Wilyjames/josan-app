// ============================================================
//  PLANSPIEL · WENN-EINS P3 (compte 2, 22.12.2026) — UNE POSSIBILITÉ → CE QUE LA MAIN EXÉCUTE (plan1222/hand/, la seule main).
//  Clé commune planspiel:plan_konzept_1222 ; chargé par import() clé AN seulement (WennEinsHand1222.jsx). PUR : aucune écriture ici.
//   · chaque changement calculé dans le plan → `plan.ersatz` (l'absence est déjà enregistrée) ou `plan.besetzen` (elle ne l'est pas,
//     ou le poste était vide) sur LA case { weekTag, block, tag, pi } ; `basis` = la personne que la Probe a lue dans cette case ;
//   · véhicule changé → `fahrzeug.zuordnen` à une personne de l'équipe dont le permis est gültig ; lit libre → `unterkunft.belegen` ;
//   · un plan changé → `plan.senden` à la fin ;
//   · tout ce que la main ne sait pas faire → UNE tâche par profil. Les noms seulement pour l'Einsatzleitung.
//  Une action que la main ne connaît pas (encore) n'est jamais envoyée : elle devient une ligne de la tâche.
//  Une personne dont ce lecteur n'a pas le nom : rien n'est proposé (la main montrerait le nom).
// ============================================================
import { ART, WERTE } from "./plan1222/hand/_vertrag.js";
import { zelleFinden } from "./plan1222/simkern/optionen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { zellePerson } from "../../v2/personal/lesen/wocheLesen.js";
import { funktionsCode } from "../../../lib/funktionen.js";
import { funktionText } from "../../v2/ansicht/szenarienEcht/modell.js";
import { berlinTeile, plusTage } from "../../v2/kern/zeit.js";
import { dauerVon, nameVon, uhrText, tagText, FIKTIV } from "./wennEinsModell1222.js";
import { kennzahlen, leerePosten } from "./wennEinsOptionen1222.js";

export const BESETZEN = "plan.besetzen";
const deckt = (b, von, bis) => !(b.bis && von && b.bis < von) && !(bis && b.von && b.von > bis);   // la règle de hand/handgriffe/wege.js
export const handKennt = (art) => Object.prototype.hasOwnProperty.call(WERTE, art);
const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
const fiktiv = (id) => String(id).startsWith(FIKTIV);
const isoMin = (min) => new Date(min * 60000).toISOString();

/** Le vrai nom que la main exige (Stammdatei) ; « name:… » : une personne du plan sans fiche. */
function echterName(b, id) {
  const m = liste(b.stand.sd && b.stand.sd.mitarbeiter).find((x) => x && txt(x.id) === String(id));
  if (m) return { name: txt(m.name), maId: txt(m.id) };
  if (!String(id).startsWith("name:")) return null;
  for (const w of liste(b.stand.weeks)) for (const bl of liste(wocheEntpacken(w).blocks)) for (const p of liste(bl && bl.pers)) for (const z of Object.values((p && p.perDay) || {})) { const x = zellePerson(z); if (x.name && gleich(x.name, String(id).slice(5))) return { name: x.name, maId: "" }; }
  return null;
}
/** L'absence est-elle déjà enregistrée ce jour-là ? (règle de la main : ni refusée, ni annulée, ni supprimée) */
const abwesendGemeldet = (b, name, tag) => liste(b.stand.antraege).some((a) => a && gleich(a.name, name) && !a.deletedAt && !["abgelehnt", "storniert"].includes(txt(a.status)) && txt(a.von) && txt(a.von) <= tag && tag <= (txt(a.bis) || txt(a.von)));

/** La case d'un poste resté vide : une ligne qui existe, sans personne ce jour-là, avec CETTE fonction. Sinon null : la main n'ajoute pas de ligne. */
export function leereZelle(stand, eid, rolle, vergeben = new Set()) {
  const [weekTag, bi, d] = String(eid).split("|"), block = Number(bi), tag = Number(d), roh = liste(stand && stand.weeks).find((w) => w && w.tag === weekTag);
  const bl = roh ? liste(wocheEntpacken(roh).blocks)[block] : null; if (!bl) return null;
  const pers = liste(bl.pers), frei = pers.map((p, pi) => ({ pi, z: (p && p.perDay && p.perDay[tag]) || {} })).filter(({ pi, z }) => !zellePerson(z).name && !vergeben.has(`${eid}|${pi}`));
  const pi = (frei.find(({ z }) => funktionsCode(z.funktion) === String(rolle)) || {}).pi;
  if (pi === undefined) return null;
  vergeben.add(`${eid}|${pi}`);
  return { weekTag, block, tag, pi };
}

const teamVon = (G, eid) => G.personal.zuteilungen.filter((z) => z.engagementId === eid && !z.zweitfunktion);

/**
 * Une possibilité calculée → { aktionen, grund, direkt, aufgaben, stunden, neu:[Schichten] }.
 * `grund` : pourquoi rien ne peut être proposé (texte) ; `direkt` : pas que la main exécute (hors tâches et envoi du plan).
 */
export function aktionenVon(b, r, { kennt = handKennt } = {}) {
  const leer = { aktionen: [], grund: null, direkt: 0, aufgaben: 0, stunden: null };
  if (!r || r.fehler || !r.zeilen.length) return { ...leer, grund: "Hier ändert sich nichts. Es gibt nichts zu übernehmen." };
  const { g, k, je } = r.roh, zeile = new Map(r.zeilen.map((z) => [z.id, z])), aktionen = [], arbeit = new Map(), wochen = new Set(), vergeben = new Set(), gesagt = new Map();   // gesagt : les postes vides déjà dits avec le nom de la personne absente
  const nochTun = (rolle, text) => { const l = arbeit.get(rolle) || []; if (!l.includes(text)) l.push(text); arbeit.set(rolle, l); };
  const tun = (a) => { if (!kennt(a.art)) return false; aktionen.push({ id: `w${aktionen.length + 1}`, ...a }); return true; };
  let verdeckt = false, minuten = 0; const plaetze = [];
  const wer = (id) => { const w = echterName(b, id); if (!w || !w.name) return null; if (nameVon(b, id) !== w.name) { verdeckt = true; return null; } return w; };
  const wort = (id) => { const w = wer(id); return w ? w.name : "eine Person"; };

  //  les équipes : d'abord les Schichten que quelqu'un quitte (il doit y être libre avant d'entrer ailleurs)
  const reihe = [...je].filter(([id]) => zeile.has(id)).sort(([, x], [, y]) => (y.wechselt.length > 0) - (x.wechselt.length > 0) || x.segment.von - y.segment.von);
  for (const [eid, x] of reihe) {
    const z = zeile.get(eid), wo = `„${z.wo}“ ${z.wann}`;
    if (z.nachher === "entfaellt") { if (!z.abgesagt || !k.neu.some((n) => n.engagementId === eid)) nochTun("einsatzleiter", `Schicht absagen: ${wo}`); continue; }
    if (k.neu.some((n) => n.engagementId === eid)) {
      const n = k.neu.find((y) => y.engagementId === eid), team = [...new Set(teamVon(g, eid).map((y) => y.ressourceId))];
      nochTun("einsatzleiter", `${z.wo} anlegen: ${z.wann}, ${n.posten.map((p) => `${p.anzahl} × ${funktionText(p.funktion)}`).join(", ")}${z.nachher !== "nicht_moeglich" && team.length ? `; möglich mit ${team.map((id) => (fiktiv(id) ? nameVon(b, id) : wort(id))).join(", ")}` : ""}`);
      continue;
    }
    const plan = b.l.a.eingabe.zuteilungen.filter((y) => y.engagementId === eid && !y.zweitfunktion), nachher = teamVon(g, eid), da = new Set(nachher.map((y) => y.ressourceId));
    const offen = plan.filter((y) => !da.has(y.ressourceId)), tag = berlinTeile(x.segment.von).tag, rollen = new Map(nachher.map((y) => [y.ressourceId, String(y.rolle)]));
    for (const id of new Set(x.ersatz)) {
      const rolle = rollen.get(id), i = offen.findIndex((y) => String(y.rolle) === rolle), alt = i >= 0 ? offen.splice(i, 1)[0] : null;
      if (fiktiv(id)) continue;   // une Verstärkung supposée : dite plus bas, jamais exécutée
      const neu = wer(id), weg = alt ? wer(alt.ressourceId) : null, zelle = alt ? zelleFinden(b.stand, eid, String(alt.ressourceId), rolle) : leereZelle(b.stand, eid, rolle, vergeben);
      const satz = `${wo}: ${wort(id)}${alt ? ` statt ${wort(alt.ressourceId)}` : ""} einsetzen (${funktionText(rolle)})`;
      if (!neu || !zelle || (alt && !weg)) { nochTun("einsatzleiter", satz); continue; }
      const { weekTag, block, tag: t, pi } = zelle, ort = { weekTag, block, tag: t, pi }, objekt = { typ: "schicht", id: eid, name: z.wo };
      const ok = weg && abwesendGemeldet(b, weg.name, tag)
        ? tun({ art: ART.ersatz, objekt, werte: { ...ort, abwesender: weg.name, ersatz: neu.name, ...(neu.maId ? { ersatzMaId: neu.maId } : {}) }, basis: { abwesender: weg.name } })
        : tun({ art: BESETZEN, objekt, werte: { ...ort, name: neu.name, ...(neu.maId ? { maId: neu.maId } : {}), ...(weg ? { statt: weg.name } : {}) }, basis: { person: weg ? weg.name : "" } });
      if (ok) { plaetze.push({ a: aktionen.at(-1), wt: `${weekTag}|${t}`, rein: String(id), raus: alt ? String(alt.ressourceId) : "", satz, min: dauerVon(b, x.segment) }); wochen.add(weekTag); minuten += dauerVon(b, x.segment); } else nochTun("einsatzleiter", satz);
    }
    //  qui quitte la Schicht sans que personne ne prenne sa case
    for (const y of offen) if (x.wechselt.includes(y.ressourceId)) nochTun("einsatzleiter", `${wort(y.ressourceId)} aus ${wo} herausnehmen. Der Posten bleibt leer (${funktionText(y.rolle)}).`);
      else if (x.weg.includes(y.ressourceId)) { gesagt.set(`${eid}|${y.rolle}`, (gesagt.get(`${eid}|${y.rolle}`) || 0) + 1); nochTun("einsatzleiter", `${wo}: für ${wort(y.ressourceId)} gibt es keinen Ersatz (${funktionText(y.rolle)}).`); }
    fahrzeugPas(eid, z, x, nachher);
    bettPas(eid, z, x, wo);
  }
  //  L'ordre de l'app : une personne n'entre qu'une fois sortie de son autre case du même jour. Sinon (case pas reprise, ou deux personnes
  //  qui s'échangent) la main refuserait « doppelt » : c'est une tâche. Le plan envoyé part seulement s'il reste un changement.
  const drin = (p) => b.l.a.eingabe.zuteilungen.some((y) => String(y.ressourceId) === p.rein && ((x) => `${x[0]}|${x[2]}` === p.wt)(String(y.engagementId).split("|")));
  const fertig = []; let rest = [...plaetze];
  for (let weiter = true; weiter;) { const i = rest.findIndex((p) => !drin(p) || fertig.some((y) => y.wt === p.wt && y.raus === p.rein)); weiter = i >= 0; if (weiter) fertig.push(rest.splice(i, 1)[0]); }
  for (const p of rest) { nochTun("einsatzleiter", p.satz); minuten -= p.min; }
  const andere = aktionen.filter((a) => !plaetze.some((p) => p.a === a));
  aktionen.splice(0, aktionen.length, ...fertig.map((p) => p.a), ...andere);
  wochen.clear(); for (const p of fertig) wochen.add(p.a.werte.weekTag);
  function fahrzeugPas(eid, z, x, team) {
    const zu = (G) => { const y = G.fahrzeug ? G.fahrzeug.zuteilungen.find((f) => f.engagementId === eid) : null; return y ? y.ressourceId : null; };
    const alt = zu(b.l.g), neu = zu(g);
    if (!z.fahrzeug || !neu || alt === neu) { if (z.fehlt.some((t) => /Fahrzeug|Fahrer|Sitz/.test(t))) nochTun("fuhrpark", `Fahrzeug fehlt: „${z.wo}“ ${z.wann}`); return; }
    const e = k.welt.engagements.find((y) => y.engagementId === eid), darf = new Set(liste(e && e.fahrzeug && e.fahrzeug.fahrer).filter((f) => f.fuehrerschein === "gueltig").map((f) => f.personId)), da = team.map((y) => y.ressourceId).filter((id) => !fiktiv(id) && darf.has(id));
    const wagen = liste(b.stand.fuhrpark && b.stand.fuhrpark.fahrzeuge), altWagen = wagen.find((f) => f.id === alt), fz = wagen.find((f) => f.id === neu);
    const id = da.find((y) => altWagen && txt(altWagen.mitarbeiterId) === String(y)) || da[0], fahrer = id ? wer(id) : null;
    if (aktionen.some((a) => a.art === ART.fahrzeug && a.werte.fahrzeugId === neu)) return;   // déjà remis pour une autre Schicht
    if (!fahrer || !fahrer.maId || !tun({ art: ART.fahrzeug, objekt: { typ: "fahrzeug", id: neu }, werte: { fahrzeugId: neu, mitarbeiterId: fahrer.maId, mitarbeiterName: fahrer.name }, basis: { maId: txt(fz && fz.mitarbeiterId) } })) nochTun("fuhrpark", `Fahrzeug übergeben für „${z.wo}“ ${z.wann}. Fahrer mit gültigem Führerschein bestimmen.`);
  }
  function bettPas(eid, z, x, wo) {
    const v = g.betten && g.betten.verdikte.find((y) => y.engagementId === eid); if (!v) return;
    for (const id of new Set(x.ersatz)) {
      if (fiktiv(id)) continue;
      const n = liste(v.naechte).map((y) => ({ iso: y.iso, s: liste(y.personen).find((p) => p.person === String(id)) })).filter((y) => y.s && y.s.art !== "nachgewiesen");
      if (!n.length) continue;
      const haus = n[0].s.haus, p = wer(id), hier = haus && n.every((y) => y.s.art === "kapazitaet" && y.s.haus === haus && !y.s.reserviert), von = n[0].iso, bis = n.at(-1).iso;
      const da = hier && p && aktionen.find((a) => a.art === ART.belegen && a.werte.maId === p.maId && a.werte.unterkunftId === haus && von <= plusTage(a.werte.bis, 1) && plusTage(bis, 1) >= a.werte.von);
      if (da) { da.werte.von = von < da.werte.von ? von : da.werte.von; da.werte.bis = bis > da.werte.bis ? bis : da.werte.bis; }   // des nuits qui se suivent : un seul séjour
      else if (!hier || !p || !p.maId || !tun({ art: ART.belegen, objekt: { typ: "unterkunft", id: haus }, werte: { unterkunftId: haus, maId: p.maId, name: p.name, von, bis } })) nochTun("unterkunft", `Bett suchen für ${wo}: 1 Person, ${n.length} ${n.length === 1 ? "Nacht" : "Nächte"} ab ${tagText(von)}`);
    }
  }
  if (verdeckt) return { ...leer, grund: "Übernehmen geht hier nicht: dein Profil sieht nicht alle Namen dieser Schichten." };
  if (r.nachher.nichtMoeglich || kennzahlen(b, r).fiktivPersonen) {
    for (const p of [...je.values()].flatMap((x) => x.ersatz).filter(fiktiv)) { const [, f, i] = String(p).split("|"); nochTun("einsatzleiter", `Verstärkung von außen holen: 1 × ${funktionText(f)}${verstaerkungOrt(r, p) || ` (${Number(i) + 1})`}`); }
    for (const p of leerePosten(r)) { const z = zeile.get(p.eid), n = p.anzahl - (gesagt.get(`${p.eid}|${p.funktion}`) || 0); if (z && n > 0) nochTun("einsatzleiter", `Offen bleibt „${z.wo}“ ${z.wann}: ${n} × ${funktionText(p.funktion)}`); }
  }
  if (!aktionen.length && !arbeit.size) return { ...leer, grund: "Diese Möglichkeit braucht keinen Schritt in der App." };
  const direkt = aktionen.length;
  //  audit §8 : une semaine où ce choix laisse une Schicht impossible n'est pas envoyée comme un plan définitif ; l'envoi devient un point de la tâche
  const hier = new Set(fertig.map((p) => String(p.a.objekt.id))), gehalten = [];
  for (const weekTag of [...wochen]) {
    const zu = r.zeilen.filter((z) => z.id.startsWith(`${weekTag}|`) && z.nachher === "nicht_moeglich" && (z.vorher !== "nicht_moeglich" || hier.has(z.id)));
    if (!zu.length) continue;
    wochen.delete(weekTag); gehalten.push({ weekTag, wo: zu.map((z) => `„${z.wo}“ ${z.wann}`) });
    nochTun("einsatzleiter", `Plan ${weekTag.replace("-", "/")} erst senden, wenn geklärt ist: ${zu.map((z) => `„${z.wo}“ ${z.wann}${z.fehlt.length ? ` (es fehlt ${z.fehlt.join(", ")})` : ""}`).join("; ")}`);
  }
  //  le reste : une tâche par profil, à faire avant la première Schicht touchée (ou la Frist supposée)
  const anfang = Math.min(...r.zeilen.map((z) => (z.entscheidung && !z.entscheidung.vorbei ? z.entscheidung.bis : z.von))), frist = Number.isFinite(anfang) && anfang > b.ab ? isoMin(anfang) : "";
  for (const [rolle, zeilen] of arbeit) {
    const titel = `${{ einsatzleiter: "Plan anpassen", fuhrpark: "Fahrzeug klären", unterkunft: "Bett klären" }[rolle]} ab ${tagText(berlinTeile(r.zeilen[0].von).tag)} (${zeilen.length} ${zeilen.length === 1 ? "Punkt" : "Punkte"})`;
    tun({ art: ART.aufgabe, objekt: { typ: "aufgabe", id: rolle }, werte: { besitzerRolle: rolle, titel, beschreibung: `Aus der Simulation im Planspiel, Stand ${uhrText(b.ab)}.\n${zeilen.map((t) => `- ${t}`).join("\n")}`, prioritaet: "wichtig", ...(frist ? { deadline: frist } : {}) }, basis: {} });
  }
  for (const weekTag of wochen) tun({ art: ART.planSenden, objekt: { typ: "woche", id: weekTag }, werte: { weekTag }, basis: {} });   // en dernier : l'équipe n'apprend le plan qu'une fois le reste remis
  //  le lit : sur quel état la simulation l'a compté (la main le compare à celui de maintenant)
  for (const x of aktionen) if (x.art === ART.belegen) { const u = liste(b.stand.unterkuenfte).find((y) => y && y.id === x.werte.unterkunftId), d = (v) => txt(v).slice(0, 10); if (u) x.basis = { haus: txt(u.name), belegt: liste(u.belegungen).filter((y) => deckt(y, d(x.werte.von), d(x.werte.bis))).length }; }
  aktionen.forEach((a, i) => { a.id = `w${i + 1}`; });
  return { aktionen, grund: null, direkt, aufgaben: arbeit.size, stunden: minuten ? Math.round(minuten / 6) / 10 : null, gehalten };
}
/** « für „Süd“ » : la Schicht où un renfort supposé est posé. */
function verstaerkungOrt(r, id) { for (const [eid, x] of r.roh.je) if (x.ersatz.includes(id)) { const z = r.zeilen.find((y) => y.id === eid); return z ? ` für „${z.wo}“ ${z.wann}` : ""; } return ""; }
