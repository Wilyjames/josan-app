// ROUGE VOULU (sonde navigateur, pas un banc vitest) : les fautes du parcours 096 qui ne se voient qu'à l'écran.
//   ④ premier démarrage : le premier « Speichern » d'un document par l'Administrator échoue, toast français du serveur — src/supabase.js:288 (+ VerwaltungBereich.jsx:1151)
//   ⑤ « abgelaufen · 1 Tage überfällig » — src/modules/verwaltung/components/VerwaltungBereich.jsx:155-156
//   ⑥ une Notiz sans espace est coupée au bord de la carte du document — VerwaltungBereich.jsx:1409
//   (⑦ « teilweise gedeckt » quand RIEN n'est couvert : DÉCISION en place — src/__tests__/bugs947/l14/MEDIUM-schirme.test.jsx l.142-146
//    exige ce mot pour ce cas exact ; la sonde le journalise sans le juger. Voir docs/PARCOURS-1111/096.md, « décisions ».)
//   ⑧ dates ISO à l'écran (« Frist: 2026-11-10 », « 📅 2027-09-07 ») — PflichtenDeckung.jsx:240, src/modules/verwaltung/BefaehigungFelder.jsx:49
//   ⑨ téléphone : la carte « Nachweise, die vor einer geplanten Schicht ablaufen » défile DANS la page (lucarne) — VerwaltungBereich.jsx:436
//   ⑩ hors ligne : « ✓ Dokument gespeichert » alors que la pièce n'est ni montrée ni envoyée — VerwaltungBereich.jsx:1148
//   ⑪ les boutons de contrôle d'une carte se collent (« ✓ geprüft? unklar✕ ungültig📨 … ») — VerwaltungBereich.jsx:1396
// ============================================================
//  PARCOURS 096 · Administrator (master) · Dokumente, Pflichten, Sperre.
//  Build de prod local (vite), monde de banc PGlite (scripts/r33/boot-bank),
//  réseau bloqué hors 127.0.0.1 et du double Supabase. DONNÉES INVENTÉES.
//
//  node src/__tests__/parcours-096-1111/p096-schirm.rouge.schirm.mjs
//  Code : 0 vert ; 1 rouge (au moins une faute vue) ; 2 banc cassé.
// ============================================================
import { start } from "./p096-boot.mjs";

const fehler = [];
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };

async function sitzung(viewport, ohneReload = false) {
  const s = await start({ viewport });
  const { p } = s;
  if (!ohneReload) { await p.reload(); await p.waitForSelector("body", { timeout: 60000 }); await p.waitForTimeout(4000); }
  s.nav = async (t) => {
    if (viewport.width < 800) { await p.locator("button:has-text('☰') >> visible=true").first().click(); await p.waitForTimeout(600);
      await p.locator(`nav >> text=${t} >> visible=true`).first().click(); }
    else await p.locator(`nav.side-nav >> text=${t} >> visible=true`).first().click();
    await p.waitForTimeout(2500); };
  // tous les toasts vus depuis le début (ils s'effacent), sauf la ligne du double PgRest sur le Papierkorb
  await p.evaluate(() => { window.__p096 = []; new MutationObserver(() => { for (const e of document.querySelectorAll(".toast, [role=alert], [role=status]")) {
    const t = e.innerText; if (t && !/Bezeichner/.test(t) && !window.__p096.includes(t)) window.__p096.push(t); } }).observe(document.body, { subtree: true, childList: true, characterData: true }); });
  s.toasts = () => p.evaluate(() => window.__p096.join(" / "));
  s.ma = async (name) => { await p.locator(`main >> text=${name} >> visible=true`).first().click(); await p.waitForTimeout(1500); };
  s.dok = async (ma, typ, aus, ab, notiz = "") => {
    await s.ma(ma);
    await p.locator("[data-anker='verwaltung.dokument-neu']").click(); await p.waitForTimeout(600);
    await p.locator("[data-anker='verwaltung.dokument-form'] >> text=— wählen —").first().click(); await p.waitForTimeout(400);
    await p.locator(`[role=option] >> text=${typ} >> visible=true`).first().click(); await p.waitForTimeout(300);
    const d = p.locator("[data-anker='verwaltung.dokument-form'] input[type=date]");
    if (aus) await d.nth(0).fill(aus); if (ab) await d.nth(1).fill(ab);
    if (notiz) await p.locator("[data-anker='verwaltung.dokument-form'] textarea").fill(notiz);
    await p.locator("[data-anker='verwaltung.dokument-speichern']").click();
    const zu = await p.waitForSelector("[data-anker='verwaltung.dokument-form']", { state: "detached", timeout: 8000 }).then(() => true, () => false);
    await p.waitForTimeout(1200);
    return zu;
  };
  return s;
}
// la veille, au calendrier de Berlin (l'écran compte en jours de Berlin)
const berlin = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d);
const gestern = (() => { const [y, m, d] = berlin(new Date()).split("-").map(Number); return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10); })();

