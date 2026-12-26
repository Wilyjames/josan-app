// Z3 · 25.12.2026 — LE SECOND ESSAI (alle-schirme.mjs --tief) : dans chaque écran, chaque onglet, chaque partie à déplier, puis chaque bouton une fois ; la fenêtre qu'il ouvre est relevée et refermée.
//  Le monde vit en mémoire : un bouton qui écrit n'écrit que là. Jamais appuyés : Lexoffice, se déconnecter, recharger, imprimer, micro.
const NIE = "lexoffice|abmelden|neu laden|installieren|drucken|sprechen|mikro|aufnehmen|vorlesen|diktat", FENSTER = '[role="dialog"], [aria-modal="true"], dialog[open]';
export const JE_ORT = 40;   // boutons nouveaux par onglet ; deux boutons au même mot (une liste de lignes) comptent une fois par écran

/** Dans la page : les choses à toucher, chacune avec un nom stable (ses mots sans chiffres, son ancre). Avec `name` : presser celle-là. Les mots viennent des nœuds, pas d'innerText : une liste de mille lignes ne doit pas coûter une minute. */
const BUEHNE = ([art, nie, name = null]) => { const sicht = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden", haupt = document.querySelector("main") || document.querySelector("#root") || document.body, NEIN = new RegExp(nie, "i"), aus = new Map();
  const wort = (e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), l = []; for (let n; (n = w.nextNode()) && l.length < 12;) if (n.data.trim() && !/^(STYLE|SCRIPT|TITLE)$/i.test(n.parentNode.nodeName)) l.push(n.data.trim()); return (l.join(" ") || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim(); };
  const reiter = (e) => e.matches('[role="tab"]') || !!e.closest('[role="tablist"]') || /^zentrale\.[^.]+\.[^.]+\./.test(e.dataset.anker || "");
  for (const e of art === "reiter" ? document.querySelectorAll('[role="tab"], [role="tablist"] button, [data-anker^="zentrale."]') : haupt.querySelectorAll('button, [role="button"], a[data-anker]')) {
    if (e.disabled || e.getAttribute("aria-disabled") === "true" || (art === "reiter") !== reiter(e) || (art === "reiter" && name == null && e.getAttribute("aria-selected") === "true") || e.closest('[data-anker^="menue-"], [data-anker^="ma-tab-"]')) continue;
    const w = wort(e), n = (w.replace(/\d+([.,:]\d+)*/g, "#").slice(0, 44) || e.dataset.anker || e.getAttribute("class") || "?").trim(); if (aus.has(n) || (name != null && n !== name) || NEIN.test(`${w} ${e.title} ${e.getAttribute("aria-label") || ""} ${e.dataset.anker || ""}`) || !sicht(e)) continue;
    if (name != null) { e.click(); return true; } aus.set(n, art === "knopf" && !!e.closest("header.mainbar, nav.nav-faden")); }
  return name != null ? false : [...aus].map(([n, oben]) => ({ name: n, oben })); };
const SUCHE = (wahl) => { const l = [...(document.querySelector("main") || document.body).querySelectorAll('input[type="search"], input[type="text"], input:not([type])')].filter((e) => e.getClientRects().length && !e.disabled && !e.readOnly), nm = (e) => (e.getAttribute("aria-label") || e.placeholder || "").trim().slice(0, 40), such = l.filter((e) => e.type === "search" || /such|filter/i.test(nm(e)));
  if (!wahl) return [...new Set(such.map(nm))]; const e = such.find((x) => nm(x) === wahl[0]); if (!e) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, wahl[1]); e.dispatchEvent(new Event("input", { bubbles: true })); return true; };
const FALTEN = () => { const l = [...(document.querySelector("main") || document.body).querySelectorAll("details:not([open])")].filter((d) => d.getClientRects().length).slice(0, 60); for (const d of l) d.open = true; return l.length; };   // d'abord regarder, puis ouvrir : l'un après l'autre, la page se remet en forme mille fois

