// S5, 24.12.2026 — die zweite Taste einer Sache : Josan fragt die Person, oder gibt die Sache weiter (siehe JosanTat.jsx).
import { tt } from "../../../i18n.js";
import BitteKarte from "../../planenSmart/gemeinsam/BitteKarte.jsx";
import RelaisKnopf from "../../planenSmart/gemeinsam/RelaisKnopf.jsx";
import { anfragenLesen, einspringen, leuteLesen, mitNummer, ohneZugangMerken } from "../josanTat.js";
import "./josanTat.css";

export default function JosanTatKarte({ t, akteur, klasse = "pa2-btn", lesen = leuteLesen, anfragen = anfragenLesen, stellen = undefined }) {
  if (!t || !akteur) return null;
  return (
    <div className="jd-tat" data-anker="josan-tat" data-art={t.art} role="group" aria-label={tt("Josan macht es")}>
      {t.art === "bitte" ? <BitteKarte art={t.frage.art} personen={t.frage.personen} holen={(p) => (t.frage.art === "einspringen" ? einspringen(p, lesen, anfragen) : mitNummer(p, lesen))} klasse={klasse} nachher={(r) => ohneZugangMerken(r.ohneKonto)} {...(stellen ? { stellen } : {})} />
        : <RelaisKnopf an={t.an} relais={{ profil: akteur.drole, akteur: { name: akteur.name || akteur.rolle || "", rolle: akteur.drole } }} frage={t.frage} fakten={t.fakten} klasse={klasse} />}
    </div>
  );
}
