// ============================================================
//  VT2609 · RECETTE rz-gf-vorschuss — la Geschäftsführung décide
//  « genehmigt » sur le Vorschuss ouvert du Mitarbeiter.
//  params : { maId, betrag }.
//
//  11.09.2026 — LU AVANT D'ÉCRIRE (App.jsx l.3113-3122 : la vue
//  `view==="antr"` monte à la fois l'écran legacy Krankmeldung/Urlaub ET
//  <SonstigeAntraegeBereich> ; src/modules/antraege/components/
//  SonstigeAntraegeBereich.jsx, AntragKarte l.34-268). kannBearbeiten
//  (logic.js l.238-241) : master/teamleiter/chefin décident TOUJOURS un
//  Vorschuss. Contrairement à la Krankmeldung/Urlaub (rz-gf-antrag), le
//  bouton « ✓ Genehmigen » (l.190) passe TOUJOURS par frage() (wrap(),
//  l.59-82) — une boîte « Diesen Antrag genehmigen? » à confirmer.
//
//  Compte de bureau : allemand seul (aucune langue posée sur les 14
//  profils du sol, datensatz.json → profile[]).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, eur, warten, schreibungenAbwarten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { bestaetigenBoite } from "./_vt2609-antraege-gemeinsam.mjs";

// ============================================================
//  08.10.2026, AUDIT DU LOT 5 (LAUF 3) : LA CARTE DU LAUF, PAS LA PREMIÈRE.
//
//  Les helpers partagés `vorschussKarteLire` et `vorschussKarteEntscheiden`
//  prennent la PREMIÈRE `.kf-item` qui porte le nom et le montant. Le LAUF 2
//  a déjà accordé, en septembre, des Vorschüsse aux MÊMES hommes pour les
//  MÊMES montants (M14 400 €, M07 250 €…), et une avance « genehmigt » reste
//  dans la liste ouverte jusqu'à sa retenue au 15 (`antragOffen`,
//  SonstigeAntraegeBereich.jsx). La carte de septembre passait donc pour
//  celle du lauf : PASS « déjà genehmigt » sans rien décider, ou décision
//  sur la mauvaise fiche.
//
//  La carte porte sa date de dépôt (« 📅 26.11.26 », `dateLabel(createdAt)`,
//  année sur DEUX chiffres, horloge de la page au jour du jeu). On ne
//  retient que les cartes Vorschuss (titre « 💶 Vorschuss — <nom> ») déposées
//  dans la fenêtre du lauf, on préfère l'ouverte, et deux cartes candidates
//  rendent BLOCKED. Le bouton « ✓ Genehmigen » désactivé par une pièce non
//  ouverte (`dateiGeprueft`) se dit, au lieu d'un clic qui ne fait rien.
// ============================================================
const PERIODE = DATENSATZ.periode || {};
const KARTE = `({ nom, betragTxt, von, bis }) => {
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const betragN = n(betragTxt);
  const iso = (t) => { const m = /📅\\s*(\\d{2})[./](\\d{2})[./](\\d{2})(?!\\d)/.exec(t); return m ? "20" + m[3] + "-" + m[2] + "-" + m[1] : null; };
  const cartes = [...document.querySelectorAll(".kf-item")].filter((c) => {
    const t = n((c.querySelector(".kf-item-t") || {}).innerText);
    return t.startsWith("💶") && t.includes(nom) && n(c.innerText).includes(betragN);
  }).map((c) => {
    const chips = [...c.querySelectorAll(".kf-item-h .kf-chip")];
    return { c, tag: iso(n((c.querySelector(".kf-item-z") || c).innerText)), status: chips.length ? n(chips[chips.length - 1].innerText) : null };
  });
  const imLauf = cartes.filter((x) => x.tag && x.tag >= von && x.tag <= bis);
  const genehmigt = imLauf.filter((x) => String(x.status || "").toLowerCase() === "genehmigt");
  // « offen » se lit au STATUT (logic.js#statusInfo) : une carte tranchée garde
  // elle aussi une rangée de boutons (le retour avec motif).
  const offen = imLauf.filter((x) => !/^(genehmigt|abgelehnt|vom lohn abgezogen|zurückgezogen)/i.test(String(x.status || "")));
  const z = imLauf.length === 1 ? imLauf[0] : (offen.length === 1 ? offen[0] : (!offen.length && genehmigt.length === 1 ? genehmigt[0] : null));
  return { z, alle: cartes.length, imLauf: imLauf.length, offen: offen.length, tage: cartes.map((x) => (x.tag || "?") + " " + (x.status || "")).slice(0, 8) };
}`;
const vorschussKarteLire = (page, { nom, betragTxt }) => page.evaluate(`(() => {
  const w = (${KARTE})(${JSON.stringify({ nom, betragTxt, von: PERIODE.von, bis: PERIODE.bis })});
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  if (!w.z) return { gefunden: false, alle: w.alle, imLauf: w.imLauf, offen: w.offen, tage: w.tage };
  return { gefunden: true, tag: w.z.tag, texte: n(w.z.c.innerText).slice(0, 240), statusChip: w.z.status, alle: w.alle, imLauf: w.imLauf };
})()`);
const vorschussKarteEntscheiden = (page, { nom, betragTxt, aktionTxt }) => page.evaluate(`(() => {
  const w = (${KARTE})(${JSON.stringify({ nom, betragTxt, von: PERIODE.von, bis: PERIODE.bis })});
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const nb = (s) => n(s).toLowerCase().replace(/[^\\p{L}\\s]/gu, "").trim();
  if (!w.z) return { ok: false, grund: "carte du lauf absente ou ambiguë (" + w.imLauf + " dans la fenêtre, " + w.offen + " ouvertes)", tage: w.tage };
  const btns = [...w.z.c.querySelectorAll("button")];
  const btn = btns.find((b) => nb(b.innerText).includes(nb(${JSON.stringify(aktionTxt)})));
  if (!btn) return { ok: false, grund: "bouton absent de la carte", boutons: btns.map((b) => n(b.innerText)) };
  if (btn.disabled) return { ok: false, grund: "bouton désactivé : " + (btn.getAttribute("title") || "sans motif") };
  btn.scrollIntoView({ block: "center", behavior: "instant" });
  btn.click();
  return { ok: true };
})()`);

