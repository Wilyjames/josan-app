// ============================================================
//  05.09.2026 — aide PROPRE au lot voie3 (S41, S42). `s01-kasten-
//  sonntagabend.schirm.mjs` a perdu son export `profilWechseln` entre
//  deux passages de ce lot (edition concurrente d'une autre voie sur le
//  meme fichier partage — cinq voies mesurent en meme temps sur le meme
//  depot). Plutot que de dependre d'un fichier mutable d'une autre voie,
//  ce lot porte sa PROPRE copie (meme geste que s26-s30-terrain-a2,
//  s2630-dispo-verifie-nettoie, etc., qui ont fait le meme choix).
// ============================================================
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
