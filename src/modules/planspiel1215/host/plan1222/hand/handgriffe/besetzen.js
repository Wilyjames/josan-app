// ============================================================
//  PLAN 1222 · HAND — EINE PERSON IN EINE SCHICHT SCHREIBEN (Wochenplan), ohne gemeldete Abwesenheit.
//  Zelle leer : la porte de l'app `planSchreibenTuer` (son contrôle, son attente du serveur, son Verlauf), retour `planZuruecknehmenTuer`.
//  Zelle besetzt (`statt`) : `ersatzEinsetzen` / `ersatzZurueck` de l'app : le nouveau nom va dans « abgerechnet als », comme à la main.
//  Avant : les mêmes juges que le Wochenplan (Nachweise, doppelt, Arbeitszeit, Vertrag, Monat zu). Rien n'est écrit à côté de updateWeek.
//  La personne reçoit la Schicht avec « Plan senden » (règle de l'app) ; qui avait déjà zugesagt apprend tout de suite qu'il n'y va plus.
// ============================================================
import { ART } from "../_vertrag.js";
import { txt, gleich, datum, wocheText, TAGE, tagIso, HandNein, HandUnklar, neinWenn, eingeplantUrteil, urteilGefragt, NACHWEIS_OFFEN } from "../form.js";
import { wocheStellen, ruheVorher } from "./plan.js"; import { leereZeile, leereZelle } from "../../../../../einsatzsteuerung/logic.js";

const ort = (w) => ({ block: Number(w.block), tag: Number(w.tag), pi: Number(w.pi) });
const appWoche = (p, tag) => ((p.fenster() || {}).weeks || []).find((x) => x && x.tag === tag) || null;
const titelVon = (woche, w) => { const b = (woche.blocks || [])[Number(w.block)] || {}; return txt((b.titles || [])[Number(w.tag)]); };

/** 24.12.2026 (T2) : la ligne de ce poste vient d'être supprimée en entier (`neueZeile` = sa fonction). Elle revient, libre, à la place `pi`, sur la semaine donnée ; jamais par-dessus un nom ou
 *  une autre fonction. `x` est changée sur place (le brouillon d'updateWeek) ; pour lire : une copie. */
export function zeileZurueck(x, w) {
  const b = ((x || {}).blocks || [])[Number(w.block)], pi = Number(w.pi), tag = Number(w.tag); if (!txt(w.neueZeile) || !b || !Array.isArray(b.pers)) return x;
  while (b.pers.length <= pi) b.pers.push(leereZeile());
  const z = b.pers[pi]; if (!z || !z.perDay) return x;
  const c = z.perDay[tag] || (z.perDay[tag] = leereZelle());
  if (!txt(c.gemeldet) && !txt(c.abgerechnet) && !txt(c.funktion)) c.funktion = txt(w.neueZeile);
  return x;
}
/** « Rückgängig » : die Zeile, die nur dieses Ja zurückgeholt hat, geht wieder, wenn sie die letzte ist und niemand sie seither benutzt. `x` est changée sur place. */
export function zeileWeg(x, w) {
  const b = ((x || {}).blocks || [])[Number(w.block)], pi = Number(w.pi), tag = Number(w.tag); if (!txt(w.neueZeile) || !b || !Array.isArray(b.pers) || pi < 1 || b.pers.length !== pi + 1) return x;
  const benutzt = ((b.pers[pi] || {}).perDay || []).some((c, d) => c && (txt(c.gemeldet) || txt(c.abgerechnet) || txt(c.auto) || (txt(c.funktion) && !(d === tag && txt(c.funktion) === txt(w.neueZeile)))));
  if (!benutzt) b.pers.pop();
  return x;
}
const mitZeile = (woche, w) => (woche && txt(w.neueZeile) ? zeileZurueck(structuredClone(woche), w) : woche);

