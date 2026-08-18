// ============================================================
//  Repository dateien (P6, PLAN-V2 §2.9). Deux sidecars NEUFS, jamais les
//  clés v1 :
//    · state:dateien_status  — suivi du cycle de vie par fichier
//                              { [dateiId]: { status, ts, bearbeiter } }.
//    · state:baustellenfotos — photos de chantier par Baustellenkasten
//                              { [baustelleKey]: [{ id, fileId, name, note, ts, von }] }.
//
//  Backend 'kv' (défaut + démo en mémoire) ; le backend 'tables' (dateien.status
//  + Storage) arrivera avec la bascule read_from=tables — même façade.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { demoPreviewDataUrl } from "../../lib/files.js";
import { queryClient } from "../../data/queryClient.js";

export const DATEIEN_STATUS_KEY = "state:dateien_status";
export const BAUSTELLENFOTOS_KEY = "state:baustellenfotos";
export const STATUS_QK = ["dateien", "status"];
export const FOTOS_QK = ["dateien", "fotos"];

// n°250 — LES DEUX RACINES SONT ÉCRITES EN TOUTES LETTRES ICI. Le garde-fou
// `interaktion.invalidation-clefs` LIT les sources : une clé passée par
// variable lui est invisible, et l'écran attendrait alors les 15 s du balayage
// aveugle sans que rien ne le dise (n°39 : « immédiatement »). Depuis que le
// Datencenter délègue son écriture ici, ce fichier est le SEUL endroit qui
// invalide `["dateien", …]` — donc le seul où le littéral peut vivre.
// `STATUS_QK`/`FOTOS_QK` restent la forme lue par les hooks ; le banc n250 ⑯
// vérifie que les deux formes ne divergent jamais.
function invalidateStatus() {
  try { queryClient.invalidateQueries({ queryKey: ["dateien", "status"] }); } catch { /* hors React */ }
}
function invalidateFotos() {
  try { queryClient.invalidateQueries({ queryKey: ["dateien", "fotos"] }); } catch { /* hors React */ }
}

