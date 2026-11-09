export interface PhilippinePlantNameInfo {
  local: string;
  common: string;
}

export const PH_PLANT_COMMON_NAMES: Record<string, PhilippinePlantNameInfo> = {
  "hibiscus rosa-sinensis": { local: "Gumamela / Kayanga", common: "Chinese Hibiscus" },
  "psidium guajava": { local: "Bayabas", common: "Guava" },
  "antidesma bunius": { local: "Bignay / Bugnay", common: "Chinese Laurel" },
  "vitex negundo": { local: "Lagundi", common: "Five-leaved Chaste Tree" },
  "moringa oleifera": { local: "Malunggay / Kamunggay", common: "Moringa / Horseradish Tree" },
  "blumea balsamifera": { local: "Sambong / Gabon", common: "Ngai Camphor" },
  "origanum vulgare": { local: "Oregano / Kalabo", common: "Oregano" },
  "pepromia pellucida": { local: "Pansit-pansitan / Sinaw-sinaw", common: "Shiny Bush / Pepper Elder" },
  "peperomia pellucida": { local: "Pansit-pansitan / Sinaw-sinaw", common: "Shiny Bush / Pepper Elder" },
  "centella asiatica": { local: "Takip-kohol / Yahong-yahong", common: "Gotu Kola / Indian Pennywort" },
  "coleus scutellarioides": { local: "Mayana", common: "Coleus / Painted Nettle" },
  "phyllanthus niruri": { local: "Sampa-sampalukan / San Pedro", common: "Stonebreaker / Gale of the Wind" },
  "corchorus olitorius": { local: "Saluyot / Tugabang", common: "Jute Mallow" },
  "momordica charantia": { local: "Ampalaya / Paliya", common: "Bitter Melon / Bitter Gourd" },
  "euphorbia hirta": { local: "Tawa-tawa / Mangagaw", common: "Asthma Plant" },
  "curcuma longa": { local: "Luyang Dilaw / Dulaw", common: "Turmeric" },
  "carmona retusa": { local: "Tsaang Gubat / Alangitngit", common: "Fukien Tea / Wild Tea" },
  "senna alata": { local: "Akapulko / Asunting", common: "Ringworm Bush / Candle Bush" },
  "mentha cordifolia opiz": { local: "Yerba Buena", common: "Philippine Mint" },
  "mentha cordifolia": { local: "Yerba Buena", common: "Philippine Mint" },
  "capsicum frutescens": { local: "Siling Labuyo / Kulikot", common: "Bird's Eye Chili" },
  "jatropha curcas": { local: "Tuba-tuba / Kasla", common: "Physic Nut" },
  "ocimum basilicum": { local: "Sulasi / Sangig", common: "Sweet Basil" },
  "nerium oleander": { local: "Adelfa", common: "Oleander" },
  "pandanus amaryllifolius": { local: "Pandan / Pandan-mabango", common: "Fragrant Screwpine / Pandan" },
  "aloe barbadensis miller": { local: "Sabila", common: "Aloe Vera" },
  "aloe barbadensis": { local: "Sabila", common: "Aloe Vera" },
  "lagerstroemia speciosa": { local: "Banaba", common: "Queen's Crape Myrtle" },
  "averrhoea bilimbi": { local: "Kamias / Iba", common: "Bilimbi / Cucumber Tree" },
  "averrhoa bilimbi": { local: "Kamias / Iba", common: "Bilimbi / Cucumber Tree" },
  "annona muricata": { local: "Guyabano / Labana", common: "Soursop" },
  "citrus aurantiifolia": { local: "Dayap / Sua", common: "Key Lime" },
  "premna odorata": { local: "Alagaw / Abgao", common: "Fragrant Premna" },
  "gliricidia sepium": { local: "Kakawate / Madre de Cacao", common: "Quickstick / Mexican Lilac" },
  "citrus sinensis": { local: "Kahel / Dalandan", common: "Sweet Orange" },
  "mangifera indica": { local: "Mangga", common: "Mango" },
  "citrus microcarpa": { local: "Calamansi / Lemonsito", common: "Calamondin / Philippine Lime" },
  "impatiens balsamina": { local: "Kamantigui / Surangga", common: "Garden Balsam / Touch-me-not" },
  "arachis hypogaea": { local: "Mani", common: "Peanut / Groundnut" },
  "tamarindus indica": { local: "Sampalok / Sambag", common: "Tamarind" },
  "leucaena leucocephala": { local: "Ipil-ipil / Kabahero", common: "White Leadtree" },
  "ipomoea batatas": { local: "Kamote", common: "Sweet Potato" },
  "manihot esculenta": { local: "Kamoteng Kahoy / Balanghoy", common: "Cassava" },
  "citrus maxima": { local: "Suha / Lukban / Buongon", common: "Pomelo" },
};

/**
 * Normalizes raw model or folder labels (e.g. "1Hibiscus rosa-sinensis(HRS)")
 * into lowercase scientific keys (e.g. "hibiscus rosa-sinensis").
 */
export function normalizeSpeciesKey(rawLabel: string): string {
  if (!rawLabel) return "";
  return rawLabel
    .replace(/^\d+[\s._-]*/, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Formats a raw prediction label by removing folder index numbers and parenthetical codes
 * while preserving clean scientific capitalization.
 */
export function formatScientificName(rawLabel: string): string {
  if (!rawLabel) return "";
  const cleaned = rawLabel
    .replace(/^\d+[\s._-]*/, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return rawLabel;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Strictly returns Philippine Local Name (Tagalog / Bisaya) and Common English Name
 * ONLY when the dataset is "philippine". Returns null for Swedish and Flavia datasets.
 */
export function getPhilippinePlantNames(
  speciesLabel: string,
  dataset?: string
): PhilippinePlantNameInfo | null {
  if (!dataset || !dataset.toLowerCase().includes("philippine")) {
    return null;
  }

  const key = normalizeSpeciesKey(speciesLabel);
  if (!key) return null;

  if (PH_PLANT_COMMON_NAMES[key]) {
    return PH_PLANT_COMMON_NAMES[key];
  }

  for (const [dictKey, info] of Object.entries(PH_PLANT_COMMON_NAMES)) {
    if (key.includes(dictKey) || dictKey.includes(key)) {
      return info;
    }
  }

  return null;
}
