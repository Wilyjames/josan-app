// ============================================================
//  Repository Statistiker — décisions de Zuordnung des Kosten +
//  Kosten propres du Statistiker (PLAN-V2 §7-P7, Wortlaut §20).
//
//  Sidecar state:statistik {
//    zuordnungen{ kostenId → { status, baustelle, ts } },  // décisions
//    eigeneKosten[]                                          // Kosten erfasst
//  }
//
//  Les Kosten qui REMONTENT (Lohn/Kraftstoff via buildGeld, kosten_positionen
//  de la Verwaltung via state:verwaltung) restent la propriété de leur
//  module ; le Statistiker n'y ajoute QUE sa décision de Zuordnung et ses
//  propres Kosten. La consolidation/rentabilité est faite par la logic à
//  l'affichage (miroir des vues serveur stats_rentabilitaet_*).
//
//  Backends (comme verwaltung/kraftstoff) :
//    'kv'     → sidecar en mémoire/localStorage — mode DÉMO = banc de recette.
//    'tables' → miroir best-effort (kosten_zuordnungen / kosten_positionen)
//               non consommé tant que la bascule tables n'est pas câblée.
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { queryClient } from "../../data/queryClient.js";
import { isoDay } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { eigeneKostenFehler, ZUORDNUNG_STATUS, KOSTEN_WIRKUNG } from "./logic.js";

export const STATISTIK_KEY = "state:statistik";

