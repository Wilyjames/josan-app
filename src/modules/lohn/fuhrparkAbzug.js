// ============================================================
//  T07 (12.11.2026) — LA DÉCISION DU LOHN SUR UNE RETENUE PROPOSÉE PAR LE
//  FUHRPARK (Bußgeld, Selbstbeteiligung Unfall ; « Verlorenes Material » par
//  la même porte quand le module Material la proposera).
//
//  Doctrine (Wortlaut 25.07 (24), reprise par T07) : le Fuhrpark PROPOSE, la
//  Lohnbuchhaltung DÉCIDE. Rien n'est automatique : seul `bestaetigen` fait
//  entrer un montant dans la paie (lohn/logic.js#abzuegeJeMitarbeiter, source
//  `fuhrpark`), et seulement quand l'interrupteur est allumé.
//
//  OÙ C'EST ÉCRIT. La proposition vit sur l'Ereignis (state:fuhrpark, écrit
//  par le Fuhrpark, lu par toute la Dispo). La décision vit ICI, dans une clé
//  de paie : `state:lohnabzug_fuhrpark` tombe sous `app_state_ist_lohn`
//  (« state:lohn% », migration 20260912130000) — seul `lohn.write` l'écrit.
//  Aucune migration : le Fuhrpark n'obtient aucun droit sur la paie, la paie
//  n'en obtient aucun sur le Fuhrpark. La décision RECOPIE le montant, le
//  motif et l'homme : la paie ne dépend plus de l'Ereignis une fois tranché.
//
//  Interrupteur : read_from["fuhrpark:bussgeld_abzug"] = "an"
//  (docs/schalter/fuhrpark-bussgeld-abzug.md). AUS : ce module ne lit rien et
//  rend des listes vides.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js"; import { torWache } from "../../lib/torwache.js";   // T07 (13.11) : la porte du Lohn, comme azkEinstellungen — la clé entre dans la matrice (r31 ⑤, migration state:lohnabzug_fuhrpark → lohn)
import { clean, euro } from "../../lib/format.js";
import { heuteIso } from "../../lib/dates.js";
import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { lohnabzugZielMonat } from "../kraftstoff/repository.js";
import { darfLohn } from "./rechte.js"; import { auditFix1208An as lohnAuditFix1208An, monatZuGelesen } from "./auditFix1208.js";   // M3 08.12 n°27 (alias : train-1208d, la clé fuhrpark porte le même nom)
import { bussgeldAbzugAn, offeneFuhrparkAbzuege, bestaetigteFuhrparkAbzuege, ABZUG_ARTEN } from "../fuhrpark/bussgeld.js"; import { mitGlocke, glockeDetails } from "./abzugGlocke.js"; import { auditFix1208An } from "../fuhrpark/auditFix1208.js";   // AUDIT 08.12 (G15) : la cible de la cloche du MA seulement (clé) — aucun calcul ne change   // n°238 : la cloche dite (clé AUS)

import { offeneMaterialAbzuege } from "../material/verlustLohnabzug1224.js";   // A4 24.12 : « Verlorenes Material », dieselbe Tür (material:verlust_lohnabzug_1224 ; aus : [])
export const LOHNABZUG_FUHRPARK_KEY = "state:lohnabzug_fuhrpark";
const FUHRPARK_KEY_LESEN = "state:fuhrpark";   // = fuhrpark/repository.js#FUHRPARK_KEY (lecture seule ici)

const norm = (x) => ({ entscheidungen: Array.isArray(x && x.entscheidungen) ? x.entscheidungen : [] });
async function melde(n) { try { await notificationsRepository.sende(n); return true; } catch (e) { console.warn("[lohn] fuhrpark-abzug notification", e); return false; } }   // n°238 : rend le succès
async function zurueckziehen(id) { try { await notificationsRepository.zurueckziehen(id); } catch (e) { console.warn("[lohn] fuhrpark-abzug zurückziehen", e); } }

