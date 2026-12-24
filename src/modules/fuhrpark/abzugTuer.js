// ============================================================
//  T07 (12.11.2026) — LES DEUX PORTES DU FUHRPARK VERS LE LOHN : proposer une
//  retenue (Bußgeld, Selbstbeteiligung Unfall) et la retirer. Rien n'est
//  retenu ici : la proposition est posée sur l'Ereignis (state:fuhrpark), la
//  Lohnbuchhaltung la tranche (lohn/fuhrparkAbzug.js).
//
//  Module à part (et non dans repository.js) : le dépôt du Fuhrpark compte ses
//  portes gardées (banc S45 ⑥, verrou à 19) et appartient au poste Fuhrpark ;
//  ces deux portes-ci ont leur propre serrure, MÊME règle que
//  `fuhrparkRechtFehler` (K035 : sans rôle nommé, le serveur juge ; un rôle
//  nommé sans le domaine « fuhrpark » est refusé) — et la MÊME file
//  d'écriture (`seriellesRepository` sur state:fuhrpark : la file est par clé).
//  Interrupteur : read_from["fuhrpark:bussgeld_abzug"] = "an" ; AUS, les deux
//  portes refusent.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js"; import { sperreUnbekanntFehler } from "../../lib/sperrLesung.js";
import { darfSchreiben } from "../../lib/roles.js";
import { heuteIso, berlinDatum } from "../../lib/dates.js";
import { clean, euro } from "../../lib/format.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { notificationsRepository } from "../notifications/repository.js"; import { schalterAn } from "../../data/backendFlag.js";
import { bussgeldAbzugAn, abzugArtFuerEreignis, abzugVorschlagFehler, abzugVorschlagSatz, ABZUG_ARTEN, lohnEntscheidungFuer } from "./bussgeld.js";
import { lohnEntscheidungenLesen } from "./lohnEntscheidung.js";   // AUDIT 08.12 (B1) : la décision du Lohn, en lecture seule
import { auditFix1208An } from "./auditFix1208.js";   // AUDIT 08.12 (G15) : la cloche du MA mène à sa carte « Mein Fahrzeug » (clé)
const maAbzugZiel = () => (auditFix1208An() ? { tab: "profil" } : { tab: "antr" });

const FUHRPARK_KEY = "state:fuhrpark";   // = repository.js#FUHRPARK_KEY
const LEER = { fahrzeuge: [], ereignisse: [] };
const norm = (s) => Array.isArray(s) ? { ...LEER, fahrzeuge: s } : { ...LEER, ...(s || {}) };
const uid = () => (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID()
  : Date.now() + "-" + Math.random().toString(36).slice(2, 10);
const fpMelden = (n) => { imHintergrund(() => unterwegsMerken(n && n.id, notificationsRepository.sende(n)), "[fuhrpark] notification"); };   /* NUIT 21.11 (n°91, OUI de M3) — les cloches de cette porte partent EN TÂCHE DE FOND, l'une après l'autre dans l'ordre demandé (comme hier, quand le geste les attendait), sans qu'aucun geste ne les attende ; une cloche MUETTE ne retient la suivante que FP_ABZUG_GLOCKE_FRIST_MS ; un refus est avalé (console.warn), comme hier. `_fpAbzugGlockenRuhe` : pour les bancs, rend la main quand la file est vide. Schalter neuf, Standard AUS (= hier) : fuhrpark:abzug_glocke_zurueck_1121 — la proposition retirée emporte la cloche du Lohn ; fiche docs/schalter/fuhrpark-abzug-glocke-zurueck-1121.md */ export const FP_ABZUG_GLOCKE_FRIST_MS = 4000; export const FP_ABZUG_GLOCKE_ZURUECK_SCHALTER = "fuhrpark:abzug_glocke_zurueck_1121"; let glockenReihe = Promise.resolve(); function imHintergrund(fn, wo) { const lauf = () => { let uhr = null; return Promise.race([Promise.resolve().then(fn), new Promise((r) => { uhr = setTimeout(r, FP_ABZUG_GLOCKE_FRIST_MS); })]).catch((e) => console.warn(wo, e)).finally(() => { if (uhr) clearTimeout(uhr); }); }; glockenReihe = glockenReihe.then(lauf, lauf); } export async function _fpAbzugGlockenRuhe() { let p; do { p = glockenReihe; await p; } while (p !== glockenReihe); } /* Le RETRAIT attend la fin de l'ENVOI encore en route du même id (FP_ABZUG_GLOCKE_NACHLAUF_MS au plus) : la file ne retient une cloche lente que sa borne, son envoi continue derrière, et un retrait passé devant lui laissait la cloche arriver après. L'ordre et le délai des autres cloches ne changent pas. */ export const FP_ABZUG_GLOCKE_NACHLAUF_MS = 60000; const glockenUnterwegs = new Map(); function unterwegsMerken(id, p) { if (!id || !p || typeof p.then !== "function") return p; const fertig = p.then(() => {}, () => {}); glockenUnterwegs.set(id, fertig); fertig.then(() => { if (glockenUnterwegs.get(id) === fertig) glockenUnterwegs.delete(id); }); return p; } function nachUnterwegs(id) { const offen = glockenUnterwegs.get(id); if (!offen) return Promise.resolve(); let uhr = null; return Promise.race([offen, new Promise((r) => { uhr = setTimeout(r, FP_ABZUG_GLOCKE_NACHLAUF_MS); })]).finally(() => { if (uhr) clearTimeout(uhr); }); } function glockeZurueckAn() { try { return schalterAn(FP_ABZUG_GLOCKE_ZURUECK_SCHALTER) === true; } catch { return false; } }
async function spure(e) {
  try {
    const { logEreignis, ohneWarten } = await import("../../lib/verlauf.js");
    const lauf = logEreignis({ domaene: "fuhrpark", ...e }); await ohneWarten(lauf);
  } catch (err) { console.warn("[fuhrpark] Verlauf", err); }
}
function abzugRechtFehler(rolle, schreibRechte) {
  if (rolle == null || String(rolle).trim() === "") return null;
  return darfSchreiben("fuhrpark", clean(rolle), schreibRechte) ? null
    : "Kein Schreibrecht „Fuhrpark“ — die Freigabe wurde entzogen";
}
/** A6 24.12 : `istGeschlossen` rend vrai aussi quand le stand est ILLISIBLE — ça se dit, ça ne fait pas glisser la retenue. */
async function monatZu(m) { if (!(await abschlussRepository.istGeschlossen(m))) return false;
  if ((await abschlussRepository.sperrStand(m)) === "unbekannt") throw sperreUnbekanntFehler("Lohnabzug", m);
  return !!(await abschlussRepository.istGeschlossen(m)); }
async function monatsWache(monat, was) {
  const m = String(monat || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) return;
  if (await monatZu(m)) throw zuFehler(`Monat ${m} ist geschlossen — ${was} nicht mehr moeglich. Erst den Monatsabschluss oeffnen.`);
}
const naechsterMonatFp = (ym) => { const [y, m] = String(ym).split("-").map(Number); return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7); };
/** AUDIT 08.12 (G1) — le PREMIER mois ouvert à partir du mois demandé (12 au
 *  plus) : une retenue proposée sur un mois clos part directement sur le
 *  suivant ouvert, au lieu d'un refus. Lecture illisible : refus (monatZu). */
