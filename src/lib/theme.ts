export type Theme = "scoala" | "classic";
export const THEME_KEY = "facilitation-mixer-theme";

// Runs inline in <head> before paint.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="classic"||t==="scoala")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
