// ============================================================
//  VT2609 · RECETTE rz-fp-panne — profil FUHRPARK, geste du 29.09.2026 :
//  « Panne B06 (Sprinter Nürnberg) : Ereignis, Kosten schätzen, Werkstatt,
//  Rechnung à la Leitung » (docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json,
//  jour 2026-09-29, profil "fuhrpark", ref: null).
//
//  CE GESTE N'EST PAS CELUI DE rz-fp-ereignis (déjà câblé, famille
//  "fp-ereignis"). Cette dernière pose l'Ereignis « Ereignis panne · N-VT
//  2606 Sprinter Nürnberg · … · 2200 € » par le formulaire « ＋ Ereignis »
//  du Fuhrpark (FuhrparkBereich.jsx l.1586-1626, `fp.ereignisSpeichern`,
//  repository.js l.542-581) — un formulaire qui NE PORTE AUCUN CHAMP
//  `panneStatus` (repository.js l.552-560, `felder` : fahrzeugId, typ,
//  datum, beschreibung, kosten, dateiId, fname — rien d'autre). La phrase
//  DE CE geste-ci nomme QUATRE actes distincts (Ereignis, Kosten schätzen,
//  Werkstatt, Rechnung à la Leitung) qui correspondent au CYCLE DÉDIÉ de la
//  Panne (Wortlaut 23.07, repository.js l.1156-1157 : « MA documente →
//  Manager schätzt → Rechnung an die Leitung ») — un cycle qui vit sur le
//  champ `panneStatus` (logic.js l.1041 : PANNE_STATUS = ["gemeldet",
//  "geschaetzt", "an_leitung", "erledigt"]) et que SEUL `panneMelden`
//  amorce (repository.js l.1158-1181).
//
//  UN ÉCART CONSTATÉ, PAS DEVINÉ : `panneMelden` n'est appelé QUE depuis
//  `MaFahrzeugPanel` (src/legacy/App.jsx l.13721-13746 : bouton « ⚠ Panne
//  melden », l.13788), le panneau « MEIN FAHRZEUG » du MITARBEITER
//  propriétaire du véhicule (`fp.fahrzeuge.find(f=>f.mitarbeiterId===
//  me?.id)`, l.13735) — jamais depuis l'écran du Fuhrpark. Aucune ligne du
//  Drehbuch, sur les 14 jours, ne fait poser cette panne par un profil
//  "mitarbeiter" (grep « Panne\|panneMelden\|gemeldet » sur le fichier
//  entier : seules les DEUX lignes "fuhrpark" déjà citées existent). Et le
//  monde semé (src/__tests__/vt2609/welt/{datensatz.json l.1293-1303,
//  generieren.mjs l.698-701}) porte l'Ereignis `vt2609-erg-panne` SANS
//  panneStatus (semé par `fuhrparkRepository.ereignisSpeichern`, kalender.js
//  l.406-409 — le MÊME chemin que rz-fp-ereignis, qui ne pose pas ce champ
//  non plus). CONCLUSION, VÉRIFIÉE AU CODE : depuis le seul profil fuhrpark,
//  AUCUNE Ereignis « panne » de ce monde ne peut acquérir un panneStatus —
//  le premier acte de cette phrase (« Ereignis » comme AMORCE du cycle
//  dédié) n'a pas de porte ici, et les trois qui suivent en dépendent tous.
//  Cette recette ne l'invente pas : elle CHERCHE, à chaque lauf, une
//  Ereignis « panne » du véhicule N-VT 2606 QUI PORTE DÉJÀ un panneStatus
//  (semée autrement, ou posée par une main un jour où le geste libre
//  « mitarbeiter » existerait) et, si elle en trouve une, fait avancer le
//  cycle depuis là où il en est — sinon elle BLOQUE, avec ce motif exact,
//  au lieu de fabriquer un faux vert.
//
//  SÉLECTEURS CITÉS (lus dans src/modules/fuhrpark/, jamais devinés) :
//   · FuhrparkBereich.jsx l.1636-1638 — une carte d'Ereignis est
//     `.kf-item.<couleur>`, son titre `.kf-item-t` porte « <Icone> <Typ> ·
//     <Kennzeichen> · <Fahrzeugname> ».
//   · FuhrparkBereich.jsx l.1651-1677 — le bloc du cycle Panne, RENDU
//     UNIQUEMENT SI `e.panneStatus` est posé :
//      - panneStatus==="gemeldet" (l.1656-1665) : champ `input.inp.w-betrag`
//        (Kosten €) + bouton « 💶 Kosten schätzen ».
//      - panneStatus==="geschaetzt" (l.1666-1671) : bouton « 📎 Rechnung
//        anhängen » (input file DÉTACHÉ du DOM, ouvert par
//        `document.createElement("input")` — rechnungAnhaengen, l.1563-1579
//        — jamais un `<input type=file>` interrogeable, d'où l'usage de
//        `page.waitForFileChooser()`, MÊME PATRON que rz-frei-kraftstoff.
//        schirm.mjs l.388-396) puis bouton « ➡ Rechnung an die Leitung
//        senden ».
//      - panneStatus==="an_leitung" (l.1672-1675) : bouton « ✓ Erledigt ».
//     La PASTILLE du cycle est `.kf-lt-akt .kf-chip` (icône 🛠, texte =
//     panneStatusInfo(e.panneStatus).label, logic.js l.1042-1046) — jamais
//     un bouton, qui porte souvent le MÊME mot (ex. « Kosten schätzen »
//     est à la fois le label affiché nulle part ET le texte du bouton :
//     on lit donc la pastille 🛠, jamais un bouton, pour connaître l'état).
//
//  PIÈGES DE LA MAISON appliqués ici : le clic vise la feuille (bouton le
//  plus petit, jamais l'emballage) ; comparaison de la pastille en sous-
//  chaîne insensible à la casse ; une écriture Fuhrpark se relit en
//  boucle, jamais sur un délai fixe ; IDEMPOTENT — si l'Ereignis trouvée
//  est déjà à un stade avancé du cycle, les actes déjà faits PASSENT sans
//  reproduire le clic (le bouton du stade franchi n'est de toute façon
//  plus rendu).
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

