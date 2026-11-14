import { jsStellen, sqlStellenAus, schemaLesen, bestandLesen, neueStellen } from "./wt-t41v2/scripts/rechte/rollen-inventar.mjs";
const st = [...jsStellen(), ...sqlStellenAus(await schemaLesen())];
const neu = neueStellen(st, bestandLesen());
console.log(JSON.stringify(neu.map(s => ({ sig: s.sig, art: s.art, ort: `${s.datei}:${s.zeile}`, rollen: s.rollen })), null, 1));
process.exit(0);
