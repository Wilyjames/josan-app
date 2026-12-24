// ============================================================
//  24.12.2026 · PFÄNDUNG, LA PORTE (clé AUS `lohn:pfaendung_1224`). Règle : pfaendungRegel.js.
//  Rangée dans `state:lohnpfaendung` : le serveur ne la rend qu'à la Lohnbuchhaltung, la Geschäftsführung et l'Administrator
//  (migration 20261224015600) ; un autre profil qui voit le Lohn-Monat lit la retenue sans créancier ni numéro. Il ne la laisse écrire qu'à lohn.write (migration 20261224012000 : la ligne de la matrice).
//  Seul le profil Lohnbuchhaltung saisit et voit créancier et numéro. Le Verlauf dit le geste, jamais la personne, le
//  créancier ni le montant : le Verlauf a d'autres lecteurs. Un mois clos ne change pas. AUS : rien n'est lu.
// ============================================================
import { DEMO, istGlobalDemo, istTeamModus, sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { torWache } from "../../lib/torwache.js";
import { clean, rund2 } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { kontoProfile } from "../../lib/lohnKontoProfile.js";
import { logEreignis } from "../../lib/verlauf.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { tt } from "../../i18n.js";
import { KATEGORIE_LOHNART } from "./logic.js";
import * as NR from "../../lib/lohnarten.js";
import { MOTIV_LOHNART } from "./ausfallMotiv1224.js";
import { eingabeFehler, folgeMonat, istMonat, lohnartBelegt, pfaendungNorm } from "./pfaendungRegel.js";

export const PFAENDUNG_SCHALTER = "lohn:pfaendung_1224";
export const pfaendungAn = () => { try { return schalterAn(PFAENDUNG_SCHALTER) === true; } catch { return false; } };
export const PFAENDUNG_KEY = "state:lohnpfaendung";
export const PFAENDUNG_QK = ["lohn", "pfaendung"];
/** Créancier, numéro, saisie : la Lohnbuchhaltung seule. Les autres profils de la paie voient le total « Abzüge ». */
export const darfPfaendung = (drole) => kontoProfile(drole).includes("lohn");

/** Les Lohnarten que le fichier DATEV utilise déjà (les Zuschläge de la maison, à partir de 8100, compris). */
export const lohnartenBelegt = (sd) => [1000, 1010, 1011, 2000, 2001, ...Object.values(KATEGORIE_LOHNART), ...Object.values(MOTIV_LOHNART), ...Object.values(NR).filter((x) => typeof x === "number"),
  ...((((sd && sd.zuschlaege) || {}).regeln) || []).map((r, i) => (r && r.lohnart) || 8100 + i), ...(sd && sd.vma && sd.vma.lohnart ? [sd.vma.lohnart] : [])];

const lesen = async () => pfaendungNorm(await sGet(PFAENDUNG_KEY, null));
/** Qui lit l'entrée entière au serveur (20261224015600). Sans session connue (banc, démo) : le magasin. */
const VOLL = new Set(["lohn", "chefin", "master"]);
const liestVoll = () => { const a = verlaufAkteur(); return DEMO || istGlobalDemo() || !istTeamModus() || !a || !a.drole || kontoProfile(a.drole).some((d) => VOLL.has(d)); };
/** Personne, montants et mois, sans créancier ni numéro : l'Auszahlung reste juste. La porte manque encore (migration pas posée) : le magasin, comme hier. */
export async function neutralLesen(rpc = async (name) => (await import("../../supabase.js")).supabase.rpc(name)) {
  const { data, error } = await rpc("lohn_weitere_abzuege_lesen");
  if (error) { if (["PGRST202", "42883"].includes(String(error.code))) return lesen(); throw new Error("Weitere Abzüge nicht gelesen"); }
  return pfaendungNorm(data);
}
const zahl = (x) => (x == null || x === "" ? null : rund2(+x));
const recht = (drole) => { if (!pfaendungAn()) throw new Error("Pfändungen sind noch nicht eingeschaltet"); if (!darfPfaendung(drole)) throw new Error("Nur die Lohnbuchhaltung trägt Pfändungen ein"); };
async function offen(monat) { if (await abschlussRepository.istGeschlossen(monat)) throw new Error("Dieser Monat ist abgeschlossen. Bitte einen offenen Monat wählen."); }
const still = (p) => p.catch((e) => console.warn("[lohn] Pfändung Verlauf", e));

const _roh = {
  /** L'état pour la paie, `null` sous AUS (aucune lecture). */
  async stand() { return pfaendungAn() ? (liestVoll() ? lesen() : neutralLesen()) : null; },

  async anlegen({ maId, maName, glaeubiger, aktenzeichen, betrag, restschuld, von, bis, drole, akteur }) {
    recht(drole);
    const f = eingabeFehler({ maId, glaeubiger, betrag, restschuld, von, bis }); if (f) throw new Error(f);
    await offen(von);
    const S = await lesen();
    const p = { id: `pf-${crypto.randomUUID()}`, maId: clean(maId), maName: clean(maName), glaeubiger: clean(glaeubiger), aktenzeichen: clean(aktenzeichen),
      stufen: [{ ab: von, betrag: zahl(betrag) }], restschuld: zahl(restschuld), von, bis: bis || null, monate: {}, gebucht: {}, erfasstVon: akteur || null, erfasstAm: new Date().toISOString() };
    await sSet(PFAENDUNG_KEY, { ...S, pfaendungen: [...S.pfaendungen, p] });
    await still(logEreignis({ domaene: "lohn", aktion: "lohnpfaendung_angelegt", ref: p.id, details: { ab: von } }));
    return p;
  },

  /** Changer : le montant à partir d'un mois ouvert, le créancier, le numéro, la fin, le reste dû. */
  async aendern({ id, ab, betrag, glaeubiger, aktenzeichen, bis, restschuld, drole, akteur }) {
    recht(drole);
    const S = await lesen(), p = S.pfaendungen.find((x) => x.id === id); if (!p) throw new Error("Pfändung nicht gefunden");
    if (!istMonat(ab) || ab < p.von) throw new Error("Ab welchem Monat gilt die Änderung?");
    const f = eingabeFehler({ maId: p.maId, glaeubiger, betrag, restschuld, von: p.von, bis }); if (f) throw new Error(f);
    await offen(ab); if (bis && bis < ab && bis !== p.bis) await offen(folgeMonat(bis));
    const neu = { ...p, glaeubiger: clean(glaeubiger), aktenzeichen: clean(aktenzeichen), bis: bis || null, restschuld: zahl(restschuld),
      stufen: [...p.stufen.filter((s) => s.ab < ab), { ab, betrag: zahl(betrag) }], geaendertVon: akteur || null, geaendertAm: new Date().toISOString() };
    await sSet(PFAENDUNG_KEY, { ...S, pfaendungen: S.pfaendungen.map((x) => (x.id === id ? neu : x)) });
    await still(logEreignis({ domaene: "lohn", aktion: "lohnpfaendung_geaendert", ref: id, details: { ab } }));
    return neu;
  },

  /** Reprendre une saisie qui n'a encore rien retenu (« Rückgängig » de Wily). Un mois déjà retenu ou clos : elle se termine avec un mois de fin, elle ne disparaît pas. */
  async eintragZuruecknehmen({ id, drole }) {
    recht(drole);
    const S = await lesen(), p = S.pfaendungen.find((x) => x.id === id); if (!p) throw new Error("Pfändung nicht gefunden");
    if (Object.values(p.gebucht || {}).some((x) => +x > 0)) throw new Error("Diese Pfändung hat schon einen Monat gezählt. Bitte ein Ende eintragen.");
    await offen(p.von);
    await sSet(PFAENDUNG_KEY, { ...S, pfaendungen: S.pfaendungen.filter((x) => x.id !== id) });
    await still(logEreignis({ domaene: "lohn", aktion: "lohnpfaendung_geaendert", ref: id, details: { zurueckgenommen: true } }));
  },

  /** Le montant du Steuerberater pour UN mois ouvert ; `null` : de nouveau le montant normal. */
  async monatSetzen({ id, monat, betrag, drole }) {
    recht(drole);
    if (betrag != null && betrag !== "" && !(+betrag >= 0)) throw new Error("Beträge müssen größer als 0 sein");
    const S = await lesen(), p = S.pfaendungen.find((x) => x.id === id); if (!p || !istMonat(monat)) throw new Error("Pfändung nicht gefunden");
    await offen(monat);
    const monate = { ...p.monate }; if (betrag == null || betrag === "") delete monate[monat]; else monate[monat] = zahl(betrag);
    await sSet(PFAENDUNG_KEY, { ...S, pfaendungen: S.pfaendungen.map((x) => (x.id === id ? { ...p, monate } : x)) });
    await still(logEreignis({ domaene: "lohn", aktion: "lohnpfaendung_geaendert", ref: id, details: { monat } }));
  },

  async lohnartSetzen({ lohnart, sd = null, drole }) {
    recht(drole);
    if (!(Number.isInteger(+lohnart) && +lohnart > 0)) throw new Error("Lohnart muss eine ganze Zahl sein");
    if (lohnartBelegt(lohnart, lohnartenBelegt(sd))) throw new Error("Diese Lohnart ist schon vergeben");
    await sSet(PFAENDUNG_KEY, { ...(await lesen()), lohnart: +lohnart });
    await still(logEreignis({ domaene: "lohn", aktion: "lohnpfaendung_geaendert", ref: "lohnart", details: { lohnart: +lohnart } }));
  },

  /** À l'Abschluss : ce que le mois a vraiment retenu, par Pfändung. Le reste dû compte avec ce montant. */
  async monatFesthalten({ monat, rows }) {
    if (!pfaendungAn()) return;
    const S = await lesen(); if (!S.pfaendungen.length) return;
    const je = new Map((rows || []).flatMap((A) => A.pfaendungen || []).map((z) => [z.id, z.betrag]));
    await sSet(PFAENDUNG_KEY, { ...S, pfaendungen: S.pfaendungen.map((p) => (p.von <= monat && (je.has(p.id) || p.gebucht?.[monat] != null || !(p.bis && p.bis < monat)) ? { ...p, gebucht: { ...p.gebucht, [monat]: je.get(p.id) || 0 } } : p)) });
  },
};
export const pfaendungRepository = seriellesRepository(PFAENDUNG_KEY, _roh, { nurLesen: ["stand"], wache: torWache("lohn") });
/** Après l'Abschluss (écran Abschluss) : garder ce que le mois a retenu. Une panne se dit ; le mois, lui, est fermé. */
export async function pfaendungFesthalten(monat, res, toast) {
  if (!pfaendungAn() || !res || !(res.rows || []).some((A) => A.pfaendungen)) return;
  try { await pfaendungRepository.monatFesthalten({ monat, rows: res.rows }); }
  catch (e) { console.warn("[lohn] Pfändung Abschluss", e); toast && toast(tt("Weitere Lohnabzüge: Stand des Monats nicht gespeichert. Bitte die Lohnbuchhaltung fragen."), "warn"); }
}
