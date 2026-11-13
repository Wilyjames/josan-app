// C6 · complément #210/#211 au RENDU-C6 (…trd7) — lit c6-harnais-sorties.json (COMPTES seulement), écrit 3 lignes.
// usage : node complement.mjs [<sorties.json>]   (défaut : à côté de ce fichier)
import { readFileSync } from "node:fs";
const f = process.argv[2] || new URL("./c6-harnais-sorties.json", import.meta.url);
const r = JSON.parse(readFileSync(f, "utf8"));
const l = (k) => { const z = r[k]; if (!z) throw new Error(`clé absente : ${k}`); return z; };
const a = l("#210 lohn:feiertag_stundengenau"), b = l("#211 lohn:minijob_baustelle_mindest"), base = r.base || {};
const ok = (z) => z.lignes_baissent === 0 && z.ma_qui_perdent === 0 ? "0 baisse (attendu)" : `ÉCART : ${z.lignes_baissent} lignes baissent, ${z.ma_qui_perdent} MA perdent → NE PAS ALLUMER, à analyser`;
console.log(`- #210 lohn:feiertag_stundengenau : ${a.lignes_montent} lignes de paie (MA × mois) montent, ${a.ma_qui_gagnent} MA gagnent, ${a.mois_touches} mois touchés ; ${ok(a)}.`);
console.log(`- #211 lohn:minijob_baustelle_mindest : ${b.lignes_montent} lignes montent, ${b.ma_qui_gagnent} MA gagnent, ${b.mois_touches} mois touchés ; ${ok(b)}.`);
console.log(`- Base du calcul : ${base.semaines} semaines, ${base.einsaetze} Einsätze, ${base.mois} mois, nurBestaetigt=${base.nurBestaetigt} ; ordre d'allumage inchangé (#213 → #209 → #211 → #210 → #212) si 0 baisse.`);
