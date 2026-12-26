// A5 · 26.12.2026 — Die Adresse einer Baustelle (plan-f14), unverändert aus alltag.js : dort und in sofort1226.js dieselbe Antwort. PUR.
import { baustellenAdresse } from "../../../../baustellen-adresse.js";
import { satz, schichtenIn, einmal, plusTage, txt } from "../werkzeug.js";

const PLAN = { view: "plan" }, klein = (t) => txt(t).toLowerCase();
export function adresseVon(x, wo) {
  const adr = baustellenAdresse(x.sd.baustellenAdr || {}, wo), tp = einmal(schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 13) }).filter((e) => klein(e.baustelle) === klein(wo)).map((e) => e.tp));
  return satz(adr ? `${wo}: ${adr}.` : `${wo}: Es ist keine Adresse eingetragen.`, tp.map((t) => ({ text: `Treffpunkt im Plan: ${t}`, ziel: PLAN })), { ziel: PLAN });
}
