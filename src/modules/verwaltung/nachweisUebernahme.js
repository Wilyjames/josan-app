// ============================================================
//  27.10.2026 · DOKUMENTE & BEFÄHIGUNGEN (décision du Inhaber).
//  Un Nachweis déposé par un Mitarbeiter (`state:qualis`) entre au lieu
//  (state:verwaltung). Fichier à part : repository.js est cité par numéro de ligne.
// ============================================================
import { sGet } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
import { nachweisSchluessel, nachweisTypId, Q_DOK_PRAEFIX } from "../../lib/befaehigungen.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "./repository.js";
import { notificationsRepository } from "../notifications/repository.js";
import { typBeimUebernehmen } from "./nachweisZurAnfrage1226.js";
import { ANFORDERUNG_TYP } from "./anforderungSammeln.js";

/** Son type (celui du même nom, sinon un type à son nom, sans obligation ni
 *  fonction), une pièce « noch nicht kontrolliert » avec son échéance et son
 *  fichier. L'entrée libre reste dans `state:qualis` ; la vue des alertes la
 *  remplace par la pièce (`quelle`). Idempotent : la pièce porte l'id
 *  `dok-q-<id>`, et un second appel la met à jour sans la doubler. */
export async function nachweisUebernehmen(q) {
  const name = clean(q && q.name);
  if (!q || !clean(q.id) || !clean(q.maId) || !name) throw new Error("Nachweis unvollständig — nicht übernommen");
  const S = (await sGet(VERWALTUNG_KEY, null)) || {};
  const typen = Array.isArray(S.dokumentTypen) ? S.dokumentTypen : [];
  let typ = typen.find((t) => t && !t.deletedAt && nachweisSchluessel(t.name) === nachweisSchluessel(name));
  if (!typ) typ = await typBeimUebernehmen(q, typen, () => notificationsRepository.meldungenVomTyp([ANFORDERUNG_TYP]));   // 26.12 : « Sakra Schein 2027 » gehört zur offenen Anfrage « SAKRA-Schein »
  if (!typ) {
    // r29b, 11.11.2026 — le type porte un identifiant FIXE : s'il est au Papierkorb, le recréer à côté
    // laissait l'entrée du Papierkorb sans issue (ni « wiederherstellen », ni « endgültig löschen »).
    const korb = (Array.isArray(S.dokumentTypenPapierkorb) ? S.dokumentTypenPapierkorb : []).find((t) => t && t.id === nachweisTypId(name));
    if (korb) throw new Error(`Dokumenttyp „${clean(korb.name) || name}“ ist im Papierkorb — erst wiederherstellen, dann übernehmen`);
    typ = await verwaltungRepository.dokumentTypSpeichern({ id: nachweisTypId(name), name, kategorie: "sonstiges",
      pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: [30, 7], ausNachweis: true });
  }
  return verwaltungRepository.dokumentSpeichern({ id: Q_DOK_PRAEFIX + q.id, mitarbeiterId: q.maId, typId: typ.id,
    ablaufAm: /^\d{4}-\d{2}-\d{2}/.test(String(q.ablauf || "")) ? String(q.ablauf).slice(0, 10) : null,
    dateiId: q.fileId || null, fname: q.fname || null,
    quelle: { art: "qualis", id: q.id, von: q.von || null } });
}
