import { WIANJANA_DATA } from "../data/wianjanaData.js";
const MAX_SYLLABLES = 3;
const UNICODE_SUARA = {
  ulu: "\u1B36", // ᬶ
  suku: "\u1B38", // ᬸ
  taleng: "\u1B3E", // ᬾ
  talengTedong: "\u1B40", // ᭀ
  pepet: "\u1B42" // ᭂ
};
const UNICODE_SPECIAL = {
  raRepa: "\u1B0B", // ᬋ
  laLenga: "\u1B0D", // ᬍ
  guwungMacelek: "\u1B3A", // ᬺ
  gantunganLaLenga: "\u1B3C" // ᬼ
};
const UNICODE_TENGENAN = {
  cecek: "\u1B02", // ᬂ
  surang: "\u1B03", // ᬃ
  bisah: "\u1B04", // ᬄ
  adegAdeg: "\u1B44" // ᭄
};
const SUARA_OPTIONS = [
  {
    id: "a",
    name: "Lagna (Polos)",
    vowel: "a",
    analogyId: "seperti 'a' pada mata",
    analogyEn: "like 'a' in palm",
    glyph: "",
    iconKey: "polos"
  },
  {
    id: "i",
    name: "Ulu",
    vowel: "i",
    analogyId: "seperti 'i' pada padi",
    analogyEn: "like 'ee' in see",
    glyph: UNICODE_SUARA.ulu,
    iconKey: "ulu"
  },
  {
    id: "u",
    name: "Suku",
    vowel: "u",
    analogyId: "seperti 'u' pada guru",
    analogyEn: "like 'oo' in moon",
    glyph: UNICODE_SUARA.suku,
    iconKey: "suku"
  },
  {
    id: "e_taleng",
    name: "Taleng",
    vowel: "\xE9",
    analogyId: "seperti '\xE9' pada sat\xE9",
    analogyEn: "like '\xE9' in caf\xE9",
    glyph: UNICODE_SUARA.taleng,
    iconKey: "taleng"
  },
  {
    id: "o",
    name: "Taleng Tedong",
    vowel: "o",
    analogyId: "seperti 'o' pada kopi",
    analogyEn: "like 'o' in coffee",
    glyph: UNICODE_SUARA.talengTedong,
    iconKey: "taleng_tedong"
  },
  {
    id: "e_pepet",
    name: "Pepet",
    vowel: "e",
    analogyId: "seperti 'e' pada peta",
    analogyEn: "like 'a' in about",
    glyph: UNICODE_SUARA.pepet,
    iconKey: "pepet"
  }
];
const TENGENAN_OPTIONS = [
  {
    id: "none",
    name: "Tanpa Tengenan",
    coda: "\u2014",
    positionId: "Suku kata terbuka",
    positionEn: "Open syllable",
    glyph: "",
    iconKey: "none",
    endOnly: false
  },
  {
    id: "r",
    name: "Surang",
    coda: "-r",
    positionId: "Tengah & Akhir",
    positionEn: "Mid & End",
    glyph: UNICODE_TENGENAN.surang,
    iconKey: "surang",
    endOnly: false
  },
  {
    id: "ng",
    name: "Cecek",
    coda: "-ng",
    positionId: "Akhir Kata",
    positionEn: "End Only",
    glyph: UNICODE_TENGENAN.cecek,
    iconKey: "cecek",
    endOnly: true
  },
  {
    id: "h",
    name: "Bisah",
    coda: "-h",
    positionId: "Akhir Kata",
    positionEn: "End Only",
    glyph: UNICODE_TENGENAN.bisah,
    iconKey: "bisah",
    endOnly: true
  },
  {
    id: "adeg",
    name: "Adeg-adeg",
    coda: "mati",
    positionId: "Akhir Kata",
    positionEn: "End Only",
    glyph: UNICODE_TENGENAN.adegAdeg,
    iconKey: "adeg_adeg",
    endOnly: true
  }
];
const LAB_PRESETS = [
  {
    id: "bali",
    label: "Bali",
    meaningId: "Pulau Bali",
    meaningEn: "Bali island",
    syllables: [
      { wianjanaId: "ba", suaraId: "a", tengenanId: "none" },
      { wianjanaId: "la", suaraId: "i", tengenanId: "none" }
    ]
  },
  {
    id: "kopi",
    label: "Kopi",
    meaningId: "Minuman kopi (U+1B40)",
    meaningEn: "Coffee (single U+1B40)",
    syllables: [
      { wianjanaId: "ka", suaraId: "o", tengenanId: "none" },
      { wianjanaId: "pa", suaraId: "i", tengenanId: "none" }
    ]
  },
  {
    id: "pasar",
    label: "Pasar",
    meaningId: "Pasar (surang -r)",
    meaningEn: "Market (surang -r)",
    syllables: [
      { wianjanaId: "pa", suaraId: "a", tengenanId: "none" },
      { wianjanaId: "sa", suaraId: "a", tengenanId: "r" }
    ]
  },
  {
    id: "rega",
    label: "Rega",
    meaningId: "Harga (Ra Repa \u1B0B)",
    meaningEn: "Price (Ra Repa \u1B0B)",
    syllables: [
      { wianjanaId: "ra", suaraId: "e_pepet", tengenanId: "none" },
      { wianjanaId: "ga", suaraId: "a", tengenanId: "none" }
    ]
  },
  {
    id: "sawah",
    label: "Sawah",
    meaningId: "Sawah (bisah -h)",
    meaningEn: "Rice field (bisah -h)",
    syllables: [
      { wianjanaId: "sa", suaraId: "a", tengenanId: "none" },
      { wianjanaId: "wa", suaraId: "a", tengenanId: "h" }
    ]
  },
  {
    id: "biu",
    label: "Biu",
    meaningId: "Pisang (sisipan ya)",
    meaningEn: "Banana (ya-glide)",
    syllables: [
      { wianjanaId: "ba", suaraId: "i", tengenanId: "none" },
      { wianjanaId: "ya", suaraId: "u", tengenanId: "none" }
    ]
  }
];
function getWianjana(id) {
  return WIANJANA_DATA.find((c) => c.id === id) ?? WIANJANA_DATA[0];
}
function getConsonantRoot(id) {
  if (id === "ha") return "h";
  if (id.endsWith("a")) return id.slice(0, -1);
  return id;
}
function isEndOnlyTengenan(tengenanId) {
  return tengenanId === "ng" || tengenanId === "h" || tengenanId === "adeg";
}
function getVowelChar(suaraId) {
  if (suaraId === "i") return "i";
  if (suaraId === "u") return "u";
  if (suaraId === "e_taleng") return "\xE9";
  if (suaraId === "o") return "o";
  if (suaraId === "e_pepet") return "e";
  return "a";
}
function getSuaraGlyph(suaraId) {
  if (suaraId === "i") return UNICODE_SUARA.ulu;
  if (suaraId === "u") return UNICODE_SUARA.suku;
  if (suaraId === "e_taleng") return UNICODE_SUARA.taleng;
  if (suaraId === "o") return UNICODE_SUARA.talengTedong;
  if (suaraId === "e_pepet") return UNICODE_SUARA.pepet;
  return "";
}
function canAddSyllable(syllables) {
  if (syllables.length >= MAX_SYLLABLES) {
    return {
      allowed: false,
      reasonId: `Maksimal ${MAX_SYLLABLES} suku kata pada mode latihan dasar agar bentuk tetap rapi.`,
      reasonEn: `Maximum of ${MAX_SYLLABLES} syllables in basic practice mode to keep words clear.`
    };
  }
  const last = syllables[syllables.length - 1];
  if (last && isEndOnlyTengenan(last.tengenanId)) {
    const label = last.tengenanId === "ng" ? "cecek (\u1B02, -ng)" : last.tengenanId === "h" ? "bisah (\u1B04, -h)" : "adeg-adeg (\u1B44)";
    return {
      allowed: false,
      reasonId: `Pada aturan dasar (tanpa gantungan), ${label} khusus untuk akhir kata. Ubah tengenan suku kata terakhir ke "Tanpa Tengenan" atau "Surang (-r)" untuk menambah suku kata baru.`,
      reasonEn: `In basic rules (without conjuncts), ${label} is reserved for word endings. Switch the last syllable's coda to "None" or "Surang (-r)" before adding another syllable.`
    };
  }
  return { allowed: true };
}
function updateSyllable(syllables, index, patch) {
  const current = syllables[index];
  if (!current) return { next: syllables, notice: null };
  const isLast = index === syllables.length - 1;
  let notice = null;
  const updated = { ...current, ...patch };
  if (patch.tengenanId && isEndOnlyTengenan(patch.tengenanId) && !isLast) {
    return {
      next: syllables,
      notice: {
        id: "tengenan_end_only",
        titleId: "Tanda Khusus Akhir Kata",
        titleEn: "Word-Final Sign Only",
        messageId: "Pada aturan dasar (tanpa gantungan), cecek (\u1B02), bisah (\u1B04), dan adeg-adeg (\u1B44) hanya boleh dipasang pada suku kata terakhir. Di posisi tengah kata, hanya surang (\u1B03, -r) yang dapat dipakai.",
        messageEn: "Under basic rules (without conjuncts), cecek (\u1B02), bisah (\u1B04), and adeg-adeg (\u1B44) are permitted only on the final syllable. Mid-word, only surang (\u1B03, -r) is allowed.",
        tone: "rule"
      }
    };
  }
  if (updated.tengenanId === "adeg" && updated.suaraId !== "a") {
    updated.suaraId = "a";
    notice = {
      id: "adeg_no_vowel",
      titleId: "Adeg-adeg Tidak Menerima Vokal",
      titleEn: "Adeg-adeg Clears Vowel Signs",
      messageId: "Konsonan mati ber-adeg-adeg (\u1B44) sudah tidak memiliki vokal, sehingga pengangge suara otomatis dikembalikan ke polos.",
      messageEn: "A consonant muted with adeg-adeg (\u1B44) carries no vowel, so its vowel modifier is automatically reset to unmarked.",
      tone: "rule"
    };
  }
  if (!notice && updated.tengenanId === "adeg" && (updated.wianjanaId === "nga" || updated.wianjanaId === "ra" || updated.wianjanaId === "ha")) {
    const rec = updated.wianjanaId === "nga" ? "cecek (\u1B02)" : updated.wianjanaId === "ra" ? "surang (\u1B03)" : "bisah (\u1B04)";
    notice = {
      id: "prefer_special_tengenan",
      titleId: "Gunakan Tanda Tengenan Khusus",
      titleEn: "Use Dedicated Coda Sign",
      messageId: `Untuk bunyi mati akhir tersebut, aturan Pasang Aksara memakai ${rec} \u2014 bukan huruf dasar + adeg-adeg (\u1B44).`,
      messageEn: `For that closing sound, Balinese Pasang Aksara requires ${rec} instead of a base consonant + adeg-adeg (\u1B44).`,
      tone: "tip"
    };
  }
  const next = syllables.map((item, i) => i === index ? updated : item);
  return { next, notice };
}
function composeWord(syllables) {
  const safeSyllables = syllables.slice(0, MAX_SYLLABLES);
  const rulesMap = /* @__PURE__ */ new Map();
  const breakdowns = [];
  const latinParts = [];
  const analogyIdParts = [];
  const analogyEnParts = [];
  safeSyllables.forEach((raw, index) => {
    const w = getWianjana(raw.wianjanaId);
    const isLast = index === safeSyllables.length - 1;
    const effectiveTengenan = !isLast && isEndOnlyTengenan(raw.tengenanId) ? "none" : raw.tengenanId;
    const effectiveSuara = effectiveTengenan === "adeg" ? "a" : raw.suaraId;
    const root = getConsonantRoot(w.id);
    const baseRootLatin = index === 0 && w.id === "ha" ? "" : root;
    let resultGlyph;
    let resultLatin;
    let vowelGlyph = "";
    let vowelLabel;
    let usedSpecialSubstitute = false;
    if (effectiveTengenan === "adeg") {
      if (raw.suaraId !== "a") {
        rulesMap.set("adeg_no_vowel", {
          id: "adeg_no_vowel",
          titleId: "Adeg-adeg Tidak Menerima Vokal",
          titleEn: "Adeg-adeg Clears Vowel Signs",
          messageId: "Konsonan mati ber-adeg-adeg (\u1B44) tidak boleh dipasangi pengangge suara, sehingga vokal otomatis kembali ke polos.",
          messageEn: "A consonant closed with adeg-adeg (\u1B44) cannot hold a vowel sign, so the vowel resets to unmarked.",
          tone: "rule"
        });
      }
      resultGlyph = `${w.glyph}${UNICODE_TENGENAN.adegAdeg}`;
      resultLatin = root;
      vowelLabel = "mati";
      if (w.id === "nga" || w.id === "ra" || w.id === "ha") {
        rulesMap.set("prefer_special_tengenan", {
          id: "prefer_special_tengenan",
          titleId: "Gunakan Tengenan Khusus",
          titleEn: "Use Dedicated Coda Sign",
          messageId: "Untuk bunyi akhir -ng, -r, dan -h gunakan cecek (\u1B02), surang (\u1B03), atau bisah (\u1B04) alih-alih adeg-adeg (\u1B44).",
          messageEn: "For closing -ng, -r, and -h, use cecek (\u1B02), surang (\u1B03), or bisah (\u1B04) instead of adeg-adeg (\u1B44).",
          tone: "tip"
        });
      }
    } else if (w.id === "ra" && effectiveSuara === "e_pepet") {
      usedSpecialSubstitute = true;
      vowelGlyph = UNICODE_SUARA.pepet;
      vowelLabel = "pepet \u2192 \u1B0B";
      resultGlyph = UNICODE_SPECIAL.raRepa;
      resultLatin = "re";
      rulesMap.set("ra_repa", {
        id: "ra_repa",
        titleId: "Substitusi Wajib: Ra Repa (\u1B0B)",
        titleEn: "Mandatory Substitute: Ra Repa (\u1B0B)",
        messageId: "Huruf \u1B2D (ra) tidak boleh diberi pepet (\u1B42), sehingga otomatis diganti dengan huruf khusus Ra Repa (\u1B0B).",
        messageEn: "The letter \u1B2D (ra) may never wear pepet (\u1B42), so it automatically becomes Ra Repa (\u1B0B).",
        tone: "rule"
      });
    } else if (w.id === "la" && effectiveSuara === "e_pepet") {
      usedSpecialSubstitute = true;
      vowelGlyph = UNICODE_SUARA.pepet;
      vowelLabel = "pepet \u2192 \u1B0D";
      resultGlyph = UNICODE_SPECIAL.laLenga;
      resultLatin = "le";
      rulesMap.set("la_lenga", {
        id: "la_lenga",
        titleId: "Substitusi Wajib: La Lenga (\u1B0D)",
        titleEn: "Mandatory Substitute: La Lenga (\u1B0D)",
        messageId: "Huruf \u1B2E (la) tidak boleh diberi pepet (\u1B42), sehingga otomatis diganti dengan huruf khusus La Lenga (\u1B0D).",
        messageEn: "The letter \u1B2E (la) may never wear pepet (\u1B42), so it automatically becomes La Lenga (\u1B0D).",
        tone: "rule"
      });
    } else {
      vowelGlyph = getSuaraGlyph(effectiveSuara);
      const vowelChar = getVowelChar(effectiveSuara);
      vowelLabel = effectiveSuara === "a" ? "polos (a)" : vowelChar;
      resultGlyph = `${w.glyph}${vowelGlyph}`;
      resultLatin = `${baseRootLatin}${vowelChar}`;
      if (effectiveSuara === "o") {
        rulesMap.set("taleng_tedong_single", {
          id: "taleng_tedong_single",
          titleId: "Taleng Tedong Satu Kode (U+1B40)",
          titleEn: "Single-Codepoint Taleng Tedong (U+1B40)",
          messageId: "Bunyi 'o' memakai satu kode Unicode standar \u1B40 (U+1B40) agar tampilan akurat di seluruh peramban.",
          messageEn: "The 'o' sound uses the single Unicode standard codepoint \u1B40 (U+1B40) for reliable rendering across browsers.",
          tone: "tip"
        });
      }
    }
    let tengenanGlyph = "";
    let tengenanLabel = "";
    if (effectiveTengenan === "r") {
      tengenanGlyph = UNICODE_TENGENAN.surang;
      tengenanLabel = "surang (-r)";
      resultGlyph = `${resultGlyph}${tengenanGlyph}`;
      resultLatin = `${resultLatin}r`;
    } else if (effectiveTengenan === "ng") {
      tengenanGlyph = UNICODE_TENGENAN.cecek;
      tengenanLabel = "cecek (-ng)";
      resultGlyph = `${resultGlyph}${tengenanGlyph}`;
      resultLatin = `${resultLatin}ng`;
    } else if (effectiveTengenan === "h") {
      tengenanGlyph = UNICODE_TENGENAN.bisah;
      tengenanLabel = "bisah (-h)";
      resultGlyph = `${resultGlyph}${tengenanGlyph}`;
      resultLatin = `${resultLatin}h`;
    } else if (effectiveTengenan === "adeg") {
      tengenanGlyph = UNICODE_TENGENAN.adegAdeg;
      tengenanLabel = "adeg-adeg";
    }
    breakdowns.push({
      index,
      baseGlyph: w.glyph,
      baseLatin: w.id === "ha" ? "ha/a" : w.id,
      vowelGlyph,
      vowelLabel,
      tengenanGlyph,
      tengenanLabel,
      resultGlyph,
      resultLatin,
      usedSpecialSubstitute
    });
    latinParts.push(resultLatin);
    const suaraMeta = SUARA_OPTIONS.find((s) => s.id === effectiveSuara);
    if (effectiveTengenan === "adeg") {
      analogyIdParts.push(`${resultLatin} mati`);
      analogyEnParts.push(`silent ${resultLatin}`);
    } else if (effectiveSuara === "e_taleng" || effectiveSuara === "e_pepet") {
      analogyIdParts.push(
        effectiveSuara === "e_taleng" ? `'\xE9' seperti sat\xE9` : `'e' seperti peta`
      );
      analogyEnParts.push(
        effectiveSuara === "e_taleng" ? `'\xE9' as in caf\xE9` : `'e' as in about`
      );
    } else if (suaraMeta) {
      analogyIdParts.push(`${resultLatin} (${suaraMeta.vowel})`);
      analogyEnParts.push(`${resultLatin} (${suaraMeta.vowel})`);
    }
  });
  const joinedLatin = latinParts.join("");
  const formattedLatin = joinedLatin.length > 0 ? joinedLatin.charAt(0).toUpperCase() + joinedLatin.slice(1) : "";
  return {
    balineseText: breakdowns.map((b) => b.resultGlyph).join(""),
    latinText: formattedLatin,
    breakdowns,
    phoneticGuide: {
      id: analogyIdParts.length > 0 ? `Suku kata: ${latinParts.join(" \xB7 ")} \u2014 ${analogyIdParts.join(", ")}` : "",
      en: analogyEnParts.length > 0 ? `Syllables: ${latinParts.join(" \xB7 ")} \u2014 ${analogyEnParts.join(", ")}` : ""
    },
    activeRules: Array.from(rulesMap.values())
  };
}
const MAX_TRANSLITERATION_LENGTH = 28;
const SINGLE_CONSONANT_TO_ID = {
  h: "ha",
  n: "na",
  c: "ca",
  r: "ra",
  k: "ka",
  d: "da",
  t: "ta",
  s: "sa",
  w: "wa",
  l: "la",
  m: "ma",
  g: "ga",
  b: "ba",
  p: "pa",
  j: "ja",
  y: "ya"
};
const WIANJANA_GLYPH_BY_ID = Object.fromEntries(
  WIANJANA_DATA.map((item) => [item.id, item.glyph])
);
function isAsciiVowel(ch) {
  return ch === "a" || ch === "i" || ch === "u" || ch === "e" || ch === "\xE9" || ch === "\xE8" || ch === "o";
}
function normalizeWordChars(rawWord) {
  let adapted = false;
  let out = "";
  for (const ch of rawWord) {
    if (ch === "f" || ch === "v") {
      out += "p";
      adapted = true;
    } else if (ch === "z") {
      out += "j";
      adapted = true;
    } else if (ch === "q") {
      out += "k";
      adapted = true;
    } else if (ch === "x") {
      out += "ks";
      adapted = true;
    } else if (isAsciiVowel(ch) || ch in SINGLE_CONSONANT_TO_ID) {
      out += ch;
    }
  }
  return { normalized: out, adapted };
}
function getConjunctLabel(wianjanaId) {
  if (wianjanaId === "ra") return "guwung (-r-)";
  if (wianjanaId === "ya") return "nania (-y-)";
  if (wianjanaId === "wa") return "suku kembung (-w-)";
  if (wianjanaId === "pa") return "gempelan pa";
  if (wianjanaId === "sa") return "gempelan sa";
  return `gantungan ${wianjanaId}`;
}
function transliterateWord(word) {
  const tokens = [];
  const notesId = /* @__PURE__ */ new Set();
  const notesEn = /* @__PURE__ */ new Set();
  let i = 0;
  const isVowelAt = (idx) => isAsciiVowel(word[idx]);
  while (i < word.length) {
    if (isVowelAt(i)) {
      const v = word[i];
      const prevChar = i > 0 ? word[i - 1] : void 0;
      let glyphBase = WIANJANA_GLYPH_BY_ID.ha;
      let carrierId = "ha penopang";
      let carrierEn = "ha carrier";
      if (prevChar === "i") {
        glyphBase = WIANJANA_GLYPH_BY_ID.ya;
        carrierId = "sisipan ya";
        carrierEn = "ya-glide";
        notesId.add("Pertemuan vokal setelah 'i' disisipi aksara ya (\u1B2C) agar tanda vokal tidak menumpuk.");
        notesEn.add("Vowels following 'i' insert ya (\u1B2C) so vowel signs never stack.");
      } else if (prevChar === "u") {
        glyphBase = WIANJANA_GLYPH_BY_ID.wa;
        carrierId = "sisipan wa";
        carrierEn = "wa-glide";
        notesId.add("Pertemuan vokal setelah 'u' disisipi aksara wa (\u1B2F) agar tanda vokal tidak menumpuk.");
        notesEn.add("Vowels following 'u' insert wa (\u1B2F) so vowel signs never stack.");
      }
      const carrierPrefix = prevChar === "i" ? "ya" : prevChar === "u" ? "wa" : "ha";
      let suaraGlyph = "";
      let ruleId = carrierId;
      let ruleEn = carrierEn;
      if (v === "i") {
        suaraGlyph = UNICODE_SUARA.ulu;
        ruleId = `${carrierPrefix} + ulu`;
        ruleEn = `${carrierPrefix} + ulu`;
      } else if (v === "u") {
        suaraGlyph = UNICODE_SUARA.suku;
        ruleId = `${carrierPrefix} + suku`;
        ruleEn = `${carrierPrefix} + suku`;
      } else if (v === "o") {
        suaraGlyph = UNICODE_SUARA.talengTedong;
        ruleId = `${carrierPrefix} + taleng tedong`;
        ruleEn = `${carrierPrefix} + taleng tedong`;
      } else if (v === "\xE9" || v === "\xE8" || v === "e" && i === word.length - 1) {
        suaraGlyph = UNICODE_SUARA.taleng;
        ruleId = `${carrierPrefix} + taleng`;
        ruleEn = `${carrierPrefix} + taleng`;
      } else if (v === "e") {
        suaraGlyph = UNICODE_SUARA.pepet;
        ruleId = `${carrierPrefix} + pepet`;
        ruleEn = `${carrierPrefix} + pepet`;
      }
      let syllableLatin = v;
      let syllableGlyph = `${glyphBase}${suaraGlyph}`;
      i += 1;
      const coda = consumeCoda(word, i, isVowelAt);
      if (coda) {
        syllableLatin += coda.latin;
        syllableGlyph += coda.glyph;
        if (coda.noteId) notesId.add(coda.noteId);
        if (coda.noteEn) notesEn.add(coda.noteEn);
        ruleId = coda.labelId;
        ruleEn = coda.labelEn;
        i += coda.step;
      }
      tokens.push({ latin: syllableLatin, glyph: syllableGlyph, ruleId, ruleEn });
      continue;
    }
    const cluster = [];
    while (i < word.length && !isVowelAt(i)) {
      const pair = word.slice(i, i + 2);
      if (pair === "ny") {
        cluster.push({ id: "nya", latin: "ny" });
        i += 2;
      } else if (pair === "ng") {
        cluster.push({ id: "nga", latin: "ng" });
        i += 2;
      } else if (word[i] in SINGLE_CONSONANT_TO_ID) {
        cluster.push({ id: SINGLE_CONSONANT_TO_ID[word[i]], latin: word[i] });
        i += 1;
      } else {
        i += 1;
      }
    }
    if (cluster.length === 0) {
      continue;
    }
    let specificClusterNoteAdded = false;
    if (cluster.length >= 2) {
      for (let k = 0; k < cluster.length - 1; k += 1) {
        const nextId = cluster[k + 1].id;
        if (cluster[k].id === "na" && (nextId === "ca" || nextId === "ja")) {
          cluster[k].id = "nya";
          specificClusterNoteAdded = true;
          notesId.add(
            "Huruf 'n' sebelum 'c'/'j' mengikuti kaidah warga talawya memakai aksara nya (\u1B1C) + gantungan."
          );
          notesEn.add(
            "In Balinese orthography, 'n' before 'c'/'j' uses nya (\u1B1C) with a subjoined conjunct."
          );
        }
      }
      const prefixIds = cluster.slice(0, -1).map((c) => c.id);
      if (prefixIds.includes("nga")) {
        specificClusterNoteAdded = true;
        notesId.add(
          "Bunyi -ng- di tengah kata tidak memakai cecek, melainkan aksara nga (\u1B17) diikuti gantungan huruf berikutnya."
        );
        notesEn.add(
          "Mid-word -ng- never uses cecek; it uses nga (\u1B17) with the following consonant hanging as a gantungan."
        );
      }
      if (prefixIds.includes("ha")) {
        specificClusterNoteAdded = true;
        notesId.add(
          "Bunyi -h- di tengah kata tidak memakai bisah, melainkan aksara ha (\u1B33) diikuti gantungan huruf berikutnya."
        );
        notesEn.add(
          "Mid-word -h- never uses bisah; it uses ha (\u1B33) followed by a conjunct."
        );
      }
    }
    if (isVowelAt(i)) {
      const v = word[i];
      const isFinalVowel = i === word.length - 1;
      const isTalengE = v === "\xE9" || v === "\xE8" || v === "e" && isFinalVowel;
      const isPepetE = v === "e" && !isFinalVowel;
      const clusterLatin = cluster.map((c) => c.latin).join("");
      let syllableLatin = `${clusterLatin}${v}`;
      let syllableGlyph;
      let ruleId;
      let ruleEn;
      if (cluster.length === 1) {
        const onsetId = cluster[0].id;
        const baseGlyph = WIANJANA_GLYPH_BY_ID[onsetId];
        syllableGlyph = baseGlyph;
        if (onsetId === "ra" && isPepetE) {
          syllableGlyph = UNICODE_SPECIAL.raRepa;
          ruleId = "ra repa";
          ruleEn = "ra repa";
          notesId.add("Suku kata 're' lemah otomatis memakai Ra Repa (\u1B0B).");
          notesEn.add("Weak 're' automatically switches to Ra Repa (\u1B0B).");
        } else if (onsetId === "la" && isPepetE) {
          syllableGlyph = UNICODE_SPECIAL.laLenga;
          ruleId = "la lenga";
          ruleEn = "la lenga";
          notesId.add("Suku kata 'le' lemah otomatis memakai La Lenga (\u1B0D).");
          notesEn.add("Weak 'le' automatically switches to La Lenga (\u1B0D).");
        } else if (v === "i") {
          syllableGlyph = `${baseGlyph}${UNICODE_SUARA.ulu}`;
          ruleId = "ulu (i)";
          ruleEn = "ulu (i)";
        } else if (v === "u") {
          syllableGlyph = `${baseGlyph}${UNICODE_SUARA.suku}`;
          ruleId = "suku (u)";
          ruleEn = "suku (u)";
        } else if (v === "o") {
          syllableGlyph = `${baseGlyph}${UNICODE_SUARA.talengTedong}`;
          ruleId = "taleng tedong (o)";
          ruleEn = "taleng tedong (o)";
        } else if (isTalengE) {
          syllableGlyph = `${baseGlyph}${UNICODE_SUARA.taleng}`;
          ruleId = "taleng (\xE9)";
          ruleEn = "taleng (\xE9)";
        } else if (isPepetE) {
          syllableGlyph = `${baseGlyph}${UNICODE_SUARA.pepet}`;
          ruleId = "pepet (e)";
          ruleEn = "pepet (e)";
        }
      } else {
        const lastItem = cluster[cluster.length - 1];
        const prefixGlyph = cluster.slice(0, -1).map((c) => WIANJANA_GLYPH_BY_ID[c.id]).join(UNICODE_TENGENAN.adegAdeg);
        if (lastItem.id === "ra" && isPepetE) {
          syllableGlyph = `${prefixGlyph}${UNICODE_SPECIAL.guwungMacelek}`;
          ruleId = "guwung macelek";
          ruleEn = "guwung macelek";
          notesId.add(
            "Gugus konsonan diikuti 're' lemah memakai Guwung Macelek (\u1B13\u1B3A)."
          );
          notesEn.add(
            "Consonant clusters before weak 're' use Guwung Macelek (\u1B13\u1B3A)."
          );
        } else if (lastItem.id === "la" && isPepetE) {
          syllableGlyph = `${prefixGlyph}${UNICODE_SPECIAL.gantunganLaLenga}`;
          ruleId = "gantungan la lenga";
          ruleEn = "gantungan la lenga";
          notesId.add(
            "Gugus konsonan diikuti 'le' lemah memakai gantungan La Lenga."
          );
          notesEn.add(
            "Consonant clusters before weak 'le' use subjoined La Lenga."
          );
        } else {
          const baseClusterGlyph = cluster.map((c) => WIANJANA_GLYPH_BY_ID[c.id]).join(UNICODE_TENGENAN.adegAdeg);
          let vowelGlyph = "";
          let vowelLabel = "";
          if (v === "i") {
            vowelGlyph = UNICODE_SUARA.ulu;
            vowelLabel = "ulu (i)";
          } else if (v === "u") {
            vowelGlyph = UNICODE_SUARA.suku;
            vowelLabel = "suku (u)";
          } else if (v === "o") {
            vowelGlyph = UNICODE_SUARA.talengTedong;
            vowelLabel = "taleng tedong (o)";
          } else if (isTalengE) {
            vowelGlyph = UNICODE_SUARA.taleng;
            vowelLabel = "taleng (\xE9)";
          } else if (isPepetE) {
            vowelGlyph = UNICODE_SUARA.pepet;
            vowelLabel = "pepet (e)";
          }
          syllableGlyph = `${baseClusterGlyph}${vowelGlyph}`;
          const conjunctParts = cluster.slice(1).map((c) => getConjunctLabel(c.id)).join(" + ");
          ruleId = vowelLabel ? `${conjunctParts} + ${vowelLabel}` : conjunctParts;
          ruleEn = ruleId;
          if (!specificClusterNoteAdded) {
            notesId.add(
              "Gugus konsonan di tengah kata dirangkai memakai gantungan/gempelan."
            );
            notesEn.add(
              "Mid-word consonant clusters are joined using gantungan/gempelan."
            );
          }
        }
      }
      i += 1;
      const coda = consumeCoda(word, i, isVowelAt);
      if (coda) {
        syllableLatin += coda.latin;
        syllableGlyph += coda.glyph;
        if (coda.noteId) notesId.add(coda.noteId);
        if (coda.noteEn) notesEn.add(coda.noteEn);
        ruleId = ruleId ? `${ruleId} + ${coda.labelId}` : coda.labelId;
        ruleEn = ruleEn ? `${ruleEn} + ${coda.labelEn}` : coda.labelEn;
        i += coda.step;
      }
      tokens.push({ latin: syllableLatin, glyph: syllableGlyph, ruleId, ruleEn });
    } else {
      if (cluster.length === 1 && cluster[0].id === "nga") {
        tokens.push({
          latin: "ng",
          glyph: UNICODE_TENGENAN.cecek,
          ruleId: "cecek (-ng)",
          ruleEn: "cecek (-ng)"
        });
        notesId.add("Akhiran -ng di ujung kata ditulis dengan cecek.");
        notesEn.add("Word-final -ng is written with cecek.");
      } else if (cluster.length === 1 && cluster[0].id === "ra") {
        tokens.push({
          latin: "r",
          glyph: UNICODE_TENGENAN.surang,
          ruleId: "surang (-r)",
          ruleEn: "surang (-r)"
        });
        notesId.add("Konsonan mati -r ditulis dengan surang.");
        notesEn.add("Silent -r is written with surang.");
      } else if (cluster.length === 1 && cluster[0].id === "ha") {
        tokens.push({
          latin: "h",
          glyph: UNICODE_TENGENAN.bisah,
          ruleId: "bisah (-h)",
          ruleEn: "bisah (-h)"
        });
        notesId.add("Akhiran -h di ujung kata ditulis dengan bisah.");
        notesEn.add("Word-final -h is written with bisah.");
      } else {
        const bareLatin = cluster.map((c) => c.latin).join("");
        const bareGlyph = `${cluster.map((c) => WIANJANA_GLYPH_BY_ID[c.id]).join(UNICODE_TENGENAN.adegAdeg)}${UNICODE_TENGENAN.adegAdeg}`;
        tokens.push({
          latin: bareLatin,
          glyph: bareGlyph,
          ruleId: "adeg-adeg",
          ruleEn: "adeg-adeg"
        });
        notesId.add("Konsonan mati di akhir kata ditutup adeg-adeg.");
        notesEn.add("Final closing consonant uses adeg-adeg.");
      }
    }
  }
  return { tokens, notesId, notesEn };
}
function consumeCoda(word, index, isVowelAt) {
  if (index >= word.length) return null;
  if (word.slice(index, index + 2) === "ng" && index + 2 === word.length) {
    return {
      latin: "ng",
      glyph: UNICODE_TENGENAN.cecek,
      step: 2,
      labelId: "cecek (-ng)",
      labelEn: "cecek (-ng)",
      noteId: "Akhiran -ng di ujung kata ditulis dengan cecek.",
      noteEn: "Word-final -ng is written with cecek."
    };
  }
  if (word[index] === "r" && !isVowelAt(index + 1)) {
    return {
      latin: "r",
      glyph: UNICODE_TENGENAN.surang,
      step: 1,
      labelId: "surang (-r)",
      labelEn: "surang (-r)",
      noteId: "Konsonan mati -r ditulis dengan surang.",
      noteEn: "Silent -r is written with surang."
    };
  }
  if (word[index] === "h" && index + 1 === word.length) {
    return {
      latin: "h",
      glyph: UNICODE_TENGENAN.bisah,
      step: 1,
      labelId: "bisah (-h)",
      labelEn: "bisah (-h)",
      noteId: "Akhiran -h di ujung kata ditulis dengan bisah.",
      noteEn: "Word-final -h is written with bisah."
    };
  }
  if (word.slice(index) === "ny") {
    return {
      latin: "ny",
      glyph: `${WIANJANA_GLYPH_BY_ID.nya}${UNICODE_TENGENAN.adegAdeg}`,
      step: 2,
      labelId: "adeg-adeg",
      labelEn: "adeg-adeg",
      noteId: "Konsonan mati di akhir kata ditutup adeg-adeg.",
      noteEn: "Final closing consonant uses adeg-adeg."
    };
  }
  if (index === word.length - 1 && word[index] in SINGLE_CONSONANT_TO_ID) {
    const id = SINGLE_CONSONANT_TO_ID[word[index]];
    return {
      latin: word[index],
      glyph: `${WIANJANA_GLYPH_BY_ID[id]}${UNICODE_TENGENAN.adegAdeg}`,
      step: 1,
      labelId: "adeg-adeg",
      labelEn: "adeg-adeg",
      noteId: "Konsonan mati di akhir kata ditutup adeg-adeg.",
      noteEn: "Final closing consonant uses adeg-adeg."
    };
  }
  return null;
}
function transliterateLatinToBalinese(rawInput) {
  const cleaned = rawInput.toLowerCase().replace(/[-']/g, " ").replace(/\s+/g, " ").trimStart().slice(0, MAX_TRANSLITERATION_LENGTH);
  const trimmed = cleaned.trim();
  if (!trimmed) {
    return {
      input: "",
      balineseText: "",
      tokens: [],
      hasAdaptedLetter: false,
      notesId: [],
      notesEn: []
    };
  }
  const words = trimmed.split(" ").filter(Boolean);
  const allTokens = [];
  const allNotesId = /* @__PURE__ */ new Set();
  const allNotesEn = /* @__PURE__ */ new Set();
  let hasAdaptedLetter = false;
  words.forEach((word, wIdx) => {
    const { normalized, adapted } = normalizeWordChars(word);
    if (adapted) hasAdaptedLetter = true;
    if (!normalized) return;
    if (allTokens.length > 0 && wIdx > 0) {
      allTokens.push({ latin: " ", glyph: " ", isSpace: true });
    }
    const res = transliterateWord(normalized);
    allTokens.push(...res.tokens);
    res.notesId.forEach((n) => allNotesId.add(n));
    res.notesEn.forEach((n) => allNotesEn.add(n));
  });
  if (hasAdaptedLetter) {
    allNotesId.add("Huruf serapan (f/v, q, x, z) diselaraskan ke bunyi Wianjana terdekat (p, k, ks, j).");
    allNotesEn.add("Loan letters (f/v, q, x, z) are mapped to the closest Wianjana sounds (p, k, ks, j).");
  }
  return {
    input: rawInput.slice(0, MAX_TRANSLITERATION_LENGTH),
    balineseText: allTokens.map((t) => t.glyph).join(""),
    tokens: allTokens,
    hasAdaptedLetter,
    notesId: Array.from(allNotesId),
    notesEn: Array.from(allNotesEn)
  };
}
export {
  LAB_PRESETS,
  MAX_SYLLABLES,
  MAX_TRANSLITERATION_LENGTH,
  SUARA_OPTIONS,
  TENGENAN_OPTIONS,
  UNICODE_SPECIAL,
  UNICODE_SUARA,
  UNICODE_TENGENAN,
  canAddSyllable,
  composeWord,
  transliterateLatinToBalinese,
  updateSyllable
};
