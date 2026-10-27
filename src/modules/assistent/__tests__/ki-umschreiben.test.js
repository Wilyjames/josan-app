// ============================================================
//  27.10.2026 — L'IA DU JOSAN-ASSISTENT. Choix de Wilfrid : « Répondre +
//  proposer ». Le modèle est servi par Cloudflare Workers AI ; le contrat
//  appareil ⇄ serveur n'a pas bougé, seul le fournisseur a changé.
//
//  Ce que le banc tient :
//   ① ce qui sort de la maison est pseudonymisé : aucun nom de personne, de
//     Baustelle ou de client, aucune adresse, aucun téléphone, IBAN ou
//     montant n'est dans le corps envoyé — et les noms reviennent intacts ;
//   ② le modèle ne peut pas inventer une personne (jeton inconnu = refus) ;
//   ③ sans serveur, sans clé, en retard ou en erreur : `null`, et 503 éteint
//     l'appel pour la session ;
//   ④ la reformulation passe par le moteur local : la réponse vient du
//     Faktenraum, et l'écran dit « Verstanden als » ;
//   ⑤ une question que ni le moteur ni l'IA ne lisent trouve les manuels
//     (handbuchSuche, branché pour la première fois) ;
//   ⑥ les trois fichiers du Faktenraum restent sans réseau (banc s8 inchangé),
//     le serveur lit bien les DEUX secrets Workers AI, ne réutilise JAMAIS le
//     jeton de déploiement, et contrôle la forme du compte avant de le mettre
//     dans le chemin de l'appel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pseudonymisieren, zuruecksetzen, jetonsVon } from "../../../lib/ki/pseudonym.js";
import { kiAnfrage, kiAntwortLesen, KI_BEISPIELE } from "../../../lib/ki/kiVertrag.js";
import { kiUmschreiben, kiZuruecksetzen, kiBereit } from "../ki.js";
import { kiNachdenken, handbuchAntwort } from "../kiFluss.js";
import { frageStellen } from "../../../lib/assistent/faktenraum.js";

const WOERTER = { personen: ["Jonas Weber", "Ana Pop"], baustellen: ["Musterstadt Hbf", "Kandel"], kunden: ["Infrago"] };

describe("① ce qui sort est pseudonymisé", () => {
  it("noms, parties de noms, chantiers, clients, contacts et montants deviennent des jetons", () => {
    const q = "Kann Jonas morgen mit Ana Pop in Musterstadt Hbf für Infrago? Mail jonas.w@firma.de, Tel 0171 2345678, IBAN DE89 3704 0044 0532 0130 00, 250 € Vorschuss";
    const { text, karte } = pseudonymisieren(q, WOERTER);
    for (const geheim of ["Jonas", "Ana Pop", "Musterstadt", "Infrago", "firma.de", "2345678", "DE89", "250"])
      expect(text, geheim).not.toContain(geheim);
    expect(text).toContain("morgen");
    expect(zuruecksetzen(text, karte)).toBe(q);
    expect(jetonsVon(text).length).toBeGreaterThanOrEqual(8);
  });
  it("le plus long nom d'abord, et une date reste une date", () => {
    const { text } = pseudonymisieren("Was ist in Musterstadt Hbf am 28.10.2026 offen?", { baustellen: ["Musterstadt", "Musterstadt Hbf"] });
    expect(text).toBe("Was ist in ⟦B1⟧ am 28.10.2026 offen?");
  });
});

describe("② le contrat", () => {
  it("la demande ne porte que la phrase, la langue, le jour et les modèles (des jetons, aucun nom)", () => {
    const a = kiAnfrage({ frage: "Wer ⟦P1⟧?", sprache: "fr", heute: "2026-10-27T10:00:00Z" });
    expect(Object.keys(a).sort()).toEqual(["beispiele", "frage", "heute", "sprache"]);
    expect(a.heute).toBe("2026-10-27");
    for (const b of KI_BEISPIELE) expect(b).not.toMatch(/Alain|Nguemnang|Wilfrid/);
  });
  it("un jeton que la question ne portait pas, une phrase vide ou trop longue : refusés", () => {
    expect(kiAntwortLesen({ art: "umschreibung", satz: "Erinnere ⟦P2⟧." }, "erinnere ⟦P1⟧")).toBeNull();
    expect(kiAntwortLesen({ art: "umschreibung", satz: "" }, "")).toBeNull();
    expect(kiAntwortLesen({ art: "umschreibung", satz: "x".repeat(300) }, "")).toBeNull();
    expect(kiAntwortLesen({ art: "antwort", satz: "Jonas arbeitet." }, "")).toBeNull();
    expect(kiAntwortLesen({ art: "umschreibung", satz: "Erinnere ⟦P1⟧." }, "erinnere ⟦P1⟧")).toEqual({ art: "umschreibung", satz: "Erinnere ⟦P1⟧." });
  });
});

