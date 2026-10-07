// Les Kästen d'une sauvegarde qui ne portent que des cases vides (l'ancienne
// heure par défaut, sans nom, sans personne, sans matériel). Lecture seule.
import fs from "node:fs";
import { unpackWeek } from "../src/lib/woche.js";
const t = (v) => String(v == null ? "" : v).trim();
const sich = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
for (const sw of sich.wochen) {
  const w = unpackWeek(sw.week);
  const leer = [], voll = [];
  w.blocks.forEach((b, bi) => {
    const titel = (b.titles || []).some((x) => t(x));
    const pers = (b.pers || []).some((p) => (p.perDay || []).some((x) => t(x && x.funktion) || t(x && x.gemeldet) || t(x && x.abgerechnet)));
    const mat = (b.mat || []).some((m) => m && t(m.name));
    const tage = (b.days || []).map((D) => D || {});
    const nurStandard = tage.every((D) => !t(D.uhrzeit) || t(D.uhrzeit) === "07:00-15:00");
    const sonst = tage.some((D) => t(D.kunde) || t(D.anr) || t(D.status) || t(D.ln) || t(D.lo) || t(D.re) || D.z);
    (!titel && !pers && !mat && nurStandard && !sonst ? leer : voll).push(bi);
  });
  console.log(sw.tag, "Kästen:", w.blocks.length, "| vides:", leer.length, JSON.stringify(leer), "| pleins:", voll.length);
}
