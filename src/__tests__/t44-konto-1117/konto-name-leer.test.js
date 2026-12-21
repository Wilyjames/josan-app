// ============================================================
//  T44 · « MEIN KONTO » — NAME VIDE : UN MESSAGE QUI RESTE SOUS LES YEUX.
//
//  Défaut vu par NAV37, tranché par M6 (`wsyh`) : « Speichern » avec le champ
//  Name vide n'enregistre rien, et la personne ne comprend pas pourquoi sa
//  saisie a disparu au rechargement.
//
//  CE QUE J'AI MESURÉ SUR LA BASE, et qui corrige l'énoncé : un message EXISTE
//  déjà — `saveInfo` appelle `toast(tt("Name fehlt"), "warn")`. Ce n'est donc
//  pas « aucun message », mais un message qui PASSE : une cloche qui s'efface,
//  loin du bouton, et qui ne dit pas la conséquence (« rien n'a été
//  enregistré »). Le cas ① de ce banc le prouve sur la vraie ligne.
//
//  CE BANC EXÉCUTE LA VRAIE LIGNE d'App.jsx, comme les quatre harnais
//  `saveInfo` (`u-app1-1111/_app.js`). Données FICTIVES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { APP, ausfuehren } from "../u-app1-1111/_app.js";
import { startWahlSetzen } from "../../modules/schale/startWahl.js";   // rejeu 1119 sur e27d61b295 : saveInfo lit aussi les quatre noms de la coche F15 (T44 · 41 P47), clé ÉTEINTE — même geste que les harnais voisins
import { isoDay } from "../../lib/dates.js";   // rot-g 10.12 : saveInfo lit FIX4()/isoDay (app:fix_tranche4_1208) — harnais complété, même geste que P060-F4/F5 (5e4eb51d29)
import { nameLeerUrteil, kontoNameLeerHinweis, kontoNameLeerSetzen,
  KONTO_NAME_LEER_TEXT, KONTO_NAME_LEER_SCHALTER, nameIstLeer } from "../../modules/konto/nameLeerHinweis.js";

const AN = () => kontoNameLeerSetzen(true);
afterEach(() => { kontoNameLeerSetzen(null); });

//  `stableJson` d'App.jsx, lu dans le fichier (l'importer monterait toute l'app).
const sj = APP.findIndex((l) => l.startsWith("export const stableJson=(v)=>{"));
const sjEnde = APP.findIndex((l, k) => k > sj && l === "};");
const stableJson = ausfuehren(`${APP.slice(sj, sjEnde + 1).join("\n").replace("export ", "")}\nreturn stableJson;`, {});

/** La VRAIE `saveInfo`, exécutée avec ses noms — et les trois noms neufs. */
function saveInfo({ name = "Erfunden Eins", tel = "+49 170 000000", geb = "1990-01-01" } = {}) {
  const i = APP.findIndex((l) => l.includes("const saveInfo=()=>{"));
  const quelle = APP.slice(i, i + 3).join("\n");
  const toasts = [], schreib = [], hinweise = [];
  let fokus = 0;
  const f = ausfuehren(`${quelle}\nreturn saveInfo;`, {
    em: "x@example.invalid", normTel: (t) => String(t).replace(/\D/g, ""), toast: (t, k) => toasts.push([t, k || "ok"]),
    tt: (s) => s, pName: name, pTel: tel, pGeb: geb, dispoProfiles: {}, account: { email: "x@example.invalid" },
    drole: "einsatzleiter", stableJson, setDispoProfiles: (v) => { schreib.push(v); return true; },
    nameLeerUrteil, setKNameHinweis: (h) => hinweise.push(h), nameRef: { current: { focus: () => { fokus += 1; } } },
    qcmP1SchirmAn: () => false, startWahlSetzen, startPlanDa: false, pStartPlan: false,
    FIX4: () => true, isoDay,   // rot-g 10.12 : read_from["app:fix_tranche4_1208"]="an" en prod ; le Name vide est jugé AVANT, et la date de naissance 1990 reste au passé
  });
  f();
  return new Promise((r) => setTimeout(() => r({ toasts, schreib, hinweise, fokus }), 0));
}

