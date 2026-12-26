// JOSAN · sources des questions LOHN (S1-FRAGEN) : ce que la clôture lit pour compter ses points ouverts. Lecture seule.
// `lohnPruefung` et `lohnExporte` : AUCUNE paie. `lohnGeld` (ordre du Chef, 23.12.2026, 22:43) : les montants du Lohn-Monat, seulement pour un profil qui a cet écran. Les Stundensätze (Chef, 24.12., 21:39 : « tout répondre ») : la matrice de l'écran « Stundenlöhne », seulement avec son droit (darfLohnsaetze).
// Lecture de la clôture : Un cas de Klärung n'apporte que son numéro, sa personne et son mois, jamais son texte.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";
import { kv } from "./grund.js"; import { abwesendSofortAn } from "../../../lohn/abwesendSofort1224.js";

import { ansichtenVon } from "../../../../lib/roles.js";
import { darfLohnGeld } from "../../../../lib/assistent/wissen/fragen/leser/lohnGeld.js";
import { darfLohnsaetze } from "../../../../lib/lohnsaetze.js";
import { UEZ_NAME_GENAU } from "../../../../lib/lohn.js";
import { lohnGeldMonate } from "../../../../lib/assistent/wissen/fragen/index.js";

const O = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);

/** Die Matrix « Stundensätze » von heute, dieselbe Zelle wie der Schirm (matrixZelle). null : ohne das Recht oder nicht gelesen, nie ein Satz aus der alten Matrix allein. */
async function stundensaetze(drole, sd) {
  if (!darfLohnsaetze(drole) || !O(sd) || !Array.isArray(sd.mitarbeiter)) return null;
  const [{ lohnRepository, LOHN_KONDITIONEN_KEY }, { matrixZelle }, { FUNKTIONEN }] = await Promise.all([import("../../../lohn/repository.js"), import("../../../lohn/stundensatz.js"), import("../../../../lib/woche.js")]);
  let K; try { K = await lohnRepository.konditionen(); } catch { return null; } if (!Array.isArray(K) || leseFehlerFuer(LOHN_KONDITIONEN_KEY)) return null;
  const tag = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), z = (m, f) => { const s = matrixZelle(sd, m.id, f, tag, K); if (s.satz == null) return null; const ab = String(s.gueltigAb || "").slice(0, 10), t = ab ? new Date(`${ab}T12:00:00Z`) : null; if (t) t.setUTCDate(t.getUTCDate() - 1); const v = t && !Number.isNaN(t.getTime()) ? matrixZelle(sd, m.id, f, t.toISOString().slice(0, 10), K).satz : null; return { f, satz: +s.satz, geerbt: !!s.geerbt, ab, ...(v != null && +v !== +s.satz ? { davor: +v } : {}) }; };   // `davor` : der Satz am Tag davor, für « Wann hat … zuletzt mehr bekommen? »
  return sd.mitarbeiter.filter((m) => m && m.id).map((m) => ({ name: m.name || "", maId: String(m.id), std: z(m, "std"), fn: FUNKTIONEN.map((f) => z(m, f)).filter(Boolean) }));
}

