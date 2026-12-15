// ============================================================
//  Repository Leistungsnachweis — point de passage des dépôts du
//  Sakra (PLAN-V2 §2.4 / §7 P4, cahier §12).
//
//  Interface : list() / einreichen({...}) / entfernen({...})
//
//  Backends :
//    'kv'     → extension RÉTROCOMPATIBLE de state:ln : mêmes clés
//               `${tag}|${bi}|${d}`, même rec v1 (st:'hochgeladen', fileId…).
//               Le LNView v1 et la vue MA v1 relisent ces recs à l'identique.
//    'tables' → RPC P4 ln_einreichen appelée EN PLUS (best-effort tant que le
//               mapping clé KV ↔ ln_id n'est pas câblé — même approche que la
//               Bestätigung P2/P3) ; le KV reste le modèle de lecture.
//  Mode DÉMO : backend 'kv' sur la mémoire (sGet/sSet gèrent MEM) — le banc de
//  recette exerce EXACTEMENT le code de prod, seedé par seedeDemoLn().
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js"; /* 23.10.2026 · Wortlaut « uniquement et exclusivement en pdf » : la porte ne CROIT aucun champ de l'appelant, elle relit les octets ranges */ import { nurPdfAblagePruefen } from "../../lib/dokument/nurPdf.js";
import { torWache } from "../../lib/torwache.js";
import { backendFuer } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { isSakraFn } from "../../lib/lohn.js";
import { slug } from "../../lib/format.js";
import { demoPreviewDataUrl } from "../../lib/files.js";
import { lnLohnMonatZu, lnLohnWirkungText } from "./lnMonatSperre.js"; // R3.5.1 L-B1 : le Lohnmonat clos se note, il ne refuse plus
import { notificationsRepository } from "../notifications/repository.js";
// 03.09.2026 — banc SPUR (A10) : `entfernen` retirait un Leistungsnachweis
// déposé sans une ligne au journal universel. Le module n'appelait pas encore
// lib/verlauf.js ; il le fait maintenant, comme koordination et material.
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
// S161-4 : le mois d'une cle de LN — le JOUR depose, annee comprise.
import { sakraSchichten, lnMonatAusKey, LN_AKZEPTIERT_ST } from "./logic.js"; import { lnAnforderungSchliessen } from "./anforderungSchliessen.js";   // REV-LN 1111 · n° 15

