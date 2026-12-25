// ZWILLING-LOHN 1223 (Z4, constat de RECETTE du 24.12) — LES SIX ABLÄUFE DE PAIE ONT-ILS UNE STUFE ? Sans réglage, le serveur compte 1 (« nur melden ») et refuse
//  l'ordre que l'app prépare : hier rien ne le disait. La paie n'a pas de Bereich dans la Zwilling-Steuerung ; le réglage se fait donc ici, par la porte qui existe
//  (zwilling_ablauf_stufe_setzen, jugé au serveur ; 3 est le standard, 4 seulement choisi exprès ici, ordre du Chef du 25.12). QUI : sous planspiel:rechte_1223 (allumée en production) l'Administrator seul ; clé éteinte, la Geschäftsführung.
import { useCallback, useEffect, useState } from "react";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { wirkungAn, wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { ablaufStufen, ablaufStufenLaden } from "../../../lib/vernetzung/leser.js";
import { planspielRechteAn, tiefDarf } from "../../../lib/planspielRecht1223.js";
import { darfLohn, LOHN_FAELLE } from "../../../lib/vernetzung/wirkung/paieMonat1223.js";

export const LOHN_STUFE = 3;   // « nach Ja » : le standard de la paie
export const STUFEN_GRUND = "Lohn-Monat: vorbereiten, ausführen nur nach Ja";
export const LOHN_NAMEN = Object.freeze({ kraftstoff: "Abzug aus dem Kraftstoff", fuhrpark: "Abzug aus dem Fuhrpark", vorschuss: "Vorschuss abziehen", klaerung: "Geklärten Fall freigeben", freigabe: "Lohn freigeben", abschluss: "Monat abschließen" });
export const LOHN_WAHL = Object.freeze([{ stufe: 1, wort: "Nur zeigen" }, { stufe: 3, wort: "Nach meinem Ja" }, { stufe: 4, wort: "Selbst" }]);
/** Le choix qui correspond à un niveau posé ; jamais réglé : aucun. */
export const wahlVon = (stufe) => (stufe == null ? null : stufe >= 4 ? 4 : stufe === 3 ? 3 : 1);
const alleAblaeufe = () => Object.entries(LOHN_NAMEN).map(([was, name]) => ({ ablauf: (gesteVon(LOHN_FAELLE[was]) || {}).ablauf, name })).filter((x) => x.ablauf);
/** → [{ ablauf, name, stufe }] ; null = nicht gelesen. */
export async function lohnSelbstLesen({ stufen = ablaufStufen, laden = ablaufStufenLaden } = {}) {
  if (!wirkungAn("lohn") || !darfLohn()) return [];
  await wirkungLaden(); await laden(); const st = stufen();
  return st ? alleAblaeufe().map((x) => ({ ...x, stufe: st[x.ablauf] ? st[x.ablauf].stufe : null })) : null;
}

/** → [{ ablauf, name }] : les Abläufe jamais réglés ([] : tous réglés, ou rien à dire ici) ; null = nicht gelesen. Une Stufe basse, choisie par quelqu'un, n'est pas un oubli. */
export async function lohnStufenFehlen({ stufen = ablaufStufen, laden = ablaufStufenLaden } = {}) {
  if (!wirkungAn("lohn") || !darfLohn()) return [];
  await wirkungLaden();
  const alle = alleAblaeufe();
  const ohne = (st) => alle.filter((x) => !st[x.ablauf]);
  const da = stufen(); if (da && !ohne(da).length) return [];
  await laden(); const neu = stufen();   // pas lus, ou réglés depuis sur un autre poste
  return neu ? ohne(neu) : null;
}
/** Qui règle, et ce qu'on dit aux autres : la même question que le serveur (planspiel_tief_garde). */
export const stufenDarf = (profil) => tiefDarf(profil === "chefin");
export const stufenWer = () => (planspielRechteAn() ? "Der Administrator stellt das hier im Lohn-Monat ein." : "Die Geschäftsführung stellt das hier im Lohn-Monat ein.");
const nurWer = () => (planspielRechteAn() ? "Nur der Administrator stellt das ein." : "Nur die Geschäftsführung stellt das ein.");
const FEHLER = Object.freeze({ "55000": "Diese Einstellung ist am Server gerade ausgeschaltet.", "0A000": "Der Lohn ist am Server noch nicht für den Zwilling freigegeben." });
/** Le geste d'une personne. → { ok, text } ; s'arrête au premier refus et le dit, avec ce qui est déjà réglé. */
export async function lohnStufenSetzen(liste, porten) {
  let n = 0;
  for (const x of liste) { const r = await porten.ablauf({ ablauf: x.ablauf, stufe: LOHN_STUFE, grund: STUFEN_GRUND }); if (!r || r.fehler) { if (n) await porten.fertig(); return { ok: false, text: `${(r && r.code === "42501" ? nurWer() : FEHLER[r && r.code]) || "Nicht gespeichert. Bitte noch einmal versuchen."}${n ? ` ${n} von ${liste.length} sind eingestellt.` : ""}` }; } n += 1; }
  await porten.fertig(); return { ok: true, text: "Eingestellt. Der Zwilling legt die ersten Aufträge in den nächsten Minuten hier vor. Ausgeführt wird nur nach Ja." };
}
const PORTEN = async () => (await import("../../zwillingRegler/vernetzung/pultPorten.js")).pultPorten();
export function useLohnStufen(monat, { porten = PORTEN } = {}) {
  const [fehlen, setFehlen] = useState([]), [laeuft, setLaeuft] = useState(false), [meldung, setMeldung] = useState(null);
  const lesen = useCallback(() => lohnStufenFehlen().catch(() => null), []);
  useEffect(() => { let da = true; if (monat) lesen().then((l) => { if (da) setFehlen(l); }); return () => { da = false; }; }, [lesen, monat]);
  const setzen = async () => { if (laeuft || !fehlen) return; setLaeuft(true); setMeldung(null); let r; try { r = await lohnStufenSetzen(fehlen, await porten()); } catch { r = { ok: false, text: "Nicht gespeichert. Bitte noch einmal versuchen." }; } setMeldung(r); setFehlen(await lesen()); setLaeuft(false); };
  return { fehlen, laeuft, meldung, setzen };
}
/** Un Ablauf, un niveau, tout de suite ; un refus se dit et la ligne garde son niveau. */
export async function lohnStufeWaehlen(zeile, stufe, porten) {
  const r = await porten.ablauf({ ablauf: zeile.ablauf, stufe, grund: "Lohn-Monat: gewählt" });
  if (!r || r.fehler) return { ok: false, text: (r && r.code === "42501" ? nurWer() : FEHLER[r && r.code]) || "Nicht gespeichert. Bitte noch einmal versuchen." };
  await porten.fertig(); return { ok: true, text: "Gespeichert." };
}
export function useLohnSelbst(monat, { porten = PORTEN } = {}) {
  const [zeilen, setZeilen] = useState(null), [laeuft, setLaeuft] = useState(false), [meldung, setMeldung] = useState(null);
  const lesen = useCallback(() => lohnSelbstLesen().catch(() => null), []);
  useEffect(() => { let da = true; if (monat) lesen().then((l) => { if (da) setZeilen(l); }); return () => { da = false; }; }, [lesen, monat]);
  const setzen = async (z, stufe) => { if (laeuft) return; setLaeuft(true); setMeldung(null); let r; try { r = await lohnStufeWaehlen(z, stufe, await porten()); } catch { r = { ok: false, text: "Nicht gespeichert. Bitte noch einmal versuchen." }; } const l = await lesen(); if (l) setZeilen(l); setMeldung(r); setLaeuft(false); };
  return { zeilen, laeuft, meldung, setzen };
}
