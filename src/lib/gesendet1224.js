// ============================================================
//  MA-3 · 24.12.2026 (F2) — « NOCH NICHT GESENDET », PUIS « GESENDET » (clé ma:zwei_geraete_1224, éteinte : rien).
//  Mesuré au banc sur huit gestes : hors ligne, l'écran dit que la saisie attend ; au retour du réseau elle part seule, et la barre disparaissait
//  sans un mot. App fermée puis rouverte une heure après : la connexion est expirée (25 min), et rien ne disait que des saisies attendaient encore.
//  Ici : le mot de la fin (6 s, écran du Mitarbeiter) seulement quand TOUT est parti et que rien n'a été refusé ni jeté ; et une ligne sur l'écran
//  de connexion tant que l'appareil garde quelque chose. Rien n'est envoyé ni décidé ici. Banc : src/__tests__/gesendet-1224.test.js
// ============================================================
import { useEffect, useRef, useState } from "react";
import { aufSchreiben, ausstehendeSchreibungen, beiseiteGelegteSchreibungen, papierkorbListen, teilAbgelehnteSchreibungen } from "./storage.js";
import { statusWartende } from "../modules/antraege/statusWarteschlange.js";
import { zweiGeraeteAn } from "./zweiGeraete1224.js";
import { belege, listen } from "./wartetHier1224.js";

export const GESENDET_TEXT = "Alles gesendet. Deine Eingaben sind angekommen.";
/** La même personne a écrit deux fois la même chose, sur deux appareils (storage.js, « josan:doppelt-neuere ») : on dit laquelle vaut. */
export const NEUERE_TEXT = "Alles gesendet. Du hattest zweimal eingetragen, es gilt deine neuere Eingabe.";

const LANG_MS = 2500, ZEIGEN_MS = 6000;

/** Ce qui attend encore, et ce qui a été refusé, mis de côté ou jeté. */
export function standHier() {
  const status = statusWartende(), b = belege(), alle = ausstehendeSchreibungen(), halt = alle.filter((x) => x.wartetAufBestaetigung).length;
  let korb = 0; try { korb = Object.values(papierkorbListen()).reduce((n, l) => n + l.length, 0); } catch { /* corbeille illisible */ }
  return {
    offen: alle.length - halt + status.filter((x) => !x.abgelehnt).length + b.filter((x) => !x.refus).length + listen().length,
    nein: halt + beiseiteGelegteSchreibungen().length + teilAbgelehnteSchreibungen().length + status.filter((x) => x.abgelehnt).length + b.filter((x) => x.refus).length + korb,
  };
}
/** PUR : le pas suivant. `z` = { seit, nein } de ce qui attend ; rend [z, fertig]. Une attente de moins de 2,5 s est un envoi normal : pas un mot. */
export function schritt(z, { offen, nein }, jetzt, online, beimStart = false) {
  if (offen > 0) return [z || { seit: beimStart ? 0 : jetzt, nein, weg: false }, false];
  if (!z) return [null, false];
  if (!online) return [z, false];
  return [null, jetzt - z.seit >= LANG_MS && nein <= z.nein];
}
const imMaSchirm = () => typeof document !== "undefined" && !!document.querySelector(".maapp");
export function useGesendet() {
  const [zeigen, setZeigen] = useState(""), neuere = useRef(false), z = useRef(null), erst = useRef(true);
  useEffect(() => {
    let uhr = null;
    const pruefen = () => {
      try {
        if (!zweiGeraeteAn() || (!erst.current && !imMaSchirm())) return;   // l'écran du Mitarbeiter n'est pas encore là : l'attente vue au départ est gardée
        const [n, fertig] = schritt(z.current, standHier(), Date.now(), navigator.onLine !== false, erst.current); erst.current = false; z.current = n;
        if (n) setZeigen("");
        else if (fertig) { setZeigen(neuere.current ? NEUERE_TEXT : GESENDET_TEXT); neuere.current = false; clearTimeout(uhr); uhr = setTimeout(() => setZeigen(""), ZEIGEN_MS); }
      } catch { /* une file illisible : rien à dire */ }
    };
    const merke = () => { neuere.current = true; }; window.addEventListener("josan:doppelt-neuere", merke);
    pruefen(); const takt = setInterval(pruefen, 1000), ab = aufSchreiben(pruefen);
    return () => { clearInterval(takt); clearTimeout(uhr); ab(); window.removeEventListener("josan:doppelt-neuere", merke); };
  }, []);
  return zeigen;
}
