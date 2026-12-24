// ============================================================
//  JOSAN HANDELN 4 (S2-HANDELN, 23.12.2026) — « Tausche Max und Erika am Montag » : clé `josan:zwilling_eins_1223` (AUS : le refus d'hier).
//
//  Deux personnes prévues LE MÊME jour prennent chacune la place de l'autre. Mêmes règles que « Plane … » (planTuer.js) : pas sans le oui,
//  la porte de qualification juge CHAQUE personne sur sa nouvelle place, un mois clos ne bouge pas, les deux cellules s'écrivent d'un seul
//  geste ou pas du tout, le serveur confirme avant qu'on dise « fait », la trace porte celui qui a dit oui, aucune cloche avant « Plan
//  senden ». Une ligne dont « abgerechnet als » nomme quelqu'un d'autre ne se touche pas (clause 436).
// ============================================================
import { clean } from "../format.js"; import { monatSatz } from "../monatUngelesen1224.js";
import { isoDay, dayDate, monthKey, monthLabel } from "../dates.js";
import { ersterGesperrterMonat } from "../bugs947/monatsgarde.js";
import { niemandVorOrt } from "../woche.js";
import { leereZeile, zellenEntscheidung, maSuchen, personDerZelle } from "../../modules/einsatzsteuerung/logic.js";
import { planBestaetigungFuer } from "../../modules/assistent/planBestaetigt.js";
import { updaterZeuge, PLAN_UPDATER_REFUS } from "../../modules/assistent/planUpdaterWarten.js";
import { zwillingEinsAn } from "../../modules/planspielFassung/josan/schalter.js";

const R = (code, text) => Object.freeze({ code, text });
const nein = (refus, extra = {}) => ({ ok: false, refus, ...extra });
export const TAUSCH_REFUS = Object.freeze({
  zwei: R("zwei_personen", "Für einen Tausch braucht Wily genau zwei Namen."),
  unbekannt: R("person_unbekannt", "Einer der beiden Namen ist unbekannt oder gehört mehreren Mitarbeitern."),
  ohne_tag: R("ohne_tag", "An welchem Tag? Es fehlt ein Datum oder ein Wochentag."),
  keine_woche: R("keine_woche", "Für diesen Tag gibt es keine Woche im Plan."),
  nicht_geplant: R("nicht_geplant", "Beide müssen an diesem Tag genau einmal eingeplant sein; es wird nichts getauscht."),
  vertreten: R("vertreten", "In einer der Zeilen ist schon jemand anderes abgerechnet; diesen Tausch machst du selbst."),
  gleich: R("gleich", "Beide stehen in derselben Schicht mit derselben Funktion; ein Tausch ändert nichts."),
  geaendert: R("geaendert", "Der Plan hat sich seitdem geändert; es wurde nichts getauscht."),
  ohne_freigabe: R("ohne_freigabe", "Ohne dein Ja schreibt Wily nichts in den Plan."),
  ohne_tuer: R("ohne_tuer", "Die Prüfung der Einplanung ist hier nicht erreichbar; es wird nichts geschrieben."),
});
export const istTausch = (args) => !!args && clean(args.was) === "tausche" && Array.isArray(args.personen) && zwillingEinsAn();
export const NAMEN = ["gemeldet", "maId", "abgerechnet", "abMaId"];
const bild = (z) => JSON.stringify(NAMEN.concat("funktion", "zweitfunktion").map((k) => clean((z || {})[k]))); export const bildDer = (z) => bild(z);