export const probe = {
  nom: "rz-gf-vorschuss",
  braucht: "sitzung",
  origine: "VT2609 · famille gf-vorschuss (Drehbuch, profil chefin) — décision genehmigt",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Geschäftsführung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund);
      return;
    }
    const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(nav.ok, `écran Anträge atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "écran Anträge inatteignable : " + nav.grund);
      return;
    }
    await o.attendre(2000);
    for (const g of gestenLesen()) {
      const { maId, betrag } = g.params || {};
      try {
        const nom = maName(maId);
        const betragTxt = eur(betrag).trim();

        let lu = await vorschussKarteLire(page, { nom, betragTxt });
        // Le magasin (useSonstigeAntraege) se peuple après le montage : une
        // carte fraîchement déposée peut ne pas encore être là au premier
        // coup d'œil — on relit une fois, plus tard, avant de conclure.
        if (!lu.gefunden) { await warten(2500); lu = await vorschussKarteLire(page, { nom, betragTxt }); }
        // Le chip vit en CAPITALES CSS (text-transform), `innerText` les
        // rend telles quelles — on compare donc en casse neutre. Le MOT
        // reste « genehmigt » (statusInfo, logic.js l.197), distinct de
        // « Genehmigen » (le verbe du bouton) même une fois les deux
        // passés en minuscules.
        if (lu.gefunden && String(lu.statusChip || "").toLowerCase() === "genehmigt") {
          gesteErgebnis(o, g, "PASS", lu, "");
          continue;
        }
        if (!lu.gefunden) { gesteErgebnis(o, g, "BLOCKED", lu, `carte Vorschuss du lauf absente ou ambiguë sur l'écran Anträge (${nom} · ${betragTxt}, déposée du ${PERIODE.von} au ${PERIODE.bis} ; cartes de cet homme à ce montant : ${(lu.tage || []).join(", ") || "aucune"})`); continue; }

        const r = await vorschussKarteEntscheiden(page, { nom, betragTxt, aktionTxt: "Genehmigen" });
        if (!r.ok) { gesteErgebnis(o, g, "BLOCKED", r, `décision impossible : ${r.grund}`); continue; }
        await warten(500);
        const confirme = await bestaetigenBoite(page);
        if (!confirme) { gesteErgebnis(o, g, "FAIL", r, "la boîte de confirmation « Diesen Antrag genehmigen? » ne s'est pas ouverte"); continue; }
        // 11.09.2026 — LAUF 2, jour 1 (M14, 400 €) : une seule lecture 1,8 s après la
        // confirmation rendait FAIL pendant que la base portait « genehmigt ». On attend
        // le fait jusqu'à 12 s (REZEPTE §7.14), jamais un délai fixe.
        let ok = false;
        for (let i = 0; i < 24 && !ok; i++) {
          await warten(500);
          lu = await vorschussKarteLire(page, { nom, betragTxt });
          ok = lu.gefunden && String(lu.statusChip || "").toLowerCase() === "genehmigt";
        }
        // 11.09.2026 — LAUF 2 : la DEUXIÈME décision d'une même session (M14 le 24.09, M07
        // le 25.09) ne se relisait pas « genehmigt » même après 12 s, la première passant :
        // l'écriture s'est fait refuser (version périmée, la première encore en vol). On
        // recharge, on relit, et on tranche UNE seconde fois si le fait n'est pas là ; une
        // décision déjà posée se relit alors « genehmigt » sans second clic.
        if (!ok) {
          o.mesure(`wiederholung_${g.id}`, { vorher: lu });
          await schreibungenAbwarten(page, 90);
          try { await page.reload({ waitUntil: "networkidle2", timeout: 60000 }); } catch { /* le second essai le dira */ }
          await o.attendre(2000);
          const nav2 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
          if (nav2.ok) {
            await o.attendre(2000);
            lu = await vorschussKarteLire(page, { nom, betragTxt });
            ok = lu.gefunden && String(lu.statusChip || "").toLowerCase() === "genehmigt";
            if (!ok && lu.gefunden) {
              const r2 = await vorschussKarteEntscheiden(page, { nom, betragTxt, aktionTxt: "Genehmigen" });
              if (r2.ok) { await warten(500); await bestaetigenBoite(page); }
              for (let i = 0; i < 24 && !ok; i++) {
                await warten(500);
                lu = await vorschussKarteLire(page, { nom, betragTxt });
                ok = lu.gefunden && String(lu.statusChip || "").toLowerCase() === "genehmigt";
              }
            }
          }
        }
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `l'écran ne relit pas le statut « genehmigt » pour ${nom} · ${betragTxt}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