/** La semaine telle que la porte doit la voir : seulement CETTE Baustelle et CETTE ligne libre (les autres noms restent, pour « doppelt »). */
export function nurDieseZeile(woche, { block, tag, pi }) {
  return { ...woche, blocks: (woche.blocks || []).map((b, bi) => (bi !== block ? { ...b, titles: (b.titles || []).map((t, i) => (i === tag ? "" : t)) }
    : { ...b, pers: (b.pers || []).map((z, i) => (i === pi || !z || !z.perDay ? z : { ...z, perDay: z.perDay.map((c, d) => (d === tag && c && !txt(c.gemeldet) && !txt(c.abgerechnet) ? { ...c, funktion: "" } : c)) })) })) };
}
/** Un geste sur la semaine de l'app, puis la réponse du serveur ; `mut(week)` rend false s'il n'a rien pu poser. */
async function schreiben(p, w, e, mut) {
  const f = p.fenster(), best = e.bestaetigung(f.wocheFertig), seit = best.marke();
  let lief = false, gesetzt = false;
  f.updateWeek(w.weekTag, (x) => { lief = true; gesetzt = mut(x) !== false; });
  for (let i = 0; i < 20 && !lief; i += 1) await p.warten(100);
  if (!lief) throw new HandNein("Der Wochenplan hat nicht geantwortet. Bitte den Plan prüfen.");
  if (!gesetzt) throw new HandNein("Die Schicht wurde gerade geändert. Nichts wurde geschrieben.");
  const b = await best.warten(w.weekTag, seit);
  return b && b.ok === true ? null : { hart: !!(b && b.hart), text: txt(b && b.refus && b.refus.text) || "Der Server hat das Speichern nicht bestätigt." };
}
const warteAufName = async (p, m, w, name) => { for (let i = 0; i < 20; i += 1) { const x = appWoche(p, w.weekTag); if (!x || gleich((m.lage(x, ort(w)) || {}).abwesender, name)) return; await p.warten(100); } };

/** Les refus que l'app donnerait au moment d'écrire, dits dès la liste : déjà ailleurs ce jour-là, heures, contrat. Une étape avant qui libère la personne compte. */
async function schonNein(w, l, p, woche) {
  if (!txt(w.name) || typeof p.einplanen !== "function") return null;
  const frei = (p.davor || []).some((a) => { const x = (a && a.werte) || {}; return x.weekTag === w.weekTag && Number(x.tag) === Number(w.tag) && (gleich(x.statt, w.name) || gleich(x.abwesender, w.name)); });
  if (frei) return null;
  const e = await p.einplanen(), f = p.fenster() || {};
  if (e.schonDa(woche, ort(w), w.name)) return { nein: `${w.name} ist an diesem Tag schon eingeplant.` };
  if ((p.davor || []).length || !f.stammdaten) return null;
  let nein; try { nein = e.stundenNein({ week: woche, ...ort(w), name: w.name, stammdaten: f.stammdaten, drole: p.wer().drole, wochen: f.weeks, feld: l.abwesender ? "abgerechnet" : "gemeldet" }); } catch { nein = ""; }   // jugé encore au moment d'écrire
  return nein ? { nein } : null;
}