export function statistikBackend() {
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
    : "st-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// `einstellungen.kostenmodell` (Wortlaut 25.07, 26-27) : la règle de
// répartition PAR CATÉGORIE, réglée par un humain au lieu d'être écrite en dur
// à l'endroit où le coût naît. C'est un RÉGLAGE, pas une donnée métier : le
// changer ne touche à aucun montant, il change ce que l'app PROPOSE.
const LEER = { zuordnungen: {}, eigeneKosten: [], einstellungen: { kostenmodell: {} } };
const norm = (s) => ({ ...LEER, ...(s || {}), zuordnungen: (s && s.zuordnungen) || {},
  eigeneKosten: (s && s.eigeneKosten) || [],
  einstellungen: { kostenmodell: {}, ...((s && s.einstellungen) || {}) } });

// ============================================================
//  Backend KV — sidecar state:statistik
// ============================================================
const kv = {
  async uebersicht() {
    return norm(await sGet(STATISTIK_KEY, null));
  },

  // ---------- Le modèle de coûts (Wortlaut 25.07, 26-27) ----------
  /** Régler comment une CATÉGORIE de coûts agit. Une catégorie à la fois : un
   *  réglage de masse silencieux serait impossible à relire ensuite. */
  async kostenmodellSetzen({ kategorie, wirkung, akteur }) {
    if (!kategorie) throw new Error("Kategorie fehlt");
    if (!KOSTEN_WIRKUNG.includes(wirkung)) throw new Error("Unbekannte Wirkung");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const einstellungen = {
      ...S.einstellungen,
      kostenmodell: { ...(S.einstellungen.kostenmodell || {}), [kategorie]: wirkung },
      // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ».
      ...herkunftFelder(akteur),
    };
    await sSet(STATISTIK_KEY, { ...S, einstellungen });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    return einstellungen;
  },

  /** Revenir au standard de la maison pour une catégorie. */
  async kostenmodellZuruecksetzen({ kategorie, akteur }) {
    const S = norm(await sGet(STATISTIK_KEY, null));
    const kostenmodell = { ...(S.einstellungen.kostenmodell || {}) };
    delete kostenmodell[kategorie];
    const einstellungen = { ...S.einstellungen, kostenmodell, ...herkunftFelder(akteur) };
    await sSet(STATISTIK_KEY, { ...S, einstellungen });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    return einstellungen;
  },

  // ---------- Décision de Zuordnung d'un Kosten-Item ----------
  //  status : 'bestaetigt' (accepte le Vorschlag) | 'manuell' (réaffecte +
  //  baustelle) | 'abgelehnt' (refuse → pauschal) | 'vorschlag' (réinitialise).
  async zuordnungSetzen({ kostenId, status, baustelle, akteur }) {
    if (!kostenId) throw new Error("Kosten-ID fehlt");
    if (!ZUORDNUNG_STATUS.includes(status)) throw new Error("Unbekannter Zuordnungs-Status");
    if (status === "manuell" && !clean(baustelle)) throw new Error("Baustelle für manuelle Zuordnung wählen");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const zuordnungen = { ...S.zuordnungen };
    if (status === "vorschlag") {
      delete zuordnungen[kostenId]; // retour à l'état « Vorschlag offen »
    } else {
      zuordnungen[kostenId] = {
        status,
        baustelle: status === "manuell" ? clean(baustelle) : null,
        ts: new Date().toISOString(),
        ...herkunftFelder(akteur), // Wortlaut : nom + date sur TOUTE Zuordnung
      };
    }
    await sSet(STATISTIK_KEY, { ...S, zuordnungen });
    return zuordnungen[kostenId] || { status: "vorschlag" };
  },

  // ---------- Kosten propres du Statistiker (flexible, catégories libres) ----------
  async eigeneKostenSpeichern(k) {
    const fehler = eigeneKostenFehler(k);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(STATISTIK_KEY, null));
    const felder = {
      kategorie: k.kategorie,
      kategorieFrei: k.kategorie === "frei" ? clean(k.kategorieFrei) : null,
      bezeichnung: clean(k.bezeichnung) || null,
      betrag: +k.betrag,
      datum: k.datum || isoDay(new Date()),
      baustelle: clean(k.baustelle) || null,
      verteilungsregel: k.verteilungsregel || "direkt",
      // Coûts récurrents (Wortlaut 19.07) : un loyer/leasing se répète — plus
      // besoin de le re-saisir chaque période. rhythmus + fin de validité optionnelle.
      rhythmus: k.rhythmus || "einmalig",
      guelltigBis: k.guelltigBis || null,
      // Leistungszeitraum du coût (Wortlaut 19.07) : si renseigné, un coût général
      // est partagé UNIQUEMENT sur les Baustellen actives dans [von, bis].
      von: k.von || null, bis: k.bis || null,
      // Taux (Wortlaut 19.07) : montant fixe OU taux × base (€/Einsatztag, €/Einsatz).
      satzModus: k.satzModus === "satz" ? "satz" : "betrag",
      satz: k.satzModus === "satz" ? (+k.satz || 0) : null,
      einheit: k.satzModus === "satz" ? (k.einheit || "einsatztag") : null,
      // Répartition multi-Baustellen (Wortlaut 19.07) : [{ baustelle, prozent }].
      aufteilung: k.verteilungsregel === "aufteilen" && Array.isArray(k.aufteilung)
        ? k.aufteilung.filter((a) => a && clean(a.baustelle)).map((a) => ({ baustelle: clean(a.baustelle), prozent: +a.prozent || 0 }))
        : null,
      erstelltRolle: "statistiker",
      eigen: true,
    };
    const alt = k.id && S.eigeneKosten.find((x) => x.id === k.id);
    const neu = alt ? { ...alt, ...felder } : { id: k.id || uid(), ...felder, createdAt: new Date().toISOString() };
    await sSet(STATISTIK_KEY, {
      ...S,
      eigeneKosten: alt ? S.eigeneKosten.map((x) => (x.id === neu.id ? neu : x)) : [...S.eigeneKosten, neu],
    });
    return neu;
  },

  async eigeneKostenLoeschen(id) {
    const S = norm(await sGet(STATISTIK_KEY, null));
    // Retire aussi une éventuelle décision de Zuordnung liée (pas d'orphelin).
    const zuordnungen = { ...S.zuordnungen };
    delete zuordnungen[id];
    await sSet(STATISTIK_KEY, {
      ...S, zuordnungen,
      eigeneKosten: S.eigeneKosten.filter((x) => x.id !== id),
    });
    return { id };
  },
};

