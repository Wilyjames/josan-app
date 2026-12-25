// ============================================================
//  Wortlaut 456 ④ (08.10.2026, tranché par la coordination) : « l'annulation
//  d'un ordre de plan se câble ». Réponse 10 de Proprietaire au concept V2 :
//  « Défaire le plan, envoyer un second message ».
//
//  `planZuruecknehmenTuer` est la porte que `auftragLauf.rueckgaengigAusfuehren`
//  appelle sous le nom `planZuruecknehmen`, avec ce que `planSchreiben` a
//  rendu (`ergebnis`). Elle remet la cellule telle qu'elle était, champ par
//  champ, et SEULEMENT si la cellule porte encore ce que Josan y a écrit : un
//  plan qui a bougé depuis (quelqu'un a changé la ligne à la main) n'est pas
//  défait à l'aveugle, il est refusé avec son motif. Puis la trace
//  `schicht_entfernt` (le code que le plan à la main écrit déjà), et le
//  second message à la personne : elle n'est plus planifiée.
// ============================================================
import { planFrisch } from "./planFrisch.js"; import { clean } from "../format.js"; import { monatSatz } from "../monatUngelesen1224.js";
import { PLAN_AKTEUR } from "./planTuer.js"; import { planBestaetigungFuer, bildschirmZurueck } from "../../modules/assistent/planBestaetigt.js"; import { updaterZeuge, PLAN_UPDATER_REFUS } from "../../modules/assistent/planUpdaterWarten.js";   // n°1021 (même ligne : ce fichier est cité par numéro de ligne)
import { tauschZuruecknehmen } from "./planTausch.js"; import { entfernenZurueck } from "./planEntfernen.js"; import { rausZuruecknehmen } from "./planRaus1224.js"; import { ordreZuruecknehmen } from "./planOrdre1224.js"; import { dayDate, monthKey, monthLabel } from "../dates.js";
import { ersterGesperrterMonat } from "../bugs947/monatsgarde.js";

const R = (code, text) => Object.freeze({ code, text });
const nein = (refus, extra = {}) => ({ ok: false, refus, ...extra });

export const PLAN_ZURUECK_REFUS = Object.freeze({
  ohne_freigabe: R("ohne_freigabe", "Ohne dein Ja nimmt Wily nichts im Plan zurück."),
  ohne_tuer: R("ohne_tuer", "Der Plan ist hier nicht erreichbar; es wird nichts zurückgenommen."),
  ohne_ergebnis: R("ohne_ergebnis", "Wily weiß nicht mehr, was geschrieben wurde; es wird nichts zurückgenommen."),
  keine_woche: R("keine_woche", "Diese Woche steht nicht mehr im Plan."),
  geaendert: R("geaendert", "Die Zeile wurde seitdem geändert; Wily nimmt sie nicht blind zurück."),
});

const gleichePatch = (cell, patch) => Object.entries(patch || {})
  .every(([k, v]) => String(cell[k] == null ? "" : cell[k]) === String(v == null ? "" : v));

/** Ce que le retour en arrière remettrait : pur, sans effet. */
export function planRueckgabeVorbereiten({ weeks, ergebnis } = {}) {
  const e = ergebnis && typeof ergebnis === "object" ? ergebnis : null;
  const g = e && e.geschrieben;
  if (!g || !e.patch || !e.vorherFelder) return nein(PLAN_ZURUECK_REFUS.ohne_ergebnis);
  const liste = Array.isArray(weeks) ? weeks : [];
  const wi = liste.findIndex((w) => w && w.tag === g.woche);
  if (wi < 0) return nein(PLAN_ZURUECK_REFUS.keine_woche);
  const z = (((liste[wi].blocks || [])[g.block] || {}).pers || [])[g.zeile];
  const cell = z && z.perDay ? z.perDay[g.tag] : null;
  if (!cell) return nein(PLAN_ZURUECK_REFUS.keine_woche);
  if (!gleichePatch(cell, e.patch)) return nein(PLAN_ZURUECK_REFUS.geaendert);
  return { ok: true, wi, block: g.block, zeile: g.zeile, tag: g.tag, weekTag: g.woche,
    zurueck: { ...e.vorherFelder }, person: clean(e.person), maId: clean(e.maId), baustelle: clean(e.baustelle) };
}