export const QUELLEN = {
  /** Nur die Zeiten der Schichten, wie der Schirm « Durchführung » sie zeigt : kein Lohn, keine Klärung, kein Abschluss (Z0 26.12, für die Einsatzleitung). */
  async istPruefung() {
    const [conf2, ist, anwesen, durchfuehrung, zeitbefunde] = await Promise.all(["state:conf2", "state:ist", "state:anwesen", "state:durchfuehrung", "state:zeitbefunde"].map((k) => kv(k, {})));
    return [conf2, ist, anwesen, durchfuehrung, zeitbefunde].every(O) ? { conf2, ist, anwesen, durchfuehrung, zeitbefunde } : null;
  },
  async lohnPruefung() {
    const [{ lohnKlaerungRepository }, { abschlussRepository }, { schalterAn }, { KONSTAT_PFLICHT_SCHALTER }, { lnVorbereitetNurAufWunsch }] = await Promise.all([
      import("../../../lohn/klaerung.js"), import("../../../abschluss/repository.js"), import("../../../../data/backendFlag.js"), import("../../../abschluss/logic.js"), import("../../../../lib/lnPapier.js")]);
    const [conf, conf2, ist, anwesen, durchfuehrung, zeitbefunde, konfig, lnState, faelle, monate] = await Promise.all([
      ...["state:conf", "state:conf2", "state:ist", "state:anwesen", "state:durchfuehrung", "state:zeitbefunde", "state:lohnkonfig", "state:ln"].map((k) => kv(k, {})), lohnKlaerungRepository.liste(), abschlussRepository.list()]);
    if (![conf, conf2, ist, anwesen, durchfuehrung, zeitbefunde, konfig, lnState].every(O) || !Array.isArray(faelle) || !O(monate) || ["state:lohnklaerung", "state:monatsabschluss"].some((k) => leseFehlerFuer(k) || !frischGelesen(k))) return null;
    return {
      conf, conf2, ist, anwesen, durchfuehrung, zeitbefunde, konfig, lnState, ...(abwesendSofortAn() ? { freigaben: ((await kv("state:verwaltung", {})) || {}).urlaubFreigaben || null } : {}),
      klaerungen: faelle.filter(Boolean).map((f) => ({ id: f.id, nummer: f.nummer || "", name: f.name || "", monat: f.monat || "", status: f.status || "", verworfen: !!f.verworfen })),
      abschluss: Object.fromEntries(Object.entries(monate).map(([m, a]) => [m, { status: (a && a.status) || "", geschlossenAm: (a && a.geschlossenAm) || "", erzwungen: !!(a && a.erzwungen) }])),
      konstatPflicht: schalterAn(KONSTAT_PFLICHT_SCHALTER) === true, lnNachBox: lnVorbereitetNurAufWunsch() === true,
    };
  },
  /** Le dépôt des fichiers de paie : quel fichier, quel mois, quand. Ni contenu, ni montant, ni empreinte. */
  async lohnExporte() {
    const { lohnExportRepository, LOHNEXPORT_KEY, exportKanalVon } = await import("../../../dateien/lohnexport.js");
    const l = await lohnExportRepository.liste();
    if (!Array.isArray(l) || leseFehlerFuer(LOHNEXPORT_KEY) || !frischGelesen(LOHNEXPORT_KEY)) return null;
    return l.filter((e) => e.status !== "archiviert").map((e) => ({ typ: e.typ || "", monat: e.monat || "", mitarbeiter: e.mitarbeiter || "", personen: e.personen ?? null, ohneFreigabe: e.ohneFreigabe ?? null, kanal: exportKanalVon(e), ts: e.ts || "" }));
  },
  /** « Lohn bezahlt », tel que confirmé : mois, personne, jour. Aucun montant. `da: false` : ce serveur n'a pas cette porte. */
  async lohnBezahlt(ctx) {
    const drole = ctx && ctx.drole; if (!ansichtenVon(drole).includes("lohnmonat") || !darfLohnGeld(drole)) return null;
    const Z = await import("../../../lohn/auszahlung1224.js"); if (!Z.darfAuszahlungLesen(drole)) return null;
    const l = await Z.auszahlungenLesen(); return l === undefined ? { da: false } : l && { da: true, liste: l.map((e) => ({ monat: e.monat, person: e.person, bezahltAm: e.bezahltAm, zurueck: !!e.zurueck })) };
  },
  /** Deux mois du Lohn-Monat, calculés par le livre Lohn (la recette de l'écran, retenues comprises). Une lecture tombée : null, jamais un montant à moitié. */
  async lohnGeld(ctx, f) {
    const drole = ctx && ctx.drole; if (!ansichtenVon(drole).includes("lohnmonat") || !darfLohnGeld(drole)) return null;
    const [{ lohnBuchLesen }, { istFreigegeben, LOHN_FREIGABE_KEY }, { lohnZeileFreigabeId }, { LOHN_MONAT_LAGER }, { LOHN_QUELLEN }, { planZeitraumUngelesen, planWochenFehlen }] = await Promise.all([import("../../../dokumentation/repository.js"), import("../../../lohn/repository.js"), import("../../../lohn/lohnGruppeMaId.js"), import("../../../lohn/lohnMonatRezept.js"), import("../../../lohn/abzugSperre.js"), import("../../../../lib/planUngelesen.js")]); const { darfPfaendung } = await import("../../../lohn/pfaendung.js"), { PFAENDUNG_WORT, WEITERER_ABZUG } = await import("../../../lohn/pfaendungRegel.js"), wort = darfPfaendung(drole) ? PFAENDUNG_WORT : WEITERER_ABZUG;   // 24.12 : « Pfändung » se dit à la Lohnbuchhaltung seule
    const { mk, vor } = lohnGeldMonate(f), B = await lohnBuchLesen(vor, mk);
    if (!B || !B.monate || !B.monate[mk] || leseFehlerFuer([...LOHN_QUELLEN, "state:lohnkonfig", "state:verwaltung", LOHN_FREIGABE_KEY, ...Object.values(LOHN_MONAT_LAGER)]) || planZeitraumUngelesen([], `${vor}-01`, `${mk}-28`)) return null;
    const FELDER = ["count", "netMin", "grund", "zuschlagSum", "katBetrag", "mindest", "azkAuszahlung", "ausgleich", "vma", "vmaTage", "brutto", "abzuege", "auszahlung", "rundung", "ohneSatz"];
    // Les retenues par origine (le premier mot du libellé, écrit par abzuegeJeMitarbeiter) et les heures portant l'Überstunden-Zuschlag : déjà sur la ligne de l'écran.
    const je = (A) => (A.abzugPositionen || []).reduce((o, p) => { const k = String((p && p.bezeichnung) || "").split(" ·")[0].trim().replace(WEITERER_ABZUG, wort); if (k) o[k] = Math.round(((o[k] || 0) + (+p.betrag || 0)) * 100) / 100; return o; }, {});
    const uezStd = (A) => Object.values(A.zuschlaege || {}).reduce((h, z) => (z && UEZ_NAME_GENAU.test(z.name || "") ? h + (+z.h || 0) : h), 0);
    // Lohn je Baustelle : Grundlohn und Zuschläge jeder Schicht, wie lohnkostenJeBaustelle ; Aufstockung und bezahlte Abwesenheit haben keine Baustelle. Centweise gerundet, je Baustelle einmal.
    const jeOrt = (rows) => { const o = {}; for (const e of rows.flatMap((A) => A.rows || [])) { const L = e && e.L; if (!L) continue; const k = String(e.baustelle || "").trim() || "ohne Baustelle", g = o[k] || (o[k] = { ort: k, eur: 0, n: 0, ohneSatz: 0 }); g.eur += (+L.grund || 0) + (+(L.zuschlaege && L.zuschlaege.sum) || 0); g.n += 1; if (!(+L.rate > 0)) g.ohneSatz += 1; } return Object.values(o).map((g) => ({ ...g, eur: Math.round(g.eur * 100) / 100 })); };
    const monat = (m) => { const r = B.monate[m]; if (!r) return null; const zahlen = (A) => Object.fromEntries(FELDER.map((k) => [k, +(A && A[k]) || 0]));
      return { zeilen: (r.rows || []).map((A) => ({ name: A.name || "", maId: String(A.maId || ""), ...zahlen(A), abzugJe: je(A), uezStd: uezStd(A), zuschlaege: Object.values(A.zuschlaege || {}).filter((z) => z && (+z.h || +z.eur)).map((z) => ({ name: String(z.name || ""), h: +z.h || 0, eur: Math.round((+z.eur || 0) * 100) / 100 })), frei: istFreigegeben(B.freigaben, m, lohnZeileFreigabeId(B.sd, A.name, A), A) })), summe: zahlen(r.summe), jeOrt: jeOrt(r.rows || []), nichtGelesen: r.abzuegeNichtGelesen || [] }; };
    const [saetze, { saetzeUebersicht }] = await Promise.all([stundensaetze(drole, B.sd), import("../../../lohn/zuschlagSaetze.js")]); let regeln; try { regeln = saetzeUebersicht(B.sd, new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })).map((r) => ({ art: r.art, name: r.name, einheit: r.einheit, jetzt: r.jetzt ?? null, referenz: r.referenz ?? null })); } catch { regeln = null; }
    return { mk, vor, saetze, regeln, jetzt: monat(mk), davor: monat(vor), frueherFehlt: planWochenFehlen([]) };
  },
  /** A5 25.12 · alle Abrechnungen EINER Person in einem Jahr : je Monat dieselbe Zeile wie der Lohn-Monat. Ohne Person wird nichts gelesen. */
  async lohnJahr(ctx, f) {
    const drole = ctx && ctx.drole, heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), jahr = (/\b(20\d\d)\b/.exec((f && f.text) || "") || [])[1] || heute.slice(0, 4); if (!ansichtenVon(drole).includes("lohnmonat") || !darfLohnGeld(drole)) return null; if (!f || !f.person) return { jahr, monate: [], laeuft: false };
    const [{ lohnBuchLesen }, { istFreigegeben, LOHN_FREIGABE_KEY }, { lohnZeileFreigabeId }, { LOHN_MONAT_LAGER }, { LOHN_QUELLEN }] = await Promise.all([import("../../../dokumentation/repository.js"), import("../../../lohn/repository.js"), import("../../../lohn/lohnGruppeMaId.js"), import("../../../lohn/lohnMonatRezept.js"), import("../../../lohn/abzugSperre.js")]);
    const bis = jahr === heute.slice(0, 4) ? heute.slice(0, 7) : `${jahr}-12`, B = await lohnBuchLesen(`${jahr}-01`, bis); if (!B || !B.monate || leseFehlerFuer([...LOHN_QUELLEN, "state:lohnkonfig", "state:verwaltung", LOHN_FREIGABE_KEY, ...Object.values(LOHN_MONAT_LAGER)])) return null; const wer = String(f.person).toLowerCase();
    return { jahr, laeuft: bis === heute.slice(0, 7), monate: Object.keys(B.monate).sort().map((m) => ({ mk: m, zeilen: ((B.monate[m] || {}).rows || []).filter((A) => String(A.name || "").toLowerCase() === wer).map((A) => ({ name: A.name || "", maId: String(A.maId || ""), auszahlung: +A.auszahlung || 0, netMin: +A.netMin || 0, ohneSatz: +A.ohneSatz || 0, frei: istFreigegeben(B.freigaben, m, lohnZeileFreigabeId(B.sd, A.name, A), A) })) })) };
  },
  /** A5 24.12 · das Arbeitszeitkonto des Monats, die Zeilen des Monatsentscheids (Lohn-Monat) : Stunden, kein Betrag. Nur für ein Profil mit dem Lohn-Monat. */
  async lohnAzk(ctx, f) {
    const drole = ctx && ctx.drole; if (!ansichtenVon(drole).includes("lohnmonat") || !darfLohnGeld(drole)) return null;
    const { mk } = lohnGeldMonate(f), { lohnKetteLesen } = await import("../../../lohn/kette1223/lesen.js"), D = await lohnKetteLesen({ monat: mk, profil: drole });
    if (!D || D.darf === false || D.planFehlt || D.planFrueher || !Array.isArray(D.azk)) return null; const n = (v) => Math.round((+v || 0) * 100) / 100;
    const st = D.azkStand; return { mk, zukunft: Array.isArray(D.anomalien) ? D.anomalien.filter((a) => a && a.typ === "zukunft_gezaehlt").map((a) => ({ name: String(a.name || ""), text: String(a.text || "") })) : null, stand: st ? { eingetragen: st.eingetragen, ohneGeschichte: st.ohneGeschichte, je: [...st.je].map(([maId, z]) => ({ maId, name: z.name, eingetragen: n(z.eingetragen), gerechnet: n(z.gerechnet) })) } : null, zeilen: D.azk.filter(Boolean).map((z) => ({ maId: String(z.maId || ""), name: String(z.name || ""), soll: n(z.soll), ist: n(z.ist), defizit: n(z.defizit), vor: n(z.saldoVor), nach: n(z.neu), aufbau: n(z.aufbau), abbau: n(z.abbau), ausgezahlt: n(z.ausgezahlt), einbehalten: n(z.einbehalten) })) };
  },
};
