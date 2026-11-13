// ============================================================
//  K4 · Meldung 11 — LA PORTE DU QR D'AUSGABE PAR BAUSTELLE.
//
//  `baustellenQrErzeugen` pose (ou renouvelle) le jeton d'une Baustelle dans
//  `state:material.baustellenQr`. Même file que le module (sSeriell sur
//  state:material) et même garde de domaine (`torWache("material")`) ; le
//  droit est celui de l'écriture Material (`darfSchreiben("material")`),
//  aucun rôle n'est nommé ici.
//   · CAS : `erwartet` = le jeton que l'écran montrait ("" s'il n'y en avait
//     pas). Si le magasin en porte déjà un autre, un autre clic ou un autre
//     poste l'a renouvelé : on rend l'entrée telle quelle, sans second tirage.
//   · L'ancien jeton cesse de valoir (rangé dans `alt`, refusé au scan).
//   · Le Verlauf le tient : `logEreignis` (baustellen_qr_erzeugt / _ersetzt)
//     ET une ligne dans le journal privé `audit` du module.
//  Les Ausgaben elles-mêmes passent par `materialRepository.bewegungBuchen`,
//  inchangée — une ligne de la liste, une Ausgabe.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { darfSchreiben } from "../../lib/roles.js";
import { clean } from "../../lib/format.js";
import { logEreignis, verlaufAkteur, akteurPerson } from "../../lib/verlauf.js";
import { MATERIAL_KEY, materialRepository } from "./repository.js";
import { bsQrNeu, bsQrSchluessel, bsAusgabeZeilen, bsQrTokenAusText, bsQrAufloesen, BS_QR_ERSETZT, BS_QR_UNBEKANNT, BS_QR_SCHALTER, BS_QR_AUS, bsQrErgaenzenZeilen } from "./baustellenQrLogik.js"; import { DEMO, istGlobalDemo } from "../../lib/storage.js"; import { schalterAn, readFromKarte as verwCKarte } from "../../data/backendFlag.js";   // K1-MATERIAL-FIX-2 : derrière un Schalter, Standard AUS
import { tt } from "../../i18n.js";

export const BS_QR_OHNE_RECHT = "Nur die Materialverwaltung darf einen Baustellen-QR-Code erzeugen.";
export const BS_QR_KEIN_FREIER = "Kein freier QR-Code gefunden — bitte noch einmal versuchen.";
const kurz = (t) => (t ? "…" + String(t).slice(-4) : "—");

