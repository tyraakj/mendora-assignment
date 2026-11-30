import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
} from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Info,
  Mic,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Send,
  Square,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useRepairJob } from '../../context/RepairJobContext';
import {
  CONNECTOR_CLUE_OPTIONS,
  SYMPTOM_OPTIONS,
} from '../../data/sampleJob';
import {
  formatDuration,
  getMarkerBadgeClasses,
  WAVEFORM_BARS,
} from '../../utils/offerStatus';

const SAMPLE_STICKER_URL = '/assets/tv-sticker.png';
const SAMPLE_OLD_BOARD_URL = '/assets/old-board-burnt.png';
const DEFAULT_MARKER_X = 42;
const DEFAULT_MARKER_Y = 52;
const MIN_MARKER_PERCENT = 12;
const MAX_MARKER_PERCENT = 88;
const MAX_RECORD_SECONDS = 15;

function clampPercent(value: number): number {
  return Math.min(MAX_MARKER_PERCENT, Math.max(MIN_MARKER_PERCENT, Math.round(value)));
}

export function CaptureScreen() {
  const { state, dispatch } = useRepairJob();
  const { capture } = state;

  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [showPanelInfo, setShowPanelInfo] = useState(true);
  const [isBoardZoomed, setIsBoardZoomed] = useState(false);

  const [playback, setPlayback] = useState({
    isPlaying: false,
    elapsedSec: 0,
  });
  const [recording, setRecording] = useState({
    isRecording: false,
    elapsedSec: 0,
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const boardSurfaceRef = useRef<HTMLDivElement | null>(null);

  const durationSec = Math.max(1, capture.voiceDurationSec);

  useEffect(() => {
    if (!playback.isPlaying) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setPlayback((prev) => {
        if (!prev.isPlaying) {
          return prev;
        }
        const nextElapsed = Number((prev.elapsedSec + 0.2).toFixed(1));
        if (nextElapsed >= durationSec) {
          return { isPlaying: false, elapsedSec: 0 };
        }
        return { isPlaying: true, elapsedSec: nextElapsed };
      });
    }, 200);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [playback.isPlaying, durationSec]);

  useEffect(() => {
    if (!recording.isRecording) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setRecording((prev) =>
        prev.isRecording
          ? {
            ...prev,
            elapsedSec: Number((prev.elapsedSec + 0.25).toFixed(2)),
          }
          : prev,
      );
    }, 250);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [recording.isRecording]);

  useEffect(() => {
    if (recording.isRecording && recording.elapsedSec >= MAX_RECORD_SECONDS) {
      const savedDuration = Math.max(3, Math.round(recording.elapsedSec));
      setRecording({ isRecording: false, elapsedSec: 0 });
      dispatch({
        type: 'UPDATE_CAPTURE',
        patch: {
          voiceRecordedCustom: true,
          voiceDurationSec: savedDuration,
        },
      });
    }
  }, [recording.isRecording, recording.elapsedSec, dispatch]);

  function handleStickerFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        dispatch({
          type: 'UPDATE_CAPTURE',
          patch: {
            stickerCaptured: true,
            customStickerDataUrl: reader.result,
          },
        });
      }
    };
    reader.onerror = () => {
      console.warn('Unable to read uploaded TV sticker image:', reader.error);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  function handleUseSampleOrRetake() {
    if (capture.stickerCaptured) {
      dispatch({
        type: 'UPDATE_CAPTURE',
        patch: {
          stickerCaptured: false,
          customStickerDataUrl: null,
        },
      });
      return;
    }

    dispatch({
      type: 'UPDATE_CAPTURE',
      patch: {
        stickerCaptured: true,
        customStickerDataUrl: null,
      },
    });
  }

  function handleBoardTap(event: MouseEvent<HTMLDivElement>) {
    const surface = boardSurfaceRef.current;
    if (!surface) {
      return;
    }

    const rect = surface.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }

    const rawX = ((event.clientX - rect.left) / rect.width) * 100;
    const rawY = ((event.clientY - rect.top) / rect.height) * 100;
    const xPercent = clampPercent(rawX);
    const yPercent = clampPercent(rawY);

    dispatch({
      type: 'UPDATE_CAPTURE',
      patch: {
        boardPhotoCaptured: true,
        circleMarker: {
          ...capture.circleMarker,
          xPercent,
          yPercent,
        },
      },
    });
  }

  function handleResetMarkerToBurntCode() {
    dispatch({
      type: 'UPDATE_CAPTURE',
      patch: {
        circleMarker: {
          ...capture.circleMarker,
          xPercent: DEFAULT_MARKER_X,
          yPercent: DEFAULT_MARKER_Y,
        },
      },
    });
  }

  function handleTogglePlayback() {
    if (recording.isRecording) {
      return;
    }

    if (playback.isPlaying) {
      setPlayback((prev) => ({ ...prev, isPlaying: false }));
      return;
    }

    setPlayback((prev) => ({
      isPlaying: true,
      elapsedSec: prev.elapsedSec >= durationSec ? 0 : prev.elapsedSec,
    }));

    if (!capture.voiceNotePlayed) {
      dispatch({
        type: 'UPDATE_CAPTURE',
        patch: { voiceNotePlayed: true },
      });
    }
  }

  function handleToggleRecord() {
    if (recording.isRecording) {
      const savedDuration = Math.max(3, Math.round(recording.elapsedSec));
      setRecording({ isRecording: false, elapsedSec: 0 });
      setPlayback({ isPlaying: false, elapsedSec: 0 });
      dispatch({
        type: 'UPDATE_CAPTURE',
        patch: {
          voiceRecordedCustom: true,
          voiceDurationSec: savedDuration,
        },
      });
      return;
    }

    setPlayback({ isPlaying: false, elapsedSec: 0 });
    setRecording({ isRecording: true, elapsedSec: 0 });
  }

  const activeStickerSrc = capture.customStickerDataUrl ?? SAMPLE_STICKER_URL;
  const displayedElapsed = Math.min(playback.elapsedSec, durationSec);
  const progressRatio = durationSec > 0 ? displayedElapsed / durationSec : 0;

  const { horizontal: horizontalBadgePos, vertical: verticalBadgePos } =
    getMarkerBadgeClasses(capture.circleMarker);

  const isDefaultMarker =
    capture.circleMarker.xPercent === DEFAULT_MARKER_X &&
    capture.circleMarker.yPercent === DEFAULT_MARKER_Y;

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 w-full px-3.5 sm:px-6 lg:px-8 pt-3.5 sm:pt-5 pb-6 space-y-3 sm:space-y-4">
        {/* Top Hero Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs sm:flex sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h1 className="text-[15px] sm:text-base font-extrabold tracking-tight text-[#111827]">
              Need a replacement board?
            </h1>
            <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600">
              Snap TV sticker + old board, mark damaged area &amp; speak. No SKU
              typing needed.
            </p>
          </div>
          <div className="hidden sm:flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
            <span className="font-semibold text-slate-500">Active TV:</span>
            <span className="font-mono font-bold text-slate-900">
              {capture.tvBrandModel}
            </span>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 items-start">

        {/* Step 1: TV & Panel Sticker */}
        <section className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="shrink-0 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Step 1
              </span>
              <h2 className="truncate text-sm font-bold text-[#111827]">
                TV &amp; Panel Sticker
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIsEditingDetails((prev) => !prev)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              <Pencil className="h-3 w-3 text-slate-500" />
              <span>{isEditingDetails ? 'Done' : 'Edit'}</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleStickerFileChange}
            className="hidden"
            aria-label="Upload TV sticker photo"
          />

          {capture.stickerCaptured ? (
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
              <img
                src={activeStickerSrc}
                alt="TV back model and panel sticker"
                className="block h-36 sm:h-44 w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent px-2.5 pt-5 pb-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  <Check className="h-3 w-3 stroke-[3]" />
                  {capture.customStickerDataUrl ? 'Uploaded' : 'Sample Ready'}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-xs transition hover:bg-white cursor-pointer"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Upload</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleUseSampleOrRetake}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold text-white border border-white/25 transition hover:bg-slate-800 cursor-pointer"
                  >
                    <Camera className="h-3 w-3" />
                    <span>Retake Photo</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center space-y-2.5">
              <p className="text-xs font-semibold text-slate-700">
                Snap rear TV model &amp; white panel barcode sticker
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleUseSampleOrRetake}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-slate-800 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Use Sample</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                </button>
              </div>
            </div>
          )}

          {/* Auto-extracted Model & Panel Chips */}
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800">
              <span className="font-semibold text-slate-500">Model:</span>
              <span className="truncate font-mono font-semibold text-[#111827]">
                {capture.tvBrandModel}
              </span>
            </span>

            <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/80 px-2.5 py-1.5 text-xs text-amber-950">
              <span className="font-semibold text-amber-800">Panel:</span>
              <span className="truncate font-mono font-semibold">
                {capture.panelCode} ({capture.tvSizeInches})
              </span>
            </span>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              aria-expanded={showPanelInfo}
              onClick={() => setShowPanelInfo((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 transition hover:text-slate-900 cursor-pointer"
            >
              <Info className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>Why panel matters</span>
            </button>
            {showPanelInfo && (
              <p className="rounded-lg border border-amber-200/70 bg-amber-50/50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
                Prevents upside-down or solarized display
              </p>
            )}
          </div>

          {isEditingDetails && (
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  TV Brand &amp; Model
                </span>
                <input
                  type="text"
                  value={capture.tvBrandModel}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_CAPTURE',
                      patch: { tvBrandModel: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-3 gap-2">
                <label className="col-span-2 block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Panel Code
                  </span>
                  <input
                    type="text"
                    value={capture.panelCode}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_CAPTURE',
                        patch: { panelCode: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Size
                  </span>
                  <input
                    type="text"
                    value={capture.tvSizeInches}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_CAPTURE',
                        patch: { tvSizeInches: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Partial Board Code (if legible)
                </span>
                <input
                  type="text"
                  value={capture.partialBoardCode}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_CAPTURE',
                      patch: { partialBoardCode: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </label>
            </div>
          )}
        </section>

        {/* Step 2: Old Motherboard Photo + Tap-to-Circle Marker */}
        <section className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="shrink-0 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Step 2
              </span>
              <h2 className="truncate text-sm font-bold text-[#111827]">
                Old Motherboard Photo
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIsBoardZoomed((prev) => !prev)}
              aria-pressed={isBoardZoomed}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${isBoardZoomed
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
            >
              {isBoardZoomed ? (
                <ZoomOut className="h-3 w-3" />
              ) : (
                <ZoomIn className="h-3 w-3" />
              )}
              <span>{isBoardZoomed ? 'Reset Zoom' : 'Zoom 1.5x'}</span>
            </button>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
            <div
              ref={boardSurfaceRef}
              onClick={handleBoardTap}
              role="button"
              tabIndex={0}
              aria-label="Tap on old motherboard photo to position burnt code circle marker"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleResetMarkerToBurntCode();
                }
              }}
              style={{
                transform: isBoardZoomed ? 'scale(1.55)' : 'scale(1)',
                transformOrigin: `${capture.circleMarker.xPercent}% ${capture.circleMarker.yPercent}%`,
              }}
              className="relative w-full select-none cursor-crosshair transition-transform duration-200"
            >
              <img
                src={SAMPLE_OLD_BOARD_URL}
                alt="Faulty old TV motherboard with burnt HDMI IC and partial BN41 code"
                draggable={false}
                className="pointer-events-none block aspect-[4/3] w-full object-cover"
              />

              {/* Red Dashed Circle Marker */}
              <div
                style={{
                  left: `${capture.circleMarker.xPercent}%`,
                  top: `${capture.circleMarker.yPercent}%`,
                }}
                className="pointer-events-none absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-red-500 bg-red-500/15 shadow-[0_0_0_2px_rgba(255,255,255,0.7)] transition-all duration-150"
              >
                <span
                  className={`absolute ${horizontalBadgePos} ${verticalBadgePos} whitespace-nowrap rounded-full bg-red-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-sm`}
                >
                  {capture.partialBoardCode || 'BN41-0275?'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <Crosshair className="h-3.5 w-3.5 shrink-0 text-red-500" />
              <span>Tap anywhere on board to circle burnt/faded code</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-900">
              <span>Partly readable:</span>
              <span className="font-mono font-bold">
                {capture.partialBoardCode || 'BN41-0275?'}
              </span>
            </span>

            {!isDefaultMarker && (
              <button
                type="button"
                onClick={handleResetMarkerToBurntCode}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Mark burnt code</span>
              </button>
            )}
          </div>
        </section>

        {/* Step 3: Voice Note + 1-Tap Symptom Chips */}
        <section className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="shrink-0 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Step 3
              </span>
              <h2 className="truncate text-sm font-bold text-[#111827]">
                Voice Note &amp; Symptoms
              </h2>
            </div>

            {capture.voiceRecordedCustom && !recording.isRecording && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                <Check className="h-3 w-3 stroke-[2.5]" />
                Saved voice note
              </span>
            )}
          </div>

          {/* WhatsApp-style Voice Note Bar */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleTogglePlayback}
                disabled={recording.isRecording}
                aria-label={
                  playback.isPlaying ? 'Pause voice note' : 'Play voice note'
                }
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${playback.isPlaying
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
              >
                {playback.isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current translate-x-[1px]" />
                )}
              </button>

              <div className="min-w-0 flex-1 space-y-1">
                <div
                  className="flex h-7 items-center gap-[3px]"
                  aria-hidden="true"
                >
                  {WAVEFORM_BARS.map((heightPercent, idx) => {
                    const barRatio = (idx + 1) / WAVEFORM_BARS.length;
                    const isFilled =
                      !recording.isRecording && barRatio <= progressRatio;
                    const pulseOffset =
                      recording.isRecording || playback.isPlaying
                        ? ((idx + Math.floor(displayedElapsed * 5 + recording.elapsedSec * 4)) %
                          3) *
                        8
                        : 0;
                    const effectiveHeight = Math.min(
                      100,
                      Math.max(22, heightPercent - pulseOffset),
                    );

                    return (
                      <span
                        key={idx}
                        style={{ height: `${effectiveHeight}%` }}
                        className={`flex-1 rounded-full transition-all duration-150 ${recording.isRecording
                          ? 'bg-red-500 animate-pulse'
                          : isFilled
                            ? playback.isPlaying
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                            : 'bg-slate-300'
                          }`}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  {recording.isRecording ? (
                    <span className="font-semibold text-red-600">
                      Recording... {formatDuration(recording.elapsedSec)}
                    </span>
                  ) : (
                    <span className="text-slate-600">
                      {formatDuration(displayedElapsed)} /{' '}
                      {formatDuration(durationSec)}
                    </span>
                  )}

                  <span className="font-sans text-[10px] font-semibold text-slate-500">
                    {playback.isPlaying
                      ? 'Playing...'
                      : capture.voiceRecordedCustom
                        ? 'Custom note'
                        : 'Sample note'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2">
              <button
                type="button"
                onClick={handleToggleRecord}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${recording.isRecording
                  ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                  }`}
              >
                {recording.isRecording ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>
                      Tap to Save ({formatDuration(recording.elapsedSec)})
                    </span>
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5 text-red-600" />
                    <span>Hold / Tap to Record New</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Auto-Transcript Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Voice Transcript
            </p>
            <p className="text-xs leading-relaxed text-slate-800">
              &ldquo;{capture.voiceTranscript}&rdquo;
            </p>
          </div>

          {/* 1-Tap Quick Symptom Chips */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-700">
              Quick Symptom Chips
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SYMPTOM_OPTIONS.map((symptom) => {
                const isSelected = capture.selectedSymptoms.includes(symptom);
                return (
                  <button
                    key={symptom}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      dispatch({ type: 'TOGGLE_SYMPTOM', symptom })
                    }
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] cursor-pointer ${isSelected
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    <span>{symptom}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Progressive Disclosure: Connector & Pinout Clues */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden md:col-span-1 xl:col-span-3">
          <button
            type="button"
            aria-expanded={capture.showPinoutClues}
            onClick={() =>
              dispatch({
                type: 'UPDATE_CAPTURE',
                patch: { showPinoutClues: !capture.showPinoutClues },
              })
            }
            className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left transition hover:bg-slate-50 cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#111827]">
                + Add connector &amp; pinout clues (for experienced techs)
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Optional · {capture.selectedConnectorClues.length} selected
              </p>
            </div>
            {capture.showPinoutClues ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
            )}
          </button>

          {capture.showPinoutClues && (
            <div className="border-t border-slate-200 px-3.5 pt-2.5 pb-3.5 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {CONNECTOR_CLUE_OPTIONS.map((clue) => {
                  const isSelected =
                    capture.selectedConnectorClues.includes(clue);
                  return (
                    <button
                      key={clue}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        dispatch({ type: 'TOGGLE_CONNECTOR_CLUE', clue })
                      }
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] cursor-pointer ${isSelected
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                    >
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 stroke-[2.5] text-emerald-700" />
                      )}
                      <span>{clue}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500">
                Helps suppliers verify ribbon pins and power plug before sending.
              </p>
            </div>
          )}
        </section>
        </div>
      </div>

      {/* Sticky Bottom Primary CTA */}
      <div className="sticky bottom-0 z-20 w-full border-t border-slate-200/90 bg-white/95 backdrop-blur-xs">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <p className="hidden sm:block text-xs font-medium text-slate-600 truncate">
            Job summary:{' '}
            <span className="font-bold text-slate-900">
              {capture.tvBrandModel}
            </span>{' '}
            ·{' '}
            <span className="font-mono text-amber-800 font-semibold">
              {capture.panelCode}
            </span>{' '}
            · {capture.selectedSymptoms.length} symptoms
          </p>
          <button
            type="button"
            onClick={() => dispatch({ type: 'SUBMIT_REQUEST' })}
            className="flex w-full sm:w-auto sm:shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 sm:py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-700 active:scale-[0.99] cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>Send Board Request to Suppliers</span>
          </button>
        </div>
      </div>
    </div>
  );
}
