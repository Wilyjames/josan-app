// node --import ./scripts/motoren-1225/uhr.mjs … : der ganze Lauf (Bank, Datenbank, Browser) lebt am Montag dieser Woche, 06:00 Uhr Berlin. Nur für Messungen, nie in der App.
const echt = Date, jetzt = echt.now(), teile = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", weekday: "short", hour: "numeric", minute: "numeric", second: "numeric", hour12: false }).formatToParts(new echt(jetzt)), z = (n) => Number((teile.find((x) => x.type === n) || {}).value);
const nr = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(teile.find((x) => x.type === "weekday").value), um = Number(process.env.UHR_STUNDE || 6);
globalThis.__verschiebung = Number(process.env.UHR_VERSCHIEBUNG || ((um * 3600 - (nr * 86400 + (z("hour") % 24) * 3600 + z("minute") * 60 + z("second"))) * 1000));
globalThis.__uhrText = (d) => `if (!globalThis.__uhrDa) { globalThis.__uhrDa = 1; const E = Date; const D = class extends E { constructor(...a) { if (a.length) super(...a); else super(E.now() + ${d}); } static now() { return E.now() + ${d}; } }; globalThis.Date = D; }`;
(0, eval)(globalThis.__uhrText(globalThis.__verschiebung)); process.env.UHR_VERSCHIEBUNG = String(globalThis.__verschiebung);
// auch die Rechner im Hintergrund (Worker) : ihr Skript bekommt dieselbe Uhr vorangestellt
import http from "node:http"; import { syncBuiltinESMExports } from "node:module";
const alt = http.createServer; http.createServer = (h) => alt((q, a) => { if (["worker", "sharedworker"].includes(q.headers["sec-fetch-dest"])) { const w = a.writeHead.bind(a); a.writeHead = (...x) => { const r = w(...x); a.write(globalThis.__uhrText(globalThis.__verschiebung) + ";\n"); return r; }; } return h(q, a); }); syncBuiltinESMExports();
