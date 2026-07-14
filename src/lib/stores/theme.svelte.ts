// 테마 상태 (B8 §7, B9 §6)
import { browser } from "$app/environment";

type Theme = "light" | "dark";

class ThemeStore {
  current = $state<Theme>("light");

  init() {
    if (!browser) return;
    const saved = localStorage.getItem("theme") as Theme | null;
    this.current =
      saved ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    this.#apply();
  }

  toggle() {
    this.current = this.current === "dark" ? "light" : "dark";
    if (browser) localStorage.setItem("theme", this.current);
    this.#apply();
  }

  #apply() {
    if (browser) document.documentElement.setAttribute("data-theme", this.current);
  }
}

export const theme = new ThemeStore();
