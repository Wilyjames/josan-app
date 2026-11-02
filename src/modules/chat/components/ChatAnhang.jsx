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
import { useState, useEffect } from "react";
import { getFile } from "../../../lib/files.js";

export default function ChatAnhang({ dateiId, name, tt, onOpen }) {
  const [datei, setDatei] = useState(() => (dateiId ? undefined : null));
  useEffect(() => { let aktiv = true;
    if (!dateiId) return undefined;
    getFile(dateiId).then((f) => { if (aktiv) setDatei(f && f.data ? f : null); })
      .catch(() => { if (aktiv) setDatei(null); });
    return () => { aktiv = false; };
  }, [dateiId]);
  if (datei === undefined) return <span className="chat-datei">📎 {name || "…"} </span>;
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
