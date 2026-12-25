// ============================================================
//  10.11.2026 · MIETMATERIAL — les gestes de l'écran, hors du composant
//  (react-refresh : un fichier de composant n'exporte que des composants).
//  `MaterialMiete.jsx` les appelle ; les bancs les jouent avec un `frage`
//  simulé. Aucun JSX ici.
// ============================================================
import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";
import { clean, euro } from "../../lib/format.js";
import { saveFile } from "../../lib/files.js";
import { mieteHeute, mieteTag, mietKosten, rueckgabeFehlerMiete } from "./miete.js";

/** « 01.11.2026 », ou « — ». */
export const deTag = (tag) => { const t = mieteTag(tag); return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "—"; };
/** La clef d'une saisie (le double clic rend l'existant, repository.js). */
export const mieteRufNeu = () => `miete-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
/** L'id du fichier joint (même famille que « mattr- », « matan- »). */
export const mieteDateiId = () => "matmiete-" + Date.now();

/** Le brouillon vide d'une saisie. */
export function leererEntwurf(heute, baustelle = "") {
  return { id: null, bezeichnung: "", menge: "1", vermieter: { name: "", kontakt: "" }, baustelle, beginn: heute,
    rueckgabeGeplant: "", preisArt: "tag", preis: "", nebenkosten: [], vertragNr: "", anhangId: null, anhangName: null,
    status: "", notiz: "" };
}
/** Le brouillon d'une location existante (les nombres en texte allemand). */
export function entwurfAus(m) {
  const z = (n) => (n == null || n === "" ? "" : String(n).replace(".", ","));
  return { id: m.id, stand: m.geaendertAm || m.createdAt || null,   // MT-05 · P064-02 : l'état LU, que la porte rejuge à l'enregistrement
    bezeichnung: m.bezeichnung || "", menge: z(m.menge ?? 1),
    vermieter: { name: (m.vermieter && m.vermieter.name) || "", kontakt: (m.vermieter && m.vermieter.kontakt) || "" },
    baustelle: m.baustelle || "", beginn: m.beginn || "", rueckgabeGeplant: m.rueckgabeGeplant || "",
    preisArt: m.preisArt || "tag", preis: z(m.preis),
    nebenkosten: (m.nebenkosten || []).map((n) => ({ id: n.id, art: n.art, betrag: z(n.betrag), notiz: n.notiz || "" })),
    vertragNr: m.vertragNr || "", anhangId: m.anhangId || null, anhangName: m.anhangName || null,
    status: m.status === "zurueckgegeben" || m.statusAuto ? "" : (m.status || ""), notiz: m.notiz || "" };   // C16 : un statut « automatisch » se rouvre en « automatisch »
}

/** relecture C14 — « AUJOURD'HUI » NE RESTE PAS FIGÉ AU MONTAGE. L'écran
 *  calculait `heute` une fois : une tablette laissée ouverte la nuit montrait
 *  le lendemain les alertes et les coûts de la veille. `melden()` est appelé
 *  quand la fenêtre reprend le focus ou que l'onglet redevient visible ; la
 *  fonction rendue RETIRE les deux écouteurs (démontage). Écouteurs passifs :
 *  ni preventDefault ni stopPropagation, et aucun écouteur de pointeur. */
export function heuteWaechter(melden, { fenster = typeof window !== "undefined" ? window : null,
  dokument = typeof document !== "undefined" ? document : null } = {}) {
  const beiFokus = () => { melden(); };
  const beiSicht = () => { if (dokument.visibilityState !== "hidden") melden(); };
  if (fenster) fenster.addEventListener("focus", beiFokus);
  if (dokument) dokument.addEventListener("visibilitychange", beiSicht);
  return () => {
    if (fenster) fenster.removeEventListener("focus", beiFokus);
    if (dokument) dokument.removeEventListener("visibilitychange", beiSicht);
  };
}

/** relecture C10 — « Speichern ». LA GARDE EST UNE REF, PAS UN ÉTAT : un état
 *  React (`laeuft`) ne change qu'au rendu suivant, donc deux clics du même
 *  instant passaient tous les deux — en modification (pas de
 *  `clientRequestId`), deux écritures. `sperre.current` est posée de façon
 *  SYNCHRONE avant le premier `await` et relâchée dans `finally` (succès ou
 *  échec). `ruf` : la clef d'une saisie NEUVE, gardée d'un essai à l'autre
 *  jusqu'au succès. Rend true quand la location est écrite. */
export async function mieteSpeichernGeste({ entwurf, geld = false, mat, wer, drole, schreibRechte, sperre, ruf, toast = null,
  dateiSpeichern = saveFile, dateiId = mieteDateiId }) {
  if (!entwurf || sperre.current) return false;
  sperre.current = true;
  try {
    if (!ruf.current) ruf.current = mieteRufNeu();
    let daten = geld ? entwurf : { ...entwurf, preis: entwurf.preis === "" ? "0" : entwurf.preis };
    if (entwurf._datei) {
      const fileId = dateiId();
      await dateiSpeichern(fileId, entwurf._datei);
      daten = { ...daten, anhangId: fileId, anhangName: entwurf._datei.name };
    }
    const { _datei, ...ohne } = daten; void _datei;
    await mat.mieteSpeichern({ daten: ohne, wer, rolle: drole, schreibRechte, clientRequestId: entwurf.id ? null : ruf.current });
    toast && toast(tt(entwurf.id ? "Mietvorgang gespeichert" : "Mietmaterial erfasst"), "ok");
    ruf.current = null;
    return true;
  } catch (e) { toast && toast(tt(e.message), "err"); return false; }
  finally { sperre.current = false; }
}

/** « Rückgabe bestätigen » : le juge d'abord, puis la question (frage), puis
 *  la porte. Rend true quand le retour est écrit. Exporté pour le banc. */
export async function rueckgabeBestaetigenGeste({ m, datum, notiz = "", mat, wer, drole, schreibRechte, geld = false,
  heute = mieteHeute(), fragen = frage, toast = null }) {
  const fehler = rueckgabeFehlerMiete(m, datum, heute);
  if (fehler) { toast && toast(tt(fehler), "err"); return false; }
  const k = mietKosten({ ...m, rueckgabeIst: mieteTag(datum) }, heute);
  const ok = await fragen({
    titel: tt("Rückgabe bestätigen"),
    text: `${m.bezeichnung} → ${(m.vermieter && m.vermieter.name) || "—"} · ${tt("zurückgegeben am")} ${deTag(datum)}`,
    details: [`${tt("Nutzungsdauer")}: ${k.tage} ${tt(k.tage === 1 ? "Tag" : "Tage")}`,
      geld ? `${tt("Endkosten")}: ${euro(k.gesamt)}${k.kaution ? ` · ${tt("Kaution zurückfordern")}: ${euro(k.kaution)}` : ""}` : null,
      `${tt("Bestätigt von")}: ${wer || "—"}`].filter(Boolean).join("\n"),
    okLabel: tt("Rückgabe bestätigen"), gefahr: false,
  });
  if (!ok) return false;
  try {
    await mat.mieteRueckgabeBestaetigen({ id: m.id, datum: mieteTag(datum), notiz, wer, rolle: drole, schreibRechte });
    toast && toast(tt("Rückgabe bestätigt"), "ok");
    return true;
  } catch (e) { toast && toast(tt(e.message), "err"); return false; }
}

/** Une question avec motif obligatoire, puis la porte. Exporté pour le banc. */
export async function mitGrundGeste({ titel, text, okLabel, gefahr = false, tun, fragen = frage, toast = null, erfolg, folgen = null }) {
  const r = await fragen({ titel, text, okLabel, gefahr, ...(folgen ? { folgen } : {}), eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true } });
  if (!r || !r.ok || !clean(r.text)) return false;
  try { await tun(clean(r.text)); toast && toast(erfolg, "ok"); return true; }
  catch (e) { toast && toast(tt(e.message), "err"); return false; }
}
