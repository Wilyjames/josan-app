// ============================================================
//  FENÊTRE P · H6 AUDIT PLANSPIEL (CV:781, 358-364) — LA VUE « LISTE » DE LA VILLE et LE BANDEAU DE L'ÉTAT DE TRAVAIL.
//  Clé planspiel:liste_1218 (AUS = rien ne se monte, l'onglet Planspiel d'hier à l'octet). Fiche : docs/schalter/planspiel-liste-1218.md.
//  Lecteur PUR (garde H4 ④) : ni React, ni réseau, ni horloge. Entrée = ce que l'hôte a DÉJÀ lu pour la ville :
//   quellen.baustellen  app.baustellen (lesen/baustellen.js) ; `kw` = le lundi de la semaine montrée (sinon `standard`)
//   quellen.ablaeufe    app.lesen.ablaeufe (lesen/ablaeufe.js : eintraege art « ablauf ») — catalogue 1217 si sa clé est AN
//   quellen.signale     app.lesen.signale (lesen/signale.js : eintraege art « signal » / « ereignis »)
//   quellen.elemente    les ids que la ville dessine (Array | Set) ; absent → un Ablauf n'a d'intérieur que par ablaufInnen
//   quellen.ablaufInnen (id d'Ablauf) → id d'élément de la ville | null : l'intérieur d'un Ablauf du catalogue (PLANSPIEL-2) ;
//                       absent ou null → la ligne dit « nur in der Liste », rien n'est inventé
//   quellen.namen       (id d'élément) → le nom que la ville lui donne (PL.info) : pour un signal sans nom propre
//   quellen.mitarbeiter, quellen.selbst : pour namenRegel (bureau : les noms ; Mitarbeiter : « Du » ; sinon aucun nom)
//  Ce qui n'est pas fourni → la catégorie est « nicht gelesen », jamais 0.
// ============================================================
import { namenRegel } from "./innen/_innen.js";

export const LISTE_SCHALTER = "planspiel:liste_1218";
export const NICHT_GELESEN = "nicht gelesen";
export const NUR_LISTE = "nur in der Liste";
export const SIMULATION_SATZ = "Simulation · keine Änderungen am Einsatzplan";
export const ARTEN = Object.freeze(["baustelle", "ablauf", "signal"]);
export const ART_WORT = Object.freeze({ baustelle: "Baustelle", ablauf: "Ablauf", signal: "Signal" });
export const SORTIERUNGEN = Object.freeze([
  { id: "art", wort: "Art" },
  { id: "name", wort: "Name" },
  { id: "zustand", wort: "Zustand" },
]);
// l'ordre « Zustand » : ce qui demande un geste d'abord
const RANG = Object.freeze({ offen: 0, fuer_mich: 1, nicht_gemessen: 2, ok: 3, an: 4, katalog: 5, ohne: 6, geschuetzt: 7 });

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const liste = (v) => (Array.isArray(v) ? v : []);
const mehr = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** La clé, lue par la fonction de l'hôte (schalterAn). Seul `true` allume. */
export function listeAn(an) {
  try { return typeof an === "function" && an(LISTE_SCHALTER) === true; } catch { return false; }
}

function elementSet(e) {
  if (e instanceof Set) return e;
  if (Array.isArray(e)) return new Set(e.map(txt).filter(Boolean));
  return null;
}

// --- Baustellen ------------------------------------------------------------------------------------------------------
function baustellenZeilen(b, kw, namen) {
  if (!istObj(b) || !Array.isArray(b.wochen)) return null;
  const montag = txt(kw) || txt(b.standard);
  const w = b.wochen.find((x) => istObj(x) && x.montag === montag) || null;
  if (!w || w.gelesen !== true) return { kw: w ? txt(w.kw) || null : null, montag: montag || null, zeilen: null };
  const zeilen = [];
  for (const x of liste(w.mit)) {
    if (!istObj(x) || !txt(x.id)) continue;
    const z = istObj(x.zustand) ? x.zustand : null;
    const leute = Array.isArray(x.leute) ? x.leute : null;
    const wer = leute && namen ? leute.map((l) => namen(l && l.name)).filter(Boolean) : [];
    zeilen.push({
      id: x.id, ziel: x.id, art: "baustelle", titel: txt(x.name) || (x.id === "bau.ohne-name" ? "Ohne Baustellenname" : NICHT_GELESEN),
      zustand: z && z.art === "offen" ? "offen" : "ok", zeichen: z ? txt(z.zeichen) : "✓", wort: z ? txt(z.wort) : "alle Schichten bestätigt",
      text: `${mehr(x.schichten, "Schicht", "Schichten")} · ${String(x.stunden).replace(".", ",")} Std.${istObj(x.projekt) && txt(x.projekt.text) ? ` · ${txt(x.projekt.text)}` : ""}`,
      ...(wer.length ? { wer } : {}),
    });
  }
  if (istObj(w.ohneName) && Number.isInteger(w.ohneName.schichten) && w.ohneName.schichten > 0) {
    zeilen.push({ id: "bau.ohne-name", ziel: "bau.ohne-name", art: "baustelle", titel: "Ohne Baustellenname", zustand: "offen", zeichen: "!",
      wort: "Baustelle nicht eingetragen", text: `${mehr(w.ohneName.schichten, "Schicht", "Schichten")} ohne Baustelle` });
  }
  for (const x of liste(w.ohne)) {
    if (!istObj(x) || !txt(x.id)) continue;
    const wann = [x.zuletzt ? `zuletzt KW ${x.zuletzt}` : "", x.naechste ? `wieder KW ${x.naechste}` : ""].filter(Boolean).join(" · ");
    zeilen.push({ id: x.id, ziel: x.id, art: "baustelle", titel: txt(x.name) || NICHT_GELESEN, zustand: "ohne", zeichen: "○",
      wort: "keine Schicht in dieser KW", text: [wann, istObj(x.projekt) ? txt(x.projekt.text) : ""].filter(Boolean).join(" · ") || "keine Schicht in dieser KW" });
  }
  return { kw: txt(w.kw) || null, montag, zeilen };
}