describe("③ l'appel ne casse jamais l'assistant", () => {
  beforeEach(() => kiZuruecksetzen());
  it("le corps envoyé est pseudonymisé, la phrase revient avec ses noms", async () => {
    let gesendet = null;
    const aufruf = async (body) => { gesendet = body; return { data: { art: "umschreibung", satz: "Erinnere ⟦P1⟧ an seine Bestätigung." } }; };
    const r = await kiUmschreiben("Kannst du Jonas Weber anstupsen wegen Bestätigung", { woerter: WOERTER, aufruf });
    expect(JSON.stringify(gesendet)).not.toContain("Jonas");
    expect(r.satz).toBe("Erinnere Jonas Weber an seine Bestätigung.");
  });
  it("503 (pas de clé) éteint l'appel pour la session ; erreur et retard rendent null", async () => {
    expect(await kiUmschreiben("x y", { aufruf: async () => ({ error: { status: 500 } }) })).toBeNull();
    expect(await kiUmschreiben("x y", { aufruf: () => new Promise(() => {}), zeitlimit: 20 })).toBeNull();
    expect(kiBereit()).toBe(true);
    expect(await kiUmschreiben("x y", { aufruf: async () => ({ error: { status: 503 } }) })).toBeNull();
    expect(kiBereit()).toBe(false);
    let gerufen = false;
    expect(await kiUmschreiben("x y", { aufruf: async () => { gerufen = true; return { data: {} }; } })).toBeNull();
    expect(gerufen).toBe(false);
  });
});

describe("④ ⑤ le fil de l'assistant", () => {
  const WELT = { jetzt: new Date(2026, 9, 27, 9, 0, 0), data: { stammdaten: { mitarbeiter: [{ name: "Jonas Weber" }], kunden: [] }, weeks: [] } };
  const lauf = async (ki, q = "Gib mir mal die Leute von übermorgen") => {
    let faden = [];
    const setFaden = (fn) => { faden = typeof fn === "function" ? fn(faden) : fn; };
    const aufrufe = [];
    const stellen = (frage, opt) => { aufrufe.push({ frage, opt }); };
    await kiNachdenken({ ki, q, w0: WELT, sprache: "de", jetzt: WELT.jetzt, gross: true, zaehler: { current: 0 },
      setFaden, setText: () => {}, setErgebnis: () => {}, setReiter: () => {}, stellen,
      handbuchStatt: () => handbuchAntwort(q, { erkannt: false }, "de") });
    return { faden, aufrufe };
  };
  it("la phrase reformulée repart au moteur local, à la place du « Josan denkt nach »", async () => {
    const { faden, aufrufe } = await lauf(async () => ({ satz: "Wer arbeitet übermorgen?" }));
    expect(faden[0].denkt).toBe(true);
    expect(aufrufe).toEqual([{ frage: "Wer arbeitet übermorgen?", opt: { ohneKi: true, kiSatz: { satz: "Wer arbeitet übermorgen?", frage: "Gib mir mal die Leute von übermorgen" }, ersetzt: "a1" } }]);
    expect(frageStellen("Wer arbeitet übermorgen?", null, WELT).erkannt, "la phrase de l'IA est une phrase que le moteur lit").toBeTruthy();
  });
  it("sans IA utile : les manuels, sinon le refus d'avant", async () => {
    const m = await lauf(async () => null, "Wie lege ich einen Leistungsnachweis an?");
    expect(m.faden[0].f.saetze.some((s) => s.quelle === "handbuch")).toBe(true);
    const r = await lauf(async () => null, "Mach mir einen Kaffee mit Zucker");
    expect(r.aufrufe).toEqual([{ frage: "Mach mir einen Kaffee mit Zucker", opt: { ohneKi: true, ersetzt: "a1" } }]);
  });
});

describe("⑥ le Faktenraum reste sans réseau, et le serveur dit chez qui il va", () => {
  const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
  it("les fichiers nouveaux qui parlent au serveur vivent hors de lib/assistent", () => {
    for (const p of ["src/lib/assistent/faktenraum.js", "src/lib/assistent/formulierung.js", "src/lib/assistent/geste.js"])
      expect(lies(p)).not.toMatch(/lib\/ki|assistent\/ki|mistral|cloudflare/i);
    expect(lies("src/lib/ki/pseudonym.js")).not.toMatch(/\bfetch\(|import /);
  });
  it("le serveur lit les DEUX secrets Workers AI et ne garde rien de l'ancien fournisseur", () => {
    const fn = lies("supabase/functions/assistent-ki/index.ts");
    expect(fn).toContain('Deno.env.get("CLOUDFLARE_ACCOUNT_ID")');
    expect(fn).toContain('Deno.env.get("CLOUDFLARE_AI_TOKEN")');
    expect(fn).toContain("https://api.cloudflare.com/client/v4/accounts/");
    expect(fn, "plus aucun appel à l'ancien fournisseur").not.toMatch(/mistral/i);
  });
  it("le jeton de déploiement n'est jamais réutilisé, et le compte passe par sa forme", () => {
    const fn = lies("supabase/functions/assistent-ki/index.ts");
    expect(fn, "CLOUDFLARE_API_TOKEN est le jeton de pose, pas celui de l'IA").not.toContain("CLOUDFLARE_API_TOKEN\")");
    expect(fn).toMatch(/KONTO_FORM\s*=\s*\/\^\[0-9a-f\]\{32\}\$\/i/);
    expect(fn, "la forme est jugée AVANT que le compte entre dans le chemin").toMatch(/KONTO_FORM\.test\(KONTO\)[\s\S]*api\.cloudflare\.com/);
  });
  it("ni la question ni la réponse ne sont journalisées", () => {
    const fn = lies("supabase/functions/assistent-ki/index.ts");
    expect(fn).not.toMatch(/console\.(log|info)\([^)]*frage/);
    expect(fn).not.toMatch(/console\.(log|info|warn|error)\([^)]*satz/);
  });
});
