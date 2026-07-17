// ============================================================
//  Repository Kraftstoff — point de passage unique des Anfragen
//  du Mitarbeiter (PLAN-V2 §2.3 / §7 P3, cahier §1/§15).
//
//  Interface : uebersicht(maId) / einreichen(anfrage) /
//              belegEinreichen({...}) / fahrzeuge()
//
//  Backends :
//    'kv'     → sidecar state:fuelreq — le tableau Kraftstoff v1
//               (state:fuelwk) n'est JAMAIS touché ici : la vue
//               Dispo historique continue de fonctionner telle
//               quelle, les nouveautés v2 vivent À CÔTÉ.
//               Fuhrpark : state:fuhrpark (sidecar, embryon P3).
//    'tables' → RPCs P3 (kraftstoff_anfrage_einreichen,
//               tankbeleg_einreichen) appelées EN PLUS du sidecar
//               KV : le KV reste le modèle de lecture tant que le
//               mapping schicht_id ↔ Einsatz v1 n'est pas câblé.
//  Mode DÉMO : backend 'kv' sur la mémoire (sGet/sSet gèrent MEM) —
//  le banc de recette exerce EXACTEMENT le code de prod, seedé par
//  seedeDemoKraftstoff() : 3 Anfragen (eingereicht / angenommen /
//  abgelehnt), 1 transaction au Beleg manquant, saldo −12,40 €.
// ============================================================
import { sGet, sSet, DEMO } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { packWeek } from "../../lib/woche.js";
import { rund2, belegDifferenz, saldoAus } from "./logic.js";

export const FUELREQ_KEY = "state:fuelreq";    // sidecar v2 (jamais state:fuelwk)
export const FUHRPARK_KEY = "state:fuhrpark";  // Fuhrpark embryonnaire (P3)

export function kraftstoffBackend() {
  if (DEMO) return "kv"; // démo = adapter kv sur la mémoire (recette réelle)
  try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("v2:read_from") === "tables")
      return "tables";
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "kf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const LEER = { anfragen: [], transaktionen: [], belege: [], bewegungen: [] };
const norm = (s) => ({ ...LEER, ...(s || {}) });

