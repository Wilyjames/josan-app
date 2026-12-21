// ============================================================
//  Pièce jointe d'une bulle de chat : miniature (image) ou lien 📎 (PDF/autre).
//  L'ouverture passe TOUJOURS par DateiVorschau (les data:-URLs ne peuvent
//  pas s'ouvrir en nouvel onglet) — c'est l'appelant qui la monte (`onOpen`).
//
//  R33 (Etappe 2) — vivait dans MaChatSchichten seul ; le bureau (DispoFaden,
//  Posteingang) ne montrait que « 📎 Name » sans pouvoir l'ouvrir : la photo
//  qu'un homme envoie à son Abteilung n'y était jamais vue. Les deux côtés
//  lisent maintenant la même pièce, par le même `getFile` (mêmes droits de
//  fichier que le Postfach, rien de neuf).
// ============================================================
import { useState, useEffect, useRef } from "react";
import { dateiFuerAnsicht, dateiMerkenAn } from "../../../lib/dateiGemerkt.js";

//  18.11.2026 · LENTEUR (M3.lent) — sous `perf:datei_ansicht_merken` (AUS = comme avant, au bit près) :
//   · la pièce se lit par `dateiFuerAnsicht` (lib/dateiGemerkt.js) : gardée 5 minutes pour ce compte, au lieu de
//     redescendre entière (jusqu'à 2,9 Mo en prod) à chaque montage de la bulle ;
//   · elle ne part que lorsque la bulle approche de l'écran (`NAH_RAND`) : un fil de trente photos ne télécharge
//     plus trente pièces pour en montrer trois. Sans IntersectionObserver (banc, vieux navigateur) : tout de suite.
//  Éteint, `dateiFuerAnsicht` appelle `getFile` tel quel et la bulle lit dès le montage.
export const NAH_RAND = "600px 0px";

export default function ChatAnhang({ dateiId, name, tt, onOpen }) {
  const [datei, setDatei] = useState(() => (dateiId ? undefined : null));
  const [nah, setNah] = useState(() => !(dateiMerkenAn() && typeof IntersectionObserver === "function"));
  const marke = useRef(null);
  useEffect(() => {
    if (nah || !dateiId) return undefined;
    const el = marke.current;
    if (!el) { setNah(true); return undefined; }
    const io = new IntersectionObserver((l) => { if (l.some((e) => e.isIntersecting)) { io.disconnect(); setNah(true); } }, { rootMargin: NAH_RAND });
    io.observe(el);
    return () => io.disconnect();
  }, [nah, dateiId]);
  useEffect(() => { let aktiv = true;
    if (!dateiId || !nah) return undefined;
    dateiFuerAnsicht(dateiId).then((f) => { if (aktiv) setDatei(f && f.data ? f : null); })
      .catch(() => { if (aktiv) setDatei(null); });
    return () => { aktiv = false; };
  }, [dateiId, nah]);
  if (datei === undefined) return <span className="chat-datei" ref={marke}>📎 {name || "…"} </span>;
  if (datei === null) return <span className="chat-datei" title={tt("Datei nicht gefunden")}>📎 {name || tt("Datei")} ⚠ </span>;
  const istBild = String(datei.type || "").startsWith("image/") || String(datei.data || "").startsWith("data:image/");
  return (
    <button type="button" className="chat-anhang" onClick={() => onOpen({ ...datei, name: datei.name || name })}
      title={tt("Anhang öffnen")}>
      {istBild
        ? <img src={datei.data} alt={name || tt("Anhang")} />
        : <span className="chat-datei">📎 {name || datei.name || tt("Datei")}</span>}
    </button>
  );
}
