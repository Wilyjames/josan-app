// FAUX OUTIL (banc piege-proxys-1112) : il lit le proxy qu'un outil lirait (npm, yarn, global-agent, docker…)
// dans la variable NOMMÉE en argument. S'il pointe sur le piège (127.0.0.1:$PIEGE_PORT), il y tente un
// CONNECT registry.npmjs.org:443, que le piège doit COMPTER. Sinon il NE SORT PAS : il écrit seulement
// « HORS-PIEGE <nom> » (jamais la valeur). Aucune connexion hors de 127.0.0.1, jamais.
import http from "node:http";
const nom = process.argv[2]; const v = process.env[nom];
if (!v) { console.log(`ABSENT ${nom}`); process.exit(0); }
let u; try { u = new URL(v); } catch { console.log(`ILLISIBLE ${nom}`); process.exit(0); }
if (u.hostname !== "127.0.0.1" || u.port !== String(process.env.PIEGE_PORT)) { console.log(`HORS-PIEGE ${nom}`); process.exit(0); }
const q = http.request({ host: "127.0.0.1", port: Number(u.port), method: "CONNECT", path: "registry.npmjs.org:443" });
q.on("connect", (r) => { console.log(`PIEGE ${nom} ${r.statusCode}`); process.exit(0); });
q.on("error", () => { console.log(`PIEGE-ERREUR ${nom}`); process.exit(0); });
q.end();
