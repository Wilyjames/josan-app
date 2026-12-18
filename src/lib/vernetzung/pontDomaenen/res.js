// ============================================================
//  LOT 57 (18.12.2026, B) — LE PONT, domaine res (Fuhrpark, Kraftstoff, Material, Unterkunft, Fahrgemeinschaft).
//  Une ligne par Ablauf dont la fin est faite À LA MAIN et que le registre généré (LOT 56) ne reconnaît pas : la méthode du
//  dépôt EXPORTÉ qui fait le dernier pas (lue dans le code), avec sa condition quand la méthode sert plusieurs pas, sa
//  référence (l'objet), ou le RPC. `geheim` : l'objet n'est pas porté (clé Lexoffice). Chargé seulement clé
//  vernetzung:pont_1218 AN, par pont.js. Deux fins sont des fonctions exportées : appel explicite pontEnde dans le module
//  (unterkunft/repository.js · unterkunftProblemMelden ; unterkunft/planBedarf.js · bedarfMelden).
//  Les fins AUTOMATIQUES (serveur, Wächter, autopilote, renvoi hors ligne) ne sont pas ici : liste dans docs/plan-1217/B57-pont-res.md.
// ============================================================
const FUHRPARK = () => import("../../../modules/fuhrpark/repository.js");
const KRAFTSTOFF = () => import("../../../modules/kraftstoff/repository.js");
const KS_NACHTRAEGLICH = () => import("../../../modules/kraftstoff/maNachtraeglich.js");
const NACHFASSEN = () => import("../../../modules/audit/nachfassenRepository.js");
const MATERIAL = () => import("../../../modules/material/repository.js");
const MATERIAL_QR = () => import("../../../modules/material/baustellenQr.js");
const UNTERKUNFT = () => import("../../../modules/unterkunft/repository.js");
const FAHRG = () => import("../../../modules/fahrgemeinschaft/repository.js");

const a0 = (a) => a[0];
const feld = (k) => (a) => (a[0] && typeof a[0] === "object" ? a[0][k] : null);
const ausgabe = (a) => !!a[0] && a[0].typ === "ausgabe";
const selbst = (a) => !!a[0] && !!a[0].empfaengerId && a[0].wer === a[0].empfaenger;   // MaterialMaBereich : wer = empfaenger = le MA