/** Trace best-effort : un journal muet ne fait jamais échouer l'action. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "ln", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[ln] Verlauf", err); }
}

export const LN_KEY = "state:ln"; // clé v1 — lue/écrite à l'identique

export function lnBackend() {
  if (DEMO) return "kv"; // démo = adapter kv sur la mémoire (recette réelle)
  return backendFuer("ln"); // levier local OU d'équipe (System-Health)
}

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

// ============================================================
//  Backend KV (state:ln — format v1 strict)
// ============================================================
export const LN_SCHON_AKZEPTIERT = "Bereits akzeptiert — dieser Leistungsnachweis kann nicht mehr ersetzt werden";

const kv = {
  async list() { return sGet(LN_KEY, {}); },

  /** Dépôt (ou correction après rejet) : écrit le rec v1 'hochgeladen'. Écrase
   *  un éventuel rec 'abgelehnt' → « Korrigieren & neu hochladen » (Wortlaut).
   *  `quelle` marque la source (a='sakra' par défaut, b='mitarbeiter').
   *  Wortlaut 57 (04.08) : « le sakra doit pouvoir upload plusieus pdf pour un
   *  leistungsnachweise » — `dateien` porte TOUS les fichiers ; fileId/fname
   *  restent le premier (rétrocompat v1 : tous les anciens lecteurs vivent). */
  async einreichen({ key, fileId, fname, wer, quelle, dateien = null, zeitraum = null, baustelle = "" }) {
    const ln = await sGet(LN_KEY, {});
    // 17.09.2026 (Gate Sweep ④) — UN MOIS CLOS NE REÇOIT PLUS DE NACHWEIS. Le
    // mois se lit dans la clé du Kasten (`01.09-07.09.26|2|3` : le lundi de la
    // semaine). Déposer une preuve après la clôture, c'est proposer de
    // refacturer un mois dont les chiffres sont arrêtés — et personne ne le
    // verrait. La date illisible ne refuse jamais : l'absence de donnée n'est
    // pas une preuve de faute.
    // 16.10.2026 (BUGS-947 S161-4) — ET LA CLE SE LIT JUSTE. La regex prenait
    // le MOIS du lundi (`wo[2]`) et l'ANNEE de la fin de semaine (`wo[3]`) :
    // pour `29.12-04.01.27` elle demandait « 2027-12 » au lieu de
    // « 2026-12 », et un Nachweis entrait dans un decembre deja cloture —
    // une fois par an, la semaine a cheval. Et sur une semaine a cheval sur
    // deux MOIS, elle jugeait toujours le mois du lundi, quel que soit le
    // jour depose : le 1er octobre etait refuse parce que septembre etait
    // clos. Le mois d'un Nachweis est celui du JOUR qu'il prouve :
    // `lnMonatAusKey` (logic.js) le calcule par `montagVonWeekTag` + l'index
    // du jour — la seule regle de calendrier de la maison.
    // 28.10.2026 · R3.5.1 L-B1 — INHABER-ENTSCHEID 28.10 11:40Z (Wortlaut) :
    // « on doit toujours pouvoir envoyer les Leistungsnachweise à tout moment
    // … mais un Lohn fermé est fermé ». Le refus d'ici est RETIRÉ : le LN ne
    // fait pas le Lohn (la clôture `monatsabschluss` n'est pas écrite ici). Le
    // mois clos se NOTE au Verlauf (`details.nachAbschluss`) et se dit à
    // l'écran (« Lohnmonat MM/JJJJ geschlossen — keine Lohnwirkung »).
    const lohnMonatZu = await lnLohnMonatZu([lnMonatAusKey(key)]);
    const alt = ln[key] || null;
    // R3.3 — EIN AKZEPTIERTER NACHWEIS WIRD NICHT ÜBERSCHRIEBEN. Der Sakra sah
    // noch « eingereicht », das LN-Management akzeptierte, der Sakra lud « neu »
    // hoch : der Rec fiel auf « hochgeladen » zurück, der Haken im Plan blieb —
    // Tagesansicht und Box widersprachen sich. `entfernen` sperrte das schon.
    if (alt && LN_AKZEPTIERT_ST.includes(alt.st)) throw new Error(LN_SCHON_AKZEPTIERT);
    const alle = Array.isArray(dateien) && dateien.length
      ? dateien.filter((d) => d && d.fileId).map((d) => ({ fileId: d.fileId, fname: d.fname || "" }))
      : (fileId ? [{ fileId, fname: fname || "" }] : []);
    // ------------------------------------------------------------
    // 03.09.2026 — BATTERIE V10 R02, axe A5 (les bords) · Wortlaut (61)
    // « LN : PAS DE VORSCHLAG SANS UPLOAD ».
    //
    // MESURÉ AU BANC : `einreichen` acceptait un dépôt SANS AUCUN fichier
    // (`dateien: []`, `fileId: null`). Il écrivait alors un rec
    // `st:'hochgeladen'` avec `fileId: null` — donc `mapStatus` → `eingereicht`
    // des DEUX côtés : la journée cessait d'être réclamée au Sakra, la cloche
    // partait au LN-Management, et le contrôleur recevait un Nachweis qu'il
    // n'a rien pour ouvrir. Un Leistungsnachweis EST son justificatif : sans
    // binaire il n'existe pas (entrée 110, le gros Warnung).
    //
    // L'écran garde déjà la porte (`SakraLnBereich.jsx` : `if (!fs.length)
    // return`), mais la garde était à l'écran SEUL — la porte du magasin, elle,
    // disait oui. Elle dit non maintenant, et sans rien écraser : un dépôt vide
    // ne détruit pas le Nachweis déjà en place.
    // ------------------------------------------------------------
    if (!alle.length) return { rec: alt, ln, verweigert: true }; await nurPdfAblagePruefen(alle, (id) => sGet("file:" + id, null)); /* 23.10.2026 · Wortlaut « uniquement et exclusivement en pdf » — L'ETAGE QU'ON NE CONTOURNE PAS : un `accept` se contourne par glisser-deposer, et un appel direct a cette porte n'a pas de `File` a montrer. La porte ne demande donc RIEN a son appelant : elle relit les octets qui viennent d'etre ranges, et `%PDF-` tranche. Un `fileId` introuvable n'y recoit pas ce refus — l'absence de fichier est le defaut juste au-dessus, et juger un fichier qu'on n'a pas lu serait accuser a tort. Le pourquoi au long : l'en-tete de lib/dokument/nurPdf.js. */
    const rec = {
      // ------------------------------------------------------------
      //  Test final 10.08 · S-085 — LA CORRECTION EFFAÇAIT LE COMPTE DES
      //  REFUS QU'ELLE RÉPONDAIT.
      //
      //  `ablehnen` compte : `anzahl = (rec.anzahlAblehnungen || 0) + 1`, et
      //  escalade au Teamleiter à partir de 2. Mais ce dépôt-ci reconstruit
      //  le rec DE ZÉRO — le compteur repartait donc à 0 à chaque
      //  correction, et le deuxième refus se croyait le premier.
      //
      //  Mesuré en production : deux refus successifs sur le MÊME
      //  Leistungsnachweis (FINALTEST-BAU-001, Sakra FINALTEST-MA-02),
      //  cloche du Teamleiter — aucune escalade, ni la première fois ni la
      //  seconde. Le seuil du §S-085 était inatteignable par construction :
      //  pour être refusé deux fois, il faut avoir été redéposé entre les
      //  deux, et c'est précisément ce geste qui remettait le compte à zéro.
      //
      //  Le nombre de refus est de l'HISTOIRE : il survit au dépôt suivant.
      //  Le motif et la note, eux, ne survivent pas — ils décrivaient le
      //  fichier d'avant, celui-ci n'a pas encore été jugé.
      // ------------------------------------------------------------
      ...(alt && +alt.anzahlAblehnungen > 0 ? { anzahlAblehnungen: +alt.anzahlAblehnungen } : {}),
      st: "hochgeladen",
      quelle: quelle || "sakra",
      fileId: (alle[0] && alle[0].fileId) || null,
      fname: (alle[0] && alle[0].fname) || "",
      ...(alle.length > 1 ? { dateien: alle } : {}),
      // n°61 (04.08) : « le sakra upload un LN met le zeitraum » — la période
      // couverte par CE Nachweis ; à l'acceptation, le haken couvre tout.
      ...(zeitraum && zeitraum.von && zeitraum.bis
        ? { zeitraum: { von: String(zeitraum.von), bis: String(zeitraum.bis) } } : {}),
      // 03.09.2026 — A10 : le Nachweis nomme le chantier POUR LEQUEL il a été
      // déposé. La clé v1 est positionnelle (`semaine|bloc|jour`) : si un autre
      // chantier reprend le même index de bloc, ce nom est le seul témoin que
      // le justificatif ne parle pas de lui. `lnManagementListe` lève alors le
      // drapeau `verdachtFalschZugeordnet` (déjà à l'écran depuis le 12.08).
      // Optionnel : un dépôt sans nom se comporte exactement comme avant.
      ...(String(baustelle || "").trim() ? { baustelle: String(baustelle).trim() } : {}),
      wer: wer || "",
      ts: new Date().toISOString(),
    };
    const neu = { ...ln, [key]: rec };
    await sSet(LN_KEY, neu);
    // 03.09.2026 — n°158, dette des écritures muettes. `entfernen` nomme son
    // objet depuis ce matin (A10) ; le DÉPÔT, lui, restait muet — or c'est le
    // geste qui met une journée de travail en paiement, et le second dépôt
    // d'une même clé est la CORRECTION d'un refus (S-085, le deuxième
    // contrôle). Le journal doit distinguer les deux : la cloche du
    // LN-Management le fait déjà, le Verlauf ne le faisait pas.
    // Les fichiers joints sont nommés (n°129) : un Nachweis retiré plus tard
    // se relit avec ce qu'il portait.
    const korrektur = !!(alt && alt.st === "abgelehnt");
    await spure({ aktion: korrektur ? "ln_korrigiert" : "ln_eingereicht",
      akteur: rec.wer || null, ref: key,
      vorher: (alt && alt.st) || null, nachher: rec.st,
      dateien: alle.map((d) => d.fileId),
      details: { key, quelle: rec.quelle, anzahlDateien: alle.length,
        zeitraum: rec.zeitraum || null,
        // S-085 : DIRE quel contrôle c'est — un refus derrière soi et le
        // Nachweis qui arrive est le deuxième.
        runde: (+(alt && alt.anzahlAblehnungen) || 0) + 1, ...(lohnMonatZu ? { nachAbschluss: lohnMonatZu, vermerk: lnLohnWirkungText(lohnMonatZu) } : {}) } });
    const anforderungZu = lnAnforderungSchliessen({ fileId: alle[0] && alle[0].fileId });   // REV-LN 1111 · décision n° 15 : interrupteur AUS par défaut ; ne bloque ni ne rejette jamais le dépôt
    return { rec, ln: neu, lohnMonatZu: lohnMonatZu || null, anforderungZu };
  },

  /** Retrait d'un dépôt encore modifiable (Wortlaut : « pouvoir les löschen »).
   *  Ne touche pas un LN déjà akzeptiert/abgelehnt côté LN-Management. */
  async entfernen({ key }) {
    const ln = await sGet(LN_KEY, {});
    if (!(key in ln)) return { ln };
    const rec = ln[key];
    if (rec && ["geprueft", "whatsapp", "excel", "abgelehnt"].includes(rec.st))
      return { ln, verweigert: true };
    const neu = { ...ln };
    delete neu[key];
    await sSet(LN_KEY, neu, { entfernen: [key] });   // 3.5.4 (Listen-Wache) : le retrait est annoncé
    // 03.09.2026 — banc SPUR (A10). Retirer un LN déposé, c'est retirer la
    // preuve d'une journée de travail : la clé `tag|bi|d`, l'état d'où il
    // venait et le fichier joint sont nommés (n°129).
    await spure({ aktion: "ln_entfernt", ref: key,
      vorher: (rec && rec.st) || null, nachher: null,
      dateien: rec && rec.fileId ? [rec.fileId] : undefined,
      details: { key, st: (rec && rec.st) || null, fileId: (rec && rec.fileId) || null } });
    return { ln: neu };
  },
};

