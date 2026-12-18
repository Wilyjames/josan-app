// Testdaten · C2-FRISTEN-FRAGIL (concept 8.1) — LE MÊME ÉTAT DE DÉPART dans les deux sens.
// `alsWelt(zustand)` traduit un état du jumeau inversé (format ziel/schnittstelle.js) dans le monde du calcul direct
// (format szenario/gesamt.js : personnel R-B, Fuhrpark R-C), sans rien ajouter ni retirer :
//   personne  funktionen [..] → { f: { gueltig: toujours } } ; zulaessig → baustellen ; verfuegbar → verfuegbar
//             (liste vide = jamais disponible → un segment nul qui ne couvre rien) ; bestaetigt:false → fiktiv (jamais sûr)
//   véhicule  verfuegbar, zulaessig → zulaessigFuer, plaetze → sitze, hebel « miete » ou bestaetigt:false → extern
//   engagement fest → geschuetzt ; fahrzeuge > 0 → fahrzeug {} ; posten, segment, teilbar tels quels.
// `ruheMinuten` absent : chaque moteur garde son défaut (c'est ce qu'un appelant obtient sans `regeln`).
// `nur` : les seules ressources gardées (une variante du jumeau inversé) ; `engagements` : les seuls engagements gardés.
// Les lits ne sont PAS traduits : le calcul direct ne rend jamais « nicht möglich » pour un lit manquant (il ouvre une
// recherche, « zu bestätigen » : CONTRAT §0 Logement), le jumeau inversé exige un levier — écart de modèle documenté.
// Codes A, B, R-x, S-x, V-x : aucune personne réelle. PUR.

const IMMER = [{ von: -1e12, bis: 1e12 }];
const NIE = [{ von: 0, bis: 1 }];
const liste = (x) => (Array.isArray(x) ? x : []);

export function alsWelt(zustand, { nur = null, engagements = null, ruheMinuten = null } = {}) {
  const behalten = (r) => !nur || nur.includes(r.id);
  const eng = liste(zustand.engagements).filter((e) => !engagements || engagements.includes(e.engagementId));
  const personen = liste(zustand.ressourcen).filter((r) => r.typ === "person" && behalten(r)).map((r) => {
    const x = r.eigenschaften || {};
    return { typ: "person", id: r.id, verfuegbar: liste(r.verfuegbar).length ? r.verfuegbar.map((s) => ({ ...s })) : NIE,
      eigenschaften: { funktionen: Object.fromEntries(liste(x.funktionen).map((f) => [f, { gueltig: IMMER }])), sperren: [], nein: [], unsicher: [], fuehrerschein: "gueltig",
        ...(Array.isArray(x.zulaessig) ? { baustellen: [...x.zulaessig] } : {}), ...(x.bestaetigt === false ? { fiktiv: true } : {}), anzeige: r.id } };
  });
  const fahrzeuge = liste(zustand.ressourcen).filter((r) => r.typ === "fahrzeug" && behalten(r)).map((r) => {
    const x = r.eigenschaften || {};
    return { typ: "fahrzeug", id: r.id, verfuegbar: liste(r.verfuegbar).map((s) => ({ ...s })),
      eigenschaften: { kennzeichen: r.id, status: "verfuegbar", ...(Number.isInteger(x.plaetze) ? { sitze: x.plaetze } : {}),
        ...(Array.isArray(x.zulaessig) ? { zulaessigFuer: [...x.zulaessig] } : {}), ...(x.hebel === "miete" || x.bestaetigt === false ? { extern: true } : {}) } };
  });
  const mitFz = eng.some((e) => (e.fahrzeuge || 0) > 0);
  return {
    engagements: eng.map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: { ...e.segment }, posten: e.posten.map((p) => ({ ...p })),
      ...(e.fest ? { geschuetzt: true } : {}), ...(e.teilbar === true ? { teilbar: true } : {}), ...((e.fahrzeuge || 0) > 0 ? { fahrzeug: {} } : {}) })),
    personal: { ressourcen: personen, zuteilungen: [], quellen: { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" }, regeln: ruheMinuten == null ? {} : { ruheMinuten } },
    fahrzeug: mitFz ? { fahrzeuge, belegt: [], quellen: { fuehrerscheine: "gelesen" } } : null,
    betten: null, material: null,
  };
}

/** Générateur déterministe (graine) de petits mondes sans lits : 2 à 4 engagements, 2 à 7 personnes, 0 à 3 véhicules. */
export function zufallsZustand(seed, { SEG, SEG2, SEG3 }) {
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const nE = 2 + Math.floor(rnd() * 3);
  const ids = ["A", "B", "C", "D"].slice(0, nE);
  const engagements = ids.map((id, i) => ({ engagementId: id, baustelle: id, segment: pick([SEG, SEG, SEG2, SEG3]), fest: i === 0 || rnd() < 0.3, teilbar: false,
    posten: rnd() < 0.7 ? [{ funktion: "R", anzahl: 1, pflicht: true }, { funktion: "SI", anzahl: 1, pflicht: true }] : [{ funktion: "R", anzahl: 1, pflicht: true }],
    fahrzeuge: rnd() < 0.5 ? 1 : 0 }));
  const teil = () => { const z = ids.filter(() => rnd() < 0.5); return z.length && rnd() < 0.7 ? z : null; };
  const nP = 2 + Math.floor(rnd() * 6);
  const ressourcen = [];
  for (let k = 0; k < nP; k += 1) {
    const f = pick([["R"], ["SI"], ["R", "SI"], ["SI"], ["R"]]);
    const verf = pick([[SEG, SEG2, SEG3], [SEG], [SEG2, SEG3], [SEG, SEG2, SEG3], []]);
    ressourcen.push({ typ: "person", id: `P${k}`, verfuegbar: verf, eigenschaften: { funktionen: f, zulaessig: teil(), hebel: "intern", bestaetigt: rnd() < 0.85 } });
  }
  const nF = Math.floor(rnd() * 4);
  for (let k = 0; k < nF; k += 1) {
    ressourcen.push({ typ: "fahrzeug", id: `V${k}`, verfuegbar: pick([[SEG, SEG2, SEG3], [SEG], [], [SEG2, SEG3]]), eigenschaften: { zulaessig: teil(), plaetze: pick([2, 2, 3, 1]), hebel: "intern", bestaetigt: true } });
  }
  return { engagements, ressourcen, bestehend: [], quellen: { plan: "gelesen", fuhrpark: "gelesen" } };
}
