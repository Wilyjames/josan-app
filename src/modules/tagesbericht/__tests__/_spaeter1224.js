// MA-TELEFON (26.12.2026) — deux corrections du 24.12 reprennent par ancre le corps VIVANT du moteur : 003900 (plus de plafond écrit en dur) et 006800 (le nom du profil
// dans la relance). Un inverse d'avant le 24.12 rend le corps de SA date, sans elles : on les rejoue (elles sont rejouables), et les deux mondes se comparent de nouveau.
import fs from "node:fs";
import path from "node:path";
export const SPAETER_1224 = ["20261224003900_netz_motor_ohne_obergrenze_1224.sql", "20261224006800_eskalation_profilname_1224.sql"];
export const spaeter1224 = async (db) => { for (const f of SPAETER_1224) await db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8")); };
/** Le texte d'un corps d'avant le 24.12, avec les trois lignes de 003900 ; chaque ancre exactement une fois, sinon il casse. */
export const ohneObergrenze = (s) => [["greatest(0, least(500, (w ->> 'max_aktionen_pro_lauf')::numeric::int))", "greatest(0, (w ->> 'max_aktionen_pro_lauf')::numeric::int)"], ["greatest(0, least(200, (w ->> 'max_glocken_pro_lauf')::numeric::int))", "greatest(0, (w ->> 'max_glocken_pro_lauf')::numeric::int)"],
  ["greatest(1, least(50, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int))", "greatest(1, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int)"]].reduce((t, [alt, neu]) => { if (t.split(alt).length !== 2) throw new Error(`Anker nicht genau einmal: ${alt}`); return t.replace(alt, () => neu); }, s);
