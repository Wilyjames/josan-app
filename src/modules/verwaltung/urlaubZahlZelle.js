// ============================================================
//  M9 (01.12) · hint-rot-latent ④ — la cellule des trois ZahlFeld de l'onglet Urlaub (VerwaltungBereich.jsx:2096-2098).
//  Depuis 8a42010c30 (MOBIL-B P2-7), Anspruch / Genommen / Übertrag sont des ZahlFeld : une frappe illisible rend
//  `span.hint.rot.zahl-feld-fehler` (ZahlFeld.jsx:101) DANS le `td.r`, qui hérite `white-space:nowrap` (styles.js:436,
//  `td.r,th.r`). Mesuré dans Chromium (hint-rot-urlaub-zahlfeld-chromium.test.js) : le message ne se replie pas et
//  sort de la carte ; `.sec-b` / `.sec` (overflow:hidden) en coupent la fin — l'erreur n'est lue qu'en partie.
//  Sous la clé client AUS `ui:fuenf_maengel_1201` (lib/fuenfMaengel.js), la cellule se replie (style en ligne, propre
//  à ces trois cellules ; aucune feuille commune). AUS : aucun attribut style, le rendu d'hier. Aucune valeur ni aucun
//  calcul de paie n'est touché : seul le repli du texte de la cellule change.
// ============================================================
import { fuenfMaengelAn } from "../../lib/fuenfMaengel.js";

export const URLAUB_ZAHL_ZELLE = Object.freeze({ whiteSpace: "normal" });

/** Le style de la cellule d'un ZahlFeld de l'onglet Urlaub : `undefined` sous AUS (rien n'est rendu), le repli sous AN. */
export function urlaubZahlZelle() { return fuenfMaengelAn() ? URLAUB_ZAHL_ZELLE : undefined; }
