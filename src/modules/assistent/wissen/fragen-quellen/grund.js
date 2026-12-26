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
  /** Wer den Wochenplan per WhatsApp bekommen hat : « <Woche>_<Name> » → wann (S2 25.12, Z0 k9). */
  async planWa() { return O(await kv("state:wa", {})); },
  async antraege() { return L(await kv("state:antraege", [])); },
  async buero() { return L(await kv("state:buero", [])); },
  async sonstige() { const { sonstigeAntraegeRepository } = await import("../../../antraege/repository.js"); const s = await sonstigeAntraegeRepository.uebersicht(); return s && !leseFehlerFuer("state:sonstige_antraege") ? L(s.antraege) : null; },
  /** Z0 24.12 : nur was DIESE Person getan hat. Der Verlauf kennt sie unter dem Vornamen oder dem ganzen Namen ; heißt noch jemand so, wird es gesagt. Ohne eigenen Namen (gemeinsames Konto) ist sie nicht zu trennen. */
  async meinVerlauf(ctx, f) {
    const [{ verlaufListe, verlaufAkteur, akteurPerson }, { imBereichVerwaltung }, { personName, GEMEINSAMES_KONTO }] = await Promise.all([import("../../../../lib/verlauf.js"), import("../../../../lib/assistent/wissen/verlaufVerwaltung1224.js"), import("../../../../lib/roles.js")]);
    const klein = (s) => String(s || "").trim().toLowerCase(), a = verlaufAkteur() || {}, post = klein(a.email), profile = O(await kv("state:dispoprofiles", {})), eigen = (e) => { const n = personName(e, profile); return n === GEMEINSAMES_KONTO || n === "Kollege" ? "" : n; };
    const namen = new Set([akteurPerson(a.name), post && eigen(post)].map(klein).filter((n) => n && !/@/.test(n))); if (!namen.size) return { ohneNamen: true, liste: [] };
    const gleich = Object.keys(profile).some((e) => klein(e) !== post && [eigen(e), eigen(e).split(/\s+/)[0]].some((n) => namen.has(klein(n))));
    const heute = berlinTag(new Date()), z = f.zeit, von = z.genannt === "tag" ? z.tag : z.genannt === "woche" ? z.woche.montag : heute, l = await verlaufListe(null, { von, bis: heute }); if (!Array.isArray(l) || l.unvollstaendig) return null;
    const vw = ctx && ctx.drole === "verwaltung", ich = (w) => namen.has(klein(w)) || (!!post && klein(w) === post);
    return { gleich, liste: l.filter((e) => e && ich(typeof e.akteur === "string" ? e.akteur : (e.akteur && e.akteur.name)) && e.domaene !== "lohn" && (!vw || imBereichVerwaltung(e))).map((e) => ({ ts: e.ts || "", aktion: e.aktion || "", ref: typeof e.ref === "string" ? e.ref : "" })) };
  },
  async verlauf(ctx, f) {
    const { verlaufListe } = await import("../../../../lib/verlauf.js");
    const heute = berlinTag(new Date()), z = f.zeit, von = z.genannt === "tag" ? z.tag : z.genannt === "woche" ? z.woche.montag : f.verlaufSeit || berlinTagPlus(heute, -1);
    const l = await verlaufListe(null, { von, bis: heute }); if (!Array.isArray(l) || l.unvollstaendig) return null;
    if (ctx && ctx.drole === "verwaltung") { const { imBereichVerwaltung, eintragFuerVerwaltung } = await import("../../../../lib/assistent/wissen/verlaufVerwaltung1224.js"); return l.filter(imBereichVerwaltung).map(eintragFuerVerwaltung); }   // Recht 6 : was nicht ihr Bereich ist, kommt gar nicht erst an
    const r = (e) => O(e.ref) || {};
    return l.filter((e) => e && e.domaene !== "lohn").map((e) => ({ maId: String(r(e).mitarbeiterId || r(e).maId || (O(e.details) || {}).mitarbeiterId || ""), maName: String(r(e).maName || (r(e).mitarbeiterId || r(e).maId || r(e).typ ? r(e).name : "") || ""), projektId: String(r(e).projektId || ""), ts: e.ts || "", domaene: e.domaene || "", aktion: e.aktion || "", ref: typeof e.ref === "string" ? e.ref : "", akteur: typeof e.akteur === "string" ? e.akteur : (e.akteur && e.akteur.name) || "" }));
  },
};