function rechtFehler(rolle, schreibRechte) {
  if (rolle == null || String(rolle).trim() === "") return null;   // même règle que le Fuhrpark (K035) : sans rôle nommé, le serveur juge
  return darfLohn("lohn_abzuege", clean(rolle), schreibRechte) ? null
    : "Kein Recht „Lohnabzüge“ — nur die Lohnbuchhaltung entscheidet";
}

async function monatOffen(monat, maId) {
  const ziel = await lohnabzugZielMonat(monat, maId);   // décision du propriétaire 10.11 : une paie « freigegeben » ne change jamais → mois suivant
  let zu;
  try { zu = lohnAuditFix1208An() ? await monatZuGelesen(ziel, abschlussRepository, "Fuhrpark-Abzug") : !!(await abschlussRepository.istGeschlossen(ziel)); } catch (e) { if (e && e.sperreUnbekannt) throw e; zu = false; }   // M3 08.12 (n°27, lohn:audit_fix_1208 + lohn:sperre_failclosed) : verrou illisible → « Sperrstand nicht lesbar », pas d'issue « Folgemonat » ; AUS : la ligne d'avant
  if (zu) throw zuFehler(`Monat ${ziel} ist abgeschlossen — Abzug in einem offenen Monat buchen`);
  return ziel;
}

const vomMaterial = (v) => v.quelle === "material", offenOhne = (l, S) => { const e = new Set(S.entscheidungen.map((d) => d && d.id)); return l.filter((v) => !e.has(v.id)); };
const maZiel = (v) => (!vomMaterial(v) && auditFix1208An() ? { tab: "profil" } : { tab: "antr" }), bueroZiel = (v) => (vomMaterial(v) ? { an: "dispo:material", ziel: { view: "material" } } : { an: "dispo:fuhrpark" });
async function ladeVorschlag(id) {
  if (String(id).startsWith("mla-")) { const S = norm(await sGet(LOHNABZUG_FUHRPARK_KEY, null)); return { S, v: offenOhne(await offeneMaterialAbzuege(), S).find((x) => x.id === id) || null }; }
  const fp = (await sGet(FUHRPARK_KEY_LESEN, null)) || {};
  const S = norm(await sGet(LOHNABZUG_FUHRPARK_KEY, null));
  return { S, v: offeneFuhrparkAbzuege(fp.ereignisse || [], S.entscheidungen).find((x) => x.id === id) || null };
}