/** Les deux places, sans les juger : pur. `args` : `{ was, personen: [A, B], iso }`. */
export function tauschPlaetze({ weeks, args, stammdaten } = {}) {
  const namen = (args && args.personen) || [];
  if (namen.length !== 2) return nein(TAUSCH_REFUS.zwei);
  const leute = namen.map((n) => maSuchen(stammdaten, clean(n)));
  if (leute.some((x) => x.length !== 1)) return nein(TAUSCH_REFUS.unbekannt);
  const [a, b] = leute.map((x) => x[0]);
  if (a === b) return nein(TAUSCH_REFUS.zwei);
  const iso = clean(args.iso); if (!iso) return nein(TAUSCH_REFUS.ohne_tag);
  let wi = -1, tag = -1;
  (weeks || []).forEach((w, i) => { for (let t = 0; t < 7; t += 1) if (wi < 0 && w && isoDay(dayDate(w.monday, t)) === iso) { wi = i; tag = t; } });
  if (wi < 0) return nein(TAUSCH_REFUS.keine_woche);
  const plaetze = [a, b].map((ma) => {
    const out = [];
    (weeks[wi].blocks || []).forEach((k, bi) => {
      const D = ((k && k.days) || [])[tag] || {}; if (!k || niemandVorOrt(D.status)) return;
      (k.pers || []).forEach((p, pi) => {
        const z = p && p.perDay ? p.perDay[tag] : null; if (!z || !(clean(z.gemeldet) || clean(z.abgerechnet))) return;
        // Quelqu'un « gemeldet » mais remplacé compte aussi : sinon la personne semblerait absente de sa ligne.
        const ids = [personDerZelle(stammdaten, z).ma, personDerZelle(stammdaten, { gemeldet: z.gemeldet, maId: z.maId }).ma];
        if (ids.some((m) => m && clean(m.id) === clean(ma.id))) out.push({ bi, pi, z, baustelle: clean((k.titles || [])[tag]) });
      });
    });
    return out;
  });
  if (plaetze.some((x) => x.length !== 1)) return nein(TAUSCH_REFUS.nicht_geplant);
  const [pa, pb] = [plaetze[0][0], plaetze[1][0]];
  const fremd = ({ z }) => clean(z.abgerechnet) && (clean(z.abgerechnet).toLowerCase() !== clean(z.gemeldet).toLowerCase());
  if (pa.bi === pb.bi && pa.pi === pb.pi || fremd(pa) || fremd(pb)) return nein(TAUSCH_REFUS.vertreten);
  if (pa.bi === pb.bi && clean(pa.z.funktion) === clean(pb.z.funktion) && clean(pa.z.zweitfunktion) === clean(pb.z.zweitfunktion)) return nein(TAUSCH_REFUS.gleich);
  return { ok: true, wi, tag, iso, weekTag: weeks[wi].tag, datum: dayDate(weeks[wi].monday, tag), a, b, pa, pb };
}

/** Les deux places ET le jugement de chacune par la porte de qualification. */
export function planTauschVorbereiten({ weeks, args, stammdaten, darf } = {}) {
  if (typeof darf !== "function") return nein(TAUSCH_REFUS.ohne_tuer);
  const r = tauschPlaetze({ weeks, args, stammdaten }); if (!r.ok) return r;
  const seite = (ma, p) => {
    const funktion = clean(p.z.funktion), zweitfunktion = clean(p.z.zweitfunktion);
    const e = zellenEntscheidung({ zelle: { ...p.z, gemeldet: "", maId: "", abgerechnet: "", abMaId: "" }, feld: "gemeldet", wert: ma.name, stammdaten, funktion, zweitfunktion,
      tuer: (_m, fnk, name, zf) => darf(name, r.datum, fnk, zf) || {} });
    if (!e.erlaubt) { const g = e.gruende && e.gruende[0]; return nein(R((g && g.code) || "tuer_verweigert", `${ma.name}: ${(g && g.text) || "Die Prüfung der Einplanung lässt diese Person nicht zu."}`)); }
    // Le patch dit chaque champ de nom : rien de l'ancienne personne (identifiant) ne reste dans la ligne.
    const patch = Object.fromEntries(NAMEN.filter((k) => k in e.patch || clean(p.z[k])).map((k) => [k, k in e.patch ? e.patch[k] : ""]));
    return { ok: true, bi: p.bi, pi: p.pi, baustelle: p.baustelle, funktion, name: ma.name, maId: clean(ma.id), patch, bild: bild(p.z),
      davor: Object.keys(patch).map((k) => [k, Object.prototype.hasOwnProperty.call(p.z, k), p.z[k]]) };
  };
  const s1 = seite(r.a, r.pb); if (!s1.ok) return s1;
  const s2 = seite(r.b, r.pa); if (!s2.ok) return s2;
  return { ok: true, art: "tausch", wi: r.wi, tag: r.tag, iso: r.iso, weekTag: r.weekTag, datum: r.datum, seiten: [s1, s2] };
}

const zelleVon = (w, s, tag) => { const p = (((w.blocks || [])[s.bi] || {}).pers || [])[s.pi]; return p && p.perDay ? p.perDay[tag] : null; };
export const wirf = (refus) => { const e = new Error(refus.text); e.code = refus.code; throw e; };