// ============================================================
//  Backend TABLES — RPC P4 (best-effort tant que le mapping arrive)
// ============================================================
/** Clé v1 `${tag}|${bi}|${d}` → uuid du LN en table. Deux chemins : le LN
 *  backfillé porte source_key 'kv:<clé>' ; un LN créé par le trigger serveur
 *  (à la planification d'un Sakra) n'a que son schicht_id → on passe par le
 *  source_key canonique du Schicht. null si absent : la RPC se saute.
 *
 *  16.10.2026 · BUGS-947 R1-8 — EXPORTÉ. Le LN-Management passait
 *  `rec.lnId` à ses RPC, et PERSONNE n'écrit ce champ : l'id était toujours
 *  absent, donc `ln_pruefen` toujours sauté. Il se résout ici, depuis la clé,
 *  et c'est le seul endroit de la maison qui sait le faire. */
export async function lnIdFinden(key) {
  const teile = String(key || "").split("|");
  if (teile.length < 3) return null;
  const d = teile.pop(), bi = teile.pop(), tag = teile.join("|");
  try {
    const supabase = await sb();
    const { data: direkt } = await supabase.from("leistungsnachweise")
      .select("id").eq("source_key", "kv:" + key).maybeSingle();
    if (direkt) return direkt.id;
    const { data: sch } = await supabase.from("schichten")
      .select("id").eq("source_key", `plan:${tag}:b${bi}:t${d}`).maybeSingle();
    if (!sch) return null;
    const { data: ln } = await supabase.from("leistungsnachweise")
      .select("id").eq("schicht_id", sch.id).maybeSingle();
    return ln ? ln.id : null;
  } catch { return null; }
}

