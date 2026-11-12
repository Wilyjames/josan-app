// VERT depuis m2/zero-pr-dispo-f-05-1111 (PR-dispo-f-05 : kommRahmen.css, aperçu .row .pv --km-pv #54656f) ; ROUGE sur la prod 32b @59df7dbdb8 (③ 4.22:1). Copie de scripts/profils-1111/dispo-f-schirm-rouge.mjs (m2/p-dispo-f-1111), assertions inchangées.
// ROUGE VOULU — fautes d'ÉCRAN du profil Einsatzleitung (axe F), jouées dans le vrai build de prod.
//  PROFILS 1111 · M2.p-dispo-f. À verdir par les propriétaires nommés ; chaque point a son témoin.
//
//  ① PR-dispo-f-02 (mineur · bestaetigung → M1.c-antraege)
//     Kommunikation › Bestätigungen › une personne planifiée dans DEUX fonctions du même Kasten
//     (monde de banc : samedi, BÜ Wiesloch, « 300 SAS » et « 100 SI ») › « 💬 Rückmeldung erfassen » :
//     les deux lignes disent mot pour mot la même chose (« Sa 14:00-22:00 · BÜ Wiesloch ») avec chacune ✓ et ✕ ;
//     l'Einsatzleiter ne peut pas savoir laquelle il confirme ou refuse (clause 167/169 : il saisit la réponse
//     WhatsApp du Mitarbeiter, Schicht par Schicht). La même étiquette sert aux listes « Abgelehnt » et « Validierung ».
//     Cause : src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:50 (`schichtLabel` sans la fonction).
//     Correction : l.50 → const schichtLabel = (e) => `${TAGE[e.tag] || "?"} ${e.uhrzeit || ""} · ${e.baustelle || "Einsatz"}${e.funktion ? ` · ${e.funktion}` : ""}`;
//
//  ② PR-dispo-f-03 (= PR-tl-f-02, déjà ouverte chez A.u-styles, styles.js:5060 compris : pas de seconde fiche)
//     Tout champ de date VIDE (« Datum wählen ») : texte #9aa0a8 sur #ffffff = 2,64:1 (attendu ≥ 4,5:1) ;
//     c'est le seul libellé qui dit quoi saisir. Cause : src/styles.js:5060 `.datum-feld.leer .datum-anzeige{color:${C.slate2}…}`.
//     Correction : couleur `var(--tx-muted)` (ou C.slate) qui tient 4,5:1 sur blanc.
//
//  ③ PR-dispo-f-05 (mineur · Team, tenu par M2.hotfix-team-css (avenant 1) : signalé à lui, pas de fiche à part)
//     Kommunikation › Team › Chats : l'aperçu du dernier message de chaque fil est en #667781 sur #f6f4ee = 4,22:1
//     (attendu ≥ 4,5:1 ; texte de 13,5 px). Cause : src/modules/dispoteam/komm/kommRahmen.css:496
//     `#komm-maquette.teamapp .row .pv{color:var(--km-leise)}`. Correction : une teinte plus sombre pour `--km-leise`
//     sur ce fond (p. ex. #5b6b75 = 4,9:1), sans toucher aux bulles.
//
//  Local seulement : build de prod servi sur 127.0.0.1, monde de banc PGlite, Supabase doublé, tout autre hôte coupé.
//  Usage : TZ=UTC node scripts/profils-1111/dispo-f-schirm-rouge.mjs --dist <build>
//  Code : 0 vert ; 1 rouge ; 2 banc cassé. DONNÉES ERFUNDEN.
import { bank, kaputt } from "./dispo-f-bank.mjs";

