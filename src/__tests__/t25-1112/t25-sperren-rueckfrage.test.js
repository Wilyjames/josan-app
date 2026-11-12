// ============================================================================
//  T25 v3 · ÉCRAN — la restauration d'une photo DEMANDE un OUI quand elle changerait les verrous de paie
//  (choix du propriétaire, M2 13:56Z). DONNÉES INVENTÉES.
//  ① aucun changement de verrou (prüfen : bestaetigung_noetig false) → la restauration part, sans question,
//    sur la photo telle quelle (sans marque) ;
//  ② mois rouverts / Freigaben retirées → la question en allemand liste « Monat » et « MA-Ref » (aucun nom,
//    aucun montant) ; NON → rien n'est lancé (null) ; OUI → la restauration part sur une COPIE marquée
//    SPERREN_BESTAETIGT (Symbol : invisible pour JSON et Object.keys, la photo d'origine reste intacte) ;
//  ③ photo sans tables, démo, serveur sans la fonction (PGRST202 / 42883) → pas de question (comme aujourd'hui) ;
//    toute AUTRE erreur de prüfen ARRÊTE (on ne restaure pas à l'aveugle) ;
//  ④ DiagnoseView : les DEUX appels de backupWiederherstellen passent par mitSperrenRueckfrage, la copie
//    marquée voyage jusqu'au chemin sans filet ; appels mot pour mot ceux d'avant ; lignes inchangées.
// ============================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { mitSperrenRueckfrage, sperrenText, SPERREN_FRAGE, SPERREN_BESTAETIGT } from "../../modules/diagnose/sperrenRueckfrage.js";

const OFFEN = { monate_wieder_offen: ["2026-09"], monate_neu_geschlossen: [], freigaben_weg: [{ monat: "2026-10", mitarbeiter_ref: "ma-17" }], freigaben_neu: [], bestaetigung_noetig: true };
const RUHIG = { monate_wieder_offen: [], monate_neu_geschlossen: [], freigaben_weg: [], freigaben_neu: [], bestaetigung_noetig: false };
const OBJ = { tabellenSicherungId: "s-1" };

