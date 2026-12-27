/**
 * Server-side quiz answer bank.
 * Never import this file from client-side src/ modules.
 */

export function normalizeAnswer(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]\-᭞᭟]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const QUIZ_ANSWER_BANK = {
  "w-q1": {
    "type": "multiple-choice",
    "correctIndex": 0,
    "explanation": {
      "id": "Setiap Aksara Wianjana dasar (lagna) secara otomatis sudah membawa vokal inheren 'a'.",
      "en": "Every base Wianjana (lagna) naturally carries the inherent 'a' sound."
    }
  },
  "w-q2": {
    "type": "multiple-choice",
    "correctIndex": 1,
    "explanation": {
      "id": "Carik siki (᭞) dipakai sebagai koma, sedangkan carik kalih (᭟) menutup kalimat seperti tanda titik.",
      "en": "Carik siki (᭞) marks a comma pause, while carik kalih (᭟) closes a sentence."
    }
  },
  "w-q3": {
    "type": "reading",
    "correctAnswer": "Kacamata.",
    "acceptedAnswers": [
      "kacamata",
      "kacamata."
    ],
    "explanation": {
      "id": "ᬓ (ka) + ᬘ (ca) + ᬫ (ma) + ᬢ (ta) + ᭟ (titik) → Kacamata.",
      "en": "ᬓ (ka) + ᬘ (ca) + ᬫ (ma) + ᬢ (ta) + ᭟ (period) → Kacamata."
    }
  },
  "s-q1": {
    "type": "multiple-choice",
    "correctIndex": 3,
    "explanation": {
      "id": "Suku 'ge-' memakai pepet (ᬕᭂ) dan '-dé' memakai taleng (ᬤᬾ) → ᬕᭂᬤᬾ.",
      "en": "'ge-' uses pepet (ᬕᭂ) and '-dé' uses taleng (ᬤᬾ) → ᬕᭂᬤᬾ."
    }
  },
  "s-q2": {
    "type": "multiple-choice",
    "correctIndex": 1,
    "explanation": {
      "id": "Huruf ra dan la dilarang memakai pepet sehingga diganti Ra Repa (ᬋ) dan La Lenga (ᬍ).",
      "en": "Ra and la may never wear pepet, so weak 're'/'le' switch to Ra Repa (ᬋ) and La Lenga (ᬍ)."
    }
  },
  "s-q3": {
    "type": "multiple-choice",
    "correctIndex": 0,
    "explanation": {
      "id": "Taleng Tedong mengapit sisi kiri dan kanan aksara dasar untuk mengubah vokal bawaan 'a' menjadi 'o', misalnya ᬓ (ka) menjadi ᬓᭀ (ko) pada kata kopi (ᬓᭀᬧᬶ).",
      "en": "Taleng Tedong flanks the left and right sides of a base letter to turn its inherent 'a' vowel into 'o', for example ᬓ (ka) becomes ᬓᭀ (ko) in kopi (ᬓᭀᬧᬶ)."
    }
  },
  "s-q4": {
    "type": "reading",
    "correctAnswer": "Ibu meli biu.",
    "acceptedAnswers": [
      "ibu meli biu",
      "ibu meli biu.",
      "ibu meli biyu",
      "ibu meli biyu."
    ],
    "explanation": {
      "id": "ᬳᬶᬩᬸ (Ibu) ᬫᭂᬮᬶ (meli) ᬩᬶᬬᬸ᭟ (biu.).",
      "en": "ᬳᬶᬩᬸ (Ibu) ᬫᭂᬮᬶ (meli) ᬩᬶᬬᬸ᭟ (biu.)."
    }
  },
  "s-q5": {
    "type": "reading",
    "correctAnswer": "Soré bapa meli lélé.",
    "acceptedAnswers": [
      "sore bapa meli lele",
      "sore bapa meli lele.",
      "soré bapa meli lélé",
      "soré bapa meli lélé."
    ],
    "explanation": {
      "id": "ᬲᭀᬭᬾ = Soré, ᬩᬧ = bapa, ᬫᭂᬮᬶ = meli, ᬮᬾᬮᬾ᭟ = lélé.",
      "en": "ᬲᭀᬭᬾ = Soré, ᬩᬧ = bapa, ᬫᭂᬮᬶ = meli, ᬮᬾᬮᬾ᭟ = lélé."
    }
  },
  "t-q1": {
    "type": "multiple-choice",
    "correctIndex": 1,
    "explanation": {
      "id": "Bunyi mati -ng, -r, dan -h wajib memakai tanda khusus cecek, surang, dan bisah.",
      "en": "Closing sounds -ng, -r, and -h always use cecek, surang, and bisah."
    }
  },
  "t-q2": {
    "type": "multiple-choice",
    "correctIndex": 2,
    "explanation": {
      "id": "Cecek (-ng → sawang), surang (-r → sawar), bisah (-h → sawah), dan na + adeg-adeg (-n → sawan).",
      "en": "Cecek (-ng → sawang), surang (-r → sawar), bisah (-h → sawah), and na + adeg-adeg (-n → sawan)."
    }
  },
  "t-q3": {
    "type": "reading",
    "correctAnswer": "Bapa ka pasar ngaba bawang.",
    "acceptedAnswers": [
      "bapa ka pasar ngaba bawang",
      "bapa ka pasar ngaba bawang."
    ],
    "explanation": {
      "id": "ᬩᬧ (Bapa) ᬓ (ka) ᬧᬲᬃ (pasar) ᬗᬩ (ngaba) ᬩᬯᬂ᭟ (bawang.).",
      "en": "ᬩᬧ (Bapa) ᬓ (ka) ᬧᬲᬃ (pasar) ᬗᬩ (ngaba) ᬩᬯᬂ᭟ (bawang.)."
    }
  },
  "t-q4": {
    "type": "reading",
    "correctAnswer": "Gajah ngamah padang alas.",
    "acceptedAnswers": [
      "gajah ngamah padang alas",
      "gajah ngamah padang alas.",
      "gajah ngamah padang halas",
      "gajah ngamah padang halas."
    ],
    "explanation": {
      "id": "ᬕᬚᬄ (Gajah, bisah) ᬗᬫᬄ (ngamah, bisah) ᬧᬤᬂ (padang, cecek) ᬳᬮᬲ᭄᭟ (alas., adeg-adeg).",
      "en": "ᬕᬚᬄ (Gajah, bisah) ᬗᬫᬄ (ngamah, bisah) ᬧᬤᬂ (padang, cecek) ᬳᬮᬲ᭄᭟ (alas., adeg-adeg)."
    }
  },
  "t-q5": {
    "type": "reading",
    "correctAnswer": "Warga sabar nyaga pagar taman.",
    "acceptedAnswers": [
      "warga sabar nyaga pagar taman",
      "warga sabar nyaga pagar taman."
    ],
    "explanation": {
      "id": "ᬯᬃᬕ (Warga) ᬲᬩᬃ (sabar) ᬜᬕ (nyaga) ᬧᬕᬃ (pagar) ᬢᬫᬦ᭄᭟ (taman.).",
      "en": "ᬯᬃᬕ (Warga) ᬲᬩᬃ (sabar) ᬜᬕ (nyaga) ᬧᬕᬃ (pagar) ᬢᬫᬦ᭄᭟ (taman.)."
    }
  },
  "fq-1": {
    "type": "multiple-choice",
    "correctIndex": 0,
    "explanation": {
      "id": "Setiap huruf dasar Wianjana (lagna) sudah membawa vokal bawaan 'a', sehingga ᬫ dibaca 'ma' dan ᬢ dibaca 'ta'.",
      "en": "Every unmarked base Wianjana (lagna) carries the inherent 'a' vowel, so ᬫ reads 'ma' and ᬢ reads 'ta'."
    }
  },
  "fq-2": {
    "type": "multiple-choice",
    "correctIndex": 0,
    "explanation": {
      "id": "Kaidah Pengangge Suara melarang menumpuk dua tanda vokal pada satu aksara, sehingga vokal 'i' lalu 'u' dipisahkan dengan sisipan ya (ᬬ) menjadi ᬩᬶᬬᬸ.",
      "en": "Pengangge Suara forbids stacking two vowel modifiers on a single letter, so 'i' followed by 'u' inserts ya (ᬬ) to form ᬩᬶᬬᬸ."
    }
  },
  "fq-3": {
    "type": "multiple-choice",
    "correctIndex": 1,
    "explanation": {
      "id": "Carik siki (᭞) adalah koma, sedangkan carik kalih (᭟) adalah titik akhir kalimat.",
      "en": "Carik siki (᭞) is a comma pause and carik kalih (᭟) closes a sentence."
    }
  },
  "fq-4": {
    "type": "reading",
    "correctAnswer": "Kacamata.",
    "acceptedAnswers": [
      "kacamata",
      "kacamata."
    ],
    "explanation": {
      "id": "ᬓ (ka) + ᬘ (ca) + ᬫ (ma) + ᬢ (ta) + ᭟ → Kacamata.",
      "en": "ᬓ (ka) + ᬘ (ca) + ᬫ (ma) + ᬢ (ta) + ᭟ → Kacamata."
    }
  },
  "fq-5": {
    "type": "multiple-choice",
    "correctIndex": 1,
    "explanation": {
      "id": "Ra dan la wajib diganti Ra Repa (ᬋ) dan La Lenga (ᬍ) saat berbunyi 'e' lemah.",
      "en": "Weak 're' and 'le' must use Ra Repa (ᬋ) and La Lenga (ᬍ)."
    }
  },
  "fq-6": {
    "type": "multiple-choice",
    "correctIndex": 0,
    "explanation": {
      "id": "Kata terbuka seperti bapa, lima, teka, dan sega tetap ditulis polos tanpa tanda pepet di akhir.",
      "en": "Open words like bapa, lima, teka, and sega remain unmarked without pepet at the end."
    }
  },
  "fq-7": {
    "type": "reading",
    "correctAnswer": "Désa Sanur",
    "acceptedAnswers": [
      "desa sanur",
      "désa sanur"
    ],
    "explanation": {
      "id": "ᬤᬾᬲ (Désa) + ᬲᬦᬸᬃ (Sanur).",
      "en": "ᬤᬾᬲ (Désa) + ᬲᬦᬸᬃ (Sanur)."
    }
  },
  "fq-8": {
    "type": "multiple-choice",
    "correctIndex": 1,
    "explanation": {
      "id": "Cecek dan bisah wajib di akhir kata; hanya surang yang boleh di tengah kata.",
      "en": "Cecek and bisah are word-final only; only surang may appear mid-word."
    }
  },
  "fq-9": {
    "type": "reading",
    "correctAnswer": "Pasar Badung",
    "acceptedAnswers": [
      "pasar badung"
    ],
    "explanation": {
      "id": "ᬧᬲᬃ (Pasar) + ᬩᬤᬸᬂ (Badung).",
      "en": "ᬧᬲᬃ (Pasar) + ᬩᬤᬸᬂ (Badung)."
    }
  },
  "fq-10": {
    "type": "reading",
    "correctAnswer": "Rumah Sakit",
    "acceptedAnswers": [
      "rumah sakit"
    ],
    "explanation": {
      "id": "ᬭᬸᬫᬄ (Rumah) + ᬲᬓᬶᬢ᭄ (Sakit).",
      "en": "ᬭᬸᬫᬄ (Rumah) + ᬲᬓᬶᬢ᭄ (Sakit)."
    }
  }
};

