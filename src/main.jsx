// supabase.js d'abord (installe window.storage + le mode Team), puis le verrou d'app.
import "./supabase.js";
import React from "react";
import { createRoot } from "react-dom/client";
import AuthGate from "./AuthGate.jsx";

createRoot(document.getElementById("root")).render(<AuthGate />);
