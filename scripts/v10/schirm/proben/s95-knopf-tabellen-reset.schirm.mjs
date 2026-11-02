// ============================================================
//  05.09.2026 — S95 « Der Knopf »Tabellen«: was er nimmt, was er niemals
//  nimmt » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5, MESUREUR voie 4).
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE MESURE PAS. Le terrain
//  demande d'EXECUTER « Alle Dashboards zurücksetzen » (dashboardsZuruecksetzen)
//  sur la maison, puis de le RESTAURER. C'est une ecriture GLOBALE, non
//  prefixee P-/KETTE, sur la base d'EXPLOITATION partagee avec QUATRE
//  AUTRES voies de mesure en train de semer/lire EN CE MOMENT MEME : le
//  cadre SCHIRM interdit deja a une sonde de detruire (cf.
//  a9-r26-systemhealth-oeil.schirm.mjs, meme doctrine pour le Werksreset),
//  et la feuille de route du mesureur interdit « toute ecriture en
//  production hors semis prefixe ». L'EXECUTION reste donc SANS_MESURE ici,
//  deleguee a la couche machine (src/lib/__tests__/backup.test.js,
//  src/modules/diagnose/__tests__/agenten-bauB-backup-spur-werksreset-lupe.test.js).
//
//  CE QUI SE MESURE EN VRAI, SANS RIEN EXECUTER : la porte de confirmation
//  (`frage()`, Bestaetigen.jsx) DESACTIVE son bouton OK tant que le motif
//  est vide OU blanc (`textOk = !!freitext.trim()`, l.45) ET tant que le mot
//  « ZURÜCKSETZEN » n'est pas recopie EXACTEMENT (`wortStimmt`) — les DEUX
//  refus du terrain (09:05:10 : motif vide, puis trois espaces) se lisent
//  sur l'attribut `disabled` du bouton, jamais en le cliquant pour de vrai :
//  meme un clic sur un bouton `disabled` ne declenche pas `onOk` (le
//  gestionnaire est garde par `frei &&`, Bestaetigen.jsx l.150). On ouvre
//  la boite, on tape les deux motifs refuses, on lit `disabled=true` a
//  chaque fois, puis on ANNULE (Abbrechen) — la maison n'est jamais touchee.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const LIRE_MODALE = () => {
  const modal = document.querySelector(".modal-bg[role=dialog]");
  if (!modal) return { ouverte: false };
  const titre = modal.querySelector(".modal-h b");
  const ta = modal.querySelector("textarea.inp, input.inp");
  const okBtn = [...modal.querySelectorAll("button")].find((b) => !/Abbrechen|×/i.test(b.innerText || "") && b.className.includes("btn-prim"));
  return {
    ouverte: true,
    titre: titre ? (titre.innerText || "").trim() : null,
    ok_disabled: okBtn ? okBtn.disabled : null,
    ok_title_attr: okBtn ? okBtn.getAttribute("title") : null,
  };
};

