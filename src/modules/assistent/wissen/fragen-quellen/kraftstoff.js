// JOSAN · source des questions KRAFTSTOFF (S1-FRAGEN) : la porte du Leitstand. Lecture seule.
// Les comptes des personnes et les retenues ne sortent pas d'ici : d'un écart de Beleg il ne reste que la demande et « offen » ou « ausgeglichen ».
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";
import { kv } from "./grund.js";

export const QUELLEN = {
  async kraftstoff() {
    const [{ kraftstoffRepository }, { belegdifferenzFaelle }] = await Promise.all([import("../../../kraftstoff/repository.js"), import("../../../kraftstoff/logic.js")]);
    const [d, zuordnung, durchfuehrung] = await Promise.all([kraftstoffRepository.leitstand(), kv("state:tankbelegzuordnung", {}), kv("state:durchfuehrung", {})]);
    if (!d || !Array.isArray(d.anfragen) || leseFehlerFuer("state:fuelreq") || !frischGelesen("state:fuelreq")) return null;
    return {
      anfragen: d.anfragen, zuordnung, durchfuehrung,
      rueckzahlungen: (d.rueckzahlungen || []).filter(Boolean).map((r) => ({ anfrageId: r.anfrageId, status: r.status })),
      belegdifferenzen: belegdifferenzFaelle(d).map((f) => ({ anfrageId: f.anfrage.id, status: f.status })),
    };
  },
};