/** Un écran ouvert : ses onglets, ses parties, ses boutons. `zurueck()` remet l'écran comme au départ ; faux : il ne revient pas. */
export async function ortTief(g, name, zurueck, je = JE_ORT) {
  const { p, messen, fertig, merke } = g, gesehen = new Set(); let ort = await p.evaluate(() => location.pathname.split("/")[1]);
  const offen = () => p.evaluate((q) => { const l = [...document.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0 && c.visibility !== "hidden" && c.opacity !== "0" && c.pointerEvents !== "none" && e.getAttribute("aria-hidden") !== "true"; }); return l.length ? (l.at(-1).querySelector("iframe, canvas, img") ? 999 : l.at(-1).innerText.replace(/\s+/g, "").length) : null; }, FENSTER).catch(() => null);
  const zu = async () => { for (let i = 0; i < 3 && (await offen()) != null; i++) { await p.keyboard.press("Escape"); await p.waitForTimeout(120); if ((await offen()) == null) return true;
    await p.evaluate((q) => { const d = [...document.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0 && c.visibility !== "hidden" && c.opacity !== "0" && c.pointerEvents !== "none" && e.getAttribute("aria-hidden") !== "true"; }).at(-1); const b = d && [...d.querySelectorAll("button")].find((x) => /^(Abbrechen|Schließen|Zurück|Nein|Später|✕|×|✖)$/i.test((x.innerText || x.getAttribute("aria-label") || "").trim())); if (b) b.click(); }, FENSTER).catch(() => {}); await p.waitForTimeout(120); } return (await offen()) == null; };
  /** L'app rechargée comme à l'arrivée sur cet écran : ce qu'elle a retenu entre-temps (dernier onglet, filtre) est remis. */
  const stand = await p.evaluate(() => [localStorage, sessionStorage].map((s) => Object.entries(s))).catch(() => null);
  const neu = async () => { if (stand) await p.evaluate((l) => [localStorage, sessionStorage].forEach((s, i) => { s.clear(); for (const [k, v] of l[i]) s.setItem(k, v); }), stand).catch(() => {}); await p.reload({ waitUntil: "domcontentloaded" }).then(() => p.waitForSelector("nav", { timeout: 20000 })).catch(() => {}); await fertig(); };
  /** Tout ce qui se déplie, et ce qui se déplie dedans. */
  const falten = async () => { let n = 0; for (let i = 0; i < 3; i++) { const m = await p.evaluate(FALTEN).catch(() => 0); if (!m) break; n += m; await fertig(); } return n; };
  const teil = async (wo, wieder) => {
    await falten(); if (await p.evaluate(() => !!document.querySelector("main details[open]"))) await messen(`${wo} › aufgeklappt`);
    const knoepfe = (await p.evaluate(BUEHNE, ["knopf", NIE])).filter((k) => !(k.oben ? g.oben : gesehen).has(k.name)).slice(0, je);
    let zurueckgesetzt = 0, frisch = false;   // un bouton d'avant a changé l'écran et le suivant n'y est plus : l'app se recharge, l'écran revient, tout se déplie (six fois au plus par onglet) ; resté introuvable, il est compté
    const zuruecksetzen = async () => { zurueckgesetzt++; frisch = true; await neu(); if (!(await wieder())) return false; await p.waitForTimeout(1500); await falten(); return true; };
    for (const { name: k, oben } of knoepfe) { (oben ? g.oben : gesehen).add(k);   // la barre du haut est la même partout : une fois par profil
      const druck = () => p.evaluate(BUEHNE, ["knopf", NIE, k]).catch(() => false); g.sage(`${wo} › « ${k} »`);
      if (!(await druck()) && !((await falten()) && await druck()) && (frisch || zurueckgesetzt >= 6 || !(await zuruecksetzen()) || !(await druck()))) { g.aus.verpasst = (g.aus.verpasst || 0) + 1; continue; } frisch = false; await p.waitForTimeout(60); await fertig(); const z = await offen(), jetzt = await p.evaluate(() => location.pathname.split("/")[1]);
      const schlecht = await messen(`${wo} › « ${k} »${z != null ? " (Fenster)" : jetzt !== ort ? ` → ${jetzt}` : ""}`); if (z != null && z < 3 && !schlecht) merke(`${wo} › « ${k} »`, { art: "leeres Fenster", text: `${z} Zeichen` });
      const geschlossen = z == null || (await zu()); if (jetzt !== ort || !geschlossen || !(await g.da()) && g.aus.drole !== "mitarbeiter") { if (!geschlossen) await neu(); if (!(await wieder())) return false; } }
    // les champs de recherche : une lettre, puis vide ; un filtre qui lit un nom absent ne tombe qu'à ce moment
    for (const n of await p.evaluate(SUCHE, null).catch(() => [])) { if (gesehen.has("⌕" + n)) continue; gesehen.add("⌕" + n); g.sage(`${wo} › suche « ${n} »`); if (!(await p.evaluate(SUCHE, [n, "a"]).catch(() => false))) continue; await p.waitForTimeout(250); await fertig(); await messen(`${wo} › gesucht in « ${n} »`); await p.evaluate(SUCHE, [n, ""]).catch(() => {}); await p.waitForTimeout(120); if (!(await g.da()) && g.aus.drole !== "mitarbeiter" && !(await wieder())) return false; }
    return true; };
  const sammeln = async () => (await p.evaluate(BUEHNE, ["reiter", NIE])).map((r) => r.name); await falten(); const reiter = await sammeln();
  if (!(await teil(name, zurueck))) return; for (const r of await sammeln()) if (!reiter.includes(r)) reiter.push(r); if (reiter.length) await neu();
  for (const r of reiter.slice(0, 16)) { if (!(await zurueck())) return; const auf = async () => { let ok = false; for (let i = 0; i < 12 && !ok; i++) { ok = await p.evaluate(BUEHNE, ["reiter", NIE, r]).catch(() => false); if (!ok && !(await falten())) await p.waitForTimeout(250); } if (ok) await fertig(); return ok; }; if (!(await auf())) { g.aus.verpasst = (g.aus.verpasst || 0) + 1; continue; }
    const da = await p.evaluate(() => location.pathname.split("/")[1]), heim = ort; ort = da; await messen(`${name} › ${r}`); if (!(await teil(`${name} › ${r}`, async () => (await zurueck()) && auf()))) return; ort = heim; }
}

/** Un profil, une tranche de ses écrans : von/aus = la tranche `von` sur `aus`. */
export async function tief(g, { von = 0, aus = 1, will }) {
  g.oben = new Set(); await g.p.evaluate(() => { window.print = () => {}; window.open = () => null; }); await g.s.ctx.addInitScript(() => { window.print = () => {}; window.open = () => null; }); g.p.on("filechooser", () => {}); g.p.on("dialog", (d) => d.dismiss().catch(() => {}));
  await g.ankommen(); const ma = g.aus.drole === "mitarbeiter", orte = (ma ? await g.reiterMa() : (await g.menue()).filter(will)).filter((_, i) => i % aus === von);
  for (const v of orte) { const hin = () => (ma ? g.geheMa(v) : g.gehe(v)); if (!(await hin())) break; await g.messen(v); await ortTief(g, v, hin); }
}
