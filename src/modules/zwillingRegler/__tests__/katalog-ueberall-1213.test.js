// ============================================================
//  Z1 · CORRECTIF APRÈS L'AUDIT (13.12.2026, ch. 10) — LES CLOCHES SUIVENT LE CATALOGUE (zwilling:katalog_ueberall_1213).
//   ① le rattachement : 132 types de cloche, 7 événements, chacun vers une ligne existante ; aucune ligne changée, aucun
//      choix eig touché ; les listes protégées ne nomment que des types rattachés ; la migration est à jour
//   ② la règle pure : catalogue seul (étape 8) ou en plus (sinon) ; kritisch n'est jamais réduit ; paie, absence,
//      santé, destinataire nommé par l'acte, Mitarbeiter, compte : chemin d'hier ; KV : jamais deux adresses sous un id
//   ③ l'accroche au dépôt : AUS = l'appel d'hier, même objet ; AN = la réponse du serveur décide ; serveur muet = hier ;
//      le retour suit le lot de l'émetteur, compte rendu compris
//   ④ la Vertretung proposée : un profil voisin pour chacun des 15, jamais soi-même, jamais par-dessus un réglage
//  DONNÉES INVENTÉES ; aucune personne réelle, aucun montant.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import KATALOG from "../../../../docs/ZWILLING-1213/KATALOG-1213.json";
import { GLOCKE_ANKER, GLOCKE_ANKER_UNSICHER, GLOCKE_GESCHUETZT, GLOCKE_ZIEL_VOM_AKT, EREIGNIS_ANKER, EREIGNIS_GESCHUETZT,
  glockeZeile, ueberallAnker, REGEL_ANKER } from "../anker.js";
import { glockenUmleiten, bueroAdresse, katalogGlockeAnbringen, zieleLesen, _zieleVergessen, UEBERALL_SCHALTER } from "../ueberall.js";
import { VERTRETUNG_VORSCHLAG, vorschlagFuer, offeneVorschlaege } from "../vertretungVorschlag.js";
import { BUERO_PROFILE } from "../stand.js";

const KAT = new Map(KATALOG.map((z) => [z.id, z]));
afterEach(() => { _zieleVergessen(); vi.restoreAllMocks(); });

