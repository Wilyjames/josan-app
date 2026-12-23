// JOSAN · sources des questions LOHN (S1-FRAGEN) : ce que la clôture lit pour compter ses points ouverts. Lecture seule.
// AUCUNE paie : ni Lohn, ni taux, ni photo de clôture. Un cas de Klärung n'apporte que son numéro, sa personne et son mois, jamais son texte.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";
import { kv } from "./grund.js";

const O = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);

export const QUELLEN = {
  async lohnPruefung() {
    const [{ lohnKlaerungRepository }, { abschlussRepository }, { schalterAn }, { KONSTAT_PFLICHT_SCHALTER }, { lnVorbereitetNurAufWunsch }] = await Promise.all([
      import("../../../lohn/klaerung.js"), import("../../../abschluss/repository.js"), import("../../../../data/backendFlag.js"), import("../../../abschluss/logic.js"), import("../../../../lib/lnPapier.js")]);
    const [conf, conf2, ist, anwesen, durchfuehrung, zeitbefunde, konfig, lnState, faelle, monate] = await Promise.all([
      ...["state:conf", "state:conf2", "state:ist", "state:anwesen", "state:durchfuehrung", "state:zeitbefunde", "state:lohnkonfig", "state:ln"].map((k) => kv(k, {})), lohnKlaerungRepository.liste(), abschlussRepository.list()]);
    if (![conf, conf2, ist, anwesen, durchfuehrung, zeitbefunde, konfig, lnState].every(O) || !Array.isArray(faelle) || !O(monate) || ["state:lohnklaerung", "state:monatsabschluss"].some((k) => leseFehlerFuer(k) || !frischGelesen(k))) return null;
    return {
      conf, conf2, ist, anwesen, durchfuehrung, zeitbefunde, konfig, lnState,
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
};
