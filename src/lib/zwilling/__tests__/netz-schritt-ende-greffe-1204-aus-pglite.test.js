// ============================================================
//  M40-T1G (04.12) — lot T1-greffe, clé SERVEUR netz:schritt_ende_1204 — ① AUS : LE MOTEUR D'HIER À L'OCTET.
//  Le scénario commun (_schritt-ende-greffe-welt.js : départs par le Netz, Glocke du catalogue, « melden » au niveau 3, Kette
//  faite, `ende:`) est joué clé ABSENTE puis sous chaque forme d'AUS (« aus », « AN », « true », true, vide), sur l'arbre ENTIER
//  de la branche. Son empreinte md5 (passages, étapes, gestes, lage, dossiers, netz_motor_fakt_da `ende:` / `bedingung:`) est
//  comparée à celle prise sur la base m10/a-integration-6-1204 @974bb13f1b AVANT 20261204201990 (fixture ; écrire une fois sur
//  la base : GREFFE_FIXTURE_SCHREIBEN=1). CONTRE-ÉPREUVE : clé « an » → l'empreinte change. UTC et Berlin : même empreinte.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { welt, szenario, ausAbdruck, md5, CLE, J } from "./_schritt-ende-greffe-welt.js";

const FIXTURE = path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/netz-schritt-ende-greffe-1204-aus.json");
const lauf = async (wert) => {
  const W = await welt();
  try {
    if (wert !== undefined) await W.Q("update public.app_config set value = value || jsonb_build_object($1::text, $2::jsonb) where key = 'read_from'", [CLE, J(wert)]);
    return md5(ausAbdruck(await szenario(W, { an: false, erledigt: false })));
  } finally { await W.db.close(); }
};

describe("T1-greffe ① AUS : le moteur d'hier (md5 de la base 974bb13f1b)", () => {
  it("clé absente puis chaque forme d'AUS : l'empreinte de la base", async () => {
    if (process.env.GREFFE_FIXTURE_SCHREIBEN === "1") fs.writeFileSync(FIXTURE, `${J({ basis: "974bb13f1b", md5: await lauf(undefined) })}\n`);
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
    expect(soll.basis).toBe("974bb13f1b");
    for (const w of [undefined, "aus", "AN", "true", true, ""]) expect(await lauf(w), J(w)).toBe(soll.md5);
  }, 1_800_000);
  it("contre-épreuve : clé « an » → l'empreinte change (le banc voit ce que la clé commande)", async () => {
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
    expect(await lauf("an")).not.toBe(soll.md5);
  }, 600_000);
});
