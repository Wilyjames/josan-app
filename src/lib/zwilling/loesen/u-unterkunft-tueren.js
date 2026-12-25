// ============================================================
//  DER ZWILLING LÖST · DAS LEERE HAUS, DIE TÜREN (FONCTIONS-1, 25.12.2026) — Mietvertrag (unterkunft/repository.js) und Aufgabe (Koordination). Frisch gelesen, genau die gezeigten Häuser, keine Miete im Text.
// ============================================================
import { relaisFeld } from "./relais.js";
import { darfSchreiben } from "../../roles.js"; import { anzeigeTag, berlinTag, berlinTagPlus } from "../../dates.js";
import { kurzHash } from "../../../modules/zwillingZustand/kurzHash.js"; import { UK_TUER } from "./u-unterkunft.js"; import { nichts, uhr } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), wort = (e) => txt(e && e.message) || "Nicht geschrieben.", RUECK = "Im Zwilling zurückgenommen";
export const UK_HAUS = Object.freeze({
  heute: () => berlinTag(new Date()),
  async lage() { const R = await import("../../../modules/unterkunft/repository.js"), [haeuser, vertraege, zuordnungen] = await Promise.all([R.unterkunftRepository.liste(), R.unterkunftVertragRepository.liste(), R.unterkunftZuordnungRepository.liste()]), { leseFehlerFuer } = await import("../../leseFehler.js"); return leseFehlerFuer([R.UNTERKUNFT_KEY, R.UNTERKUNFT_VERTRAG_KEY, R.UNTERKUNFT_ZUORDNUNG_KEY]) ? null : { haeuser, vertraege, zuordnungen }; },
  async vertraege() { return (await import("../../../modules/unterkunft/repository.js")).unterkunftVertragRepository; },
  async koordination() { return (await import("../../../modules/koordination/repository.js")).koordinationRepository; },
  async hinweis(a, wer) { return (await import("./u-aufgabe-tueren.js")).TUEREN.hinweisGeben(a, { ...wer, jetzt: wer.jetzt || new Date() }); },
});
/** Ding → sein Haus, sein laufender Mietvertrag, und ob es noch leer ist. */
async function haeuser(dinge, H) {
  const S = await H.lage(); if (!S) return null; const { koepfeAm, vertragAktivAm } = await import("../../../modules/unterkunft/logic.js"), heute = H.heute(), je = new Map(L(S.haeuser).flatMap((u) => [[txt(u.id), u], [kurzHash(`unterkunft:${u.id}`), u]]));
  return new Map(L(dinge).map((id) => { const u = je.get(txt(id).replace(/^haus-leer:/u, "")); return [id, !u ? { grund: "Dieses Haus gibt es nicht mehr." } : { u, v: vertragAktivAm(S.vertraege, u.id, heute) || null, leute: koepfeAm(u, heute, S.zuordnungen) }]; }));
}
async function aufgabe({ dinge, an }, wer, H) {
  const M = await haeuser(dinge, H); if (!M) return nichts(dinge, "Gerade nicht gelesen. Es wurde nichts geändert."); const da = L(dinge).filter((id) => M.get(id).u), nicht = L(dinge).filter((id) => !M.get(id).u).map((id) => [id, M.get(id).grund]); if (!da.length) return { ...nichts(dinge, nicht[0] ? nicht[0][1] : "Nichts zu tun."), nicht };
  const namen = da.map((id) => txt(M.get(id).u.name) || "Unterkunft"), kuendigen = an === "verwaltung", titel = kuendigen ? `Kündigung prüfen, das Haus steht leer: ${namen.join(", ")}` : `Wird das Haus in den nächsten Wochen gebraucht? ${namen.join(", ")}`;
  const beschreibung = da.map((id, i) => { const { v, leute } = M.get(id), frist = v && Number(v.kuendigungsfristTage) > 0 ? `, Kündigungsfrist ${v.kuendigungsfristTage} Tage` : ""; return `${namen[i]}: ${leute ? `heute ${leute} ${leute === 1 ? "Person" : "Personen"} dort` : "heute niemand dort"}. ${v ? `Mietvertrag ${v.bis ? `bis ${anzeigeTag(txt(v.bis).slice(0, 10))}` : "ohne Enddatum"}${frist}.` : "Es ist kein laufender Mietvertrag eingetragen."}`; }).join("\n");
  if (wer.drole === "qm") return { ...(await H.hinweis({ dinge: da, an, ursache: "bett", namen }, wer)), nicht };   // das Qualitätsmanagement schlägt vor, es weist nicht zu
  const selbst = an === wer.drole; let t; try { t = await (await H.koordination()).todoSpeichern({ titel, beschreibung, besitzerRolle: an, deadline: berlinTagPlus(H.heute(), 1), prioritaet: "wichtig", quelle: selbst ? "selbst" : "zugewiesen", ...(selbst ? {} : { zugewiesenVon: wer.drole }), gesetztVon: wer.drole, ...relaisFeld(wer) }); } catch (e) { return nichts(dinge, wort(e)); }
  return { getan: da, nicht, text: `${selbst ? "In deinen Aufgaben" : `Aufgabe an ${kuendigen ? "Verwaltung" : "Einsatzleitung"}`}, ${uhr()}`, zurueck: t && t.id ? { porte: "geldAufgabeZurueck", args: { id: t.id, dinge: da } } : null };
}
async function mietende({ dinge, bis }, wer, H) {
  if (!darfSchreiben("unterkunft", wer && wer.drole, (wer && wer.schreibRechte) || undefined)) return nichts(dinge, "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter."); if (!/^\d{4}-\d{2}-\d{2}$/u.test(txt(bis))) return nichts(dinge, "Bitte den letzten Tag wählen.");
  const id = L(dinge)[0], M = await haeuser([id], H); if (!M) return nichts(dinge, "Gerade nicht gelesen. Es wurde nichts geändert."); const { u, v, leute, grund } = M.get(id); if (!u) return nichts(dinge, grund); if (!v) return nichts(dinge, "Zu diesem Haus ist kein laufender Mietvertrag eingetragen."); if (leute) return nichts(dinge, "Dort wohnt wieder jemand. Bitte zuerst den Auszug eintragen.");
  try { await (await H.vertraege()).beenden(v.id, bis, wer.name, "Haus steht leer, im Zwilling eingetragen"); } catch (e) { return nichts(dinge, wort(e)); }
  return { getan: [id], nicht: [], text: `Mietvertrag für ${txt(u.name)} endet am ${anzeigeTag(bis)}, ${uhr()}`, zurueck: { porte: "ukMietendeZurueck", args: { dinge: [id], vertrag: v.id } } };
}
async function mietendeZurueck({ dinge, vertrag }, wer, H) { try { await (await H.vertraege()).wiederOeffnen(vertrag, RUECK, wer.name); } catch (e) { return nichts(dinge, wort(e)); } return { getan: L(dinge), nicht: [], text: `Der Mietvertrag läuft wieder, ${uhr()}`, zurueck: null }; }
export const ukTueren = (H = UK_HAUS) => ({ [UK_TUER.AUFGABE]: (a, w) => aufgabe(a, w, H), [UK_TUER.ENDE]: (a, w) => mietende(a, w, H), ukMietendeZurueck: (a, w) => mietendeZurueck(a, w, H) });
export const TUEREN = ukTueren();
