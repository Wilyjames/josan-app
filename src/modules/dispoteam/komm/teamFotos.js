// ============================================================
//  10.11.2026 · KOMM-12 · HOTFIX (le propriétaire : « lorsqu'on upload la photo dans le profil de l'app, le profil de Team ne la
//  übernimmt pas ») — la photo d'un compte Dispo vit sous `foto:` + dpAvatarId(email) (= `foto:d:<email>`), posée par le
//  profil de l'app (KontoView, App.jsx) ; c'est elle que montrent la messagerie et le Showroom. Team ne la lisait pas : il
//  peignait des initiales partout. Ici, la MÊME clé, par le MÊME chargeur en lot (lib/fotoLader.js : une lecture par
//  portrait au plus, l'absence retenue) ; la mémoire se vide quand Team s'ouvre et au retour sur l'onglet, pour qu'une photo
//  posée entre-temps paraisse sans recharger la page. Lecture seule : Team n'écrit aucune photo.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { fotoLader } from "../../../lib/fotoLader.js";
import { dpAvatarId } from "../../../lib/roles.js";

let CACHE = {};
let holen = fotoLader(CACHE);
const emLow = (e) => String(e == null ? "" : e).trim().toLowerCase();

/** La mémoire oubliée : la prochaine lecture repart au magasin. */
export function teamFotosVergessen() { CACHE = {}; holen = fotoLader(CACHE); }

/** Seule une image (data:image/…) est montrée ; tout autre contenu → null. */
export const fotoGueltig = (v) => (typeof v === "string" && v.startsWith("data:image/") ? v : null);

/** { email (minuscules) → dataURL } pour ces adresses ; `takt` relit (mémoire vidée). */
export function useTeamFotos(emails, takt = 0) {
  const liste = useMemo(() => [...new Set((emails || []).map(emLow).filter((e) => e.includes("@")))].sort(), [emails]);
  const schluessel = liste.join("|");
  const [fotos, setFotos] = useState({});
  useEffect(() => {
    let lebt = true;
    if (takt) teamFotosVergessen();
    Promise.all(liste.map((e) => holen(dpAvatarId(e)).then((v) => [e, fotoGueltig(v)], () => [e, null]))).then((paare) => {
      if (!lebt) return;
      const neu = {}; for (const [e, v] of paare) if (v) neu[e] = v;
      setFotos((alt) => (JSON.stringify(alt) === JSON.stringify(neu) ? alt : neu));
    });
    return () => { lebt = false; };
  }, [schluessel, takt]);   // eslint-disable-line react-hooks/exhaustive-deps -- liste est résumée par schluessel
  return fotos;
}
