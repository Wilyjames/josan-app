// ============================================================
//  CPU DU 21.10.2026 — LE CANAL ÉCOUTE LE SIGNAL, PAS LE MAGASIN.
//
//  `app_state` est un magasin de blobs : le décodeur du WAL reconstruisait la
//  valeur entière à chaque écriture pour n'en livrer que `new.key`. Le canal
//  écoute désormais `app_state_signal` (migration 20261021234500), qui porte
//  la clé, la version et l'heure.
//
//  CE BANC GARDE TROIS CHOSES, et chacune a coûté quelque chose à quelqu'un :
//   ① le NOM du canal ne bouge pas — `App.jsx` et le Datencenter citent
//     `kanalZustand("app_state_rt")`, et un renommage les rendrait muets sans
//     une erreur ;
//   ② la table écoutée est bien celle du signal ;
//   ③ le filet (`aenderungenSeit`) continue de lire `app_state` : lui a
//     besoin des vraies lignes, pas d'un signal.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = fs.readFileSync(path.join(process.cwd(), "src", "supabase.js"), "utf8");

describe("CPU 21.10 · le canal temps réel", () => {
  it("① garde son nom, celui qu'App.jsx cite", () => {
    expect(SRC).toMatch(/\.channel\("app_state_rt"\)/);
    expect(SRC).toMatch(/kanalStatusLeser\("app_state_rt"\)/);
  });

  it("② écoute la table de signaux, et plus le magasin", () => {
    expect(SRC).toMatch(/\{ event: "\*", schema: "public", table: "app_state_signal" \}/);
    expect(SRC, "le magasin n'est plus la table du canal")
      .not.toMatch(/\{ event: "\*", schema: "public", table: "app_state" \}/);
  });

  it("③ ne garde de la charge utile que la clé, qui est la même des deux côtés", () => {
    // `payload.new.key` : le signal porte `key` comme le magasin le portait.
    expect(SRC).toMatch(/payload\.new\.key/);
    expect(SRC).toMatch(/payload\.old\.key/);
  });

  it("④ le filet des changements lit toujours les vraies lignes d'app_state", () => {
    const filet = SRC.slice(SRC.indexOf("async aenderungenSeit"));
    expect(filet).toMatch(/\.from\("app_state"\)/);
    expect(filet, "le filet relit le magasin, il ne se contente pas du signal")
      .not.toMatch(/\.from\("app_state_signal"\)/);
  });
});
