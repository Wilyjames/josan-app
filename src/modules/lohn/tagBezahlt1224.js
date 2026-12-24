// A6 (24.12.2026) — LE MOTIF SOUS 8 HEURES SE JUGE SUR LE JOUR PAYÉ.
//  Zeiterfassung additionnait les minutes de toutes les lignes de la personne ce jour-là, même celles que la paie ne paie pas (pas confirmée, refusée, storniert, sans constat).
//  Un jour de 2:45 à côté d'une Schicht refusée de 6 heures passait pour « 8 heures » : aucun motif demandé, et le décompte ôtait le complément sans le dire.
//  Ici, les autres lignes comptent ce que la paie compte (`lohnZaehltMarkiert`, `lohnVoll`), sans la borne d'aujourd'hui : la Schicht de ce soir sera payée. Rien n'est écrit.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { lohnVoll } from "../../lib/lohn.js";
import { namensSchluessel } from "../../lib/format.js";
import { befundKarte } from "../zeitbefund/leser.js";
import { eKey } from "../zeitbefund/adapter.js";
import { LOHN_KONFIG_Q } from "./hooks.js"; import { LOHN_KONFIG_DEF } from "./logic.js";
import { lohnEinsaetzeAus, lohnMonatKonfig, lohnZaehltMarkiert, useLohnStatusMap } from "./lohnMonatQuelle.js";

const tagKey = (r) => `${r.tag}|${(r.person && (r.person.maId || namensSchluessel(r.person.name))) || ""}`;
const idVon = (r) => (r.ort && r.ort.weekTag != null ? eKey(r.ort.weekTag, r.ort.bi, r.ort.d, r.ort.pi) : "");

/** @param zeilen `zeilenAus(...)` ; `magazine` comme `befundKarte` ; `statusMap` null = « nur bestätigt » éteint ou pas lu.
 *  @returns les mêmes lignes, `andereMinutenTag` corrigé là où la personne a plusieurs lignes ce jour-là */
export function andereMinutenBezahlt(zeilen, { weeks, magazine, konfig, statusMap = null } = {}) {
  if (!Array.isArray(zeilen) || !Array.isArray(weeks)) return zeilen;
  const tage = new Map();
  for (const r of zeilen) { const k = tagKey(r); if (!tage.has(k)) tage.set(k, []); tage.get(k).push(r); }
  const mehrere = [...tage.values()].filter((l) => l.length > 1);
  if (!mehrere.length) return zeilen;
  const wochen = new Set(mehrere.flat().map((r) => r.ort && r.ort.weekTag)), da = weeks.filter((w) => w && wochen.has(w.tag)), gelesen = new Set(da.map((w) => w.tag));
  const jeId = new Map(lohnZaehltMarkiert(lohnEinsaetzeAus({ weeks: da }), konfig, statusMap).map((e) => [e.id, e])), befund = befundKarte(magazine);
  const alt = (r) => +((r.doppel && r.doppel.massgeblich && r.doppel.massgeblich.minuten) || 0) || 0;
  const minuten = (r) => { const e = jeId.get(idVon(r)); return e ? (e.lohnZaehltNicht ? 0 : lohnVoll({}, e, e.date, befund.istFuer(e)).net || 0) : gelesen.has(r.ort && r.ort.weekTag) ? 0 : alt(r); };
  const neu = new Map();
  for (const l of mehrere) { const m = l.map(minuten), s = m.reduce((a, b) => a + b, 0); l.forEach((r, i) => { if (r.andereMinutenTag !== s - m[i]) neu.set(r, { ...r, andereMinutenTag: s - m[i] }); }); }
  return neu.size ? zeilen.map((r) => neu.get(r) || r) : zeilen;
}

/** L'écran : seulement pour qui décompte (`an`) ; les autres profils ne lisent rien de plus. */
export function useAndereMinutenBezahlt(zeilen, { an, weeks, magazine }) {
  const kQ = useQuery({ ...LOHN_KONFIG_Q, enabled: !!an }), roh = kQ.data || LOHN_KONFIG_DEF;
  const konfig = useMemo(() => ({ ...lohnMonatKonfig(roh), bisTag: null, bisJetzt: null }), [roh]), data = useMemo(() => ({ weeks: weeks || [] }), [weeks]);
  const { statusMap, confQ } = useLohnStatusMap(data, an ? konfig : null);
  // les confirmations encore en lecture : la somme d'avant ; une lecture tombée : rien n'est confirmé, le motif est demandé
  const bereit = an && !kQ.isLoading && (!konfig.nurBestaetigt || !confQ.isLoading);
  const { anwesen, ist, durchfuehrung, antraege, conf, zusatz } = magazine;
  return useMemo(() => (bereit ? andereMinutenBezahlt(zeilen, { weeks, magazine: { anwesen, ist, durchfuehrung, antraege, conf, zusatz }, konfig, statusMap }) : zeilen),
    [bereit, zeilen, weeks, anwesen, ist, durchfuehrung, antraege, conf, zusatz, konfig, statusMap]);
}
