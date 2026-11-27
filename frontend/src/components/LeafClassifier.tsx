import React, { useEffect, useRef, useState } from "react";
import {
  Upload,
  Leaf,
  AlertCircle,
  RefreshCw,
  Cpu,
  Layers,
  Sparkles,
  Image as ImageIcon,
  ShieldCheck,
  Activity,
  FolderDown,
  ExternalLink,
  History,
  Trash2,
  Clock,
  X,
  Camera,
} from "lucide-react";
import UTIF from "utif";
import { PredictionResult, ClassificationHistoryEntry } from "../types";
import {
  formatScientificName,
  getPhilippinePlantNames,
  normalizeSpeciesKey,
} from "../utils/philippinePlantNames";

const SAMPLE_DATASET_DRIVE_URL =
  "https://drive.google.com/drive/folders/1CJl8DwYEZho8u1QJu3m_rGY4_NNiKIrw?usp=sharing";

interface LeafClassifierProps {
  setSelectedDataset: (ds: string) => void;
  onClassifyImage: (
    file: File,
    dataset: string,
    algorithm: string,
  ) => Promise<PredictionResult>;
  onClassifyPreset: (
    presetName: string,
    dataset: string,
    algorithm: string,
  ) => Promise<PredictionResult>;
  onDualResults: (
    gbcsResult: PredictionResult,
    bcsResult: PredictionResult,
    specimenImage?: { url: string; name: string } | null,
  ) => void;
  initialGBCS?: PredictionResult | null;
  initialBCS?: PredictionResult | null;
  initialImage?: { url: string; name: string } | null;
  history: ClassificationHistoryEntry[];
  onAddHistory: (entry: ClassificationHistoryEntry) => void;
  onDeleteHistoryEntry: (id: string) => void;
  onClearHistory: () => void;
}

