// ============================================================
//  LOT 58 (18.12.2026, B) — LE PONT, domaine plan (Abwesenheit, Bestätigung, Durchführung, Koordination, Anträge, Befehle).
//  Une ligne par Ablauf dont la fin est faite À LA MAIN et que le registre généré (LOT 56) ne reconnaît pas : la méthode du
//  dépôt EXPORTÉ (lue dans le code), la COMMANDE (lib/befehle.js, LOT 58), ou le RPC ; avec la condition quand la porte sert
//  plusieurs pas. Appel explicite pontEnde : einsatzsteuerung/planSenden.js · waGesendet (D1.einsatzsteuerung.planPerWhatsapp).
//  Ce qui n'est écrit que dans App.jsx (KV direct), les fins automatiques, le doublon et la commande orpheline : PLAN_NICHT,
//  avec la raison (docs/plan-1217/B58-pont-plan.md). App.jsx n'est pas touché.
// ============================================================
const ABWESENHEIT = () => import("../../../modules/abwesenheit/repository.js");
const BESTAETIGUNG = () => import("../../../modules/bestaetigung/repository.js");
const DURCHFUEHRUNG = () => import("../../../modules/durchfuehrung/repository.js");
const KOORDINATION = () => import("../../../modules/koordination/repository.js");
const ANTRAEGE = () => import("../../../modules/antraege/repository.js");

const a0 = (a) => a[0];
const feld = (k) => (a) => (a[0] && typeof a[0] === "object" ? a[0][k] : null);
/** Un dépôt de l'app MA : ni « buero » (saisie au téléphone), ni « durchfuehrung » ; il est déposé, pas décidé. */
const maAntrag = (typen) => (a) => { const n = a[0] && a[0].neu; return !!n && !n.quelle && n.status === "eingereicht" && typen.includes(n.typ); };
const antragRef = (a) => (a[0] && a[0].neu ? a[0].neu.id : "");
const entschieden = (s) => s === "genehmigt" || s === "abgelehnt";