// --- Abläufe ---------------------------------------------------------------------------------------------------------
function ablaufZeilen(a, elemente, ablaufInnen) {
  if (!istObj(a) || !Array.isArray(a.eintraege)) return null;
  const zeilen = [];
  for (const e of a.eintraege) {
    if (!istObj(e) || e.art !== "ablauf" || !txt(e.id)) continue;
    let ziel = null;
    if (elemente && elemente.has(`abl.${e.id}`)) ziel = `abl.${e.id}`;
    if (!ziel && typeof ablaufInnen === "function") { try { const r = ablaufInnen(e.id); if (txt(r)) ziel = txt(r); } catch { ziel = null; } }
    const n = Number.isInteger(e.von) ? e.von : Array.isArray(e.schritte) ? e.schritte.length : null;
    // tout l'Ablauf protégé (la paie) : « Lohn: manuell » ; seulement certains pas : le dire, sans bloquer l'Ablauf entier
    const geschuetzt = e.geschuetzt === true;
    const teils = !geschuetzt && Array.isArray(e.schritte) && e.schritte.some((s) => s && s.geschuetzt === true);
    const zahlWort = n == null ? `Schritte: ${NICHT_GELESEN}` : mehr(n, "Schritt", "Schritte");
    zeilen.push({
      id: `ablauf:${e.id}`, ziel, art: "ablauf", titel: txt(e.name) || e.id,
      zustand: geschuetzt ? "geschuetzt" : "katalog", zeichen: geschuetzt ? "🔒" : "≡",
      wort: geschuetzt ? "Lohn: manuell" : zahlWort,
      text: [txt(e.text), geschuetzt ? zahlWort : "", teils ? "Geschützte Schritte bleiben manuell" : ""].filter(Boolean).join(" · "),
      ...(ziel ? {} : { hinweis: NUR_LISTE }),
    });
  }
  return zeilen;
}

