// ============================================================
//  24.12.2026 · LE MEILLEUR PLAN AVANT « PLAN SENDEN » — ce que la ligne dit, à partir du résultat de `vorschlagen`
//  (optimum/zwillingModell.js : le calcul de « Der beste Plan » du Zwilling). PUR : rien n'est recalculé ici, aucun
//  deuxième moteur ; les heures et le titre sont ceux du moteur, mot pour mot.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []);
const txt = (x) => (x == null ? "" : String(x)).trim();
const gross = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
/** Les profils que la feuille « Übernehmen » connaît (planspielFassung/geste/vertrag.js, PROFILE) : jamais la paie. */
const PROFILE = ["einsatzleiter", "teamleiter", "projektmanager", "fuhrpark", "fahrgemeinschaft", "material", "lnb", "verwaltung", "qm", "unterkunft", "kraftstoff", "statistiker", "chefin"];
const ORT = /^([^|]{3,40})\|(\d{1,3})\|([0-6])$/;

/** id → nom, depuis les Stammdaten lues par l'app ; « name:… » : une personne sans fiche, son nom est dans l'id. */
export function namenAus(stand) {
  const m = new Map();
  for (const p of L(stand && stand.sd && stand.sd.mitarbeiter)) if (p && p.id != null && txt(p.name)) m.set(String(p.id), txt(p.name));
  return (id) => { const s = txt(id); return m.get(s) || (s.startsWith("name:") ? s.slice(5) : ""); };
}
export function fahrzeugeAus(stand) {
  const m = new Map();
  const fp = stand && stand.fuhrpark;   // { fahrzeuge, zuordnungen } (v2/anschluss/zusatz.js)
  for (const f of L(fp && fp.fahrzeuge)) if (f && f.id != null) m.set(String(f.id), txt(f.kennzeichen) || txt(f.name) || txt(f.bezeichnung) || String(f.id));
  return (id) => m.get(txt(id)) || "";
}

/**
 * @param V       le résultat de `vorschlagen` (ou null : rien n'est lu)
 * @param titelVon (option) => son titre, comme dans la ville (direkt/teile/motoren.js#optionsTitel)
 * @returns null (rien à dire : pas lu, ou toute la semaine est couverte)
 *        | { art: "bester", satz }                       rien de mieux n'existe aujourd'hui
 *        | { art: "besser", satz, gerettet, titel, schritte: [{ nr, text, person, fahrzeug, offen: [texte], schichtId, personId, fahrzeugId }], fehlt: [{ text, profil }] }
 */
export function besterPlanSicht(V, { name = () => "", fahrzeug = () => "", titelVon = (o) => o.titel } = {}) {
  if (!V || V.gelesen !== true || !V.lage || !V.lage.danach) return null;
  if (!(V.lage.danach.minutenOffen > 0)) return null;
  const o = L(V.optionen)[0];
  if (!o || !(o.minutenGerettet > 0)) return { art: "bester", satz: "Dein Plan ist der beste, der heute geht." };
  const titel = gross(txt(titelVon(o))).replace(/\.$/, "");
  const schritte = L(o.schritte).map((s, i) => ({ nr: i, text: txt(s.text), person: s.personId != null ? name(s.personId) : "", fahrzeug: s.fahrzeugId != null ? fahrzeug(s.fahrzeugId) : "",
    offen: L(s.zuBestaetigen).map(txt).filter(Boolean), schichtId: txt(s.schichtId), personId: s.personId != null ? txt(s.personId) : "", fahrzeugId: s.fahrzeugId != null ? txt(s.fahrzeugId) : "" }));
  return { art: "besser", gerettet: o.stunden.gerettet, titel, satz: `Besserer Plan möglich: ${o.stunden.gerettet} mehr besetzt.${titel ? ` ${titel}.` : ""}`,
    schritte, fehlt: L(o.handarbeit).map((h) => ({ text: txt(h.text), profil: txt(h.profil) })).filter((h) => h.text) };
}