async function rpcEinreichen({ lnId, dateiId }) {
  if (!lnId) {
    console.warn("[ln] RPC übersprungen — LN (noch) nicht in den Tables");
    return null;
  }
  const supabase = await sb();
  const { data, error } = await supabase.rpc("ln_einreichen", {
    p_ln_id: lnId, p_datei_id: dateiId || null, p_request_id: rid(),
  });
  if (error) throw new Error("ln_einreichen: " + error.message);
  return data;
}

// ============================================================
//  Façade
// ============================================================
/** TABLES → map v1 `${tag}|${bi}|${d}` → rec. Le rec est repris TEL QUEL
 *  depuis v2kv (P9k) : aucune perte du canal d'arrivée. Une ligne créée par
 *  le trigger serveur (LN demandé à la planification d'un Sakra) n'a pas de
 *  v2kv → rec reconstruit depuis le statut v2.
 *
 *  16.10.2026 · BUGS-947 R1-9 — EXPORTÉ pour être MESURABLE : c'est ce
 *  lecteur-là qui servait le `v2kv` périmé quand le LN-Management écrivait
 *  sans jamais appeler le miroir. */
export async function listeAusTabellen() {
  const supabase = await sb();
  // REV-LN 1111 · S-INDEX-23 : PostgREST coupe à 1000 lignes sans erreur → pages sur un ordre stable.
  const SEITE = 1000; const data = [];
  for (let von = 0; ; von += SEITE) {
    const { data: teil, error } = await supabase.from("leistungsnachweise")
      .select("status,eingereicht_am,v2kv,source_key,schichten!inner(source_key)")
      .order("id", { ascending: true }).range(von, von + SEITE - 1);
    if (error) throw new Error("leistungsnachweise: " + error.message);
    data.push(...(teil || []));
    if (!teil || teil.length < SEITE) break;
  }
  const V2_V1 = { angefordert: null, eingereicht: "hochgeladen", abgelehnt: "abgelehnt", akzeptiert: "geprueft" };
  const out = {};
  for (const r of data) {
    // `plan:<tag>:b<bi>:t<d>` → `${tag}|${bi}|${d}` (le tag peut contenir « : »).
    const sk = String((r.schichten && r.schichten.source_key) || "");
    const m = sk.match(/^plan:(.+):b(\d+):t(\d+)$/);
    if (!m) continue;
    const key = `${m[1]}|${m[2]}|${m[3]}`;
    if (r.v2kv && typeof r.v2kv === "object") { out[key] = r.v2kv; continue; }
    const st = V2_V1[r.status];
    if (st) out[key] = { st, quelle: "sakra", fileId: null, fname: "", wer: "", ts: r.eingereicht_am || null };
  }
  return out;
}

