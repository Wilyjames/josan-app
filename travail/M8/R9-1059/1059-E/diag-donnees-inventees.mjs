// données INVENTÉES pour éprouver diag.mjs : nom unique, conf2 par nom (3 Schichten bestätigt) + une entrée « <tag>_<maId> » partielle
const W = process.argv[2]; const imp = (p) => import(W + "/" + p);
const { leereZelle } = await imp("src/modules/einsatzsteuerung/logic.js"); const { weekEinsaetze } = await imp("src/lib/woche.js"); const { sKey } = await imp("src/modules/bestaetigung/logic.js");
const fs = await import("node:fs"); const karte = JSON.parse(fs.readFileSync("/home/user/bus/travail/M4/controle/carte-prod-g6-plus5.json", "utf8"));
const TAG = "09.11-15.11.26", MONDAY = "2026-11-09T00:00:00.000Z", NAME = "Erfunden Solo", ID = "f-solo";
const jour = (on) => ({ uhrzeit: on ? "07:00-11:00" : "", kunde: on ? "Erfunden Kunde" : "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" });
const w = { tag: TAG, monday: MONDAY, blocks: [{ addr: "", rechnr: "", mat: [], titles: Array(7).fill(null).map((_, d) => (d < 3 ? "Erfunden Baustelle" : "")), days: Array(7).fill(null).map((_, d) => jour(d < 3)),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (d < 3 ? { ...leereZelle(), funktion: "Sakra", gemeldet: NAME, maId: ID } : leereZelle())) }] }] };
const es = weekEinsaetze(w); const alle = {}; for (const e of es) alle[sKey(e)] = { st: "bestaetigt", ts: "2026-11-08T08:00:00.000Z" };
const conf2 = { [`${TAG}_erfunden solo`]: { name: NAME, schichten: alle }, ...(process.argv[3] === "maid" ? { [`${TAG}_${ID}`]: { name: NAME, maId: ID, schichten: { [sKey(es[0])]: { st: "bestaetigt", ts: "2026-11-08T09:00:00.000Z" } } } } : {}) };
const keys = { "app:stammdaten": { mitarbeiter: [{ id: ID, name: NAME, stundenlohn: 15 }, { id: "f-autre", name: "Erfunden Autre", stundenlohn: 15 }] }, "plan:index": [TAG], ["plan:week:" + TAG]: w, "state:lohnkonfig": { nurBestaetigt: true }, "state:conf2": conf2, "state:conf": {} };
process.stdout.write(JSON.stringify({ keys, karte }));
