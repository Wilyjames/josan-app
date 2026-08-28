// ============================================================
//  V10 · R11 — RETEST-QUEUE l.35 (TEST 24, P3) : « Kein Material
//  erfasst » separe-t-il les deux causes (exclu parce qu annule / vide
//  pour une autre raison) ?
//
//  Deja mesure (SZENARIEN.md TEST24, KW34) : P-TEST17-MATERIAL pose sur
//  un mercredi STORNIERT -> section 06 « MATERIAL IM EINSATZ » affiche
//  « Kein Material erfasst » (le seul materiel de la semaine est exclu).
//  RESERVE ecrite : la mesure ne prouve pas que le MEME texte apparait
//  aussi pour une semaine VRAIMENT vide, ni ce qu affiche une semaine ou
//  du materiel existe sur un jour NON annule.
//
//  LECTURE PURE, ZERO ECRITURE. Le filtre lu au code (App.jsx l.4694-4695,
//  `keinMaterialAusgang` = `niemandVorOrt`) garantit qu une ligne rendue
//  dans la section 06 est TOUJOURS sur un jour NON exclu -- donc la
//  premiere semaine dont la section 06 n est PAS "Kein Material erfasst."
//  est, par construction du code deja lu, la preuve du cas NON annule.
//  Aucune ecriture n est necessaire pour la produire : elle existe deja
//  quelque part dans les 11 semaines reelles, ou elle n existe pas et le
//  constat le dit sans en fabriquer une.
// ============================================================
import { ecran, klick, stabil, schliessen, bild, fehler } from "../fahrer.mjs";

const constats = { par_semaine: [] };

try {
  const page = await ecran();

  const okPlan = await klick("PLANUNG");
  if (!okPlan) throw new Error("menu PLANUNG introuvable");
  const okBilanz = await klick("Wochenbilanz");
  if (!okBilanz) throw new Error("entree Wochenbilanz introuvable");
  await stabil(page);

  const nSemaines = await page.evaluate(() => {
    const sel = document.querySelector(".wp select");
    return sel ? sel.options.length : 0;
  });
  constats.nombre_de_semaines = nSemaines;
  if (!nSemaines) throw new Error("selecteur de semaine introuvable ou vide");

  let controleTrouve = null;

  for (let i = 0; i < nSemaines; i++) {
    await page.evaluate((idx) => {
      const sel = document.querySelector(".wp select");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, String(idx));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, i);
    await stabil(page, { maxS: 15, minMs: 400 });

    const releve = await page.evaluate(() => {
      const label = document.querySelector(".wp select")?.selectedOptions?.[0]?.textContent || null;
      const secs = [...document.querySelectorAll("section, .sec, [class*=Sec]")];
      // Section 06 : celle dont le titre contient MATERIAL IM EINSATZ.
      const h = [...document.querySelectorAll("*")].find(e =>
        e.children.length === 0 && /MATERIAL IM EINSATZ/i.test(e.textContent || ""));
      let bloc = h ? h.closest("section") || h.parentElement?.parentElement || h.parentElement : null;
      const texte = bloc ? bloc.innerText.slice(0, 600) : null;
      return { label, texte, vide: texte ? /Kein Material erfasst/.test(texte) : null };
    });
    constats.par_semaine.push({ index: i, ...releve });

    if (releve.texte && releve.vide === false && !controleTrouve) {
      controleTrouve = { index: i, label: releve.label, texte: releve.texte };
      await bild(`r11-test24-controle-${i}-non-annule.jpeg`, page);
    }
  }

  constats.controle_non_annule = controleTrouve;
  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await schliessen();
}