export function gradeQuizSubmission({ questionId, language = "id", selectedOptionIndex, textAnswer }) {
  const entry = QUIZ_ANSWER_BANK[questionId];
  if (!entry) {
    return { error: "Question not found", status: 404 };
  }

  const lang = language === "en" ? "en" : "id";
  const explanation = entry.explanation?.[lang] ?? entry.explanation?.id ?? "";

  if (entry.type === "multiple-choice") {
    const idx = Number(selectedOptionIndex);
    if (!Number.isInteger(idx) || idx < 0) {
      return { error: "Invalid option index", status: 400 };
    }
    const isCorrect = idx === entry.correctIndex;
    return {
      status: 200,
      result: {
        questionId,
        isCorrect,
        correctIndex: entry.correctIndex,
        explanation,
      },
    };
  }

  const normalizedInput = normalizeAnswer(textAnswer);
  if (!normalizedInput) {
    return { error: "Answer cannot be empty", status: 400 };
  }

  const accepted = [entry.correctAnswer, ...(entry.acceptedAnswers ?? [])].map(normalizeAnswer);
  const isCorrect = accepted.includes(normalizedInput);

  return {
    status: 200,
    result: {
      questionId,
      isCorrect,
      correctAnswer: entry.correctAnswer,
      explanation,
    },
  };
}
