// ============================================================
//  HOTFIX 5 bis (Z1, 13.12.2026) — LA CHAÎNE DU MITARBEITER, EN MOTS DE CHANTIER.
//  Concept Zwilling ch. 6 « Terrain » : « l'employé voit sa propre chaîne : Schicht, trajet, logement,
//  matériel, documents à signer. Une seule prochaine action. » Clé ma:zwilling_einfach_1213 (AUS).
//
//  Pur : aucune lecture. L'appelant (DeinStand.jsx, useMaKette) donne ce que l'app du MA a déjà lu, avec
//  une règle de vérité : `undefined` = PAS LU → « noch nicht bekannt », jamais un faux ✓ ; `null` = lu, rien.
//  Aucun montant, aucun détail médical (les pièces se nomment par leur nom au catalogue, sans motif).
//  Aucun mot de bureau : ni Funktion, ni Ablauf, ni Vertretung, ni Profil, ni Regelkreis, ni Kette.
// ============================================================

import { isoDay } from "../../lib/dates.js";

export const NICHT_BEKANNT = "noch nicht bekannt", DOKUMENTE_NICHT_ZU_SEHEN = "Deine Dokumente sind gerade nicht zu sehen.";   // COORD4 24.12 : lecture refusée ou pas arrivée, et rien trouvé
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** « 2026-12-14 » → « Mo 14.12. » (jour de Berlin tel qu'écrit, sans heure : midi local). */
export function tagKurz(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!m) return "";
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return `${WT[d.getDay()]} ${m[3]}.${m[2]}.`;
}
const datumVoll = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const plural = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;

/** Les états qui laissent la chaîne « bereit ». */
const GUT = new Set(["ok", "info"]);

/** La Schicht a-t-elle commencé ? (jour + « von », heure de l'appareil comme nextShifts) ; sans heure lisible : non. */
export function schichtBegonnen(schicht, jetzt) {
  const m = schicht && jetzt instanceof Date && /^(\d{4})-(\d{2})-(\d{2})T(\d{1,2}):(\d{2})/.exec(`${schicht.datum}T${schicht.von || ""}`);
  return !!m && new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() <= jetzt.getTime();
}

/**
 * @param schicht       undefined | null | { datum: ISO, von, bis?, ort, duFaehrst, mit? (qui conduit, sinon) }
 * @param fahrt         undefined | null | { binFahrer, fahrer, abgesagt }        (Fahrgemeinschaft confirmée du jour)
 * @param wagen         undefined | null | wagenDerFahrt(…) : la voiture du trajet peut-elle rouler ce jour-là (TÜV, atelier) ? (A4 23.12)
 * @param fahrzeug      undefined | null | { kennzeichen }                          (son véhicule)
 * @param fuehrerschein undefined | { status: fehlt|abgelaufen|laeuft_ab|gueltig, tage? }
 * @param unterkunft    undefined | null | { name, bis: ISO }
 * @param material      undefined | [{ name, menge? }]                              (le matériel de cette Schicht)
 * @param dokumente     { standVon?: « Stand von heute 07:10 » (vient de la copie de l'appareil), nichtZuSehen?: true (une de ses lectures manque), unterschreiben: n|undefined, aushaenge: n|undefined, ablauf: undefined | [{ name, bis: ISO, schichtTage: [ISO], sperrt: true | false | undefined (pas encore lu : aucune conséquence promise) }] }
 * @param jetzt         Date : dès que cette Schicht a commencé, l'aller est fait ; on ne dit plus « sonst fällt … weg » (M6, 23.12). Absent : comme avant
 * @param heute         ISO du jour (Berlin) : une pièce déjà échue se dit « ist … abgelaufen »
 * @returns { tag, bereit, titel, glieder: [{ id, wort, wert, stand, hinweis? }] }
 *          stand ∈ ok | info | offen | warn | gefahr | ungemessen
 */
