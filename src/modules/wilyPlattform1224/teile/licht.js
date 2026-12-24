// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — QUAND LA SCÈNE S'ALLUME. « Start » est la première page de l'app : rien n'y saute.
//   · l'écriture du prénom et des grands chiffres (deux petits fichiers) et les trois images de la scène partent dès que « Start » est attendu (lichtRuf.js), donc
//     pendant que l'app attend encore ses données ;
//   · `data-schrift` : l'écriture est là — le salut se montre dans SON écriture, jamais dans une autre d'abord ;
//   · `data-da` : la ville, les fils et la sphère sont là, ensemble — ils s'allument d'un coup, dans la nuit déjà posée ;
//   · `data-erst` : la première fois seulement (l'entrée ne se rejoue pas à chaque retour sur « Start »).
//  Un fichier qui manque ne retient rien : le salut attend une seconde et demie au plus, la nuit reste sans décor. Sans navigateur (banc) : tout est là.
// ============================================================
import { useEffect, useState } from "react";
import stadt from "../bilder/stadt-nacht.webp";
import faeden from "../bilder/faeden.svg";
import kugel from "../bilder/kugel.webp";
import { beiRuf, lichtRufen } from "./lichtRuf.js";

const GEDULD = 1500, da = { schrift: true, bild: true }, wege = [];
let erst = true;

const bild = async (src) => { const b = new Image(); b.src = src; try { await b.decode(); } catch { /* sans ce décor : la nuit reste */ } };
const weg = (name, versprechen) => { da[name] = false; wege.push(versprechen.catch(() => {}).then(() => { da[name] = true; })); };
beiRuf(() => { if (typeof document === "object" && document.fonts && typeof document.fonts.load === "function" && typeof Image === "function" && typeof Image.prototype.decode === "function") {
  weg("schrift", Promise.race([Promise.all(["italic 400 48px Newsreader", "400 48px Newsreader"].map((s) => document.fonts.load(s))), new Promise((r) => { setTimeout(r, GEDULD); })]));
  weg("bild", Promise.all([stadt, faeden, kugel].map(bild)));
} });

/** Les marques de la scène (stil/buehne.css). */
export function useLicht() {
  const [z, sag] = useState(() => { lichtRufen(); return { ...da }; }), [neu] = useState(() => erst);
  useEffect(() => { erst = false; let lebt = true; const sieh = () => { if (lebt) sag({ ...da }); }; for (const w of wege) w.then(sieh); return () => { lebt = false; }; }, []);
  return { "data-schrift": z.schrift ? "" : undefined, "data-da": z.bild ? "" : undefined, "data-erst": neu ? "" : undefined };
}