const VEHICULE_MOTIFS = ["N-VT 2606", "Sprinter Nürnberg"];

// ============================================================
//  AUDIT LOT 7 (08.10.2026). Le staging garde les Ereignisse du LAUF 2 :
//  une panne de N-VT 2606 déjà « bei der Leitung » ou « erledigt » depuis
//  septembre rendait les trois actes « déjà franchis » et le geste PASS sans
//  un seul clic. Et les clics visaient « la première carte du véhicule qui
//  porte ce bouton », pas la carte lue : « Kosten schätzen » pouvait poser
//  le montant sur une panne ancienne restée « gemeldet ». La carte de la
//  panne est désormais choisie UNE fois par lecture (titre « Panne · N-VT
//  2606 », pastille de cycle présente, 📅 dans la fenêtre du LAUF 3, 26.11
//  au 09.12), marquée `data-sonde="lot7-panne"`, et tous les gestes visent
//  CETTE carte.
// ============================================================
const FENSTER = { von: "2026-11-26", bis: "2026-12-09" };

/** Cherche, parmi toutes les cartes d'Ereignis, celle du véhicule visé
 *  (Kennzeichen OU nom) dont le typ est « Panne », datée dans la fenêtre
 *  du LAUF 3, ET qui porte déjà une pastille de cycle (`.kf-lt-akt
 *  .kf-chip`, présente seulement si `e.panneStatus` est posé). La marque.
 *  Rend { trouve, texte, panneStatusLabel } — jamais un panneStatus deviné :
 *  la pastille EST le fait, lue telle quelle. */
