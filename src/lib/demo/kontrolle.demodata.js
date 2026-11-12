// ============================================================
//  07.10.2026 — UNE BAUSTELLENKONTROLLE, POUR QUE SA SIGNATURE SE MONTRE.
//
//  le propriétaire : « de même pour les Checklisten et la Baustellenkontrolle… et
//  rassure-toi que tous les écrans existent ». La signature sur la feuille de
//  la Kontrolle (page 2) était écrite et tenue par son banc, mais la démo ne
//  portait AUCUNE Kontrolle : le geste ne pouvait pas se montrer.
//
//  UNE ÉTAPE À ELLE, APRÈS « qualitaet ». Posée d'abord dans le semis des
//  documents, la Kontrolle naissait AVANT la QM-Freigabe de son modèle (que
//  le semis « qualitaet » pose) : elle portait donc l'obligation « QM-Freigabe
//  der Vorlage », et sa zone SA restait en attente. Mesuré au banc : Fabian
//  Nack lisait « ta signature suivra ». Elle lit maintenant la libération par
//  la même porte que l'écran (`freigabeVon` sur `qmFreigabeRepository`).
//
//  PAR LES PORTES DE L'ÉCRAN : `kontrolleVorbereiten` compose la feuille d'une
//  Schicht, `entwurfAnlegen` la range avec sa clé d'idempotence. Le chantier
//  est Kaiserslautern, le jour où une Sicherungsaufsicht (150) est planifiée.
//  AUCUNE SIGNATURE n'est posée, et rien du Kontrolleur n'est inventé.
// ============================================================
import { dokumentAblage } from "../dokument/ablage.js";
import { kontrolleVorbereiten, UMFANG_SCHICHT, KONTROLLE_VORLAGE_ID } from "../kontrolle.js";
import { weekEinsaetze } from "../woche.js";
import { qmFreigabeRepository, freigabeVon } from "../../modules/projekte/qmFreigabe.js";

const AKTEUR = "Demo";

export async function seede(l) {
  const week = l && l.w1;
  const sd = l && l.data ? l.data.stammdaten : null;
  if (!week || !Array.isArray(week.blocks)) return "keine Kontrolle: keine Woche";
  const bi = week.blocks.findIndex((b) => (b.titles || []).some((t) => t === "Kaiserslautern Hbf"));
  if (bi < 0) return "keine Kontrolle: Kaiserslautern Hbf fehlt im Plan";
  const tag = weekEinsaetze(week).find((e) => e.block === bi && /^1(50|75)\b/.test(String(e.funktion || "")));
  if (!tag) return "keine Kontrolle: keine Sicherungsaufsicht in Kaiserslautern geplant";
  const freigabe = freigabeVon(await qmFreigabeRepository.liste(), KONTROLLE_VORLAGE_ID);
  const v = kontrolleVorbereiten({ week, bi, tage: [tag.tag], umfang: UMFANG_SCHICHT, sd,
    akte: null, vorbereitetVon: AKTEUR, qualifikationen: null, freigabe });
  if (!v || v.refus || !v.entwurf) return `keine Kontrolle: ${(v && v.refus && v.refus.code) || "?"}`;
  const r = await dokumentAblage.entwurfAnlegen({ ...v.entwurf, von: AKTEUR,
    kennung: `demo-kontrolle-${week.tag}-${bi}-${tag.tag}` });
  if (!r || r.refus || !r.dokument) return `Kontrolle nicht angelegt: ${(r && r.refus && r.refus.code) || "?"}`;
  return `1 Kontrolle (Kaiserslautern Hbf${freigabe ? ", QM-Freigabe gelesen" : ", ohne QM-Freigabe"})`;
}