export const RES = Object.freeze([
  // Fuhrpark
  { ablauf: "fuhrpark.ablauf.anfrage", lader: FUHRPARK, objekt: "fuhrparkRepository", methode: "fahrzeugAnfrageErledigen", ref: feld("id") },
  { ablauf: "fuhrpark.ablauf.austritt", lader: FUHRPARK, objekt: "fuhrparkRepository", methode: "mitarbeiterEntfernt", ref: a0 },
  { ablauf: "fuhrpark.ablauf.maFahrzeug", lader: FUHRPARK, objekt: "fuhrparkRepository", methode: "protokollAnlegen", ref: (a, w) => (w && w.id) || feld("fahrzeugId")(a) },
  { ablauf: "fuhrpark.ablauf.reparaturFreigabe", lader: FUHRPARK, objekt: "fuhrparkRepository", methode: "panneStatusSetzen", ref: a0,
    wenn: (a) => !!a[1] && ["freigegeben", "abgelehnt"].includes(a[1].panneStatus) },   // la décision de la Leitung (reparaturFreigabe.js · ENTSCHEIDUNG)
  // Kraftstoff
  { ablauf: "kraftstoff.ablauf.leitstandBelegverfolgung", lader: KRAFTSTOFF, objekt: "kraftstoffRepository", methode: "belegverlustErfassen", ref: feld("transaktionId") },
  { ablauf: "kraftstoff.ablauf.leitstandEntscheidung", lader: KRAFTSTOFF, objekt: "kraftstoffRepository", methode: "aufrechnungFreischalten", ref: feld("maId"),
    wenn: (a) => !!a[0] && a[0].an !== false },   // fermer la compensation est le retour
  { ablauf: "kraftstoff.ablauf.lexofficeSchluessel", rpc: "lexoffice_schluessel_setzen", geheim: true },
  { ablauf: "kraftstoff.ablauf.maAnfrage", lader: KS_NACHTRAEGLICH, objekt: "maNachtraeglichRepository", methode: "anfrageKorrigieren", ref: feld("anfrageId") },
  { ablauf: "kraftstoff.ablauf.maBeleg", lader: KRAFTSTOFF, objekt: "kraftstoffRepository", methode: "belegErgaenzen", ref: feld("transaktionId") },
  { ablauf: "kraftstoff.ablauf.nachfassen", lader: NACHFASSEN, objekt: "nachfassenRepository", methode: "nachfassen", ref: feld("refId"),
    wenn: (a) => !!a[0] && a[0].art === "tankanfrage" },   // la même porte sert d'autres domaines
  { ablauf: "kraftstoff.ablauf.papierkorb", lader: KRAFTSTOFF, objekt: "kraftstoffRepository", methode: "tankbelegWiederherstellen", ref: feld("belegId") },
  { ablauf: "kraftstoff.ablauf.rueckforderung", lader: KRAFTSTOFF, objekt: "kraftstoffRepository", methode: "lohnabzugVorschlagen",
    ref: (a) => (a[0] ? `${a[0].maId || ""}:${a[0].monat || ""}` : "") },   // la suite est de la paie : V7, ≤ 3, avec Ja
  // Material
  { ablauf: "material.ablauf.ausgabe", lader: MATERIAL, objekt: "materialRepository", methode: "bewegungBuchen", ref: (a, w) => (w && w.id) || feld("artikelId")(a),
    wenn: (a) => ausgabe(a) && !selbst(a) },
  { ablauf: "material.ablauf.ma_selbstbedienung", lader: MATERIAL, objekt: "materialRepository", methode: "bewegungBuchen", ref: (a, w) => (w && w.id) || feld("artikelId")(a),
    wenn: (a) => ausgabe(a) && selbst(a) },
  { ablauf: "material.ablauf.austritt", lader: MATERIAL, objekt: "materialRepository", methode: "mitarbeiterEntfernt", ref: a0 },
  { ablauf: "material.ablauf.baustellen_qr", lader: MATERIAL_QR, objekt: "baustellenQrRepository", methode: "baustellenQrEntziehen", ref: feld("baustelle") },
  { ablauf: "material.ablauf.ma_rueckgabe", lader: MATERIAL, objekt: "materialRepository", methode: "rueckgabeEinreichen", ref: (a, w) => (w && w.id) || feld("artikelId")(a) },
  { ablauf: "material.ablauf.ma_uebernahme", lader: MATERIAL, objekt: "materialRepository", methode: "uebergabeBestaetigen", ref: a0 },
  { ablauf: "material.ablauf.uebergabe_nachsorge", lader: MATERIAL, objekt: "materialRepository", methode: "annahmeKorrigieren", ref: a0 },
  // Unterkunft
  { ablauf: "unterkunft.ablauf.austritt", lader: UNTERKUNFT, objekt: "unterkunftRepository", methode: "mitarbeiterEntfernt", ref: a0 },
  { ablauf: "unterkunft.ablauf.entscheidung", lader: UNTERKUNFT, objekt: "unterkunftEntscheidungRepository", methode: "rueckblickSetzen", ref: feld("id") },
  { ablauf: "unterkunft.ablauf.vertragZahlung", lader: UNTERKUNFT, objekt: "unterkunftVertragRepository", methode: "beenden", ref: a0 },
  // Fahrgemeinschaft
  { ablauf: "fahrgemeinschaft.ablauf.austritt", lader: FAHRG, objekt: "fahrgemeinschaftenRepository", methode: "mitarbeiterEntfernt", ref: a0 },
  { ablauf: "fahrgemeinschaft.ablauf.maAntwort", lader: FAHRG, objekt: "fahrgemeinschaftenRepository", methode: "empfangBestaetigen", ref: a0 },
  { ablauf: "fahrgemeinschaft.ablauf.pflege", lader: FAHRG, objekt: "fahrgemeinschaftenRepository", methode: "durchgefuehrtSetzen", ref: a0,
    wenn: (a) => a[1] === true },   // « pas durchgeführt » remis : le retour
  { ablauf: "fahrgemeinschaft.ablauf.storno", lader: FAHRG, objekt: "fahrgemeinschaftenRepository", methode: "stornoKaskade",
    ref: (a) => (a[0] ? `${a[0].datum || ""}:${a[0].baustelle || ""}` : "") },
]);
/** Les fins faites à la main appelées explicitement dans leur module (pontEnde). */
export const RES_EXPLIZIT = Object.freeze(["unterkunft.ablauf.problemMa", "unterkunft.ablauf.wochenplanBedarf"]);
/** Les fins AUTOMATIQUES du domaine (aucune main ne les fait) : le pont ne les suit pas ; raison donnée. */
export const RES_AUTOMATISCH = Object.freeze({
  "D5.fuhrpark.adacFrist": "serveur (SQL, fait du Netz)", "D5.fuhrpark.fuehrerscheinFrist": "serveur (Glocke SQL)",
  "D5.fuhrpark.panneLeitungErinnerung": "serveur (Glocke SQL)", "D5.kraftstoff.schaetzAlarm": "serveur (Glocke SQL)",
  "D5.kraftstoff.schaetzWaechter": "serveur (Edge-Funktion ks-schaetz-waechter)", "D5.material.bestandNiedrig": "serveur (Glocke SQL)",
  "D5.material.mieteEnde": "serveur (Glocke SQL)", "D5.material.rueckgabeFaellig": "serveur (Glocke SQL)", "D5.unterkunft.fristenGlocken": "serveur (Glocke SQL)",
  "fuhrpark.ablauf.waechter": "Wächter (FuhrparkWaechter)", "material.ablauf.system": "Wächter (MaterialWaechter)",
  "unterkunft.ablauf.waechter": "Wächter (UnterkunftUebersicht)", "kraftstoff.ablauf.system": "Autopilot (geld_autopilot_vormerken)",
  "fahrgemeinschaft.ablauf.autopilot": "Autopilot (fgAnalyseAutomatisch)", "material.ablauf.fehlschlag_automatisch": "automatisch (fehlschlagAutomatisch)",
  "material.ablauf.rueckgabe_nachsenden": "Nachsenden der Warteschlange (offline)", "fahrgemeinschaft.ablauf.aktualitaet": "Glocke aus der Ansicht (FgNichtOptimiert, useEffect)",
});
