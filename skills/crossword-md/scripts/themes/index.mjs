// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import gazette from './gazette.mjs';
import crayon from './crayon.mjs';
import soiree from './soiree.mjs';
import retro from './retro.mjs';
import minimal from './minimal.mjs';

export const THEMES = Object.fromEntries([gazette, crayon, soiree, retro, minimal].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'gazette';