async function ereignisPanneAvecCycle(page, motifs) {
  return page.evaluate(({ motifs, von, bis }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const x of document.querySelectorAll('[data-sonde="lot7-panne"]')) x.removeAttribute("data-sonde");
    const datum = (c) => {
      const ch = [...c.querySelectorAll(".kf-item-h .kf-chip")].map((x) => n(x.innerText)).find((x) => x.startsWith("📅"));
      const m = /(\d{2})\.(\d{2})\.(\d{2,4})/.exec(ch || "");
      return m ? `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2]}-${m[1]}` : null;
    };
    const alle = [...document.querySelectorAll(".kf-liste .kf-item")]
      .filter((c) => motifs.some((m) => n((c.querySelector(".kf-item-t") || {}).innerText).includes(m)))
      .filter((c) => /panne/i.test((c.querySelector(".kf-item-t") || {}).innerText || ""));
    const cartes = alle.filter((c) => { const d = datum(c); return d && d >= von && d <= bis; });
    for (const c of cartes) {
      const pastille = c.querySelector(".kf-lt-akt .kf-chip");
      if (pastille) {
        c.setAttribute("data-sonde", "lot7-panne");
        return {
          trouve: true,
          texte: n(c.innerText).slice(0, 300),
          panneStatusLabel: n(pastille.innerText).toLowerCase(),
        };
      }
    }
    return { trouve: false, cartes_panne_sans_cycle: cartes.map((c) => n(c.innerText).slice(0, 160)), pannes_hors_fenetre: alle.length - cartes.length };
  }, { motifs, ...FENSTER });
}

/** Clique, DANS la carte marquée par la dernière lecture, le plus petit
 *  bouton dont le texte contient `texteBouton`. */
async function carteKlick(page, motifs, texteBouton) {
  return page.evaluate(({ texteBouton }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll('[data-sonde="lot7-panne"]')];
    for (const c of cartes) {
      const btns = [...c.querySelectorAll("button")]
        .filter((b) => n(b.innerText).toLowerCase().includes(texteBouton.toLowerCase()) && b.getBoundingClientRect().width > 0 && !b.disabled)
        .sort((a, b2) => n(a.innerText).length - n(b2.innerText).length);
      if (btns[0]) { btns[0].scrollIntoView({ block: "center" }); btns[0].click(); return true; }
    }
    return false;
  }, { texteBouton });
}

/** Pose une valeur dans le champ Kosten (`input.inp.w-betrag`) DANS la
 *  carte marquée — FuhrparkBereich.jsx l.1660-1663. */
