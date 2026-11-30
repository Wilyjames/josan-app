// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026, C09) — LA PORTE QUI MARQUE « ERLEDIGT » UNE NACHMELDUNG OU UNE
//  RÉKLAMATION ACCORDÉE, une fois l'Ist (ou la correction) présente dans le Zeitbefund.
//  Même clé et même file d'écriture que la porte des absences (`sSeriell(ABWESENHEIT_KEY)`) ; fichier à
//  part pour que les portes de repository.js, leurs lignes et leurs bancs ne bougent pas.
//  Elle relit l'état frais, ne remplace QUE la ligne visée, n'y pose QUE `folge` (le statut reste
//  « genehmigt »), et laisse sa trace au Verlauf. Rien d'autre : ni heure, ni Ist, ni paie.
//  Appelée par la sentinelle zeitMeldung/components/FolgeWaechter.jsx, sous zeit:meldung_folge_1130.
// ============================================================
import { sGet, sSet, sSeriell } from "../../lib/storage.js";
import { logEreignis } from "../../lib/verlauf.js";
import { ABWESENHEIT_KEY } from "./repository.js";
import { folgeOffen } from "../zeitMeldung/folge.js";

export function zeitMeldungFolgeErledigen({ id, was, akteur = null, jetzt = null } = {}) {
  return sSeriell(ABWESENHEIT_KEY, async () => {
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
  });
}
