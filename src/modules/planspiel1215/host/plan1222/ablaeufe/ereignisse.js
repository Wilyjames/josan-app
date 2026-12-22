// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — CE QUI A VRAIMENT BOUGÉ entre deux lectures. PUR.
//  Une animation n'existe que s'il y a ici un événement : même état lu deux fois → [] → rien ne bouge. Première lecture → [] (rien
//  n'est « arrivé », on ouvre). Une lecture manquante (null) n'est ni une ouverture ni une fin : [].
//  art : neu (Vorgang gestartet) · weiter (a changé d'étape) · fertig (sorti de la liste) · haengt (vert → orange/rouge) · frei (→ vert)
//  `text` se lit seul : la phrase remplace la légende.
// ============================================================
export function ereignisse(vorher, nachher) {
  if (!Array.isArray(vorher) || !Array.isArray(nachher)) return [];
  const alt = new Map(vorher.map((p) => [p.id, p])), neu = new Map(nachher.map((p) => [p.id, p])), aus = [];
  const kopf = (p) => ({ id: p.id, name: p.name, modell: p.modell.ablauf, nr: p.schritt.nr });
  const wartet = (p) => p.schritt.stand === "wartet";
  for (const p of nachher) {
    const v = alt.get(p.id);
    if (!v) { aus.push({ ...kopf(p), art: "neu", von: null, nach: p.schritt.nr, text: `${p.name}: gestartet, jetzt bei ${p.traeger.name}` }); continue; }
    if (v.schritt.nr !== p.schritt.nr) aus.push({ ...kopf(p), art: "weiter", von: v.schritt.nr, nach: p.schritt.nr, vonFunktion: v.schritt.funktion, nachFunktion: p.schritt.funktion, text: `${p.name}: Schritt ${v.schritt.nr} fertig, ${wartet(p) ? "wartet auf die Weitergabe an" : "weiter an"} ${p.traeger.name}` });
    if (wartet(p) && v.schritt.nr !== p.schritt.nr) continue;   // déjà dit dans la phrase du passage
    if (p.zustand !== "gruen" && (v.zustand === "gruen" || v.motive[0].key !== p.motive[0].key)) aus.push({ ...kopf(p), art: "haengt", zustand: p.zustand, text: `${p.name}: ${p.motive[0].titel}` });
    else if (v.zustand !== "gruen" && p.zustand === "gruen") aus.push({ ...kopf(p), art: "frei", text: `${p.name}: geht weiter` });
  }
  for (const v of vorher) if (!neu.has(v.id)) aus.push({ ...kopf(v), art: "fertig", von: v.schritt.nr, nach: null, text: `${v.name}: beendet` });
  return aus;
}
