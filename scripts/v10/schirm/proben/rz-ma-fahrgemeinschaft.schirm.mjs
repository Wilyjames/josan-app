// ============================================================
//  VT2609 · RECETTE rz-ma-fahrgemeinschaft — famille fg-team, second pas.
//  Profil joueur : le Mitarbeiter lui-même (mNN).
//
//  LE GESTE : l'homme ouvre son application, trouve SA Fahrgemeinschaft du
//  jour dans son onglet Profil (§12 : avec qui, à quelle heure, à quel
//  Treffpunkt — jamais l'adresse privée d'un autre), puis
//   · aktion « zusage »  : il dit qu'il vient (✓) ; la preuve est que le
//     bouton ✓ cède la place au bouton ↩ (« doch nicht mitfahren »), qui
//     n'existe QUE quand `empfangen[<lui>]` est écrit ;
//   · aktion « problem » : passager, il dit qu'il ne peut pas venir (✗) avec
//     son motif obligatoire ; la preuve est que la puce de sa carte passe au
//     ROUGE (statut « Problem », §13) — sa Schicht, elle, ne bouge pas.
//
//  PAS UN MOT D'ÉCRAN N'EST LU ICI. Les quinze Mitarbeiter du monde portent
//  chacun sa langue (datensatz.json : de, tr, fr, en, ro, pl) ; tout libellé
//  passe par `tt()` et change donc d'un compte à l'autre. On ne lit que :
//   · la position du tabbar (Profil = 6e bouton, App.jsx l.13169) ;
//   · le titre de la carte, « 🚗 <Baustelle> · <jour ISO> » — un pictogramme,
//     un nom de chantier et une date, trois choses que la traduction ne
//     touche pas ;
//   · les CLASSES de la maison : `.kf-item`, `.kf-chip blau|rot` ;
//   · le PICTOGRAMME en tête de chaque bouton : ✓ ↩ ⚠ ✗ (App.jsx l.13371,
//     l.13396, l.13404, l.13418).
//
//  params : { maId, baustelle:"B02", uhrzeit, treffpunkt, rolle:"fahrer"|
//             "mitfahrer", aktion:"zusage"|"problem" }
// ============================================================
import { gestenLesen, gesteErgebnis, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { sessionMitarbeiter, maTabZu } from "./_vt2609-antraege-gemeinsam.mjs";
import { MA_TAB_PROFIL, maFgKarte, maFgKnopf, frageBoxAusfuellen, PRIVATADRESSEN, toasts } from "./_rz-fg-gemeinsam.mjs";

const pictos = (k) => (k && k.knoepfe || []).map((b) => b.picto);

/** ATTENDRE LE FAIT, PUIS RECHARGER, PUIS CONCLURE (REZEPTE §7.14).
 *
 *  11.09.2026 — la relecture se faisait après 1,5 s fixes. Sur le refus de
 *  M15 (25.09, B06) l'écran portait encore la puce bleue à cet instant, et la
 *  recette a rendu FAIL sur une écriture qui n'avait simplement pas fini. On
 *  relit donc en boucle jusqu'à 25 s, puis on RECHARGE la page et on relit une
 *  dernière fois : un rafraîchissement manqué se mesure (`neuGeladen`), il ne
 *  se confond pas avec un fait absent. */
async function warteAufKarte(page, cle, erfuellt, { sekunden = 25 } = {}) {
  const t0 = Date.now();
  const lire = () => maFgKarte(page, { ...cle, privatadressen: PRIVATADRESSEN });
  let karte = null;
  const fin = t0 + sekunden * 1000;
  for (;;) {
    karte = await lire();
    if (karte.gefunden && erfuellt(karte)) return { ok: true, karte, dauer_s: Math.round((Date.now() - t0) / 1000), neuGeladen: false };
    if (Date.now() > fin) break;
    await warten(900);
  }
  try {
    await page.reload({ waitUntil: "networkidle2" });
    await warten(2500);
    await maTabZu(page, MA_TAB_PROFIL);
    await warten(1500);
    karte = await lire();
  } catch { /* le rechargement a échoué : on rend la dernière lecture */ }
  return { ok: !!(karte && karte.gefunden && erfuellt(karte)), karte,
    dauer_s: Math.round((Date.now() - t0) / 1000), neuGeladen: true };
}

export const probe = {
  nom: "rz-ma-fahrgemeinschaft",
  braucht: "sitzung",
  origine: "VT2609 · famille fg-team, pas du Mitarbeiter (App.jsx MaFahrgemeinschaftPanel)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!gesten.length) return;
    // 11.09.2026 — L'OUVERTURE ELLE-MÊME PEUT TOMBER, ET ELLE TOMBAIT HORS
    // DE TOUT FILET : « Execution context was destroyed » pendant que l'app
    // se rechargeait rendait la sonde ROUGE sans AUCUN verdict de geste
    // (« OHNE » au registre, mesuré sur m06 le 11.09). Un geste sans verdict
    // n'apprend rien à personne : on réessaie une fois, puis on dit BLOCKED
    // avec la vraie cause.
    let s = { ok: false, grund: "" };
    for (let essai = 0; essai < 2 && !s.ok; essai++) {
      try { s = await sessionMitarbeiter(page, o); }
      catch (e) { s = { ok: false, grund: `ouverture impossible : ${String((e && e.message) || e).slice(0, 160)}` }; await warten(2500); }
    }
    o.ok(s.ok, `session Mitarbeiter connectée${s.ok ? "" : " — " + s.grund}`);
    if (!s.ok) {
      for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + s.grund);
      return;
    }
    for (const g of gesten) {
      const p = g.params || {};
      const bName = baustelleName(p.baustelle);
      const cle = { baustelle: bName, datum: g.tag };
      try {
        await maTabZu(page, MA_TAB_PROFIL);
        await warten(1200);
        let k = await maFgKarte(page, { ...cle, privatadressen: PRIVATADRESSEN });
        if (!k.gefunden) {
          gesteErgebnis(o, g, "BLOCKED", k,
            `l'écran de ${String(p.maId || "").toUpperCase()} ne porte aucune Fahrgemeinschaft « ${bName} · ${g.tag} »`
            + " — elle n'a pas été confirmée par le profil fahrgemeinschaft (premier pas de la famille fg-team)"
            + (k.titel && k.titel.length ? ` ; cartes lues : ${k.titel.join(" | ")}` : ""));
          continue;
        }
        const lu = { avant: k };
        // §12 — ce que la carte NE DOIT PAS porter : l'adresse privée d'un autre.
        if ((k.privatadressen || []).length) {
          gesteErgebnis(o, g, "FAIL", lu, `la carte du Mitarbeiter porte une adresse privée : ${k.privatadressen.join(", ")} (§12 : seul le Treffpunkt survit à la confirmation)`);
          continue;
        }
        const treffpunktLu = (k.fakten || []).some((f) => f.includes("📍") && f.includes(p.treffpunkt));
        lu.treffpunkt_gelesen = treffpunktLu;

        if (p.aktion === "problem") {
          if (p.rolle === "fahrer") {
            gesteErgebnis(o, g, "BLOCKED", lu, "le conducteur n'a pas de bouton « ✗ » : seul un passager peut se décommander (App.jsx l.13418, `!binFahrer`)");
            continue;
          }
          // déjà en Problem (rejeu) : la puce rouge est la preuve, on n'y touche plus
          if (k.chip && /\brot\b/.test(k.chip.klasse)) {
            gesteErgebnis(o, g, "PASS", { ...lu, wo: "déjà en Problem avant ce lauf" });
            continue;
          }
          const clic = await maFgKnopf(page, cle, "✗");
          lu.clic = clic;
          if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", lu, `le bouton « ✗ » n'est pas offert : ${clic.grund} (pictogrammes présents : ${pictos(k).join(" ") || "aucun"})`); continue; }
          const box = await frageBoxAusfuellen(page, `VT2609 · ${String(p.maId || "").toUpperCase()} kann am ${g.tag} nicht mitfahren (Kampagne)`);
          lu.motif = box;
          if (!box.ok || !box.valide) { gesteErgebnis(o, g, "FAIL", lu, `la boîte de motif ne s'est pas validée : ${box.grund || "bouton principal absent ou inactif"}`); continue; }
          // 11.09.2026 — même patience que le constat et la confirmation d'équipage
          // (REZEPTE §7.14) : le refus écrit la Fahrgemeinschaft, le Problem, le journal
          // et prévient l'équipage ; sur le staging chargé, la puce rouge met plus de
          // 25 s à revenir. On attend le fait jusqu'à 75 s.
          const r = await warteAufKarte(page, cle, (x) => x.chip && /\brot\b/.test(x.chip.klasse), { sekunden: 75 });
          lu.apres = r.karte; lu.dauer_s = r.dauer_s; lu.neu_geladen = r.neuGeladen;
          if (!r.ok) lu.toasts = await toasts(page);
          gesteErgebnis(o, g, r.ok ? "PASS" : "FAIL", lu,
            r.ok ? "" : `après le refus, la puce de la carte n'est toujours pas rouge au bout de ${r.dauer_s} s${r.neuGeladen ? " (rechargement compris)" : ""}`
              + ` — lue : « ${r.karte && r.karte.chip ? r.karte.chip.klasse : "aucune puce"} »`
              + ((lu.toasts || []).length ? ` ; toasts : ${JSON.stringify(lu.toasts).slice(0, 200)}` : " ; aucun toast à l'écran"));
          continue;
        }

        // aktion « zusage » — « ✓ Ich komme »
        //  11.09.2026 — L'ÉQUIPAGE PEUT ÊTRE DÉJÀ EN « PROBLEM ». Le dernier
        //  pas de la famille fait refuser un passager (§13) ; l'app ne monte
        //  alors NI « ✓ » NI « ↩ » (les deux exigent `status === "Bestätigt"`,
        //  App.jsx l.13371 et l.13396). Rejouer la journée après coup ne peut
        //  donc plus poser cet engagement : on le DIT, on ne fabrique pas un
        //  vert et on n'accuse pas l'application.
        if (k.chip && /\brot\b/.test(k.chip.klasse)) {
          gesteErgebnis(o, g, "BLOCKED", lu,
            `la Fahrgemeinschaft est en « Problem »${p.melder ? " depuis le refus de " + String(p.melder).toUpperCase() : ""}`
            + " : l'app n'offre plus l'engagement (« ✓ » et « ↩ » n'existent que pour un statut Bestätigt)."
            + " REJEU : au premier passage ce pas a été posé AVANT le refus, il n'est pas rejouable — la"
            + " ligne verte d'origine reste au registre, avec son horodatage");
          continue;
        }
        const avaitZusage = pictos(k).includes("↩") && !pictos(k).includes("✓");
        if (avaitZusage) {
          gesteErgebnis(o, g, "PASS", { ...lu, wo: "engagement déjà donné avant ce lauf" });
          continue;
        }
        const clic = await maFgKnopf(page, cle, "✓");
        lu.clic = clic;
        if (!clic.ok) {
          gesteErgebnis(o, g, "BLOCKED", lu, `le bouton « ✓ » n'est pas offert : ${clic.grund}`
            + ` (pictogrammes présents : ${pictos(k).join(" ") || "aucun"} ; puce : ${k.chip ? k.chip.klasse : "aucune"})`);
          continue;
        }
        // La preuve : le bouton ✓ a cédé la place au ↩, qui n'existe QUE
        // lorsque `empfangen[<lui>]` est écrit (App.jsx l.13396).
        const r = await warteAufKarte(page, cle, (x) => pictos(x).includes("↩") && !pictos(x).includes("✓"));
        lu.apres = r.karte; lu.dauer_s = r.dauer_s; lu.neu_geladen = r.neuGeladen;
        if (!r.ok) lu.toasts = await toasts(page);
        gesteErgebnis(o, g, r.ok ? "PASS" : "FAIL", lu,
          r.ok ? "" : `l'écran ne relit pas l'engagement au bout de ${r.dauer_s} s${r.neuGeladen ? " (rechargement compris)" : ""}`
            + ` : pictogrammes après le clic = ${r.karte && r.karte.gefunden ? (pictos(r.karte).join(" ") || "aucun") : "carte disparue"}`
            + ((lu.toasts || []).length ? ` ; toasts : ${JSON.stringify(lu.toasts).slice(0, 200)}` : " ; aucun toast à l'écran"));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
