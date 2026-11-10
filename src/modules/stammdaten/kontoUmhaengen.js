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
export function umhaengZiele(mitarbeiter = [], konten = [], vonId = "") {
  const ks = Array.isArray(konten) ? konten : [];
  const belegt = new Set(ks.map((p) => txt(p && p.mitarbeiter_id)).filter(Boolean));
  const mails = new Set(ks.filter((p) => p && p.role === "mitarbeiter" && !txt(p.mitarbeiter_id))
    .map((p) => txt(p.email).toLowerCase()).filter(Boolean));
  return (Array.isArray(mitarbeiter) ? mitarbeiter : [])
    .filter((m) => m && txt(m.id) && txt(m.id) !== txt(vonId) && !belegt.has(txt(m.id))
      && !(txt(m.email) && mails.has(txt(m.email).toLowerCase())))
    .sort((a, b) => nameDer(a).localeCompare(nameDer(b), "de"));
}

/** La question posée avant le geste : elle NOMME les deux fiches. */
export function umhaengFrage({ konto, von, ziel }) {
  return {
    titel: tt("Konto umhängen?"),
    text: `${txt(konto && konto.email)}: ${nameDer(von)} → ${nameDer(ziel)}`,
    details: `${tt("Bisherige Personalakte")}: ${nameDer(von)}\n${tt("Neue Personalakte")}: ${nameDer(ziel)}\n`
      + tt("Die Person meldet sich mit demselben Konto an und sieht danach die Daten der neuen Personalakte. Rolle und Rechte bleiben unverändert."),
    gefahr: true,
    okLabel: tt("Ja, umhängen"),
  };
}

/** Le geste : confirmation, appel serveur, relecture de la liste. Rend vrai
 *  quand le compte a changé de fiche. */
export async function kontoUmhaengenAusfuehren({ konto, von, ziel, callAdmin, frage, toast, nachher }) {
  if (!konto || !konto.id || !ziel || !txt(ziel.id)) return false;
  if (!await frage(umhaengFrage({ konto, von, ziel }))) return false;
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

