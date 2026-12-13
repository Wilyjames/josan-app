// ============================================================
//  J2 · 13.12.2026 (Z1, point d) — LES `catch` DU MITARBEITER QUI MONTRAIENT `e.message`.
//  Constat Q8 §4.4 : antwortFehlerText (dernière branche), ProfilMaquette (sauvegarde, panne,
//  anfrage …) et le `submit` des Anträge (legacy/App.jsx, couche Z1KLARTEXT) passent maintenant
//  par lib/fehlerKlartext.js. Une panne réseau brute (« TypeError: Failed to fetch »), un code
//  serveur (42501, PGRST…) deviennent une phrase allemande ; un texte allemand reste tel quel.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { antwortFehlerText } from "../../modules/bestaetigung/kollisionGehalten.js";
import { zeile, ausfuehren } from "../lot-c-app-1111/_app.js";

const quelle = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const TECHNISCH = /TypeError|fetch|Failed|PGRST|SQLSTATE|42501|23505|undefined|\[object|Error:|rpc|app_state|state:/i;
const ROH = [new TypeError("Failed to fetch"), Object.assign(new Error("new row violates row-level security policy for table \"app_state\""), { code: "42501" }),
  Object.assign(new Error("JWT expired"), { code: "PGRST301" })];
const klar = (t) => { expect(typeof t).toBe("string"); expect(t).not.toMatch(TECHNISCH); expect(t).toMatch(/[A-ZÄÖÜ][a-zäöüß]+/); };

describe("Z1 d · les catch du Mitarbeiter disent une phrase allemande", () => {
  it("antwortFehlerText : l'erreur ordinaire passe par fehlerKlartext (plus de rohtext)", () => {
    for (const e of ROH) klar(antwortFehlerText(e));
    expect(antwortFehlerText(new Error("Netzwerkfehler"))).toBe("Netzwerkfehler");   // l'allemand inconnu reste tel quel
  });
  it("ProfilMaquette : aucun toast ne montre e.message / err.message brut", () => {
    const pm = quelle("src/modules/ma-profil/ProfilMaquette.jsx");
    expect(pm).not.toMatch(/toast\(tt\(\(?e(rr)? && e(rr)?\.message|toast\(tt\(e(rr)?\.message\)|toast\(e(rr)?\.message/);
    expect(pm).toContain('.catch((e) => toast(tt(fehlerKlartext(e) || NICHT_GESPEICHERT), "err"));');
    expect(pm.match(/toast\(tt\(fehlerKlartext\((e|err)\)\), "err"\)/g).length).toBe(7);
    for (const e of ROH) klar(fehlerKlartext(e));
  });
  it("App submit (Z1KLARTEXT, l.19765) : le toast ET le fehler de la feuille sont la phrase claire — la vraie ligne, exécutée", () => {
    const z = zeile('return{ok:geschrieben,fehler:fk}');
    const m = /\}catch\(err\)\{(.*)\}\};\s*$/.exec(z);
    expect(m, z).not.toBe(null);
    for (const e of ROH) {
      const gesagt = [];
      const r = ausfuehren(`try{throw E;}catch(err){${m[1]}}`, { E: e, tt: (s) => s, fehlerKlartext, toast: (t, art) => gesagt.push([t, art]), geschrieben: false });
      expect(r.ok).toBe(false);
      klar(r.fehler);
      expect(gesagt).toEqual([[r.fehler, "err"]]);
    }
  });
});
