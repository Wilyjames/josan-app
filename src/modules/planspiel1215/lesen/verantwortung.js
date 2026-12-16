// ============================================================
//  ABLÄUFE V2-1216 · LE RESPONSABLE DE CHAQUE SCHRITT (clé concept:ablaeufe_v2_1216, AUS par défaut).
//  Module PUR : aucun import, ni React, ni supabase, ni horloge. L'hôte ne l'appelle que clé « an ».
//
//  Pour chaque Schritt du catalogue v2-1216 (et chaque partie « teile », qui a SON responsable) :
//   · le profil responsable : celui que le catalogue désigne, et qui a le DROIT d'écrire le geste (bereich, vérifié au
//     moment de la génération contre SCHREIB_BEREICHE de src/lib/roles.js ; liste `berechtigt` embarquée) ;
//   · les comptes qui tiennent ce profil : les Träger lus au serveur (zwilling_traeger_lesen, via traeger.js) ;
//     0 compte → « kein Verantwortlicher », dit en clair, jamais envoyé en silence à quelqu'un d'autre ;
//   · le suppléant : la Vertretung RÉGLÉE (zwilling_regler_lesen → matrix) si elle a le même droit, sinon celui du
//     catalogue (proposition du code, ou premier profil du domaine qui a le droit, ou la direction).
//  Entrée `traeger` : { profil: [kontoId, …] } — des IDENTIFIANTS seulement : l'hôte retire les noms avant d'appeler.
//  Sortie : des comptes (nombres) et des profils ; les ids restent dans `kontoIds` pour l'acheminement, jamais affichés.
//  Valeur inconnue (Träger non lus) → konten null, « nicht gemessen », jamais 0.
// ============================================================

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** { profil: [ids] } ou null (non lu). Accepte la forme de traegerLesen() SANS noms : { profile: [{ profil, konten }] }. */
export function traegerKarte(t) {
  if (!istObj(t) || !Array.isArray(t.profile)) return null;
  const k = {};
  for (const x of t.profile) if (istObj(x) && txt(x.profil)) k[txt(x.profil)] = liste(x.konten).map(txt).filter(Boolean);
  return k;
}

/** La Vertretung réglée : { profil: vertreter } ou null (non lue). Forme de zwilling_regler_lesen → matrix. */
export function vertretungKarte(regler) {
  if (!istObj(regler) || !Array.isArray(regler.matrix)) return null;
  const k = {};
  for (const m of regler.matrix) if (istObj(m) && txt(m.profil) && txt(m.vertretung)) k[txt(m.profil)] = txt(m.vertretung);
  return k;
}

function einer(profil, bereich, berechtigt, vertreterKat, tk, vk) {
  const konten = tk ? liste(tk[profil]) : null;
  const gesetzt = vk ? vk[profil] || null : null;
  const recht = liste(berechtigt);
  // la Vertretung réglée gagne, si elle a le même droit ; sinon le suppléant du catalogue
  const v = gesetzt && gesetzt !== profil && recht.includes(gesetzt) ? { profil: gesetzt, quelle: "eingestellt" }
    : istObj(vertreterKat) ? { profil: txt(vertreterKat.profil), quelle: txt(vertreterKat.quelle) || "vorschlag" } : null;
  const vKonten = v && tk ? liste(tk[v.profil]) : null;
  const stand = konten === null ? "nicht_gemessen" : konten.length ? "ok" : vKonten && vKonten.length ? "nur_vertreter" : "kein_verantwortlicher";
  return {
    profil, bereich, recht: recht.includes(profil),
    konten: konten === null ? null : konten.length, kontoIds: konten || [],
    vertreter: v ? { profil: v.profil, quelle: v.quelle, recht: recht.includes(v.profil) || v.quelle === "leitung", konten: vKonten === null ? null : vKonten.length,
      ...(gesetzt && v.quelle !== "eingestellt" ? { abgelehnt: gesetzt } : {}) } : null,
    stand,
  };
}

