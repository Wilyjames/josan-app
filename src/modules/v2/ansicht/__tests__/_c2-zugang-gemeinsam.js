// ============================================================
//  C2-ZUGANG (lot F12, 19.12.2026) — l'audit d'ACCESSIBILITÉ d'une zone d'écran V2, en plus de l'outil commun
//  C2-MAQUETTE (_c2-maquette-gemeinsam.js : contrastes WCAG AA, noms des boutons, groupes, px, focus visible, clavier).
//  Ce que cet outil ajoute, mesuré dans la page Chromium :
//   - cibles ≥ 2.75rem (44 CSS-px, WCAG 2.5.5) en hauteur ET en largeur au téléphone, pour bouton, summary, lien,
//     [role=button], case à cocher (ou son <label>) ; un lien DANS une phrase est exempté (WCAG « inline ») ;
//   - chaque champ (input, textarea) a un nom accessible (label, aria-label, aria-labelledby) ;
//   - chaque <svg>/<img> est soit décoratif (aria-hidden / alt=""), soit nommé ;
//   - aucun tabindex positif ; chaque [role=button] est focalisable ; chaque id cité par aria-* existe ;
//   - un ids en double est un défaut ; la zone a un titre (h1-h6 / role=heading) ou un aria-label ;
//   - un bouton à bascule (data-aktiv / aria-pressed) annonce son état (aria-pressed, aria-expanded ou aria-current).
// ============================================================
export async function zugangPruefen(page, wurzel, { breite }) {
  return page.evaluate(({ wurzel, telefon }) => {
    const z = document.querySelector(wurzel);
    if (!z) return [`zone absente : ${wurzel}`];
    const e = [];
    const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const name = (el) => `${el.tagName.toLowerCase()}${el.dataset && Object.keys(el.dataset).length ? "[" + Object.keys(el.dataset)[0] + "]" : ""}${el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : ""} « ${(el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 40)} »`;
    const inSatz = (a) => { const p = a.parentElement; if (!p) return false; const t = (p.innerText || "").trim(); return t.length > (a.innerText || "").trim().length + 12 && getComputedStyle(a).display.startsWith("inline") && !a.matches("button,summary"); };
    // 1. cibles
    if (telefon) {
      const ziele = new Set([...z.querySelectorAll("button,summary,a[href],[role=button],[role=tab],[role=switch]")]);
      for (const i of z.querySelectorAll("input[type=checkbox],input[type=radio]")) ziele.add(i.closest("label") || i);
      for (const b of ziele) {
        if (!sichtbar(b) || b.closest("[aria-hidden=true]") || (b.matches("a[href]") && inSatz(b))) continue;
        const r = b.getBoundingClientRect();
        if (r.height < 44 - 0.5 || r.width < 44 - 0.5) e.push(`cible < 2.75rem (${Math.round(r.width)}×${Math.round(r.height)}) : ${name(b)}`);
      }
    }
    // 2. champs nommés
    for (const f of z.querySelectorAll("input:not([type=hidden]),textarea")) {
      if (!sichtbar(f) && !(f.closest("label") && sichtbar(f.closest("label")))) continue;
      const ok = f.getAttribute("aria-label") || f.getAttribute("aria-labelledby") || f.closest("label") || (f.id && document.querySelector(`label[for="${CSS.escape(f.id)}"]`)) || f.getAttribute("title");
      if (!ok) e.push(`champ sans nom : ${f.outerHTML.slice(0, 80)}`);
    }
    // 3. images et svg
    for (const s of z.querySelectorAll("svg")) {
      if (s.closest("[aria-hidden=true]") || s.parentElement.closest("svg")) continue;
      if (!(s.getAttribute("aria-label") || s.getAttribute("aria-labelledby") || s.querySelector(":scope > title"))) e.push(`svg ni caché ni nommé : dans ${name(s.parentElement)}`);
    }
    for (const i of z.querySelectorAll("img")) if (!i.hasAttribute("alt") && i.getAttribute("aria-hidden") !== "true") e.push(`img sans alt : ${i.outerHTML.slice(0, 80)}`);
    // 4. tabindex, role=button, références aria, ids
    for (const t of z.querySelectorAll("[tabindex]")) if (parseInt(t.getAttribute("tabindex"), 10) > 0) e.push(`tabindex positif : ${name(t)}`);
    for (const b of z.querySelectorAll("[role=button]")) if (!b.matches("button,a[href],summary") && b.tabIndex < 0) e.push(`role=button non focalisable : ${name(b)}`);
    for (const el of z.querySelectorAll("[aria-labelledby],[aria-describedby],[aria-controls]")) for (const a of ["aria-labelledby", "aria-describedby", "aria-controls"]) {
      const v = el.getAttribute(a); if (!v) continue; for (const id of v.split(/\s+/)) if (!document.getElementById(id)) e.push(`${a}="${id}" introuvable : ${name(el)}`);
    }
    const ids = new Map(); for (const el of z.querySelectorAll("[id]")) ids.set(el.id, (ids.get(el.id) || 0) + 1);
    for (const [id, n] of ids) if (n > 1) e.push(`id en double (${n}×) : ${id}`);
    // 5. un titre ou un nom pour la zone
    if (!z.querySelector("h1,h2,h3,h4,h5,h6,[role=heading]") && !z.getAttribute("aria-label") && !z.getAttribute("aria-labelledby")) e.push(`zone sans titre ni aria-label : ${wurzel}`);
    // 6. bascules : l'état est annoncé
    for (const b of z.querySelectorAll("button[data-aktiv],button[data-an],button[data-gewaehlt]")) {
      if (!sichtbar(b)) continue;
      if (!b.hasAttribute("aria-pressed") && !b.hasAttribute("aria-expanded") && !b.hasAttribute("aria-current") && !b.hasAttribute("aria-selected")) e.push(`bascule sans état annoncé : ${name(b)}`);
    }
    return e;
  }, { wurzel, telefon: breite < 600 });
}
