// ============================================================
//  P059-6 (11.11.2026) — LE CHAMP D'UN STUNDENLOHN QUI N'OUBLIE PAS LA SAISIE.
//
//  Un `TarifFeld` (mêmes props, même frappe, mêmes valeurs émises) qui lit en
//  plus la marque d'attente de `stundenlohnTabelle.js` : tant que l'écriture de
//  CE champ (`maId`, `feld` — les clés de `setLohnSatz` / `setMaZusatz`) court,
//  il montre la SAISIE et non la valeur du magasin ; sans réseau il dit
//  « ⏳ wird gesendet ». Rien n'est écrit ici : le champ n'est qu'un miroir.
//
//  Sans JSX (fichier .js) : App.jsx l'importe à côté de `stundenlohnTabelle.js`,
//  dans le même morceau — pas d'écran chargé d'avance (banc lenteur-0611 l1).
// ============================================================
import { createElement, Fragment, useSyncExternalStore } from "react";
import TarifFeld from "../../components/TarifFeld.jsx";
import { tt } from "../../i18n.js";
import { stundenlohnWartend, stundenlohnWartendAbo, STUNDENLOHN_WARTET_TEXT } from "./stundenlohnTabelle.js";

export default function StundenlohnFeld({ maId, feld, value, ...rest }) {
  const w = useSyncExternalStore(stundenlohnWartendAbo, () => stundenlohnWartend(maId, feld), () => stundenlohnWartend(maId, feld));
  return createElement(Fragment, null,
    createElement(TarifFeld, { ...rest, "data-lohnfeld": `${maId}:${feld}`, value: w ? w.wert : value }),
    w && w.ohneNetz
      ? createElement("span", { className: "fns", role: "status", "data-testid": "stundenlohn-wartet" }, "⏳ " + tt(STUNDENLOHN_WARTET_TEXT))
      : null);
}