/**
 * → { schritte: [{ ablauf, nr, teil?, profil, bereich, recht, konten, kontoIds, vertreter, stand }], zahlen, nichtGemessen }
 * Pas portés par une fonction (Lohn, quatre yeux) ou par « qui a reçu / donné la tâche » : stand « funktion », sans profil.
 */
export function verantwortungLesen(katalog, { traeger = null, regler = null } = {}) {
  const tk = traegerKarte(traeger), vk = vertretungKarte(regler);
  const out = [];
  for (const a of liste(katalog && katalog.ablaeufe)) for (const s of liste(a.schritte)) {
    if (liste(s.teile).length) for (const t of s.teile) out.push({ ablauf: a.id, nr: s.nr, teil: t.profil, ...einer(t.profil, t.bereich, t.berechtigt, t.vertreter, tk, vk) });
    else out.push({ ablauf: a.id, nr: s.nr, ...einer(s.profil, s.bereich, s.berechtigt, s.vertreter, tk, vk) });
  }
  for (const x of liste(katalog && katalog.nicht_anwendbar)) out.push({ ablauf: x.ablauf_id, nr: x.nr, profil: null, bereich: null, recht: null, konten: null, kontoIds: [], vertreter: null, stand: "funktion", grund: x.grund });
  out.sort((x, y) => (x.ablauf < y.ablauf ? -1 : x.ablauf > y.ablauf ? 1 : x.nr - y.nr));
  const z = (f) => out.filter(f).length;
  const nichtGemessen = [];
  if (!tk) nichtGemessen.push({ id: "traeger", text: "Wer die Profile trägt, wurde nicht gelesen: Konten je Schritt nicht gemessen." });
  if (!vk) nichtGemessen.push({ id: "vertretung", text: "Die eingestellte Vertretung wurde nicht gelesen: es gilt der Vorschlag des Katalogs." });
  return {
    schritte: out,
    zahlen: { gesamt: out.length, ok: tk ? z((x) => x.stand === "ok") : null, nurVertreter: tk ? z((x) => x.stand === "nur_vertreter") : null,
      keinVerantwortlicher: tk ? z((x) => x.stand === "kein_verantwortlicher") : null, funktion: z((x) => x.stand === "funktion"), ohneRecht: z((x) => x.recht === false) },
    nichtGemessen,
  };
}

/** Le mot pour l'écran : « 1 Konto », « 2 Konten », « kein Verantwortlicher (Vertretung: …) », « nicht gemessen ». */
export function verantwortungWort(v, name = (p) => p) {
  if (!v || v.stand === "funktion") return "";
  if (v.stand === "nicht_gemessen") return "Konten: nicht gemessen";
  if (v.stand === "ok") return `${v.konten} ${v.konten === 1 ? "Konto" : "Konten"} · Vertretung: ${v.vertreter ? name(v.vertreter.profil) : "keine"}`;
  if (v.stand === "nur_vertreter") return `kein Konto · übernimmt: ${name(v.vertreter.profil)}`;
  return "kein Verantwortlicher";
}

/** Le contrat des lecteurs : quellen = { katalog, traeger, regler } (formes ci-dessus) ; profil filtre « mes Schritte ». */
export function lesenVerantwortung(quellen = {}, { profil = null, heute = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const r = verantwortungLesen(q.katalog, { traeger: q.traeger || null, regler: q.regler || null });
  const p = txt(profil) || null;
  return {
    stand: { heute: typeof heute === "string" ? heute : null, profil: p, ...r.zahlen, meine: p ? r.schritte.filter((x) => x.profil === p).length : null },
    eintraege: (p ? r.schritte.filter((x) => x.profil === p) : r.schritte).map(({ kontoIds, ...x }) => x),   // aucun id ne sort vers l'écran
    nichtGemessen: r.nichtGemessen,
  };
}