const _lnRepositoryRoh = {
  /** Map state:ln (format v1) de toutes les semaines. En 'tables' : lecture
   *  serveur, repli KV si elle échoue (l'écran LN ne doit jamais se vider). */
  async list() {
    if (lnBackend() !== "tables") return kv.list();
    try { return await listeAusTabellen(); }
    catch (e) { console.error("[ln] Tabellen-Lesung", e); return kv.list(); }
  },

  /** Dépôt/correction : le KV est TOUJOURS écrit (rollback sans perte) et,
   *  en mode équipe, la RPC serveur est exécutée — l'uuid du LN est résolu
   *  depuis la clé v1 (backfill ou trigger de planification). */
  async einreichen(args) {
    // 03.09.2026 — A5/(61) : un dépôt sans fichier est refusé AVANT tout effet
    // de bord (RPC serveur, miroir v2kv, cloche du LN-Management).
    const ohneDatei = !(args && (args.fileId
      || (Array.isArray(args.dateien) && args.dateien.some((d) => d && d.fileId))));
    if (ohneDatei) return kv.einreichen(args);
    // R3.3 — die Sperre VOR der Server-RPC, nicht erst im Magasin.
    const schon = ((await kv.list()) || {})[args && args.key];
    if (schon && LN_AKZEPTIERT_ST.includes(schon.st)) throw new Error(LN_SCHON_AKZEPTIERT);
    // M3 AUDIT C15 (08.12) : le verdict du format AVANT la RPC — un non-PDF passait au serveur (ln_einreichen écrivait un
    // Nachweis) puis seulement le KV le refusait (`kv.einreichen`, même contrôle) : les deux côtés divergeaient.
    await nurPdfAblagePruefen((Array.isArray(args.dateien) && args.dateien.length ? args.dateien.filter((d) => d && d.fileId) : [{ fileId: args.fileId, fname: args.fname || "" }]).filter((d) => d && d.fileId), (id) => sGet("file:" + id, null));
    if (dualSchreiben())
      await (async () => {
        const lnId = args.lnId || await lnIdFinden(args.key);
        // 16.10.2026 (BUGS-947 S161-3) — LE SERVEUR RECOIT LE FICHIER QUI
        // EXISTE. La garde juste au-dessus accepte un depot qui ne porte que
        // `dateien[]` (le cas du depot multiple), mais la RPC n'envoyait que
        // `args.fileId` : elle partait avec `dateiId: null`, et le serveur
        // enregistrait un Nachweis sans sa piece, alors que le KV, lui,
        // l'avait. Le premier fichier de la liste est celui que `einreichen`
        // range en tete (`alle[0]`) — jamais un autre.
        const erste = (Array.isArray(args.dateien) ? args.dateien : [])
          .find((d) => d && d.fileId) || null;
        return rpcEinreichen({ lnId, dateiId: args.fileId || (erste && erste.fileId) || null });
      })().catch((e) => console.error("[ln] RPC", e));
    const vorher = (await kv.list())[args.key] || null;
    const res = await kv.einreichen(args);
    // Miroir tables : le sidecar v2kv doit refléter le rec v1 fraîchement
    // écrit, sinon la lecture tables rendrait l'état d'AVANT le dépôt.
    if (dualSchreiben()) spiegleLnRec(args.key, res.rec);
    if (!res.verweigert) await meldeEingereicht(args, vorher, res.rec);
    return res;
  },

  async entfernen(args) {
    // 17.09.2026 (Gate Sweep ⑤) — RETIRER UN NACHWEIS DÉPOSÉ, C'EST RETIRER LA
    // PREUVE D'UNE JOURNÉE DE TRAVAIL (n°129) : le geste dit pourquoi. Le
    // journal le porte déjà (`ln_entfernt` nomme la clé, l'état d'où il vient
    // et le fichier) ; il lui manquait la seule chose qu'un lecteur ne peut
    // pas reconstituer — la raison.
    if (!String((args && args.grund) || "").trim()) throw new Error("Grund ist Pflicht");
    const res = await kv.entfernen(args);
    if (!res.verweigert && dualSchreiben()) spiegleLnRec(args.key, null);
    // LAUF 4 ln-l123 L-3 (audit-dokumente) — LE NACHWEIS RETIRÉ EMPORTE SA CLOCHE.
    // `ln-eingereicht:<key>` pointait sur un LN qui n'existe plus (clic mort), et
    // gardait son « lu » : le dépôt suivant, rigoureusement le même texte,
    // arrivait muet chez le LN-Management. Le retrait l'efface (statut compris,
    // `zurueckziehen`) ; best-effort, une cloche récalcitrante n'annule pas le retrait.
    if (!res.verweigert && args && args.key) {
      try { await notificationsRepository.zurueckziehen(`ln-eingereicht:${args.key}`); }
      catch (e) { console.warn("[ln] Glocke zurückziehen", e); }
    }
    return res;
  },
};
// ============================================================
//  Test final 10.08 · S-081 / S-082 — LE DÉPÔT N'AVERTISSAIT PERSONNE.
//
//  Le Wortlaut donne la chaîne mot pour mot : « Sakra termine sa Schicht →
//  dépose son LN → **LN-Management reçoit la notification** → ouvre
//  précisément le LN → le refuse → … ». Les deux maillons du milieu
//  manquaient.
//
//  Mesuré : sur les cinq notifications du module, quatre partent au
//  Mitarbeiter (`ln_angefordert`, `ln_akzeptiert`, `ln_abgelehnt`) ou au
//  Teamleiter (`ln_eskalation`), une à l'Einsatzleitung (`ln_klaerung`).
//  AUCUNE ne part au LN-Management quand un Nachweis arrive. Son travail
//  n'avait pas de déclencheur : il fallait qu'il pense à ouvrir son écran
//  et à comparer sa liste d'hier avec celle d'aujourd'hui. Le module
//  Material a le sien depuis le 17.07 (`materialGeplantNotif`, « déclencheur
//  de son travail ») ; celui-ci l'attendait encore.
//
//  Le second dépôt d'une même clé est une CORRECTION après refus — c'est le
//  deuxième contrôle du §S-085, et il ne se lit pas comme un premier dépôt.
//  Le message le dit, l'id reste le même : ré-envoyer REMPLACE, jamais
//  n'empile.
//
//  Best-effort : une cloche muette n'annule pas un dépôt (Wortlaut 2018).
// ============================================================
export async function meldeEingereicht(args, vorher, rec = null) {   // ULTRA 14.12 : exportée telle quelle (zwilling:uploads_verbunden_1214, LN du Plan)
  try {
    const key = String((args && args.key) || "");
    const teile = key.split("|");
    if (teile.length < 3) return;
    const d = +teile.pop(), bi = +teile.pop(), weekTag = teile.join("|");
    const korrektur = !!(vorher && vorher.st === "abgelehnt");
    // S-085 : dire QUEL contrôle c'est. Deux raisons, et la seconde n'est pas
    // décorative — un message rigoureusement identique au précédent n'est pas
    // réécrit (règle des sentinelles), donc il garderait son « déjà lu ».
    // Sans ce numéro, la troisième correction arrivait muette et lue.
    // Un refus derrière soi = le contrôle qui vient est le deuxième.
    const runde = (+(vorher && vorher.anzahlAblehnungen) || 0) + 1;
    const wer = String((args && args.wer) || "").trim();
    const bau = String((args && args.baustelle) || "").trim();
    const datum = String((args && args.datumLabel) || "").trim();
    const anzahl = Array.isArray(args && args.dateien) ? args.dateien.length : (args && args.fileId ? 1 : 0);
    await notificationsRepository.sende({
      id: `ln-eingereicht:${key}`,
      an: "dispo:lnb",
      typ: korrektur ? "ln_korrigiert" : "ln_eingereicht",
      prioritaet: "wichtig",
      titel: korrektur ? `Leistungsnachweis korrigiert — ${runde}. Prüfung`
        : "Leistungsnachweis eingereicht",
      text: [bau || "Baustelle", datum, wer, anzahl > 1 ? `${anzahl} Dateien` : ""]
        .filter(Boolean).join(" · "),
      // S-082 : le clic doit ouvrir CE Nachweis, pas la liste. `lnKey` porte
      // la ligne exacte ; `weekTag` la semaine à charger avant de la chercher.
      // LAUF 4 ln-l123 L-3 — le DÉPÔT (son horodatage) dans le ziel : un nouveau
      // fichier sur la même clé est un fait neuf, la cloche se rallume (la règle
      // « à l'identique, rien ne change » compare texte et ziel, client et serveur).
      ziel: { view: "ln", weekTag, bi, tag: d, lnKey: key, ...(rec && rec.ts ? { eingereichtAm: String(rec.ts) } : {}) },
    });
  } catch (e) { console.warn("[ln] Benachrichtigung LN-Management", e); }
}

// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const lnRepository = seriellesRepository(LN_KEY, _lnRepositoryRoh, { nurLesen: ["list", "uebersicht"],
  wache: torWache("ln"),
});

/** Aligne le sidecar v2kv (et le statut v2) sur le rec v1 — fire-and-forget.
 *
 *  16.10.2026 · BUGS-947 R1-9 — EXPORTÉ, et il REND sa promesse. Le
 *  LN-Management écrivait le KV sans jamais appeler ce miroir : avec le
 *  backend « tables », `listeAusTabellen` servait le `v2kv` d'avant la
 *  décision, et une acceptation ou un refus disparaissait des lectures. La
 *  promesse rendue porte déjà son `.catch` — l'attendre ne peut pas faire
 *  échouer l'action métier, seulement la rendre déterministe pour qui veut
 *  relire derrière. */
export function spiegleLnRec(key, rec) {
  return (async () => {
    const lnId = await lnIdFinden(key);
    if (!lnId) return; // pas encore en table : le backfill le reprendra
    const supabase = await sb();
    const status = !rec ? "angefordert"
      : rec.st === "abgelehnt" ? "abgelehnt"
        : ["geprueft", "whatsapp", "excel", "akzeptiert"].includes(rec.st) ? "akzeptiert"
          : "eingereicht";
    await supabase.from("leistungsnachweise")
      .update({ v2kv: rec, status, eingereicht_am: (rec && rec.ts) || null }).eq("id", lnId);
  })().catch((e) => console.warn("[ln] Spiegel v2kv", e));
}

