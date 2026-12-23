// PLAN 1222 · HAND — les Ketten du Kompass : la même porte et les mêmes règles que leur écran (ErsatzKetteHost, AufgabenKetteBlock, KetteSteuerung).
import { kettenRepository, definitionVon, darfBereichFuer } from "../../../../../lib/ketten/repository.js";
import { darfKetteSteuern, ketteAbbrechbar } from "../../../../ketten/steuerung.js";
import { SCHRITT_WORT } from "../../../../ketten/wortlaut.js";
import { KETTEN_NAME } from "../ablaeufe/netz.js";
import { leseFehlerFuer } from "../../../../../lib/leseFehler.js";

export const repo = kettenRepository;
/** null = nicht gelesen, jamais une liste vide. */
export async function liste() { const l = await kettenRepository.liste(); return leseFehlerFuer(["state:ketten"]) || !Array.isArray(l) ? null : l; }
export const schrittVon = (k, code) => { const d = definitionVon(k.kette, k.kontext); return (d && d.schritte.find((s) => s.code === code)) || null; };
export const schrittName = (d) => SCHRITT_WORT[d.label] || SCHRITT_WORT[`kette.schritt.${d.code}`] || d.code;
export const ketteName = (k) => KETTEN_NAME[k.kette] || "Kette";
export const darf = (drole, bereich) => !!drole && darfBereichFuer(drole)(bereich) === true;
export const steuern = darfKetteSteuern, abbrechbar = ketteAbbrechbar;
