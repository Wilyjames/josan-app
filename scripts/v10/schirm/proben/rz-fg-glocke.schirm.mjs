// ============================================================
//  VT2609 · rz-fg-glocke — LE CONDUCTEUR APPREND-IL QUE SON PASSAGER NE
//  VIENT PAS ? (banc d'écran du 11.09.2026, famille fg-team.)
//
//  POURQUOI CE BANC EXISTE. Le module promet, en toutes lettres, que
//  l'équipage est averti quand quelqu'un se reprend : `empfangZurueckziehen`
//  (repository.js l.1103) appelle `meldeTeilnehmer` avec ce commentaire —
//  « L'équipage l'apprend : le conducteur n'attend plus quelqu'un qui ne
//  vient pas ». Or le refus le plus LOURD, « ✗ Kann nicht mitfahren »
//  (App.jsx, MaFahrgemeinschaftPanel), ne passe pas par là : il écrit une
//  fiche de problème (cloche aux profils fahrgemeinschaft et einsatzleiter)
//  puis `statusSetzen(..., "Problem", ...)`, qui ne prévient PERSONNE.
//
//  Ce banc ne déduit rien du code : il OUVRE la cloche du conducteur et lit
//  ce qu'elle porte. Les noms des Mitarbeiter ne se traduisent pas — c'est
//  par eux qu'on cherche, jamais par un libellé.
//
//  params : { maId (le conducteur), baustelle, melder (le passager qui a
//             refusé), datum implicite = g.tag }
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { sessionMitarbeiter } from "./_vt2609-antraege-gemeinsam.mjs";

const glockeOeffnen = async (page) => {
  // 08.10.2026, audit du lot 5 : le bouton BASCULE (NotificationBell.jsx,
  // `setOpen((o) => !o)`). Au second geste de la liste la cloche était déjà
  // ouverte, le clic la refermait, et la lecture rendait zéro ligne : un FAIL
  // d'instrument qui accusait l'app. On ne clique que si elle est fermée.
  const ok = await page.evaluate(() => {
    const b = document.querySelector('[data-anker="schale-glocke-knopf"]') || document.querySelector("button.nbell");
    if (!b) return false;
    if (b.getAttribute("aria-expanded") === "true" && document.querySelector(".nbell-panel")) return true;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  await warten(1800);
  return ok;
};

const glockeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const p = document.querySelector(".nbell-panel");
  if (!p) return { offen: false };
  const badge = document.querySelector(".nbell-badge");
  return { offen: true, badge: badge ? n(badge.innerText) : null,
    zeilen: [...p.querySelectorAll("li, .nc-item, .nz, article, .drow")].map((x) => n(x.innerText)).filter(Boolean).slice(0, 30),
    texte: n(p.innerText).slice(0, 2000) };
});

export const probe = {
  nom: "rz-fg-glocke",
  braucht: "sitzung",
  origine: "VT2609 · banc d'écran : la cloche du conducteur après un refus de passager",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!gesten.length) return;
    let s = { ok: false, grund: "" };
    for (let essai = 0; essai < 2 && !s.ok; essai++) {
      try { s = await sessionMitarbeiter(page, o); }
      catch (e) { s = { ok: false, grund: String((e && e.message) || e).slice(0, 160) }; await warten(2500); }
    }
    o.ok(s.ok, `session Mitarbeiter connectée${s.ok ? "" : " — " + s.grund}`);
    if (!s.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + s.grund); return; }

    for (const g of gesten) {
      const p = g.params || {};
      try {
        const ouverte = await glockeOeffnen(page);
        if (!ouverte) { gesteErgebnis(o, g, "BLOCKED", null, "aucune cloche (button.nbell) sur l'écran du Mitarbeiter"); continue; }
        const cloche = await glockeLesen(page);
        const melderNom = p.melder ? maName(p.melder) : "";
        const bName = baustelleName(p.baustelle);
        //  ON COMPTE, ON NE CHERCHE PAS UN MOT.
        //  Premier essai, le 11.09 : « la cloche nomme-t-elle M15 ? ». Elle le
        //  nommait — dans la ligne de CONFIRMATION, qui énumère l'équipage
        //  (« Mitfahrer: M07 …, M15 … »). Vert fabriqué : le nom cherché
        //  vivait dans la mauvaise ligne, exactement le piège du 11.09 sur les
        //  pictogrammes de bouton.
        //  Le repère juste : `meldeTeilnehmer` (repository.js l.559) compose
        //  TOUTE cloche d'équipage avec `mitfahrTextFuer`, qui porte le
        //  Treffpunkt. Les lignes de covoiturage de cette journée sont donc
        //  celles qui portent ce Treffpunkt — et il en faut au moins DEUX :
        //  la confirmation, puis ce que l'équipage apprend ensuite.
        const fgZeilen = (cloche.zeilen || []).filter((z) => p.treffpunkt && z.includes(p.treffpunkt));
        const lu = { ...cloche,
          conducteur: maName(p.maId), melder: melderNom, baustelle: bName,
          treffpunkt: p.treffpunkt || null,
          fg_zeilen: fgZeilen,
          fg_zeilen_anzahl: fgZeilen.length,
          nach_der_bestaetigung: Math.max(0, fgZeilen.length - 1),
        };
        const informiert = fgZeilen.length >= 2;
        gesteErgebnis(o, g, informiert ? "PASS" : "FAIL", lu,
          informiert ? ""
            : `la cloche de ${lu.conducteur} ne porte QUE la confirmation de la Fahrgemeinschaft`
              + ` (${fgZeilen.length} ligne(s) avec le Treffpunkt « ${p.treffpunkt} », sur ${(cloche.zeilen || []).length} au total) :`
              + ` rien ne lui dit que ${melderNom || "son passager"} s'est décommandé, et il l'attend au Treffpunkt`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