// ============================================================
//  Seed DÉMO — un Sakra (le plus chargé du plan) avec ses Schichten :
//    · 1 LN angefordert (aucun rec — état par défaut)
//    · 1 LN eingereicht (rec 'hochgeladen', attend la Prüfung)
//    · 1 LN abgelehnt avec motif « unleserlich » (à corriger & renvoyer)
//  Merge NON destructif dans state:ln (les recs v1 existants sont préservés) ;
//  retourne la map fusionnée pour resynchroniser l'état React legacy.
// ============================================================
// CORRECTION 25.07 (démo) : les LN de démo étaient semés avec `fileId: null`.
// Résultat à l'écran : « ohne Datei » sur CHAQUE ligne du Datencenter, et un
// LN-Manager à qui l'on demande de contrôler un justificatif qu'il ne peut pas
// ouvrir. C'est la catégorie la plus importante de la démo — elle doit être
// cliquable. Chaque LN semé reçoit donc un aperçu autonome, comme le fait
// déjà le Tankbeleg. Idempotent : on n'écrase jamais un fichier existant.
async function seedLnVorschau(fileId, fname, baustelle) {
  try {
    const cur = await sGet("file:" + fileId, null);
    if (cur && String(cur.data || "").length > 500) return;
    await sSet("file:" + fileId, { name: fname, type: "image/svg+xml",
      data: demoPreviewDataUrl("Leistungsnachweis", baustelle || "Baustelle", "dokument") });
  } catch (e) { console.warn("[ln] seed vorschau", e); }
}

