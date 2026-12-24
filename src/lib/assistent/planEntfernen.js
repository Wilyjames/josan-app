// ============================================================
//  WILY (A5, 24.12.2026) — « Nimm Max Muster am Freitag aus dem Plan », « Lösch die Schicht von Erika am Montag ». Mesuré dans l'app : ces phrases
//  citaient un manuel ou montraient le jour. Mêmes règles que « Plane … » et « Tausche … » (planTuer.js, planTausch.js) : pas sans le oui, un mois
//  clos ne bouge pas, le serveur confirme avant qu'on dise « fait », la trace porte celui qui a dit oui.
//  Comme vider le nom à la main (App.jsx, setP) : la fonction reste, le poste redevient libre. Qui avait CONFIRMÉ apprend qu'il n'est plus prévu.
//  Une ligne où quelqu'un d'autre est « abgerechnet » ne se touche pas (clause 436).
// ============================================================
import { clean } from "../format.js"; import { monatSatz } from "../monatUngelesen1224.js";
import { isoDay, dayDate, monthKey, monthLabel } from "../dates.js";
import { ersterGesperrterMonat } from "../bugs947/monatsgarde.js";
import { niemandVorOrt } from "../woche.js";
import { maSuchen, personDerZelle } from "../../modules/einsatzsteuerung/logic.js";
import { planBestaetigungFuer } from "../../modules/assistent/planBestaetigt.js";
import { updaterZeuge, PLAN_UPDATER_REFUS } from "../../modules/assistent/planUpdaterWarten.js";
import { zwillingEinsAn } from "../../modules/planspielFassung/josan/schalter.js";

const R = (code, text) => Object.freeze({ code, text });
const nein = (refus) => ({ ok: false, refus });
export const ENTFERNEN_REFUS = Object.freeze({
  unbekannt: R("person_unbekannt", "Diesen Namen kennt der Plan nicht, oder er gehört mehreren Mitarbeitern."),
  ohne_tag: R("ohne_tag", "An welchem Tag? Es fehlt ein Datum oder ein Wochentag."),
  keine_woche: R("keine_woche", "Für diesen Tag gibt es keine Woche im Plan."),
  nicht_geplant: R("nicht_geplant", "Diese Person ist dann nicht eingeplant. Es wird nichts geändert."),
  vertreten: R("vertreten", "In dieser Zeile ist schon jemand anderes abgerechnet. Das änderst du bitte selbst im Plan."),
  geaendert: R("geaendert", "Der Plan hat sich seitdem geändert. Es wurde nichts entfernt."),
  ohne_freigabe: R("ohne_freigabe", "Ohne dein Ja ändert Wily nichts im Plan."),
  ohne_tuer: R("ohne_tuer", "Der Plan ist hier nicht erreichbar. Es wird nichts geändert."),
  wieder_belegt: R("wieder_belegt", "In der Zeile steht inzwischen jemand anderes. Wily trägt niemanden darüber ein."),
});
export const istEntfernen = (args) => !!args && clean(args.was) === "entferne" && Array.isArray(args.isos) && zwillingEinsAn();
const NAMEN = ["gemeldet", "maId", "abgerechnet", "abMaId"];
const bild = (z) => JSON.stringify(NAMEN.concat("funktion", "zweitfunktion").map((k) => clean((z || {})[k])));

