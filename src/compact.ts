// "Compact" = phones (portrait or landscape) and very small windows.
// Must match the mobile media query in styles.css.
const query = window.matchMedia('(max-width: 820px), (max-height: 480px)');

export const isCompact = (): boolean => query.matches;