const roh = {
  /** @rueckweg baustellenQrEntziehen — le jeton posé se retire (la Baustelle n'a plus de QR valable) ; un jeton remplacé ne revient jamais (il a pu être photographié). */
  async baustellenQrErzeugen({ baustelle, erwartet, wer = null, rolle, schreibRechte, gueltigeBaustellen } = {}) {
    if (!darfSchreiben("material", clean(rolle), schreibRechte)) throw new Error(BS_QR_OHNE_RECHT);
    const name = clean(baustelle);
    if (!name) throw new Error("Baustelle wählen");
    if (Array.isArray(gueltigeBaustellen) && !gueltigeBaustellen.some((b) => bsQrSchluessel(b) === bsQrSchluessel(name)))
      throw new Error("Diese Baustelle existiert nicht mehr in der Einsatzplanung");
    const S = (await sGet(MATERIAL_KEY, null)) || {};
    const alle = S.baustellenQr || {};
    const key = bsQrSchluessel(name);
    const jetzt = alle[key] || null;
    if (erwartet !== undefined && clean(erwartet) !== ((jetzt && jetzt.token) || "")) return jetzt;
    const mich = akteurPerson(wer) || akteurPerson(verlaufAkteur()) || clean(wer) || null;
    const neu = bsQrNeu(alle, name, { wer: mich });
    if (!neu) throw new Error(BS_QR_KEIN_FREIER);
    const aktion = jetzt && jetzt.token ? "baustellen_qr_ersetzt" : "baustellen_qr_erzeugt";
    const audit = [...(Array.isArray(S.audit) ? S.audit : []), { id: `bsqr-${neu.eintrag.erzeugtAm}-${neu.eintrag.token.slice(-4)}`,
      aktion: "material_" + aktion, baustelle: name, wer: mich, ts: neu.eintrag.erzeugtAm,
      vorher: { token: kurz(jetzt && jetzt.token) }, nachher: { token: kurz(neu.eintrag.token) } }];
    await sSet(MATERIAL_KEY, { ...S, baustellenQr: { ...alle, [key]: neu.eintrag }, audit });
    await logEreignis({ domaene: "material", aktion, akteur: mich, rolle: clean(rolle) || null, ref: name,
      vorher: jetzt && jetzt.token ? `Ausgabe-QR ${kurz(jetzt.token)}` : null,
      nachher: `Ausgabe-QR ${kurz(neu.eintrag.token)}`,
      details: { baustelle: name, ersetzt: !!(jetzt && jetzt.token) } });
    return neu.eintrag;
  },

  /** @rueckweg baustellenQrErzeugen — le chemin de retour : la Baustelle n'a plus de QR d'Ausgabe valable.
   *  Le jeton passe dans `alt` (refusé au scan, nommé « ersetzt ») ; même
   *  droit, même CAS (`erwartet`), même trace. Sans jeton : rien n'est écrit. */
  async baustellenQrEntziehen({ baustelle, erwartet, wer = null, rolle, schreibRechte } = {}) {
    if (!darfSchreiben("material", clean(rolle), schreibRechte)) throw new Error(BS_QR_OHNE_RECHT);
    const name = clean(baustelle);
    const S = (await sGet(MATERIAL_KEY, null)) || {};
    const alle = S.baustellenQr || {};
    const key = bsQrSchluessel(name);
    const jetzt = alle[key] || null;
    if (!jetzt || !jetzt.token) return jetzt;
    if (erwartet !== undefined && clean(erwartet) !== jetzt.token) return jetzt;
    const mich = akteurPerson(wer) || akteurPerson(verlaufAkteur()) || clean(wer) || null;
    const ts = new Date().toISOString();
    const eintrag = { ...jetzt, token: "", entzogenAm: ts, entzogenVon: mich, alt: [...(jetzt.alt || []), jetzt.token].slice(-50) };
    const audit = [...(Array.isArray(S.audit) ? S.audit : []), { id: `bsqr-${ts}-weg`, aktion: "material_baustellen_qr_entzogen",
      baustelle: jetzt.baustelle, wer: mich, ts, vorher: { token: kurz(jetzt.token) }, nachher: { token: "—" } }];
    await sSet(MATERIAL_KEY, { ...S, baustellenQr: { ...alle, [key]: eintrag }, audit });
    await logEreignis({ domaene: "material", aktion: "baustellen_qr_entzogen", akteur: mich, rolle: clean(rolle) || null, ref: jetzt.baustelle,
      vorher: `Ausgabe-QR ${kurz(jetzt.token)}`, nachher: "kein Ausgabe-QR", details: { baustelle: jetzt.baustelle } });
    return eintrag;
  },
};

export const baustellenQrRepository = seriellesRepository(MATERIAL_KEY, roh, { wache: torWache("material") });

/** Une Ausgabe par ligne, sur la Baustelle du QR, par la porte d'Ausgabe
 *  existante. S'arrête à la première ligne refusée et dit laquelle ; les
 *  lignes déjà écrites restent écrites (chacune est une Ausgabe complète). */