const b = await bank();
const rot = []; const gruen = [];
const pruefe = (nr, ok, text) => { (ok ? gruen : rot).push(`${nr} ${text}`); console.log(`${ok ? "vert " : "ROUGE"} ${nr} ${text}`); };
try {
  const s = await b.sitzung("einsatzleiter", { width: 1440, height: 900 });
  const anker = async (a) => { await s.page.evaluate((x) => { const el = document.querySelector(`[data-anker="${x}"]`); if (el) el.click(); }, a); await s.page.waitForTimeout(400); await s.ruhig(600); };

  // ① Bestätigungen › Rückmeldung erfassen
  await s.menue("Kommunikation"); await anker("zentrale.kommunikation.unbest");
  const knoepfe = s.page.locator('[data-anker="einsatzleiter-unbest-rueckmeldung-erfassen"]');
  const n = await knoepfe.count(); if (!n) kaputt("①", "aucun bouton « Rückmeldung erfassen »");
  const tafeln = [];
  for (let i = 0; i < n; i++) {
    await knoepfe.nth(i).click(); await s.page.waitForTimeout(400);
    const zeilen = (await s.page.locator(".ub-erf-s > span:first-child").allInnerTexts()).map((z) => z.trim());
    if (zeilen.length) tafeln.push(zeilen);
    await knoepfe.nth(i).click(); await s.page.waitForTimeout(250);
  }
  const mehrere = tafeln.filter((z) => z.length >= 2);
  if (!mehrere.length) kaputt("①", "le monde de banc n'a plus de personne à deux Schichten");
  const gleich = mehrere.filter((z) => new Set(z).size < z.length);
  pruefe("①", gleich.length === 0, `Rückmeldung erfassen : ${gleich.length} personne(s) avec deux lignes IDENTIQUES — ${JSON.stringify(gleich.map((z) => [...new Set(z)]))}`);
  pruefe("① témoin", mehrere.some((z) => new Set(z).size === z.length), "une personne à deux Schichten de jours différents : deux lignes différentes");
  // ② contraste du champ de date vide
  await s.menue("Koordination");
  const kontrast = (sel) => s.page.evaluate((q) => {
    const el = [...document.querySelectorAll(q)].find((x) => x.getBoundingClientRect().width > 3 && (x.textContent || "").trim().length > 1); if (!el) return null;
    const rgb = (t) => { const m = /rgba?\(([^)]+)\)/.exec(t); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    let bg = { r: 255, g: 255, b: 255, a: 1 }; for (let p = el; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c && c.a >= 1) { bg = c; break; } }
    const f = rgb(getComputedStyle(el).color); const l1 = lum(f), l2 = lum(bg);
    return { text: el.textContent.trim().slice(0, 14), k: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05), px: parseFloat(getComputedStyle(el).fontSize) };
  }, sel);
  const k = await kontrast(".datum-feld.leer .datum-anzeige");
  if (!k) kaputt("②", "aucun champ de date vide sur Koordination");
  pruefe("②", k.k >= 4.5, `champ de date vide « ${k.text} » : contraste ${k.k.toFixed(2)}:1 à ${k.px} px (attendu ≥ 4,5:1)`);
  const kt = await kontrast(".content .lbl, .content label");
  pruefe("② témoin", !!kt && kt.k >= 4.5, `un libellé de champ ordinaire tient le contraste (${kt ? kt.k.toFixed(2) : "?"}:1)`);

  // ③ Team : aperçu du dernier message dans la liste des Chats
  await s.menue("Kommunikation"); await anker("zentrale.kommunikation.showroom");
  const k3 = await kontrast("#komm-maquette .row:not(.unread) .pv");
  if (!k3) kaputt("③", "aucune ligne de chat avec aperçu");
  pruefe("③", k3.k >= 4.5, `Team › Chats, aperçu du dernier message : contraste ${k3.k.toFixed(2)}:1 à ${k3.px} px (attendu ≥ 4,5:1)`);
  const k3t = await kontrast("#komm-maquette .row .nm");
  pruefe("③ témoin", !!k3t && k3t.k >= 4.5, `le titre de la même ligne tient le contraste (${k3t ? k3t.k.toFixed(2) : "?"}:1)`);
  pruefe("réseau", s.fremd.length === 0, `aucune requête hors 127.0.0.1 (${s.fremd.length})`);
} catch (e) { await b.ende(); kaputt("jeu", e); }
await b.ende();
console.log(`\n${rot.length} rouge(s), ${gruen.length} vert(s)`);
process.exit(rot.length ? 1 : 0);
