// ============================================================
//  MA-TELEFON · 23.12.2026 (ma:netz_stumm_1223, STANDARD AUS) — LE RÉSEAU EST ANNONCÉ, MAIS RIEN NE PASSE.
//  Tunnel, chantier au bord de la couverture : le téléphone dit « online », l'envoi reste sans réponse (borne : 30 s, storage.js).
//  La saisie est gardée, mais l'écran ne le disait pas (45 s mesurées). Ici, sur l'écran du Mitarbeiter, et depuis le 24.12 au bureau : une saisie
//  qui attend depuis plus de 5 s se dit, dans la même ligne calme que « Kein Netz », sans bouton (ordre du 16.10 : aucun geste).
//  AUS : rien ne change. Fiche : docs/schalter/ma-netz-stumm-1223.md.
// ============================================================
import { useEffect, useState } from "react";
import { aufSchreiben, ausstehendeSchreibungen } from "./storage.js";
import { NEBENBEI } from "./ehrlicherToast1224.js";
import { schalterAn } from "./schalterKarte.js"; import { statusHierWartend } from "../modules/antraege/statusWarteschlange.js";

export const NETZ_STUMM_SCHALTER = "ma:netz_stumm_1223";
export const STUMM_AB_MS = 5000;
export function netzStummAn() { try { return schalterAn(NETZ_STUMM_SCHALTER) === true; } catch { return false; } }
/** Pur : une saisie que seul le RÉSEAU retient (pas une décision, pas un refus) attend-elle depuis plus de 5 s ? */
/** `seit` : l'app est ouverte depuis cet instant. 25.12.2026 : une saisie gardée depuis hier n'accuse pas le réseau à l'ouverture (le bandeau passait une demi-seconde, juste après le logo). */
export function stummWartet(eintraege, jetzt = Date.now(), seit = 0) {
  return (eintraege || []).some((x) => x && x.grund === "netz" && !x.wartetAufBestaetigung && Number(x.ts) > 0 && jetzt - Math.max(Number(x.ts), seit) > STUMM_AB_MS);
}
/** Z3 24.12 (F2, « un message clair et court ») : im Büro dasselbe. Gemessen (Lohnmonat, « abgerechnet », Server antwortet 503) : 45 s ohne
 *  ein Wort. Was von allein läuft (Glocken, Spur, Anwesenheit) ist dort keine Eingabe und zählt nicht. */
export const eingabenVon = (eintraege, maSchirm) => (maSchirm ? eintraege || [] : (eintraege || []).filter((x) => x && !NEBENBEI.test(String(x.key || ""))));
const imMaSchirm = () => typeof document !== "undefined" && !!document.querySelector(".maapp");
export function useNetzStumm() {
  const [stumm, setStumm] = useState(false);
  useEffect(() => {
    const seit = Date.now();
    const pruefen = () => { try { setStumm(netzStummAn() && stummWartet([...eingabenVon(ausstehendeSchreibungen(), imMaSchirm()), ...statusHierWartend().map((x) => ({ grund: "netz", ts: new Date(x.am).getTime() }))], Date.now(), seit)); } catch { setStumm(false); } };
    const uhr = setInterval(pruefen, 1000); const ab = aufSchreiben(pruefen);
    return () => { clearInterval(uhr); ab(); };
  }, []);
  return stumm;
}
/** Le geste ne retient plus l'écran : la réponse du serveur, ou « gardé ici » après 4 s de silence. AUS : la réponse seule, comme avant.
 *  `warten` : la saisie est-elle dans la file ? L'envoi continue derrière ; storage.js en garde la suite. */
export function urteilOderGespeichert(lauf, warten, { ms = 4000, an = netzStummAn() } = {}) {
  if (!an) return lauf;
  let uhr = null;
  return Promise.race([
    Promise.resolve(lauf).finally(() => { if (uhr) clearTimeout(uhr); }),
    new Promise((ok) => { const los = () => { try { if (warten()) ok(true); } catch { /* la file ne répond pas : on attend le serveur */ } }; uhr = setTimeout(los, ms); }),
  ]);
}