export async function baustellenAusgabeBuchen({ buchen = (a) => materialRepository.bewegungBuchen(a), inventar = [],
  zeilen: eingabe = [], baustelle, wer, empfaenger, empfaengerId = null, gueltigeBaustellen, zustand, notiz, ruf = null } = {}) {   // M1C-01 : `ruf` = la clef de CET envoi ; la porte rend la sortie déjà posée (clientRequestId, K12)
  const { zeilen, fehler } = bsAusgabeZeilen(eingabe, inventar);
  if (fehler) throw new Error(fehler);
  const gebucht = []; if (!ruf) ruf = ausgabeLotRuf(inventar);   // PR-verw-c-02 (12.11) : sans clef de l'appelant, celle de la feuille ouverte (fin du fichier)
  for (const z of zeilen) {
    try {
      gebucht.push(await buchen({ artikelId: z.artikelId, typ: "ausgabe", baustelle, menge: z.menge, wer, empfaenger,
        empfaengerId, gueltigeBaustellen, zustand, notiz, ...(ruf ? { clientRequestId: `${ruf}:${z.artikelId}` } : {}) }));
    } catch (e) {
      const a = inventar.find((x) => x && x.id === z.artikelId);
      const err = new Error(`${(a && a.name) || z.artikelId}: ${(e && e.message) || "Fehler"}`);
      err.gebucht = gebucht;
      throw err;
    }
  }
  return gebucht;
}

/** PR-verw-c-02 (11.11) — après un lot à moitié refusé, la feuille ne garde
 *  que le reste à sortir : les lignes déjà écrites (`e.gebucht`) s'ôtent de
 *  `mengen`. Pur. */
export function ohneGebuchteZeilen(mengen, gebucht) {
  const weg = new Set((Array.isArray(gebucht) ? gebucht : []).map((b) => b && b.artikelId).filter(Boolean));
  if (!weg.size) return mengen;
  return Object.fromEntries(Object.entries(mengen || {}).filter(([id]) => !weg.has(id)));
}

// ============================================================
//  HOTFIX material-ux · K1-BAU-MATUX — DIE FEHLENDEN TOKENS, SERVERSEITIG.
//  `bsQrAutoVersuch` : jede Baustelle höchstens EINMAL je Sitzung (auch wenn
//  der Aufruf fällt) — kein Wiederholen, keine Schleife, kein Leerlauf-
//  Schreiben. `baustellenQrErgaenzen` ruft die idempotente Tür
//  material_bs_qr_ergaenzen (Migration 20261101574000) ; in der Demo und
//  ohne Tür geschieht nichts (der Knopf « QR-Code erzeugen » bleibt).
// ============================================================
const BS_QR_VERSUCHT = new Set();
export function bsQrAutoVersuch(baustellen = []) {
  const neu = [];
  for (const b of baustellen || []) {
    const key = bsQrSchluessel(b);
    if (!key || BS_QR_VERSUCHT.has(key)) continue;
    BS_QR_VERSUCHT.add(key);
    neu.push(b);
  }
  return neu;
}
export function _bsQrAutoVergessen() { BS_QR_VERSUCHT.clear(); }   // Bänke

export async function baustellenQrErgaenzen(baustellen = [], { rpc = null } = {}) {
  const zeilen = bsQrErgaenzenZeilen(baustellen);
  if (!zeilen.length) return { ok: true, neu: 0 };
  let ruf = rpc;
  if (!ruf) {
    if (DEMO || istGlobalDemo()) return { ok: false, grund: "demo" };
    const m = await import("../../supabase.js");
    ruf = (name, args) => m.supabase.rpc(name, args);
  }
  const { data, error } = await ruf("material_bs_qr_ergaenzen", { p_baustellen: zeilen });
  if (error) throw Object.assign(new Error("material_bs_qr_ergaenzen : " + (error.message || error.code)), { cause: error });
  return data && typeof data === "object" ? data : { ok: false };
}

/** Les QR de Baustelle, lus dans la même requête que `useMaterial`. */
export function useBaustellenQr() {
  const q = useQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht() });
  return useMemo(() => ({
    geladen: !!q.data,
    ergaenzen: async (baustellen) => {
      const r = await baustellenQrErgaenzen(baustellen);
      if (r && r.neu > 0) queryClient.invalidateQueries({ queryKey: ["material"] });
      return r;
    },
    baustellenQr: (q.data && q.data.baustellenQr) || {},
    erzeugen: async (a) => {
      const r = await baustellenQrRepository.baustellenQrErzeugen(a);
      queryClient.invalidateQueries({ queryKey: ["material"] });
      return r;
    },
    entziehen: async (a) => {
      const r = await baustellenQrRepository.baustellenQrEntziehen(a);
      queryClient.invalidateQueries({ queryKey: ["material"] });
      return r;
    },
  }), [q.data]);
}

