// ============================================================
//  23.12.2026 · PLANSPIEL-FASSUNG — la porte des données (clé planspiel:fassung_1223, livrée AUS).
//
//  CE QUE C'EST. La Fassung du Planspiel est une page statique, « /planspiel-fassung/ » (public/planspiel-fassung/) :
//  son code vit dans les fichiers publics, ses DONNÉES jamais. Les trois blocs emballés (d1, d2, d3) vivent dans la table
//  public.planspiel_fassung (migration 20261223005900), lisible par la Leitung seule (RLS : hat_recht('sonder.vollzugriff')).
//
//  LE CONTRAT avec la page statique (elle ne connaît ni la session ni la base) :
//   · elle lit sessionStorage["josan-planspiel-fassung"] = {"code","d1","d2","d3"} ; absent ou d'un autre code, elle ouvre
//     « /planspiel-fassung-laden?code=<empreinte> » (alias « ?fassung= ») ;
//   · cette porte-ci exige une session (sinon retour à « / »), lit les trois lignes de CE code avec le client de l'app,
//     range le paquet dans le sessionStorage de l'onglet et rend la main à « /planspiel-fassung/?von=laden » ;
//   · revenue avec « ?von=laden » sans paquet, la page statique le dit et ne renvoie plus : aucune boucle.
//
//  Ce fichier ne contient que la décision (pure, sans fenêtre) : le banc la joue sans navigateur.
//  Aucune écriture en base. Aucune donnée de la Fassung dans ce dépôt.
// ============================================================
export const FASSUNG_SPEICHER = "josan-planspiel-fassung";
export const FASSUNG_SEITE = "/planspiel-fassung/";
export const FASSUNG_LADEN = "/planspiel-fassung-laden";
export const FASSUNG_TABELLE = "planspiel_fassung";
export const FASSUNG_TEILE = Object.freeze(["d1", "d2", "d3"]);

/** L'empreinte que la page statique passe : « ?code= » (ou « ?fassung= »). Lettres, chiffres, point, tiret : 4 à 64 signes. */
export function codeAus(search) {
  let p = null;
  try { p = new URLSearchParams(String(search == null ? "" : search)); } catch { return null; }
  const c = String(p.get("fassung") || p.get("code") || "").trim();
  return /^[0-9A-Za-z._-]{4,64}$/.test(c) ? c : null;
}

/** Lit les trois blocs de CE code. Rend la décision, ne touche ni l'adresse ni le stockage.
 *  art : "ohne-code" · "ohne-sitzung" · "fehler" (lecture tombée) · "leer" (aucune ligne visible : pas le droit, ou pas déposé) · "da". */
export async function fassungLesen({ code, supabase }) {
  if (!code) return { art: "ohne-code" };
  let sitzung = null;
  try { const r = await supabase.auth.getSession(); sitzung = r && r.data ? r.data.session : null; } catch { sitzung = null; }
  if (!sitzung) return { art: "ohne-sitzung" };
  let zeilen = null; let fehler = null;
  try {
    const r = await supabase.from(FASSUNG_TABELLE).select("teil, inhalt").eq("fassung", code);
    zeilen = r ? r.data : null; fehler = r ? r.error : null;
  } catch (e) { fehler = e || true; }
  if (fehler) return { art: "fehler" };
  const je = new Map((Array.isArray(zeilen) ? zeilen : []).map((z) => [String(z && z.teil), z && z.inhalt]));
  for (const t of FASSUNG_TEILE) { const v = je.get(t); if (typeof v !== "string" || !v) return { art: "leer" }; }
  return { art: "da", paket: { code, d1: je.get("d1"), d2: je.get("d2"), d3: je.get("d3") } };
}

/** Range le paquet pour la page statique (sessionStorage de CET onglet) et lui rend la main. false : le navigateur a refusé. */
export function fassungUebergeben(paket, { speicher, ort }) {
  try { speicher.setItem(FASSUNG_SPEICHER, JSON.stringify({ code: paket.code, d1: paket.d1, d2: paket.d2, d3: paket.d3 })); } catch { return false; }
  ort.replace(FASSUNG_SEITE + "?von=laden");
  return true;
}

/** Exécute la décision. Rend l'état à montrer ("leer" · "fehler" · "voll"), ou null quand l'onglet s'en va (retour à « / » sans
 *  session ; remise du paquet et renvoi à la page statique). Une visite sans code est traitée comme « rien de lisible ». */
export function fassungAusfuehren(r, { speicher, ort }) {
  const art = r && r.art;
  if (art === "ohne-sitzung") { ort.replace("/"); return null; }
  if (art === "da") return fassungUebergeben(r.paket, { speicher, ort }) ? null : "voll";
  return art === "fehler" ? "fehler" : "leer";
}
