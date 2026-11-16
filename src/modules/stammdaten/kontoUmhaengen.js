// ============================================================
//  D9 (04.11.2026) · DÉCISION n°9 DU BUSINESS-AUDIT — « KONTO UMHÄNGEN » :
//  la logique de l'écran (KontoUmhaengen.jsx), sans React. Le serveur
//  (admin-accounts, `kontoUmhaengen`) rejoue chaque garde.
// ============================================================
import { tt } from "../../i18n.js";

export const txt = (v) => String(v == null ? "" : v).trim();
export const nameDer = (m) => txt(m && m.name) || txt(m && m.email) || txt(m && m.id) || "—";

/** Les fiches vers lesquelles le compte peut passer : toutes, sauf celle
 *  qu'il quitte et celles qui portent déjà un compte (par id KV, ou un compte
 *  Mitarbeiter sans id rattaché par la même e-mail). Triées par nom. */
export function umhaengZiele(mitarbeiter = [], konten = [], vonId = "", heute = "") {
  const ks = Array.isArray(konten) ? konten : [];
  const belegt = new Set(ks.map((p) => txt(p && p.mitarbeiter_id)).filter(Boolean));
  const mails = new Set(ks.filter((p) => p && p.role === "mitarbeiter" && !txt(p.mitarbeiter_id))
    .map((p) => txt(p.email).toLowerCase()).filter(Boolean));
  return (Array.isArray(mitarbeiter) ? mitarbeiter : [])
    .filter((m) => m && txt(m.id) && txt(m.id) !== txt(vonId) && !belegt.has(txt(m.id))
      && !(txt(m.email) && mails.has(txt(m.email).toLowerCase())))
    .sort((a, b) => (!!zielZustand(a, heute) - !!zielZustand(b, heute)) || nameDer(a).localeCompare(nameDer(b), "de"));   // D1 (décision n°25) : les fiches inactives ou sorties en fin de liste, nommées — rien n'est caché
}

/** La question posée avant le geste : elle NOMME les deux fiches. */
export function umhaengFrage({ konto, von, ziel, heute = "" }) {
  return {
    titel: tt("Konto umhängen?"),
    text: `${txt(konto && konto.email)}: ${nameDer(von)} → ${nameDer(ziel)}`,
    details: `${tt("Bisherige Personalakte")}: ${nameDer(von)}\n${tt("Neue Personalakte")}: ${nameDer(ziel)}\n`
      + tt("Die Person meldet sich mit demselben Konto an und sieht danach die Daten der neuen Personalakte. Rolle und Rechte bleiben unverändert.")
      + (zielZustand(ziel, heute) === "inaktiv" ? `\n⚠ ${tt("Die neue Personalakte ist deaktiviert.")}` : zielZustand(ziel, heute) === "ausgetreten" ? `\n⚠ ${tt("Die neue Personalakte ist ausgetreten.")}` : ""),
    gefahr: true,
    okLabel: tt("Ja, umhängen"),
  };
}

/** Le geste : confirmation, appel serveur, relecture de la liste. Rend vrai
 *  quand le compte a changé de fiche. */
export async function kontoUmhaengenAusfuehren({ konto, von, ziel, callAdmin, frage, toast, nachher, heute = "" }) {
  if (!konto || !konto.id || !ziel || !txt(ziel.id)) return false;
  if (!await frage(umhaengFrage({ konto, von, ziel, heute }))) return false;
  try {
    const r = await callAdmin({ action: "kontoUmhaengen", userId: konto.id, mitarbeiter_id: txt(ziel.id),
      vorher_mitarbeiter_id: txt(konto.mitarbeiter_id), vorher_name: nameDer(von), ziel_name: nameDer(ziel) });
    toast && toast(r && r.verknuepft === false
      ? `${tt("Konto umgehängt auf")} ${nameDer(ziel)} — ${tt("die Personalakte ist am Server noch nicht angelegt; die Verknüpfung folgt, sobald sie dort ankommt.")}`
      : `${tt("Konto umgehängt auf")} ${nameDer(ziel)}`);
    if (nachher) await Promise.resolve().then(nachher).catch(() => {});   // rev 11.11 : le compte A changé de fiche ; une relecture de la liste en échec ne fait pas dire « nicht umgehängt »
    return true;
  } catch (e) {
    toast && toast((e && e.message) || tt("Das Konto konnte nicht umgehängt werden."), "warn");
    return false;
  }
}

// ---- D1 · décision n°25 (11.11.2026, revue stammdaten) ----
// Une fiche désactivée (`aktiv === false`) ou sortie (`austritt` passé à
// `heute`) RESTE proposée — l'Administrator peut avoir à y rattacher un
// compte (rappel d'un ancien, correction) — mais en fin de liste, nommée,
// et la question le dit. Même règle d'activité que l'alerte des fiches
// incomplètes (ficheLuecken.js#ficheAktiv).
const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** "" (active) · "inaktiv" · "ausgetreten". */
export function zielZustand(m, heute = "") {
  if (!m) return "";
  if (m.aktiv === false) return "inaktiv";
  const aus = txt(m.austritt);
  return ISO.test(aus) && heute && aus < heute ? "ausgetreten" : "";
}
/** Le libellé d'une fiche dans la liste : « Name (inaktiv) », « Name (ausgetreten) ». */
export function zielLabel(m, heute = "") {
  const z = zielZustand(m, heute);
  return z === "inaktiv" ? `${nameDer(m)} (${tt("inaktiv")})` : z === "ausgetreten" ? `${nameDer(m)} (${tt("ausgetreten")})` : nameDer(m);
}
