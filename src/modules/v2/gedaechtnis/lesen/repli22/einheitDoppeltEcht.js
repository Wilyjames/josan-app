// ============================================================
//  V2 · lesen/repli22/einheitDoppeltEcht.js (compte 2, I166) — R16 sur les VRAIES données (concept §… R16 : « deux
//  responsables acceptent deux variantes qui sollicitent la même unité au même instant → une seule réservation métier valide,
//  un conflit expliqué »). L'unité réelle : un Fahrzeug (state:fuhrpark, `zuordnungen` von/bis) ou un lit nommé d'une
//  Unterkunft (state:unterkunft, `belegungen` bett/von/bis). Deux réservations de la même unité qui se chevauchent → UN conflit
//  expliqué : « nur eine kann gelten », avec la période commune ; le lecteur ne choisit pas laquelle (pas de règle inventée).
//  Clé `concept:v2_einheit_doppelt_echt_1219`, AUS. Fiche docs/schalter/concept-v2-einheit-doppelt-echt-1219.md.
//  Sources : app_state `state:fuhrpark`, `state:unterkunft` — SELECT seul, droits de lecture existants (app_state_lesbar).
//  Profils : droits fuhrpark.select ET unterkunft.select (repli : master, chefin, einsatzleiter). Mitarbeiter : rien lu.
//  Seules les réservations en cours ou à venir comptent (fin vide ou ≥ aujourd'hui, Berlin).
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { echteDatenAn, darf, kvLesen, txt, liste, berlinTag, ueberlappung, zeitraumDe, heutePlus, personDe, fahrzeugDe, NICHT_GELESEN, KEIN_RECHT } from "./gemeinsam.js";

export const V2_EINHEIT_DOPPELT_ECHT = "concept:v2_einheit_doppelt_echt_1219";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict. */
export const einheitDoppeltEchtAn = () => { try { return schalterAn(V2_EINHEIT_DOPPELT_ECHT) === true && echteDatenAn(); } catch { return false; } };
export const PROFILE = Object.freeze(["master", "chefin", "einsatzleiter"]);
const fzName = (f) => fahrzeugDe(f);   // I172e : jamais l'id (avant : `Fahrzeug ${id}`)
// I172e : `schluessel` = l'identité d'avant, INCHANGÉE, pour savoir si deux réservations sont de la même personne ;
// `wer` = le seul nom affiché (jamais l'id : deux personnes sans nom restent deux, affichées « eine Person »).
const schluessel = (z) => txt(z.mitarbeiterName || z.name) || txt(z.mitarbeiterId || z.maId) || "—";
const wer = (z) => personDe(z.mitarbeiterName || z.name);

/** PUR : state:fuhrpark → les conflits (même Fahrzeug, périodes qui se chevauchent). */
export function fahrzeugKonflikte(fuhrpark, heute) {
  const fz = new Map(liste(fuhrpark && fuhrpark.fahrzeuge).map((f) => [txt(f.id), f]));
  const jeFz = new Map();
  for (const z of liste(fuhrpark && fuhrpark.zuordnungen)) {
    const id = txt(z.fahrzeugId), von = berlinTag(z.von), bis = z.bis ? berlinTag(z.bis) : "";
    if (!id || !von || !txt(z.mitarbeiterId || z.mitarbeiterName) || (bis && bis < heute)) continue;
    (jeFz.get(id) || jeFz.set(id, []).get(id)).push({ ...z, _von: von, _bis: bis || "" });
  }
  const out = [];
  for (const [id, zs] of jeFz) {
    zs.sort((a, b) => (a._von < b._von ? -1 : a._von > b._von ? 1 : 0));
    for (let i = 0; i < zs.length; i++) for (let j = i + 1; j < zs.length; j++) {
      const u = ueberlappung(zs[i]._von, zs[i]._bis, zs[j]._von, zs[j]._bis);
      if (!u || schluessel(zs[i]) === schluessel(zs[j])) continue;
      out.push({ code: "FAHRZEUG_DOPPELT", text: `${fzName(fz.get(id))}: zwei Zuordnungen am selben Fahrzeug ${zeitraumDe(u)} (${wer(zs[i])} · ${wer(zs[j])}). Nur eine kann gelten: Konflikt, zu klären.` });
    }
  }
  return out;
}

/** PUR : state:unterkunft → les conflits (même lit nommé, mêmes nuits). Un séjour sans lit nommé ne heurte personne. */
export function bettKonflikte(unterkunft, heute) {
  const out = [];
  for (const u of liste(unterkunft && unterkunft.unterkuenfte)) {
    const jeBett = new Map();
    for (const b of liste(u.belegungen)) {
      const bett = txt(b.bett).toLowerCase(), von = berlinTag(b.von), bis = b.bis ? berlinTag(b.bis) : "";
      if (!bett || !von || (bis && bis < heute)) continue;
      (jeBett.get(bett) || jeBett.set(bett, []).get(bett)).push({ ...b, _von: von, _bis: bis || "" });
    }
    for (const [bett, bs] of jeBett) {
      bs.sort((a, b) => (a._von < b._von ? -1 : a._von > b._von ? 1 : 0));
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const u2 = ueberlappung(bs[i]._von, bs[i]._bis, bs[j]._von, bs[j]._bis);
        if (!u2) continue;
        out.push({ code: "BETT_DOPPELT", text: `${txt(u.name) || "Unterkunft"} · Bett ${bett.toUpperCase()}: zwei Belegungen ${zeitraumDe(u2)} (${wer(bs[i])} · ${wer(bs[j])}). Nur eine kann gelten: Konflikt, zu klären.` });
      }
    }
  }
  return out;
}

export async function einheitDoppeltEchtLesen(client, { profil = "", jetzt = new Date() } = {}) {
  if (!einheitDoppeltEchtAn()) return { aus: true };
  if (!darf(profil, ["fuhrpark.select", "unterkunft.select"], PROFILE)) return { aus: false, recht: false, text: KEIN_RECHT };
  const heute = heutePlus(jetzt, 0);
  const [fp, uk] = [await kvLesen(client, "state:fuhrpark"), await kvLesen(client, "state:unterkunft")];
  const quellen = { "state:fuhrpark": fp ? "gelesen" : NICHT_GELESEN, "state:unterkunft": uk ? "gelesen" : NICHT_GELESEN };
  if (!fp && !uk) return { aus: false, recht: true, gelesen: false, quellen, text: `Fahrzeuge und Unterkünfte: ${NICHT_GELESEN}` };
  const zeilen = [...(fp ? fahrzeugKonflikte(fp, heute) : []), ...(uk ? bettKonflikte(uk, heute) : [])];
  const teile = [fp ? `Fahrzeuge: ${zeilen.filter((z) => z.code === "FAHRZEUG_DOPPELT").length} Doppelbelegung(en)` : `Fahrzeuge: ${NICHT_GELESEN}`,
    uk ? `Betten: ${zeilen.filter((z) => z.code === "BETT_DOPPELT").length} Doppelbelegung(en)` : `Betten: ${NICHT_GELESEN}`];
  return { aus: false, recht: true, gelesen: true, quellen, zeilen, text: `Gleiche Einheit, gleiche Zeit (ab ${heute.slice(8, 10)}.${heute.slice(5, 7)}.${heute.slice(0, 4)}): ${teile.join(" · ")}` };
}
