// ============================================================
//  JOSAN · CE QUE L'HÔTE LIT POUR UNE QUESTION (S1-FRAGEN, 23.12.2026). Clé josan:zwilling_eins_1223, AUS : jamais appelé.
//  nom → async (ctx, f) => données. Une source n'est lue que si LA question posée en a besoin, et seulement après le contrôle du droit (fragen/index.js).
//  Chaque lecture passe par la porte que l'écran du module emploie déjà : mêmes droits, même serveur, aucune écriture. undefined ou une chute → null (« nicht gelesen »).
// ============================================================
import { berlinTag, berlinTagPlus } from "../../../../lib/dates.js";
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";

const L = (x) => (Array.isArray(x) ? x : null);
const O = (x) => (x && typeof x === "object" ? x : null);
/** Une clé lue pour de vrai (jamais le repli d'une lecture tombée). */
export async function kv(k, leer) { const { schluesselLesen } = await import("../../../statistik/baustellenKosten1222.js"); return schluesselLesen(k, leer); }

export const QUELLEN = {
  async verwaltung() { const { verwaltungRepository } = await import("../../../verwaltung/repository.js"); const d = O(await verwaltungRepository.uebersicht()); return d && !leseFehlerFuer("state:verwaltung") && Array.isArray(d.maDokumente) && Array.isArray(d.dokumentTypen) ? d : null; },
  /** Die frei eingetragenen Nachweise der Mitarbeiter (Meine Nachweise) : dieselbe Liste, die der Wochenplan prüft. */
  async qualis() { const [{ qualisAusLesung }, { frischGelesen }] = await Promise.all([import("../../../../lib/qualisStand.js"), import("../../../../lib/storage.js")]), v = await kv("state:qualis", null); return qualisAusLesung(v, frischGelesen("state:qualis")); },
  /** Bei welchen Personen ein Profilfoto liegt : nur ihre Nummern, nie das Bild. Derselbe Ort wie im Profil (`foto:<id>`), in einem Zug gelesen. */
  async maFotos() {
    const sd = O(await kv("app:stammdaten", null)); if (!sd || !Array.isArray(sd.mitarbeiter)) return null;
    const { sGetViele } = await import("../../../../lib/storage.js"), ids = sd.mitarbeiter.filter((m) => m && m.id && m.aktiv !== false).map((m) => String(m.id)), keys = ids.map((id) => `foto:${id}`);
    const w = keys.length ? await sGetViele(keys, null) : {}; if (keys.length && leseFehlerFuer(keys)) return null;
    return { da: ids.filter((id) => !!w[`foto:${id}`]) };
  },
  /** Le Verzeichnis que « Büro-Personal » lit déjà (Stammdaten) ; seulement nom, compte et profil. */
  async bueroProfile() { return O(await kv("state:dispoprofiles", {})); },
  async antraege() { return L(await kv("state:antraege", [])); },
  async buero() { return L(await kv("state:buero", [])); },
  async sonstige() { const { sonstigeAntraegeRepository } = await import("../../../antraege/repository.js"); const s = await sonstigeAntraegeRepository.uebersicht(); return s && !leseFehlerFuer("state:sonstige_antraege") ? L(s.antraege) : null; },
  /** Z0 24.12 : nur was DIESE Person getan hat. Ein Konto ohne Namen schreibt den Namen seines Profils in den Verlauf : dann ist es nicht von anderen zu trennen, und es wird gesagt. */
  async meinVerlauf(ctx, f) {
    const [{ verlaufListe, verlaufAkteur, akteurPerson }, { imBereichVerwaltung }] = await Promise.all([import("../../../../lib/verlauf.js"), import("../../../../lib/assistent/wissen/verlaufVerwaltung1224.js")]);
    const a = verlaufAkteur(), ich = akteurPerson(a), post = String((a && a.email) || "").toLowerCase(); if (!ich || /\S+@\S+/.test(ich)) return { ohneNamen: true, liste: [] };
    const heute = berlinTag(new Date()), z = f.zeit, von = z.genannt === "tag" ? z.tag : z.genannt === "woche" ? z.woche.montag : heute, l = await verlaufListe(null, { von, bis: heute }); if (!Array.isArray(l) || l.unvollstaendig) return null;
    const vw = ctx && ctx.drole === "verwaltung";
    return { liste: l.filter((e) => e && (e.akteur === ich || (post && String(e.akteur).toLowerCase() === post)) && e.domaene !== "lohn" && (!vw || imBereichVerwaltung(e))).map((e) => ({ ts: e.ts || "", aktion: e.aktion || "", ref: typeof e.ref === "string" ? e.ref : "" })) };
  },
  async verlauf(ctx, f) {
    const { verlaufListe } = await import("../../../../lib/verlauf.js");
    const heute = berlinTag(new Date()), z = f.zeit, von = z.genannt === "tag" ? z.tag : z.genannt === "woche" ? z.woche.montag : f.verlaufSeit || berlinTagPlus(heute, -1);
    const l = await verlaufListe(null, { von, bis: heute }); if (!Array.isArray(l) || l.unvollstaendig) return null;
    if (ctx && ctx.drole === "verwaltung") { const { imBereichVerwaltung, eintragFuerVerwaltung } = await import("../../../../lib/assistent/wissen/verlaufVerwaltung1224.js"); return l.filter(imBereichVerwaltung).map(eintragFuerVerwaltung); }   // Recht 6 : was nicht ihr Bereich ist, kommt gar nicht erst an
    return l.filter((e) => e && e.domaene !== "lohn").map((e) => ({ ts: e.ts || "", domaene: e.domaene || "", aktion: e.aktion || "", ref: typeof e.ref === "string" ? e.ref : "", akteur: typeof e.akteur === "string" ? e.akteur : (e.akteur && e.akteur.name) || "" }));
  },
};