export function seedeDemoLn(weeks, basis = {}) {
  const merged = { ...(basis || {}) };
  if (!weeks || !weeks.length) return merged;
  const data = { weeks };

  // Sakra le plus chargé (le plus de Schichten Sakra non stornierte).
  const namen = new Set();
  for (const w of weeks) for (const e of weekEinsaetze(w)) if (isSakraFn(e.funktion)) namen.add(e.name);
  let ziel = null, best = [];
  for (const n of namen) {
    const sch = sakraSchichten(data, n);
    if (sch.length > best.length) { best = sch; ziel = n; }
  }
  if (!ziel || best.length < 2) return merged;

  const now = new Date().toISOString();
  // Schichten « propres » (pas de rec existant, pas de haken plan) : celles où
  // l'on peut poser un état de démo sans contredire un LN déjà là.
  const frei = best.filter((s) => !merged[s.key] && !s.planX);
  const planXFrei = best.filter((s) => !merged[s.key] && s.planX);

  // eingereicht = 1re Schicht propre ; angefordert = 2e Schicht propre (aucun
  // rec = état par défaut, on ne l'écrit pas) ; abgelehnt = Schicht à haken
  // sans rec (sinon repli sur une 3e propre).
  // Le jour entre dans le nom : deux Schichten du MÊME chantier produisaient
  // deux lignes rigoureusement identiques au Datencenter — un visiteur y voit
  // un doublon, alors que ce sont deux justificatifs différents.
  const tagVon = (k) => String(k).split("|")[2] || "";
  if (frei[0]) {
    const fid = "lnf-demo-" + (slug(frei[0].baustelle) || "b0") + "-" + tagVon(frei[0].key);
    const fname = `LN_${slug(frei[0].baustelle) || "baustelle"}_T${tagVon(frei[0].key)}.svg`;
    seedLnVorschau(fid, fname, frei[0].baustelle);
    merged[frei[0].key] = {
      st: "hochgeladen", quelle: "sakra", wer: ziel, fileId: fid, fname, ts: now,
    };
  }
  const abl = planXFrei[0] || frei[2] || null;
  if (abl) {
    const fidAbl = "lnf-demo-" + (slug(abl.baustelle) || "b1") + "-" + tagVon(abl.key);
    const fnAbl = `LN_${slug(abl.baustelle) || "baustelle"}_T${tagVon(abl.key)}.svg`;
    seedLnVorschau(fidAbl, fnAbl, abl.baustelle);
    merged[abl.key] = {
      st: "abgelehnt", quelle: "sakra", wer: ziel, motiv: "unleserlich",
      fileId: fidAbl, fname: fnAbl,
      note: "Bitte den Nachweis besser lesbar (scharf, gerade) neu hochladen.",
      pruefer: "LN-Management", pruefTs: now, ts: now,
    };
  }
  // frei[1] reste sans rec → 'angefordert' (état par défaut).

  sSet(LN_KEY, merged);
  try { queryClient.invalidateQueries({ queryKey: ["ln"] }); } catch { /* hors React */ }
  return merged;
}
