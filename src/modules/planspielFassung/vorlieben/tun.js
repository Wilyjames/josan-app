// PLANSPIEL-FASSUNG · VORLIEBEN (L12) — une question → une réponse : le droit, la lecture, et l'écriture SEULEMENT sur le clic de la personne. Sans écran.
// Le serveur juge encore (ansicht.plan pour lire, schreiben.plan pour écrire) ; ici on ne fait que ne pas demander pour rien.
import { ansichtenVon } from "../../../lib/roles.js";
import { hatRecht } from "../../../lib/rechte.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { SETZEN_RPC, LOESCHEN_RPC, fehlerText, setzenParameter } from "../../planspiel1215/host/praeferenzen1221.js";
import { antwort, ressource, zeilen } from "./vertrag.js";

export const KEIN_RECHT = "Vorlieben sind für dein Profil nicht offen.", KEIN_SCHREIBEN = "Nicht gespeichert: dein Profil darf den Wochenplan nicht ändern.";
export const GEMERKT = "In der App gespeichert. Sie zählt nur bei Gleichstand.", ENTFERNT = "In der App gelöscht.", SCHON_WEG = "Diese Vorliebe gibt es in der App nicht mehr.";
const rolle = () => { try { return (verlaufAkteur() || {}).drole; } catch { return null; } };
const siehtPlan = () => { try { return ansichtenVon(rolle()).includes("plan"); } catch { return false; } };
const darfSchreibenJetzt = () => { try { return hatRecht("schreiben.plan", rolle()) === true; } catch { return false; } };
const portenJetzt = async () => { const m = await import("../../planspiel1215/host/PraeferenzenTeil1221.jsx"); return { lesen: () => m.praeferenzenRpcLesen(), rpc: (n, a) => m.praefRpc(m.appClient, n, a) }; };
/** Le Fuhrpark déjà connu de l'app ; tombé → null (jamais une liste vide). */
async function fahrzeugeJetzt() {
  const [F, R] = await Promise.all([import("../../../lib/leseFehler.js"), import("../../fuhrpark/repository.js")]);
  try { const u = await R.fuhrparkRepository.uebersicht(); return F.leseFehlerFuer("state:fuhrpark") || !u || !Array.isArray(u.fahrzeuge) ? null : u.fahrzeuge; } catch { return null; }
}

/** `sd` : la Stammdatei de l'app. Portes pour les bancs. */
export async function vorliebenBeantworten(frage, { sd, sieht = siehtPlan, darf = darfSchreibenJetzt, porten = portenJetzt, fahrzeuge = fahrzeugeJetzt }) {
  if (!sieht()) return antwort(frage, "abgelehnt", { satz: KEIN_RECHT, schreiben: false });
  const schreiben = darf(), nein = (satz, stand = "abgelehnt") => antwort(frage, stand, { satz, schreiben });
  try {
    if (frage.tun !== "lesen" && !schreiben) return nein(KEIN_SCHREIBEN);
    const [p, fz] = await Promise.all([porten(), fahrzeuge()]), mitarbeiter = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null;
    if (!mitarbeiter || !fz) return nein(`Nicht gelesen: ${[!mitarbeiter && "Mitarbeiter", !fz && "Fuhrpark"].filter(Boolean).join(", ")}.`, "ungelesen");
    const d = { mitarbeiter, fahrzeuge: fz }; let satz = "";
    if (frage.tun === "merken") {
      const r = ressource(d, frage.sorte, frage.name); if (r.fehler) return nein(r.fehler);
      const a = await p.rpc(SETZEN_RPC, setzenParameter({ art: frage.sorte, ressourceId: r.id, baustelle: frage.baustelle })); if (a.fehler != null) return nein(fehlerText(a.fehler)); satz = GEMERKT;
    } else if (frage.tun === "entfernen") {
      const da = await p.lesen(); if (!da) return nein("Nicht gelöscht: Die gespeicherten Vorlieben sind nicht gelesen.", "ungelesen");
      const z = da.find((x) => x && String(x.id) === frage.id);
      if (!z) satz = SCHON_WEG; else { const a = await p.rpc(LOESCHEN_RPC, { p_id: z.id }); if (a.fehler != null) return nein(fehlerText(a.fehler).replace("Nicht gespeichert", "Nicht gelöscht")); satz = ENTFERNT; }
    }
    const roh = await p.lesen();
    if (!roh) return nein([satz, "Die gespeicherten Vorlieben sind nicht gelesen."].filter(Boolean).join(" "), "ungelesen");
    return antwort(frage, "ok", { schreiben, ...(satz ? { satz } : {}), ...zeilen(roh, d) });
  } catch (e) { console.warn("[planspiel] Vorlieben", e); return nein("Die Vorlieben ließen sich nicht lesen oder speichern. Bitte noch einmal versuchen.", "ungelesen"); }
}
