// PS-C6 · 1220 — les cas de rendu du banc listen-1220 : mêmes cas pour la base (437ee538df) et pour le code courant.
import { renderToStaticMarkup } from "react-dom/server";
import { bank, QUELLEN_BAUSTELLE, QUELLEN_MITARBEITER, HEUTE } from "./bankdaten.js";
import { lesenInnenBaustelle } from "../../baustelle.js";
import { lesenInnenMitarbeiter } from "../../mitarbeiter.js";

/** Les listes lues (Tagesberichte, LN, Tankanfragen) pour la KW 51 ; le reste de QUELLEN_MITARBEITER est celui du banc existant. */
export const MA_MIT_LISTEN = {
  ...QUELLEN_MITARBEITER,
  tagesberichte: [{ ma: "m1", datum: "2026-12-15", status: "eingereicht" }, { ma: "m2", datum: "2026-12-16", status: "offen" }, { ma: "m1", datum: "2026-12-30", status: "offen" }],
  ln: [{ ma: "m1", datum: "2026-12-14", status: "geprueft" }],
  tankanfragen: [{ ma: "m1", datum: "2026-12-16", status: "abgelehnt", betrag: 87, grund: "Krankheit" }],
};
/** Baustelle sans aucune des listes à plat : tout doit s'écrire « nicht gelesen » (AN). */
export const BAU_OHNE_LISTEN = { baustellen: QUELLEN_BAUSTELLE.baustellen, mitarbeiter: QUELLEN_BAUSTELLE.mitarbeiter, schichten: QUELLEN_BAUSTELLE.schichten };

const sty = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, "");
export function faelle({ Frise, BaustelleAnsicht, MitarbeiterAnsicht }) {
  const B = bank("chefin");
  const r = (el) => sty(renderToStaticMarkup(el));
  const ohne = lesenInnenBaustelle(BAU_OHNE_LISTEN, { profil: "chefin", heute: HEUTE, ziel: "b1" });
  const mit = lesenInnenMitarbeiter(MA_MIT_LISTEN, { profil: "chefin", heute: HEUTE, ma: "m1" });
  const selbst = lesenInnenMitarbeiter(MA_MIT_LISTEN, { profil: "mitarbeiter", heute: HEUTE, selbst: "m1" });
  return {
    frise: r(<Frise innen={B.baustelle} />),
    friseOhneListen: r(<Frise innen={ohne} />),
    baustelleAnsicht: r(<BaustelleAnsicht innen={B.baustelle} />),
    mitarbeiter: r(<MitarbeiterAnsicht innen={B.mitarbeiter} />),
    mitarbeiterListen: r(<MitarbeiterAnsicht innen={mit} />),
    mitarbeiterSelbst: r(<MitarbeiterAnsicht innen={selbst} />),
    mitarbeiterOhneListen: r(<MitarbeiterAnsicht innen={lesenInnenMitarbeiter({ mitarbeiter: QUELLEN_MITARBEITER.mitarbeiter, schichten: QUELLEN_MITARBEITER.schichten }, { profil: "chefin", heute: HEUTE, ma: "m1" })} />),
  };
}