// ============================================================
//  Backend KV — sidecar state:fuelreq (source de lecture partout)
// ============================================================
const kv = {
  /** Tout ce que voit le MA : SES anfragen (jointes transaction + beleg),
   *  son saldo (dérivé des bewegungen — invariant §2.3) et l'historique. */
  async uebersicht(maId) {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const txVon = new Map(S.transaktionen.map((t) => [t.anfrageId, t]));
    const belegVon = new Map(S.belege.map((b) => [b.transaktionId, b]));
    const anfragen = S.anfragen
      .filter((a) => a.maId === maId)
      .map((a) => {
        const transaktion = txVon.get(a.id) || null;
        return { ...a, transaktion, beleg: transaktion ? belegVon.get(transaktion.id) || null : null };
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const bewegungen = S.bewegungen
      .filter((b) => b.maId === maId)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return { anfragen, bewegungen, saldo: saldoAus(bewegungen) };
  },

  /** Le MA soumet — statut 'eingereicht', les montants restent des Vorschläge. */
  async einreichen(anfrage) {
    const S = norm(await sGet(FUELREQ_KEY, null));
    // Idempotence (rejeu outbox/offline) : même clientRequestId → rien de ré-appliqué.
    if (anfrage.clientRequestId &&
        S.anfragen.some((a) => a.clientRequestId === anfrage.clientRequestId))
      return S.anfragen.find((a) => a.clientRequestId === anfrage.clientRequestId);
    const neu = {
      id: uid(), status: "eingereicht",
      createdAt: new Date().toISOString(),
      ...anfrage,
      betragVorschlag: anfrage.betragVorschlag == null ? null : rund2(anfrage.betragVorschlag),
      betragFreigegeben: null,
    };
    await sSet(FUELREQ_KEY, { ...S, anfragen: [...S.anfragen, neu] });
    return neu;
  },

  /** Upload du Tankbeleg par le MA (cahier §15) : la SAISIE du MA fait foi,
   *  l'OCR n'est stocké que comme Vorschlag ; Beleg < gesendet → bewegung
   *  négative (dette) sur le konto — miroir exact de la RPC serveur. */
  async belegEinreichen({ maId, transaktionId, dateiId, belegBetrag, ocrBetrag }) {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const tx = S.transaktionen.find((t) => t.id === transaktionId);
    if (!tx) throw new Error("Transaktion nicht gefunden");
    const alt = S.belege.find((b) => b.transaktionId === transaktionId);
    if (alt && alt.status !== "fehlt") throw new Error("Tankbeleg bereits eingereicht");
    const jetzt = new Date().toISOString();
    const diff = belegDifferenz(belegBetrag, tx.betrag);
    const beleg = {
      id: alt ? alt.id : uid(), transaktionId,
      dateiId: dateiId || null,
      belegBetrag: rund2(belegBetrag), betragGesendet: tx.betrag,
      ocrBetrag: ocrBetrag == null ? null : rund2(ocrBetrag),
      ocrStatus: ocrBetrag == null ? null : "vorschlag",
      status: "eingereicht", createdAt: jetzt,
    };
    const bewegungen = diff < 0
      ? [...S.bewegungen, { id: uid(), maId, betrag: diff, grund: "tankbeleg_differenz",
          refId: beleg.id, notiz: null, createdAt: jetzt }]
      : S.bewegungen;
    await sSet(FUELREQ_KEY, {
      ...S,
      belege: [...S.belege.filter((b) => b.transaktionId !== transaktionId), beleg],
      anfragen: S.anfragen.map((a) => a.id === tx.anfrageId ? { ...a, status: "beleg_erhalten" } : a),
      bewegungen,
    });
    return { beleg, differenz: diff };
  },

  /** Fuhrpark (embryon P3) : liste des véhicules pour l'étape ④. */
  async fahrzeuge() {
    return await sGet(FUHRPARK_KEY, []);
  },
};

// ============================================================
//  Backend TABLES — RPCs P3 (best-effort en plus du sidecar KV)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

async function rpcEinreichen(anfrage) {
  const supabase = await sb();
  const payload = {
    schicht_id: anfrage.schichtUuid || null, // mapping v1↔uuid câblé avec la bascule tables
    besonderheit_grund: anfrage.besonderheitGrund || null,
    fahrzeug_id: anfrage.fahrzeugUuid || null,
    fahrzeug_typ: anfrage.fahrzeugTyp || "auto",
    start_adresse: anfrage.startAdresse || null,
    endpunkte: anfrage.zielAdresse ? [anfrage.zielAdresse] : [],
    hin_rueck: anfrage.hinRueck !== false,
    km_einfach: anfrage.kmEinfach == null ? null : anfrage.kmEinfach,
    umwege: (anfrage.umwege || []).map((u) => ({ adresse: u.adresse, grund: u.grund, km: u.km == null ? null : u.km })),
  };
  const { data, error } = await supabase.rpc("kraftstoff_anfrage_einreichen",
    { p_payload: payload, p_request_id: anfrage.clientRequestId || uid() });
  if (error) throw new Error("kraftstoff_anfrage_einreichen: " + error.message);
  return data;
}

async function rpcBeleg({ transaktionUuid, dateiUuid, belegBetrag, ocrBetrag, requestId }) {
  if (!transaktionUuid) {
    console.warn("[kraftstoff] RPC tankbeleg_einreichen übersprungen — transaktion_uuid fehlt (Mapping kommt mit der Bascule tables)");
    return null;
  }
  const supabase = await sb();
  const { data, error } = await supabase.rpc("tankbeleg_einreichen", {
    p_transaktion_id: transaktionUuid, p_datei_id: dateiUuid || null,
    p_beleg_betrag: belegBetrag, p_ocr_betrag: ocrBetrag == null ? null : ocrBetrag,
    p_request_id: requestId || uid(),
  });
  if (error) throw new Error("tankbeleg_einreichen: " + error.message);
  return data;
}

async function tablesFahrzeuge() {
  const supabase = await sb();
  const { data, error } = await supabase.from("fahrzeuge")
    .select("id,kennzeichen,typ,verbrauch_l_100km,status,aktueller_mitarbeiter_id")
    .neq("status", "ausgemustert").order("kennzeichen");
  if (error) throw new Error("fahrzeuge: " + error.message);
  return (data || []).map((f) => ({
    id: f.id, kennzeichen: f.kennzeichen, typ: f.typ,
    verbrauch: f.verbrauch_l_100km, status: f.status,
    mitarbeiterUuid: f.aktueller_mitarbeiter_id,
  }));
}

// ============================================================
//  Façade
// ============================================================
export const kraftstoffRepository = {
  async uebersicht(maId) { return kv.uebersicht(maId); },

  /** 'tables' : RPC en plus (best-effort) — le sidecar KV reste le modèle
   *  de lecture jusqu'au câblage des ids (comme bestaetigung en P2). */
  async einreichen(anfrage) {
    const voll = { clientRequestId: uid(), ...anfrage };
    if (kraftstoffBackend() === "tables")
      await rpcEinreichen(voll).catch((e) => console.error("[kraftstoff] RPC", e));
    return kv.einreichen(voll);
  },

  async belegEinreichen(args) {
    if (kraftstoffBackend() === "tables")
      await rpcBeleg({
        transaktionUuid: args.transaktionUuid, dateiUuid: args.dateiUuid,
        belegBetrag: args.belegBetrag, ocrBetrag: args.ocrBetrag,
      }).catch((e) => console.error("[kraftstoff] RPC", e));
    return kv.belegEinreichen(args);
  },

  async fahrzeuge() {
    if (kraftstoffBackend() === "tables") {
      try { return await tablesFahrzeuge(); }
      catch (e) { console.error("[kraftstoff] fahrzeuge", e); }
    }
    return kv.fahrzeuge();
  },
};

// ============================================================
//  Seed DÉMO — recette réaliste pour le MA principal de la démo
//  (Daniel Hebinger) : les 3 statuts visibles + le cycle Beleg.
//    a1 eingereicht  → chip orange, « wird geprüft »
//    a2 angenommen   → chip verte, Vorschlag 24,80 € / freigegeben 24,00 €,
//                      transaction 24,00 € SANS Beleg → badge rouge
//                      « Tankbeleg fehlt » + upload (photo + OCR Vorschlag)
//    a3 abgelehnt    → chip rouge + motif du gestionnaire
//    saldo −12,40 €  → bewegung tankbeleg_differenz d'un cycle passé
//  Seed aussi : Fuhrpark (3 véhicules, 1 zugeordnet) et les clés
//  plan:index / plan:week:* en mémoire — le Stepper liste les
//  Schichten via le repository planung (le vrai code path).
// ============================================================
export function seedeDemoKraftstoff(weeks, jetzt = new Date()) {
  const vor = (h) => new Date(jetzt.getTime() - h * 3600000).toISOString();
  const maId = "daniel-hebinger";
  const woche = (weeks || [])[weeks && weeks.length > 1 ? 1 : 0] || null;

  // Le repository planung lit plan:index/plan:week:* — en démo, MEM (sSet no-op réseau).
  if (weeks && weeks.length) {
    sSet("plan:index", weeks.map((w) => w.tag));
    for (const w of weeks) sSet("plan:week:" + w.tag, packWeek(w));
  }

  sSet(FUHRPARK_KEY, [
    { id: "fz-caddy", kennzeichen: "GG-JS 214", name: "VW Caddy", typ: "auto", verbrauch: 7.5, mitarbeiterId: maId },
    { id: "fz-crafter", kennzeichen: "GG-JS 88", name: "VW Crafter (Bus)", typ: "bus", verbrauch: 12.5, mitarbeiterId: null },
    { id: "fz-corsa", kennzeichen: "GG-JS 305", name: "Opel Corsa", typ: "auto", verbrauch: 6.8, mitarbeiterId: null },
  ]);

  const schichtInfo = woche
    ? { baustelle: "Kaiserslautern Hbf", tagLabel: "Montag", uhrzeit: "07:00-19:00" }
    : null;

  const a1 = { id: "kfa-demo-1", maId, name: "Daniel Hebinger",
    schichtId: woche ? woche.tag + "_0_0_0" : null, schichtInfo,
    besonderheit: !woche, besonderheitGrund: woche ? null : "Materialfahrt (Demo)",
    fahrzeugId: "fz-caddy", fahrzeugTyp: "auto",
    startAdresse: "Alzeyer Str. 113, Flörsheim-Dalsheim",
    zielAdresse: "Hauptbahnhof Kaiserslautern", hinRueck: true,
    umwege: [{ adresse: "Lager Rodgau", grund: "Sicherungsmaterial abholen", km: 9.4 }],
    kmEinfach: 78.2, kmBerechnet: 165.8, betragVorschlag: 24.87, betragFreigegeben: null,
    status: "eingereicht", createdAt: vor(3), clientRequestId: "demo-kf-1" };

  const a2 = { id: "kfa-demo-2", maId, name: "Daniel Hebinger",
    schichtId: null, schichtInfo: null,
    besonderheit: true, besonderheitGrund: "Material vom Lager zur Baustelle Wörth bringen",
    fahrzeugId: "fz-caddy", fahrzeugTyp: "auto",
    startAdresse: "Alzeyer Str. 113, Flörsheim-Dalsheim",
    zielAdresse: "Hafenbahn Wörth", hinRueck: true, umwege: [],
    kmEinfach: 82.7, kmBerechnet: 165.4, betragVorschlag: 24.8, betragFreigegeben: 24,
    status: "angenommen", bearbeitungNotiz: "Materialfahrt Wörth — freigegeben (Demo)",
    createdAt: vor(26), clientRequestId: "demo-kf-2" };

  const a3 = { id: "kfa-demo-3", maId, name: "Daniel Hebinger",
    schichtId: null, schichtInfo: null,
    besonderheit: true, besonderheitGrund: "Privatfahrt zum Steuerberater",
    fahrzeugId: null, fahrzeugTyp: "auto",
    startAdresse: "Alzeyer Str. 113, Flörsheim-Dalsheim",
    zielAdresse: "Mainz Innenstadt", hinRueck: true, umwege: [],
    kmEinfach: 34.1, kmBerechnet: 68.2, betragVorschlag: 10.23, betragFreigegeben: null,
    status: "abgelehnt", ablehnungsgrund: "Privatfahrten werden nicht erstattet.",
    createdAt: vor(50), clientRequestId: "demo-kf-3" };

  const tx = { id: "kft-demo-2", anfrageId: a2.id, betrag: 24, gesendetAm: vor(25) };
  const beleg = { id: "kfb-demo-2", transaktionId: tx.id, dateiId: null,
    belegBetrag: null, betragGesendet: 24, ocrBetrag: null, ocrStatus: null,
    status: "fehlt", createdAt: vor(25) };

  // Saldo −12,40 € : différence d'un Tankbeleg passé (18,60 € < 31,00 €).
  const bewegung = { id: "kfw-demo-1", maId, betrag: -12.4, grund: "tankbeleg_differenz",
    refId: "kfb-demo-alt", notiz: "Beleg 18,60 € < gesendet 31,00 €", createdAt: vor(7 * 24) };

  sSet(FUELREQ_KEY, {
    anfragen: [a1, a2, a3],
    transaktionen: [tx],
    belege: [beleg],
    bewegungen: [bewegung],
  });

  try {
    queryClient.invalidateQueries({ queryKey: ["kraftstoff"] });
  } catch { /* hors React */ }
}
