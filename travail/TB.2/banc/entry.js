// Banc visuel T10 — le montage dans la page (servi INLINE par banc.cjs, jamais écrit dans le dépôt).
// Lit ?szene=…&theme=hell|dunkel (+ ?demo=dispo, ?tb_fehler=… lus par le module lui-même).
const p = new URLSearchParams(location.search);
const szene = p.get("szene") || "mein-tag";
const theme = p.get("theme") === "dunkel" ? "dark" : "light";
document.documentElement.dataset.theme = theme;
try { localStorage.clear(); } catch { /* sans stockage */ }

const quelle = await (await fetch("/src/modules/tagesbericht/components/MeinTagesbericht.jsx")).text();
const m = quelle.match(/from "([^"]*\/deps\/)react\.js\?v=([0-9a-f]+)"/);
if (!m) throw new Error("banc: chemin des deps React introuvable");
const dep = (n) => `${m[1]}${n}.js?v=${m[2]}`;
const React = (await import(dep("react"))).default;
const rdc = await import(dep("react-dom_client"));
const createRoot = rdc.createRoot || (rdc.default && rdc.default.createRoot);
const h = React.createElement;

const [{ css }, { AppStil }, { schalterLeserSetzen }, schalter, demo, dates] = await Promise.all([
  import("/src/styles.js"), import("/src/hooks/useAppStil.js"), import("/src/lib/schalterKarte.js"),
  import("/src/modules/tagesbericht/schalter.js"), import("/src/modules/tagesbericht/demo.js"), import("/src/lib/dates.js"),
]);
const Mein = (await import("/src/modules/tagesbericht/components/MeinTagesbericht.jsx")).default;
const Team = (await import("/src/modules/tagesbericht/components/TagesberichteTeam.jsx")).default;

// La clé : AUS d'abord (mêmes objets), puis AN pour le reste de la page.
const menu = ["dispo"]; const nav = [["X", [["dispo", "Dispo", "i"]]], ["K", [["konto", "Mein Konto", "i"]]]];
schalterLeserSetzen(null);
const aus = schalter.tagesberichtMenue(menu, "verwaltung", { istHauptprofil: true, istLeitung: true }) === menu
  && schalter.tagesberichtNav(nav, ["tagesbericht", "tagesberichte_team"], "i") === nav;
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an" }));
const anMenu = schalter.tagesberichtMenue(menu, "verwaltung", { istHauptprofil: true, istLeitung: true });
const an = anMenu.includes("tagesbericht") && anMenu.includes("tagesberichte_team");

// Les jours de démo : un jour ouvré vide, un jour saisi (Anna), un jour saisi de Ben (lecture).
const heute = dates.heuteIso();
const vor = (n) => dates.berlinTagPlus(heute, -n);
const wt = (d) => new Date(d + "T12:00:00Z").getUTCDay();
const store = demo.demoTagesbericht();
const b = store.lesen({ von: vor(45), bis: heute });
const tage = new Map(((b && b.tage) || []).map((t) => [t.datum, t]));
const hatText = (t) => t && (t.eintraege || []).some((e) => e.erledigt || e.geplant || e.zielbezug);
let leer = null, erfasst = null;
for (let n = 1; n <= 45; n++) {
  const d = vor(n); if (wt(d) === 0 || wt(d) === 6) continue;
  const t = tage.get(d);
  if (!leer && (!t || (!t.status && !hatText(t)))) leer = d;
  if (!erfasst && hatText(t)) erfasst = d;
}
const bb = store.lesen({ profil: demo.DEMO_PROFILE.ben, von: vor(45), bis: heute });
const benTag = (((bb && bb.tage) || []).filter(hatText).at(-1) || {}).datum || vor(1);
const zukunft = dates.berlinTagPlus(heute, 3);

let el;
switch (szene) {
  case "mein-tag-leer": el = h(Mein, { ansicht: "tag", datum: leer || vor(1) }); break;
  case "mein-tag-erfasst": el = h(Mein, { ansicht: "tag", datum: erfasst || vor(1) }); break;
  case "mein-tag-heute": el = h(Mein, { ansicht: "tag", datum: heute }); break;
  case "mein-kw": el = h(Mein, { ansicht: "kw", datum: heute }); break;
  case "mein-monat": el = h(Mein, { ansicht: "monat", datum: heute }); break;
  case "mein-jahr": el = h(Mein, { ansicht: "jahr", datum: heute }); break;
  case "mein-zukunft": el = h(Mein, { ansicht: "tag", datum: zukunft }); break;
  case "mein-nurlesen": el = h(Mein, { profil: demo.DEMO_PROFILE.ben, nurLesen: true, nameAnzeige: "Ben Bauer", ansicht: "tag", datum: benTag }); break;
  case "team-cockpit": el = h(Team, { start: "cockpit" }); break;
  case "team-kalender": el = h(Team, { start: "kalender" }); break;
  case "team-lesen": el = h(Team, { start: "lesen" }); break;
  case "team-stamm": el = h(Team, { start: "stamm" }); break;
  default: el = h("p", null, "szene inconnue : " + szene);
}

const wurzel = document.getElementById("root");
createRoot(wurzel).render(h("div", { className: "app-bg" }, h(AppStil, { css }),
  h("main", { className: "main" }, h("div", { className: "content" }, el))));
window.__tbBanc = { fertig: true, szene, theme, heute, leer, erfasst, benTag, zukunft, schalterAus: aus, schalterAn: an };