// ============================================================
//  Backend TABLES — miroir best-effort (le KV reste le modèle de
//  lecture jusqu'au câblage des ids uuid, comme verwaltung/kraftstoff)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}
async function rpc(fn, args) {
  try {
    const supabase = await sb();
    const { error } = await supabase.rpc(fn, args);
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[statistik] rpc " + fn, e); }
}
async function tUpsert(table, row, konflikt = "source_key") {
  try {
    const supabase = await sb();
    const { error } = await supabase.from(table).upsert(row, { onConflict: konflikt });
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[statistik] tables " + table, e); }
}

// ============================================================
//  Façade
// ============================================================
const _statistikRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },

  async zuordnungSetzen(args) {
    const r = await kv.zuordnungSetzen(args);
    if (dualSchreiben()) {
      // La vraie Zuordnung passe par les RPC serveur (kosten_zuordnung_*).
      if (args.status === "bestaetigt")
        await rpc("kosten_zuordnung_bestaetigen", { p_zuordnung: args.kostenId, p_client_request_id: uid() });
      else if (args.status === "manuell")
        await rpc("kosten_zuordnung_manuell", { p_zuordnung: args.kostenId, p_baustelle: null, p_client_request_id: uid() });
    }
    return r;
  },

  async eigeneKostenSpeichern(k) {
    const neu = await kv.eigeneKostenSpeichern(k);
    if (dualSchreiben())
      await tUpsert("kosten_positionen", {
        source_key: neu.id, kategorie: neu.kategorie, kategorie_frei: neu.kategorieFrei,
        bezeichnung: neu.bezeichnung, betrag: neu.betrag, datum: neu.datum,
        verteilungsregel: neu.verteilungsregel, erstellt_rolle: "statistiker",
      });
    return neu;
  },

  async eigeneKostenLoeschen(id) { return kv.eigeneKostenLoeschen(id); },
  // Le modèle de coûts — réglable, jamais écrit en dur (Wortlaut 25.07, 26-27).
  async kostenmodellSetzen(args) { return kv.kostenmodellSetzen(args); },
  async kostenmodellZuruecksetzen(args) { return kv.kostenmodellZuruecksetzen(args); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const statistikRepository = seriellesRepository(STATISTIK_KEY, _statistikRepositoryRoh, { nurLesen: ["uebersicht"] });

// ============================================================
//  Seed DÉMO — banc de recette. Vorschläge à traiter + décisions déjà
//  prises, cohérents avec les Kosten de la Verwaltung (state:verwaltung,
//  seedeDemoVerwaltung) et les Baustellen de demoData :
//    · kp-5 (Verpflegung « Bahnhof Bruchsal ») → Vorschlag OUVERT (ni cette
//      Baustelle ni une autre du plan → à zuordnen manuellement),
//    · kp-6 (Ausbildung Daniel, global pauschal) → déjà BESTÄTIGT (pauschal),
//    · kp-1 (Kfz-Steuer Flotte, pauschal) → réaffecté MANUELL à « Karlsruhe Gbf »
//      pour démontrer le refus du Vorschlag + Zuordnung manuelle,
//    + 1 Kosten propre du Statistiker (catégorie libre) imputée directement.
// ============================================================
export function seedeDemoStatistik(jetzt = new Date()) {
  const inTagen = (t) => isoDay(new Date(jetzt.getTime() + t * 86400000));
  const zuordnungen = {
    "kp-6": { status: "bestaetigt", baustelle: null, ts: jetzt.toISOString() },
    "kp-1": { status: "manuell", baustelle: "Karlsruhe Gbf", ts: jetzt.toISOString() },
    // kp-5 laissé sans décision → apparaît comme « Vorschlag offen » à traiter.
  };
  const eigeneKosten = [
    { id: "st-eigen-1", kategorie: "frei", kategorieFrei: "Nachunternehmer-Zuschlag",
      bezeichnung: "Fremdleistung Sicherung", betrag: 480, datum: inTagen(-6),
      baustelle: "Güterbahnhof Karlsruhe", verteilungsregel: "direkt",
      erstelltRolle: "statistiker", eigen: true, createdAt: jetzt.toISOString() },
  ];
  sSet(STATISTIK_KEY, { zuordnungen, eigeneKosten });
  try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
}
