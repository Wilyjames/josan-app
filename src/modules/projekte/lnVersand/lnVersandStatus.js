// OF-2 (M12, 03.12) — l'état d'envoi d'un LN (pur). versand : [{ version, ln_mail_versand: { status } }] ;
// eingang : [{ status }] (retours rattachés à ce LN).
export function lnVersandStatus({ version = 1, freigegeben = false, versand = [], eingang = [] } = {}) {
  if ((eingang || []).some((e) => e && e.status === "bestaetigt")) return { art: "vollstaendig", text: "vollständig" };
  const meine = (versand || []).filter((v) => v && Number(v.version) === Number(version));
  const st = meine.map((v) => (v.ln_mail_versand && v.ln_mail_versand.status) || "laeuft");
  if (st.includes("gesendet")) return { art: "versendet", text: "versendet · wartet auf Unterschrift Bauüberwacher" };
  if (st.includes("fehler")) return { art: "fehler", text: "Versand-Fehler" };
  if (st.includes("laeuft")) return { art: "geplant", text: "wird versendet" };
  return freigegeben ? { art: "geplant", text: "Versand geplant (nächster Termin)" } : { art: "offen", text: "Versand nach Freigabe" };
}

// Même règle que le serveur (ln_mail_lns) : un LN = vorlage « LNW-… », sauf le papier. Tout autre document : pas de badge.
export const istVersandLn = (dok) => !!dok && /^LNW-/.test(String(dok.vorlage || "")) && dok.vorlage !== "LNW-PAPIER";
