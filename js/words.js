// Үгийн сан: уламжлалт монгол бичгээр (Unicode), кирилл, латин галиг, зураг (emoji), ангилал.
// Монгол бичгийн үсгийг Noto Sans Mongolian фонтоор босоогоор харуулна.
const WORD_CATEGORIES = [
  { key: 'animal', label: 'Мал, амьтан' },
  { key: 'nature', label: 'Байгаль' },
  { key: 'body', label: 'Бие эрхтэн' },
  { key: 'family', label: 'Хүн, гэр бүл' },
  { key: 'school', label: 'Сургууль' },
  { key: 'color', label: 'Өнгө' },
  { key: 'season', label: 'Цаг, улирал' },
  { key: 'clothes', label: 'Хувцас' },
  { key: 'other', label: 'Бусад' },
];

const WORDS = [
  // cyr, mong, latin, emoji, category
  ['морь', 'ᠮᠣᠷᠢ', 'mori', '🐎', 'animal'],
  ['хонь', 'ᠬᠣᠨᠢ', 'qoni', '🐑', 'animal'],
  ['үхэр', 'ᠦᠬᠡᠷ', 'üker', '🐄', 'animal'],
  ['тэмээ', 'ᠲᠡᠮᠡᠭᠡ', 'temege', '🐫', 'animal'],
  ['нохой', 'ᠨᠣᠬᠠᠢ', 'noqai', '🐕', 'animal'],
  ['загас', 'ᠵᠢᠭᠠᠰᠤ', 'jiγasu', '🐟', 'animal'],
  ['шувуу', 'ᠰᠢᠪᠠᠭᠤ', 'sibaγu', '🐦', 'animal'],
  ['мал', 'ᠮᠠᠯ', 'mal', '🐂', 'animal'],
  ['мод', 'ᠮᠣᠳᠤ', 'modu', '🌳', 'nature'],
  ['ус', 'ᠤᠰᠤ', 'usu', '💧', 'nature'],
  ['гал', 'ᠭᠠᠯ', 'γal', '🔥', 'nature'],
  ['нар', 'ᠨᠠᠷᠠ', 'nara', '☀️', 'nature'],
  ['уул', 'ᠠᠭᠤᠯᠠ', 'aγula', '⛰️', 'nature'],
  ['гол', 'ᠭᠣᠣᠯ', 'γool', '🏞️', 'nature'],
  ['цэцэг', 'ᠴᠡᠴᠡᠭ', 'čečeg', '🌸', 'nature'],
  ['цас', 'ᠴᠠᠰᠤ', 'času', '❄️', 'nature'],
  ['од', 'ᠣᠳᠤ', 'odu', '⭐', 'nature'],
  ['гар', 'ᠭᠠᠷ', 'γar', '✋', 'body'],
  ['нүд', 'ᠨᠢᠳᠦ', 'nidü', '👁️', 'body'],
  ['чих', 'ᠴᠢᠬᠢ', 'čiki', '👂', 'body'],
  ['хамар', 'ᠬᠠᠮᠠᠷ', 'qamar', '👃', 'body'],
  ['толгой', 'ᠲᠣᠯᠣᠭᠠᠢ', 'toloγai', '🙂', 'body'],
  ['хүн', 'ᠬᠦᠮᠦᠨ', 'kümün', '🧑', 'family'],
  ['ээж', 'ᠡᠵᠢ', 'eji', '👩', 'family'],
  ['аав', 'ᠠᠪᠤ', 'abu', '👨', 'family'],
  ['найз', 'ᠨᠠᠢᠵᠤ', 'naiju', '🤝', 'family'],
  ['гэр', 'ᠭᠡᠷ', 'ger', '🏠', 'family'],
  ['ном', 'ᠨᠣᠮ', 'nom', '📖', 'school'],
  ['бичиг', 'ᠪᠢᠴᠢᠭ', 'bičig', '✍️', 'school'],
  ['багш', 'ᠪᠠᠭᠰᠢ', 'baγsi', '🧑\u200D🏫', 'school'],
  ['сургууль', 'ᠰᠤᠷᠭᠠᠭᠤᠯᠢ', 'surγaγuli', '🏫', 'school'],
  ['улаан', 'ᠤᠯᠠᠭᠠᠨ', 'ulaγan', '🔴', 'color'],
  ['цагаан', 'ᠴᠠᠭᠠᠨ', 'čaγan', '⚪', 'color'],
  ['ногоон', 'ᠨᠣᠭᠣᠭᠠᠨ', 'noγoγan', '🟢', 'color'],
  ['өдөр', 'ᠡᠳᠦᠷ', 'edür', '🌞', 'season'],
  ['шөнө', 'ᠰᠥᠨᠢ', 'söni', '🌙', 'season'],
  ['өвөл', 'ᠡᠪᠦᠯ', 'ebül', '☃️', 'season'],
  ['зун', 'ᠵᠤᠨ', 'jun', '🌻', 'season'],
  ['хавар', 'ᠬᠠᠪᠤᠷ', 'qabur', '🌱', 'season'],
  ['намар', 'ᠨᠠᠮᠤᠷ', 'namur', '🍂', 'season'],
  ['дээл', 'ᠳᠡᠪᠡᠯ', 'debel', '👘', 'clothes'],
  ['малгай', 'ᠮᠠᠯᠠᠭᠠᠢ', 'malaγai', '🧢', 'clothes'],
  ['гутал', 'ᠭᠣᠲᠤᠯ', 'γutul', '👢', 'clothes'],
  ['хот', 'ᠬᠣᠲᠠ', 'qota', '🏙️', 'other'],
  ['сайн', 'ᠰᠠᠶᠢᠨ', 'sayin', '👍', 'other'],
  ['монгол', 'ᠮᠣᠩᠭᠣᠯ', 'mongγol', '🇲🇳', 'other'],
].map(([cyr, mong, latin, emoji, cat], i) => ({ id: i + 1, cyr, mong, latin, emoji, cat, pieces: splitPieces(mong) }));

