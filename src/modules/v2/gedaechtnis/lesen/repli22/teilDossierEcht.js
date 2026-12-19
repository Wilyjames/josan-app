// ============================================================
//  V2 · lesen/repli22/teilDossierEcht.js (compte 2, I166) — R17 sur les VRAIES données (« obtenir le véhicule puis faire échouer
//  la réservation du lit → dossier partiel, véhicule conservé, solution de reprise et aucune double location »).
//  Réel : pour chaque personne qui tient un Fahrzeug (state:fuhrpark, Zuordnung) dans les 7 jours qui viennent, le lit est-il
//  posé (state:unterkunft, une Belegung de la même personne qui chevauche) ?
//   · oui → « vollständig » ; non → « Teil-Dossier : Fahrzeug bleibt, Bett offen » (la reprise : un lit à poser ; le BESOIN d'un
//     lit n'est pas lu ici, il est dit « nicht gelesen », jamais supposé) ;
//   · la même personne tient DEUX Fahrzeuge en même temps → « doppelte Miete », signalée (aucune double location silencieuse).
//  Clé `concept:v2_teil_dossier_echt_1219`, AUS. Fiche docs/schalter/concept-v2-teil-dossier-echt-1219.md.
//  Sources : app_state `state:fuhrpark`, `state:unterkunft` — SELECT seul (app_state_lesbar). Profils : fuhrpark.select ET
//  unterkunft.select (repli : master, chefin, einsatzleiter). Mitarbeiter : rien lu. Aucune adresse, aucune ville rendue.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { echteDatenAn, darf, kvLesen, txt, liste, berlinTag, ueberlappung, zeitraumDe, tagDe, heutePlus, personDe, fahrzeugDe, quelleDe, EIN_FAHRZEUG, NICHT_GELESEN, KEIN_RECHT } from "./gemeinsam.js";

export const V2_TEIL_DOSSIER_ECHT = "concept:v2_teil_dossier_echt_1219";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict. */
export const teilDossierEchtAn = () => { try { return schalterAn(V2_TEIL_DOSSIER_ECHT) === true && echteDatenAn(); } catch { return false; } };
export const PROFILE = Object.freeze(["master", "chefin", "einsatzleiter"]);
export const FENSTER_TAGE = 7;
const norm = (s) => txt(s).toLowerCase().replace(/\s+/g, " ");
const kopf = (id, name) => (txt(id) ? `id:${txt(id)}` : name ? `name:${norm(name)}` : "");

/** PUR : → { zeilen: [{code,text}], vollstaendig, teil, doppelt }. */
export function teilDossiers(fuhrpark, unterkunft, heute, bisTag) {
  const fz = new Map(liste(fuhrpark && fuhrpark.fahrzeuge).map((f) => [txt(f.id), f]));
  const betten = [];
  for (const u of liste(unterkunft && unterkunft.unterkuenfte)) for (const b of liste(u.belegungen)) {
    const von = berlinTag(b.von); if (!von) continue;
    betten.push({ k: [kopf(b.maId, null), kopf(null, b.name)].filter(Boolean), von, bis: b.bis ? berlinTag(b.bis) || "" : "" });
  }
  const jeKopf = new Map();
  for (const z of liste(fuhrpark && fuhrpark.zuordnungen)) {
    const von = berlinTag(z.von), bis = z.bis ? berlinTag(z.bis) || "" : "";
    const im = von && ueberlappung(von, bis, heute, bisTag);
    const k = kopf(z.mitarbeiterId, z.mitarbeiterName);
    if (!im || !k || !txt(z.fahrzeugId)) continue;
    (jeKopf.get(k) || jeKopf.set(k, []).get(k)).push({ z, im, name: txt(z.mitarbeiterName) || txt(z.mitarbeiterId) });
  }
  const zeilen = []; let vollstaendig = 0, teil = 0, doppelt = 0;
  for (const [k, zs] of jeKopf) {
    const name = zs[0].name;   // l'identité de rapprochement avec les lits (inchangée) — jamais affichée
    const anzeige = personDe(zs[0].z.mitarbeiterName);   // I172e : affiché ; sans nom → « eine Person » (jamais l'id)
    const fzName = (z) => fahrzeugDe(fz.get(txt(z.fahrzeugId)));   // I172e : sans Kennzeichen ni nom → « ein Fahrzeug »
    for (let i = 0; i < zs.length; i++) for (let j = i + 1; j < zs.length; j++) {
      if (txt(zs[i].z.fahrzeugId) === txt(zs[j].z.fahrzeugId)) continue;
      const u = ueberlappung(zs[i].im.von, zs[i].im.bis, zs[j].im.von, zs[j].im.bis);
      if (!u) continue;
      doppelt += 1;
      zeilen.push({ code: "DOPPELTE_MIETE", text: `${anzeige}: zwei Fahrzeuge zugleich ${zeitraumDe(u)} (${fzName(zs[i].z)} · ${fzName(zs[j].z)}): doppelte Miete, eines zurückgeben.` });
    }
    const z0 = zs[0];
    const hatBett = betten.some((b) => b.k.some((x) => x === k || (k.startsWith("id:") && x === kopf(null, name))) && ueberlappung(b.von, b.bis, z0.im.von, z0.im.bis));
    if (hatBett) { vollstaendig += 1; continue; }
    teil += 1;
    zeilen.push({ code: "TEIL_DOSSIER", text: `${anzeige}: ${fzName(z0.z) === EIN_FAHRZEUG ? EIN_FAHRZEUG : `Fahrzeug ${fzName(z0.z)}`} gehalten ${zeitraumDe(z0.im)}, kein Bett belegt. Teil-Dossier: das Fahrzeug bleibt, das Bett ist offen (Bettbedarf: nicht gelesen).` });
  }
  return { zeilen, vollstaendig, teil, doppelt };
}

export async function teilDossierEchtLesen(client, { profil = "", jetzt = new Date() } = {}) {
  if (!teilDossierEchtAn()) return { aus: true };
  if (!darf(profil, ["fuhrpark.select", "unterkunft.select"], PROFILE)) return { aus: false, recht: false, text: KEIN_RECHT };
  const heute = heutePlus(jetzt, 0), bisTag = heutePlus(jetzt, FENSTER_TAGE - 1);
  const [fp, uk] = [await kvLesen(client, "state:fuhrpark"), await kvLesen(client, "state:unterkunft")];
  const quellen = { "state:fuhrpark": fp ? "gelesen" : NICHT_GELESEN, "state:unterkunft": uk ? "gelesen" : NICHT_GELESEN };
  // les deux moitiés du dossier sont nécessaires : sans l'une, rien n'est affirmé
  if (!fp || !uk) return { aus: false, recht: true, gelesen: false, quellen, text: `Fahrzeug und Bett: ${NICHT_GELESEN} (${Object.entries(quellen).filter(([, v]) => v !== "gelesen").map(([q]) => quelleDe(q)).join(", ")})` };
  const r = teilDossiers(fp, uk, heute, bisTag);
  return { aus: false, recht: true, gelesen: true, quellen, zeilen: r.zeilen,
    text: `Fahrzeug und Bett ${tagDe(heute)}–${tagDe(bisTag)}: ${r.vollstaendig} vollständig · ${r.teil} Teil-Dossier(s) · ${r.doppelt} doppelte Miete(n)` };
}