/** Le nom d'un signal : le sien ; s'il n'est que l'id technique, celui que la ville lui donne (PL.info), sinon l'id lisible. */
function signalTitel(e, ziel, namen) {
  const eigen = txt(e.name);
  if (eigen && eigen !== e.id) return eigen;
  if (typeof namen === "function") { try { const n = txt(namen(ziel)); if (n && n !== ziel) return n; } catch { /* l'id lisible */ } }
  const t = String(e.id).replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// --- Signale et événements -------------------------------------------------------------------------------------------
function signalZeilen(s, elemente, namen) {
  if (!istObj(s) || !Array.isArray(s.eintraege)) return null;
  const zeilen = [];
  for (const e of s.eintraege) {
    if (!istObj(e) || !txt(e.id) || (e.art !== "signal" && e.art !== "ereignis")) continue;
    const ziel = e.art === "signal" ? `sig.${e.id}` : `ev.${txt(e.bild) || e.id}`;
    const zustand = e.geschuetzt === true ? "geschuetzt" : e.an === null ? "nicht_gemessen" : e.fuerMich === true ? "fuer_mich" : "an";
    const wort = zustand === "geschuetzt" ? "Lohn: manuell" : zustand === "nicht_gemessen" ? "Wer das bekommt: nicht gemessen"
      : zustand === "fuer_mich" ? "Kommt zu dir" : Number.isInteger(e.anzahl) ? `Geht an ${mehr(e.anzahl, "Profil", "Profile")}` : `Empfänger: ${NICHT_GELESEN}`;
    const offen = !elemente || elemente.has(ziel);
    zeilen.push({
      id: `${e.art}:${e.id}`, ziel: offen ? ziel : null, art: "signal", titel: signalTitel(e, ziel, namen),
      zustand, zeichen: { geschuetzt: "🔒", nicht_gemessen: "?", fuer_mich: "●", an: "→" }[zustand], wort,
      text: e.art === "ereignis" ? "Ereignis" : "Signal",
      ...(offen ? {} : { hinweis: NUR_LISTE }),
    });
  }
  return zeilen;
}

/** Trie une copie des lignes : "name" | "zustand" | "art" (défaut) ; toujours stable par nom ensuite. */
export function sortiere(zeilen, nach = "art") {
  const n = (a, b) => a.titel.localeCompare(b.titel, "de", { sensitivity: "base" }) || a.id.localeCompare(b.id);
  const r = (z) => (z.zustand in RANG ? RANG[z.zustand] : 9);
  const k = {
    name: n,
    zustand: (a, b) => r(a) - r(b) || n(a, b),
    art: (a, b) => ARTEN.indexOf(a.art) - ARTEN.indexOf(b.art) || r(a) - r(b) || n(a, b),
  }[nach] || ((a, b) => ARTEN.indexOf(a.art) - ARTEN.indexOf(b.art) || r(a) - r(b) || n(a, b));
  return liste(zeilen).slice().sort(k);
}

/** Filtre : `art` ∈ ARTEN (sinon toutes), `suche` dans titre, mot et texte (sans casse). */
export function filtere(zeilen, { art = null, suche = "" } = {}) {
  const q = txt(suche).toLocaleLowerCase("de");
  return liste(zeilen).filter((z) => (!ARTEN.includes(art) || z.art === art)
    && (!q || [z.titel, z.wort, z.text, ...(z.wer || [])].some((t) => txt(t).toLocaleLowerCase("de").includes(q))));
}

/** Contrat des lecteurs : la liste des éléments de la ville. */
export function lesenListe(quellen = {}, { profil = null, heute = null } = {}) {   // eslint-disable-line no-unused-vars
  const q = istObj(quellen) ? quellen : {};
  const p = txt(profil);
  const elemente = elementSet(q.elemente);
  // les noms : namenRegel (bureau : le nom ; Mitarbeiter : « Du » pour lui-même ; sinon aucun). Une ligne de Baustelle ne
  // porte que le nom (lesen/baustellen.js) : il sert de clé à la règle, et `selbst` est le nom de la personne connectée.
  const namen = (n) => {
    const r = namenRegel(p, { selbst: txt(q.selbst) || null, mitarbeiter: q.mitarbeiter });
    r.add(txt(n), txt(n));
    const k = r.karte();
    return k ? k[`mitarbeiter:${txt(n)}`] || null : null;
  };
  const b = baustellenZeilen(q.baustellen, q.kw, namen);
  const a = ablaufZeilen(q.ablaeufe, elemente, q.ablaufInnen);
  const s = signalZeilen(q.signale, elemente, q.namen);
  const teile = { baustelle: b ? b.zeilen : null, ablauf: a, signal: s };
  const zeilen = ARTEN.flatMap((k) => teile[k] || []);
  const zahl = Object.fromEntries(ARTEN.map((k) => [k, Array.isArray(teile[k]) ? teile[k].length : null]));
  const nichtGelesen = ARTEN.filter((k) => !Array.isArray(teile[k]));
  return {
    stand: zeilen.length ? "ok" : nichtGelesen.length === ARTEN.length ? "nicht_gelesen" : "leer",
    kw: b ? b.kw : null,
    montag: b ? b.montag : null,
    zeilen: sortiere(zeilen, "art"),
    zahl,
    ohneInnen: zeilen.filter((z) => !z.ziel).length,
    nichtGelesen: nichtGelesen.map((k) => ({ art: k, satz: `${ART_WORT[k]}: ${NICHT_GELESEN}` })),
  };
}

/** Le bandeau de l'état de travail : on regarde le réel, ou une simulation (« Was wäre », Probe, Spiel).
 *  modus "echt" | "simulation" | "probe" | "spiel" ; autre → « nicht gelesen » (jamais « Echt » par défaut). */
export function arbeitsStand({ modus = null, stand = null } = {}) {
  const m = txt(modus);
  if (m === "echt") return { art: "echt", zeichen: "●", wort: "Echt", satz: stand ? `Echte Daten · Stand ${txt(stand)}` : `Echte Daten · Stand: ${NICHT_GELESEN}` };
  if (m === "simulation" || m === "probe" || m === "spiel") {
    const was = { simulation: "Was wäre", probe: "Probe", spiel: "Spiel" }[m];
    return { art: "simulation", zeichen: "◐", wort: was, satz: SIMULATION_SATZ };
  }
  return { art: "nicht_gelesen", zeichen: "?", wort: "Arbeitsstand", satz: `Echt oder Simulation: ${NICHT_GELESEN}` };
}
