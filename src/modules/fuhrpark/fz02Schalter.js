// ============================================================
//  FZ-02 (train 41, repris de fix/k3-reparatur-freigabe @adbc7bd386, audit 09-K1/K2/K4/K5/K6).
//  INTERRUPTEUR : `read_from["fuhrpark:fz02_fristen_glocken"] = "an"`.
//  AUS (défaut, carte illisible comprise) : l'app se comporte comme avant, à l'octet.
//  EIN : la date de TÜV impossible et 0 € sont refusés, l'Ampel nomme les deux échelles,
//  « Zuordnen & beantworten » sur la carte d'une Anfrage, cloche d'expiration du permis 60/30/7.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // T41 VERLAUF n°4 : lecteur pur (même carte que backendFlag, qui le pose), comme P76

export const FZ02_SCHALTER = "fuhrpark:fz02_fristen_glocken";
/** AUS par défaut ; une carte illisible vaut AUS. */
export function fz02An() { try { return schalterAn(FZ02_SCHALTER); } catch { return false; } }
