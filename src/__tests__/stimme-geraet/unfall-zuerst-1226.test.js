// 26.12.2026 — FONCTIONS-2 : ein erzählter Unfall wird nie nur eine Nachricht ans Büro ; « Zuerst helfen, 112 » kommt zuerst.
import { it, expect } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { lies, laden, firmaSetzen, KARTE } from "../wily-1224/_lies1225.js";
it("ein Unfall, wie die Leute ihn sagen : zuerst helfen ; Stau, « kein Unfall » und ein bestellter Brief bleiben", async () => {
  const K = { ...KARTE, "josan:wily_trainiert_1225": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); const r = (s) => lies(s, "mitarbeiter");
  for (const s of ["Ich hatte einen Unfall", "Ich hatte einen kleinen Unfall", "Es gab einen kleinen Unfall", "Wir hatten einen kleinen Unfall", "Ich hatte einen Autounfall", "Ich hatte heute früh einen kleinen Verkehrsunfall"]) expect(r(s).text, s).toMatch(/Zuerst helfen.*112/u);
  for (const s of ["Wir stehen im Stau wegen einem Unfall", "Es gab keinen Unfall", "Schreib dem Büro: Ich hatte einen kleinen Unfall"]) expect(r(s).text, s).not.toMatch(/Zuerst helfen/u);
}, 60000);