/** AUDIT-2 S4 : la personne avait-elle confirmé CETTE Schicht ? L'hôte peut
 *  le dire (`h.bestaetigt`) ; sinon on relit la confirmation de la semaine
 *  par son dépôt, comme le Wochenplan (`wochenStatus`). Une lecture ratée
 *  rend `false` : on ne crie pas « kritisch » sur une supposition. */
export async function hatteBestaetigt(h, r) {
  try {
    if (typeof h.bestaetigt === "function") {
      return (await h.bestaetigt({ weekTag: r.weekTag, block: r.block, tag: r.tag, zeile: r.zeile, maId: r.maId })) === true;
    }
    const week = (h.weeks ? h.weeks() : [])[r.wi];
    if (!week) return false;
    const [{ bestaetigungRepository }, { wochenStatus }] = await Promise.all([
      import("../../modules/bestaetigung/repository.js"), import("../../modules/bestaetigung/logic.js")]);
    const d = (await bestaetigungRepository.list(week.tag)) || {};
    const st = wochenStatus(week, d.conf, d.conf2).get(`${week.tag}_${r.block}_${r.tag}_${r.zeile}`);
    return !!st && (st.st === "bestaetigt" || st.st === "geaendert");
  } catch { return false; }
}

/** L'adaptateur de l'hôte, donné sous `tueren.planZuruecknehmen`. Mêmes
 *  pièces que `planSchreibenTuer` : `weeks`, `updateWeek`, `logEreignis`,
 *  `sende`. Un refus est un THROW, comme à l'aller. */
