/**
 * Server-side quiz answer bank.
 * Never import this file from client-side src/ modules.
 */

function countChar(text, char) {
  return String(text ?? "").split(char).length - 1;
}

export function normalizeAnswer(value) {
  const normalized = String(value ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[!?;:'"()[\]\-᭞᭟]/g, " ")
    .replace(/\s*([.,])\s*/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();

  return /[a-z0-9]/.test(normalized) ? normalized : "";
}

export const QUIZ_ANSWER_BANK = {
  "w-q1": {
    type: "multiple-choice",
    correctIndex: 0,
    explanation: {
      id: "Benar, setiap huruf dasar (Wianjana polos) otomatis dibaca dengan bunyi 'a', jadi ᬫ langsung berbunyi 'ma'.",
      en: "Every plain Wianjana letter automatically includes the 'a' sound, so ᬫ reads as 'ma'.",
    },
  },
  "w-q2": {
    type: "multiple-choice",
    correctIndex: 1,
    explanation: {
      id: "Carik siki (᭞) yang satu garis dipakai seperti koma, sedangkan carik kalih (᭟) yang dua garis dipakai seperti titik.",
      en: "Carik siki (᭞, one bar) is like a comma. Carik kalih (᭟, two bars) ends the sentence like a period.",
    },
  },
  "w-q3": {
    type: "reading",
    balinesePrompt: "ᬓᬘᬫᬢ᭟",
    correctAnswer: "Kacamata.",
    acceptedAnswers: ["kacamata."],
    explanation: {
      id: "ᬓ (ka) + ᬘ (ca) + ᬫ (ma) + ᬢ (ta) + ᭟ (titik) dibaca Kacamata.",
      en: "ᬓ (ka) + ᬘ (ca) + ᬫ (ma) + ᬢ (ta) + ᭟ (period) reads Kacamata.",
    },
  },
  "s-q1": {
    type: "multiple-choice",
    correctIndex: 3,
    explanation: {
      id: "Suku 'ge-' pakai pepet (ᬕᭂ) karena bunyinya lemah, dan '-dé' pakai taleng (ᬤᬾ) karena bunyinya tegas.",
      en: "'ge-' is soft so it takes pepet (ᬕᭂ). '-dé' is sharp so it takes taleng (ᬤᬾ).",
    },
  },
  "s-q2": {
    type: "multiple-choice",
    correctIndex: 1,
    explanation: {
      id: "Huruf ra dan la tidak boleh diberi pepet, jadi diganti Ra Repa (ᬋ) dan La Lenga (ᬍ).",
      en: "Ra and la never wear pepet, so weak 're' and 'le' switch to Ra Repa (ᬋ) and La Lenga (ᬍ).",
    },
  },
  "s-q3": {
    type: "multiple-choice",
    correctIndex: 0,
    explanation: {
      id: "Taleng Tedong mengapit sisi kiri dan kanan huruf dasar untuk mengubah 'a' menjadi 'o', seperti ᬓ (ka) jadi ᬓᭀ (ko).",
      en: "Taleng Tedong goes on both the left and right of a base letter to turn 'a' into 'o', like ᬓ (ka) becoming ᬓᭀ (ko).",
    },
  },
  "s-q4": {
    type: "reading",
    balinesePrompt: "ᬳᬶᬩᬸ ᬫᭂᬮᬶ ᬩᬶᬬᬸ᭟",
    correctAnswer: "Ibu meli biu.",
    acceptedAnswers: ["ibu meli biu.", "ibu meli biyu."],
    explanation: {
      id: "ᬳᬶᬩᬸ (Ibu) ᬫᭂᬮᬶ (meli) ᬩᬶᬬᬸ᭟ (biu.).",
      en: "ᬳᬶᬩᬸ (Ibu) ᬫᭂᬮᬶ (meli) ᬩᬶᬬᬸ᭟ (biu.).",
    },
  },
  "s-q5": {
    type: "reading",
    balinesePrompt: "ᬲᭀᬭᬾ ᬩᬧ ᬫᭂᬮᬶ ᬮᬾᬮᬾ᭟",
    correctAnswer: "Soré bapa meli lélé.",
    acceptedAnswers: ["sore bapa meli lele.", "soré bapa meli lélé."],
    explanation: {
      id: "ᬲᭀᬭᬾ = Soré, ᬩᬧ = bapa, ᬫᭂᬮᬶ = meli, ᬮᬾᬮᬾ᭟ = lélé.",
      en: "ᬲᭀᬭᬾ = Soré, ᬩᬧ = bapa, ᬫᭂᬮᬶ = meli, ᬮᬾᬮᬾ᭟ = lélé.",
    },
  },
  "t-q1": {
    type: "multiple-choice",
    correctIndex: 1,
    explanation: {
      id: "Bunyi mati -ng, -r, dan -h wajib memakai tanda khusus cecek, surang, dan bisah, bukan adeg-adeg.",
      en: "Ending -ng, -r, and -h always use cecek, surang, and bisah instead of adeg-adeg.",
    },
  },
  "t-q2": {
    type: "multiple-choice",
    correctIndex: 2,
    explanation: {
      id: "Cecek (-ng jadi sawang), surang (-r jadi sawar), bisah (-h jadi sawah), dan na + adeg-adeg (-n jadi sawan).",
      en: "Cecek (-ng gives sawang), surang (-r gives sawar), bisah (-h gives sawah), and na + adeg-adeg (-n gives sawan).",
    },
  },
  "t-q3": {
    type: "reading",
    balinesePrompt: "ᬩᬧ ᬓ ᬧᬲᬃ ᬗᬩ ᬩᬯᬂ᭟",
    correctAnswer: "Bapa ka pasar ngaba bawang.",
    acceptedAnswers: ["bapa ka pasar ngaba bawang."],
    explanation: {
      id: "ᬩᬧ (Bapa) ᬓ (ka) ᬧᬲᬃ (pasar) ᬗᬩ (ngaba) ᬩᬯᬂ᭟ (bawang.).",
      en: "ᬩᬧ (Bapa) ᬓ (ka) ᬧᬲᬃ (pasar) ᬗᬩ (ngaba) ᬩᬯᬂ᭟ (bawang.).",
    },
  },
  "t-q4": {
    type: "reading",
    balinesePrompt: "ᬕᬚᬄ ᬗᬫᬄ ᬧᬤᬂ ᬳᬮᬲ᭄᭟",
    correctAnswer: "Gajah ngamah padang alas.",
    acceptedAnswers: [
      "gajah ngamah padang alas.",
      "gajah ngamah padang halas.",
    ],
    explanation: {
      id: "ᬕᬚᬄ (Gajah, bisah) ᬗᬫᬄ (ngamah, bisah) ᬧᬤᬂ (padang, cecek) ᬳᬮᬲ᭄᭟ (alas., adeg-adeg).",
      en: "ᬕᬚᬄ (Gajah, bisah) ᬗᬫᬄ (ngamah, bisah) ᬧᬤᬂ (padang, cecek) ᬳᬮᬲ᭄᭟ (alas., adeg-adeg).",
    },
  },
  "t-q5": {
    type: "reading",
    balinesePrompt: "ᬯᬃᬕ ᬲᬩᬃ ᬜᬕ ᬧᬕᬃ ᬢᬫᬦ᭄᭟",
    correctAnswer: "Warga sabar nyaga pagar taman.",
    acceptedAnswers: ["warga sabar nyaga pagar taman."],
    explanation: {
      id: "ᬯᬃᬕ (Warga) ᬲᬩᬃ (sabar) ᬜᬕ (nyaga) ᬧᬕᬃ (pagar) ᬢᬫᬦ᭄᭟ (taman.).",
      en: "ᬯᬃᬕ (Warga) ᬲᬩᬃ (sabar) ᬜᬕ (nyaga) ᬧᬕᬃ (pagar) ᬢᬫᬦ᭄᭟ (taman.).",
    },
  },
  "fq-1": {
    type: "multiple-choice",
    correctIndex: 1,
    explanation: {
      id: "ᬩ (ba) + ᬧ (pa) dibaca bapa, sedangkan ᬜ (nya) + ᬫ (ma) dibaca nyama.",
      en: "ᬩ (ba) + ᬧ (pa) reads bapa, while ᬜ (nya) + ᬫ (ma) reads nyama.",
    },
  },
  "fq-2": {
    type: "multiple-choice",
    correctIndex: 2,
    explanation: {
      id: 'Taleng tedong (◌ᭀ) mengapit sisi kiri dan kanan huruf dasar untuk mengubah bunyi "a" menjadi "o", seperti ᬓ (ka) menjadi ᬓᭀ (ko).',
      en: 'Taleng tedong (◌ᭀ) brackets both the left and right sides of a base letter to change "a" to "o", turning ᬓ (ka) into ᬓᭀ (ko).',
    },
  },
  "fq-3": {
    type: "multiple-choice",
    correctIndex: 2,
    explanation: {
      id: 'Bunyi "re" lemah memakai ra repa (ᬋ) menjadi ᬋᬕ (rega), dan bunyi "le" lemah memakai la lenga (ᬍ) menjadi ᬍᬕ (lega).',
      en: 'Weak "re" uses ra repa (ᬋ) to form ᬋᬕ (rega), and weak "le" uses la lenga (ᬍ) to form ᬍᬕ (lega).',
    },
  },
  "fq-4": {
    type: "multiple-choice",
    correctIndex: 0,
    explanation: {
      id: 'Kata "biu" menyisipkan ya (ᬬ) menjadi ᬩᬶᬬᬸ, dan kata "tua" menyisipkan wa (ᬯ) menjadi ᬢᬸᬯ.',
      en: '"biu" inserts ya (ᬬ) to become ᬩᬶᬬᬸ, and "tua" inserts wa (ᬯ) to become ᬢᬸᬯ.',
    },
  },
  "fq-5": {
    type: "multiple-choice",
    correctIndex: 2,
    explanation: {
      id: "Huruf mati -l dan -d di akhir kata ditutup adeg-adeg (◌᭄): ᬓᬧᬮ᭄ (kapal) dan ᬳᬸᬩᬸᬤ᭄ (Ubud).",
      en: "Final silent -l and -d take adeg-adeg (◌᭄): ᬓᬧᬮ᭄ (kapal) and ᬳᬸᬩᬸᬤ᭄ (Ubud).",
    },
  },
  "fq-6": {
    type: "reading",
    balinesePrompt: "ᬩᬸᬓᬸ  dan  ᬲᬢᬾ",
    correctAnswer: {
      id: "buku dan sate",
      en: "buku and sate",
    },
    acceptedAnswers: [
      "buku dan sate",
      "buku dan saté",
      "buku and sate",
      "buku and saté",
    ],
    explanation: {
      id: "ᬩᬸᬓᬸ (ba+suku, ka+suku) dibaca buku, dan ᬲᬢᬾ (sa, ta+taleng) dibaca sate.",
      en: "ᬩᬸᬓᬸ (ba+suku, ka+suku) reads buku, and ᬲᬢᬾ (sa, ta+taleng) reads sate.",
    },
  },
  "fq-7": {
    type: "reading",
    balinesePrompt: "ᬓᬸᬃᬲᬶ  dan  ᬬᬾᬄ",
    correctAnswer: {
      id: "kursi dan yeh",
      en: "kursi and yeh",
    },
    acceptedAnswers: [
      "kursi dan yeh",
      "kursi dan yéh",
      "kursi and yeh",
      "kursi and yéh",
    ],
    explanation: {
      id: "ᬓᬸᬃᬲᬶ (ka+suku+surang, sa+ulu) dibaca kursi, dan ᬬᬾᬄ (ya+taleng+bisah) dibaca yeh (air).",
      en: "ᬓᬸᬃᬲᬶ (ka+suku+surang, sa+ulu) reads kursi, and ᬬᬾᬄ (ya+taleng+bisah) reads yeh (water).",
    },
  },
  "fq-8": {
    type: "reading",
    balinesePrompt: "ᬳᬶᬩᬸ ᬫᭂᬮᬶ ᬩᬶᬬᬸ᭟",
    correctAnswer: "ibu meli biu.",
    acceptedAnswers: ["ibu meli biu.", "ibu meli biyu."],
    explanation: {
      id: "ᬳᬶᬩᬸ (ibu) + ᬫᭂᬮᬶ (meli) + ᬩᬶᬬᬸ᭟ (biu. atau biyu., ditutup carik kalih sebagai tanda titik).",
      en: "ᬳᬶᬩᬸ (ibu) + ᬫᭂᬮᬶ (meli) + ᬩᬶᬬᬸ᭟ (biu. or biyu., closed with carik kalih as a period).",
    },
  },
  "fq-9": {
    type: "reading",
    balinesePrompt: "ᬤᬶᬩᬮᬾᬕᭂᬤᬾ᭟",
    correctAnswer: "di bale gede.",
    acceptedAnswers: ["di bale gede.", "di balé gedé."],
    explanation: {
      id: "ᬤᬶ (di) + ᬩᬮᬾ (bale) + ᬕᭂᬤᬾ (gede) + ᭟ (titik), ditulis serangkai dengan pakem Pasang Jajar Sambung.",
      en: "ᬤᬶ (di) + ᬩᬮᬾ (bale) + ᬕᭂᬤᬾ (gede) + ᭟ (period), written continuously in Pasang Jajar Sambung style.",
    },
  },
  "fq-10": {
    type: "reading",
    balinesePrompt: "ᬩᬧᬗᬩᬓᭀᬧᬶᬤᬶᬕᭂᬮᬲ᭄᭟",
    correctAnswer: "bapa ngaba kopi di gelas.",
    acceptedAnswers: ["bapa ngaba kopi di gelas."],
    explanation: {
      id: "ᬩᬧ (bapa) + ᬗᬩ (ngaba) + ᬓᭀᬧᬶ (kopi) + ᬤᬶ (di) + ᬕᭂᬮᬲ᭄ (gelas, ditutup adeg-adeg) + ᭟ (titik).",
      en: "ᬩᬧ (bapa) + ᬗᬩ (ngaba) + ᬓᭀᬧᬶ (kopi) + ᬤᬶ (di) + ᬕᭂᬮᬲ᭄ (gelas, closed with adeg-adeg) + ᭟ (period).",
    },
  },
};

function resolveLocalized(value, language) {
  if (value && typeof value === "object") {
    return value[language === "en" ? "en" : "id"] ?? value.id ?? "";
  }
  return String(value ?? "");
}

export function isReadingCorrect(entry, textAnswer) {
  const normalizedInput = normalizeAnswer(textAnswer);
  if (!normalizedInput) return false;

  const requiredPeriods = countChar(entry.balinesePrompt, "᭟");
  const requiredCommas = countChar(entry.balinesePrompt, "᭞");

  if (countChar(normalizedInput, ".") !== requiredPeriods) {
    return false;
  }
  if (countChar(normalizedInput, ",") !== requiredCommas) {
    return false;
  }

  const baseAnswers =
    entry.correctAnswer && typeof entry.correctAnswer === "object"
      ? Object.values(entry.correctAnswer)
      : [entry.correctAnswer];
  const accepted = [...baseAnswers, ...(entry.acceptedAnswers ?? [])].map(
    normalizeAnswer,
  );
  return accepted.includes(normalizedInput);
}

export function gradeQuizSubmission({
  questionId,
  selectedOptionIndex,
  textAnswer,
  language = "id",
  mode = "chapter",
}) {
  const entry = QUIZ_ANSWER_BANK[questionId];
  if (!entry) {
    return { error: "Question not found", status: 404 };
  }

  const lang = language === "en" ? "en" : "id";

  if (entry.type === "multiple-choice") {
    const idx = selectedOptionIndex;
    if (
      typeof idx !== "number" ||
      !Number.isInteger(idx) ||
      idx < 0 ||
      idx > 3
    ) {
      return { error: "Invalid option index", status: 400 };
    }
    const isCorrect = idx === entry.correctIndex;
    const result = { questionId, isCorrect };
    // Explanations are returned only after solving a chapter question, never mid-exam.
    if (mode !== "exam" && isCorrect) {
      result.explanation = resolveLocalized(entry.explanation, lang);
    }
    return { status: 200, result };
  }

  const normalizedInput = normalizeAnswer(textAnswer);
  if (!normalizedInput) {
    return { error: "Answer cannot be empty", status: 400 };
  }

  const isCorrect = isReadingCorrect(entry, textAnswer);
  const result = { questionId, isCorrect };
  if (mode !== "exam" && isCorrect) {
    result.explanation = resolveLocalized(entry.explanation, lang);
  }

  return { status: 200, result };
}

export function getQuizReview({ questionIds, language = "id" }) {
  if (!Array.isArray(questionIds)) {
    return { error: "questionIds must be an array", status: 400 };
  }
  if (questionIds.length > 20) {
    return { error: "Too many questionIds requested", status: 400 };
  }

  const lang = language === "en" ? "en" : "id";
  const items = {};

  for (const rawId of questionIds) {
    if (typeof rawId !== "string") continue;
    const id = rawId.trim();
    const entry = QUIZ_ANSWER_BANK[id];
    if (!entry) continue;

    if (entry.type === "multiple-choice") {
      items[id] = {
        type: entry.type,
        correctIndex: entry.correctIndex,
        explanation: resolveLocalized(entry.explanation, lang),
      };
    } else {
      items[id] = {
        type: entry.type,
        correctAnswer: resolveLocalized(entry.correctAnswer, lang),
        explanation: resolveLocalized(entry.explanation, lang),
      };
    }
  }

  return { status: 200, result: { items } };
}