export const LeafClassifier: React.FC<LeafClassifierProps> = ({
  setSelectedDataset,
  onClassifyImage,
  onClassifyPreset,
  onDualResults,
  initialGBCS = null,
  initialBCS = null,
  initialImage = null,
  history,
  onAddHistory,
  onDeleteHistoryEntry,
  onClearHistory,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialImage?.url ?? null,
  );
  const [classifiedSpecimen, setClassifiedSpecimen] = useState<{
    url: string;
    name: string;
  } | null>(initialImage);
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<{
    gbcs: PredictionResult;
    bcs: PredictionResult;
  } | null>(
    initialGBCS && initialBCS ? { gbcs: initialGBCS, bcs: initialBCS } : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [showMobileResultModal, setShowMobileResultModal] =
    useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const isSmallScreen =
      typeof window !== "undefined" && window.innerWidth < 1024;
    if (showHistory || (showMobileResultModal && isSmallScreen)) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showHistory, showMobileResultModal]);

  // Pre-loaded Leaf Presets for Live Testing across Datasets
  const presetSpecimens = [
    {
      name: "Fagus sylvatica",
      dataset: "swedish",
      label: "Swedish",
      description: "European Beech (Ovate, pinnate venation)",
    },
    {
      name: "Quercus robur",
      dataset: "swedish",
      label: "Swedish",
      description: "English Oak (Lobed margins, robust blade)",
    },
    {
      name: "Acer palmatum",
      dataset: "flavia",
      label: "Flavia",
      description: "Japanese Maple (Palmately lobed blade)",
    },
    {
      name: "Ginkgo biloba",
      dataset: "flavia",
      label: "Flavia",
      description: "Ginkgo (Fan-shaped, dichotomous veins)",
    },
    {
      name: "Senna alata",
      dataset: "philippine",
      label: "Philippine",
      description: "Akapulko (Pinnate compound medicinal leaf)",
    },
    {
      name: "Leucaena leucocephala",
      dataset: "philippine",
      label: "Philippine",
      description: "Ipil-ipil (Bipinnately compound leaf)",
    },
  ];

  const readFileAsDataUrl = async (file: File): Promise<string> => {
    const lowerName = file.name.toLowerCase();
    const isTiff =
      lowerName.endsWith(".tif") ||
      lowerName.endsWith(".tiff") ||
      file.type === "image/tiff" ||
      file.type === "image/x-tiff";

    if (isTiff) {
      const buffer = await file.arrayBuffer();
      const ifds = UTIF.decode(buffer);
      if (ifds && ifds.length > 0) {
        UTIF.decodeImage(buffer, ifds[0]);
        const rgba = UTIF.toRGBA8(ifds[0]);
        const width = ifds[0].width;
        const height = ifds[0].height;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const imgData = new ImageData(
            new Uint8ClampedArray(rgba.buffer as ArrayBuffer),
            width,
            height,
          );
          ctx.putImageData(imgData, 0, 0);
          return canvas.toDataURL("image/png");
        }
      }
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Failed to read image preview"));
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      e.target.value = "";
      setSelectedFile(file);
      setActivePreset(null);
      setResults(null);
      setClassifiedSpecimen(null);
      setError(null);
      setErrorCode(null);
      setShowMobileResultModal(false);
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setPreviewUrl(dataUrl);
      } catch {
        setPreviewUrl(null);
      }
    }
  };

  const createCompactThumbnail = (dataUrl: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 96;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL("image/jpeg", 0.72));
            return;
          } catch {
            // fallback below
          }
        }
        resolve(dataUrl);
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  const handleSelectHistoryEntry = (entry: ClassificationHistoryEntry) => {
    setError(null);
    setErrorCode(null);
    setShowHistory(false);
    setShowMobileResultModal(true);
    setSelectedDataset(entry.dataset.toLowerCase());
    setResults({ gbcs: entry.gbcsResult, bcs: entry.bcsResult });
    if (entry.sourceType === "upload" && entry.thumbnailUrl) {
      const meta = { url: entry.thumbnailUrl, name: entry.imageName };
      setClassifiedSpecimen(meta);
      setActivePreset(null);
      onDualResults(entry.gbcsResult, entry.bcsResult, meta);
    } else {
      setClassifiedSpecimen(null);
      setActivePreset(entry.imageName);
      onDualResults(entry.gbcsResult, entry.bcsResult, null);
    }
  };

  const formatHistoryTime = (iso: string) => {
    try {
      const date = new Date(iso);
      return date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  const handlePresetSelect = async (preset: (typeof presetSpecimens)[0]) => {
    setActivePreset(preset.name);
    setSelectedDataset(preset.dataset);
    setSelectedFile(null);
    setPreviewUrl(null);
    setClassifiedSpecimen(null);
    setLoading(true);
    setError(null);
    setErrorCode(null);
    setShowMobileResultModal(true);

    try {
      const [gbcsRes, bcsRes] = await Promise.all([
        onClassifyPreset(preset.name, preset.dataset, "gbcs"),
        onClassifyPreset(preset.name, preset.dataset, "bcs"),
      ]);
      setResults({ gbcs: gbcsRes, bcs: bcsRes });
      onDualResults(gbcsRes, bcsRes, null);
    } catch (err: any) {
      setError(err.message || "Classification failed");
      setErrorCode(err?.code || null);
    } finally {
      setLoading(false);
    }
  };

  const handleRunClassification = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    setErrorCode(null);
    setShowMobileResultModal(true);

    try {
      const imgUrl = previewUrl ?? (await readFileAsDataUrl(selectedFile));
      const specimenMeta = { url: imgUrl, name: selectedFile.name };
      const [gbcsRes, bcsRes] = await Promise.all([
        onClassifyImage(selectedFile, "auto", "gbcs"),
        onClassifyImage(selectedFile, "auto", "bcs"),
      ]);
      if (gbcsRes.dataset) {
        setSelectedDataset(gbcsRes.dataset.toLowerCase());
      }
      setClassifiedSpecimen(specimenMeta);
      setResults({ gbcs: gbcsRes, bcs: bcsRes });
      onDualResults(gbcsRes, bcsRes, specimenMeta);
      const thumbUrl = await createCompactThumbnail(imgUrl);
      onAddHistory({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        timestamp: new Date().toISOString(),
        sourceType: "upload",
        imageName: selectedFile.name,
        thumbnailUrl: thumbUrl,
        dataset: gbcsRes.dataset || "swedish",
        gbcsResult: gbcsRes,
        bcsResult: bcsRes,
      });
    } catch (err: any) {
      setResults(null);
      setClassifiedSpecimen(null);
      setError(err.message || "Classification failed");
      setErrorCode(err?.code || null);
    } finally {
      setLoading(false);
    }
  };

  const renderModelResultCard = (
    modelResult: PredictionResult,
    isGBCS: boolean,
  ) => {
    const reductionPct = (
      ((2048 - modelResult.featureCount) / 2048) *
      100
    ).toFixed(1);
    const isPhilippine =
      modelResult.dataset?.toLowerCase().includes("philippine") ?? false;
    const phNames = isPhilippine
      ? getPhilippinePlantNames(modelResult.predictedClass, modelResult.dataset)
      : null;
    const localName = isPhilippine
      ? modelResult.localName || phNames?.local || null
      : null;
    const commonName = isPhilippine
      ? modelResult.commonName || phNames?.common || null
      : null;
    const displaySpecies = isPhilippine
      ? formatScientificName(modelResult.predictedClass)
      : modelResult.predictedClass;

    return (
      <div className="rounded-xl p-3.5 bg-slate-950/60 border border-slate-800 space-y-3 flex flex-col justify-between">
        <div className="space-y-3">
          {/* Model Header & Method Difference Subtitle */}
          <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-800/80">
            <div className="p-1.5 rounded-lg shrink-0 bg-slate-900 text-slate-300 border border-slate-800">
              {isGBCS ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <Activity className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white leading-tight">
                {isGBCS ? "Proposed GBCS" : "Baseline BCS"}
              </div>
              <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                {isGBCS
                  ? "Crossover, Mutation & Correlation Fitness"
                  : "Standard Lévy Flight Selection"}
              </div>
            </div>
          </div>

          {/* Primary Species Box */}
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
              Predicted Species
            </div>
            <div className="text-base font-extrabold text-white capitalize italic leading-tight">
              {displaySpecies}
            </div>

            {isPhilippine && (localName || commonName) && (
              <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1.5 sm:space-y-1 text-xs">
                {localName && (
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3">
                    <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 shrink-0">
                      Local (Tagalog / Bisaya)
                    </span>
                    <span className="font-bold text-emerald-400 sm:text-right break-words">
                      {localName}
                    </span>
                  </div>
                )}
                {commonName && (
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3">
                    <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 shrink-0">
                      Common English
                    </span>
                    <span className="font-medium text-slate-200 sm:text-right break-words">
                      {commonName}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Top-3 Candidates Ranking */}
          {modelResult.topPredictions && modelResult.topPredictions.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/90 space-y-2">
              <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider flex items-center justify-between">
                <span>Top-3 Candidates</span>
                <span className="font-mono text-[10px] text-slate-400">Confidence</span>
              </div>
              <div className="space-y-1.5">
                {modelResult.topPredictions.map((cand, idx) => {
                  const candPh = isPhilippine
                    ? getPhilippinePlantNames(cand.label, modelResult.dataset)
                    : null;
                  const candLocal = isPhilippine ? (cand.localName || candPh?.local || null) : null;
                  const candCommon = isPhilippine ? (cand.commonName || candPh?.common || null) : null;
                  const candDisplay = isPhilippine ? formatScientificName(cand.label) : cand.label;

                  return (
                    <div key={cand.label} className="p-2 rounded-lg bg-slate-900/80 border border-slate-800/80">
                      <div className="flex items-center justify-between text-xs mb-0.5 gap-2">
                        <div className="flex items-center space-x-1.5 min-w-0">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                              idx === 0
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <span
                            className={`font-semibold italic truncate ${
                              idx === 0 ? "text-white" : "text-slate-200"
                            }`}
                          >
                            {candDisplay}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-xs font-bold shrink-0 ${
                            idx === 0 ? "text-emerald-400" : "text-slate-300"
                          }`}
                        >
                          {cand.confidence.toFixed(1)}%
                        </span>
                      </div>
                      {isPhilippine && (candLocal || candCommon) && (
                        <div className="text-[11px] text-slate-400 mb-1 pl-6 leading-tight">
                          {candLocal && <span className="text-slate-300 font-medium">{candLocal}</span>}
                          {candLocal && candCommon && <span className="mx-1 text-slate-600">&bull;</span>}
                          {candCommon && <span>{candCommon}</span>}
                        </div>
                      )}
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            idx === 0
                              ? "bg-emerald-500"
                              : idx === 1
                                ? "bg-slate-500"
                                : "bg-slate-700"
                          }`}
                          style={{ width: `${Math.min(100, Math.max(5, cand.confidence))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Feature Statistics */}
        <div className="grid grid-cols-2 gap-2.5 pt-0.5">
          <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold mb-0.5 flex items-center space-x-1">
              <Layers className="w-3 h-3 text-slate-400 shrink-0" />
              <span>Active Features</span>
            </div>
            <div className="text-sm font-extrabold text-white font-mono">
              {modelResult.featureCount} <span className="text-[11px] text-slate-400 font-normal">/ 2048</span>
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold mb-0.5 flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-slate-400 shrink-0" />
              <span>Reduction</span>
            </div>
            <div className="text-sm font-extrabold text-white font-mono">
              {reductionPct}%
            </div>
          </div>
        </div>
      </div>
    );
  };

  const sameSpecies =
    results &&
    normalizeSpeciesKey(results.gbcs.predictedClass) ===
      normalizeSpeciesKey(results.bcs.predictedClass);
  const gbcsTopConf =
    results?.gbcs.topPredictions?.[0]?.confidence ??
    (results ? results.gbcs.confidenceScore * 100 : 0);
  const bcsTopConf =
    results?.bcs.topPredictions?.[0]?.confidence ??
    (results ? results.bcs.confidenceScore * 100 : 0);
  const featureDelta = results
    ? Math.abs(results.gbcs.featureCount - results.bcs.featureCount)
    : 0;

  const renderClassificationBody = () => {
    if (loading) {
      return (
        <div
          className={`${
            selectedFile ? "min-h-[160px] lg:h-[220px]" : "min-h-[150px] lg:h-44"
          } flex flex-col items-center justify-center text-center space-y-3 transition-all`}
        >
          <div className="w-10 h-10 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin flex items-center justify-center">
            <Leaf className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-200">
              Classifying Plant Leaf...
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Identifying plant leaf and evaluating GBCS &amp; BCS models
            </p>
          </div>
        </div>
      );
    }

    if (error) {
      if (
        errorCode === "NOT_A_LEAF" ||
        error.toLowerCase().includes("not identified as a leaf") ||
        error.toLowerCase().includes("feature extraction failed")
      ) {
        return (
          <div
            className={`${
              selectedFile
                ? "min-h-[160px] lg:min-h-[220px]"
                : "min-h-[150px] lg:min-h-[176px]"
            } p-4 sm:p-5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 flex flex-col items-center justify-center text-center space-y-2.5`}
          >
            <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-amber-400" />
            </div>
            <div className="space-y-1 max-w-md">
              <div className="text-sm font-bold text-amber-300">
                Not Identified as a Leaf
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {errorCode === "NOT_A_LEAF"
                  ? error
                  : "The uploaded image was not identified as a leaf. Classification was stopped."}
              </p>
              <p className="text-[11px] text-slate-400 pt-1">
                Please upload a clear, centered photo of a plant leaf.
              </p>
            </div>
          </div>
        );
      }

      return (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start space-x-3">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Inference Error</div>
            <div className="mt-0.5">{error}</div>
          </div>
        </div>
      );
    }

    if (results) {
      return (
        <div className="space-y-3">
          {/* Classified Image Preview */}
          {classifiedSpecimen ? (
            <div className="flex items-center space-x-3 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <div className="w-14 h-14 rounded-lg bg-slate-900 border border-slate-800 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={classifiedSpecimen.url}
                  alt={classifiedSpecimen.name}
                  className="w-full h-full object-contain rounded"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">
                  Evaluated Leaf Image
                </div>
                <div className="text-xs font-bold text-white truncate mt-0.5">
                  {classifiedSpecimen.name}
                </div>
                <div className="text-xs text-slate-300 capitalize mt-0.5">
                  Identified plant leaf:{" "}
                  <strong className="text-emerald-400 font-bold">
                    {results.gbcs.dataset} Leaf
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
              <div className="text-slate-300">
                Sample Leaf:{" "}
                <strong className="text-white italic">{activePreset}</strong>
              </div>
              <div className="text-slate-300 capitalize">
                Identified plant leaf:{" "}
                <strong className="text-emerald-400 font-bold">
                  {results.gbcs.dataset} Leaf
                </strong>
              </div>
            </div>
          )}

          {/* Objective Model Differences Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y divide-slate-800/80 sm:divide-y-0 sm:gap-2.5 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/90 text-xs">
            <div className="px-2 py-1.5 sm:py-0.5 flex items-center justify-between sm:block">
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                Species Agreement
              </div>
              <div
                className={`font-bold sm:mt-0.5 ${sameSpecies ? "text-emerald-400" : "text-amber-400"}`}
              >
                {sameSpecies ? "Matching" : "Divergent"}
              </div>
            </div>
            <div className="px-2 py-1.5 sm:py-0.5 sm:border-l sm:border-slate-800 flex items-center justify-between sm:block">
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                Top-1 Confidence
              </div>
              <div className="font-mono font-bold text-white sm:mt-0.5">
                <span>{gbcsTopConf.toFixed(1)}%</span>
                <span className="text-slate-500 mx-1.5">vs</span>
                <span>{bcsTopConf.toFixed(1)}%</span>
              </div>
            </div>
            <div className="px-2 py-1.5 sm:py-0.5 sm:border-l sm:border-slate-800 flex items-center justify-between sm:block">
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                Feature Delta
              </div>
              <div className="font-mono font-bold text-white sm:mt-0.5">
                Δ {featureDelta} features
              </div>
            </div>
          </div>

          {/* Side-by-Side GBCS & BCS Result Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {renderModelResultCard(results.gbcs, true)}
            {renderModelResultCard(results.bcs, false)}
          </div>
        </div>
      );
    }

    return (
      <div
        className={`${
          selectedFile ? "min-h-[140px] lg:h-[220px]" : "min-h-[130px] lg:h-44"
        } flex flex-col items-center justify-center text-center space-y-2 text-slate-400 transition-all px-4`}
      >
        <Leaf className="w-8 h-8 text-slate-700" />
        <p className="text-xs">
          Upload a plant leaf image or select a sample leaf to compare model
          outputs.
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Module Title Bar */}
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center space-x-2">
            <Leaf className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Plant Leaf Classification</span>
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Upload a plant leaf image or select a sample leaf to evaluate both
            classification models.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHistory(true)}
          className="inline-flex items-center space-x-2 px-3.5 sm:px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800/90 text-slate-200 hover:text-white border border-slate-700/80 hover:border-emerald-500/40 text-xs font-semibold transition-all shrink-0 cursor-pointer"
        >
          <History className="w-3.5 h-3.5 text-emerald-400" />
          <span>History</span>
          {history.length > 0 && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {history.length}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)] gap-5">
        {/* Left Column: Image Upload & Presets */}
        <div className="space-y-5">
          {/* Drag & Drop Upload Zone */}
          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center space-x-2">
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>Plant Leaf Image</span>
            </h3>

            <label className="group relative flex flex-col items-center justify-center h-44 border-2 border-dashed border-slate-700/80 hover:border-emerald-500/80 rounded-xl cursor-pointer bg-slate-950/40 hover:bg-slate-950/70 transition-all">
              {previewUrl ? (
                <div className="relative w-full h-full p-2 flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Plant leaf preview"
                    loading="lazy"
                    decoding="async"
                    className="max-h-40 rounded-lg object-contain"
                  />
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                    <span className="text-xs font-semibold text-white bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-700">
                      Change Photo
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200 mb-0.5">
                    Drag and drop image, or{" "}
                    <span className="text-emerald-400">browse file</span>
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Supports PNG, JPG, WEBP, or TIF formats
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.tif,.tiff"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {/* Mobile-Only Camera & Gallery Capture Controls */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="grid grid-cols-2 gap-2.5 mt-3 sm:hidden">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={loading}
                className="flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-semibold text-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>{selectedFile ? "Retake Photo" : "Take Photo"}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                className="flex items-center justify-center space-x-2 px-3 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-semibold text-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0 text-slate-400" />
                <span>{selectedFile ? "Change File" : "Upload Photo"}</span>
              </button>
            </div>
            <p className="mt-2 text-[10px] text-slate-400 leading-snug sm:hidden">
              For best real-time accuracy, center a single flat leaf in good lighting (plain light background recommended).
            </p>

            {selectedFile && (
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-2">
                <span className="text-xs text-slate-400 truncate">
                  File: {selectedFile.name}
                </span>
                <button
                  onClick={handleRunClassification}
                  disabled={loading}
                  className="flex items-center justify-center space-x-2 px-3.5 py-2.5 sm:py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs hover:opacity-95 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50 shrink-0 w-full sm:w-auto cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Classifying...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Classify Plant Leaf</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Mobile-only quick reopen button when a result already exists */}
            {(results || error) && !loading && !showMobileResultModal && (
              <button
                type="button"
                onClick={() => setShowMobileResultModal(true)}
                className="mt-3 w-full flex items-center justify-center space-x-2 px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-all lg:hidden cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>View Latest Classification Result</span>
              </button>
            )}
          </div>

          {/* Get Sample Leaf Images Card */}
          <div className="glass-card rounded-2xl p-4 border border-slate-800 flex items-start space-x-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
              <FolderDown className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-white leading-tight">
                Sample Leaf Dataset
              </h3>
              <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                Looking for leaves to try?{" "}
                <a
                  href={SAMPLE_DATASET_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-2 decoration-emerald-500/50 transition-colors"
                >
                  <span>Download sample photos</span>
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>{" "}
                from our Google Drive collection covering Swedish, Flavia, and Philippine plant species.
              </p>
            </div>
          </div>

          {/* Sample Leaves Presets */}
          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1 flex items-center space-x-2">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>Sample Plant Leaves</span>
            </h3>
            <p className="text-[11px] text-slate-400 mb-2.5">
              Pre-configured leaf samples across all three datasets.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {presetSpecimens.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handlePresetSelect(preset)}
                  disabled={loading}
                  className={`group relative p-2.5 rounded-xl border text-left transition-all ${
                    activePreset === preset.name
                      ? "bg-emerald-500/10 border-emerald-500 text-white ring-1 ring-emerald-500/30"
                      : "bg-slate-950/50 border-slate-800/80 hover:border-slate-700 text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-xs font-medium text-emerald-400 italic truncate">
                      {preset.name}
                    </span>
                    <span className="text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800 shrink-0">
                      {preset.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">
                    {preset.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Desktop Side-by-Side): Dual Prediction Results */}
        <div className="hidden lg:block min-w-0 space-y-5">
          <div className="glass-card rounded-2xl p-4 border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center space-x-2">
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                <span>Classification Output</span>
              </h3>
            </div>

            {renderClassificationBody()}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Pop-Up Result Modal (No Scrolling Down Required) */}
      {showMobileResultModal && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4"
          onClick={() => setShowMobileResultModal(false)}
        >
          <div
            className="glass-card w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Sticky Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 bg-slate-950/90 shrink-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span>Classification Output</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowMobileResultModal(false)}
                aria-label="Close classification result"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Result Content */}
            <div className="p-4 overflow-y-auto flex-1">
              {renderClassificationBody()}
            </div>

            {/* Modal Footer Action */}
            {!loading && (
              <div className="px-4 py-3 border-t border-slate-800 bg-slate-950/90 shrink-0">
                
              </div>
            )}
          </div>
        </div>
      )}

      {/* Classification History Modal (Shown Only When Clicking "History") */}
      {showHistory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4"
          onClick={() => setShowHistory(false)}
        >
          <div
            className="glass-card w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl p-4 sm:p-5 border border-slate-700/80 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <History className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Classification History
                </h3>
                {history.length > 0 && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                    {history.length}
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="inline-flex items-center space-x-1 text-xs text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  aria-label="Close history"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-2 text-slate-400">
                <Clock className="w-6 h-6 text-slate-600" />
                <p className="text-xs">
                  No plant leaves classified yet. Classified leaves will be logged here.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                {history.map((entry) => {
                  const isPh = entry.dataset.toLowerCase().includes("philippine");
                  const gbcsSpecies = isPh
                    ? formatScientificName(entry.gbcsResult.predictedClass)
                    : entry.gbcsResult.predictedClass;
                  const bcsSpecies = isPh
                    ? formatScientificName(entry.bcsResult.predictedClass)
                    : entry.bcsResult.predictedClass;
                  const phInfo = isPh
                    ? getPhilippinePlantNames(entry.gbcsResult.predictedClass, entry.dataset)
                    : null;
                  const localLabel = isPh
                    ? entry.gbcsResult.localName || phInfo?.local || null
                    : null;
                  const matching =
                    normalizeSpeciesKey(entry.gbcsResult.predictedClass) ===
                    normalizeSpeciesKey(entry.bcsResult.predictedClass);
                  const gbcsPct =
                    entry.gbcsResult.topPredictions?.[0]?.confidence ??
                    entry.gbcsResult.confidenceScore * 100;
                  const bcsPct =
                    entry.bcsResult.topPredictions?.[0]?.confidence ??
                    entry.bcsResult.confidenceScore * 100;

                  return (
                    <div
                      key={entry.id}
                      onClick={() => handleSelectHistoryEntry(entry)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSelectHistoryEntry(entry);
                        }
                      }}
                      className="group flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/70 hover:bg-slate-900/90 border border-slate-800/80 hover:border-slate-700 transition-all cursor-pointer"
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        <div className="w-11 h-11 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                          {entry.thumbnailUrl ? (
                            <img
                              src={entry.thumbnailUrl}
                              alt={entry.imageName}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Leaf className="w-4 h-4 text-emerald-400/80" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-xs sm:text-sm font-bold text-white italic capitalize truncate">
                              {gbcsSpecies}
                            </span>
                            {localLabel && (
                              <span className="text-xs font-medium text-emerald-400 truncate">
                                ({localLabel})
                              </span>
                            )}
                            <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 capitalize shrink-0">
                              {entry.dataset} Leaf
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400 mt-0.5">
                            <span className="truncate max-w-[140px] sm:max-w-[180px]">{entry.imageName}</span>
                            <span className="text-slate-600">&bull;</span>
                            <span className="font-mono text-slate-300">
                              GBCS {gbcsPct.toFixed(1)}% / BCS {bcsPct.toFixed(1)}%
                            </span>
                            {!matching && (
                              <>
                                <span className="text-slate-600">&bull;</span>
                                <span className="text-amber-400 italic truncate max-w-[140px] sm:max-w-[160px]">
                                  BCS: {bcsSpecies}
                                </span>
                              </>
                            )}
                            <span className="text-[10px] text-slate-500 sm:hidden w-full">
                              {formatHistoryTime(entry.timestamp)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        <span className="text-[11px] text-slate-500 hidden sm:inline">
                          {formatHistoryTime(entry.timestamp)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteHistoryEntry(entry.id);
                          }}
                          title="Remove from history"
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800/80 opacity-70 group-hover:opacity-100 transition-all cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
