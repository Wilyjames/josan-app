// ============================================================
//  27.10.2026 · r33 — LA CLÉ D'ACCÈS D'UN MITARBEITER (Stammdaten › Konto).
//
//  Deux sorties d'écran sans issue, toutes deux au moment où l'invitation
//  « n'arrive pas » :
//   ① L'ADRESSE CORRIGÉE. Une invitation part à une adresse mal tapée, la
//     Verwaltung corrige l'e-mail de la fiche. Le compte invité reste lié à
//     la fiche (`mitarbeiter_id`) avec l'ANCIENNE adresse : l'écran montrait
//     « ⏳ Eingel. » + « Erneut senden », et le renvoi partait à la NOUVELLE
//     adresse, où le serveur ne connaît aucun compte (« Kein Konto zu dieser
//     E-Mail — bitte normal einladen »). Mais « Einladen » n'était plus
//     proposé. Aucun chemin, sauf supprimer le compte — ce que la
//     Verwaltung ne peut pas.
//   ② LA MÊME ADRESSE SUR DEUX FICHES (la fiche créée deux fois). Un compte
//     n'appartient qu'à une fiche : la seconde proposait « Einladen », le
//     serveur répondait 409 « lässt sich erneut senden », et rien ne se
//     renvoyait. L'écran nomme désormais l'autre fiche AVANT le clic.
// ============================================================
export const mailSchluessel = (e) => String(e || "").trim().normalize("NFKC").toLowerCase();

/** Deux adresses désignent-elles la même boîte (casse et espaces ignorés) ? */
export function mailGleich(a, b) {
  const x = mailSchluessel(a);
  return !!x && x === mailSchluessel(b);
}

/** L'AUTRE fiche qui porte la même adresse que `m`, ou null. */
export function mailAndererTraeger(m, alle) {
  if (!m || !mailSchluessel(m.email)) return null;
  return (alle || []).find((x) => x && x !== m && x.id !== m.id && mailGleich(x.email, m.email)) || null;
}

/** Parmi les comptes déjà rattachés à une fiche, celui de son adresse
 *  ACTUELLE d'abord — après une correction, deux comptes peuvent porter le
 *  même `mitarbeiter_id` jusqu'à ce que le serveur retire l'ancien. */
export function kontoDerAdresse(kandidaten, m) {
  const l = kandidaten || [];
  return l.find((p) => p && mailGleich(p.email, m && m.email)) || l[0];
}

/** ① : un compte JAMAIS confirmé dont l'adresse n'est plus celle de la
 *  fiche. On ne le relance pas (le lien partirait dans le vide) — on invite
 *  la nouvelle adresse. Un compte confirmé garde son adresse de connexion. */
export function einladungAnAlteAdresse(acc, m) {
  return !!(acc && !acc.confirmed && acc.aktiv !== false && mailSchluessel(acc.email)
    && mailSchluessel(m && m.email) && !mailGleich(acc.email, m.email));
}

// ============================================================
//  29.10.2026 · K4-BUERO-NAME — DAS EINLADUNGS-PANEL HÄNGT NICHT MEHR.
//  Antwortete `admin-accounts` nicht, blieb « Einladen » unbegrenzt auf « … »
//  (und die Kontenliste auf « Wird geladen … ») : keine Meldung, kein Knopf.
//  Die Frist lehnt nach EINLADUNG_FRIST_MS ab — mit `frist: true`, damit das
//  Panel die Kontenliste neu liest : ist das Konto doch entstanden, zeigt die
//  Zeile « ⏳ Eingel. » statt einer zweiten Einladung.
// ============================================================
export const EINLADUNG_FRIST_MS = 30000;
export const EINLADUNG_FRIST_TEXT = "Keine Antwort vom Konten-Server in 30 s — die Einladung ist vielleicht trotzdem angekommen. Die Kontenliste wird neu geladen: bitte den Status prüfen, bevor erneut eingeladen wird.";
export function adminMitFrist(p, ms = EINLADUNG_FRIST_MS, text = EINLADUNG_FRIST_TEXT) {
  let t;
  const frist = new Promise((_, nein) => { t = setTimeout(() => { const e = new Error(text); e.frist = true; nein(e); }, ms); });
  return Promise.race([Promise.resolve(p), frist]).finally(() => clearTimeout(t));
}