/** Les places de cette personne ces jours-là, dans UNE semaine. Pur. `args` : `{ was, person, isos, ort? }`. */
export function entfernenPlaetze({ weeks, args, stammdaten } = {}) {
  const leute = maSuchen(stammdaten, clean(args && args.person)); if (leute.length !== 1) return nein(ENTFERNEN_REFUS.unbekannt); const [ma] = leute;
  const isos = (args.isos || []).map(clean).filter(Boolean); if (!isos.length) return nein(ENTFERNEN_REFUS.ohne_tag);
  const wi = (weeks || []).findIndex((w) => w && Array.from({ length: 7 }, (_, t) => isoDay(dayDate(w.monday, t))).includes(isos[0])); if (wi < 0) return nein(ENTFERNEN_REFUS.keine_woche);
  const week = weeks[wi], ort = clean(args.ort).toLowerCase(), plaetze = []; let vertreten = false;
  for (let tag = 0; tag < 7; tag += 1) {
    const iso = isoDay(dayDate(week.monday, tag)); if (!isos.includes(iso)) continue;
    (week.blocks || []).forEach((k, bi) => {
      const D = ((k && k.days) || [])[tag] || {}, baustelle = clean(((k && k.titles) || [])[tag]); if (!k || niemandVorOrt(D.status) || (ort && baustelle.toLowerCase() !== ort)) return;
      (k.pers || []).forEach((p, pi) => {
        const z = p && p.perDay ? p.perDay[tag] : null; if (!z || !(clean(z.gemeldet) || clean(z.abgerechnet))) return;
        const eff = personDerZelle(stammdaten, z).ma, gemeldet = personDerZelle(stammdaten, { gemeldet: z.gemeldet, maId: z.maId }).ma, ist = (m) => !!m && clean(m.id) === clean(ma.id); if (!ist(eff) && !ist(gemeldet)) return;
        if (clean(z.abgerechnet) && clean(z.abgerechnet).toLowerCase() !== clean(z.gemeldet).toLowerCase()) { vertreten = true; return; }
        plaetze.push({ bi, pi, tag, iso, baustelle, funktion: clean(z.funktion), uhrzeit: clean(D.uhrzeit), bild: bild(z), davor: NAMEN.map((f) => [f, Object.prototype.hasOwnProperty.call(z, f), z[f]]) });
      });
    });
  }
  if (!plaetze.length) return nein(vertreten ? ENTFERNEN_REFUS.vertreten : ENTFERNEN_REFUS.nicht_geplant);
  return { ok: true, wi, weekTag: week.tag, monday: week.monday, name: ma.name, maId: clean(ma.id), plaetze };
}

const wirf = (refus) => { const e = new Error(refus.text); e.code = refus.code; throw e; };
const zelleVon = (w, p) => { const z = (((w.blocks || [])[p.bi] || {}).pers || [])[p.pi]; return z && z.perDay ? z.perDay[p.tag] : null; };
const leeren = (z) => { for (const f of NAMEN) if (f in z) z[f] = ""; };
const heimholen = (z, p) => { for (const [f, da, v] of p.davor) { if (da) z[f] = v; else delete z[f]; } };
const leer = (z) => NAMEN.every((f) => !clean(z[f]));

async function monatPruefen(h, r) {
  const zu = await ersterGesperrterMonat([...new Set(r.plaetze.map((p) => monthKey(dayDate(r.monday, p.tag))))], h.istGeschlossen);
  if (zu) wirf(R("monat_geschlossen", monatSatz(`${monthLabel(zu)} — Monat abgeschlossen: keine Änderung mehr möglich.`)));
}
/** Toutes les cellules d'un geste, ou aucune. */
async function schreiben(h, r, wenn, tun, zurueck, grund) {
  const best = planBestaetigungFuer(h), seit = best ? best.marke() : 0, zeuge = updaterZeuge(); let gesetzt = false;
  h.updateWeek(r.wi, (w) => { zeuge.lief(); const c = r.plaetze.map((p) => zelleVon(w, p)); if (!c.every((z, i) => z && wenn(z, r.plaetze[i]))) return; c.forEach((z, i) => tun(z, r.plaetze[i])); gesetzt = true; });
  if (!gesetzt && zeuge.an && !(await zeuge.warten())) wirf(PLAN_UPDATER_REFUS); if (!gesetzt) wirf(grund);
  if (!best) return; const b = await best.warten(r.weekTag, seit); if (b && b.ok === true) return;
  if (b && b.hart) try { h.updateWeek(r.wi, (w) => { const c = r.plaetze.map((p) => zelleVon(w, p)); if (c.every(Boolean)) c.forEach((z, i) => zurueck(z, r.plaetze[i])); }); } catch { /* l'écran relira le plan */ }
  wirf((b && b.refus) || R("nicht_bestaetigt", "Der Server hat das Speichern nicht bestätigt."));
}
async function spuren(h, r, von, rueck) {
  let ok = true; for (const p of r.plaetze) try {
    await h.logEreignis({ domaene: "plan", aktion: rueck ? "schicht_zugewiesen" : "schicht_entfernt", akteur: "Wily", ref: r.weekTag, vorher: rueck ? null : r.name, nachher: rueck ? r.name : null,
      details: { woche: r.weekTag, block: p.bi, tag: p.tag, baustelle: p.baustelle || null, funktion: p.funktion || null, maId: r.maId || null, ueber: "assistent", ...(rueck ? { rueckgaengig: true } : {}), freigegebenVon: von } });
  } catch { ok = false; } return ok;
}
const pruefen = (h, von) => { if (!von) wirf(ENTFERNEN_REFUS.ohne_freigabe); if (typeof h.updateWeek !== "function" || typeof h.logEreignis !== "function") wirf(ENTFERNEN_REFUS.ohne_tuer); };

