// ============================================================
//  Repository Notation — bewertung (ma_bewertung_ereignisse) + stellungnahmen
//  (+ verursacher). Backend 'kv' sur state:notation (mode démo = même code que
//  la prod). Le miroir 'tables' arrivera avec la bascule, comme les autres
//  modules P5. Ajouter un Verursacher crée AUTOMATIQUEMENT un événement négatif
//  (miroir du trigger stellungnahme_verursacher_bewertung).
// ============================================================
import { sGet, sSet, DEMO, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
import { clean } from "../../lib/format.js";
import {
  stellungnahmeFehler, verursacherEreignis, puenktlichkeitDelta,
} from "./logic.js";

export const NOTATION_KEY = "state:notation";

export function notationBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "no-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const LEER = { bewertungEreignisse: [], stellungnahmen: [] };
const norm = (s) => ({ ...LEER, ...(s || {}) });
const jetzt = () => new Date().toISOString();

const kv = {
  async uebersicht() {
    const S = norm(await sGet(NOTATION_KEY, null));
    return { bewertungEreignisse: S.bewertungEreignisse, stellungnahmen: S.stellungnahmen };
  },

  // ---------- Bewertung ----------
  /** Ajoute un événement de notation (manuel ou auto). */
  async bewertungHinzufuegen(e) {
    if (!e || !e.mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    const S = norm(await sGet(NOTATION_KEY, null));
    const neu = {
      id: e.id || uid(), mitarbeiterId: e.mitarbeiterId,
      quelle: e.quelle || "manuell", delta: +e.delta || 0,
      refTabelle: e.refTabelle || null, refId: e.refId || null,
      notiz: clean(e.notiz) || null, erstelltVon: e.erstelltVon || null,
      createdAt: jetzt(),
    };
    await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: [...S.bewertungEreignisse, neu] });
    return neu;
  },

  /** Événement objectif IDEMPOTENT (une seule fois par quelle+refId) — pour les
   *  détections automatiques (LN verspätet, Tankbeleg fehlt, Dokument spät) qui
   *  peuvent être re-scannées sans empiler les deltas. */
  async bewertungEinmalig({ mitarbeiterId, quelle, delta, refTabelle, refId, notiz, erstelltVon }) {
    if (!mitarbeiterId) throw new Error("Mitarbeiter fehlt");
    const S = norm(await sGet(NOTATION_KEY, null));
    if (refId && S.bewertungEreignisse.some((e) => e.quelle === quelle && e.refId === refId && e.mitarbeiterId === mitarbeiterId))
      return null; // déjà compté
    return kv.bewertungHinzufuegen({ mitarbeiterId, quelle, delta, refTabelle, refId, notiz, erstelltVon });
  },

  /** Retire un événement posé par une détection automatique, quand le fait
   *  lui-même est annulé (SCÉNARIO 1B : l'Einsatzplaner constate « nicht
   *  durchgeführt », puis reconnaît son erreur). Sans cela, la note du
   *  Mitarbeiter reste punie pour une faute qui n'a pas eu lieu — et il n'a
   *  aucun moyen de le faire corriger. */
  async bewertungZuruecknehmen({ mitarbeiterId, quelle, refId }) {
    if (!mitarbeiterId || !refId) return { entfernt: 0 };
    const S = norm(await sGet(NOTATION_KEY, null));
    const bleibt = S.bewertungEreignisse.filter((e) =>
      !(e.mitarbeiterId === mitarbeiterId && e.refId === refId && (!quelle || e.quelle === quelle)));
    const entfernt = S.bewertungEreignisse.length - bleibt.length;
    if (entfernt) await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: bleibt });
    return { entfernt };
  },

  /** Événement de ponctualité déduit d'un check-in (retard en minutes). */
  async puenktlichkeitBuchen({ mitarbeiterId, minutenVerspaetung, refId }) {
    return kv.bewertungHinzufuegen({
      mitarbeiterId, quelle: "puenktlichkeit",
      delta: puenktlichkeitDelta(minutenVerspaetung),
      refTabelle: "checkins", refId: refId || null,
      notiz: `Check-in: ${(+minutenVerspaetung || 0) <= 0 ? "pünktlich" : (+minutenVerspaetung) + " Min. später"}`,
    });
  },

  // ---------- Stellungnahmen ----------
  async stellungnahmeSpeichern(s) {
    const fehler = stellungnahmeFehler(s);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(NOTATION_KEY, null));
    const felder = {
      baustelle: clean(s.baustelle), schichtRef: s.schichtRef || null,
      betreff: clean(s.betreff), text: clean(s.text) || null,
      status: s.status || "offen", verursacher: [...new Set(s.verursacher || [])],
      erstelltVon: s.erstelltVon || null,
    };
    const alt = s.id && S.stellungnahmen.find((x) => x.id === s.id);
    const neu = alt
      ? { ...alt, ...felder, updatedAt: jetzt() }
      : { id: s.id || uid(), ...felder, createdAt: jetzt(), updatedAt: jetzt() };
    let S2 = { ...S, stellungnahmen: alt ? S.stellungnahmen.map((x) => x.id === neu.id ? neu : x) : [...S.stellungnahmen, neu] };
    // Nouveaux Verursacher (par rapport à l'ancien) → événements négatifs.
    const alteV = new Set((alt && alt.verursacher) || []);
    for (const maId of neu.verursacher) {
      if (alteV.has(maId)) continue;
      const ev = verursacherEreignis(maId, neu.id);
      S2 = { ...S2, bewertungEreignisse: [...S2.bewertungEreignisse, { id: uid(), ...ev, erstelltVon: neu.erstelltVon || null, createdAt: jetzt() }] };
    }
    await sSet(NOTATION_KEY, S2);
    // AUDIT 24.07 : une Stellungnahme demandée à un Mitarbeiter ne lui était
    // signalée par RIEN — donc jamais répondue, et sa note en pâtissait sans
    // qu'il ait eu la moindre occasion de s'expliquer.
    if (!alt) {
      for (const maId of neu.verursacher) {
        try {
          await notificationsRepository.sende({
            an: "ma:" + maId, typ: "stellungnahme_offen", prioritaet: "wichtig",
            id: "stellungnahme:" + neu.id + ":" + maId,
            titel: "Stellungnahme erbeten",
            text: `${neu.betreff}${neu.baustelle ? " · " + neu.baustelle : ""}`
              + " — bitte kurz schildern, was passiert ist.",
            ziel: { tab: "antr" },
          });
        } catch (e) { console.warn("[notation] notification", e); }
      }
    }
    return neu;
  },

  async stellungnahmeStatus({ id, status }) {
    const S = norm(await sGet(NOTATION_KEY, null));
    const s = S.stellungnahmen.find((x) => x.id === id);
    if (!s) throw new Error("Stellungnahme nicht gefunden");
    const neu = { ...s, status, updatedAt: jetzt(),
      erledigtAm: status === "erledigt" ? jetzt() : null };
    await sSet(NOTATION_KEY, { ...S, stellungnahmen: S.stellungnahmen.map((x) => x.id === id ? neu : x) });
    return neu;
  },

  async stellungnahmeLoeschen(id) {
    const S = norm(await sGet(NOTATION_KEY, null));
    await sSet(NOTATION_KEY, { ...S, stellungnahmen: S.stellungnahmen.filter((x) => x.id !== id) });
    return { id };
  },
};

