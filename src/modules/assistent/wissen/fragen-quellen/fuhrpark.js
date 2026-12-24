// JOSAN · source des questions FUHRPARK (S1-FRAGEN) : la porte de l'écran Fuhrpark. Lecture seule. Les pièces, le numéro du permis, celui de la police et sa prime ne sortent pas d'ici.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";

const L = (x) => (Array.isArray(x) ? x : []);

export const QUELLEN = {
  async fuhrpark() {
    const { fuhrparkRepository } = await import("../../../fuhrpark/repository.js");
    const d = await fuhrparkRepository.uebersicht();
    if (!d || !Array.isArray(d.fahrzeuge) || leseFehlerFuer("state:fuhrpark") || !frischGelesen("state:fuhrpark")) return null;
    return {
      fahrzeuge: d.fahrzeuge, zuordnungen: L(d.zuordnungen), ereignisse: L(d.ereignisse), kfzKosten: L(d.kfzKosten), protokolle: L(d.protokolle), fahrzeugAnfragen: L(d.fahrzeugAnfragen),
      versicherungen: L(d.versicherungen).map((v) => ({ fahrzeugId: v && v.fahrzeugId, von: (v && v.von) || null, bis: (v && v.bis) || null, status: (v && v.status) || "" })),
      fuehrerscheine: Object.fromEntries(Object.entries(d.fuehrerscheine || {}).map(([id, f]) => [id, { nummer: f && String(f.nummer || "").trim() ? "vorhanden" : "", gueltigBis: (f && f.gueltigBis) || null, geprueftAm: (f && f.geprueftAm) || null }])),
    };
  },
};
