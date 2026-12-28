import { MAX_SYLLABLES } from "@/lib/balineseEngine";

export const WORKBENCH_CATEGORY_LABEL = {
  wianjana: { id: "Huruf Dasar", en: "Base Letter" },
  suara: { id: "Tanda Vokal", en: "Vowel Mark" },
  tengenan: { id: "Tanda Mati", en: "Ending Mark" },
};

export const WORKBENCH_TILES = [
  { id: "ba", label: "Ba", glyph: "ᬩ", category: "wianjana", box: [4, 7, 20, 26], wianjanaId: "ba" },
  { id: "sa", label: "Sa", glyph: "ᬲ", category: "wianjana", box: [27, 6, 20, 26], wianjanaId: "sa" },
  { id: "ka", label: "Ka", glyph: "ᬓ", category: "wianjana", box: [53, 6, 20, 26], wianjanaId: "ka" },
  { id: "ra", label: "Ra", glyph: "ᬭ", category: "wianjana", box: [76, 8, 20, 26], wianjanaId: "ra" },
  { id: "la", label: "La", glyph: "ᬮ", category: "wianjana", box: [5, 65, 20, 26], wianjanaId: "la" },
  { id: "ulu", label: "-i (Ulu)", penganggeKind: "ulu", category: "suara", box: [28, 66, 20, 26], suaraId: "i" },
  { id: "suku", label: "-u (Suku)", penganggeKind: "suku", category: "suara", box: [52, 66, 20, 26], suaraId: "u" },
  { id: "surang", label: "-r (Surang)", penganggeKind: "surang", category: "tengenan", box: [75, 64, 20, 26], tengenanId: "r" },
];

export const WORKBENCH_TILE_MAP = Object.fromEntries(
  WORKBENCH_TILES.map((tile) => [tile.id, tile]),
);

export const WORKBENCH_PRESETS = [
  {
    id: "all",
    labelId: "Semua",
    labelEn: "All",
    titleId: ["Warisan Leluhur", "Pada", "Masa Kini."],
    titleEn: ["Ancestral Legacy", "in the", "Modern Era."],
    tiles: [],
    syllables: [],
  },
  {
    id: "bali",
    labelId: "Bali",
    labelEn: "Bali",
    titleId: ["Coba rangkai", "kata pertama", "Bali."],
    titleEn: ["Build your", "first word", "Bali."],
    tiles: ["ba", "la", "ulu"],
    syllables: [
      { wianjanaId: "ba", suaraId: "a", tengenanId: "none" },
      { wianjanaId: "la", suaraId: "i", tengenanId: "none" },
    ],
  },
  {
    id: "sari",
    labelId: "Sari",
    labelEn: "Sari",
    titleId: ["Ubah bunyi", "vokal menjadi", "Sari."],
    titleEn: ["Switch vowel", "sounds to", "Sari."],
    tiles: ["sa", "ra", "ulu"],
    syllables: [
      { wianjanaId: "sa", suaraId: "a", tengenanId: "none" },
      { wianjanaId: "ra", suaraId: "i", tengenanId: "none" },
    ],
  },
  {
    id: "kasur",
    labelId: "Kasur",
    labelEn: "Kasur",
    titleId: ["Gabung vokal", "dan akhiran", "Kasur."],
    titleEn: ["Mix vowels", "and endings", "Kasur."],
    tiles: ["ka", "sa", "suku", "surang"],
    syllables: [
      { wianjanaId: "ka", suaraId: "a", tengenanId: "none" },
      { wianjanaId: "sa", suaraId: "u", tengenanId: "r" },
    ],
  },
];

export const DEFAULT_PRESET_ID = "all";

export function toggleWorkbenchTile(current, tileId) {
  if (current.includes(tileId)) return current.filter((id) => id !== tileId);
  const tile = WORKBENCH_TILE_MAP[tileId];
  if (!tile) return current;

  if (tile.category === "suara" || tile.category === "tengenan") {
    const withoutSameCategory = current.filter(
      (id) => WORKBENCH_TILE_MAP[id]?.category !== tile.category,
    );
    return [...withoutSameCategory, tileId];
  }

  const baseCount = current.filter(
    (id) => WORKBENCH_TILE_MAP[id]?.category === "wianjana",
  ).length;
  if (baseCount >= MAX_SYLLABLES) return current;
  return [...current, tileId];
}

export function resolveWorkbenchSyllables(presetId, selectedTiles, customised) {
  const preset = WORKBENCH_PRESETS.find((item) => item.id === presetId);
  if (!customised && preset?.syllables.length) {
    return preset.syllables.map((syllable) => ({ ...syllable }));
  }
  if (selectedTiles.length === 0) return [];

  const wianjanaIds = [];
  let suaraId = "a";
  let tengenanId = "none";

  for (const id of selectedTiles) {
    const tile = WORKBENCH_TILE_MAP[id];
    if (!tile) continue;
    if (
      tile.category === "wianjana" &&
      tile.wianjanaId &&
      wianjanaIds.length < MAX_SYLLABLES
    ) {
      wianjanaIds.push(tile.wianjanaId);
    } else if (tile.category === "suara" && tile.suaraId) {
      suaraId = tile.suaraId;
    } else if (tile.category === "tengenan" && tile.tengenanId) {
      tengenanId = tile.tengenanId;
    }
  }

  const bases = wianjanaIds.length > 0 ? wianjanaIds : ["ha"];
  return bases.map((wianjanaId, index) => {
    const isLast = index === bases.length - 1;
    return {
      wianjanaId,
      suaraId: isLast ? suaraId : "a",
      tengenanId: isLast ? tengenanId : "none",
    };
  });
}