const _roh = {
  /** Ce que le Lohn a devant lui : propositions ouvertes + décisions. */
  async uebersicht() {
    if (!bussgeldAbzugAn()) return { offen: [], entscheidungen: [] };
    const fp = (await sGet(FUHRPARK_KEY_LESEN, null)) || {};
    const S = norm(await sGet(LOHNABZUG_FUHRPARK_KEY, null));
    let mat = [], materialUngelesen = false; try { mat = offenOhne(await offeneMaterialAbzuege(), S); } catch (e) { console.warn("[lohn] Material-Abzüge", e); materialUngelesen = true; }
    return { offen: [...offeneFuhrparkAbzuege(fp.ereignisse || [], S.entscheidungen), ...mat], entscheidungen: S.entscheidungen, ...(materialUngelesen ? { materialUngelesen } : {}) };
  },

  /** Les retenues confirmées (pour le calcul de paie). AUS : []. */
  async bestaetigte() {
    if (!bussgeldAbzugAn()) return [];
    return bestaetigteFuhrparkAbzuege(norm(await sGet(LOHNABZUG_FUHRPARK_KEY, null)).entscheidungen);
  },

  /** LE LOHN CONFIRME : le montant entre dans la paie du mois (reporté au
   *  premier mois non libéré pour cet homme). Le seul geste qui retient. */
  async bestaetigen({ id, monat, bearbeiter, rolle, schreibRechte } = {}) {
    if (!bussgeldAbzugAn()) throw new Error("Lohnabzug aus dem Fuhrpark ist noch nicht eingeschaltet");
    const rf = rechtFehler(rolle, schreibRechte); if (rf) throw new Error(rf);
    const { S, v } = await ladeVorschlag(id);
    if (!v) throw new Error("Vorschlag nicht gefunden oder bereits entschieden");
    const gewuenscht = String(monat || v.monat || heuteIso()).slice(0, 7);
    const ziel = await monatOffen(gewuenscht, v.maId);
    const jetzt = new Date().toISOString();
    const d = { id: v.id, quelle: v.quelle || "fuhrpark", art: v.art, ereignisId: v.ereignisId, fahrzeugId: v.fahrzeugId || null,
      maId: v.maId, maName: v.maName || null, betrag: v.betrag, grund: v.grund, dateiId: v.dateiId || null,
      monat: ziel, ...(ziel !== gewuenscht ? { verschobenVon: gewuenscht } : {}),
      status: "bestaetigt", entschiedenVon: bearbeiter || null, entschiedenAm: jetzt,
      vorgeschlagenVon: v.vorgeschlagenVon || null, vorgeschlagenAm: v.vorgeschlagenAm || null };
    await sSet(LOHNABZUG_FUHRPARK_KEY, { ...S, entscheidungen: [...S.entscheidungen, d] });
    await zurueckziehen("fp-lohnabzug:" + v.id);
    const g1 = await melde({ an: "ma:" + v.maId, typ: "fuhrpark_lohnabzug", prioritaet: "wichtig", id: "fp-lohnabzug-ma:" + v.id,
      titel: `${ABZUG_ARTEN[v.art] || "Abzug"}: vom Lohn abgezogen`,
      text: `${euro(d.betrag)} — ${d.grund}, Lohn ${d.monat}.`, dateiId: d.dateiId, ziel: maZiel(v) });
    const g2 = await melde({ ...bueroZiel(v), typ: "fuhrpark_lohnabzug", prioritaet: "normal", id: "fp-lohnabzug-fp:" + v.id,
      titel: "Lohnabzug bestätigt", text: `${d.maName || d.maId}: ${euro(d.betrag)} — Lohn ${d.monat}.` });
    await logEreignis({ domaene: "lohn", aktion: vomMaterial(v) ? "material_lohnabzug_bestaetigt" : "fuhrpark_lohnabzug_bestaetigt", ref: v.id, vorher: "vorgeschlagen", nachher: "bestaetigt",
      details: glockeDetails({ art: v.art, mitarbeiter: d.maName || d.maId, betrag: euro(d.betrag), monat: d.monat, verschobenVon: d.verschobenVon || null, grund: d.grund, wer: bearbeiter || null }, [g1, g2]) });
    return mitGlocke(d, [g1, g2]);
  },

  /** 25.12.2026 — LE RETOUR D'UNE RETENUE CONFIRMÉE (« Rückgängig » du Zwilling) : la décision disparaît, la proposition est de nouveau ouverte. Seulement tant que
   *  le Lohn de cette personne n'est ni freigegeben ni abgeschlossen pour ce mois ; la trace reste dans le Verlauf. */
  async zuruecknehmen({ id, grund, bearbeiter, rolle, schreibRechte } = {}) {
    if (!bussgeldAbzugAn()) throw new Error("Lohnabzug aus dem Fuhrpark ist noch nicht eingeschaltet");
    const rf = rechtFehler(rolle, schreibRechte); if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(LOHNABZUG_FUHRPARK_KEY, null)), d = S.entscheidungen.find((x) => x && x.id === id && x.status === "bestaetigt");
    if (!d) throw new Error("Dieser Abzug ist nicht bestätigt");
    if ((await monatOffen(d.monat, d.maId)) !== d.monat) throw new Error(`Der Lohn ${d.monat} ist schon freigegeben. Erst die Freigabe zurücknehmen.`);
    await sSet(LOHNABZUG_FUHRPARK_KEY, { ...S, entscheidungen: S.entscheidungen.filter((x) => x !== d) });
    await zurueckziehen("fp-lohnabzug-ma:" + d.id); await zurueckziehen("fp-lohnabzug-fp:" + d.id);
    const g1 = await melde({ an: "ma:" + d.maId, typ: "fuhrpark_lohnabzug", prioritaet: "wichtig", id: "fp-lohnabzug-ma-zurueck:" + d.id,
      titel: "Abzug vom Lohn zurückgenommen", text: `${euro(d.betrag)} — ${d.grund}, Lohn ${d.monat}: wird vorerst nicht abgezogen.`, ziel: maZiel(d) });
    const g2 = await melde({ ...bueroZiel(d), typ: "fuhrpark_lohnabzug", prioritaet: "normal", id: "fp-lohnabzug-fp-zurueck:" + d.id,
      titel: "Lohnabzug zurückgenommen", text: `${d.maName || d.maId}: ${euro(d.betrag)} — wieder offen beim Lohn.` });
    await logEreignis({ domaene: "lohn", aktion: vomMaterial(d) ? "material_lohnabzug_zurueckgenommen" : "fuhrpark_lohnabzug_zurueckgenommen", ref: d.id, vorher: "bestaetigt", nachher: "vorgeschlagen", grund: clean(grund),
      details: glockeDetails({ art: d.art, mitarbeiter: d.maName || d.maId, betrag: euro(d.betrag), monat: d.monat, bestaetigtVon: d.entschiedenVon || null, wer: bearbeiter || null }, [g1, g2]) });
    return mitGlocke(d, [g1, g2]);
  },

  /** LE LOHN REFUSE : rien n'est retenu ; le motif est exigé, le salarié et le
   *  Fuhrpark l'apprennent. */
  async ablehnen({ id, grund, bearbeiter, rolle, schreibRechte } = {}) {
    if (!bussgeldAbzugAn()) throw new Error("Lohnabzug aus dem Fuhrpark ist noch nicht eingeschaltet");
    const rf = rechtFehler(rolle, schreibRechte); if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const { S, v } = await ladeVorschlag(id);
    if (!v) throw new Error("Vorschlag nicht gefunden oder bereits entschieden");
    const jetzt = new Date().toISOString();
    const d = { id: v.id, quelle: v.quelle || "fuhrpark", art: v.art, ereignisId: v.ereignisId, maId: v.maId, maName: v.maName || null,
      betrag: v.betrag, grund: v.grund, monat: v.monat, status: "abgelehnt", abgelehntGrund: clean(grund),
      entschiedenVon: bearbeiter || null, entschiedenAm: jetzt };
    await sSet(LOHNABZUG_FUHRPARK_KEY, { ...S, entscheidungen: [...S.entscheidungen, d] });
    await zurueckziehen("fp-lohnabzug:" + v.id);
    const g1 = await melde({ an: "ma:" + v.maId, typ: "fuhrpark_lohnabzug", prioritaet: "normal", id: "fp-lohnabzug-ma:" + v.id,
      titel: "Kein Abzug vom Lohn", text: `${euro(d.betrag)} — ${d.grund}: wird nicht abgezogen (${d.abgelehntGrund}).`, ziel: maZiel(v) });
    const g2 = await melde({ ...bueroZiel(v), typ: "fuhrpark_lohnabzug", prioritaet: "normal", id: "fp-lohnabzug-fp:" + v.id,
      titel: "Lohnabzug abgelehnt", text: `${d.maName || d.maId}: ${euro(d.betrag)} — ${d.abgelehntGrund}.` });
    await logEreignis({ domaene: "lohn", aktion: vomMaterial(v) ? "material_lohnabzug_abgelehnt" : "fuhrpark_lohnabzug_abgelehnt", ref: v.id, vorher: "vorgeschlagen", nachher: "abgelehnt", grund: d.abgelehntGrund,
      details: glockeDetails({ art: v.art, mitarbeiter: d.maName || d.maId, betrag: euro(d.betrag), wer: bearbeiter || null }, [g1, g2]) });
    return mitGlocke(d, [g1, g2]);
  },
};

export const fuhrparkAbzugRepository = seriellesRepository(LOHNABZUG_FUHRPARK_KEY, _roh, { nurLesen: ["uebersicht", "bestaetigte"], wache: torWache("lohn") });
