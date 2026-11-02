// ============================================================
//  VT2609 · RECETTE rz-gf-antrag — la Geschäftsführung décide « genehmigt »
//  sur la demande ouverte du Mitarbeiter (Krankmeldung, Urlaub).
//  params : { maId, art } — art ∈ krank | urlaub.
//
//  11.09.2026 — LU AVANT D'ÉCRIRE (App.jsx, Antraege l.7805-8275 — écran
//  legacy « Anträge », monté avec le module Vorschuss/Tausch sur la MÊME
//  vue `view==="antr"`, l.3113-3122). darfEntscheiden (l.7826-7828) :
//  Krankmeldung décidable par einsatzleiter/chefin/teamleiter/master,
//  Urlaub par chefin/teamleiter/master — la chefin peut donc les deux.
//  Tant que le statut est eingereicht/in_pruefung/rueckfrage, le bouton
//  « Bestätigen »(krank)/« Genehmigen »(urlaub) appelle DIRECTEMENT
//  setStatus(id,"genehmigt") (l.8242) : AUCUNE boîte de confirmation.
//  Un statut déjà tranché (genehmigt/abgelehnt/storniert) montre à la
//  place un lien « → genehmigen » (l.8254-8258) qui, lui, PASSE par
//  frage() — géré ici pour l'idempotence (rejeu, agent concurrent).
//
//  Compte de bureau : aucune langue n'est posée sur les 14 profils du sol
//  (datensatz.json → profile[]) — le texte allemand est donc sûr ici,
//  contrairement au côté Mitarbeiter.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { bestaetigenBoite } from "./_vt2609-antraege-gemeinsam.mjs";

// App.jsx l.7806-7807 (ANTRAG_META) — le libellé exact affiché par ligne.
const TYP_LABEL = { krank: "Krankmeldung (AU)", urlaub: "Urlaub / Abwesenheit" };
// Le bouton de PREMIÈRE décision (l.8242) — différent du lien de révision.
const AKTION_DIRECT = { krank: "Bestätigen", urlaub: "Genehmigen" };

// ============================================================
//  08.10.2026, AUDIT DU LOT 5 (LAUF 3) : LA LIGNE DU LAUF, PAS LA PREMIÈRE.
//
//  Les helpers partagés `antragBueroLireStatut` et `antragBueroEntscheiden`
//  prennent la PREMIÈRE `.antrag-row` qui porte le nom et le type. Le staging
//  garde les demandes du LAUF 2 (septembre), déjà « genehmigt » pour les
//  mêmes quinze hommes. Si la demande du LAUF 3 n'est pas encore déposée, la
//  première ligne trouvée est celle de septembre et la recette rendait PASS
//  « déjà genehmigt » sans rien décider ; et si deux demandes sont ouvertes,
//  la décision tombait sur la première de la liste.
//
//  La ligne porte sa période en clair (App.jsx, `.antrag-m` : « <créée le> ·
//  <von> → <bis> », dates ISO). On ne retient que les lignes dont le `von`
//  tombe dans la fenêtre du lauf (datensatz.json, `periode`), on préfère la
//  ligne encore ouverte, et deux lignes ouvertes de la fenêtre rendent
//  BLOCKED au lieu d'un choix au hasard.
//
//  ET LE VERROU DE L'AU. Une Krankmeldung qui porte une pièce jointe a ses
//  deux boutons DÉSACTIVÉS tant que la pièce n'a pas été ouverte
//  (`locked = a.fileId && !seenAU.has(a.id)`, « 📎 zuerst öffnen »). Le
//  helper cliquait le bouton désactivé, rien ne se passait, et la recette
//  rendait FAIL douze secondes plus tard. On ouvre la pièce de LA ligne,
//  comme la Geschäftsführung le ferait, puis on décide.
// ============================================================
const PERIODE = DATENSATZ.periode || {};
const ZEILE = `({ nom, typLabel, von, bis }) => {
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const rows = [...document.querySelectorAll(".antrag-row")].filter((r) => {
    const t = r.querySelector(".antrag-t");
    const name = n(((t && t.querySelector("b")) || {}).innerText);
    return t && name.includes(nom) && n(t.innerText).includes(typLabel);
  });
  const mitZeit = rows.map((r) => {
    const m = /(\\d{4}-\\d{2}-\\d{2})\\s*→/.exec(n((r.querySelector(".antrag-m") || {}).innerText));
    return { r, von: m ? m[1] : null, offen: !r.querySelector(".stpill") };
  });
  const imLauf = mitZeit.filter((x) => x.von && x.von >= von && x.von <= bis);
  const offene = imLauf.filter((x) => x.offen);
  const z = offene.length === 1 ? offene[0] : (!offene.length && imLauf.length === 1 ? imLauf[0] : null);
  return { z, alle: rows.length, imLauf: imLauf.length, offene: offene.length,
    vons: mitZeit.map((x) => x.von + (x.offen ? " offen" : "")).slice(0, 8) };
}`;
const zeileLesen = (page, args) => page.evaluate(`(() => {
  const w = (${ZEILE})(${JSON.stringify(args)});
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const r = w.z && w.z.r;
  const pill = r && r.querySelector(".stpill");
  return { gefunden: !!r, alle: w.alle, imLauf: w.imLauf, offene: w.offene, vons: w.vons, von: w.z ? w.z.von : null,
    texte: r ? n(r.innerText).slice(0, 240) : null, entschieden: !!pill, pillText: pill ? n(pill.innerText) : null };
})()`);
const zeileEntscheiden = (page, args, aktionTxt) => page.evaluate(`(() => {
  const w = (${ZEILE})(${JSON.stringify(args)});
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const nb = (s) => n(s).toLowerCase().replace(/[^\\p{L}\\s]/gu, "").trim();
  const r = w.z && w.z.r;
  if (!r) return { ok: false, grund: "ligne absente" };
  const btns = [...r.querySelectorAll("button")];
  const ziel = nb(${JSON.stringify(aktionTxt)});
  const btn = btns.find((b) => nb(b.innerText) === ziel) || btns.find((b) => nb(b.innerText).includes(ziel));
  if (!btn) return { ok: false, grund: "bouton absent de la ligne", boutons: btns.map((b) => n(b.innerText)) };
  if (btn.disabled) {
    const au = btns.find((b) => /📎/.test(b.innerText || ""));
    if (au) { au.click(); return { ok: false, gesperrt: true, auGeoeffnet: true }; }
    return { ok: false, gesperrt: true, grund: "bouton désactivé : " + (btn.getAttribute("title") || "sans motif") };
  }
  btn.scrollIntoView({ block: "center", behavior: "instant" });
  btn.click();
  return { ok: true };
})()`);
const antragBueroLireStatut = (page, { nom, typLabel }) => zeileLesen(page, { nom, typLabel, von: PERIODE.von, bis: PERIODE.bis });
async function antragBueroEntscheiden(page, { nom, typLabel, aktionTxt }) {
  const args = { nom, typLabel, von: PERIODE.von, bis: PERIODE.bis };
  let r = await zeileEntscheiden(page, args, aktionTxt);
  if (r.auGeoeffnet) { await warten(1500); r = await zeileEntscheiden(page, args, aktionTxt); if (r.gesperrt) r.grund = r.grund || "bouton toujours désactivé après ouverture de la pièce jointe"; }
  return r;
}