const _notationRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },
  async bewertungHinzufuegen(a) { return kv.bewertungHinzufuegen(a); },
  async bewertungEinmalig(a) { return kv.bewertungEinmalig(a); },
  async bewertungZuruecknehmen(a) { return kv.bewertungZuruecknehmen(a); },
  async puenktlichkeitBuchen(a) { return kv.puenktlichkeitBuchen(a); },
  async stellungnahmeSpeichern(a) { return kv.stellungnahmeSpeichern(a); },
  async stellungnahmeStatus(a) { return kv.stellungnahmeStatus(a); },
  async stellungnahmeLoeschen(id) { return kv.stellungnahmeLoeschen(id); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const notationRepository = seriellesRepository(NOTATION_KEY, _notationRepositoryRoh, { nurLesen: ["uebersicht"] });

// ============================================================
//  Seed DÉMO — 1 Stellungnahme ouverte (chantier + Verursacher → note
//  baissée) + composantes objectives (bestätigt-Quote & Pünktlichkeit) pour
//  quelques MA, afin que la « Note objective » soit visible à côté de la
//  note manuelle (★). ids MA = ceux de demoData().
// ============================================================
export function seedeDemoNotation(mitarbeiter = []) {
  const jetztIso = jetzt();
  const id = (n) => (mitarbeiter[n] && mitarbeiter[n].id) || null;
  const teddy = id(1) || "teddy-noumsi";
  const mesut = id(3) || "mesut-akbas";
  const daniel = id(0) || "daniel-hebinger";

  const ev = (mitarbeiterId, quelle, delta, notiz, ref) => ({
    id: "bw-" + quelle + "-" + mitarbeiterId, mitarbeiterId, quelle, delta,
    refTabelle: ref || null, refId: null, notiz, erstelltVon: null, createdAt: jetztIso,
  });

  // Composantes objectives (bestätigt-Quote fristgerecht + Pünktlichkeit) :
  // chaque quote %<100 se traduit par un delta négatif (100−quote réparti sur
  // les 2 composantes), pour que la note objective 0–100 reflète les quotes.
  const komp = (maId, best, pkt) => [
    ev(maId, "bestaetigungs_quote", Math.round((best - 100) / 2), `Bestätigungs-Quote ${best}%`),
    ev(maId, "puenktlichkeit", Math.round((pkt - 100) / 2), `Pünktlichkeit ${pkt}% (Check-in)`),
  ];

  const stellungnahmeId = "st-demo-kl";
  const bewertungEreignisse = [
    ...komp(daniel, 98, 96),      // ~ gut
    ...komp(teddy, 74, 68),       // ~ mittel
    ...komp(mesut, 60, 55),       // ~ schwach
    // Verursacher de la Stellungnahme ci-dessous (miroir du trigger).
    { id: "bw-st-mesut", mitarbeiterId: mesut, quelle: "stellungnahme", delta: -5,
      refTabelle: "stellungnahmen", refId: stellungnahmeId,
      notiz: "Verursacher einer Stellungnahme", erstelltVon: null, createdAt: jetztIso },
  ];

  const stellungnahmen = [
    // baustelle = un vrai nom de Kasten de la démo → le bandeau de rappel
    // apparaît à la planification de ce chantier (Wortlaut §2.6).
    { id: stellungnahmeId, baustelle: "Kaiserslautern Hbf", schichtRef: null,
      betreff: "Sicherheitsverstoß — Warnkleidung nicht getragen",
      text: "Beim Kontrollgang ohne Warnweste angetroffen; Kunde hat sich beschwert.",
      status: "offen", verursacher: [mesut], erstelltVon: "einsatzleiter",
      createdAt: jetztIso, updatedAt: jetztIso },
  ];

  sSet(NOTATION_KEY, { bewertungEreignisse, stellungnahmen });
  try { queryClient.invalidateQueries({ queryKey: ["notation"] }); } catch { /* hors React */ }
}
