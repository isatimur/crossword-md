// The few words the engine prints itself. Built in for ten languages;
// a document can override any of them with "labels".

export const LABEL_KEYS = ['across', 'down', 'answers', 'words'];

const TABLE = {
  en: ['Across', 'Down', 'Answer key', 'Find these words'],
  ru: ['По горизонтали', 'По вертикали', 'Ответы', 'Найдите слова'],
  uk: ['По горизонталі', 'По вертикалі', 'Відповіді', 'Знайдіть слова'],
  de: ['Waagerecht', 'Senkrecht', 'Lösungen', 'Findet diese Wörter'],
  es: ['Horizontales', 'Verticales', 'Soluciones', 'Encuentra estas palabras'],
  fr: ['Horizontalement', 'Verticalement', 'Solutions', 'Trouvez ces mots'],
  pt: ['Horizontais', 'Verticais', 'Soluções', 'Encontre estas palavras'],
  it: ['Orizzontali', 'Verticali', 'Soluzioni', 'Trova queste parole'],
  ar: ['أفقي', 'عمودي', 'الإجابات', 'ابحث عن هذه الكلمات'],
  he: ['אופקי', 'אנכי', 'פתרונות', 'מצאו את המילים'],
};

export const LABEL_LANGS = Object.keys(TABLE);

/** Labels for a language tag, with the document's overrides on top. English is the fallback. */
export function labelsFor(lang = 'en', overrides = {}) {
  const row = TABLE[String(lang).toLowerCase().split('-')[0]] || TABLE.en;
  const out = Object.fromEntries(LABEL_KEYS.map((k, i) => [k, row[i]]));
  for (const k of LABEL_KEYS) if (typeof overrides?.[k] === 'string' && overrides[k].trim()) out[k] = overrides[k].trim();
  return out;
}