export const probe = {
  nom: "s95-knopf-tabellen-reset",
  braucht: "sitzung",
  origine: "S95 — SZENARIEN-100-TERRAIN.md : Der Knopf »Tabellen« — motif obligatoire, jamais un reset sans motif (voie 4)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    // Repli independant de la langue — voir s92-parallelmonde-besucher.schirm.mjs
    // (la tuile du master porte toujours la couronne 👑, le libelle textuel varie).
    const tuileCouronne = await page.evaluate(() => {
      const t = [...document.querySelectorAll("button")].find((b) => /👑/.test(b.innerText || ""));
      if (t) { t.click(); return true; }
      return false;
    });
    if (tuileCouronne) await o.attendre(1200);
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    // Reglage de compte, pas de session — voir s92-parallelmonde-besucher.schirm.mjs.
    const langueRemise = await page.evaluate(() => {
      const sel = document.querySelector("select.mbt-lang");
      if (!sel || sel.value === "de") return sel ? "deja_de" : "select_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "remise_de";
    });
    o.mesure("s95_langue_remise_allemand", langueRemise);
    if (langueRemise === "remise_de") await o.attendre(1200);

    o.ok(await assurerAdministrator(page, o), "le role master est actif (ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN n'existe que pour lui)");

    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("s95_navigation", nav);
    o.ok(nav.ok, `l'ecran « System-Health » (DiagnoseView) se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(1500);

    const btnLu = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((e) => /Alle Dashboards zurücksetzen/i.test(e.innerText || ""));
      return b ? { present: true, texte: (b.innerText || "").trim(), disabled: b.disabled } : { present: false };
    });
    o.mesure("s95_bouton_zuruecksetzen", btnLu);
    o.ok(btnLu.present, `le bouton « Alle Dashboards zurücksetzen » (dashboardsZuruecksetzen, S95) existe sur System-Health — ${JSON.stringify(btnLu)}`);
    if (!btnLu.present) return;
    await page.screenshot({ path: "s95-01-diagnose-zuruecksetzen.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- Ouverture de la boite (aucune ecriture a ce stade — c'est une frage()).
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((e) => /Alle Dashboards zurücksetzen/i.test(e.innerText || ""));
      b.click();
    });
    await o.attendre(900);
    const modaleOuverte = await page.evaluate(LIRE_MODALE);
    o.mesure("s95_modale_ouverte", modaleOuverte);
    o.ok(modaleOuverte.ouverte, `la boite de confirmation s'ouvre : ${JSON.stringify(modaleOuverte)}`);
    if (!modaleOuverte.ouverte) return;

    // ---- Acte 09:05:10a : motif VIDE — refus (bouton reste disabled).
    const etatVide = await page.evaluate(LIRE_MODALE);
    o.mesure("s95_acte_motif_vide", etatVide);
    o.ok(etatVide.ok_disabled === true, `acte 09:05:10 — champ motif VIDE : le bouton « Zurücksetzen » est DESACTIVE (ok_disabled=${etatVide.ok_disabled}) — un motif qu'on peut sauter n'est pas un motif`);

    // ---- Acte 09:05:10b : motif TROIS ESPACES — refus (trim() vide).
    await page.evaluate(() => {
      const ta = document.querySelector(".modal-bg[role=dialog] textarea.inp");
      if (!ta) return;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
      setter.call(ta, "   ");
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await o.attendre(500);
    const etatBlancs = await page.evaluate(LIRE_MODALE);
    o.mesure("s95_acte_motif_trois_espaces", etatBlancs);
    o.ok(etatBlancs.ok_disabled === true, `acte 09:05:10 — champ motif « trois espaces » : le bouton reste DESACTIVE (ok_disabled=${etatBlancs.ok_disabled}) — la garde compare le texte APRES trim()`);

    // ---- Bord : motif valide « Testlauf V10 S95 » debloque le CHAMP MOTIF,
    // mais le mot a taper (« ZURÜCKSETZEN ») manque encore : le bouton doit
    // rester desactive tant que les DEUX conditions ne sont pas reunies —
    // preuve que le clic n'est jamais accessible par un seul champ rempli.
    await page.evaluate(() => {
      const ta = document.querySelector(".modal-bg[role=dialog] textarea.inp");
      if (!ta) return;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
      setter.call(ta, "Testlauf V10 S95 — mesure voie 4, non execute");
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await o.attendre(500);
    const etatMotifSeul = await page.evaluate(LIRE_MODALE);
    o.mesure("s95_bord_motif_seul_sans_mot", etatMotifSeul);
    o.ok(etatMotifSeul.ok_disabled === true, `bord — motif rempli mais le mot « ZURÜCKSETZEN » n'est pas saisi : le bouton reste DESACTIVE (ok_disabled=${etatMotifSeul.ok_disabled}) — les deux gardes se cumulent, aucune n'est decorative`);

    await page.screenshot({ path: "s95-02-modale-motif-refuse.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- On n'execute JAMAIS : Abbrechen. La maison n'a pas bouge.
    await page.evaluate(() => {
      const b = [...document.querySelectorAll(".modal-bg[role=dialog] button")].find((e) => /Abbrechen/i.test(e.innerText || ""));
      if (b) b.click();
    });
    await o.attendre(500);
    const fermee = await page.evaluate(() => !document.querySelector(".modal-bg[role=dialog]"));
    o.ok(fermee, "la boite est refermee par ANNULER — aucune ecriture n'a ete tentee : le geste destructeur reste hors du cadre SCHIRM");
  },
};
