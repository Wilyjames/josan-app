// ============================================================
//  P6 (23.12.2026) — LE MAIL DE CONNEXION N'EST PAS PARTI : l'écran le dit, et propose l'autre chemin.
//  Motifs posés par la porte admin-accounts : mail_versand (SMTP), ms_versand (Microsoft) = pas parti ;
//  mail_unklar = pas de réponse à temps, on ne sait pas. L'autre chemin existe déjà : « Reset » pose un
//  mot de passe que l'Administrator donne à la personne, sans aucun mail.
// ============================================================
import { tt } from "../../i18n.js";

export const mailNichtRaus = (e) => !!e && (e.grund === "mail_versand" || e.grund === "ms_versand");
export const mailUngeklaert = (e) => !!e && e.grund === "mail_unklar";
/** Un envoi raté reste 9 s à l'écran (« err »), pas 7. */
export const versandTon = (e) => (mailNichtRaus(e) || mailUngeklaert(e) ? "err" : "warn");

/** Ce qui a été fait, d'après `delivery` : remis au serveur d'envoi, ou rien envoyé (adresse de test). */
export function einladungSatz(delivery, email) {
  if (delivery === "smtp_accepted") return `Einladung an den E-Mail-Server übergeben: ${email} · Bitte auch den Spam-Ordner prüfen.`;
  if (delivery === "nicht_gesendet_testadresse") return `Konto angelegt, keine E-Mail gesendet (Test-Adresse): ${email}`;
  return `Einladung gesendet an ${email}`;
}

/** Renvoi raté, compte connu, droit de le remettre à zéro (`konto` nul sinon) : la question, puis « Reset ».
 *  @returns {Promise<boolean>} true = la personne a eu sa réponse ici, plus de toast. */
export async function andererWeg({ fehler, konto, email, frage, resetPw }) {
  if (!mailNichtRaus(fehler) || !konto || !konto.id) return false;
  const ja = await frage({ titel: tt("Die E-Mail ging nicht raus"), text: email || "", gefahr: false, ic: "⚠",
    details: tt("Du kannst jetzt selbst ein neues Passwort setzen und es der Person mitteilen. Dafür braucht es keine E-Mail."),
    okLabel: tt("Passwort setzen"), abbrechenLabel: tt("Später") });
  if (ja) await resetPw(konto);
  return true;
}

/** Série : un seul refus peut tenir à une adresse ; deux de suite, c'est l'envoi, et la série s'arrête. */
export function serienWache() {
  let folge = 0;
  return {
    geschafft() { folge = 0; },
    /** @returns {string} la raison courte à montrer pour cette personne */
    gescheitert(e) { folge = mailNichtRaus(e) ? folge + 1 : 0; return mailNichtRaus(e) ? tt("E-Mail ging nicht raus") : (e && e.message) || "?"; },
    aus: () => folge >= 2,
    satz: (rest) => (folge >= 2 ? [`⏸ ${tt("Der E-Mail-Server nimmt gerade nichts an")} — ${rest} ${tt("nicht versucht")}`] : []),
  };
}
