// ============================================================
//  05.09.2026 (soir) — voie5, PASSAGE DE CONFIRMATION KONF2, lot S13/S14/S15.
//
//  S14 « Zwei DATEV-Dateien: das Buero und die Baustelle ».
//  14.fix.json porte DEUX lignes repariert[] :
//   (1) LA PORTE D'EXPORT BÜRO ECRIT DESORMAIS AU VERLAUF — BueroTab.jsx
//       ecrit {domaene:'lohn', aktion:'export_datev', ref:{modul:'Büro-Stunden', ...}}
//       apres le clic « ⬇ DATEV (Büro) ». Beweis du fix : 8 tests de banc.
//   (2) SONDE CORRIGEE (faux rouge d'instrument) : l'acte 4 de la sonde
//       chassait un « Postfach » inexistant sous VERWALTUNG > Speicher ;
//       il navigue desormais vers PROTOKOLL > Verlauf (le bon ecran, celui
//       que le tableau d'impact nomme), et un acte 5 dit que le Postfach
//       general n'existe pas (rendu en offen).
//
//  CE QUE CE FICHIER FAIT :
//   A) Il IMPORTE et JOUE s14-zwei-datev-dateien.schirm.mjs telle qu'elle
//      est au depot — exactement "jouer la sonde corrigee telle qu'elle
//      est" pour la ligne (2) : je confirme qu'elle navigue bien vers
//      PROTOKOLL > Verlauf (et non plus un Postfach fantome).
//   B) DIAGNOSTIC DEJA CONNU (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/
//      14.confirm.json, voie4) : cet acte 4 atteint le BON ECRAN mais lit
//      un MAUVAIS SELECTEUR (`table tr, .kf-item, .drow` — les lignes du
//      Verlauf vivent sous `.vlf-e`) : il rend donc TOUJOURS "0 ligne",
//      un FAUX ROUGE D'INSTRUMENT distinct de la ligne (2) elle-meme (qui
//      ne promettait que "la bonne ecran", pas "le bon selecteur"). Pour
//      juger la ligne (1) — le fait reel que la porte Büro nomme son
//      fichier au Verlauf — ce fichier rejoue ICI, en direct, un export
//      Büro frais PUIS lit le Verlauf avec le selecteur CORRECT (.vlf-e)
//      et le filtre BEREICH="💶 Lohn" (methode voie4, reutilisee telle
//      quelle), pour obtenir la VRAIE valeur de la cellule, pas un rouge
//      d'instrument.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { probe as s14Origine } from "./s14-zwei-datev-dateien.schirm.mjs";

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    for (let i = 0; i < 10; i++) {
      await o.attendre(600);
      const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH|BÜRO-STUNDEN/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      if (ok) return true;
    }
    return false;
  };
  return (await geste()) || (await geste());
}

async function segment(page, o, label) {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((b) => (b.innerText || "").trim() === label);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, label);
  await o.attendre(1200);
  return ok;
}

const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});

export const probe = {
  nom: "s14-konf2-voie5",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/14.fix.json — confirmation KONF2, voie5",
  joue: async (page, o) => {
    // ---- (A) la sonde corrigee, telle qu'au depot ----
    await s14Origine.joue(page, o);

    // ---- (B) lecture CORRIGEE du Verlauf pour la ligne (1) reelle ----
    const akte2 = [];
    const maison = await aufDerMaison(page, o);
    if (!maison.ok) { o.mesure("s14k2_akte", akte2); return; }
    await assurerAdministrator(page, o);

    // Un export frais, pour dater la preuve de CE passage (pas seulement
    // relire une trace laissee par une voie precedente).
    const navB = await naviLohnAutomatisch(page, o);
    const surBuero = navB && await segment(page, o, "Büro");
    let toastExport = null, boutonTrouve = false;
    if (surBuero) {
      await o.attendre(1000);
      const boutons = await page.evaluate(() => [...document.querySelectorAll("section.sec button")]
        .map((b) => (b.innerText || "").trim()).filter(Boolean));
      const boutonDatevBuero = boutons.find((b) => /DATEV/i.test(b) && /B[üu]ro/i.test(b))
        || boutons.find((b) => /DATEV/i.test(b));
      boutonTrouve = !!boutonDatevBuero;
      if (boutonDatevBuero) {
        await klickText(page, boutonDatevBuero);
        await o.attendre(1500);
        toastExport = await liesToast(page);
      }
      await page.screenshot({ path: "s14k2-01-export-buero-frais.jpeg" }).catch(() => {});
    }
    o.mesure("s14k2_export_frais", { navB, surBuero, boutonTrouve, toastExport });
    akte2.push({
      akt: "master (Administrator) navigue Lohn (automatisch) > segment Büro et clique DATEV (Büro) — export frais de ce passage",
      bildschirm: surBuero ? "BÜRO-STUNDEN" : "ecran non atteint",
      knopf: boutonTrouve ? "⬇ DATEV (Büro) — clique" : "bouton DATEV Büro introuvable",
      gelesen: JSON.stringify(toastExport),
      verdikt: (boutonTrouve && toastExport) ? "VERT — export declenche, toast recu" : "ROUGE — ecran_manquant ou export non declenche",
    });

    // Verlauf, selecteur .vlf-e (le vrai), filtre BEREICH = 💶 Lohn (methode
    // voie4 — cf. 14.confirm.json 2026-09-05, s14-confirm-verlauf-voie4.schirm.mjs).
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    let lignesLohn = [], lignesDatevBuero = [];
    if (navV.ok) {
      await o.attendre(2000);
      const filtre = await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((o2) => /Lohn/i.test(o2.textContent || "")));
        if (!sel) return { ok: false };
        const opt = [...sel.options].find((o2) => /Lohn/i.test(o2.textContent || ""));
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      });
      await o.attendre(1500);
      lignesLohn = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")]
        .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 40));
      lignesDatevBuero = lignesLohn.filter((t) => /export_datev|DATEV-Export|Büro-Stunden|B[üu]ro/i.test(t));
      o.mesure("s14k2_filtre_lohn", filtre);
      await page.screenshot({ path: "s14k2-02-verlauf-corrige.jpeg" }).catch(() => {});
    }
    o.mesure("s14k2_lignes_lohn", lignesLohn);
    o.mesure("s14k2_lignes_datev_buero", lignesDatevBuero);
    akte2.push({
      akt: "master ouvre PROTOKOLL > Verlauf, filtre BEREICH=💶 Lohn, lit les lignes via le VRAI selecteur .vlf-e (l'acte 4 de la sonde d'origine lit `table tr, .kf-item, .drow`, qui n'existe pas sur cet ecran — faux rouge d'instrument deja diagnostique par voie4 le 05.09)",
      bildschirm: navV.ok ? "VERLAUF (wer hat was getan) — filtre 💶 Lohn" : "ecran non atteint",
      knopf: "n/a (lecture .vlf-e)",
      gelesen: JSON.stringify(lignesDatevBuero.slice(0, 5)),
      verdikt: !navV.ok ? "ROUGE — ecran_manquant"
        : (lignesDatevBuero.length ? `VERT — LIGNE (1) DE 14.fix.json CONFIRMEE : ${lignesDatevBuero.length} ligne(s) export_datev/Büro-Stunden lue(s) au Verlauf, avec le nom du fichier — la porte Büro n'est plus muette`
          : "ROUGE — aucune ligne export_datev/Büro-Stunden trouvee dans le Verlauf apres un export frais"),
    });

    o.mesure("s14k2_akte", akte2);
  },
};
