// ROUGE VOULU : PR-gf-l-02 — un écran « à la demande » attend 300 ms d'horloge APRÈS l'arrivée de son fichier.
// ============================================================
//  PROFILS-1111 · M2.p-gf-l · PR-gf-l-02 (lenteur globale, imports paresseux).
//  Mesuré (gf-l-sonde.mjs, candidate du train 30, bureau sans ralenti) : la première ouverture de CHAQUE
//  écran posé par faul() coûte ≈ 320–350 ms même quand rien d'autre ne se passe (Koordination : 0 requête,
//  0 tâche longue, 4 rendus, prêt à 329 ms) ; un écran non paresseux est prêt en 15–50 ms.
//  Cause : src/components/FaulerBildschirm.jsx:158-171 — React.lazy sous <Suspense fallback=…> posé par un
//  setView() ordinaire : le gabarit « Wird geladen … » est commité, puis React RETIENT le contenu jusqu'à
//  300 ms après ce gabarit (react-dom : globalMostRecentFallbackTime + 300 − now()), même si le fichier
//  est arrivé en 5 ms.
//  Preuve SANS borne de temps : l'horloge de la page est GELÉE après la connexion. On ouvre un écran
//  paresseux ; son fichier arrive (compté côté serveur) ; on attend 3 s réelles : si le contenu n'apparaît
//  qu'une fois l'horloge avancée de 400 ms, c'est qu'il attendait un minuteur, pas le réseau.
//    TZ=UTC node scripts/profils-1111/gf-l-02-faul-300ms.rouge.mjs --dist <dir> [--ecran koord] [--rolle chefin]
//  Code 1 = ROUGE (le contenu attend l'horloge) ; 0 = vert ; 2 = banc cassé.
// ============================================================
import { banc, arg, warten } from "./gf-l-lib.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const ECRAN = arg("ecran", "koord");
const ROLLE = arg("rolle", "chefin");
let b;
try {
  b = await banc();
  const s = await b.sitzung(ROLLE, { vorSeite: (page) => page.clock.install() });
  const { page } = s;
  await page.clock.pauseAt(new Date(Date.now() + 1000));   // l'horloge de la page ne bouge plus (setTimeout, Date, performance.now)
  const sI = b.statisch.length;
  if (!(await s.oeffnen(ECRAN))) { console.error("BANC CASSÉ : pas d'entrée de menu " + ECRAN); await b.zu(); return __fin(2); }
  await warten(3000);   // temps RÉEL : le fichier a tout le temps d'arriver et React de le rendre
  const chunks = b.statisch.slice(sI).map((x) => x.k).filter((k) => /\.js$/.test(k));
  const etat = () => page.evaluate(() => { const m = document.querySelector("main.main") || document.body; return { gabarit: !!m.querySelector(".skel-lade"), noeuds: m.querySelectorAll("*").length }; });
  const gele = await etat();
  await page.clock.runFor(400);
  await warten(500);
  const apres = await etat();
  await b.zu();
  console.log(JSON.stringify({ ecran: ECRAN, rolle: ROLLE, fichiers_arrives: chunks, horloge_gelee: gele, apres_400ms_d_horloge: apres }));
  if (!chunks.length) { console.error("BANC CASSÉ : aucun fichier chargé pour " + ECRAN + " (écran non paresseux ?)"); return __fin(2); }
  if (gele.gabarit && !apres.gabarit) { console.error(`ROUGE PR-gf-l-02 : fichier arrivé (${chunks.join(", ")}) mais le gabarit « Wird geladen … » reste tant que l'horloge n'avance pas ; il part après 400 ms d'horloge.`); return __fin(1); }
  if (gele.gabarit && apres.gabarit) { console.error("BANC CASSÉ : le gabarit reste même après 400 ms d'horloge (autre cause)"); return __fin(2); }
  console.error("vert : le contenu est posé sans attendre l'horloge.");
  return __fin(0);
} catch (e) { console.error("BANC CASSÉ : " + (e && e.message)); try { await b.zu(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