/**
 * Le message pour la feuille « Übernehmen » de l'app (planspielFassung/geste/vertrag.js) : seulement les pas cochés.
 * La page n'écrit rien : l'app relit tout, montre sa liste, un humain dit Ja, et « Rückgängig » est le sien.
 * @returns le message, ou null si l'app ne saurait pas retrouver une Schicht.
 */
export function gesteAus(V, sicht, { aus = new Set(), ruf, stand = "" } = {}) {
  const o = L(V && V.optionen)[0]; if (!o || !sicht || sicht.art !== "besser") return null;
  // l'option rendue ne porte plus son détail (`_o` est retiré par SIMKERN) : la Baustelle et la fonction sont dans la phrase du pas,
  // écrite par le moteur (« 200 HELFER auf „Ort“, Fr 25.12.2026, … ») ; l'heure vient de la semaine quand la Schicht y est.
  const woche = new Map(L(o.woche).map((x) => [txt(x.schichtId), x]));
  const bauVon = (s) => { const m = /„([^“]+)“/.exec(s.text), z = woche.get(s.schichtId); return txt(m ? m[1] : z && z.baustelle); };
  const je = new Map(), offen = [];
  for (const s of sicht.schritte) {
    if (aus.has(s.nr) || !s.schichtId) continue;
    if (!ORT.test(s.schichtId)) return null;
    const z = woche.get(s.schichtId), bau = bauVon(s);
    if (!bau) return null;
    if (!je.has(s.schichtId)) je.set(s.schichtId, { id: s.schichtId, bau, von: z && z.segment ? z.segment.von : null, personen: [], fahrzeug: null });
    const e = je.get(s.schichtId);
    if (s.fahrzeugId) {   // le pas d'un véhicule : sa personne est le conducteur, jamais une case de l'équipe
      if (!s.fahrzeug) return null;
      e.fahrzeug = { name: s.fahrzeug, id: s.fahrzeugId, ...(s.person ? { fahrer: s.person } : {}), ...(s.personId && !s.personId.startsWith("name:") ? { fahrerId: s.personId } : {}) };
      for (const t of s.offen) offen.push({ profil: "fuhrpark", name: "Fahrzeug", z: "w", titel: `${s.fahrzeug}: ${t}`, text: `${s.fahrzeug}: ${t}`, ids: [s.schichtId] });
      continue;
    }
    if (!s.personId) continue;
    if (/^Bett /.test(s.text)) {   // un lit n'est pas une case du plan : l'app le dit avant le Ja (une seule fois : le moteur le dit souvent déjà dans « Fehlt noch »)
      if (/^Bett suchen/.test(s.text) && !sicht.fehlt.some((h) => h.profil === "unterkunft")) offen.push({ profil: "unterkunft", name: "Unterkunft", z: "f", titel: "Bett fehlt", text: `${s.person || "Die Person"}: ${s.text}.`, ids: [s.schichtId] });
      continue;
    }
    if (!s.person) return null;
    const fm = /^(.+?) auf „/.exec(s.text);
    if (!e.personen.some((p) => p.name === s.person)) e.personen.push({ name: s.person, id: s.personId.startsWith("name:") ? "" : s.personId, funktion: txt(fm && fm[1]) });
    for (const t of s.offen) offen.push({ profil: "einsatzleiter", name: "Qualifikation", z: "w", titel: `${s.person}: ${t}`, text: `${s.person}: ${t}` });
  }
  for (const h of sicht.fehlt) if (PROFILE.includes(h.profil)) offen.push({ profil: h.profil, text: h.text });
  const schichten = [...je.values()].filter((s) => s.personen.length || s.fahrzeug);
  if (!schichten.length && !offen.length) return null;
  return { kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf, titel: `Besserer Plan: ${sicht.titel}`.slice(0, 120), grund: sicht.satz, stand, schichten, offen };
}