export const planZuruecknehmenTuer = (h = {}) => planFrisch(planZuruecknehmenTuerRoh, h); function planZuruecknehmenTuerRoh(h = {}) {
  return async function planZuruecknehmen(args = {}) {
    const wirf = (refus) => { const err = new Error(refus.text); err.code = refus.code; throw err; };
    if (args && args.ergebnis && args.ergebnis.art === "tausch") return tauschZuruecknehmen(h, args); if (args && args.ergebnis && args.ergebnis.art === "raus") return rausZuruecknehmen(h, args); if (args && args.ergebnis && args.ergebnis.art === "entfernt") return entfernenZurueck(h, args); if (args && args.ergebnis && args.ergebnis.art === "ordre") return ordreZuruecknehmen(h, args);   // S2 23.12 ; A5 24.12
    const von = clean(args && args.von);
    if (!von) wirf(PLAN_ZURUECK_REFUS.ohne_freigabe);
    if (typeof h.updateWeek !== "function" || typeof h.logEreignis !== "function") wirf(PLAN_ZURUECK_REFUS.ohne_tuer);
    const patch = (args && args.ergebnis && args.ergebnis.patch) || {};
    const r = planRueckgabeVorbereiten({ weeks: h.weeks ? h.weeks() : [], ergebnis: args && args.ergebnis });
    if (!r.ok) wirf(r.refus);
    //  SIM5 X04 — la cellule d'un mois centralement clos ne se vide pas : la
    //  même autorité que le Wochenplan, et son mot (App.jsx:7634).
    const montag = ((h.weeks ? h.weeks() : [])[r.wi] || {}).monday;
    const zuM = await ersterGesperrterMonat([monthKey(dayDate(montag, r.tag))], h.istGeschlossen);
    if (zuM) wirf(R("monat_geschlossen", monatSatz(`${monthLabel(zuM)} — Monat abgeschlossen: keine Änderung mehr möglich.`)));

    //  Le mutateur revérifie : entre l'aperçu et le oui, la ligne a pu bouger.
    //  BUGS-947/JOSAN-V2-R08 — et ce qui n'a PAS été repris ne se dit pas
    //  repris. Le mutateur sortait en silence, et la porte continuait : trace
    //  `schicht_entfernt`, cloche « Aus Schicht entfernt », extinction de la
    //  cloche de l'aller, `ok:true`. La personne apprenait qu'elle n'était
    //  plus planifiée alors qu'elle l'était toujours.
    //  AUDIT-2 S4 (07.11) : le second message partait « kritisch », sans id, à
    //  quiconque était écrit dans la cellule — même à qui n'avait jamais
    //  répondu (et, depuis S1, n'avait même rien reçu). Le geste manuel
    //  (App.jsx « Aus Schicht entfernt ») le réserve à qui avait CONFIRMÉ et le
    //  dédoublonne : même règle ici. Le statut se lit AVANT de vider la
    //  cellule (après, la Schicht n'a plus de nom). Inconnu = pas confirmé.
    const bestaetigt = r.maId ? await hatteBestaetigt(h, r) : false;
    //  N°1021 (22.11) — le retour ne se dit pas fait avant que le serveur l'ait confirmé.
    const best = planBestaetigungFuer(h);
    const seit = best ? best.marke() : 0;
    let vorRueck = null;
    let angewandt = false;
    const zeuge = updaterZeuge();   // 22.11 · josan:plan_updater_warten_1122
    h.updateWeek(r.wi, (w) => {
      zeuge.lief();
      const z = (((w.blocks || [])[r.block] || {}).pers || [])[r.zeile];
      const cell = z && z.perDay ? z.perDay[r.tag] : null;
      if (!cell || !gleichePatch(cell, patch)) return;
      vorRueck = Object.keys(r.zurueck || {}).map((k) => [k, Object.prototype.hasOwnProperty.call(cell, k), cell[k]]);   // l'état EXACT (un champ absent reste absent)
      Object.assign(cell, r.zurueck);
      angewandt = true;
    });
    if (!angewandt && zeuge.an && !(await zeuge.warten())) wirf(PLAN_UPDATER_REFUS);
    if (!angewandt) wirf(PLAN_ZURUECK_REFUS.geaendert);
    if (best) {
      const b = await best.warten(r.weekTag, seit);
      if (!b || b.ok !== true) {
        //  Le serveur a refusé le retour : la cellule de l'écran reprend ce que la base porte encore.
        if (b && b.hart && vorRueck) bildschirmZurueck(h, { wi: r.wi, block: r.block, zeile: r.zeile, tag: r.tag }, r.zurueck, vorRueck);
        wirf((b && b.refus) || R("nicht_bestaetigt", "Der Server hat das Speichern nicht bestätigt."));
      }
    }

    let spur;
    try {
      await h.logEreignis({
        domaene: "plan", aktion: "schicht_entfernt", akteur: PLAN_AKTEUR, ref: r.weekTag,
        vorher: r.person || null, nachher: null,
        details: { woche: r.weekTag, block: r.block, tag: r.tag, baustelle: r.baustelle || null,
          ueber: "assistent", rueckgaengig: true, freigegebenVon: von },
      });
      spur = true;
    } catch { spur = false; }

    //  LE SECOND MESSAGE (réponse 10) : la personne prévenue à l'aller apprend
    //  le retour. Sans identifiant, personne n'est désigné : rien ne part, et
    //  la porte le dit (`glocke: false`).
    let glocke = false;
    if (typeof h.sende === "function" && r.maId) {
      if (bestaetigt) try {
        await h.sende({ id: `schicht-entfernt:${r.weekTag}:${r.block}:${r.tag}:${r.zeile}:${r.maId}`,
          an: "ma:" + r.maId, typ: "schicht_entfernt", prioritaet: "kritisch",
          titel: "Aus Schicht entfernt",
          text: `${r.baustelle || "—"} — du bist für diesen Einsatz NICHT mehr eingeplant.`,
          ziel: { tab: "plan", wi: r.wi, weekTag: r.weekTag, block: r.block, tag: r.tag } });
        glocke = true;
      } catch { glocke = false; }
      //  477 : la cloche de l'aller (« Neue Schicht zugewiesen — bitte
      //  bestätigen ») tombe avec le retour ; sinon l'homme lisait les deux,
      //  l'une sous l'autre, et la première gardait ses boutons actifs.
      try {
        const { schichtGlockenErledigen } = await import("../../modules/notifications/repository.js");
        await schichtGlockenErledigen(r.maId, { weekTag: r.weekTag, block: r.block, tag: r.tag });
      } catch { /* best-effort : le retour du plan est déjà écrit */ }
    }
    return { ok: true, zurueckgenommen: { woche: r.weekTag, block: r.block, zeile: r.zeile, tag: r.tag },
      person: r.person, spur, glocke };
  };
}

