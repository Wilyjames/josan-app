// ============================================================
//  OCR Tankbeleg (amendement 17.07.2026) — tesseract.js en IMPORT
//  DYNAMIQUE (lazy) : le bundle principal ne porte pas l'OCR, le
//  worker n'est chargé qu'au premier upload de Beleg.
//
//  Contrat : le montant lu est un VORSCHLAG (« Erkannt: X € »),
//  JAMAIS substitué à la saisie du MA ; toute erreur est SILENCIEUSE
//  (l'OCR est une aide, pas un arbitre — PLAN-V2 §2.3).
// ============================================================
import { ocrBetragAusText } from "./logic.js";

let workerPromise = null;

async function holeWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import("tesseract.js");
      return createWorker("deu"); // langue des Belege ; les chiffres passent partout
    })().catch((e) => { workerPromise = null; throw e; });
  }
  return workerPromise;
}

/** Lit le montant d'une photo de Tankbeleg (File | Blob | data-URL).
 *  Retourne un nombre (€) ou null — jamais d'exception. */
export async function erkenneBetrag(bild) {
  try {
    const worker = await holeWorker();
    const { data } = await worker.recognize(bild);
    return ocrBetragAusText(data && data.text);
  } catch {
    return null; // silencieux : la saisie manuelle du MA fait foi
  }
}

/** MULTI-TICKETS (Wortlaut 47.2 / cahier §7 « OCR multi-tickets et
 *  Multitank ») : chaque photo est lue séparément, la somme fait le
 *  Vorschlag. { betraege:[…|null], summe:number|null } — null si aucune
 *  lecture n'a abouti, jamais un zéro inventé. */
export async function erkenneSumme(bilder) {
  const betraege = [];
  for (const b of bilder || []) betraege.push(await erkenneBetrag(b));
  const gelesen = betraege.filter((x) => x != null);
  const summe = gelesen.length
    ? Math.round(gelesen.reduce((s, x) => s + x, 0) * 100) / 100 : null;
  return { betraege, summe };
}