export const besetzen = {
  art: ART.besetzen, titel: "Person einplanen", bereich: "plan", neu: [["plan"], ["bestaetigung"]],
  async lesen(w, p) {
    const [m, roh] = await Promise.all([p.plan(), p.woche(w.weekTag)]), woche = mitZeile(roh, w);
    if (!woche) return null;
    const l = m.lage(woche, ort(w));
    if (l && typeof p.fenster === "function") await urteilGefragt(p, () => eingeplantUrteil(p.fenster(), { name: w.name, maId: w.maId, datum: tagIso(woche.monday, w.tag), funktion: l.funktion }, w.weekTag));   // `pruefen` juge ensuite avec la réponse
    // `abwesender` : le même nom que « Ersatz einsetzen » (la base de « Wenn? », wennEinsHand1222.js) ; `person` : l'ancien nom
    const achtung = l ? await ruheVorher(p, w, w.name, l.abwesender ? "abgerechnet" : "gemeldet") : "";
    return l ? { person: l.abwesender, abwesender: l.abwesender, funktion: l.funktion, datum: tagIso(woche.monday, w.tag), baustelle: titelVon(woche, w), ...(await schonNein(w, l, p, woche)), ...(achtung ? { achtung } : {}) } : { person: "", abwesender: "", funktion: "", datum: "", baustelle: "" };
  },
  schonDa: (w, l) => (l.datum && gleich(l.person, w.name) ? `${w.name} steht schon in dieser Schicht.` : ""),
  pruefen(w, l, p) {
    if (!l.datum) return { schirm: "Diese Zeile gibt es im Wochenplan nicht. Neue Zeilen legst du dort an." };
    if (l.person && !txt(w.statt)) return { veraltet: `In dieser Schicht steht schon ${l.person}.` };
    if (txt(w.statt) && !gleich(l.person, w.statt)) return { veraltet: l.person ? `In dieser Schicht steht jetzt ${l.person}.` : "Diese Schicht ist inzwischen frei." };
    if (gleich(l.person, w.name)) return `${w.name} steht schon in dieser Schicht.`;
    if (!l.person && !l.baustelle) return { schirm: "An diesem Tag steht hier keine Schicht. Neue Schichten legst du im Wochenplan an." };
    if (txt(w.neueZeile) && l.funktion && txt(l.funktion) !== txt(w.neueZeile)) return { veraltet: `An diesem Platz steht jetzt eine andere Funktion (${l.funktion}).` };
    if (!l.funktion) return { schirm: "Für diese Zeile ist keine Funktion eingetragen. Bitte zuerst im Wochenplan." };
    const f = p.fenster();
    if (!f || typeof f.updateWeek !== "function") return { schirm: "Der Wochenplan ist hier nicht geladen." };
    const r = eingeplantUrteil(f, { name: w.name, maId: w.maId, datum: l.datum, funktion: l.funktion }, w.weekTag);
    if (r.offen) return { nichtGelesen: NACHWEIS_OFFEN(w.name) };
    if (r.ok === false) return `${w.name} darf für diese Schicht nicht eingeplant werden${r.text ? `: ${r.text}` : ""}.`;
    if (l.nein) return l.nein;
    if (r.ok === null && f.week && f.week.tag === w.weekTag) return `Die App konnte nicht prüfen, ob ${w.name} hier eingeplant werden darf.`;
    return "";
  },
  satz: (w, l) => `${w.name} ${txt(w.statt) ? `arbeitet statt ${w.statt}` : "arbeitet"} am ${TAGE[Number(w.tag)] || "Tag"}, ${l && l.datum ? datum(l.datum) : wocheText(w.weekTag)}${l && l.baustelle ? `, auf ${l.baustelle}` : ""}.${txt(w.neueZeile) ? " Die gelöschte Zeile kommt dafür als Platz zurück." : ""}${l && l.achtung ? ` ${l.achtung}` : ""}`,
  betroffen: (w) => [w.statt, w.name],
  zurueck: { moeglich: true, satz: "Rückgängig möglich, solange niemand die Schicht danach ändert." },
  async tun(w, l, p) {
    const f = await wocheStellen(p, w.weekTag), [m, e] = await Promise.all([p.plan(), p.einplanen()]), wer = p.wer(), O = ort(w), woche = mitZeile(appWoche(p, w.weekTag), w);
    if (!woche) throw new HandNein("Der Wochenplan ist nicht gelesen.");
    const hier = (m.lage(woche, O) || {}).abwesender;
    if (gleich(hier, w.name) && !gleich(l.person, w.name)) {   // le même geste, tombé pendant une panne : l'écran le porte, le serveur non. Il repart tel quel, jamais une deuxième fois
      const fehler = await schreiben(p, w, e, () => true);
      if (fehler) throw fehler.hart ? new HandNein(fehler.text) : new HandUnklar(fehler.text);
      return { merk: null, hinweis: `Jetzt gespeichert. ${w.name} bekommt die Schicht mit „Plan senden“.` };
    }
    if (!gleich(hier, l.person)) throw new HandNein("Der Plan auf diesem Gerät ist nicht der letzte Stand. Bitte neu laden.");
    if (e.schonDa(woche, O, w.name)) throw new HandNein(`${w.name} ist an diesem Tag schon eingeplant.`);
    const urteil = await urteilGefragt(p, () => eingeplantUrteil(p.fenster() || f, { name: w.name, maId: w.maId, datum: l.datum, funktion: l.funktion }, w.weekTag));
    if (urteil.offen) throw new HandNein(NACHWEIS_OFFEN(w.name));
    if (urteil.ok !== true) throw new HandNein(urteil.ok === false ? `${w.name} darf hier nicht eingeplant werden${urteil.text ? `: ${urteil.text}` : ""}.` : "Die App konnte die Person nicht prüfen. Nichts wurde geändert.");
    const nein = e.stundenNein({ week: woche, ...O, name: w.name, stammdaten: f.stammdaten, drole: wer.drole, wochen: f.weeks, feld: l.person ? "abgerechnet" : "gemeldet" });
    if (nein) throw new HandNein(nein);
    if (!l.person) {
      const neu = !!txt(w.neueZeile) && (((appWoche(p, w.weekTag) || {}).blocks || [])[O.block] || { pers: [] }).pers.length <= O.pi;
      const best = e.bestaetigung(f.wocheFertig), seit = best.marke();
      let r;
      try { r = await e.planSchreiben({ weeks: () => [nurDieseZeile(woche, O)], stammdaten: () => f.stammdaten, darf: f.darf, updateWeek: (i, mut) => f.updateWeek(w.weekTag, txt(w.neueZeile) ? (x) => { zeileZurueck(x, w); return mut(x); } : mut), bestaetigung: best })({ was: "plane", person: w.name, ort: l.baustelle, zeit: { iso: l.datum }, funktion: l.funktion, von: wer.name }); }
      catch (x) { if (["nicht_bestaetigt", "wartet_auf_verbindung"].includes(x && x.code)) throw new HandUnklar(x.message); throw x; }
      const b = await best.warten(w.weekTag, seit);
      if (!b || b.ok !== true) throw b && b.hart ? new HandNein(b.refus.text) : new HandUnklar(txt(b && b.refus && b.refus.text));
      await warteAufName(p, m, w, w.name);
      return { merk: neu ? { tuer: r, zeile: true } : { tuer: r }, hinweis: `${w.name} bekommt die Schicht mit „Plan senden“.` };
    }
    if (await e.monatZu(l.datum)) throw new HandNein("Der Monat ist abgeschlossen: keine Änderung mehr möglich.");
    const zugesagt = await e.hatZugesagt(woche, w).catch(() => false), id = e.idVon(f.stammdaten, w.name, w.maId), altId = m.zelle(woche, O);
    let vorher = null, nachher = null;
    const fehler = await schreiben(p, w, e, (x) => { const r = m.einsetzen(x, { ...O, abwesender: w.statt, ersatz: w.name, ersatzMaId: id }); if (r.refus) return false; vorher = r.vorher; nachher = r.nachher; return m.uebernehmen(x, r.woche, O, r.nachher); });
    if (fehler) {
      if (fehler.hart) f.updateWeek(w.weekTag, (x) => { const r = m.zurueck(x, { ...O, vorher, nachher }); if (!r.refus) m.uebernehmen(x, r.woche, O, r.nachher); });
      throw fehler.hart ? new HandNein(fehler.text) : new HandUnklar(fehler.text);
    }
    await warteAufName(p, m, w, w.name);
    const spur = { woche: w.weekTag, block: O.block, tag: O.tag, baustelle: l.baustelle || "—", funktion: l.funktion || null };
    await p.verlauf({ domaene: "plan", aktion: "schicht_zugewiesen", ref: w.weekTag, vorher: l.person, nachher: w.name, details: { ...spur, maId: id || null, ueber: "planspiel" } }).catch(() => {});
    const altMa = altId || e.idVon(f.stammdaten, w.statt, "");
    if (altMa) await e.nichtMehrDabei({ maId: altMa, zugesagt, weekTag: w.weekTag, ...O, baustelle: l.baustelle, wi: f.weeks.indexOf(woche) }).catch(() => {});
    return { merk: { vorher, nachher }, hinweis: `${w.name} bekommt die Schicht mit „Plan senden“.${zugesagt ? ` ${w.statt} hatte zugesagt und bekommt Bescheid.` : ""}` };
  },
  async rueck(w, merk, p) {
    const f = p.fenster(), e = await p.einplanen(), m = await p.plan(), wer = p.wer(), O = ort(w);
    if (!f || typeof f.updateWeek !== "function") throw new HandNein("Der Wochenplan ist hier nicht geladen.");
    if (merk.tuer) { neinWenn(await e.zurueck({ weeks: () => p.fenster().weeks, updateWeek: (i, mut) => f.updateWeek(w.weekTag, merk.zeile ? (x) => { const r = mut(x); if (r !== false) zeileWeg(x, w); return r; } : mut), bestaetigung: e.bestaetigung(f.wocheFertig) })({ von: wer.name, ergebnis: merk.tuer })); return; }
    const woche = appWoche(p, w.weekTag), tag = woche ? tagIso(woche.monday, w.tag) : "";
    if (tag && await e.monatZu(tag)) throw new HandNein("Der Monat ist abgeschlossen: keine Änderung mehr möglich.");
    if (woche && e.schonDa(woche, O, w.statt)) throw new HandNein(`${w.statt} ist an diesem Tag inzwischen woanders eingeplant. Bitte zuerst den späteren Schritt zurücknehmen.`);
    const fehler = await schreiben(p, w, e, (x) => { const r = m.zurueck(x, { ...O, vorher: merk.vorher, nachher: merk.nachher }); return r.refus ? false : m.uebernehmen(x, r.woche, O, r.nachher); });
    if (fehler) {
      if (fehler.hart) f.updateWeek(w.weekTag, (x) => { const r = m.zurueck(x, { ...O, vorher: merk.nachher, nachher: merk.vorher }); if (!r.refus) m.uebernehmen(x, r.woche, O, r.nachher); });
      throw fehler.hart ? new HandNein(fehler.text) : new HandUnklar(fehler.text);
    }
    await p.verlauf({ domaene: "plan", aktion: "schicht_zugewiesen", ref: w.weekTag, vorher: w.name, nachher: w.statt, details: { woche: w.weekTag, block: O.block, tag: O.tag, rueckgaengig: true, ueber: "planspiel" } }).catch(() => {});
  },
  ziel: (w) => ({ view: "plan", weekTag: w.weekTag, bi: Number(w.block) }), zielName: "Wochenplan",
};