export const probe = {
  nom: "rz-gf-antrag",
  braucht: "sitzung",
  origine: "VT2609 · famille gf-antrag (Drehbuch, profil chefin) — décision genehmigt",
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
    await o.attendre(1200);
    for (const g of gestenLesen()) {
      const { maId, art } = g.params || {};
      try {
        const typLabel = TYP_LABEL[art];
        if (!typLabel) { gesteErgebnis(o, g, "BLOCKED", null, `art « ${art} » inconnu de la recette`); continue; }
        const nom = maName(maId);

        let lu = await antragBueroLireStatut(page, { nom, typLabel });
        if (lu.gefunden && lu.entschieden && /genehmigt/i.test(lu.pillText || "")) {
          gesteErgebnis(o, g, "PASS", lu, "");
          continue;
        }
        if (!lu.gefunden) {
          gesteErgebnis(o, g, "BLOCKED", lu, lu.offene > 1
            ? `${lu.offene} demandes ouvertes ${nom} · ${typLabel} dans la fenêtre du lauf (${lu.vons.join(", ")}) : la recette ne choisit pas au hasard, rien n'est décidé`
            : `demande absente de l'écran Anträge (${nom} · ${typLabel}, du ${PERIODE.von} au ${PERIODE.bis} ; lignes de cet homme : ${lu.vons.join(", ") || "aucune"})`);
          continue;
        }

        // Statut encore ouvert → bouton direct ; déjà tranché autrement →
        // le lien de révision (même mot pour les deux types, App.jsx l.8258).
        const aktionTxt = lu.entschieden ? "genehmigen" : AKTION_DIRECT[art];
        const r = await antragBueroEntscheiden(page, { nom, typLabel, aktionTxt });
        if (!r.ok) { gesteErgebnis(o, g, "BLOCKED", r, `décision impossible : ${r.grund}`); continue; }
        await bestaetigenBoite(page); // no-op sûr si la voie directe n'ouvre pas de boîte
        // 11.09.2026 — même règle que rz-gf-vorschuss : on attend le fait jusqu'à 12 s.
        let ok = false;
        for (let i = 0; i < 24 && !ok; i++) {
          await warten(500);
          lu = await antragBueroLireStatut(page, { nom, typLabel });
          ok = lu.gefunden && lu.entschieden && /genehmigt/i.test(lu.pillText || "");
        }
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `l'écran ne relit pas « genehmigt » pour ${nom} · ${typLabel}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
