// ============================================================
//  Planspiel · ALLES FINDEN, IN BEIDE RICHTUNGEN (clé planspiel:inventar_1222, audit AU-5.9 et AU-5.11).
//   · « Alles finden » cherche aussi dans l'inventaire commun (window.PL_INVENTAR) : modules, règles, bâtiments dessinés ; tout s'affiche ;
//   · un lien se lit des deux côtés : la fiche d'une chose montre aussi ce qui la nomme ;
//   · ce qui ne se joue pas le dit, avec sa raison et le geste possible.
//  Clé AUS : PL.inv.an() rend false → la ville d'hier.
// ============================================================
(() => {
  const PL = window.PL, esc = PL && PL.esc; if (!PL) return;
  const T = () => window.PL_INVENTAR || null;
  const an = () => { try { const t = T(); return !!(window.PL_APP && t && t.an()); } catch (e) { return false; } };
  let RUECK = null, STAND = -1;
  /** Ce qui nomme `id` : l'inverse des liens de la ville, bâti une fois par relevé. */
  function rueck(id) {
    if (!an()) return []; const ids = PL.ids();
    if (!RUECK || STAND !== ids.length) { STAND = ids.length; RUECK = new Map(); ids.forEach((x) => PL.bezug(x).forEach((y) => { if (!RUECK.has(y)) RUECK.set(y, []); RUECK.get(y).push(x); })); }
    return RUECK.get(id) || [];
  }
  /** « Wer hierher zeigt » : ce qui nomme `id` et que sa fiche ne montre pas déjà. */
  function hierher(id, schon, liste) {
    const l = rueck(id).filter((x) => !schon.includes(x) && PL.info(x) && !PL.info(x).lohn), MAX = 40; if (!l.length) return "";
    return `<h4 class="pl-h4">Wer hierher zeigt · ${PL.zahl(l.length)}</h4>${liste(l.slice(0, MAX).map((x) => ({ text: PL.name(x), ziel: x })))}${l.length > MAX ? `<p class="pl-hinweis">${PL.zahl(l.length - MAX)} weitere: über „Alles finden“.</p>` : ""}`;
  }
  const GRUPPE = { modul: "Modul", regel: "Regel der Verteilung", alter_weg: "Alter Weg der Verteilung", gebaeude: "Gebäude von innen" };
  const finden = () => (an() ? T().eintraege.filter((e) => PL.gibt(e.ort)).map((e) => ({ a: "inv", id: e.id, n: e.name, u: `${GRUPPE[e.art]} · ${PL.name(e.ort)}`, t: `${e.name} ${GRUPPE[e.art]} ${PL.name(e.ort)}`.toLowerCase(), lohn: e.ort === "prof.lohn" || e.schirm === "lohn" })) : []);
  function geh(id) {
    const e = T().eintraege.find((x) => x.id === id), P = window.PL_SEITE; if (!e || !P) return;
    if (e.art === "gebaeude" && P.innen(e.ort)) return;
    P.oeffne(e.ort, "was");
  }
  /** « Was wäre, wenn? » sans rien à jouer : la raison, et ce qui reste possible. */
  function wennNicht(id, ort) {
    const w = T().wennNicht(id, (window.PL_APP && window.PL_APP._profil) || null), kn = (t, d) => `<button type="button" class="pl-kn" ${d}>${esc(t)}</button>`;
    return `<p class="pl-satz klein" data-inv-grund="1">${esc(w.grund)}</p><div class="pl-liste">${w.schirm ? kn("Fenster in der App öffnen", `data-inv-schirm="${esc(w.schirm)}"`) : ""}${kn("Ein Ereignis durchspielen", `data-frage="wenn"`)}${ort && ort !== id ? kn(`Bei „${PL.name(ort)}“ nachsehen`, `data-geh="${esc(ort)}" data-reiter="wenn"`) : ""}</div>`;
  }
  const wurzel = window.PL_WURZEL;
  if (wurzel && wurzel.addEventListener) wurzel.addEventListener("click", (e) => { const t = e.target && e.target.closest ? e.target.closest("[data-inv-schirm]") : null; if (!t || !an()) return; e.stopPropagation(); const id = PL.blatt.id(); T().weg(t.getAttribute("data-inv-schirm"), () => { if (id && PL.blatt.id() !== id && window.PL_SEITE) window.PL_SEITE.oeffne(id, "wenn"); }); }, true);
  PL.inv = { an, finden, geh, rueck, hierher, wennNicht };
})();