async function kostenPoser(page, motifs, betrag) {
  return page.evaluate(({ betrag }) => {
    const cartes = [...document.querySelectorAll('[data-sonde="lot7-panne"]')];
    for (const c of cartes) {
      const inp = c.querySelector("input.inp.w-betrag");
      if (!inp) continue;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      inp.focus();
      setter.call(inp, String(betrag));
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    return false;
  }, { betrag });
}

/** Attend que la pastille du cycle (motif RegExp sur son texte, en
 *  minuscules) apparaisse sur la carte visée, jusqu'à `sekondes`. */
async function attendrePastille(page, motifs, re, sekondes = 40) {
  for (let i = 0; i < sekondes * 2; i++) {
    const lu = await ereignisPanneAvecCycle(page, motifs);
    if (lu.trouve && re.test(lu.panneStatusLabel)) return lu;
    await warten(500);
  }
  return await ereignisPanneAvecCycle(page, motifs);
}

/** Un PNG 1×1 minuscule pour la pièce jointe « Rechnung anhängen » — jamais
 *  un fichier du dépôt, jamais un secret (même octets que rz-ma-tankbeleg.
 *  schirm.mjs, une seule vérité pour cette pièce de test). */
const PNG_1PX_B64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
async function pngEcrire() {
  const { writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const p = join(tmpdir(), `vt2609-fp-panne-rechnung-${Date.now()}.png`);
  writeFileSync(p, Buffer.from(PNG_1PX_B64, "base64"));
  return p;
}

export const probe = {
  nom: "rz-fp-panne",
  braucht: "sitzung",
  origine: "VT2609 · geste 29.09.2026, profil fuhrpark (Drehbuch, ref: null) — « Panne B06 (Sprinter Nürnberg) : Ereignis, Kosten schätzen, Werkstatt, Rechnung à la Leitung » (fuhrpark/{repository,logic,components/FuhrparkBereich}.js)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entrée n'a pas rendu la main");
      return;
    }
    const nav = await naviZu(page, o, "FUHRPARK", "Ereignisse");
    o.ok(nav.ok, `écran « Ereignisse » atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, `écran Ereignisse hors d'atteinte : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1800);

    for (const g of gestenLesen()) {
      const p = g.params || {};
      const betrag = p.betrag || 2200;
      try {
        // ---------- acte 1 : « Ereignis » — le cycle est-il amorcé ? ----------
        const idEreignis = `${g.id}-ereignis`;
        let etat = await ereignisPanneAvecCycle(page, VEHICULE_MOTIFS);
        o.mesure(`geste:${idEreignis}`, etat);
        if (!etat.trouve) {
          const motif = "aucune Ereignis « panne » de N-VT 2606/Sprinter Nürnberg ne porte de panneStatus : le seul déclencheur du cycle (panneMelden) vit dans MaFahrzeugPanel, réservé au MITARBEITER propriétaire du véhicule (src/legacy/App.jsx l.13721-13746) — aucun geste « mitarbeiter » du Drehbuch (14 jours) ne l'appelle pour ce véhicule";
          o.ok(false, `${idEreignis} · Ereignis (amorce du cycle) : BLOCKED — ${motif}`);
          for (const acte of ["kosten-schaetzen", "werkstatt", "rechnung-leitung"]) {
            const idActe = `${g.id}-${acte}`;
            o.mesure(`geste:${idActe}`, { cascade: true });
            o.ok(false, `${idActe} : BLOCKED — dépend de l'acte « Ereignis », lui-même BLOCKED (${motif})`);
          }
          gesteErgebnis(o, g, "BLOCKED", { etat }, motif);
          continue;
        }
        o.ok(true, `${idEreignis} · Ereignis (amorce du cycle) : PASS — pastille lue « ${etat.panneStatusLabel} »`);

        // ---------- acte 2 : « Kosten schätzen » ----------
        const idKosten = `${g.id}-kosten-schaetzen`;
        if (/gesch(ä|ae)tzt|an_leitung|erledigt|bei der leitung|rechnung/.test(etat.panneStatusLabel)) {
          o.mesure(`geste:${idKosten}`, { deja: true, pastille: etat.panneStatusLabel });
          o.ok(true, `${idKosten} · Kosten schätzen : PASS (déjà franchi — pastille « ${etat.panneStatusLabel} »)`);
        } else {
          const pose = await kostenPoser(page, VEHICULE_MOTIFS, betrag);
          const clic = pose && await carteKlick(page, VEHICULE_MOTIFS, "Kosten schätzen");
          etat = await attendrePastille(page, VEHICULE_MOTIFS, /gesch(ä|ae)tzt/i, 40);
          const pass = clic && /gesch(ä|ae)tzt/i.test(etat.panneStatusLabel || "");
          o.mesure(`geste:${idKosten}`, { pose, clic, etat });
          o.ok(pass, `${idKosten} · Kosten schätzen : ${pass ? "PASS" : "FAIL"}${pass ? "" : ` — pose=${pose} clic=${clic} pastille=${etat.panneStatusLabel || etat.trouve}`}`);
          if (!pass) {
            for (const acte of ["werkstatt", "rechnung-leitung"]) {
              const idActe = `${g.id}-${acte}`;
              o.mesure(`geste:${idActe}`, { cascade: true });
              o.ok(false, `${idActe} : BLOCKED — dépend de « Kosten schätzen », qui n'a pas abouti`);
            }
            gesteErgebnis(o, g, "FAIL", { etat }, "l'estimation des coûts (« Kosten schätzen ») ne se relit pas dans la pastille du cycle");
            continue;
          }
        }

        // ---------- acte 3 : « Werkstatt » (pièce jointe Rechnung/Werkstatt) ----------
        const idWerkstatt = `${g.id}-werkstatt`;
        if (/an_leitung|erledigt|bei der leitung/.test(etat.panneStatusLabel || "")) {
          o.mesure(`geste:${idWerkstatt}`, { deja: true, pastille: etat.panneStatusLabel });
          o.ok(true, `${idWerkstatt} · Werkstatt (Rechnung anhängen) : PASS (déjà franchi — pastille « ${etat.panneStatusLabel} »)`);
        } else {
          const fichier = await pngEcrire();
          let choisi = false;
          try {
            const [chooser] = await Promise.all([
              page.waitForFileChooser({ timeout: 15000 }),
              carteKlick(page, VEHICULE_MOTIFS, "Rechnung anhängen"),
            ]);
            await chooser.accept([fichier]);
            choisi = true;
          } catch (e) { choisi = String((e && e.message) || e).slice(0, 160); }
          await warten(1500);
          // La pièce se relit sur la carte de LA panne du lauf (relue et
          // marquée), jamais sur n'importe quelle carte du véhicule.
          await ereignisPanneAvecCycle(page, VEHICULE_MOTIFS);
          const relit = await page.evaluate(() => {
            const cartes = [...document.querySelectorAll('[data-sonde="lot7-panne"]')];
            for (const c of cartes) {
              const b = [...c.querySelectorAll("button")].find((x) => /öffnen/i.test(x.innerText || ""));
              if (b) return true;
            }
            return false;
          }, VEHICULE_MOTIFS);
          const pass = choisi === true && relit;
          o.mesure(`geste:${idWerkstatt}`, { fichier, choisi, relit });
          o.ok(pass, `${idWerkstatt} · Werkstatt (Rechnung anhängen) : ${pass ? "PASS" : "FAIL"}${pass ? "" : ` — choisi=${choisi} relit=${relit}`}`);
          if (!pass) {
            const idActe = `${g.id}-rechnung-leitung`;
            o.mesure(`geste:${idActe}`, { cascade: true });
            o.ok(false, `${idActe} : BLOCKED — dépend de « Werkstatt », qui n'a pas abouti`);
            gesteErgebnis(o, g, "FAIL", { etat, choisi, relit }, "la pièce jointe de la Rechnung ne se relit pas (bouton « Öffnen » absent)");
            continue;
          }
        }

        // ---------- acte 4 : « Rechnung à la Leitung » ----------
        const idLeitung = `${g.id}-rechnung-leitung`;
        etat = await ereignisPanneAvecCycle(page, VEHICULE_MOTIFS);
        if (/erledigt/.test(etat.panneStatusLabel || "")) {
          o.mesure(`geste:${idLeitung}`, { deja: true, pastille: etat.panneStatusLabel });
          o.ok(true, `${idLeitung} · Rechnung an die Leitung : PASS (déjà franchi — pastille « ${etat.panneStatusLabel} »)`);
        } else {
          const clic = await carteKlick(page, VEHICULE_MOTIFS, "Rechnung an die Leitung senden");
          etat = await attendrePastille(page, VEHICULE_MOTIFS, /an_leitung|bei der leitung/i, 40);
          const pass = clic && /an_leitung|bei der leitung/i.test(etat.panneStatusLabel || "");
          o.mesure(`geste:${idLeitung}`, { clic, etat });
          o.ok(pass, `${idLeitung} · Rechnung an die Leitung : ${pass ? "PASS" : "FAIL"}${pass ? "" : ` — clic=${clic} pastille=${etat.panneStatusLabel || etat.trouve}`}`);
        }

        const dernierEtat = await ereignisPanneAvecCycle(page, VEHICULE_MOTIFS);
        const pass = /an_leitung|bei der leitung|erledigt/i.test(dernierEtat.panneStatusLabel || "");
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", { dernierEtat },
          pass ? "" : `le cycle n'atteint pas « Rechnung an die Leitung » (pastille finale : « ${dernierEtat.panneStatusLabel || "absente"} »)`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
