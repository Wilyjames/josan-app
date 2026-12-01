// ============================================================
//  MOBIL-B (30.11.2026) — <Hinweis> : L'INFORMATION D'UN `title`, AU DOIGT.
//
//  Un `title` ne vit qu'au survol d'une souris. Sur un iPhone ou un Android,
//  ce qu'il porte n'apparaît jamais : « Hinweis: Zertifikat / Arbeitszeit
//  prüfen » derrière un ⚠, le BÜP-Schein périmé derrière un ⛔, la marge
//  derrière une puce rouge (diagnostic mobile P2-5). Ce composant garde
//  l'élément TEL QUEL (même balise, mêmes classes, même `title` pour la
//  souris et pour le lecteur d'écran, qui en fait la description) et le rend
//  atteignable : `tabIndex`, rôle de bouton, et une bulle légère qui s'ouvre
//  au tap et au focus, se ferme au tap ailleurs, à Échap, au défilement.
//
//  Il n'écrit rien et ne décide rien : il MONTRE un texte que l'écran avait
//  déjà. La règle des événements est dans `hinweisLogik.js` (banc sans DOM),
//  et la bulle est stylée en ligne (aucune feuille de style nouvelle).
//
//  Props : `text` (la bulle ; absent = le `title` ; vide = l'élément d'hier, sans rien de plus),
//  `label` (le nom pour le lecteur d'écran quand l'élément n'est qu'une
//  icône), `as` (la balise, « span » par défaut), et celles de l'élément.
// ============================================================
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { hinweisSchritt, hinweisPlatz } from "./hinweisLogik.js";

const BLASE = {
  position: "fixed", zIndex: 2147483000, boxSizing: "border-box",
  background: "#1E2A3A", color: "#fff", font: "500 13px/1.4 system-ui, -apple-system, sans-serif",
  padding: "8px 10px", borderRadius: 8, boxShadow: "0 6px 20px rgba(19,26,38,.28)",
  whiteSpace: "normal", overflowWrap: "anywhere", textAlign: "left", pointerEvents: "auto",
};

/** La bulle seule, posée sur `document.body` à la place `platz` (hinweisPlatz).
 *  Partagée avec l'hôte des icônes du plan (`HinweisTippHost.jsx`). */
export function HinweisBlase({ id, text, platz }) {
  if (!platz || typeof document === "undefined" || !document.body) return null;
  return createPortal(<span id={id} role="tooltip" data-anker="hinweis.blase" style={{ ...BLASE, ...platz }}>{text}</span>, document.body);
}

export default function Hinweis({ text, label, as: Tag = "span", children, onClick, onKeyDown, onFocus, onBlur, onPointerDown, mausDurch = false, ...rest }) {   // M9 (01.12) : `mausDurch` (ui:fuenf_maengel_1201, posé par l'appelant) — le clic SOURIS traverse (hier : absent)
  const id = "hw-" + useId().replace(/[^A-Za-z0-9_-]/g, "");
  const ref = useRef(null); const zeigerArt = useRef("");   // M9 (01.12) : le pointerType du dernier pointerdown (hier : absent)
  const [z, setZ] = useState({ offen: false, zeiger: false });
  const [platz, setPlatz] = useState(null);
  const schritt = (e) => setZ((alt) => hinweisSchritt(alt, e));
  // Le texte de la bulle : `text`, sinon le `title` de l'élément lui-même — le site garde son `title` mot pour mot.
  if (text == null) text = rest.title;
  const hat = typeof text === "string" ? text.trim() !== "" : text != null && text !== false;

  // La place se mesure à l'ouverture (et après un tour d'écran).
  useEffect(() => {
    if (!z.offen || !ref.current || typeof window === "undefined") return undefined;
    const messen = () => {
      try { setPlatz(hinweisPlatz(ref.current.getBoundingClientRect(), { w: window.innerWidth, h: window.innerHeight }, { w: 300, h: 72 })); }
      catch { setPlatz(null); }
    };
    messen();
    const aussen = (e) => { if (ref.current && !ref.current.contains(e.target)) schritt("aussen"); };
    const taste = (e) => { if (e.key === "Escape") schritt("escape"); };
    const rollen = () => schritt("rollen");
    document.addEventListener("pointerdown", aussen, true);
    document.addEventListener("keydown", taste, true);
    window.addEventListener("scroll", rollen, true);
    window.addEventListener("resize", messen);
    return () => {
      document.removeEventListener("pointerdown", aussen, true);
      document.removeEventListener("keydown", taste, true);
      window.removeEventListener("scroll", rollen, true);
      window.removeEventListener("resize", messen);
    };
  }, [z.offen]);

  if (!hat) return <Tag {...rest} onClick={onClick} onKeyDown={onKeyDown} onFocus={onFocus} onBlur={onBlur} onPointerDown={onPointerDown}>{children}</Tag>;

  const blase = z.offen ? <HinweisBlase id={id} text={text} platz={platz} /> : null;
  return (
    <Tag {...rest} ref={ref} tabIndex={0} role="button" data-hinweis="" aria-expanded={z.offen}
      aria-label={label || rest["aria-label"]} aria-describedby={z.offen ? id : undefined}
      title={rest.title != null ? rest.title : String(text)}
      onPointerDown={(e) => { zeigerArt.current = (e && e.pointerType) || ""; zeigerLoslassen(zeigerArt); schritt("zeiger"); if (onPointerDown) onPointerDown(e); }}   // M9 (01.12) : retient souris/doigt/stylet, oublié après le relâchement où qu'il soit (réserve M3 (3)) (hier : schritt("zeiger") seul)
      onFocus={(e) => { schritt("fokus"); if (onFocus) onFocus(e); }}
      onBlur={(e) => { schritt("blur"); if (onBlur) onBlur(e); }}
      onClick={(e) => {
        if (mausDurch && zeigerArt.current === "mouse") { zeigerArt.current = ""; schritt("aussen"); if (onClick) onClick(e); return; }   // M9 (01.12) : au bureau (souris, clé ui:fuenf_maengel_1201) le clic remonte à la ligne comme avant MOBIL-B, la bulle reste au doigt et au clavier (hier : stopPropagation pour tout pointeur)
        zeigerArt.current = "";   // M9 (01.12) : remis à zéro hors du chemin souris aussi, réserve M3 (3) (hier : seulement dans le chemin souris)
        e.stopPropagation();   // la carte du plan (ou la ligne) sous l'icône ne se choisit pas : le tap est pour l'information
        if (ref.current && e.target && !ref.current.contains(e.target)) return;   // un tap SUR la bulle (portail) a déjà fermé
        schritt("klick"); if (onClick) onClick(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); schritt("taste"); }
        else if (e.key === "Escape" && z.offen) { e.stopPropagation(); schritt("escape"); }
        if (onKeyDown) onKeyDown(e);
      }}>
      {children}{blase}
    </Tag>
  );
}

// M9 (01.12) : réserve M3 (3) — le pointerType ne vaut que pour le clic de CE geste. Après le pointerup (ou pointercancel),
// où qu'il ait lieu, il est oublié au tour suivant (le click, s'il vient, part dans le même tour) : un clic sans pointeur
// (lecteur d'écran, click() du code) ne passe plus pour un clic souris. (hier : absent)
function zeigerLoslassen(zeigerArt) {
  if (typeof document === "undefined") return;
  const los = () => {
    document.removeEventListener("pointerup", los, true); document.removeEventListener("pointercancel", los, true);
    setTimeout(() => { zeigerArt.current = ""; }, 0);
  };
  document.addEventListener("pointerup", los, true); document.addEventListener("pointercancel", los, true);
}
