/**
 * Runs before the page paints: applies a light/dark pick saved by ThemeToggle, so a visitor who chose a theme that
 * differs from their system never sees a flash of the other one. With no pick, globals.css follows the system.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`