/** « Mein Material » : le deep-link `?mat=bs.<jeton>` (App.jsx le passe comme
 *  `openId`) et le scan d'un QR de Baustelle ouvrent la liste d'Ausgabe.
 *  `openId` rendu est nul pour un QR de Baustelle : la recherche d'article
 *  de l'écran ne le voit jamais. Un jeton remplacé ou inconnu est NOMMÉ. */
export function useBaustellenQrDeep({ openIdRoh, laedt = false, nurLesen = false, toast = null, onOpenConsumed = null, sperrwort = "" } = {}) {
  const { baustellenQr } = useBaustellenQr();
  const [bsAusgabe, setBsAusgabe] = useState(null);
  const bsDeep = bsQrTokenAusText(openIdRoh);
  const bsOeffnen = (token) => {
    if (!baustellenQrAn()) { toast && toast(tt(BS_QR_AUS), "warn"); return; }   // K1-MATERIAL-FIX-2 : Schalter AUS — on le DIT, on n'ouvre rien
    const r = bsQrAufloesen(token, baustellenQr);
    if (r.baustelle) {
      if (nurLesen) { toast && toast(tt(sperrwort), "warn"); return; }
      setBsAusgabe(r.baustelle); return;
    }
    toast && toast(tt(r.ersetzt ? BS_QR_ERSETZT : BS_QR_UNBEKANNT) + (r.ersetzt ? ` · ${r.ersetzt}` : ""), "err");
  };
  useEffect(() => {
    if (!bsDeep || laedt) return;
    let cancelled = false;
    queueMicrotask(() => { if (cancelled) return; bsOeffnen(bsDeep); onOpenConsumed && onOpenConsumed(); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bsDeep, laedt]);
  return { openId: bsDeep ? null : openIdRoh, bsAusgabe, setBsAusgabe, bsOeffnen };
}

/** K1-MATERIAL-FIX-2 : le Ausgabe-QR je Baustelle n'est visible que si le Schalter
 *  read_from["material:baustellen_qr"] vaut « an » (Standard AUS, rien n'est effacé). */
export function baustellenQrAn() { try { return schalterAn(BS_QR_SCHALTER); } catch { return false; } }

// ============================================================
//  12.11.2026 · PR-verw-c-02 (M2.smart-f1, ordre M2) — UN LOT RENVOYÉ NE
//  RESSORT PAS SES LIGNES DÉJÀ ÉCRITES. L'écran porte sa clef d'envoi (`ruf`,
//  M1C-01) ; un appelant qui n'en donne pas renvoyait le lot entier : la
//  ligne 1 déjà sortie ressortait (Leitkegel 2 mouvements, 4 dehors pour 2).
//  LA RÈGLE : la feuille ouverte, c'est son compteur local (`inventar`, lu à
//  l'ouverture). Une clef de lot naît avec lui et le suit tant qu'il vit ;
//  chaque ligne part avec `<clef>:<article>`, et la porte d'Ausgabe rend le
//  mouvement DÉJÀ posé au serveur (clientRequestId, K12) au lieu d'en écrire
//  un second : ce qui reste à sortir se lit sur l'état du serveur, pas sur
//  le compteur de la feuille.
//  INTERRUPTEUR `read_from["material.ausgabe_lot"] = "ein"` ; absent ou toute
//  autre valeur : AUS, comme hier (aucune clef ajoutée).
//  Fiche : docs/schalter/material-ausgabe-lot.md.
// ============================================================
const AUSGABE_LOT = "material.ausgabe_lot";
const lotJeFeuille = new WeakMap();
function ausgabeLotRuf(inventar) {
  let an;
  try { const k = verwCKarte(); an = !!k && k[AUSGABE_LOT] === "ein"; } catch { an = false; }
  if (!an || !inventar || typeof inventar !== "object") return null;
  let ruf = lotJeFeuille.get(inventar);
  if (!ruf) { ruf = `bslot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; lotJeFeuille.set(inventar, ruf); }
  return ruf;
}
