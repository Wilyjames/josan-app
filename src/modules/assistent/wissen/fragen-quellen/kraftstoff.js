// JOSAN · source des questions KRAFTSTOFF (S1-FRAGEN) : la porte du Leitstand. Lecture seule.
// Les comptes des personnes et les retenues ne sortent pas d'ici : d'un écart de Beleg il ne reste que la demande et « offen » ou « ausgeglichen ».
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";
import { kv } from "./grund.js";

/** Où en est chaque Beleg pour Lexoffice : notre table de suivi, celle de l'écran Kraftstoff (rien n'est demandé à Lexoffice). Sans montant.
 *  Qui n'a pas le droit reçoit du serveur 0 ligne sans un mot : `recht: false`, jamais « keiner ». Pas lue : `null`. */
async function lexofficeStand(ctx) {
  const { rechtOderStandard } = await import("../../../../lib/rechteSpeicher.js"); const d = ctx && ctx.drole;
  if (!rechtOderStandard("kraftstoff.bearbeiten", d, ["master", "chefin", "kraftstoff"]) && !rechtOderStandard("lohn.select", d, ["master", "chefin", "lohn"])) return { recht: false };
  const lesen = async () => { const { supabase } = await import("../../../../supabase.js"); const { data, error } = await supabase.from("kraftstoff_lexoffice_belege").select("id,beleg_id,status,zurueckgezogen_am,post_versucht,trocken_am,adoptiert_am,lexoffice_voucher_id").order("id", { ascending: false }).limit(5000); return error || !Array.isArray(data) ? null : data; };
  const [{ selbstLesen }, { lexofficeAnzeige }] = await Promise.all([import("../../../../lib/assistent/selbstLesen1224.js"), import("../../../kraftstoff/lexofficeStatus.js")]); const r = await selbstLesen(lesen); if (!r.da) return null;
  return { recht: true, zeilen: r.wert.map((z) => ({ belegId: z.beleg_id, drin: z.status === "gesendet" || !!z.adoptiert_am, text: z.adoptiert_am ? "in Lexoffice vorgefunden" : (lexofficeAnzeige(z) || {}).text || "" })) };
}

export const QUELLEN = {
  async kraftstoff(ctx) {
    const [{ kraftstoffRepository }, { belegdifferenzFaelle }] = await Promise.all([import("../../../kraftstoff/repository.js"), import("../../../kraftstoff/logic.js")]);
    const [d, zuordnung, durchfuehrung, lexoffice] = await Promise.all([kraftstoffRepository.leitstand(), kv("state:tankbelegzuordnung", {}), kv("state:durchfuehrung", {}), lexofficeStand(ctx).catch(() => null)]);
    if (!d || !Array.isArray(d.anfragen) || leseFehlerFuer("state:fuelreq") || !frischGelesen("state:fuelreq")) return null;
    return {
      anfragen: d.anfragen, zuordnung, durchfuehrung, lexoffice,
      rueckzahlungen: (d.rueckzahlungen || []).filter(Boolean).map((r) => ({ anfrageId: r.anfrageId, status: r.status })),
      belegdifferenzen: belegdifferenzFaelle(d).map((f) => ({ anfrageId: f.anfrage.id, status: f.status })),
    };
  },
};