describe("T25 v3 · écran : confirmation des verrous de paie", () => {
  it("① rien ne change aux verrous → pas de question, pas d'option", async () => {
    const laeufe = [], fragen = [];
    const r = await mitSperrenRueckfrage(OBJ, async (o) => { laeufe.push(o); return "fertig"; }, { pruefen: async () => RUHIG, fragen: async (x) => { fragen.push(x); return true; } });
    expect(r).toBe("fertig");
    expect(laeufe.length).toBe(1);
    expect(laeufe[0]).toBe(OBJ);                               // la photo telle quelle
    expect(laeufe[0][SPERREN_BESTAETIGT]).toBeUndefined();
    expect(fragen).toEqual([]);
  });

  it("② mois rouvert + Freigabe retirée → question allemande ; NON = rien ; OUI = sperrenBestaetigt", async () => {
    const laeufe = [], gefragt = [];
    const nein = await mitSperrenRueckfrage(OBJ, async (o) => { laeufe.push(o); return "x"; }, { pruefen: async (id) => (expect(id).toBe("s-1"), OFFEN), fragen: async (x) => { gefragt.push(x); return false; } });
    expect(nein).toBeNull();
    expect(laeufe).toEqual([]);
    expect(gefragt[0].titel).toBe(SPERREN_FRAGE);
    expect(gefragt[0].gefahr).toBe(true);
    expect(gefragt[0].text).toContain("Büro-Monat 2026-09 wird wieder geöffnet");
    expect(gefragt[0].text).toContain("Lohnfreigabe 2026-10 · MA-Ref ma-17 wird zurückgenommen");
    expect(gefragt[0].text).not.toMatch(/€|\d+,\d\d/);
    const ja = await mitSperrenRueckfrage(OBJ, async (o) => { laeufe.push(o); return "ok"; }, { pruefen: async () => OFFEN, fragen: async () => ({ ok: true }) });
    expect(ja).toBe("ok");
    expect(laeufe.length).toBe(1);
    expect(laeufe[0]).not.toBe(OBJ);                           // une copie : la photo d'origine reste intacte
    expect(laeufe[0][SPERREN_BESTAETIGT]).toBe(true);
    expect(OBJ[SPERREN_BESTAETIGT]).toBeUndefined();
    expect(SPERREN_BESTAETIGT).toBe(Symbol.for("josan.sperrenBestaetigt"));   // la clé que lib/backup.js lit
    expect(JSON.parse(JSON.stringify(laeufe[0]))).toEqual(OBJ);               // rien de la marque n'est écrit
    expect(Object.keys(laeufe[0])).toEqual(Object.keys(OBJ));
    // un « { ok: false } » de la boîte vaut NON
    expect(await mitSperrenRueckfrage(OBJ, async () => "x", { pruefen: async () => OFFEN, fragen: async () => ({ ok: false }) })).toBeNull();
  });

  it("② le texte couvre les quatre listes", () => {
    const t = sperrenText({ monate_wieder_offen: ["2026-09"], monate_neu_geschlossen: ["2026-08"], freigaben_weg: [{ monat: "2026-10", mitarbeiter_ref: "a" }], freigaben_neu: [{ monat: "2026-07", mitarbeiter_ref: "b" }] });
    expect(t.split("\n")).toEqual([
      "Büro-Monat 2026-09 wird wieder geöffnet",
      "Büro-Monat 2026-08 wird geschlossen",
      "Lohnfreigabe 2026-10 · MA-Ref a wird zurückgenommen",
      "Lohnfreigabe 2026-07 · MA-Ref b wird wieder erteilt",
    ]);
  });

  it("③ sans tables / sans fonction serveur → comme aujourd'hui ; autre erreur → arrêt", async () => {
    const lauf = async (o) => o;
    const leer = {};
    expect(await mitSperrenRueckfrage(leer, lauf, { pruefen: async () => { throw new Error("nie"); } })).toBe(leer);
    expect(await mitSperrenRueckfrage(OBJ, lauf, { pruefen: async () => null })).toBe(OBJ);
    await expect(mitSperrenRueckfrage(OBJ, lauf, { pruefen: async () => { throw Object.assign(new Error("Diese Rolle darf keine Tabellen wiederherstellen"), { code: "42501" }); } }))
      .rejects.toThrow(/Sperren konnten nicht geprüft werden/);
  });

  it("④ DiagnoseView : les deux restaurations passent par la question, l'option va jusqu'au chemin sans filet", () => {
    const src = fs.readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");
    expect(src.split("\n").length).toBe(1537);
    const importZeile = src.split("\n").find((l) => l.includes('from "../sperrenRueckfrage.js"'));
    expect(importZeile.split("//")[0]).toMatch(/import \{ mitSperrenRueckfrage \} from "\.\.\/sperrenRueckfrage\.js";/);   // hors commentaire
    const aufrufe = src.split("\n").filter((l) => l.includes("backupWiederherstellen(") && l.includes("wiederherstellenMitRueckfrage("));
    expect(aufrufe.length).toBe(2);
    for (const [l, v] of aufrufe.map((l) => [l, l.includes("vorMonat") ? "vorMonat" : "obj"])) {
      // la copie (marquée ou non) prend le NOM de la photo : les deux chemins (normal ET sans filet) la reçoivent
      expect(l).toContain(`mitSperrenRueckfrage(${v}, (${v}) => wiederherstellenMitRueckfrage(() => backupWiederherstellen(${v}, { wer: adminName(), rolle: props.drole }), { tt, ohne: () => backupWiederherstellen(${v}, { wer: adminName(), rolle: props.drole, ohneRueckweg: true }) }), { tt })`);
    }
  });
});