try {
  // ④ premier démarrage, sans rechargement : le premier dépôt
  { const s = await sitzung({ width: 1366, height: 768 }, true); const { p } = s;
    await s.nav("Personal");
    const ok = await s.dok("Bertil Bornemann", "Aufenthaltstitel", "2024-01-01", "2027-12-31");
    const t = await s.toasts();
    console.log(`④ premier Speichern : formulaire fermé=${ok} ; toasts=${t.replace(/\n/g, " ")}`);
    if (!ok || !/Dokument gespeichert/.test(t)) fehler.push(`④ le premier document de l'Administrator n'est pas enregistré (toast : « ${t.trim()} »)`);
    await s.ende(); }

  // ⑤ ⑥ ⑦ ⑧ au bureau
  { const s = await sitzung({ width: 1366, height: 768 }); const { p } = s;
    await s.nav("Personal");
    await s.dok("Bertil Bornemann", "Aufenthaltstitel", "2024-01-01", gestern, "Kopie: " + "x".repeat(300));
    await s.ma("Bertil Bornemann");
    const karte = p.locator("[data-anker='verwaltung.dokument']").first();
    const chip = await karte.locator("[data-anker='verwaltung.dokument.status']").innerText();
    console.log(`⑤ pastille : « ${chip} »`);
    if (/\b1 Tage\b/.test(chip)) fehler.push(`⑤ « ${chip} » — au singulier : « 1 Tag überfällig »`);
    const notiz = await karte.evaluate((k) => { const g = [...k.querySelectorAll(".kf-item-g")].find((e) => /📝/.test(e.textContent)); return g ? { sw: g.scrollWidth, cw: g.clientWidth } : null; });
    console.log(`⑥ Notiz : ${JSON.stringify(notiz)}`);
    if (!notiz) fehler.push("⑥ Notiz introuvable (banc à revoir)");
    else if (notiz.sw > notiz.cw + 2) fehler.push(`⑥ la Notiz sans espace est coupée (scrollWidth ${notiz.sw} > ${notiz.cw})`);

    await s.ma("Milan Alder");   // aucune pièce : rien n'est couvert
    const deck = await p.locator("[data-testid='pflichten-deckung']").first().innerText();
    const kopf = deck.split("\n").slice(0, 3).join(" | ");
    console.log(`⑦ Deckung (aucune pièce) : ${kopf}`);
    // ⑦ non jugé : S182-3 (bugs947/l14) tient ce mot pour ce cas — décision, pas faute.

    await s.ma("Bertil Bornemann");
    const deckB = await p.locator("[data-testid='pflichten-deckung']").first().innerText();
    const isoFrist = (deckB.match(/Frist: \d{4}-\d{2}-\d{2}/) || [])[0];
    console.log(`⑧ Deckung Bertil : ${isoFrist || "(pas d'ISO)"}`);
    if (isoFrist) fehler.push(`⑧ date ISO à l'écran : « ${isoFrist} » (la maison écrit TT.MM.JJJJ)`);
    await s.ma("Dorian Hellmann");
    const ein = await p.locator("[data-anker='verwaltung.nachweise-eingereicht']").first().innerText().catch(() => "");
    const isoEin = (ein.match(/📅 \d{4}-\d{2}-\d{2}/) || [])[0];
    console.log(`⑧ Eingereichte Nachweise : ${isoEin || ein.replace(/\n/g, " ")}`);
    if (isoEin) fehler.push(`⑧ date ISO à l'écran : « ${isoEin} » (Eingereichte Nachweise)`);
    // ⑪ l'écart entre les boutons de contrôle de la carte
    await s.ma("Bertil Bornemann");
    const luecken = await p.locator("[data-anker='verwaltung-dokument-pruefen']").first().evaluate((z) => {
      const b = [...z.querySelectorAll(".no-print > button")].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect());
      return b.slice(1).map((r, i) => Math.round(r.left - b[i].right)); });
    console.log(`⑪ écarts entre boutons (px) : ${JSON.stringify(luecken)}`);
    if (luecken.some((g) => g < 4 && g > -200)) fehler.push(`⑪ boutons de contrôle collés (écarts ${JSON.stringify(luecken)} px)`);

    // ⑩ hors ligne
    await s.ma("Milan Alder");
    await p.evaluate(() => { window.__p096 = []; });
    await s.ctx.setOffline(true);
    await s.dok("Milan Alder", "Prüfungsschein 250", "", "2027-06-06");
    const tOff = await s.toasts();
    const kasten = await p.locator("main").innerText();
    const sichtbar = /Prüfungsschein 250 BAE[\s\S]*bis: 06\.06\.27/.test(kasten.slice(kasten.indexOf("UNTERLAGENKASTEN")));
    console.log(`⑩ hors ligne : pièce visible=${sichtbar} ; toasts=${tOff.replace(/\n/g, " ")}`);
    await s.ctx.setOffline(false);
    if (/✓ Dokument gespeichert/.test(tOff) && !sichtbar) fehler.push("⑩ hors ligne : « ✓ Dokument gespeichert » alors que la pièce n'est pas à l'écran et pas encore envoyée");
    if (s.fremd.length) kaputt("réseau", s.fremd.slice(0, 3).join(" "));
    await s.ende(); }

  // ⑨ au téléphone
  { const s = await sitzung({ width: 390, height: 844 }); const { p } = s;
    await s.nav("Personal");
    await s.dok("Bertil Bornemann", "Aufenthaltstitel", "2024-01-01", gestern);
    const r = await p.evaluate(() => { const el = document.querySelector("[data-anker^='vorschau.verwaltung.schichten.']"); if (!el) return null;
      const l = el.closest(".kf-liste"); return l ? { sh: l.scrollHeight, ch: l.clientHeight, oy: getComputedStyle(l).overflowY } : null; });
    console.log(`⑨ liste Vorschau (390) : ${JSON.stringify(r)}`);
    if (!r) fehler.push("⑨ carte Vorschau absente (banc à revoir)");
    else if (r.sh > r.ch + 1 && /auto|scroll/.test(r.oy)) fehler.push(`⑨ la carte défile dans une lucarne (${r.sh} > ${r.ch} px) au téléphone`);
    await s.ende(); }
} catch (e) { kaputt("parcours", e); }

for (const f of fehler) console.log("ROUGE " + f);
console.log(fehler.length ? `ROUGE (${fehler.length})` : "VERT");
process.exit(fehler.length ? 1 : 0);
