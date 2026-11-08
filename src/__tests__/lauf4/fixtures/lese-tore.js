// ============================================================
//  LAUF 4 · LES PORTES DE LECTURE D'ESSAI (05.11.2026, lot S1 du Gate Sweep).
//
//  Le juge des lectures (`lesungPruefen`, scripts/v10/lauf4/banc/pruefer.mjs)
//  doit savoir dire NON. Ces portes sont écrites avec les briques de la
//  maison (`sGet`/`sSet`, `logEreignis`, `notificationsRepository.sende`) et
//  ne touchent que `state:lauf4_lesung`, qui n'est à personne. Une seule est
//  juste (`liste`) ; chacune des autres porte UNE faute, nommée.
// ============================================================
import { sGet, sSet } from "../../../lib/storage.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";

export const LESE_KEY = "state:lauf4_lesung";

export const leseRepository = {
  /** JUSTE : lit, rend une liste, n'écrit rien. */
  async liste() { return (await sGet(LESE_KEY, [])) || []; },
  /** Rend l'objet, ou un refus RENDU « unbekannt » quand l'id n'est pas au monde. */
  async holen(id) { const l = (await sGet(LESE_KEY, [])) || []; return l.find((x) => x.id === id) || { ok: false, fehler: "unbekannt" }; },
  /** Rend l'objet, ou `null` (avec un « ok ») quand l'id n'est pas au monde. */
  async holenOderNull(id) { const l = (await sGet(LESE_KEY, [])) || []; return l.find((x) => x.id === id) || null; },
  /** JUSTE : un refus RENDU qui n'est pas « introuvable » (un droit, une règle) est une valeur. */
  async gesperrt() { return { ok: false, fehler: "gesperrt" }; },
  /** FAUTE : « lit » et pose une valeur par défaut dans le magasin. */
  async listeMitStandard() {
    const l = await sGet(LESE_KEY, null);
    if (!l) await sSet(LESE_KEY, [{ id: "standard" }]);
    return l || [{ id: "standard" }];
  },
  /** FAUTE : « lit » et laisse une ligne au journal. */
  async listeMitSpur() {
    await logEreignis({ domaene: "lauf4-lesung", aktion: "gelesen", akteur: null, ref: "essai" });
    return (await sGet(LESE_KEY, [])) || [];
  },
  /** FAUTE : « lit » et sonne une cloche. */
  async listeMitGlocke() {
    await notificationsRepository.sende({ id: "lauf4-lesung-glocke", an: "dispo:lohn", typ: "info", titel: "gelesen", text: "gelesen" });
    return (await sGet(LESE_KEY, [])) || [];
  },
  /** AUCUNE VALEUR : lève. */
  async wirft() { throw new Error("Lesefehler"); },
  /** AUCUNE VALEUR : rend undefined. */
  async nichts() { },
  /** NOM D'ÉCRITURE, sans effet sur ce monde : n'écrit que si l'objet existe. */
  async entfernen(id) {
    const l = (await sGet(LESE_KEY, [])) || [];
    if (!l.some((x) => x.id === id)) return [];
    await sSet(LESE_KEY, l.filter((x) => x.id !== id));
    return [id];
  },
  /** « N'écrit jamais seule » : l'appelant passe son crayon. */
  async entscheiden({ id, schreibe } = {}) {
    if (typeof schreibe !== "function") throw new Error("Der Schreiber fehlt");
    const l = (await sGet(LESE_KEY, [])) || [];
    const neu = l.map((x) => (x.id === id ? { ...x, status: "entschieden" } : x));
    return { ok: await schreibe(neu), antraege: neu };
  },
};
