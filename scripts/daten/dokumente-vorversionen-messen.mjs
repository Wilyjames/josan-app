// =============================================================================
// scripts/daten/dokumente-vorversionen-messen.mjs — K3-DOKUMENT-VERSIONEN,
// DOK-SCHLANK A : LE PASSAGE MESURÉ À LA TAILLE DE PROD, DANS PGLITE.
// =============================================================================
// POURQUOI CE FICHIER EXISTE. Le passage se fera sur une clé de 8,4 Mo et
// 1055 fiches, en UNE transaction, et c'est Deploy qui le fera — pas moi. Je
// ne peux donc pas lui dire « ça va vite » sans le montrer. Ceci monte une
// base PGlite avec TOUTES les migrations du dépôt, y fabrique un monde de la
// FORME de Prod (171 chaînes, ~1050 fiches, ~8 Mo, des fiches de ~8 ko), et
// mesure les quatre temps qui comptent, plus la taille avant/après et
// l'égalité à l'octet du retour.
//
// AUCUNE BASE RÉELLE N'EST TOUCHÉE : pas de jeton, pas de réseau, pas de
// `--ref`. PGlite tourne en mémoire, dans ce processus.
//
//   node scripts/daten/dokumente-vorversionen-messen.mjs
//
// Les données sont INVENTÉES : des `felder.a.wert` de remplissage. La forme
// (combien de chaînes, combien de versions par chaîne, le poids d'une fiche)
// vient de la mesure de Deploy du 30.10.2026 20:15Z.
// =============================================================================
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../../src/__tests__/bugs947/l15/_pglite-dekor.js";

/** Un monde de la FORME de Prod. PUR : rend la liste, n'écrit rien. */
export function weltBauen({ ketten = 171, fiches = 1055, fuellBytes = 7600 } = {}) {
  const fuellung = "x".repeat(fuellBytes);
  const liste = [];
  let i = 0;
  // 35 chaînes à une seule version (les récentes), le reste porte la masse
  // des versions dépassées — jusqu'à 71 pour une, comme en Prod.
  const einzeln = Math.min(35, ketten);
  const rest = fiches - einzeln;
  const pro = Math.max(1, Math.round(rest / Math.max(1, ketten - einzeln)));
  for (let w = 0; w < ketten; w++) {
    const n = w < einzeln ? 1 : (w === ketten - 1 ? 71 : pro);
    for (let v = 1; v <= n; v++) {
      liste.push({
        id: `dok-${++i}`, wurzel: `w${w}`, vorgaenger: v > 1 ? `dok-${i - 1}` : null,
        version: v, modellVersion: 1, vorlage: "checkliste", vorlageVersion: "3",
        akte: `A-${w}`, zustand: "Entwurf",
        felder: { a: { wert: fuellung } }, tabellen: null, zuErgaenzen: null, verlauf: [],
      });
    }
  }
  return liste;
}

async function main() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const q = async (s, p) => (await db.query(s, p)).rows;

  const welt = weltBauen();
  const TEXT = JSON.stringify(welt);
  const mb = (b) => (Number(b || 0) / 1048576).toFixed(2) + " MB";
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 42)", [TEXT]);
  console.log(`Welt (erfunden, Form von Prod): ${welt.length} Fiches, ${mb(TEXT.length)}, 171 Ketten`);

  let t = Date.now();
  const v = (await q("select public.dokumente_vorversionen_vorschau('state:dokumente') r"))[0].r;
  console.log(`  Vorschau      ${String(Date.now() - t).padStart(5)} ms   auslagerbar=${v.auslagerbar} geltend=${v.geltend} gehalten=${v.gehalten}`);
  console.log(`                        ${mb(v.bytes_vorher)} → ${mb(v.bytes_nachher)} (vorhergesagt)`);

  t = Date.now();
  const r = (await q("select public.dokumente_vorversionen_auslagern('state:dokumente', 42, $1, 'messung') r", [v.auslagerbar]))[0].r;
  console.log(`  Auslagern     ${String(Date.now() - t).padStart(5)} ms   ausgelagert=${r.ausgelagert} geblieben=${r.geblieben}`);
  console.log(`                        ${mb(r.bytes_vorher)} → ${mb(r.bytes_nachher)} (gemessen)`);
  const korb = (await q("select count(*)::int n from public.papierkorb"))[0].n;
  console.log(`  Papierkorb    ${String(korb).padStart(5)} Zeilen   ← trg_93 legt jede Fiche ab, die den Schlüssel verlässt. Erwartet, nicht umgangen.`);

  t = Date.now();
  const k = (await q(`select public.dokumente_versionen_lesen('w${170}', false) r`))[0].r;
  console.log(`  Kette lesen   ${String(Date.now() - t).padStart(5)} ms   kv=${k.im_kv} archiv=${k.im_archiv}`);

  t = Date.now();
  const z = (await q("select public.dokumente_vorversionen_rueckweg('state:dokumente', 'messung') r"))[0].r;
  console.log(`  Rückweg       ${String(Date.now() - t).padStart(5)} ms   zurück=${z.zurueck}`);
  const nach = (await q("select value from public.app_state where key='state:dokumente'"))[0].value;
  console.log(`  BYTE-GLEICH   ${nach === TEXT ? "ja" : "NEIN — bitte melden"}   (gegen den Text von vorher, nicht gegen eine Zusage)`);
  await db.close();
  if (nach !== TEXT) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