describe("① le rattachement", () => {
  it("132 types de cloche, chacun vers une ligne « notifications » qui nomme ce type", () => {
    expect(Object.keys(GLOCKE_ANKER).length).toBe(132);
    for (const [typ, id] of Object.entries(GLOCKE_ANKER)) {
      const z = KAT.get(id);
      expect(z, typ).toBeTruthy();
      expect(z.m, typ).toBe("notifications");
      expect(`${z.a} ${z.h}`, typ).toContain(typ);
    }
    expect(KAT.has(GLOCKE_ANKER_UNSICHER.chat_nachricht.id)).toBe(true);
    expect(GLOCKE_ANKER_UNSICHER.chat_nachricht.sicher).toBe(false);
  });
  it("les listes protégées ne nomment que des types rattachés ; sept événements vers des lignes existantes", () => {
    for (const t of [...GLOCKE_GESCHUETZT, ...GLOCKE_ZIEL_VOM_AKT]) expect(GLOCKE_ANKER[t], t).toBeTruthy();
    for (const t of GLOCKE_GESCHUETZT) expect(GLOCKE_ZIEL_VOM_AKT).not.toContain(t);
    expect(Object.keys(EREIGNIS_ANKER).sort()).toEqual(["arbeitsunfall", "aufnahme", "baustellenende", "krankmeldung", "ln_abgelehnt", "nachweis_ablauf", "neuer_auftrag"]);
    for (const id of Object.values(EREIGNIS_ANKER)) expect(KAT.has(id)).toBe(true);
    expect(EREIGNIS_GESCHUETZT).toEqual(["krankmeldung", "arbeitsunfall"]);
    // paie, absence, santé : jamais déplacées
    for (const t of ["antrag_neu", "au_fehlt", "au_eingegangen", "arbeitsunfall", "lohn_klaerung", "kraftstoff_lohnabzug", "zeitbefund_abgerechnet"]) expect(glockeZeile(t), t).toBeNull();
    expect(glockeZeile("aufgabe_zugewiesen")).toBeNull();
    expect(glockeZeile("chat_nachricht")).toBeNull();
    expect(glockeZeile("ma_problem")).toBe("9daa4470ca");
  });
  it("aucune ligne du catalogue n'est changée ; les règles d'hier gardent leur ligne", () => {
    const code = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213110000_zwilling_katalog_ueberall.sql"), "utf8");
    const ohneDaten = code.replace(/\$ueberall\$[\s\S]*?\$ueberall\$/, "");
    expect(ohneDaten).not.toMatch(/\b(update|delete\s+from|truncate)\s+public\.zwilling_katalog\b/i);
    expect(ohneDaten).not.toMatch(/\binsert\s+into\s+public\.zwilling_katalog\s*\(/i);
    expect(ohneDaten).not.toMatch(/\bdelete\s+from\b/i);
    expect(REGEL_ANKER.ln_abgelehnt.id).toBe("7ed277c4b4");
  });
  it("la migration recopie exactement anker.js (scripts/zwilling/katalog-ueberall-sql.mjs)", () => {
    const code = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213110000_zwilling_katalog_ueberall.sql"), "utf8");
    const block = code.split("$ueberall$")[1];
    expect(JSON.parse(block)).toEqual(ueberallAnker());
    expect(ueberallAnker().length).toBe(140);
  });
});

const N = (typ, an, extra = {}) => ({ id: `${typ}:x1:${an}`, an, typ, titel: "Titel (erfunden)", text: "Text (erfunden)", ...extra });
// réponse au Mitarbeiter (noms de profil seuls) ; KZ : réponse au bureau (comptes du profil PRINCIPAL)
const P = (...profile) => ({ profile });
const Z = { "9daa4470ca": P("einsatzleiter"), "7ecaf92df4": P("material", "einsatzleiter"), "c69d08f18e": P("chefin", "einsatzleiter"), "0b85cfb970": P("einsatzleiter") };
const K1 = "00000000-0000-4000-8000-0000000000e1";
const K2 = "00000000-0000-4000-8000-0000000000e2";
const KZ = { "9daa4470ca": { profile: ["einsatzleiter"], konten: [K1] }, "7ecaf92df4": { profile: ["einsatzleiter", "material"], konten: [K1, K2] } };

describe("② la règle pure", () => {
  it("adresse du bureau : dispo:<p> → [p], dispo → les 15 ; ma:, konto:, profil inconnu → null", () => {
    expect(bueroAdresse("dispo:lohn")).toEqual(["lohn"]);
    expect(bueroAdresse("dispo")).toEqual([...BUERO_PROFILE]);
    expect(bueroAdresse("ma:anna-a")).toBeNull();
    expect(bueroAdresse("konto:00000000-0000-4000-8000-000000000001")).toBeNull();
    expect(bueroAdresse("dispo:Teamleiter")).toBeNull();
  });
  it("étape 8 allumée : le catalogue seul (même id, `an` changé) ; sinon en plus de l'adresse d'hier", () => {
    const n = N("ma_problem", "dispo:master");
    expect(glockenUmleiten([n], Z, { ersetzen: true })).toEqual([{ ...n, an: "dispo:einsatzleiter" }]);
    const plus = glockenUmleiten([n], Z, { ersetzen: false });
    expect(plus.map((x) => x.an)).toEqual(["dispo:master", "dispo:einsatzleiter"]);
    expect(new Set(plus.map((x) => x.id)).size).toBe(1);
    const zwei = glockenUmleiten([N("material_bestand_niedrig", "dispo:material")], Z, { ersetzen: true });
    expect(zwei.map((x) => x.an)).toEqual(["dispo:einsatzleiter", "dispo:material"]);
  });
  it("rien ne change : la cloche d'hier, le MÊME objet", () => {
    const n = N("ma_problem", "dispo:einsatzleiter");
    expect(glockenUmleiten([n], Z, { ersetzen: true })[0]).toBe(n);
    const ma = N("ma_problem", "ma:anna-a");
    expect(glockenUmleiten([ma], Z, { ersetzen: true })[0]).toBe(ma);
    const lohn = N("lohn_klaerung", "dispo:lohn");
    expect(glockenUmleiten([lohn], { "734f89fed0": P("einsatzleiter") }, { ersetzen: true })[0]).toBe(lohn);
    const ohne = N("ma_problem", "dispo:master");
    expect(glockenUmleiten([ohne], {}, { ersetzen: true })[0]).toBe(ohne);   // serveur muet pour cette ligne
    expect(glockenUmleiten([ohne], { "9daa4470ca": P() }, { ersetzen: true })[0]).toBe(ohne);   // ligne sans profil du bureau
  });
  it("kritisch (Notfall) ne perd jamais un destinataire, même sous l'étape 8", () => {
    const n = N("ma_notfall", "dispo:master", { prioritaet: "kritisch" });
    expect(glockenUmleiten([n], Z, { ersetzen: true }).map((x) => x.an)).toEqual(["dispo:master", "dispo:chefin", "dispo:einsatzleiter"]);
  });
  it("KV (mehrere: false) : jamais deux adresses sous un même id — la cloche garde son adresse d'hier", () => {
    const n = N("material_bestand_niedrig", "dispo:material");
    expect(glockenUmleiten([n], Z, { ersetzen: true, mehrere: false })[0]).toBe(n);
    const eins = N("ma_problem", "dispo:master");
    expect(glockenUmleiten([eins], Z, { ersetzen: true, mehrere: false })).toEqual([{ ...eins, an: "dispo:einsatzleiter" }]);
  });
  it("PROFIL PRINCIPAL : depuis le bureau, les comptes dont c'est le drole (konto:), jamais par les droles ; aucun → hier", () => {
    const n = N("ma_problem", "dispo:master");
    expect(glockenUmleiten([n], KZ, { ersetzen: true })).toEqual([{ ...n, an: "konto:" + K1 }]);
    expect(glockenUmleiten([n], KZ, { ersetzen: false }).map((x) => x.an)).toEqual(["dispo:master", "konto:" + K1]);
    const m = N("material_bestand_niedrig", "dispo:material");
    expect(glockenUmleiten([m], KZ, { ersetzen: true }).map((x) => x.an)).toEqual(["konto:" + K1, "konto:" + K2]);
    expect(glockenUmleiten([m], KZ, { ersetzen: true, mehrere: false })[0]).toBe(m);
    const leer = { "9daa4470ca": { profile: ["einsatzleiter"], konten: [] } };
    expect(glockenUmleiten([n], leer, { ersetzen: true })[0]).toBe(n);
    const kritisch = N("ma_notfall", "dispo:master", { prioritaet: "kritisch" });
    expect(glockenUmleiten([kritisch], { "c69d08f18e": { profile: ["chefin"], konten: [K2] } }, { ersetzen: true }).map((x) => x.an)).toEqual(["dispo:master", "konto:" + K2]);
  });
  it("`dispo` (tout le bureau) → les profils de la ligne sous l'étape 8", () => {
    expect(glockenUmleiten([N("umbenennen_plan_offen", "dispo")], Z, { ersetzen: true }).map((x) => x.an)).toEqual(["dispo:einsatzleiter"]);
    const n = N("umbenennen_plan_offen", "dispo");
    expect(glockenUmleiten([n], Z, { ersetzen: false })[0]).toBe(n);   // en plus de tout le bureau : rien ne change
  });
});

function fauxDepot() {
  const gesendet = [];
  const repo = {
    async sende(n) { gesendet.push(["sende", n]); return n; },
    async sendeAlle(l) { gesendet.push(["sendeAlle", l]); const r = l.map((n) => ({ ...n, ok: true })); Object.defineProperty(r, "serverBericht", { value: { geschrieben: l.length }, enumerable: false }); return r; },
    async zurueckziehen(id) { gesendet.push(["zurueckziehen", id]); return { ok: true }; },
  };
  return { repo, gesendet };
}

describe("③ l'accroche au dépôt", () => {
  it("AUS : l'appel d'hier, le même objet, aucune lecture serveur", async () => {
    const { repo, gesendet } = fauxDepot();
    const rpc = vi.fn();
    katalogGlockeAnbringen(repo, { an: () => false, backend: () => "tables", ersetzen: () => true, rpc });
    const n = N("ma_problem", "dispo:master");
    expect(await repo.sende(n)).toBe(n);
    const l = [n];
    await repo.sendeAlle(l);
    expect(gesendet).toEqual([["sende", n], ["sendeAlle", l]]);
    expect(gesendet[1][1]).toBe(l);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AUS : la promesse rendue est celle d'hier, sans un tour de plus", () => {
    const p1 = Promise.resolve("a"); const p2 = Promise.resolve(["b"]);
    const repo = { sende: () => p1, sendeAlle: () => p2 };
    katalogGlockeAnbringen(repo, { an: () => false });
    expect(repo.sende({})).toBe(p1);
    expect(repo.sendeAlle([])).toBe(p2);
  });
  it("AN : la réponse du serveur décide ; une seule adresse → sende ; plusieurs → sendeAlle, retour de la 1re", async () => {
    const { repo, gesendet } = fauxDepot();
    const rpc = vi.fn(async (name, args) => { expect(name).toBe("zwilling_glocke_ziele"); return Object.fromEntries(args.p_ids.map((id) => [id, Z[id] || P()])); });
    katalogGlockeAnbringen(repo, { an: () => true, backend: () => "tables", ersetzen: () => true, rpc });
    const n = N("ma_problem", "dispo:master");
    const r = await repo.sende(n);
    expect(r).toEqual({ ...n, an: "dispo:einsatzleiter" });
    const m = N("material_bestand_niedrig", "dispo:material");
    const r2 = await repo.sende(m);
    expect(gesendet[1][0]).toBe("sendeAlle");
    expect(gesendet[1][1].map((x) => x.an)).toEqual(["dispo:einsatzleiter", "dispo:material"]);
    expect(r2.an).toBe("dispo:einsatzleiter");
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("AN : le retour de sendeAlle suit le lot de l'émetteur, compte rendu compris ; une cloche d'hier passe telle quelle", async () => {
    const { repo, gesendet } = fauxDepot();
    const rpc = vi.fn(async (_n, args) => Object.fromEntries(args.p_ids.map((id) => [id, Z[id] || P()])));
    katalogGlockeAnbringen(repo, { an: () => true, backend: () => "tables", ersetzen: () => true, rpc });
    const a = N("material_bestand_niedrig", "dispo:material");
    const b = N("aufgabe_zugewiesen", "dispo:lohn");
    const r = await repo.sendeAlle([a, b]);
    expect(gesendet[0][1].map((x) => `${x.typ}>${x.an}`)).toEqual(["material_bestand_niedrig>dispo:einsatzleiter", "material_bestand_niedrig>dispo:material", "aufgabe_zugewiesen>dispo:lohn"]);
    expect(r.length).toBe(2);
    expect(r[1].typ).toBe("aufgabe_zugewiesen");
    expect(r.serverBericht).toEqual({ geschrieben: 3 });
    expect(rpc.mock.calls[0][1].p_ids).toEqual(["7ecaf92df4"]);   // seules les lignes concernées sont demandées
  });
  it("AN, serveur muet (refus, réseau) : la cloche d'hier, intacte", async () => {
    const { repo, gesendet } = fauxDepot();
    katalogGlockeAnbringen(repo, { an: () => true, backend: () => "tables", ersetzen: () => true, rpc: async () => { throw Object.assign(new Error("x"), { code: "55000" }); } });
    const n = N("ma_problem", "dispo:master");
    expect(await repo.sende(n)).toBe(n);
    expect(gesendet).toEqual([["sende", n]]);
  });
  it("le retrait n'est pas touché ; l'accroche ne se pose qu'une fois", async () => {
    const { repo } = fauxDepot();
    const zurueck = repo.zurueckziehen;
    katalogGlockeAnbringen(repo, { an: () => true });
    const s = repo.sende;
    katalogGlockeAnbringen(repo, { an: () => true });
    expect(repo.sende).toBe(s);
    expect(repo.zurueckziehen).toBe(zurueck);
  });
  it("les destinataires restent en mémoire deux minutes, par ligne", async () => {
    const rpc = vi.fn(async (_n, args) => Object.fromEntries(args.p_ids.map((id) => [id, P("einsatzleiter")])));
    await zieleLesen(["9daa4470ca"], { rpc, jetzt: 1000 });
    await zieleLesen(["9daa4470ca"], { rpc, jetzt: 60000 });
    expect(rpc).toHaveBeenCalledTimes(1);
    await zieleLesen(["9daa4470ca"], { rpc, jetzt: 1000 + 2 * 60 * 1000 });
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("la clé porte son nom ; le dépôt de la Glocke porte l'accroche sur une ligne existante", () => {
    expect(UEBERALL_SCHALTER).toBe("zwilling:katalog_ueberall_1213");
    const repo = fs.readFileSync(path.join(process.cwd(), "src/modules/notifications/repository.js"), "utf8");
    const zeile = repo.split("\n").find((l) => l.includes("katalogGlockeAnbringen("));
    expect(zeile).toContain("signalEinmalAnbringen(_notificationsRepositoryRoh, schalterKarteAn, gesteHalten, glockeSicht);");
  });
});

describe("④ la Vertretung proposée", () => {
  it("un voisin pour chacun des 15 profils, jamais soi-même", () => {
    expect(Object.keys(VERTRETUNG_VORSCHLAG).sort()).toEqual([...BUERO_PROFILE].sort());
    for (const [p, v] of Object.entries(VERTRETUNG_VORSCHLAG)) { expect(v).not.toBe(p); expect(BUERO_PROFILE).toContain(v); }
    expect(VERTRETUNG_VORSCHLAG.teamleiter).toBe("einsatzleiter");
    expect(VERTRETUNG_VORSCHLAG.einsatzleiter).toBe("teamleiter");
  });
  it("seulement quand rien n'est réglé ; jamais par-dessus une Vertretung choisie", () => {
    expect(vorschlagFuer({ profil: "lohn", vertretung: null })).toBe("chefin");
    expect(vorschlagFuer({ profil: "lohn", vertretung: "verwaltung" })).toBeNull();
    expect(offeneVorschlaege([{ profil: "fuhrpark", vertretung: "einsatzleiter" }, { profil: "qm", vertretung: null }])).toEqual([{ profil: "qm", vorschlag: "verwaltung" }]);
  });
});
