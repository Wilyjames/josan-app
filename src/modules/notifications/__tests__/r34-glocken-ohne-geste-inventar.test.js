// ============================================================
//  R3.4 · 28.10.2026 (Écran-Test Staging) — L'INVENTAIRE DES CLOCHES SANS
//  GESTE, ET SA GARDE.
//  Mesuré : chaque rôle, au démarrage, 2 à 9 `glocke_senden` ; unterkunft 1 à 8
//  à chaque ouverture de la vue, 1 à 2 par changement d'onglet ; einsatzleiter
//  1 à chaque ouverture du Wochenplan. Cible : 0 sans geste.
//  LA RÈGLE TIENT EN UN POINT : tout émetteur passe par
//  `notificationsRepository` (sende / sendeAlle), qui ne renvoie pas ce qu'il
//  a réussi dans la session (WP1b), demande au serveur avant d'envoyer
//  (glocke_unveraendert_lesen, R3.4 P2), retient l'avis sans destinataire,
//  et ne rejoue pas un échec à chaque ouverture (pause, R3.4 · 28.10 ;
//  r34-glocke-ouverture-client ⑥).
//   ① seul notifications/repository.js appelle `glocke_senden` ;
//   ② l'inventaire des effets (useEffect) qui émettent est FIXÉ ici : un
//     émetteur neuf fait tomber ce banc tant qu'il n'y est pas inscrit ; chacun
//     émet par LOT (sendeAlle ou alarmGlockenSenden), jamais avis par avis.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const SRC = path.join(process.cwd(), "src");
const dateien = [];
const lauf = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== "__tests__") lauf(p); }
    else if (/\.(jsx?|mjs)$/.test(f) && !/\.test\./.test(f)) dateien.push(p);
  }
};
lauf(SRC);
const rel = (p) => path.relative(process.cwd(), p).split(path.sep).join("/");

/** Le corps entre les parenthèses de `useEffect(` (comptage simple). */
function klammer(s, i) {
  let t = 0;
  for (let k = i; k < s.length; k++) {
    if (s[k] === "(") t++;
    else if (s[k] === ")" && --t === 0) return s.slice(i, k + 1);
  }
  return s.slice(i);
}
const SENDER = /notificationsRepository\.(sendeAlle|sende)\(|alarmGlockenSenden\(/g;

/** Inventaire 28.10.2026 : fichier → nombre d'effets qui émettent. */
const INVENTAR = {
  "src/modules/abwesenheit/components/AbwesenheitWaechter.jsx": 1,
  "src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx": 1,
  "src/modules/fuhrpark/components/FuhrparkWaechter.jsx": 1, "src/modules/fuhrpark/components/FuehrerscheinWaechter.jsx": 1,   // FZ-02 (09-K6) : par lot (sendeAlle), derrière waechterTor, et derrière fuhrpark:fz02_fristen_glocken
  "src/modules/fuhrpark/bedarfGlocke.js": 1,   // HOTFIX-FLOTTE F-BEDARF (11.11) : besoin véhicule du plan, par lot, derrière l'interrupteur AUS fuhrpark:bedarf_glocke
  "src/modules/koordination/components/KoordinationWaechter.jsx": 1,
  "src/modules/kraftstoff/components/KraftstoffWaechter.jsx": 1,
  "src/modules/kraftstoff/components/VerbrauchWoche.jsx": 1,
  "src/modules/material/components/MaterialWaechter.jsx": 1,
  // lv-lose L4 (09.11.2026) : la cloche LV — un effet, un lot (sendeAlle), raeumeAuf sur « lv-alarm: ».
  "src/modules/projekte/components/LvWaechter.jsx": 1, "src/modules/projektierung/components/SchichtProjektierung.jsx": 1,   // 16.11.2026 Projektierung : un effet, un lot (sendeAlle), raeumeAuf sur « projektierung: », derrière waechterTor et la clé AUS projektierung:modul
  // R3.5 : WirtschaftCockpit n'émet plus dans un effet — le lot est vormerkt, il part au geste (alarmGlockenGeste).
  "src/modules/unterkunft/components/UnterkunftUebersicht.jsx": 1,
  "src/modules/unterkunft/components/UnterkunftWaechter.jsx": 3,
};

describe("R3.4 · cloches sans geste : inventaire et garde", () => {
  it("① seul notifications/repository.js appelle glocke_senden", () => {
    const rufer = dateien.filter((p) => /rpc\(\s*["'`]glocke_senden["'`]/.test(fs.readFileSync(p, "utf8"))).map(rel);
    expect(rufer).toEqual(["src/modules/notifications/repository.js"]);
  });

  it("② les effets qui émettent : l'inventaire, tous par lot", () => {
    const gefunden = {};
    const einzeln = [];
    for (const p of dateien) {
      const s = fs.readFileSync(p, "utf8");
      let i = 0;
      while ((i = s.indexOf("useEffect(", i)) >= 0) {
        const b = klammer(s, i + "useEffect".length);
        const treffer = b.match(SENDER);
        if (treffer) {
          gefunden[rel(p)] = (gefunden[rel(p)] || 0) + 1;
          if (treffer.some((t) => t === "notificationsRepository.sende(")) einzeln.push(`${rel(p)}:${s.slice(0, i).split("\n").length}`);
        }
        i += "useEffect(".length;
      }
    }
    expect(gefunden, "un émetteur sans geste neuf : l'inscrire ici, par lot, derrière la porte").toEqual(INVENTAR);
    expect(einzeln, "un effet émet avis par avis").toEqual([]);
  });
});
