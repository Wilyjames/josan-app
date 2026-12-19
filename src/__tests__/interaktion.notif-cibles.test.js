// ============================================================
//  UNE NOTIFICATION DOIT MENER QUELQUE PART — canal 2 (06.08.2026).
//
//  Wortlaut : « chaquenotification doit ouvrir la partie correspondante pour le
//  bearbeitung du fall ca doit proposer une action a faire » ; et la règle du
//  routage strict : « les notification qui concerne exclusivement un profil
//  particulier ( tank , LN , lohn ) ne doivent etre recu que par le profil en
//  particulier pas par tout le monde ».
//
//  Deux façons pour une notification d'être inutile sans que rien ne plante :
//    · elle vise un rôle qui n'existe pas   → livrée à personne ;
//    · sa cible `ziel.view` n'est pas dans le menu du destinataire
//      → le clic ne mène nulle part, ou l'app renvoie ailleurs.
//
//  Ces deux défauts sont muets : la cloche sonne, le destinataire clique, et
//  il atterrit sur autre chose — ou nulle part. Ce test les rend bruyants.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { DISPO_ALLOW } from "../lib/roles.js";

const SRC = path.resolve(process.cwd(), "src");

function fichiers(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(p);
    return /\.jsx?$/.test(e.name) ? [p] : [];
  });
}

const TOUS = fichiers(SRC).map((f) => ({ f, s: fs.readFileSync(f, "utf8") }));

/** Émissions `an: "dispo:<rôle>"` avec, s'il existe, le `view:` qui suit dans
 *  la même charge utile (fenêtre de 400 caractères — les payloads sont courts). */
function emissions() {
  const out = [];
  for (const { f, s } of TOUS) {
    for (const m of s.matchAll(/an:\s*"dispo:([a-z]+)"/g)) {
      const fenetre = s.slice(m.index, m.index + 400);
      const vue = fenetre.match(/ziel:\s*\{[^}]*view:\s*"([a-z]+)"/);
      out.push({
        fichier: path.relative(SRC, f),
        ligne: s.slice(0, m.index).split("\n").length,
        role: m[1],
        vue: vue ? vue[1] : null,
      });
    }
  }
  return out;
}

const EMISSIONS = emissions();

describe("les notifications de domaine atteignent un destinataire réel", () => {
  it("le banc trouve bien des émissions", () => {
    expect(EMISSIONS.length).toBeGreaterThan(15);
  });

  it("chaque rôle visé existe dans DISPO_ALLOW", () => {
    const inconnus = EMISSIONS
      .filter((e) => !DISPO_ALLOW[e.role])
      .map((e) => `dispo:${e.role} — ${e.fichier}:${e.ligne}`);
    expect([...new Set(inconnus)],
      "ces notifications ne sont livrées à personne").toEqual([]);
  });

  it("chaque cible est ouvrable PAR SON destinataire — aucun clic mort", () => {
    const morts = EMISSIONS
      .filter((e) => e.vue && DISPO_ALLOW[e.role])
      .filter((e) => !DISPO_ALLOW[e.role].includes(e.vue))
      .map((e) => `dispo:${e.role} → view "${e.vue}" (absent de son menu) — ${e.fichier}:${e.ligne}`);
    expect([...new Set(morts)],
      "le destinataire clique et n'atterrit pas sur le Fall").toEqual([]);
  });

  it("l'Administrator peut ouvrir toutes les cibles citées", () => {
    // Wortlaut : « l administrator voit tout il a tt les dRoits ». Une cible
    // qu'il ne pourrait pas ouvrir trahirait une vue oubliée dans son menu.
    const vues = [...new Set(EMISSIONS.map((e) => e.vue).filter(Boolean))];
    const hors = vues.filter((v) => !DISPO_ALLOW.master.includes(v));
    expect(hors, "vues citées par une notification mais absentes du menu Admin").toEqual([]);
  });
});