export function maKette({ schicht, fahrt, wagen, fahrzeug: eigenes, fuehrerschein, unterkunft, material, dokumente = {}, heute = "", heuteFertig = false, jetzt = null } = {}) {
  const glieder = [], begonnen = schichtBegonnen(schicht, jetzt), bald = !!schicht && schicht.datum === heute && !begonnen ? { ohneFahrt: true } : null;   // ohneFahrt : la Schicht est aujourd'hui et il ne sait pas encore comment y aller ; orange, mais avant la PSA
  const tag = schicht ? tagKurz(schicht.datum) : "";

  // ① Schicht
  if (schicht === undefined) glieder.push({ id: "schicht", wort: "Schicht", wert: NICHT_BEKANNT, stand: "ungemessen" });
  else if (schicht === null) glieder.push({ id: "schicht", wort: "Schicht", wert: heuteFertig ? "Keine weitere Schicht geplant" : "Keine Schicht geplant", stand: "info" });
  else glieder.push({ id: "schicht", wort: "Schicht", wert: [tag, schicht.von, schicht.ort].filter(Boolean).join(" · "), stand: "ok" });

  if (schicht) {
    // ② Fahrt : il conduit (plan ou Fahrgemeinschaft), quelqu'un le prend, ou rien d'inscrit.
    const faehrt = !!schicht.duFaehrst || !!(fahrt && fahrt.binFahrer);
    // A4 (23.12) : la voiture nommée par la Fahrgemeinschaft est celle du trajet, pas « noch kein Fahrzeug » ; bloquée, elle l'est pour tous ceux qui montent dedans.
    const fahrzeug = wagen && wagen.privat ? { kennzeichen: "eigenes Auto" } : wagen && wagen.kennzeichen ? { kennzeichen: wagen.kennzeichen } : eigenes;
    const gesperrt = wagen && wagen.grund ? `${wagen.kennzeichen ? `${wagen.kennzeichen}: ` : ""}${wagen.kurz || wagen.grund}` : "";
    if (faehrt) {
      const kz = fahrzeug && fahrzeug.kennzeichen ? ` · ${fahrzeug.kennzeichen}` : "";
      const fs = fuehrerschein;
      if (fs && fs.status === "abgelaufen") {
        glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Du fährst${kz} — Führerschein abgelaufen`, stand: "gefahr",
          hinweis: begonnen ? "Ohne gültigen Führerschein darfst du nicht mehr fahren." : `Ohne gültigen Führerschein fällt deine Fahrt am ${tag} weg.`,
          aktion: { verb: "Neuen Führerschein vorzeigen", sub: begonnen ? "Bevor du wieder fährst" : `Sonst fällt deine Fahrt am ${tag} weg`, ziel: "chat", knopf: "Im Team melden" } });
      } else if (fs && fs.status === "fehlt") {
        // « fehlt » = aucun permis enregistré (pas : il n'en a pas) — on lui demande de le montrer.
        glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Du fährst${kz} — Führerschein nicht hinterlegt`, stand: "gefahr",
          hinweis: begonnen ? "Bitte vorzeigen, bevor du wieder fährst." : `Bitte vorzeigen, sonst fällt deine Fahrt am ${tag} weg.`,
          aktion: { verb: "Führerschein vorzeigen", sub: begonnen ? "Bevor du wieder fährst" : `Sonst fällt deine Fahrt am ${tag} weg`, ziel: "chat", knopf: "Im Team melden" } });
      } else if (gesperrt) {
        glieder.push({ id: "fahrt", wort: "Fahrt", wert: "Du fährst · Fahrzeug gesperrt", stand: "gefahr", hinweis: begonnen ? `${gesperrt}. Damit darfst du nicht mehr fahren.` : `${gesperrt}. Damit darfst du am ${tag} nicht fahren.`,
          aktion: { verb: "Anderes Fahrzeug klären", sub: gesperrt, ziel: "chat", knopf: "Im Team fragen" } });
      } else if (fahrzeug === null) {
        glieder.push({ id: "fahrt", wort: "Fahrt", wert: "Du fährst — noch kein Fahrzeug", stand: "warn", ...bald,
          aktion: { verb: "Fahrzeug klären", sub: `Du fährst am ${tag} — noch kein Fahrzeug`, ziel: "chat", knopf: "Im Team fragen" } });
      } else if (fs === undefined || fahrzeug === undefined) {
        glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Du fährst${kz} · Führerschein ${NICHT_BEKANNT}`, stand: "ungemessen" });
      } else if (fs.status === "laeuft_ab") {
        glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Du fährst${kz} · Führerschein läuft ${fs.tage === 1 ? "morgen" : `in ${fs.tage} Tagen`} ab`, stand: "warn",
          aktion: { verb: "Führerschein verlängern", sub: `Läuft ${fs.tage === 1 ? "morgen" : `in ${fs.tage} Tagen`} ab — dann neu vorzeigen`, ziel: "chat", knopf: "Im Team melden" } });
      } else {
        glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Du fährst${kz}`, stand: "ok" });
      }
    } else if (fahrt && fahrt.abgesagt) {
      glieder.push({ id: "fahrt", wort: "Fahrt", wert: "Mitfahrt abgesagt", stand: "warn", ...bald,
        aktion: { verb: "Mitfahrt klären", sub: `Deine Mitfahrt am ${tag} ist abgesagt`, ziel: "chat", knopf: "Im Team fragen" } });
    } else if ((fahrt || schicht.mit) && gesperrt) {
      glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Mit ${(fahrt ? fahrt.fahrer : schicht.mit) || "Kollege"} · Fahrzeug gesperrt`, stand: "gefahr", hinweis: `${gesperrt}. So kann die Fahrt am ${tag} nicht stattfinden.`,
        aktion: { verb: "Mitfahrt klären", sub: gesperrt, ziel: "chat", knopf: "Im Team fragen" } });
    } else if ((fahrt || schicht.mit) && wagen && wagen.ungelesen) {
      glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Mit ${(fahrt ? fahrt.fahrer : schicht.mit) || "Kollege"} · Fahrzeug ${NICHT_BEKANNT}`, stand: "ungemessen" });
    } else if (fahrt) {
      glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Mit ${fahrt.fahrer || "Kollege"}`, stand: "ok" });
    } else if (schicht.mit) {
      glieder.push({ id: "fahrt", wort: "Fahrt", wert: `Mit ${schicht.mit}`, stand: "ok" });
    } else if (fahrt === undefined) {
      glieder.push({ id: "fahrt", wort: "Fahrt", wert: NICHT_BEKANNT, stand: "ungemessen" });
    } else {
      glieder.push({ id: "fahrt", wort: "Fahrt", wert: "Keine Mitfahrt eingetragen", stand: "info" });
    }

    // ③ Unterkunft : seulement s'il en a une (ou si l'on ne sait pas) — pas tout le monde dort sur place.
    if (unterkunft === undefined) glieder.push({ id: "unterkunft", wort: "Unterkunft", wert: NICHT_BEKANNT, stand: "ungemessen" });
    else if (unterkunft) glieder.push({ id: "unterkunft", wort: "Unterkunft", wert: [unterkunft.name, unterkunft.bis ? `bis ${tagKurz(unterkunft.bis)}` : ""].filter(Boolean).join(" · "), stand: "ok" });

    // ④ Material
    if (material === undefined) glieder.push({ id: "material", wort: "Material", wert: NICHT_BEKANNT, stand: "ungemessen" });
    else if (material.length) {
      const namen = material.map((m) => (m.menge && m.menge > 1 ? `${m.menge}× ${m.name}` : m.name)).filter(Boolean);
      glieder.push({ id: "material", wort: "Material", wert: `Für die Schicht: ${namen.slice(0, 3).join(", ")}${namen.length > 3 ? ` +${namen.length - 3}` : ""}`, stand: "info" });
    } else glieder.push({ id: "material", wort: "Material", wert: "Nichts eingetragen", stand: "ok" });
  }

  // ⑤ Dokumente : ce qui expire et la Schicht qu'il perdrait ; à signer ; Aushänge à lire.
  const d = dokumente || {};
  const teile = [];
  let dStand = "ok";
  let dAktion = null;
  const ablauf = Array.isArray(d.ablauf) ? d.ablauf.filter((a) => a && a.name) : d.ablauf;
  if (Array.isArray(ablauf) && ablauf.length) {
    const a = ablauf.slice().sort((x, y) => String(x.bis || "9").localeCompare(String(y.bis || "9")))[0];
    const tage = (a.schichtTage || []).map((x) => (x instanceof Date ? isoDay(x) : x)).filter((t) => t && !(begonnen && String(t).slice(0, 10) === schicht.datum)).sort();   // MA-1 23.12 : le dossier donne des Date — « am weg » avait perdu son jour ; MA-2 : la Schicht en cours ne « fällt » plus
    const vorbei = heute && a.bis && String(a.bis).slice(0, 10) < heute;
    const weitere = tage.length > 1 ? ` (und ${plural(tage.length - 1, "weitere Schicht", "weitere Schichten")})` : "";
    const folge = !tage.length ? "" : a.sperrt === undefined ? "" : a.sperrt !== true ? " — deine Schicht bleibt geplant" : vorbei ? ` — deine Schicht am ${tagKurz(tage[0])} fällt weg${weitere}` : ` — sonst fällt deine Schicht am ${tagKurz(tage[0])} weg${weitere}`;
    teile.push(`${a.name} ${vorbei ? `ist am ${datumVoll(a.bis)} abgelaufen` : `läuft am ${datumVoll(a.bis)} ab`}${folge}`);
    dStand = a.sperrt === true && (tage.length || vorbei) ? "gefahr" : "warn";   // 23.12. : sans Sperre activée, un rappel
    const rest = teile[0].slice(a.name.length + 1);
    dAktion = { verb: `${a.name} erneuern`, sub: rest.charAt(0).toUpperCase() + rest.slice(1), ziel: "mitarbeiter-nachweise", knopf: "Nachweise öffnen" };
    if (ablauf.length > 1) teile.push(`+${ablauf.length - 1} weitere`);
  }
  if (d.unterschreiben > 0) { teile.push(`${d.unterschreiben} zum Unterschreiben`); if (dStand === "ok") dStand = "offen"; }
  if (d.aushaenge > 0) { teile.push(plural(d.aushaenge, "Aushang zu lesen", "Aushänge zu lesen")); if (dStand === "ok") dStand = "offen"; }
  const unbekannt = d.nichtZuSehen === true || ablauf === undefined || d.unterschreiben === undefined || d.aushaenge === undefined;
  if (!teile.length && unbekannt) glieder.push({ id: "dokumente", wort: "Dokumente", wert: d.nichtZuSehen ? DOKUMENTE_NICHT_ZU_SEHEN : NICHT_BEKANNT, stand: "ungemessen" });
  else glieder.push({ id: "dokumente", wort: "Dokumente", wert: [teile.length ? teile.join(" · ") : "Alles erledigt", d.standVon].filter(Boolean).join(" · "), stand: dStand, ...(dAktion ? { aktion: dAktion } : {}) });

  const bereit = glieder.every((g) => GUT.has(g.stand));
  const titel = bereit ? (schicht ? `Alles bereit für ${tag}` : "Alles erledigt") + (d.standVon ? ` · Dokumente: ${d.standVon}` : "") : (schicht ? `Dein Stand für ${tag}` : "Dein Stand");
  return { tag, bereit, titel, glieder };
}