const _dateienRepositoryRoh = {
  // ---- Suivi de statut (overlay) ----
  async statusList() { return sGet(DATEIEN_STATUS_KEY, {}); },

  /** Fixe le statut de suivi d'un fichier (neu/in_bearbeitung/bearbeitet/
   *  archiviert/geloescht). Idempotent, borné à l'overlay — ne touche PAS le
   *  binaire ni la source (« löschen » = soft-delete réversible). */
  async statusSetzen(dateiId, status, bearbeiter = "") {
    if (!dateiId || !status) return;
    const S = await sGet(DATEIEN_STATUS_KEY, {});
    const neu = { ...S, [dateiId]: { status, ts: new Date().toISOString(), bearbeiter } };
    await sSet(DATEIEN_STATUS_KEY, neu);
    invalidateStatus();
    return neu;
  },

  /** Restaure un fichier soft-deleted / archivé → « neu ». */
  async wiederherstellen(dateiId, bearbeiter = "") {
    return this.statusSetzen(dateiId, "neu", bearbeiter);
  },

  // ---- Photos de chantier ----
  async fotosList() { return sGet(BAUSTELLENFOTOS_KEY, {}); },

  async fotoHinzufuegen(baustelleKey, foto) {
    if (!baustelleKey || !foto || !foto.fileId) return;
    const S = await sGet(BAUSTELLENFOTOS_KEY, {});
    const liste = [...(S[baustelleKey] || []), {
      id: foto.id || ("foto-" + Math.random().toString(36).slice(2, 9)),
      fileId: foto.fileId, name: foto.name || "Foto", note: foto.note || "",
      von: foto.von || "", ts: foto.ts || new Date().toISOString(),
    }];
    const neu = { ...S, [baustelleKey]: liste };
    await sSet(BAUSTELLENFOTOS_KEY, neu);
    invalidateFotos();
    return neu;
  },

  async fotoLoeschen(baustelleKey, fotoId) {
    const S = await sGet(BAUSTELLENFOTOS_KEY, {});
    const liste = (S[baustelleKey] || []).filter((f) => f.id !== fotoId);
    const neu = { ...S, [baustelleKey]: liste };
    await sSet(BAUSTELLENFOTOS_KEY, neu);
    invalidateFotos();
    return neu;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const dateienRepository = seriellesRepository(DATEIEN_STATUS_KEY, _dateienRepositoryRoh, { nurLesen: ["statusList", "fotosList"] });

// ============================================================
//  Seed DÉMO — remplit l'Eingang de plusieurs domaines et le Postfach d'une
//  Baustelle (photos). Idempotent (flag `demo` / clés stables). Les fichiers
//  LN & Tankbelege sont déjà seedés par leurs modules (ln, kraftstoff) ; ici
//  on ajoute les Baustellen-Fotos + quelques statuts de suivi pour montrer le
//  cycle neu → in_bearbeitung → bearbeitet.
//
//  `weeks` : les semaines de la démo (data.weeks) — on accroche les photos à
//  la 2ᵉ semaine (celle ouverte par défaut), bloc 0 (Kaiserslautern Hbf), qui
//  porte déjà un LN akzeptiert avec fichier (LN+RE) → Postfach « rempli ».
// ============================================================
async function seedFile(id, name, label = name, untertitel = "Baustellen-Foto", art = "foto") {
  const cur = await sGet("file:" + id, null);
  // Met aussi à niveau les anciens fichiers de démo invisibles (1×1 px).
  if (cur && String(cur.data || "").length > 500) return;
  await sSet("file:" + id, { name, type: "image/svg+xml", data: demoPreviewDataUrl(label, untertitel, art) });
}

export async function seedeDemoDateien(weeks = []) {
  // Krankmeldung (AU) de la démo — le binaire référencé par l'antrag demo2
  // (state:antraege, fileId=au-demo-mesut) → Eingang de la Verwaltung.
  await seedFile("au-demo-mesut", "AU_Mesut_Akbas.pdf", "Arbeitsunfähigkeitsbescheinigung", "Mitarbeiter-Dokument", "dokument");
  if (!weeks || !weeks.length) return;
  const w = weeks[weeks.length > 1 ? 1 : 0]; // 2ᵉ semaine (ouverte par défaut)
  if (!w || !w.tag) return;
  const baustelleKey = `${w.tag}|0`; // bloc 0 = Kaiserslautern Hbf (LN akzeptiert)

  // 1) Baustellen-Fotos du dossier (Postfach « rempli »).
  const fotos = await sGet(BAUSTELLENFOTOS_KEY, {});
  if (!(fotos[baustelleKey] || []).some((f) => f.demo)) {
    await seedFile("foto-demo-1", "Baustelle_Gleis_vorher.jpg", "Gleisbereich (vorher)");
    await seedFile("foto-demo-2", "Absperrung_montiert.jpg", "Absperrung montiert");
    await seedFile("foto-demo-3", "Materiallieferung.jpg", "Materiallieferung");
    const liste = [
      { id: "foto-demo-1", fileId: "foto-demo-1", name: "Gleisbereich (vorher)", note: "Zustand bei Ankunft", von: "Daniel Hebinger", ts: new Date(Date.now() - 3 * 3600000).toISOString(), demo: true },
      { id: "foto-demo-2", fileId: "foto-demo-2", name: "Absperrung montiert", note: "Sicherung Ostseite", von: "Teddy Noumsi", ts: new Date(Date.now() - 2 * 3600000).toISOString(), demo: true },
      { id: "foto-demo-3", fileId: "foto-demo-3", name: "Materiallieferung", note: "Anlieferung 07:30", von: "Daniel Hebinger", ts: new Date(Date.now() - 1 * 3600000).toISOString(), demo: true },
    ];
    await sSet(BAUSTELLENFOTOS_KEY, { ...fotos, [baustelleKey]: [...(fotos[baustelleKey] || []), ...liste] });
    invalidateFotos();
  }

  // 2) Statuts de suivi : montrer les 3 états dans l'Eingang.
  //    · le Tankbeleg de démo (seedé par kraftstoff) → in_bearbeitung
  //    · le LN akzeptiert avec fichier → bearbeitet (déjà dérivé, on l'ancre)
  const status = await sGet(DATEIEN_STATUS_KEY, {});
  if (!status.__demo) {
    const fuelreq = await sGet("state:fuelreq", null);
    const belegMitDatei = ((fuelreq && fuelreq.belege) || []).find((b) => b && b.dateiId);
    const neu = { ...status, __demo: true };
    if (belegMitDatei) neu["tankbeleg:" + belegMitDatei.id] = { status: "in_bearbeitung", ts: new Date().toISOString(), bearbeiter: "Kraftstoff" };
    neu["foto:foto-demo-1"] = { status: "bearbeitet", ts: new Date().toISOString(), bearbeiter: "Einsatzleitung" };
    await sSet(DATEIEN_STATUS_KEY, neu);
    invalidateStatus();
  }
}
