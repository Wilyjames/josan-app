// La question « Welche Rechnungen fehlen? » posée au domaine de Josan, avec un profil qui voit Finanzen.
import { DOMAENEN } from "../../lib/assistent/wissen/gruppe-kaufmaennisch.js";
export async function antworteKaufmaennischTest(welt) {
  const a = DOMAENEN.find((d) => d.id === "kf_rechnungen").leser({ text: "Welche Rechnungen fehlen?", absichten: ["liste"], drole: "chefin", ueberblick: false }, welt);
  return [a.kopf, ...(a.zeilen || []).map((z) => z.text)].join("\n");
}