/** Le mot de l'état, pour l'œil qui ne voit pas la couleur et pour la voix. */
export const STAND_WORT = Object.freeze({ ok: "bereit", info: "", offen: "zu tun", warn: "bitte prüfen", gefahr: "dringend", ungemessen: NICHT_BEKANNT });

// ============================================================
//  Z1 (13.12.2026, suite HF5 bis) — « ALS NÄCHSTES » = LE MAILLON LE PLUS GRAVE, même clé.
//  Un maillon « dringend » (gefahr : permis non hinterlegt qui fait tomber une Fahrt, pièce qui fait tomber une
//  Schicht) passe avant tout ; puis « bitte prüfen » (warn) ; puis la tâche de « Für dich » (signature, Aushang…) ;
//  rien d'autre. Dans un même rang, l'ordre de la chaîne (Schicht → Fahrt → … → Dokumente). Pur.
// ============================================================
const RANG = { gefahr: 2, warn: 1 };
/**
 * @param kette   le résultat de maKette
 * @param jetzt   la première tâche de « Für dich » (forme { verb, sub, tuer, … }) ou null
 * @param tueren  { chat?: () => void, profil?: (anker) => void } — les portes de l'app ; sans porte, pas de bouton
 * @returns { verb, sub, knopf?, tuer?, quelle: "kette"|"fuerdich", glied? } | null
 */
