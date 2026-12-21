// L10 P-V2-ASSISTENT-STIMME — les vues capturées. AVANT = la scène (clé du lot absente) ; APRÈS = clé du lot AN.
// Clé de l'Assistent AN (concept:v2_assistent_1218, AN en prod) ; données : l'état INVENTÉ des bancs V2 (?stand=echt, KW 51/2026).
const K = "planspiel:v2_assistent_stimme_1221";
const ECRANS = "concept:v2_assistent_1218,concept:v2_echte_daten_1217";
const VOR = `p=chefin&alle=1&stand=echt&an=${ECRANS}`, NACH = `${VOR},${K}`;
// les clés MOTEUR de l'Assistent (lot 1220 ; état en prod non lu) : la même place, avec les réponses par type allumées
const MOTOR = "concept:v2_assistent_typen_1220,concept:v2_assistent_option_gueltig_1220,concept:v2_assistent_deckung_1220,concept:v2_assistent_anwendung_1220,concept:v2_assistent_deckung_funktion_1220,concept:v2_assistent_kontext_1220";
const NACH_MOTOR = `${NACH},${MOTOR}`;
const ort = (id) => async (p) => {
  await p.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 90000 });
  const ok = await p.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
  if (!ok) throw new Error(`lieu ${id} introuvable`);
  await p.waitForTimeout(3000);
};
const zu = (sel) => async (p) => { await p.waitForSelector(sel, { timeout: 30000 }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel); await p.waitForTimeout(800); };
const beispiel = (typ) => async (p) => { await p.click(`[data-ps-assistent] [data-typ="${typ}"]`); await p.waitForTimeout(1200); };
const tippen = (frage) => async (p) => { await p.fill("#ps-as-frage", frage); await p.click('[data-geste="planspiel-assistent-fragen"]'); await p.waitForTimeout(1200); };
const kette = (...f) => async (p) => { for (const x of f) await x(p); await ohneBetrag(p); };
// règle des captures : aucun montant (« € ») à l'écran capturé ni dans texte.json — remplacé dans la page capturée seulement
const ohneBetrag = async (p) => { await p.evaluate(() => { for (const e of document.querySelectorAll("[data-ps-assistent] *")) if (!e.children.length && /€/.test(e.textContent || "")) e.textContent = "Betrag in der Aufnahme ausgeblendet"; }); };
const PRUEF = () => { const a = document.querySelector("[data-ps-antwort]"); return { block: !!document.querySelector("[data-ps-assistent]"), beispiele: document.querySelectorAll("[data-ps-assistent] [data-typ]").length,
  antwort: !!a, gemessen: a ? a.getAttribute("data-gemessen") : null, kopf: a ? (a.querySelector("b") || {}).textContent || "" : "", rahmen: document.querySelectorAll("[data-ps-rahmen] li").length,
  aus: [...document.querySelectorAll("[data-ps-assistent] [data-aus]")].map((e) => e.getAttribute("data-aus")) }; };
const T = ".pli";
const ANTWORT = "[data-ps-assistent] [data-ps-antwort]";
export const VUES = [
  { id: "vorher-stimme", query: VOR, titel: "AVANT (clé AUS) : Karte › « Stimme » — l'intérieur d'hier (Kommunikation)", tun: kette(ort("org.stimme")), text: T, pruef: PRUEF },
  { id: "nachher-oben", query: NACH, titel: "APRÈS : « Stimme » à l'ouverture — l'intérieur d'hier et le bouton « Josan-Assistent ↓ »", tun: kette(ort("org.stimme")), text: T, pruef: PRUEF },
  { id: "nachher-sprung", query: NACH, titel: "APRÈS : le bouton « Josan-Assistent ↓ » mène au bloc (exemples, champ « Deine Frage »)", tun: kette(ort("org.stimme"), async (p) => { await p.click('[data-geste="planspiel-assistent-stimme"]'); await p.waitForTimeout(1200); }), text: T, pruef: PRUEF },
  { id: "nachher-15.3-annehmen", query: NACH, titel: "APRÈS : « Stimme » › « Baustelle annehmen? » — la réponse du Zwilling et « So wurde gerechnet » (§15.3)", tun: kette(ort("org.stimme"), zu("[data-ps-assistent]"), beispiel("baustelle_annehmen"), zu(ANTWORT)), text: T, pruef: PRUEF },
  { id: "nachher-15.3-fahrer", query: NACH, titel: "APRÈS : « Stimme » › « Fahrer fällt aus » (§15.3)", tun: kette(ort("org.stimme"), zu("[data-ps-assistent]"), beispiel("fahrer_faellt_aus"), zu(ANTWORT)), text: T, pruef: PRUEF },
  { id: "nachher-15.3-einstellen", query: NACH, titel: "APRÈS : « Stimme » › « Personal einstellen? » (§15.3)", tun: kette(ort("org.stimme"), zu("[data-ps-assistent]"), beispiel("einstellen"), zu(ANTWORT)), text: T, pruef: PRUEF },
  { id: "nachher-15.3-aktion", query: NACH, titel: "APRÈS : « Stimme » › une demande d'action : seulement vérifiée, rien n'est exécuté (§15.3)", tun: kette(ort("org.stimme"), zu("[data-ps-assistent]"), beispiel("anwendung"), zu(ANTWORT)), text: T, pruef: PRUEF },
  { id: "nachher-15.3-getippt", query: NACH, titel: "APRÈS : « Stimme » › question tapée « Welche Schichten sind diese Woche nicht möglich? »", tun: kette(ort("org.stimme"), zu("[data-ps-assistent]"), tippen("Welche Schichten sind diese Woche nicht möglich?"), zu(ANTWORT)), text: T, pruef: PRUEF },
  { id: "nachher-15.3-motor-annehmen", query: NACH_MOTOR, titel: "APRÈS, clés moteur de l'Assistent AN : « Baustelle annehmen? » (§15.3)", tun: kette(ort("org.stimme"), zu("[data-ps-assistent]"), beispiel("baustelle_annehmen"), zu(ANTWORT)), text: T, pruef: PRUEF },
  { id: "nachher-15.3-motor-fahrer", query: NACH_MOTOR, titel: "APRÈS, clés moteur de l'Assistent AN : « Fahrer fällt aus » (§15.3)", tun: kette(ort("org.stimme"), zu("[data-ps-assistent]"), beispiel("fahrer_faellt_aus"), zu(ANTWORT)), text: T, pruef: PRUEF },
  { id: "nachher-15.3-motor-aktion", query: NACH_MOTOR, titel: "APRÈS, clés moteur de l'Assistent AN : une demande d'action, contrôlée comme l'écran métier (§15.3)", tun: kette(ort("org.stimme"), zu("[data-ps-assistent]"), beispiel("anwendung"), zu(ANTWORT)), text: T, pruef: PRUEF },
];
