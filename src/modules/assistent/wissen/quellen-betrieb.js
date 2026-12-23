// JOSAN VOLL (Z1, 13.12.2026) — groupe « betrieb » : ce que l'hôte lit pour Josan, en lecture seule.
// Chaque entrée : nom → async (ctx) => données. ctx = { drole, ansichten, kontoId, person }.
// Le résultat entre dans welt.wissen[nom] ; une erreur → null (« nicht gelesen »), jamais une exception.
//
// Ce que `welt.data` (le plan), `welt.antraege` (Urlaub, Krank, Zeitmeldungen) et `welt.file`
// (Bestätigungen, la file des décisions) portent déjà n'est PAS relu ici. Chaque chargeur
// appelle la porte de lecture que son module emploie déjà ; les modules se chargent à la
// demande (import dynamique), rien de plus au démarrage.
// `{ aus: true }` = le module est éteint par son interrupteur : ce n'est ni « rien » ni « pas lu ».

const tagIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Un chargeur qui ne lève jamais : toute chute rend null. */
const sicher = (fn) => async (ctx) => {
  try { const r = await fn(ctx || {}); return r === undefined ? null : r; } catch { return null; }
};

export const QUELLEN = {
  /** Le constat de Durchführung (state:durchfuehrung), la même lecture que l'écran. */
  betriebDurchfuehrung: sicher(async () => {
    const { durchfuehrungRepository } = await import("../../durchfuehrung/repository.js");
    const s = await durchfuehrungRepository.list();
    return s && typeof s === "object" ? s : null;
  }),

  /** Les Zeitbefunde (Präsenz, Ist-Zeit, Entscheidung) : la carte id → Zeitbefund. */
  betriebZeitbefunde: sicher(async () => {
    const { zeitbefundRepository } = await import("../../zeitbefund/repository.js");
    const s = await zeitbefundRepository.list();
    return s && typeof s === "object" ? s : null;
  }),

  /** Les Anträge « sonstige » (Schicht-Tausch, Vorschuss) — la liste seule, sans les check-ins. */
  betriebSonstigeAntraege: sicher(async () => {
    const { sonstigeAntraegeRepository } = await import("../../antraege/repository.js");
    const s = await sonstigeAntraegeRepository.uebersicht();
    return s && Array.isArray(s.antraege) ? s.antraege : null;
  }),

  /** Koordination : Aufgaben et Abteilungsberichte, filtrés pour le profil par le magasin lui-même. */
  betriebKoordination: sicher(async (ctx) => {
    if (!ctx.drole) return null;
    const { koordinationRepository } = await import("../../koordination/repository.js");
    const s = await koordinationRepository.uebersicht({ drole: ctx.drole });
    if (!s || s.leseFehler) return null;
    return { todos: Array.isArray(s.todos) ? s.todos : [], berichte: Array.isArray(s.berichte) ? s.berichte : [] };
  }),

  /** Bautagebuch : les entrées des 14 derniers jours (bureau). Interrupteur éteint → { aus: true }. */
  betriebBautagebuch: sicher(async (ctx) => {
    if (!ctx.drole || ctx.drole === "mitarbeiter") return null;   // A2 1223 : (Mitarbeiter = drole vide, useWissenQuellen) la porte du bureau ; le Mitarbeiter y reçoit un 403 à chaque ouverture de Heute. null = « nicht gelesen », comme après ce refus
    const { schalterAn } = await import("../../../data/backendFlag.js");
    const { BAUTAGEBUCH_SCHALTER } = await import("../../bautagebuch/logic.js");
    if (!schalterAn(BAUTAGEBUCH_SCHALTER)) return { aus: true };
    const { bautagebuchRepository } = await import("../../bautagebuch/repository.js");
    const bis = new Date(); const von = new Date(bis); von.setDate(von.getDate() - 13);
    const l = await bautagebuchRepository.liste(tagIso(von), tagIso(bis));
    return Array.isArray(l) ? l : null;
  }),

  /** Mein Tagesbericht : le mois courant du profil connecté. Module éteint → { aus: true }. */
  betriebTagesbericht: sicher(async (ctx) => {
    if (!ctx.drole) return null;
    const { tagesberichtAn } = await import("../../tagesbericht/schalter.js");
    if (!tagesberichtAn()) return { aus: true };
    const { tagesberichtRepository, istFehler } = await import("../../tagesbericht/repository.js");
    const heute = new Date();
    const von = tagIso(new Date(heute.getFullYear(), heute.getMonth(), 1));
    const r = await tagesberichtRepository.lesen({ profil: null, von, bis: tagIso(heute) });
    return !r || istFehler(r) ? null : r;
  }),

  /** Le Postfach des Abteilungen (Chat) : le NOMBRE de fils non lus, rien d'autre. */
  betriebPostfach: sicher(async (ctx) => {
    if (!ctx.drole) return null;
    const { chatRepository } = await import("../../chat/repository.js");
    const { postfachUngelesenZahl } = await import("../../dispoteam/komm/postfachZahl.js");
    const faeden = await chatRepository.abteilungPosteingang({ drole: ctx.drole, michId: ctx.kontoId || null });
    return Array.isArray(faeden) ? { ungelesen: postfachUngelesenZahl(faeden, ctx.drole) } : null;
  }),

  /** Les Mitteilungen des Mitarbeiter (state:msgs), lues par le magasin de l'app : le NOMBRE non lu
   *  des thèmes du profil, jamais un texte. */
  betriebMitteilungen: sicher(async (ctx) => {
    if (!ctx.drole) return null;
    const { sGet } = await import("../../../lib/storage.js");
    const { ROLE_TOPICS, TOPICS, themenVon, msgTopic } = await import("../../../lib/roles.js");
    const msgs = await sGet("state:msgs", null);
    if (!Array.isArray(msgs)) return null;
    const themen = ROLE_TOPICS[ctx.drole] ? themenVon(ctx.drole) : Object.keys(TOPICS);
    return { ungelesen: msgs.filter((m) => m && m.from === "ma" && !m.rd && themen.includes(msgTopic(m))).length };
  }),

  /** La cloche du profil : nombre de non lues, et combien sont « kritisch » ou « wichtig ». */
  betriebGlocke: sicher(async (ctx) => {
    if (!ctx.drole) return null;
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const l = await notificationsRepository.list({ art: "dispo", drole: ctx.drole, kontoId: ctx.kontoId || null });
    if (!Array.isArray(l)) return null;
    const offen = l.filter((n) => n && !n.gelesen_am);
    return {
      ungelesen: offen.length,
      kritisch: offen.filter((n) => n.prioritaet === "kritisch").length,
      wichtig: offen.filter((n) => n.prioritaet === "wichtig").length,
    };
  }),
};