/** L'aller, appelé par `planSchreiben`. `args.stand` : ce que la carte a montré ; autre chose au moment du oui, rien ne s'écrit. */
export async function entfernenSchreiben(h, args) {
  const von = clean(args.von); pruefen(h, von);
  const r = entfernenPlaetze({ weeks: h.weeks ? h.weeks() : [], args, stammdaten: h.stammdaten ? h.stammdaten() : null }); if (!r.ok) wirf(r.refus);
  if (args.stand && args.stand !== entfernenStand(r)) wirf(ENTFERNEN_REFUS.geaendert); await monatPruefen(h, r);
  const { hatteBestaetigt } = await import("./planZurueck.js");   // à l'appel : planZurueck passe par planTuer, qui passe par ici
  const bestaetigt = await Promise.all(r.plaetze.map((p) => (r.maId ? hatteBestaetigt(h, { weekTag: r.weekTag, block: p.bi, tag: p.tag, zeile: p.pi, maId: r.maId, wi: r.wi }) : false)));   // avant de vider : après, la Schicht n'a plus de nom
  await schreiben(h, r, (z, p) => bild(z) === p.bild, leeren, heimholen, ENTFERNEN_REFUS.geaendert);
  const spur = await spuren(h, r, von, false); let glocken = 0;
  if (r.maId) for (const [i, p] of r.plaetze.entries()) {
    if (bestaetigt[i] && typeof h.sende === "function") try {
      await h.sende({ id: `schicht-entfernt:${r.weekTag}:${p.bi}:${p.tag}:${p.pi}:${r.maId}`, an: "ma:" + r.maId, typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Aus Schicht entfernt",
        text: `${p.baustelle || "—"} — du bist für diesen Einsatz NICHT mehr eingeplant.`, ziel: { tab: "plan", wi: r.wi, weekTag: r.weekTag, block: p.bi, tag: p.tag } }); glocken += 1;
    } catch { /* la trace le dit : `glocken` */ }
    try { const { schichtGlockenErledigen } = await import("../../modules/notifications/repository.js"); await schichtGlockenErledigen(r.maId, { weekTag: r.weekTag, block: p.bi, tag: p.tag }); } catch { /* le plan est déjà écrit */ }
  }
  return { ok: true, art: "entfernt", entfernt: { ...r, bestaetigt }, person: r.name, spur, glocke: glocken > 0, hinweis: glocken ? `${r.name} hat eine Nachricht bekommen.` : null };
}
export const entfernenStand = (r) => JSON.stringify(r.plaetze.map((p) => [p.bi, p.pi, p.tag, p.bild]));

/** Le retour, appelé par `planZuruecknehmen` : seulement si les lignes sont encore libres. */
export async function entfernenZurueck(h, args) {
  const von = clean(args.von); pruefen(h, von); const r0 = args.ergebnis.entfernt, wi = (h.weeks ? h.weeks() : []).findIndex((w) => w && w.tag === r0.weekTag); if (wi < 0) wirf(ENTFERNEN_REFUS.keine_woche);
  const r = { ...r0, wi }; await monatPruefen(h, r); const nachher = JSON.parse(JSON.stringify(h.weeks()[wi].blocks || []));
  await schreiben(h, r, (z, p) => leer(z) && clean(z.funktion) === p.funktion, heimholen, leeren, ENTFERNEN_REFUS.wieder_belegt);
  const spur = await spuren(h, r, von, true); let glocke = false;
  if (r.maId) try {   // les avis « Aus Schicht entfernt » tombent, et qui avait confirmé apprend qu'il est de nouveau prévu : la règle du plan à la main (wiederMelden.js)
    const { meldeWieder } = await import("../../modules/rueckgaengig/wiederMelden.js"), vorher = JSON.parse(JSON.stringify(nachher)); for (const p of r.plaetze) heimholen(zelleVon({ blocks: vorher }, p), p);
    const m = await meldeWieder({ eintraege: [...new Set(r.plaetze.map((p) => p.bi))].map((bi) => ({ wi, bi, vorher: vorher[bi], nachher: nachher[bi] })), weekTagVon: () => r.weekTag, bestaetigt: (x) => r.plaetze.some((p, i) => p.bi === x.block && p.tag === x.tag && r.bestaetigt[i]), melde: h.sende || null }); glocke = !!(m && m.zugewiesen);
  } catch { /* le plan est déjà écrit */ }
  return { ok: true, spur, glocke, person: r.name };
}
