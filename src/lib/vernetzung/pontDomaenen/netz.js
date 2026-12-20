// ============================================================
//  LOT 59 (18.12.2026, B) — LE PONT, domaine netz (Tagesbericht, Netz, Ketten, Zwilling).
//  Une ligne par Ablauf dont la fin est faite À LA MAIN : le RPC (les dépôts du Tagesbericht sont gelés — Object.freeze — on ne
//  les enveloppe pas ; leurs RPC passent par le client partagé, enveloppé) avec sa condition sur les arguments, ou la méthode
//  de kettenRepository (avec la sorte de chaîne). Le reste, avec la raison : NETZ_NICHT (docs/plan-1217/B59-pont-netz.md).
// ============================================================
const KETTEN = () => import("../../ketten/repository.js");
const op = (args) => (args && args.p_op && typeof args.p_op === "object" ? args.p_op : {});
const kette = (name) => (a) => !!a[0] && a[0].kette === name;
const ketteRef = (a, w) => (w && w.kette && w.kette.id) || "";   // le dossier de la chaîne (kettenRepository.vorbereiten → { kette: dossier })

export const NETZ = Object.freeze([
  // la Leitung noircit le texte d'une personne (profil donné) ; la personne elle-même (profil null) : autre geste
  { ablauf: "D2.tagesbericht.dialogGF", rpc: "tagesbericht_text_schwaerzen", wenn: (args) => !!args && args.p_profil != null,
    ref: (args) => `${args.p_profil || ""}:${args.p_datum || ""}:${args.p_feld || ""}` },
  // la Leitung reprend la Steuerung mesurée (Übernehmen, après la simulation)
  { ablauf: "D2.tagesbericht.netzLernen", rpc: "netz_steuerung_anwenden", ref: (args) => String((args && args.p_simulation) || "") },
  // la personne déclare l'état d'un objectif
  { ablauf: "D2.tagesbericht.zielStandMelden", rpc: "tagesbericht_ziele_schreiben",
    wenn: (args) => !!args && Array.isArray(args.p_ops) && args.p_ops.some((o) => o && o.art === "stand"),
    ref: (args) => { const o = args.p_ops.find((x) => x && x.art === "stand"); return `${o.ziel_id || ""}:${o.version ?? ""}`; } },
  // la personne confirme son Zielgespräch
  { ablauf: "D2.tagesbericht.zielgespraechPerson", rpc: "tagesbericht_zielgespraech_schreiben", wenn: (args) => op(args).art === "bestaetigen",
    ref: (args) => `${op(args).id || ""}:${op(args).version ?? ""}` },
  // Ketten : la chaîne préparée à la main (ErsatzKetteHost), par sorte
  { ablauf: "D5.ketten.aufnahme", lader: KETTEN, objekt: "kettenRepository", methode: "vorbereiten", wenn: kette("aufnahme"),
    ref: ketteRef },
  { ablauf: "D5.ketten.erneuerungNachweis", lader: KETTEN, objekt: "kettenRepository", methode: "vorbereiten", wenn: kette("erneuerung_nachweis"),
    ref: ketteRef },
]);
export const NETZ_EXPLIZIT = Object.freeze([]);
const D5 = "D5 : Zwilling, Autopilot, Ketten, Crons — automatique";
export const NETZ_NICHT = Object.freeze({
  "D4.assistent.dauerauftragGeraet": "AssistentFrage.jsx (KV de l'appareil) — fichier intouchable",
  "D2.tagesbericht.ablaufEinrichten": "suite automatique du démarrage (folgeSchrittAusfuehren, ablaufKette.js)",
  "D2.tagesbericht.fristenPflegen": "suite automatique d'un Stamm renommé (fristUmziehen)",
  "D5.band.bandHandeln": `${D5} (le Band agit seul sur l'écran)`,
  ...Object.fromEntries(["D5.ketten.erneuerungFuehrerschein", "D5.ketten.erneuerungMaterial", "D5.ketten.erneuerungTuev", "D5.ketten.ersatzAbgelehnt",
    "D5.netz.motorTick", "D5.zustand.aufnahme", "D5.zustand.ausfallSchichtOffen", "D5.zustand.baustellenende", "D5.zustand.lnAbgelehnt",
    "D5.zustand.lnPlanUpload", "D5.zustand.nachweisAblauf", "D5.zustand.neuerAuftrag", "D5.zustand.sinneFaktenMelden", "D5.zwilling.fuehrerscheinD2",
    "D5.zwilling.ketteWocheMahnen", "D5.zwilling.lnRuecklaufRechnung", "D5.zwilling.netzVorschlagRechnen", "D5.zwilling.nkRelance",
    "D5.zwilling.planSignaleServer", "D5.zwilling.psaBestellung"].map((a) => [a, D5])),
});
