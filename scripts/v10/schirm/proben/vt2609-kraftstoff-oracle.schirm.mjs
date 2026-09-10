// ============================================================
//  VT2609 · LE KRAFTSTOFF CONTRE LE MONDE — les Anfragen et leurs montants.
//
//  Copie généralisée de vt10f-kraftstoff-oracle. Le monde pose 32 Anfragen
//  (`datensatz.json kosten[quelle=kraftstoff]`, welt.kraftstoffAnfragen = 32) :
//  27 acceptées (betrag libéré, beleg déposé, parfois un Lohnabzug ou une
//  Rückzahlung sur l'écart), 4 refusées (`refus:true`, betrag 0) et un
//  brouillon jamais envoyé (`entwurf:true`, betrag 0). Contrairement à VT10F
//  — où le monde ne portait que quatre Anfragen simples plus UNE chaîne
//  close vivant à part (`kraftstoffAbzugKette`, jamais dans `kosten`) — VT2609
//  loge tout dans le même tableau `kosten`, Beleg et Lohnabzug/Rückzahlung
//  compris ; le total qui arrive en Statistik (`orakel.json kosten.kraftstoff`
//  = 8 400 €) est donc lu DIRECTEMENT dans l'oracle plutôt que reconstruit à
//  la main (Σbeleg des 27 acceptées = Σ(betrag − rückzahlung − lohnabzug) =
//  8 400 €, vérifié à la dérivation). La sonde relit le Leitstand Kraftstoff
//  et y cherche ces faits, pour CHAQUE Baustelle et CHAQUE Mitarbeiter
//  impliqué du monde. Lecture seule.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, DATENSATZ, NAME, eur, norm, anfang, seitenText, hatBetrag } from "./_vt2609-gemeinsam.mjs";

/** Un seuil de tolérance qui garde le RATIO de l'original (vt10f-kraftstoff-
 *  oracle exigeait 2 montants lisibles sur 4, soit 50 %) au lieu d'un compte
 *  écrit en dur — l'écran peut toujours en cacher une partie (onglet, pagination). */
const seuil = (n, ratio) => Math.max(1, Math.ceil(n * ratio));

export const probe = {
  nom: "vt2609-kraftstoff-oracle",
  braucht: "sitzung",
  origine: "VT2609 · datensatz.json kosten[quelle=kraftstoff] (32 Anfragen), orakel.json kosten.kraftstoff = 8 400 €",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok ? { ok: true } : await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff");
    o.ok(nav.ok, "écran Kraftstoff (Leitstand) atteint");
    if (!nav.ok) return;
    await o.attendre(2000);
    // Les onglets du Leitstand, cliques par PREFIXE (le badge de compte
    // s'ajoute au libelle : « ⛽ Anfragen32 »). Le texte de chaque vue s'ajoute.
    let txt = norm(await seitenText(page));
    o.mesure("texte_leitstand", txt.slice(0, 2500));
    for (const pref of ["🧾 Belege", "🛠 Zuordnung", "Σ Bericht", "⛽ Anfragen"]) {
      const ok = await page.evaluate((pref) => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim().startsWith(pref)); if (b) { b.click(); return true; } return false; }, pref);
      await o.attendre(1300);
      const t = norm(await seitenText(page));
      o.mesure(`onglet_${pref.replace(/[^a-zA-Z]+/g, "").toLowerCase()}`, { ok, texte: t.slice(0, 500) });
      txt += " " + t;
    }
    const anfragen = (DATENSATZ.kosten || []).filter((k) => k.quelle === "kraftstoff");
    // LE FAIT CENTRAL : le total qui arrive en Statistik (l'oracle, pas un
    // recalcul manuel — les Anfragen refusées/en brouillon pèsent 0 €, les
    // écarts de Beleg partent en Lohnabzug ou Rückzahlung).
    const total = ORAKEL.kosten.kraftstoff;
    o.mesure("oracle_kraftstoff", total);
    o.ok(hatBetrag(txt, total), `le total Kraftstoff du monde, ${eur(total)} (oracle kosten.kraftstoff), se lit dans une vue du Leitstand — lu ${hatBetrag(txt, total) ? "oui" : "non"}`);
    // Les Mitarbeiter IMPLIQUÉS (auteurs d'au moins une Anfrage) — dérivés du
    // monde, jamais une paire écrite en dur (VT10F n'en comptait que deux).
    const impliques = [...new Set(anfragen.map((a) => a.maId))];
    o.mesure("mitarbeiter_impliques", impliques);
    for (const id of impliques) o.ok(txt.includes(NAME[id]), `${NAME[id]} apparaît au Leitstand Kraftstoff`);
    // Les montants acceptés (Beleg déposé, ni refusés ni en brouillon),
    // dédupliqués — beaucoup de Anfragen partagent le même montant rond, et
    // une seule occurrence à l'écran suffirait à toutes les faire compter.
    const acceptees = anfragen.filter((a) => !a.refus && !a.entwurf && Number(a.betrag) > 0);
    const distincts = [...new Set(acceptees.map((a) => a.betrag))];
    const vus = distincts.filter((betrag) => hatBetrag(txt, betrag));
    o.mesure("betraege_distincts", distincts);
    o.mesure("betraege_vus", vus);
    o.ok(vus.length >= seuil(distincts.length, 0.5), `au moins la moitié des montants distincts acceptés (${distincts.length}) se lisent dans les vues du Leitstand (vus : ${vus.length})`);
  },
};
