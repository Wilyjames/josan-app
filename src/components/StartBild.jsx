// 24.12.2026 — UN SEUL ÉCRAN DE DÉMARRAGE, du premier trait jusqu'à l'app. Avant : le logo (index.html), puis un mot seul (« Profil wird geladen … »), puis une page
// blanche sans style (le gabarit de faul(), avant la feuille de l'app), puis de nouveau le logo (App.jsx, bootBild). Ici la même image tout du long, clair et sombre.
// 25.12 : tailles et hauteurs de ligne écrites en clair, égales à index.html : les échelles --fs changent quand la feuille de l'app arrive, et le logo sautait d'un pixel.
// Ses règles vivent ici : la feuille de l'app n'est pas encore là. La classe `boot` : les gardes qui attendent la fin du démarrage la connaissent déjà.
import { useEffect } from "react";
import LinienLogo from "./LinienLogo.jsx";
import { tt } from "../i18n.js"; import { startLaeuft } from "../lib/startFrist1225.js";

const CSS = `
.startbild{min-height:100vh;min-height:100svh;display:flex;align-items:center;justify-content:center;font-family:var(--jf);box-sizing:border-box;
 background:#0C1826 radial-gradient(1100px 560px at 50% -12%,#17253C 0%,#0C1826 56%,#070E17 100%);color:#9AA6B5}
.startbild-c{display:flex;flex-direction:column;align-items:center;gap:18px;max-width:100%;padding:0 12px;box-sizing:border-box;text-align:center}
.startbild-logo{display:block;filter:drop-shadow(0 12px 26px rgba(0,0,0,.55))}
.startbild-mark{display:flex;flex-direction:column;align-items:center;gap:4px}
.startbild-mark b{color:#EFE6CE;font-weight:900;font-size:1.4375rem;line-height:28px;letter-spacing:6px;padding-left:6px}
.startbild-mark i{color:#C29A4B;font-style:normal;font-weight:800;font-size:.6875rem;line-height:14px;letter-spacing:9px}
.startbild-bar{width:158px;height:3px;border-radius:3px;background:rgba(194,154,75,.16);overflow:hidden}
.startbild-bar span{display:block;height:100%;width:42%;border-radius:3px;background:linear-gradient(90deg,transparent,#C29A4B,#EAD9AE,transparent);animation:b0slide 1.25s ease-in-out infinite}
.startbild-sub{font-size:.75rem;line-height:16px;letter-spacing:2.5px;text-transform:uppercase}
@media (prefers-reduced-motion:reduce){.startbild-bar span{animation:none;width:100%}}`;

// 25.12.2026 (Ordre du Chef) : toujours le même mot, « wird geladen » ; ni étape, ni bandeau, ni liste.
// `app` : l'app elle-même attend ses données (lib/startWache.js la distingue du code encore en route).
export default function StartBild({ app = false }) {
  useEffect(() => { document.documentElement.setAttribute("data-startbild", ""); }, []);   // l'écran de l'app reprend l'image telle quelle : son fondu d'entrée l'éteindrait un instant (la règle est dans index.html : elle survit à cet écran)
  useEffect(() => (app ? startLaeuft() : undefined), [app]);   // 25.12 : réseau très lent, l'app s'ouvre avec ses copies
  return (
    <div className="boot startbild" aria-busy="true" data-boot={app ? "app" : undefined}><style>{CSS}</style>
      <div className="startbild-c">
        <LinienLogo farbe="gold" breite={200} className="startbild-logo" />
        <div className="startbild-mark"><b>JOSAN</b><i>COCKPIT</i></div>
        <div className="startbild-bar"><span /></div>
        <div className="startbild-sub">{tt("wird geladen")}</div>
      </div>
    </div>
  );
}
