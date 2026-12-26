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
import { sdZumTag } from "../../lib/lohn.js"; import { euro } from "../../lib/format.js"; import { heuteIso } from "../../lib/dates.js"; import { unterMindestlohn } from "../../lib/mindestlohn1226.js";
import { stundenlohnWartend, stundenlohnWartendAbo, STUNDENLOHN_WARTET_TEXT } from "./stundenlohnTabelle.js";

/** Der Satz dieses Feldes an einem Tag : eine Kondition mit « gültig ab » zählt schon mit. */
const satzAm = (maId, feld, wert, heute) => (tag) => { if (tag === heute) return wert; const s = sdZumTag({ loehne: { [maId]: { [feld]: wert } } }, tag), l = s && s.loehne && s.loehne[maId]; return l && l[feld] != null ? l[feld] : wert; };
/** Z4 26.12 : der Hinweis steht am Satz selbst. Er ändert und sperrt nichts. */
export function MindestlohnHinweis({ maId, feld, wert }) {
  const heute = heuteIso(), u = String(feld || "").startsWith("zusatz:") ? null : unterMindestlohn(satzAm(maId, feld, wert, heute), heute);
  if (!u) return null;
  const tag = u.ab.split("-").reverse().join("."), ganz = `${tag ? `${tt("ab")} ${tag} ` : ""}${tt("unter Mindestlohn")} (${euro(u.grenze)})`;
  return createElement("small", { className: "lohn-mindest", role: "note", "data-testid": "unter-mindestlohn", title: ganz, "aria-label": ganz }, [tt("Mindestlohn"), euro(u.grenze), tag ? `${tt("ab")} ${tag}` : ""].filter(Boolean).map((z) => createElement("span", { key: z }, z)));
}

export default function StundenlohnFeld({ maId, feld, value, ...rest }) {
  const w = useSyncExternalStore(stundenlohnWartendAbo, () => stundenlohnWartend(maId, feld), () => stundenlohnWartend(maId, feld));
  return createElement(Fragment, null,
    createElement(TarifFeld, { ...rest, "data-lohnfeld": `${maId}:${feld}`, value: w ? w.wert : value }),
    w && w.ohneNetz
      ? createElement("span", { className: "fns", role: "status", "data-testid": "stundenlohn-wartet" }, "⏳ " + tt(STUNDENLOHN_WARTET_TEXT))
      : null,
    createElement(MindestlohnHinweis, { maId, feld, wert: w ? w.wert : value }));
}
