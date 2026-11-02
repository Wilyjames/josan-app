// ============================================================
//  05.09.2026 — VERIFICATION FINALE (voie3, S52-S54) : leve les
//  ambiguites des deux premiers passages (lecture prise sur le mauvais
//  onglet, regex de casse) par une lecture DIRECTE et PRECISE, sans
//  nouvelle ecriture destructrice — seulement la lecture, plus (si le
//  sol manque encore) le complement necessaire pour lire les cellules
//  visees.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { corps, boutons, klickText, roleOuAdmin, profilWechseln } from "./_s52-54-gemeinsam-voie3.mjs";

async function carte(page, nom) {
  return page.evaluate((n) => {
    const c = [...document.querySelectorAll(".uk-karte")].find((x) => (x.innerText || "").includes(n));
    return c ? (c.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, nom);
}

export const probe = {
  nom: "s52-54-verif-finale-voie3",
  braucht: "sitzung",
  origine: "verification finale — leve les ambiguites S53/S54 (mauvais onglet, casse regex)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maisonOk = await aufDerMaison(page, o);
    o.ok(maisonOk.ok, `session connectee${maisonOk.ok ? "" : ` — ${maisonOk.grund}`}`);
    if (!maisonOk.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");
    await roleOuAdmin(page, o, "verif", "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `Unterkunft atteint${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (!navUk.ok) return;
    await o.attendre(1200);

    // ---- (A) Onglet Unterkünfte : etat REEL des deux cartes, maintenant ----
    await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
    await o.attendre(1000);
    const cLinden = await carte(page, "P-UK-HAUS-LINDEN");
    const cRosen = await carte(page, "P-UK-HAUS-ROSEN");
    o.mesure("verif_carte_linden", cLinden);
    o.mesure("verif_carte_rosen", cRosen);
    const rosenA = ["P-KETTE-S54-1", "P-KETTE-S54-2"].filter((n) => (cRosen || "").includes(n));
    o.mesure("verif_rosen_occupants_S54_1_2", rosenA);
    o.ok(true, `ROSEN porte reellement ${rosenA.length}/2 des occupants deplaces S53 (lecture directe onglet Unterkünfte)`);
    // prix/periode LINDEN, lu SANS regex fragile a la casse :
    const lindenPrixMonat = /1600,00 ?€\s*\/\s*MONAT/i.test(cLinden || "");
    const lindenVertragDate = /Vertrag 2026-06-01/i.test(cLinden || "");
    o.mesure("verif_linden_prix_et_periode_meme_carte", { lindenPrixMonat, lindenVertragDate, texte: (cLinden || "").slice(0, 300) });

    // ---- (B) Onglet Verträge & Zahlungen : etat REEL de l'echeance 2026-09 LINDEN ----
    await klickText(page, "📄 Verträge & Zahlungen") || await klickText(page, "Verträge & Zahlungen") || await klickText(page, "Verträge");
    await o.attendre(1200);
    const texteVertraege = await corps(page);
    o.mesure("verif_vertraege_corps_extrait", texteVertraege.slice(0, 2000));
    // La ligne du contrat LINDEN, isolee (entre "P-UK-HAUS-LINDEN" et le prochain "P-UK-HAUS" ou fin)
    const idxL = texteVertraege.indexOf("P-UK-HAUS-LINDEN");
    const idxSuivant = texteVertraege.indexOf("P-UK-HAUS-", idxL + 10);
    const blocLinden = idxL >= 0 ? texteVertraege.slice(idxL, idxSuivant > idxL ? idxSuivant : idxL + 1200) : null;
    o.mesure("verif_bloc_vertrag_linden", blocLinden);

    // ---- (C) Übersicht : y a-t-il une vue PAR maison (pas seulement globale) ? ----
    await klickText(page, "📊 Übersicht") || await klickText(page, "Übersicht");
    await o.attendre(1200);
    const texteUeb = await corps(page);
    o.mesure("verif_uebersicht_corps_extrait", texteUeb.slice(0, 3000));
    const btnsUeb = await boutons(page);
    o.mesure("verif_uebersicht_boutons", btnsUeb);

    // ---- (D) Verlauf : chercher les lignes precises belegung/zahlung ----
    await profilWechseln(page, o, "Administrator");
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    if (navV.ok) {
      await o.attendre(1200);
      const texteVerlauf = await corps(page);
      const idxR = texteVerlauf.indexOf("ROSEN");
      o.mesure("verif_verlauf_extrait_autour_rosen", idxR >= 0 ? texteVerlauf.slice(Math.max(0, idxR - 300), idxR + 300) : "ROSEN absent des 1ers caracteres lus");
      const idxZ = texteVerlauf.indexOf("zahlung");
      o.mesure("verif_verlauf_extrait_autour_zahlung", idxZ >= 0 ? texteVerlauf.slice(Math.max(0, idxZ - 200), idxZ + 300) : texteVerlauf.slice(0, 500));
    }

    o.ok(true, "verification finale terminee");
  },
};