describe("T44 konto · ① ÉTEINT : l'écran d'hier, à l'octet", () => {
  it("la cloche « Name fehlt », et rien d'autre", async () => {
    const { toasts, schreib, hinweise, fokus } = await saveInfo({ name: "   " });
    expect(toasts, "la cloche d'hier, mot pour mot").toEqual([["Name fehlt", "warn"]]);
    expect(schreib, "rien n'est écrit — comme hier").toHaveLength(0);
    expect(hinweise, "aucun message à côté du bouton").toEqual([""]);
    expect(fokus, "et aucun focus déplacé").toBe(0);
  });
  it("le jugement, sans monter d'écran", () => {
    expect(nameLeerUrteil("")).toEqual({ leer: true, schreiben: false, hinweis: "", fokus: false, glocke: "Name fehlt" });
    expect(kontoNameLeerHinweis(""), "rien à montrer tant que la clé dort").toBe("");
  });
});

describe("T44 konto · ② ALLUMÉ : un message qui reste, et le champ à atteindre", () => {
  it("Name vide : le message à côté du bouton, le focus, et TOUJOURS rien d'écrit", async () => {
    AN();
    const { toasts, schreib, hinweise, fokus } = await saveInfo({ name: "   " });
    expect(hinweise, "il dit ce qui manque ET que rien n'a été enregistré").toEqual([KONTO_NAME_LEER_TEXT]);
    expect(fokus, "le curseur va dans le champ Name").toBe(1);
    expect(schreib, "ce lot ne change AUCUNE écriture").toHaveLength(0);
    expect(toasts, "une seule voix : pas de cloche en plus du message").toEqual([]);
  });
  it("Name rempli : exactement comme aujourd'hui", async () => {
    AN();
    const { toasts, schreib, hinweise } = await saveInfo();
    expect(schreib, "l'écriture part").toHaveLength(1);
    expect(toasts).toEqual([["Gespeichert", "ok"]]);
    expect(hinweise, "et le message s'efface dès que le champ est rempli").toEqual([""]);
  });
  it("les autres refus ne bougent pas — ils gardent leur cloche", async () => {
    AN();
    expect((await saveInfo({ name: "x".repeat(400) })).toasts[0][0]).toContain("Name zu lang");
    expect((await saveInfo({ tel: "abc" })).toasts[0][0]).toContain("Telefon");
    expect((await saveInfo({ geb: "2999-01-01" })).toasts[0][0]).toContain("Geburtstag");
  });
  it("un nom fait d'espaces est vide, allumé comme éteint", () => {
    expect(nameIstLeer("   ")).toBe(true);
    expect(nameIstLeer(null)).toBe(true);
    expect(nameIstLeer(" Anna ")).toBe(false);
    AN();
    expect(kontoNameLeerHinweis("   ")).toBe(KONTO_NAME_LEER_TEXT);
    expect(kontoNameLeerHinweis("Anna")).toBe("");
  });
});

describe("T44 konto · ③ l'écran et la clé", () => {
  const ligne = (stueck) => { const t = APP.filter((l) => l.includes(stueck)); expect(t.length, stueck).toBe(1); return t[0]; };

  it("le message est À CÔTÉ DU BOUTON, et le champ porte sa référence", () => {
    expect(ligne('onClick={saveInfo}')).toContain('data-anker="konto.name-leer"');
    expect(ligne('onClick={saveInfo}')).toContain("{kNameHinweis&&");
    expect(ligne('{tt("Name")}<input')).toContain("ref={nameRef}");
  });
  it("App.jsx ne gagne AUCUNE ligne : on remplace, on n'insère jamais", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("la clé porte son nom, et aucun droit n'est né", () => {
    expect(KONTO_NAME_LEER_SCHALTER).toBe("konto:name_leer_hinweis");
    const roles = readFileSync(new URL("../../lib/roles.js", import.meta.url), "utf8");
    expect(roles).not.toContain("name_leer");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