// ---- Үгийг флаш картын «үе» (гийгүүлэгч + эгшиг) хэсгүүдэд задлах ----
function splitPieces(word) {
  const VOW = 'ᠠᠡᠢᠣᠤᠥᠦ';
  const chars = [...word];
  const out = [];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (!VOW.includes(c) && i + 1 < chars.length && VOW.includes(chars[i + 1])) {
      out.push(c + chars[i + 1]);
      i++;
    } else out.push(c);
  }
  return out.map((text, i) => {
    const pos = out.length === 1 ? 's' : i === 0 ? 's' : i === out.length - 1 ? 'e' : 'm';
    return { text, pos, card: findCardForPiece(text, pos) };
  });
}

// Хэсэг бүрийг харгалзах флаш карттай холбох
function findCardForPiece(text, pos) {
  const [c, v] = [...text];
  const vcls = (x) => ({ 'ᠠ': 'a', 'ᠡ': 'a', 'ᠢ': 'i', 'ᠣ': 'o', 'ᠤ': 'o', 'ᠥ': 'oe', 'ᠦ': 'oe' })[x];
  const fits = (card, cls) =>
    card.positions.includes(pos) &&
    (card.vclass === cls || (card.vclass === 'ox' && (cls === 'o' || cls === 'oe')));
  if (!v) {
    // ганц эгшиг
    const cls = vcls(c);
    if (!cls) return null; // ганц гийгүүлэгч — картгүй
    if (pos === 's' && c === 'ᠡ') return null; // «Э» эхний хэлбэр картанд байхгүй
    const card = CARDS.find((k) => k.group === 'vowel' && fits(k, cls));
    return card ? card.id : null;
  }
  const cls = vcls(v);
  const GH = {
    'ᠭ': { a: 'Га', e: 'Гэ, Хэ', i: 'Ги, Хи', o: 'Го, Гу', oe: 'Гө, Гү, Хө, Хү' },
    'ᠬ': { a: 'Ха', e: 'Гэ, Хэ', i: 'Ги, Хи', o: 'Хо, Ху', oe: 'Гө, Гү, Хө, Хү' },
  };
  if (GH[c]) {
    const sound = GH[c][v === 'ᠡ' ? 'e' : cls];
    const card = CARDS.find((k) => k.group === 'gh' && k.sound === sound && k.positions.includes(pos));
    return card ? card.id : null;
  }
  const G = { 'ᠮ': 'm', 'ᠨ': 'n', 'ᠯ': 'l', 'ᠷ': 'r', 'ᠶ': 'y', 'ᠪ': 'b', 'ᠳ': 'dt', 'ᠲ': 'dt', 'ᠰ': 's', 'ᠱ': 'sh', 'ᠴ': 'ts', 'ᠵ': 'zj' }[c];
  if (!G) return null;
  if (G === 'dt' && pos === 's') return null; // Д, Т-ийн эхний хэлбэрийн карт байхгүй
  const card = CARDS.find((k) => k.group === G && fits(k, cls));
  return card ? card.id : null;
}

// Хэсгийг байрлалын хэлбэрээр нь харуулах (ZWJ ашиглана)
function pieceForm(text, pos) {
  const Z = '\u200D';
  return pos === 's' ? text + Z : pos === 'm' ? Z + text + Z : Z + text;
}