export function naechsterSchritt(kette, jetzt = null, tueren = {}) {
  const faehrtNicht = ((kette && kette.glieder) || []).some((g) => g.id === "fahrt" && g.stand === "gefahr" && g.aktion);   // MA-2 23.12 : sans Führerschein ou sans voiture permise, il ne part pas ; la PSA vient après
  if (!faehrtNicht && !((kette && kette.glieder) || []).some((g) => g.ohneFahrt && g.aktion) && jetzt && jetzt.verb && jetzt.g === 0) return { ...jetzt, quelle: "fuerdich" };   // AU-4.2c : une ligne « Dringend » passe devant la chaîne
  const kandidaten = ((kette && kette.glieder) || []).filter((g) => g.aktion && RANG[g.stand]);
  let best = null;
  for (const g of kandidaten) if (!best || RANG[g.stand] > RANG[best.stand] || (faehrtNicht && g.id === "fahrt")) best = g;
  if (best) {
    const a = best.aktion;
    const tuer = a.ziel === "chat" ? tueren.chat || null : tueren.profil ? () => tueren.profil(a.ziel) : null;
    return { verb: a.verb, sub: a.sub, knopf: a.knopf, ...(tuer ? { tuer } : {}), quelle: "kette", glied: best.id, stand: best.stand };
  }
  return jetzt && jetzt.verb ? { ...jetzt, quelle: "fuerdich" } : null;
}

/** AU-4.2c — la première ligne de « Noch offen » (« Dringend » d'abord), dans la forme de `jetzt` : son mot, sa porte, et combien suivent.
 *  offen = { liste, gelesen } (aufgabenQuellen.js#useHeuteAufgaben, déjà calculée par Heute) ; rien d'ouvert ou pas de liste : null. Pur. */
export function ersteOffene(offen) {
  const liste = offen && Array.isArray(offen.liste) ? offen.liste.filter((z) => z && z.verb) : [], g = (z) => z.g ?? 1;
  const z = liste.reduce((a, x) => (!a || g(x) < g(a) ? x : a), null);
  if (!z) return null;
  const heute = /^(praesenz|psa|einweisung)-/.test(String(z.id || "")) ? (/^vor /.test(z.due || "") ? `Heute ${z.due}` : "Heute") : "", rest = liste.length - 1;
  return { verb: z.verb, zahl: z.zahl, g: g(z), sub: [heute, z.sub, rest ? `danach ${rest} weitere` : ""].filter(Boolean).join(" · "), ...(typeof z.tuer === "function" ? { tuer: z.tuer } : {}) };
}