export const PLAN = Object.freeze([
  // Abwesenheit : la décision du bureau (les suites : Gespräch, Änderung, Verbuchung)
  { ablauf: "D1.abwesenheit.entscheiden", lader: ABWESENHEIT, objekt: "abwesenheitTor", methode: "entscheiden", ref: feld("id"),
    wenn: (a) => !!a[0] && entschieden(a[0].status) },
  // L'app MA dépose (App.jsx → abwesenheitTor.erfassen) : un Ablauf par sorte
  { ablauf: "D1.app.maKrank", lader: ABWESENHEIT, objekt: "abwesenheitTor", methode: "erfassen", ref: antragRef, wenn: maAntrag(["krank"]) },
  { ablauf: "D1.app.maUrlaub", lader: ABWESENHEIT, objekt: "abwesenheitTor", methode: "erfassen", ref: antragRef, wenn: maAntrag(["urlaub"]) },
  { ablauf: "D1.app.maZeitMeldung", lader: ABWESENHEIT, objekt: "abwesenheitTor", methode: "erfassen", ref: antragRef, wenn: maAntrag(["zeitmeldung"]) },
  { ablauf: "D1.app.maAntragSonstige", lader: ABWESENHEIT, objekt: "abwesenheitTor", methode: "erfassen", ref: antragRef, wenn: maAntrag(["tausch", "sonstige"]) },
  // Bestätigung
  { ablauf: "D1.app.bestaetigungRuecknahme", lader: BESTAETIGUNG, objekt: "bestaetigungRepository", methode: "zuruecknehmen", ref: (a) => `${a[0] || ""}:${a[1] || ""}` },
  { ablauf: "D1.bestaetigung.erinnern", lader: BESTAETIGUNG, objekt: "rueckRepository", methode: "erinnern", ref: a0 },
  // C2-ROUGES p14 (22.12.2026) : D1 réassemblé fait finir « Ganze Woche bestätigen » sur l'écriture de la projection (kv, sans point
  // de passage unique) ; la fin faite à la main reste reconnue au même RPC qu'avant (le registre générique la portait jusqu'ici).
  { ablauf: "D1.bestaetigung.wocheBestaetigen", rpc: "woche_bestaetigen" },
  { ablauf: "D1.bestaetigung.ablehnungKorrigieren", befehl: "ablehnungKorrigieren", ref: (c) => `${(c.week && c.week.tag) || ""}:${(c.einsatz && (c.einsatz.maId || c.einsatz.name)) || ""}` },
  // Durchführung : le MA signale le Sakra
  { ablauf: "D1.durchfuehrung.sakraMeldung", lader: DURCHFUEHRUNG, objekt: "durchfuehrungRepository", methode: "sakraMeldung",
    ref: (a) => (a[0] ? `${a[0].weekTag || ""}:${a[0].bi ?? ""}:${a[0].d ?? ""}:${a[0].pi ?? ""}` : "") },
  // Koordination
  { ablauf: "D1.koordination.berichtHochmelden", lader: KOORDINATION, objekt: "koordinationRepository", methode: "berichtSpeichern", ref: (a, w) => (w && w.id) || feld("id")(a) },
  { ablauf: "D1.koordination.organisationVorschlagen", lader: KOORDINATION, objekt: "koordinationRepository", methode: "todoOrganisation", ref: feld("id") },
  // Anträge
  { ablauf: "D4.antraege.antragKorrigieren", lader: ANTRAEGE, objekt: "sonstigeAntraegeRepository", methode: "genehmigungZuruecknehmen", ref: feld("id") },
  { ablauf: "D4.antraege.checkin", rpc: "ma_status_melden" },
  // Befehle (lib/befehle.metier.js · nachtragEinreichen) : avancer le dossier, ou le décider (GF)
  { ablauf: "D1.befehle.nachtragEinreichen", befehl: "nachtragEinreichen", ref: (c) => (c.nachtrag && c.nachtrag.id) || "", wenn: (c) => !entschieden(c.status) },
  { ablauf: "D1.befehle.nachtragEntscheiden", befehl: "nachtragEinreichen", ref: (c) => (c.nachtrag && c.nachtrag.id) || "", wenn: (c) => entschieden(c.status) },
]);
/** Fins faites à la main appelées explicitement dans leur module (pontEnde). */
export const PLAN_EXPLIZIT = Object.freeze(["D1.einsatzsteuerung.planPerWhatsapp"]);
/** Ce que le pont ne suit pas, avec la raison. */
export const PLAN_NICHT = Object.freeze({
  // seulement dans App.jsx (KV direct, pas de porte à envelopper) — App.jsx intouchable
  "D1.app.baustellenAdressen": "App.jsx (updateWeek)", "D1.app.kastenDuplizieren": "App.jsx (updateWeek)",
  "D1.app.krankmeldung": "App.jsx (state:antraege + state:ist)", "D1.app.lnKlassisch": "App.jsx (updateWeek, Haken)",
  "D1.app.maErsteinrichtung": "App.jsx (app:stammdaten)", "D1.app.maVerfuegbarkeit": "App.jsx (state:verf)",
  "D1.app.planVersand": "App.jsx (state:wa)", "D1.app.schichtLoeschen": "App.jsx (updateWeek)",
  "D1.app.maSchichtAntwort": "App.jsx → bestaetigungRepository.antwort, porte partagée par trois appelants sans marque",
  // automatiques
  "D1.abwesenheit.auMahnung": "Wächter (AbwesenheitWaechter)", "D1.app.abwesenheitAbgleich": "au chargement",
  "D1.koordination.aufgabeEskalation": "Wächter (KoordinationWaechter)",
  "D1.app.ersterStart": "événement « plan geschrieben » (planFolgenAbleiten, commun à trois Abläufe)",
  "D1.app.excelImport": "événement « plan geschrieben » (planFolgenAbleiten, commun à trois Abläufe)",
  "D1.app.wocheAnlegen": "événement « plan geschrieben » (planFolgenAbleiten, commun à trois Abläufe)",
  "D5.autopilotPlanung.tauschImPlanEintragen": "Autopilot", "D5.bestaetigung.wochenplanBestaetigungErinnern": "serveur (Glocke SQL)",
  "D5.dispo.wiedervorlageZurMinute": "serveur (push_uhr)",
  // catalogue
  "D1.bestaetigung.wocheZuruecknehmen": "doublon de D1.app.bestaetigungRuecknahme (même porte bestaetigungRepository.zuruecknehmen, appelée par App.jsx seul)",
  "D1.befehle.schichtAendern": "commande orpheline (aucun appelant)",
});
