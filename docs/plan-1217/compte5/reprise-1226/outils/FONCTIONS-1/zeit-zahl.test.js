// FONCTIONS-1 26.12. : findet Wily Zeitraum, was gefragt ist und Einschränkung ? MESS=<tsv> AUS=<json>. Nur messen, nichts ändern.
import { it } from "vitest"; import fs from "node:fs"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import * as L from "../wily-1224/_lies1225.js";
import { zeitLesen } from "../../lib/assistent/wissen/fragen/erkennen.js"; import { zeitraum } from "../../lib/assistent/wissen/fragen/werkzeug.js"; import { ausgenommen } from "../../lib/assistent/wissen/fragen/ausgenommen1226.js"; import { einschraenkung } from "../../lib/assistent/planFrage1225.js";
it("messen", async () => {
  const K = { ...L.KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an", "josan:wily_leser_vorn_1226": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); L.fragenFirmaSetzen(); await L.laden();
  const N = ["Enno Sandmark", "Linus Tannreich", "Arvid Brachfeld", "Sverre Morgental", "Joris Fernbach", "Alba Testmann", "Bruno Probst-Probe", "Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Piet Entwurf"], O = ["Musterstadt Gbf", "Testdorf BÜ", "Beispielhausen Bf", "Probeheim Strecke", "Modellingen Hbf", "Übungstal Tunnel", "Kunde Eins", "Kunde Zwei", "Kunde Drei"], aus = [];
  for (const l of fs.readFileSync(process.env.MESS, "utf8").trim().split("\n")) {
    const [drole, s, von, bis, was, art, wert] = l.split("\t"), z = zeitLesen(s, L.jetzt), da = z.genannt || z.jahrSpanne, t = da ? zeitraum({ zeit: z }) : null; let r; try { r = L.lies(s, drole); } catch (e) { r = { art: "FEHLER", text: String(e) }; }
    aus.push({ drole, s, von, bis, was, art, wert, zeit: t ? { von: t.von, bis: t.bis, ab: !!(z.spanne && z.spanne.ab) } : null, ausser: (ausgenommen(s, [...N, ...O], N) || {}).namen || null, beginn: einschraenkung(s).beginn, r: { art: r.art, ziel: r.ziel, text: r.text, voll: r.voll } });
  }
  fs.writeFileSync(process.env.AUS, JSON.stringify(aus, null, 1));
}, 600000);
