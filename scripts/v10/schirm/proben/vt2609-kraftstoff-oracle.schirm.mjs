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
    const vues = {};
    for (const pref of ["🧾 Belege", "🛠 Zuordnung", "Σ Bericht", "↩ Rückzahlungen", "⛽ Anfragen"]) {
      const ok = await page.evaluate((pref) => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim().startsWith(pref)); if (b) { b.click(); return true; } return false; }, pref);
      await o.attendre(1300);
      const t = norm(await seitenText(page));
      o.mesure(`onglet_${pref.replace(/[^a-zA-Z]+/g, "").toLowerCase()}`, { ok, texte: t.slice(0, 500) });
      vues[pref] = t; txt += " " + t;
    }
    const anfragen = (DATENSATZ.kosten || []).filter((k) => k.quelle === "kraftstoff");
    // LE FAIT CENTRAL, en deux lectures que le Leitstand distingue (VT10F les
    // confondait : là-bas chaque Beleg valait sa Freigabe). Le Bericht somme ce
    // qui a été LIBÉRÉ (« Σ Freigegeben gesamt ») ; le Beleg dit ce qui a été
    // DÉPENSÉ, et c'est lui qui arrive en Statistik (oracle kosten.kraftstoff,
    // relu à l'écran Rentabilität par vt2609-statistik-oracle). L'écart entre
    // les deux est la somme des Rückzahlungen et des Lohnabzüge du monde.
    const acceptees = anfragen.filter((a) => !a.refus && !a.entwurf && Number(a.betrag) > 0);
    const freigegeben = acceptees.reduce((s, a) => s + Number(a.betrag), 0);
    const total = ORAKEL.kosten.kraftstoff;
    o.mesure("welt_freigegeben", freigegeben);
    o.mesure("oracle_kraftstoff", total);
    o.ok(hatBetrag(vues["Σ Bericht"] || "", freigegeben), `Σ Freigegeben gesamt du Bericht = ${eur(freigegeben)}, la somme des ${acceptees.length} Anfragen libérées du monde — lu ${hatBetrag(vues["Σ Bericht"] || "", freigegeben) ? "oui" : "non"}`);
    // L'onglet « Belege & Konten » porte un Beleg par Anfrage libérée ; leur
    // somme, lue Beleg par Beleg, est le coût du monde.
    const belegeLu = [...(vues["🧾 Belege"] || "").matchAll(/Beleg: ([0-9.]+,[0-9]{2}) €/g)].map((m) => Number(m[1].split(".").join("").replace(",", ".")));
    const belegeSumme = Math.round(belegeLu.reduce((s, v) => s + v, 0) * 100) / 100;
    o.mesure("belege_gelesen", { n: belegeLu.length, summe: belegeSumme });
    o.ok(belegeLu.length === acceptees.length, `l'onglet Belege porte un Beleg par Anfrage libérée : ${acceptees.length} attendus, ${belegeLu.length} lus`);
    o.ok(Math.abs(belegeSumme - total) < 0.005, `la somme des Belege lus, ${eur(belegeSumme)}, est le coût Kraftstoff du monde, ${eur(total)} (oracle kosten.kraftstoff, ce qui arrive en Statistik)`);
    o.ok(Math.abs((freigegeben - total) - anfragen.reduce((s, a) => s + Number(a.rueckzahlung || 0) + Number(a.lohnabzug || 0), 0)) < 0.005, `l'écart Freigegeben moins Belege, ${eur(freigegeben - total)}, est la somme des Rückzahlungen et Lohnabzüge du monde`);
    // L'onglet Rückzahlungen : chaque Rückzahlung du monde y est quittancée
    // (toutes sont ERLEDIGT au 07.10 ; l'écran garde les douze dernières).
    const rueck = anfragen.filter((a) => Number(a.rueckzahlung) > 0);
    const rv = vues["↩ Rückzahlungen"] || "";
    o.mesure("rueckzahlungen", { welt: rueck.map((a) => [a.maId, a.rueckzahlung]), texte: rv.slice(0, 600) });
    const nErledigt = Math.min(rueck.length, 12);
    if (rueck.length) {
      o.ok(rv.toUpperCase().includes(`ERLEDIGTE RÜCKZAHLUNGEN (${nErledigt})`), `l'onglet Rückzahlungen compte ${nErledigt} quittances erledigt (le monde en a ${rueck.length})`);
      for (const a of rueck) o.ok(rv.includes(NAME[a.maId]) && hatBetrag(rv, a.rueckzahlung), `${NAME[a.maId]} : la Rückzahlung de ${eur(a.rueckzahlung)} est quittancée dans l'onglet Rückzahlungen`);
    } else {
      // 11.09.2026 — décision n°7 de Wilfrid (05.09) : un écart de Beleg n'est JAMAIS une Rückzahlung
      // écrite ; il vit au Kraftstoff-Konto et l'onglet le MONTRE (section BELEGDIFFERENZEN), « offen »
      // tant que le compte est débiteur, « ausgeglichen » quand le Lohn a confirmé la retenue.
      o.ok(!rv.toUpperCase().includes("ERLEDIGTE RÜCKZAHLUNGEN"), "aucune Rückzahlung écrite : la section « ERLEDIGTE RÜCKZAHLUNGEN » ne se rend pas (le monde n'en a aucune)");
      const diffs = anfragen.filter((a) => Number(a.lohnabzug) > 0);
      o.ok(rv.toUpperCase().includes(`BELEGDIFFERENZEN`) && rv.includes(`(${diffs.length})`), `la section BELEGDIFFERENZEN compte les ${diffs.length} écarts de Beleg du monde`);
      for (const a of diffs) o.ok(rv.includes(NAME[a.maId]) && hatBetrag(rv, a.lohnabzug), `${NAME[a.maId]} : l'écart de ${eur(a.lohnabzug)} se lit dans BELEGDIFFERENZEN`);
      const nAusgeglichen = (rv.match(/ausgeglichen/gi) || []).length;
      o.ok(nAusgeglichen >= diffs.length, `${diffs.length} écarts « ausgeglichen » (retenue confirmée par le Lohn) — lu ${nAusgeglichen}`);
    }
    // Les Mitarbeiter IMPLIQUÉS (auteurs d'au moins une Anfrage) — dérivés du
    // monde, jamais une paire écrite en dur (VT10F n'en comptait que deux).
    const impliques = [...new Set(anfragen.map((a) => a.maId))];
    o.mesure("mitarbeiter_impliques", impliques);
    for (const id of impliques) o.ok(txt.includes(NAME[id]), `${NAME[id]} apparaît au Leitstand Kraftstoff`);
    // Les montants acceptés (Beleg déposé, ni refusés ni en brouillon),
    // dédupliqués — beaucoup de Anfragen partagent le même montant rond, et
    // une seule occurrence à l'écran suffirait à toutes les faire compter.
    const distincts = [...new Set(acceptees.map((a) => a.betrag))];
    const vus = distincts.filter((betrag) => hatBetrag(txt, betrag));
    o.mesure("betraege_distincts", distincts);
    o.mesure("betraege_vus", vus);
    o.ok(vus.length >= seuil(distincts.length, 0.5), `au moins la moitié des montants distincts acceptés (${distincts.length}) se lisent dans les vues du Leitstand (vus : ${vus.length})`);
  },
};
