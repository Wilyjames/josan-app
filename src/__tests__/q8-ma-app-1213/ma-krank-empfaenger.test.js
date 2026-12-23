// ============================================================
//  J2 · 13.12.2026 (Z1, point f) — LA TUILE « KRANKMELDUNG » NOMME EXACTEMENT CEUX QUE LA CLOCHE ATTEINT.
//  Le banc JOUE le vrai bloc des cloches de `submit` (legacy/App.jsx, même découpe que P005-02) pour une
//  Krankmeldung et compare l'ensemble des adresses `dispo:<profil>` à krankEmpfaengerProfile() — ce que la
//  tuile et la feuille affichent (MaC2Einreichen.jsx). Ni plus, ni moins ; le LN-Management (lnb) n'y est pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import * as antraegeLogic from "../../modules/antraege/logic.js";
import * as einreichenZiel from "../../modules/chat/einreichenZiel.js";
import { KRANK_AU_OHNE_NETZ_GLOCKE } from "../../lib/files.js";
import { luAn, LU_SCHALTER } from "../../modules/abwesenheit/luSchalter.js";
import { krankEmpfaengerProfile, krankEmpfaengerText, KRANK_ZIEL_FEST, antragZielMitGlocke } from "../../modules/ma-einreichen/krankEmpfaenger.js";
import { antragZiel } from "../../modules/antraege/logic.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const MA = readFileSync(new URL("../../modules/ma-einreichen/MaC2Einreichen.jsx", import.meta.url), "utf8");
const ENDE_JOURNAL = '.catch(e=>console.warn("[antrag] Verlauf",e));';
function glockenBlock() {
  const a = APP.indexOf('logEreignis({domaene:"antraege",aktion:"antrag_eingereicht"');
  const b = APP.indexOf(ENDE_JOURNAL, a);
  const c = APP.indexOf("if(auOhneNetz)return toast(KRANK_AU_OHNE_NETZ_TEXT", b);
  if (a < 0 || b < 0 || c < 0) throw new Error("bloc des cloches introuvable dans App.jsx (submit)");
  return APP.slice(b + ENDE_JOURNAL.length, c);
}
async function glocken(typ) {
  const gesendet = [];
  const notificationsRepository = { sende: async (n) => { gesendet.push(n); return n; }, sendeAlle: async (l) => { for (const n of l || []) gesendet.push(n); return l; } };
  const S = { ...antraegeLogic, ...einreichenZiel, typ, name: "Test Person", antragId: "j2-k1", payload: { von: "2026-12-14" },
    auOhneNetz: false, KRANK_AU_OHNE_NETZ_GLOCKE, notificationsRepository, luAn, LU_SCHALTER, dokOhneNetz: false, ANHANG_OHNE_NETZ_GLOCKE: "",
    glockenTag: (x) => x, tt: (s) => s, console: { ...console, warn: () => {} } };
  await new Function("S", "with(S){" + glockenBlock() + "}")(S);
  await new Promise((r) => setTimeout(r, 0));
  return gesendet;
}

describe("Z1 f · Krankmeldung : la tuile dit les vrais destinataires", () => {
  it("les cloches réelles (bloc de submit joué) = krankEmpfaengerProfile(), exactement", async () => {
    const an = [...new Set((await glocken("krank")).map((n) => n.an))].sort();
    expect(an).toEqual(krankEmpfaengerProfile().map((d) => "dispo:" + d).sort());
    expect(an).not.toContain("dispo:lnb");
  });
  it("le texte : les noms des profils de l'app, le fil d'abord", () => {
    expect(krankEmpfaengerText()).toBe("Verwaltung, Lohnbuchhaltung, Einsatzleitung, Geschäftsführung, Teamleiter & Administrator");
    expect(krankEmpfaengerText()).not.toMatch(/LN-Management/);
  });
  it("KRANK_ZIEL_FEST = ANTRAG_ZIELE.krank d'App.jsx (sinon la liste dériverait)", () => {
    expect(APP).toContain('const ANTRAG_ZIELE={krank:[' + KRANK_ZIEL_FEST.map((d) => '"dispo:' + d + '"').join(",") + "],");
  });
  // MA-TELEFON (23.12.2026, a825d49a23c) : la tuile dit « Geht sofort ans Büro », la feuille qu'elle ouvre nomme chaque destinataire.
  it("la tuile dit « ans Büro » ; la tête de la feuille et sa phrase lisent krankEmpfaengerText (plus le seul fil « Verwaltung & Lohnbuchhaltung »)", () => {
    expect(MA.match(/<b>Krank&shy;meldung<\/b>\s*<small>Geht sofort ans Büro<\/small>/g)).toHaveLength(1);
    expect(MA.match(/<small>\{"an " \+ krankEmpfaengerText\(\)\}<\/small>/g)).toHaveLength(1);
    expect(MA).toContain('"Geht sofort an " + krankEmpfaengerText() + ". Die Einsatzleitung bestätigt sie und plant deine Schichten um."');
    expect(MA).not.toContain('einreichenAbteilungLabel("krank")');
  });
  it("la modale Antrag de l'ancienne App (couche Z1ANTRAGMODAL) : « an / Kommt an / Geht direkt an » = les profils des cloches du submit", async () => {
    const an = [...new Set((await glocken("krank")).map((n) => n.an.split(":")[1]))].sort();
    expect(antragZielMitGlocke("krank").kommtAn).toBe(krankEmpfaengerText());
    expect(krankEmpfaengerText().split(/, | & /).sort()).toEqual(an.map((d) => ({ verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung", einsatzleiter: "Einsatzleitung", chefin: "Geschäftsführung", teamleiter: "Teamleiter", master: "Administrator" })[d] || d).sort());
    expect(antragZielMitGlocke("krank").entscheiden).toEqual(antragZiel("krank").entscheiden);   // « Entscheidet » inchangé
    for (const t of ["urlaub", "vorschuss", "gespraech", "sonstige", "tausch"]) expect(antragZielMitGlocke(t)).toEqual(antragZiel(t));   // les autres types : tels quels
    const z = APP.split("\n");
    expect(z[21986].match(/\(antragZielMitGlocke\(typ\)\)/g).length).toBe(2);
    expect(z[22040]).toContain('tt("Geht direkt an")+" "+tt(krankEmpfaengerText())');
    expect(APP).not.toContain('antragZiel("krank").kommtAn');
  });
});
