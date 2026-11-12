// ============================================================
//  21.10.2026 · WORTLAUT 552 — CE QUE LA CARTE DE SCHICHT DIT AU MITARBEITER.
//
//  le propriétaire, mot pour mot : « dans l info du schicht que le mitarbeiter
//  recoit dans son app ..tu dois ajouter le materiel planifier pour le
//  baustelle. ce n est que le Sakra , le SAS , et le Büp qui recoit tout les
//  infos avec les ansprechpartner et tout les autres infos. mais tout les
//  autres fonctions ne recois que sa fonctions dans le baustelle avec juste
//  les noms des collegues ( et leur fnction) biensur en signifiant tjrs qui
//  est le sakra, treffpunkt et materiel du schicht. chaque schichtdoit tjrs
//  souligner qui a la voiture ».
//
//  CE COMPOSANT NE DÉCIDE RIEN. Il peint `schichtModell` (planNachricht.js),
//  le même modèle que le texte WhatsApp et l'image du plan : ce que le modèle
//  a vidé pour une fonction courte (client, contacts, Betra…) n'arrive ici
//  que vide, et rien ne se peint. La règle de qui reçoit quoi vit à UN
//  endroit, `volleSchichtInfo` (funktionen.js).
//
//  CE QU'IL PEINT, dans l'ordre de la carte, sous le Treffpunkt et le Sakra
//  que la carte peint déjà :
//   · pour Sakra, SAS et BÜP seulement : l'adresse, l'Art der Arbeit et les
//     contacts du Zusatz ;
//   · pour tous : l'équipe, chaque nom avec SA fonction, le Sakra marqué ⭐
//     et celui qui a la voiture marqué 🚗 ;
//   · pour tous, TOUJOURS : la ligne du véhicule, soulignée (le jeton lilas
//     de la voiture, celui de « 🚗 Fahrzeug · Start » au-dessus des cartes) ;
//   · pour tous : le matériel planifié de CE jour sur CETTE Baustelle ;
//   · pour tous (A4, le propriétaire 23.10 04 h 43) : la SAP-Nummer et la Share-ID
//     du jour, deux lignes nommées, « — » quand le plan ne les porte pas ;
//   · pour Sakra, SAS et BÜP seulement : Einweisung, Betra, SiPla,
//     Unterlagen, les consignes et les remarques du Kasten.
//  Aucune phrase neuve : chaque libellé est déjà au dictionnaire des cinq
//  langues.
// ============================================================
import { funktionAnzeige } from "../lib/funktionen.js";
import { MaIcon } from "../modules/ma/maPlanSchirm.jsx";   // 03.11. DESIGN PLAN : Strich-Icons statt führender Emoji
import { kontaktText, einweisungText, materialText } from "../lib/planNachricht.js";

const namenListe = (liste) => liste.map((p) => p.name).join(", ");

export default function MaSchichtInfo({ m, tt = (x) => x }) {
  if (!m || m.ausfall) return null;
  const f = m.fahrzeug || { du: false, mit: [], keins: true };
  return (<>
    {m.addr ? <div className="mc-line" data-anker="ma-schicht-adresse"><MaIcon n="karte" />{tt("Adresse")}: <b>{m.addr}</b></div> : null}
    {m.artDerArbeit ? <div className="mc-line"><MaIcon n="doc" />{tt("Art der Arbeit")}: {m.artDerArbeit}</div> : null}
    {/* A4 (le propriétaire 23.10, 04 h 43) : SAP-Nummer et Share-ID pour CHAQUE
        Mitarbeiter, en lecture seule — ce sont les numéros de la SCHICHT, lus
        du jour du Wochenplan (D.sap / D.shareId). 03.11 (Inhaber : « le Share-ID
        et le SAP-Nummer font quoi dans le Konto ? … c'est le SAP-Nummer du
        Schicht ») : une ligne n'apparaît que si le plan porte le numéro ; un
        tiret vide sur chaque carte n'apprenait rien. Jamais inventé (F2). */}
    {m.sap ? <div className="mc-line" data-anker="ma-schicht-sap"><MaIcon n="doc" />{tt("SAP-Nr.")}: <b>{m.sap}</b></div> : null}
    {m.shareId ? <div className="mc-line" data-anker="ma-schicht-share"><MaIcon n="doc" />{tt("Share-ID")}: <b>{m.shareId}</b></div> : null}
    {(m.kontakte || []).map((k, i) => (
      <div key={"k" + i} className="mc-line"><MaIcon n="tel" />{tt(k.art)}: {kontaktText(k)}</div>))}
    {m.team.length > 0 ? (
      <div className="mc-kollegen" data-anker="ma-schicht-team"><MaIcon n="team" />{tt("Team")}:{" "}
        {m.team.map((p, i) => {
          const fn = funktionAnzeige(p.funktion, p.zweitfunktion);
          return (<span key={p.name + i} data-sakra={p.sakra ? "ja" : undefined}
            data-auto={p.auto ? "ja" : undefined}>
            {i ? ", " : ""}{p.auto ? <b>{p.name}</b> : p.name}{p.sakra ? " ⭐" : ""}{p.auto ? " 🚗" : ""}{fn ? ` (${fn})` : ""}
          </span>);
        })}
      </div>) : null}
    <div className={"autochip mc-fahrzeug" + (f.keins ? " keins" : "")} data-anker="ma-schicht-fahrzeug">
      <MaIcon n="auto" />{f.du
        ? <>{tt("Fahrer")}: <b>{tt("Du")}</b>{f.mit.length ? <> · {tt("mit Auto")}: <b>{namenListe(f.mit)}</b></> : null}</>
        : f.mit.length ? <>{tt("Fahrzeug")}: <b>{namenListe(f.mit)}</b></> : tt("Ohne Fahrzeug")}
    </div>
    {/* 21.10.2026 : une ligne par matériel, avec son unité (et ses Box pour un
        ATWS) et le statut du jour posé ou déduit au Schicht-Detail : « Warnkegel
        3 Stück, Vorhaltung (LKW 7) ». */}
    {m.material.length > 0 ? (
      <div className="mc-line mc-material" data-anker="ma-schicht-material"><MaIcon n="weste" />{tt("Material")}:
        {m.material.map((mm, i) => <div key={"m" + i}>• {materialText(mm, tt)}</div>)}
      </div>) : null}
    {m.einweisung ? <div className="mc-line"><MaIcon n="doc" />{tt("Einweisung")}: {einweisungText(m.einweisung)}</div> : null}
    {m.betra ? <div className="mc-line"><MaIcon n="doc" />{tt("Betra")}: {m.betra}</div> : null}
    {m.sipla ? <div className="mc-line"><MaIcon n="doc" />{tt("SiPla")}: {m.sipla}</div> : null}
    {m.unterlagen ? <div className="mc-line"><MaIcon n="doc" />{tt("Unterlagen")}: {m.unterlagen}</div> : null}
    {(m.zusatzHinweise || []).map((h, i) => (
      <div key={"h" + i} className={h.kritisch ? "ma-warn" : "mc-hinweis"}>{h.kritisch ? "⚠️" : "⚑"} {h.text}</div>))}
    {(m.bemerkungen || []).map((b, i) => <div key={"b" + i} className="mc-line"><MaIcon n="doc" />{b}</div>)}
  </>);
}
