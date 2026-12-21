// ============================================================
//  Planspiel 1215 · JUMEAU LIVE 1218 · E2 — le bandeau du pouls dans l'en-tête de la ville (clé planspiel:jumeau_live_1218).
//  PL.liveZeigen(stand) : stand = { art, wort, text } rendu par lesen/klingel.js (liveZustand) via host/puls.js ; null = retirer.
//  Sans pouls (clé AUS : window.PL_PULS absent, personne n'appelle PL.liveZeigen) : rien n'est posé, la ville d'aujourd'hui.
//  État = icône + mot + couleur, jamais la couleur seule (CV:1403, R34) ; « Stand hh:mm » = l'heure de la dernière lecture
//  réussie (CV:931, CV:953) — jamais une heure inventée, sinon « nicht gelesen ».
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL) return;
  const ZEICHEN = { live: "●", unterbrochen: "▲", offline: "■", unbekannt: "○" };
  PL.liveZeigen = (st) => {
    const w = window.PL_WURZEL;
    const titel = w && w.querySelector ? w.querySelector(".pl-titel") : null;
    if (!titel) return;
    let el = titel.querySelector(".pl-live");
    if (!st || !st.text) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("span"); el.className = "pl-live"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); titel.appendChild(el); }
    const art = ZEICHEN[st.art] ? st.art : "unbekannt";
    el.setAttribute("data-art", art);
    el.innerHTML = `<i aria-hidden="true">${ZEICHEN[art]}</i><span>${PL.esc(String(st.text))}</span>`;
  };
  // JUMEAU LIVE 1218 · E3 (planspiel:seit_blick_1218) : la place du journal « Seit deinem letzten Blick » dans l'en-tête, entre le titre
  // et les outils ; posée à la demande de l'hôte (host/seitHost.jsx, clé AN) qui y monte <SeitBlick/>. AUS : personne ne l'appelle.
  PL.seitPlatz = () => {
    const w = window.PL_WURZEL, kopf = w && w.querySelector ? w.querySelector(".pl-kopf") : null;
    if (!kopf) return null;
    let el = kopf.querySelector(".pl-seit-platz");
    // en dernier dans l'en-tête : sous le titre et la Zeitleiste quand l'en-tête est en bloc ; après les outils quand il est en
    // rangée — ouvert, le journal descend sur la ville sans jamais couvrir un outil
    if (!el) { el = document.createElement("div"); el.className = "pl-seit-platz"; kopf.appendChild(el); }
    return el;
  };
  // le pouls a pu démarrer avant la ville : il se montre dès qu'elle est là
  try { if (window.PL_PULS && typeof window.PL_PULS.stand === "function") PL.liveZeigen(window.PL_PULS.stand()); } catch (e) { /* sans pouls */ }
})();
