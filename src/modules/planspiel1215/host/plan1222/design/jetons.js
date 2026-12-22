// ============================================================
//  PLANSPIEL · PLAN 1222 · DESIGN — les jetons (clé commune planspiel:plan_konzept_1222).
//  Une seule source pour la carte, les panneaux, les fiches, les intérieurs, « Wenn? », « Einstellen » et « Mein Zwilling ».
//  Module PUR : des chaînes, aucune lecture, aucun document. Aucune unité px sauf 1px.
//
//  LES ÉTATS — un sens unique, une couleur ET une forme (on lit sans la couleur, comme un signal de voie) :
//    ok           rond plein       tient, avance
//    spaet        triangle         en retard, attend quelqu'un
//    blockiert    barre pleine     arrêté, quelqu'un doit agir
//    ungelesen    anneau pointillé la source n'est pas lue (jamais un 0)
//    neutral      anneau           ohne : l'objet n'a pas d'état ici
//    probe        losange          simulation, rien n'est écrit
//  L'or (--psd-stunde) n'est PAS un état : il dit une heure de travail. Le cyan (--psd-wahl) dit ce que la main a choisi.
// ============================================================

/** Les états du dessin, dans l'ordre de gravité (le pire d'abord). */
export const ZUSTAENDE = Object.freeze(["blockiert", "spaet", "ungelesen", "probe", "neutral", "ok"]);

/** Le mot allemand de chaque état : toujours écrit à côté du signe. */
export const ZUSTAND_WORT = Object.freeze({ ok: "läuft", spaet: "in Verzug", blockiert: "blockiert", ungelesen: "nicht gelesen", neutral: "ohne Zustand", probe: "Probe" });

// les mots des autres morceaux (contrats PLAN et INNEN, ville V23) ramenés à ces six états
const GLEICH = Object.freeze({
  ok: "ok", gut: "ok", laeuft: "ok", gruen: "ok",
  spaet: "spaet", offen: "spaet", achtung: "spaet", wartet: "spaet", verzug: "spaet", gelb: "spaet", orange: "spaet", zb: "spaet",
  blockiert: "blockiert", hakt: "blockiert", rot: "blockiert", eng: "blockiert", stoer: "blockiert",
  ungelesen: "ungelesen", nichtgelesen: "ungelesen", leer: "ungelesen",
  neutral: "neutral", ohne: "neutral", grau: "neutral", probe: "probe",
});
/** N'importe quel mot d'état → un des six. Un mot inconnu, null ou absent = « ungelesen » : jamais un faux vert. */
export function zustandVon(wort) {
  const k = String(wort == null ? "" : wort).toLowerCase().replace(/ä/g, "ae").replace(/ü/g, "ue").replace(/[^a-z]/g, "");
  return Object.prototype.hasOwnProperty.call(GLEICH, k) ? GLEICH[k] : "ungelesen";
}

/** Le mot à écrire : « offen » reste « offen » (il attend, il n'est pas en retard) ; sinon le mot de l'état. */
export function zustandWort(wort) {
  const k = String(wort == null ? "" : wort).toLowerCase();
  return { offen: "offen", achtung: "Achtung", wartet: "wartet", stoer: "Störung" }[k] || ZUSTAND_WORT[zustandVon(wort)];
}

/** Nuit : la ville et tout ce qui flotte dessus. Surfaces OPAQUES : un texte ne se lit jamais à travers la ville. */
export const NACHT = Object.freeze({
  grund: "#08121B", flaeche: "#0D1A26", hoch: "#142635", druck: "#1B3245",
  linie: "#1E3445", rand: "#33526A",
  tinte: "#F2F7FA", text: "#C6D7E3", leise: "#96ACBD",
  wahl: "#9FEAFF", wahlfl: "#12313F", haupt: "#E9FBFF", hauptdruck: "#C9EEF8", haupttx: "#06141D", stunde: "#FFD27A",
  ok: "#4FDDA0", okfl: "#0F2E2A", spaet: "#FFB547", spaetfl: "#33291A", blockiert: "#FF857A", blockiertfl: "#381F24",
  ungelesen: "#A3B5C4", ungelesenfl: "#172735", neutral: "#96ACBD", neutralfl: "#142635", probe: "#C9ABFF", probefl: "#28233F",
  schatten: "0 .75rem 2rem rgba(2,6,10,.5)", schema: "dark",
});
/** Jour : « Mein Zwilling » dans le thème clair de l'app (teintes de src/styles/tokens.js). */
export const TAG = Object.freeze({
  grund: "#F6F4EE", flaeche: "#FFFFFF", hoch: "#F7F4EC", druck: "#EEEAE1",
  linie: "#E6E1D6", rand: "#8D8574",
  tinte: "#1C2027", text: "#45505F", leise: "#5F6672",
  wahl: "#1F5F7D", wahlfl: "#E3EFF4", haupt: "#1B2537", hauptdruck: "#2F3C57", haupttx: "#FFFFFF", stunde: "#8A6A1F",
  ok: "#2A6B45", okfl: "#E6F1EA", spaet: "#7A5A12", spaetfl: "#F8EFD8", blockiert: "#8E2A2A", blockiertfl: "#F5E5E3",
  ungelesen: "#5F6672", ungelesenfl: "#EEEAE1", neutral: "#5F6672", neutralfl: "#EEEAE1", probe: "#5B3E7A", probefl: "#F0EBF7",
  schatten: "0 .5rem 1.5rem rgba(20,25,34,.12)", schema: "light",
});

/** Mesures : typographie (échelle --fs-* de l'app, jamais sous 12 px), pas de 4 px, trois rayons, cible 44 px. */
export const MASSE = Object.freeze({
  "t-klein": "var(--fs-sm,.75rem)", "t-neben": "var(--fs-md,.8125rem)", "t-text": "var(--fs-lg,.9375rem)",
  "t-titel": "var(--fs-xl,1.0625rem)", "t-blatt": "var(--fs-3xl,1.375rem)", "t-zahl": "var(--fs-4xl,1.625rem)",
  "a1": ".25rem", "a2": ".5rem", "a3": ".75rem", "a4": "1rem", "a5": "1.5rem", "a6": "2rem",
  "r-klein": ".375rem", "r-knopf": ".5rem", "r-blatt": ".875rem",
  "ziel": "2.75rem", "schnell": "120ms", "ruhig": "220ms", "kurve": "cubic-bezier(.2,0,0,1)",
});

const variablen = (o) => Object.entries(o).filter(([k]) => k !== "schema").map(([k, v]) => `--psd-${k}:${v}`).join(";");
export const jetonsCss = (t) => `${variablen(t)};color-scheme:${t.schema}`;
export const masseCss = () => variablen(MASSE);
