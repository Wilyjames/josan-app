// ============================================================
//  05.09.2026 — S49 a S51 · lot MESUREUR voie3 (« LA LOGISTIQUE DU
//  CHANTIER », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 3
//  S41-S60). Suite directe de S41-S48 (meme voie, meme troupe reelle
//  P-S41-BAHNHOF-NORD / P-MA-KOWALSKI). Trois sondes independantes, un
//  seul fichier pour ne prendre l'ecluse CHROME qu'une fois.
//
//  METHODE : JOUER LES ACTES, LIRE LES VALEURS — pas une reconnaissance
//  d'ecran. Chaque sonde verifie le sol nomme par son scenario, le seme
//  si absent, joue le geste central a l'ecran, et lit le tableau
//  d'impact cellule par cellule. Ce qui n'est pas lu dans le budget de
//  temps se dit « non lue » plutot que d'etre devine.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

export const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

export async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 900) : null);
  return { ...nav, corps };
}

export async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

/** Liste des boutons visibles du corps courant (diagnostic rapide, pas d'assertion). */
export const boutonsVisibles = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .filter((b) => b.offsetParent || b.getClientRects().length)
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 80));

export const selectsVisibles = (page) => page.evaluate(() => [...document.querySelectorAll("select")]
  .filter((s) => s.offsetParent || s.getClientRects().length)
  .map((s) => ({ name: s.name || s.className || "", options: [...s.options].map((o) => o.text) })).slice(0, 40));