/** Écrit les deux cellules d'un geste, si toutes deux sont encore ce que `pruefen(cell, seite)` attend ; sinon rien. */
export async function beideSchreiben(h, r, pruefen, setzen, zurueck) {
  const best = planBestaetigungFuer(h); const seit = best ? best.marke() : 0; const zeuge = updaterZeuge(); let gesetzt = false;
  const beide = (tun) => (w) => { zeuge.lief(); const neu = []; const c = r.seiten.map((s) => { const k = s.neueZeile && (w.blocks || [])[s.bi]; if (!k || (k.pers || []).length !== s.pi) return zelleVon(w, s, r.tag); const z = leereZeile(); neu.push(() => { k.pers = [...(k.pers || []), z]; }); return z.perDay[r.tag]; }); if (!tun.wenn(c)) return; neu.forEach((f) => f()); c.forEach((z, i) => tun.los(z, r.seiten[i])); gesetzt = true; };
  h.updateWeek(r.wi, beide({ wenn: (c) => c.every((z, i) => z && pruefen(z, r.seiten[i])), los: setzen }));
  if (!gesetzt && zeuge.an && !(await zeuge.warten())) wirf(PLAN_UPDATER_REFUS);
  if (!gesetzt) wirf(TAUSCH_REFUS.geaendert);
  if (!best) return;
  const b = await best.warten(r.weekTag, seit);
  if (b && b.ok === true) return;
  if (b && b.hart) try { h.updateWeek(r.wi, (w) => { const c = r.seiten.map((s) => zelleVon(w, s, r.tag)); if (c.every(Boolean)) c.forEach((z, i) => zurueck(z, r.seiten[i])); }); } catch { /* l'écran relira le plan */ }
  wirf((b && b.refus) || R("nicht_bestaetigt", "Der Server hat das Speichern nicht bestätigt."));
}
export const patchen = (z, s) => { Object.assign(z, s.patch); };
export const heimholen = (z, s) => { for (const [k, da, v] of s.davor) { if (da) z[k] = v; else delete z[k]; } };
export const traegt = (z, s) => Object.entries(s.patch).every(([k, v]) => clean(z[k]) === clean(v));

export function tuerPruefen(h, von) {
  if (!clean(von)) wirf(TAUSCH_REFUS.ohne_freigabe);
  if (typeof h.updateWeek !== "function" || typeof h.logEreignis !== "function") wirf(TAUSCH_REFUS.ohne_tuer);
}
export async function monatPruefen(h, datum) {
  const zu = await ersterGesperrterMonat([monthKey(datum)], h.istGeschlossen);
  if (zu) wirf(R("monat_geschlossen", monatSatz(`${monthLabel(zu)} — Monat abgeschlossen: keine Änderung mehr möglich.`)));
}
async function spuren(h, r, von, zurueck) {
  let ok = true;
  for (let i = 0; i < 2; i += 1) {
    const s = r.seiten[i], anderer = r.seiten[1 - i].name;
    try {
      await h.logEreignis({ domaene: "plan", aktion: "schicht_zugewiesen", akteur: "Wily", ref: r.weekTag, vorher: zurueck ? s.name : anderer, nachher: zurueck ? anderer : s.name,
        details: { woche: r.weekTag, block: s.bi, tag: r.tag, baustelle: s.baustelle, funktion: s.funktion || null, maId: zurueck ? r.seiten[1 - i].maId : s.maId, ueber: "assistent", tausch: true, ...(zurueck ? { rueckgaengig: true } : {}), freigegebenVon: clean(von) } });
    } catch { ok = false; }
  }
  return ok;
}

/** L'aller, appelé par `planSchreiben` quand l'ordre est un échange. */
export async function tauschSchreiben(h, args) {
  tuerPruefen(h, args.von);
  const r = planTauschVorbereiten({ weeks: h.weeks ? h.weeks() : [], args, stammdaten: h.stammdaten ? h.stammdaten() : null, darf: h.darf });
  if (!r.ok) wirf(r.refus);
  await monatPruefen(h, r.datum);
  await beideSchreiben(h, r, (z, s) => bild(z) === s.bild, patchen, heimholen);
  return { ok: true, art: "tausch", tausch: r, spur: await spuren(h, r, args.von, false), glocke: false };
}
/** Le retour, appelé par `planZuruecknehmen` : seulement si les deux lignes portent encore ce que Josan a écrit. */
export async function tauschZuruecknehmen(h, args) {
  tuerPruefen(h, args.von);
  const r0 = args.ergebnis.tausch; const wi = (h.weeks ? h.weeks() : []).findIndex((w) => w && w.tag === r0.weekTag);
  if (wi < 0) wirf(TAUSCH_REFUS.keine_woche);
  const r = { ...r0, wi };
  await monatPruefen(h, r.datum);
  await beideSchreiben(h, r, traegt, heimholen, patchen);
  return { ok: true, spur: await spuren(h, r, args.von, true), glocke: false };
}
