// Shared by the themes: the highlight lines on a word search answer key.

/** CSS for the six highlight lines. Colours cycle by word. */
export function highlightCss(id, colors, { opacity = 0.42, width = 0.78, blend = 'multiply' } = {}) {
  const rules = colors.map((c, i) => `.theme-${id} .hl line.hl${i}{stroke:${c}}`);
  for (let i = colors.length; i < 6; i++) rules.push(`.theme-${id} .hl line.hl${i}{stroke:${colors[i % colors.length]}}`);
  rules.push(`.theme-${id} .hl line{stroke-width:${width};opacity:${opacity};mix-blend-mode:${blend}}`);
  return rules.join('\n');
}