async function ersterOffenerMonat(monat) {
  let m = String(monat || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) return m;
  for (let i = 0; i < 12; i++) {
    if (!(await monatZu(m))) return m;
    m = naechsterMonatFp(m);
  }
  return m;
}

const _roh = {
  // ---------- T07 — Lohnabzug VORSCHLAGEN (le Lohn décide) ----------
  /** Le Fuhrpark PROPOSE une retenue (Bußgeld, Selbstbeteiligung Unfall) au
   *  conducteur confirmé. Rien n'est retenu ici : la proposition est posée sur
   *  l'Ereignis, la Lohnbuchhaltung la tranche (lohn/fuhrparkAbzug.js). Le
   *  salarié est informé tout de suite, avec la pièce. */
  async abzugVorschlagen({ ereignisId, betrag, grund, monat, bearbeiter, rolle, schreibRechte } = {}) {
    if (!bussgeldAbzugAn()) throw new Error("Lohnabzug aus dem Fuhrpark ist noch nicht eingeschaltet");
    const rf = abzugRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const e = (S.ereignisse || []).find((x) => x && x.id === ereignisId);
    if (!e) throw new Error("Ereignis nicht gefunden");
    const entscheidungen = e.abzug && e.abzug.status === "vorgeschlagen" ? await lohnEntscheidungenLesen([e.abzug.id]) : [];   // B1 : un refus du Lohn rouvre l'Ereignis
    const f = abzugVorschlagFehler(e, { betrag, grund, entscheidungen });
    if (f) throw new Error(f);
    const abzugMonat = await ersterOffenerMonat(String(monat || heuteIso()).slice(0, 7));   // G1 : directement le premier mois ouvert
    await monatsWache(abzugMonat, "Lohnabzug für diesen Monat vorschlagen");
    const art = abzugArtFuerEreignis(e);
    const fz = (S.fahrzeuge || []).find((x) => x && x.id === e.fahrzeugId) || {};
    const satz = abzugVorschlagSatz({ id: "fpa-" + uid(), art, maId: e.fahrerMaId, maName: e.fahrerName,
      betrag, grund: clean(grund) || `${ABZUG_ARTEN[art]} ${fz.kennzeichen || ""} ${berlinDatum(e.datum)}${e.uhrzeit ? " " + e.uhrzeit : ""}`.trim(),
      monat: abzugMonat, dateiId: e.dateiId, quelleRef: e.id, bearbeiter });
    const neu = { ...e, abzug: satz };
    await sSet(FUHRPARK_KEY, { ...S, ereignisse: S.ereignisse.map((x) => (x.id === e.id ? neu : x)) });
    await fpMelden({ an: "dispo:lohn", typ: "fuhrpark_lohnabzug", prioritaet: "wichtig", id: "fp-lohnabzug:" + satz.id,
      titel: `Lohnabzug prüfen: ${euro(satz.betrag)}`,
      text: `${satz.maName || satz.maId} — ${satz.grund}. Vorschlag des Fuhrparks; erst deine Bestätigung zieht ab.`,
      dateiId: satz.dateiId, ziel: { view: "lohn" } });
    await fpMelden({ an: "ma:" + satz.maId, typ: "fuhrpark_lohnabzug", prioritaet: "wichtig", id: "fp-lohnabzug-ma:" + satz.id,
      titel: `${ABZUG_ARTEN[art]}: Abzug vom Lohn vorgeschlagen`,
      text: `${euro(satz.betrag)} — ${satz.grund}. Der Beleg liegt bei. Die Lohnbuchhaltung prüft; du wirst informiert.`,
      dateiId: satz.dateiId, dateien: satz.dateiId ? [satz.dateiId] : undefined, ziel: maAbzugZiel() });
    await spure({ aktion: "fuhrpark_lohnabzug_vorgeschlagen", ref: e.id, vorher: null, nachher: "vorgeschlagen",
      dateien: satz.dateiId ? [satz.dateiId] : undefined,
      details: { art, mitarbeiter: satz.maName || satz.maId, betrag: euro(satz.betrag), monat: satz.monat, grund: satz.grund, wer: bearbeiter || null } });
    return neu;
  },

  /** Le Fuhrpark retire sa proposition tant que le Lohn n'a pas tranché
   *  (une décision écrite à la paie fait foi : le Lohn la voit et la garde). */
  async abzugZurueckziehen({ ereignisId, grund, bearbeiter, rolle, schreibRechte } = {}) {
    if (!bussgeldAbzugAn()) throw new Error("Lohnabzug aus dem Fuhrpark ist noch nicht eingeschaltet");
    const rf = abzugRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const e = (S.ereignisse || []).find((x) => x && x.id === ereignisId);
    if (!e || !e.abzug || e.abzug.status !== "vorgeschlagen") return e || null;
    // AUDIT 08.12 (B1) : la décision du Lohn fait foi — une retenue confirmée
    // est dans la paie, un refus est déjà dit au MA. On ne retire plus rien.
    const entschieden = lohnEntscheidungFuer(e.abzug, await lohnEntscheidungenLesen([e.abzug.id], undefined, { streng: true }));   // A6 24.12 : illisible = refus
    if (entschieden) throw new Error(entschieden.status === "bestaetigt"
      ? `Die Lohnbuchhaltung hat den Abzug bereits bestätigt (Lohn ${entschieden.monat || "—"}) — Zurückziehen nicht mehr möglich`
      : "Die Lohnbuchhaltung hat den Abzug bereits abgelehnt — es gibt nichts zurückzuziehen");
    const neu = { ...e, abzug: { ...e.abzug, status: "zurueckgezogen", zurueckgezogenVon: bearbeiter || null,
      zurueckgezogenAm: new Date().toISOString(), zurueckGrund: clean(grund) } };
    await sSet(FUHRPARK_KEY, { ...S, ereignisse: S.ereignisse.map((x) => (x.id === e.id ? neu : x)) }); if (glockeZurueckAn()) imHintergrund(() => nachUnterwegs("fp-lohnabzug:" + e.abzug.id).then(() => notificationsRepository.zurueckziehen("fp-lohnabzug:" + e.abzug.id)), "[fuhrpark] notification zurückziehen");   // NUIT 21.11 (n°91) : la cloche « Lohnabzug prüfen » du Lohn part avec la proposition retirée
    await fpMelden({ an: "ma:" + e.abzug.maId, typ: "fuhrpark_lohnabzug", prioritaet: "normal", id: "fp-lohnabzug-ma:" + e.abzug.id,
      titel: "Lohnabzug zurückgezogen", text: `${euro(e.abzug.betrag)} — ${e.abzug.grund}: es wird nichts abgezogen (${clean(grund)}).`, ziel: maAbzugZiel() });
    await spure({ aktion: "fuhrpark_lohnabzug_zurueckgezogen", ref: e.id, grund: clean(grund), vorher: "vorgeschlagen", nachher: "zurueckgezogen",
      details: { mitarbeiter: e.abzug.maName || e.abzug.maId, betrag: euro(e.abzug.betrag), wer: bearbeiter || null } });
    return neu;
  },
};

export const fuhrparkAbzugTuer = seriellesRepository(FUHRPARK_KEY, _roh);
