import React, { useState } from 'react';
import { Upload, Leaf, AlertCircle, RefreshCw, Cpu, Layers, Sparkles, Image as ImageIcon, ShieldCheck, Activity } from 'lucide-react';
import { PredictionResult } from '../types';

interface LeafClassifierProps {
  selectedDataset: string;
  setSelectedDataset: (ds: string) => void;
  onClassifyImage: (file: File, dataset: string, algorithm: string) => Promise<PredictionResult>;
  onClassifyPreset: (presetName: string, dataset: string, algorithm: string) => Promise<PredictionResult>;
  onDualResults: (
    gbcsResult: PredictionResult,
    bcsResult: PredictionResult,
    specimenImage?: { url: string; name: string } | null
  ) => void;
  initialGBCS?: PredictionResult | null;
  initialBCS?: PredictionResult | null;
  initialImage?: { url: string; name: string } | null;
}

export const LeafClassifier: React.FC<LeafClassifierProps> = ({
  selectedDataset,
  setSelectedDataset,
  onClassifyImage,
  onClassifyPreset,
  onDualResults,
  initialGBCS = null,
  initialBCS = null,
  initialImage = null,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialImage?.url ?? null);
  const [classifiedSpecimen, setClassifiedSpecimen] = useState<{ url: string; name: string } | null>(initialImage);
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<{ gbcs: PredictionResult; bcs: PredictionResult } | null>(
    initialGBCS && initialBCS ? { gbcs: initialGBCS, bcs: initialBCS } : null
  );
  const [error, setError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // Pre-loaded Leaf Presets for Live Testing across Datasets
  const presetSpecimens = [
    { name: 'Fagus sylvatica', dataset: 'swedish', label: 'Swedish Leaf 1', description: 'European Beech (Ovate, pinnate venation)' },
    { name: 'Quercus robur', dataset: 'swedish', label: 'Swedish Leaf 2', description: 'English Oak (Lobed margins, robust blade)' },
    { name: 'Acer palmatum', dataset: 'flavia', label: 'Flavia Leaf 1', description: 'Japanese Maple (Palmately lobed blade)' },
    { name: 'Ginkgo biloba', dataset: 'flavia', label: 'Flavia Leaf 2', description: 'Ginkgo (Fan-shaped, dichotomous veins)' },
    { name: 'Senna alata', dataset: 'philippine', label: 'Philippine Leaf 1', description: 'Akapulko (Pinnate compound medicinal leaf)' },
    { name: 'Leucaena leucocephala', dataset: 'philippine', label: 'Philippine Leaf 2', description: 'Ipil-ipil (Bipinnately compound leaf)' },
    { name: 'Phyllanthus niruri', dataset: 'philippine', label: 'Philippine Leaf 3', description: 'Sampasampalukan (Medicinal herbal leaf)' },
    { name: 'Mentha cordifolia Opiz', dataset: 'philippine', label: 'Philippine Leaf 4', description: 'Yerba Buena (Aromatic crenate-serrate medicinal leaf)' },
  ];

  const filteredPresets = presetSpecimens.filter(p => p.dataset.toLowerCase() === selectedDataset.toLowerCase());
  const activePresetsToDisplay = filteredPresets.length > 0 ? filteredPresets : presetSpecimens;

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read image preview'));
      reader.readAsDataURL(file);
    });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setActivePreset(null);
      setResults(null);
      setClassifiedSpecimen(null);
      setError(null);
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setPreviewUrl(dataUrl);
      } catch {
        setPreviewUrl(null);
      }
    }
  };

  const handlePresetSelect = async (preset: typeof presetSpecimens[0]) => {
    setActivePreset(preset.name);
    setSelectedFile(null);
    setPreviewUrl(null);
    setClassifiedSpecimen(null);
    setLoading(true);
    setError(null);

    try {
      const [gbcsRes, bcsRes] = await Promise.all([
        onClassifyPreset(preset.name, preset.dataset, 'gbcs'),
        onClassifyPreset(preset.name, preset.dataset, 'bcs'),
      ]);
      setResults({ gbcs: gbcsRes, bcs: bcsRes });
      onDualResults(gbcsRes, bcsRes, null);
    } catch (err: any) {
      setError(err.message || 'Classification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRunClassification = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);

    try {
      const imgUrl = previewUrl ?? (await readFileAsDataUrl(selectedFile));
      const specimenMeta = { url: imgUrl, name: selectedFile.name };
      const [gbcsRes, bcsRes] = await Promise.all([
        onClassifyImage(selectedFile, selectedDataset, 'gbcs'),
        onClassifyImage(selectedFile, selectedDataset, 'bcs'),
      ]);
      setClassifiedSpecimen(specimenMeta);
      setResults({ gbcs: gbcsRes, bcs: bcsRes });
      onDualResults(gbcsRes, bcsRes, specimenMeta);
    } catch (err: any) {
      setError(err.message || 'Classification failed');
    } finally {
      setLoading(false);
    }
  };

  const renderModelResultCard = (modelResult: PredictionResult, isGBCS: boolean) => {
    const reductionPct = (((2048 - modelResult.featureCount) / 2048) * 100).toFixed(1);
    return (
      <div
        className={`rounded-xl p-4 border space-y-3.5 ${
          isGBCS
            ? 'bg-slate-950/60 border-emerald-500/30'
            : 'bg-slate-950/60 border-slate-800'
        }`}
      >
        {/* Model Header & Method Difference Subtitle */}
        <div className="flex items-start space-x-2.5 pb-2.5 border-b border-slate-800/80">
          <div
            className={`p-1.5 rounded-lg mt-0.5 shrink-0 ${
              isGBCS
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}
          >
            {isGBCS ? <ShieldCheck className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
          </div>
          <div>
            <div className="text-xs font-bold text-white">
              {isGBCS ? 'Proposed GBCS' : 'Baseline BCS'}
            </div>
            <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
              {isGBCS
                ? 'Crossover, Mutation & Correlation Fitness'
                : 'Standard Lévy Flight Selection'}
            </div>
          </div>
        </div>

        {/* Primary Species Badge */}
        <div
          className={`p-3.5 rounded-xl bg-gradient-to-br from-slate-900 to-slate-950 border ${
            isGBCS ? 'border-emerald-500/30' : 'border-slate-800'
          }`}
        >
          <div
            className={`text-[10px] font-semibold uppercase tracking-wider mb-0.5 ${
              isGBCS ? 'text-emerald-400' : 'text-slate-400'
            }`}
          >
            Predicted Species
          </div>
          <div className="text-base font-extrabold text-white capitalize italic">
            {modelResult.predictedClass}
          </div>
        </div>

        {/* Top-3 Candidates Ranking */}
        {modelResult.topPredictions && modelResult.topPredictions.length > 0 && (
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/90 space-y-2">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center justify-between">
              <span>Top-3 Candidates</span>
              <span className={`font-mono text-[9px] ${isGBCS ? 'text-emerald-400' : 'text-slate-400'}`}>
                Confidence
              </span>
            </div>
            <div className="space-y-2">
              {modelResult.topPredictions.map((cand, idx) => (
                <div key={cand.label} className="p-2 rounded-lg bg-slate-900/80 border border-slate-800/80">
                  <div className="flex items-center justify-between text-xs mb-1 gap-2">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          idx === 0
                            ? isGBCS
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-700/70 text-slate-200 border border-slate-600'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span className="font-semibold text-slate-200 italic truncate">{cand.label}</span>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold shrink-0 ${
                        isGBCS ? 'text-emerald-400' : 'text-slate-200'
                      }`}
                    >
                      {cand.confidence.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isGBCS
                          ? idx === 0
                            ? 'bg-emerald-500'
                            : idx === 1
                              ? 'bg-teal-500'
                              : 'bg-slate-600'
                          : idx === 0
                            ? 'bg-slate-400'
                            : idx === 1
                              ? 'bg-slate-500'
                              : 'bg-slate-700'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(5, cand.confidence))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Feature Statistics */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold mb-0.5 flex items-center space-x-1">
              <Layers className={`w-3 h-3 ${isGBCS ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>Active Features</span>
            </div>
            <div className="text-sm font-extrabold text-white font-mono">
              {modelResult.featureCount} <span className="text-[11px] text-slate-400 font-normal">/ 2048</span>
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold mb-0.5 flex items-center space-x-1">
              <Sparkles className={`w-3 h-3 ${isGBCS ? 'text-teal-400' : 'text-amber-400'}`} />
              <span>Reduction</span>
            </div>
            <div className={`text-sm font-extrabold font-mono ${isGBCS ? 'text-teal-400' : 'text-amber-400'}`}>
              {reductionPct}%
            </div>
          </div>
        </div>
      </div>
    );
  };

  const sameSpecies =
    results &&
    results.gbcs.predictedClass.trim().toLowerCase() ===
      results.bcs.predictedClass.trim().toLowerCase();
  const gbcsTopConf = results?.gbcs.topPredictions?.[0]?.confidence ?? (results ? results.gbcs.confidenceScore * 100 : 0);
  const bcsTopConf = results?.bcs.topPredictions?.[0]?.confidence ?? (results ? results.bcs.confidenceScore * 100 : 0);
  const featureDelta = results ? Math.abs(results.gbcs.featureCount - results.bcs.featureCount) : 0;

  return (
    <div className="space-y-6">
      {/* Module Title Bar */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <Leaf className="w-5 h-5 text-emerald-400" />
          <span>Plant Leaf Classification</span>
        </h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Upload a plant leaf image or select a sample leaf to evaluate both classification models.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Image Upload & Presets */}
        <div className="lg:col-span-5 space-y-6">
          {/* Drag & Drop Upload Zone */}
          <div className="glass-card rounded-2xl p-5 border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center space-x-2">
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>Plant Leaf Image</span>
            </h3>

            <label className="group relative flex flex-col items-center justify-center h-48 border-2 border-dashed border-slate-700/80 hover:border-emerald-500/80 rounded-xl cursor-pointer bg-slate-950/40 hover:bg-slate-950/70 transition-all">
              {previewUrl ? (
                <div className="relative w-full h-full p-2 flex items-center justify-center">
                  <img src={previewUrl} alt="Plant leaf preview" loading="lazy" decoding="async" className="max-h-44 rounded-lg object-contain" />
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                    <span className="text-xs font-semibold text-white bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-700">Change Photo</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200 mb-0.5">
                    Drag and drop image, or <span className="text-emerald-400">browse file</span>
                  </p>
                  <p className="text-[11px] text-slate-400">Supports PNG, JPG, or WEBP formats</p>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>

            {selectedFile && (
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-slate-400 truncate max-w-[220px]">File: {selectedFile.name}</span>
                <button
                  onClick={handleRunClassification}
                  disabled={loading}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs hover:opacity-95 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
                >
                  {loading ? (
                    <><RefreshCw className="w-3.5 h-3.5 animate-spin" /><span>Classifying...</span></>
                  ) : (
                    <><Sparkles className="w-3.5 h-3.5" /><span>Classify Plant Leaf</span></>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Sample Leaves Presets */}
          <div className="glass-card rounded-2xl p-5 border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1 flex items-center space-x-2">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>Sample Plant Leaves ({selectedDataset.toUpperCase()})</span>
            </h3>
            <p className="text-[11px] text-slate-400 mb-3">Pre-configured leaf samples for quick evaluation.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activePresetsToDisplay.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handlePresetSelect(preset)}
                  disabled={loading}
                  className={`group relative p-3 rounded-xl border text-left transition-all ${
                    activePreset === preset.name
                      ? 'bg-emerald-500/10 border-emerald-500 text-white ring-2 ring-emerald-500/30'
                      : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="text-xs font-medium text-emerald-400 italic mb-0.5">{preset.name}</div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{preset.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Dual Prediction Results & Model Differences */}
        <div className="lg:col-span-7">
          <div className="glass-card rounded-2xl p-5 border border-slate-800 sticky top-24">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center space-x-2">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>Classification Output</span>
            </h3>

            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-10 h-10 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">Classifying Plant Leaf...</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Extracting Inception-V3 features and running Oracle Tribuo inference</p>
                </div>
              </div>
            ) : error ? (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start space-x-3">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Inference Error</div>
                  <div className="mt-0.5">{error}</div>
                </div>
              </div>
            ) : results ? (
              <div className="space-y-4">
                {/* Classified Image Preview */}
                {classifiedSpecimen && (
                  <div className="flex items-center space-x-3.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                    <div className="w-16 h-16 rounded-lg bg-slate-900 border border-slate-800 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={classifiedSpecimen.url}
                        alt={classifiedSpecimen.name}
                        className="w-full h-full object-contain rounded"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase font-semibold tracking-wider text-emerald-400">
                        Evaluated Leaf Image
                      </div>
                      <div className="text-xs font-bold text-slate-200 truncate mt-0.5">
                        {classifiedSpecimen.name}
                      </div>
                      <div className="text-[11px] text-slate-400 capitalize mt-0.5">
                        Dataset: {results.gbcs.dataset}
                      </div>
                    </div>
                  </div>
                )}

                {/* Objective Model Differences Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800/90 text-xs">
                  <div className="px-2 py-1">
                    <div className="text-[10px] uppercase font-semibold text-slate-400">Species Agreement</div>
                    <div className={`font-bold mt-0.5 ${sameSpecies ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {sameSpecies ? 'Matching' : 'Divergent'}
                    </div>
                  </div>
                  <div className="px-2 py-1 sm:border-l sm:border-slate-800">
                    <div className="text-[10px] uppercase font-semibold text-slate-400">Top-1 Confidence</div>
                    <div className="font-mono font-bold text-slate-200 mt-0.5">
                      <span className="text-emerald-400">{gbcsTopConf.toFixed(1)}%</span>
                      <span className="text-slate-500 mx-1.5">vs</span>
                      <span>{bcsTopConf.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="px-2 py-1 sm:border-l sm:border-slate-800">
                    <div className="text-[10px] uppercase font-semibold text-slate-400">Feature Delta</div>
                    <div className="font-mono font-bold text-slate-200 mt-0.5">
                      Δ {featureDelta} features
                    </div>
                  </div>
                </div>

                {/* Side-by-Side GBCS & BCS Result Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderModelResultCard(results.gbcs, true)}
                  {renderModelResultCard(results.bcs, false)}
                </div>
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-2 text-slate-400">
                <Leaf className="w-8 h-8 text-slate-700" />
                <p className="text-xs">Upload a plant leaf image or select a sample leaf to compare model outputs.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
