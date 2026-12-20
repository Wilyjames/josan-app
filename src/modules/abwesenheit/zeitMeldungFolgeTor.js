// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026, C09) — LA PORTE QUI MARQUE « ERLEDIGT » UNE NACHMELDUNG OU UNE
//  RÉKLAMATION ACCORDÉE, une fois l'Ist (ou la correction) présente dans le Zeitbefund.
//  Même clé et même file d'écriture que la porte des absences (`sSeriell(ABWESENHEIT_KEY)`) ; fichier à
//  part pour que les portes de repository.js, leurs lignes et leurs bancs ne bougent pas.
//  Elle relit l'état frais, ne remplace QUE la ligne visée, n'y pose QUE `folge` (le statut reste
//  « genehmigt »), et laisse sa trace au Verlauf. Rien d'autre : ni heure, ni Ist, ni paie.
//  Appelée par la sentinelle zeitMeldung/components/FolgeWaechter.jsx, sous zeit:meldung_folge_1130.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis } from "../../lib/verlauf.js";
import { ABWESENHEIT_KEY } from "./repository.js";
import { folgeOffen } from "../zeitMeldung/folge.js";

//  train52 (M3) : même garde que ses portes sœurs (torWache("abwesenheit"), geste de fond `still` : sans le droit,
//  sauté sans trace ni erreur) — l'inventaire des écritures (r31 ⑤) la voit jugée comme repository.js:484.
const folgeKv = {
  async erledigen({ id, was, akteur = null, jetzt = null } = {}) {
    const roh = await sGet(ABWESENHEIT_KEY, []);
    const frisch = Array.isArray(roh) ? roh : [];
    const a = frisch.find((x) => x && x.id === id) || null;
    if (!a || !folgeOffen(a)) return { ok: false, unveraendert: true, antrag: a };
    const am = jetzt || new Date().toISOString();
    const neu = { ...a, folge: { ...(a.folge || {}), erledigtAm: am, was: String(was || "") || null } };
    await sSet(ABWESENHEIT_KEY, frisch.map((x) => (x && x.id === id ? neu : x)));
    await logEreignis({ domaene: "antraege", aktion: "antrag_folge_erledigt", akteur: akteur || null,
      vorher: "genehmigt", nachher: "genehmigt · erledigt", grund: was === "korrektur" ? "Korrektur erfasst" : "Ist-Zeit erfasst",
      ref: { antragId: a.id, typ: a.typ, name: a.name, von: a.von || null, bis: a.bis || null } })
      .catch((e) => console.warn("[abwesenheit] Verlauf", e));
    return { ok: true, antrag: neu };
  },
};
const folgeTor = seriellesRepository(ABWESENHEIT_KEY, folgeKv, { wache: torWache("abwesenheit"), still: ["erledigen"],
  verweigert: () => ({ ok: false, verweigert: true }) });

export function zeitMeldungFolgeErledigen(arg = {}) {
  return folgeTor.erledigen(arg);
}
