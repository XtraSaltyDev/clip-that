/**
 * Types shared by main, preload and every renderer entry.
 * This file must stay dependency-free so it can be imported from any process.
 */

/* ------------------------------------------------------------------ *
 * Displays & capture
 * ------------------------------------------------------------------ */

export interface DisplayInfo {
  id: string
  /** Logical (DIP) bounds in the virtual desktop coordinate space. */
  bounds: Rect
  workArea: Rect
  scaleFactor: number
  rotation: number
  internal: boolean
  primary: boolean
  label: string
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface WindowInfo {
  id: string
  title: string
  appName: string
  /** Preview thumbnail as a data URL, for the window picker. */
  thumbnail?: string
  /** App icon as a data URL, when the platform provides one. */
  icon?: string
  /** Logical bounds; absent on backends that cannot report geometry. */
  bounds?: Rect
  displayId?: string
}

export type CaptureMode =
  'region' | 'window' | 'display' | 'fullscreen' | 'lastRegion' | 'scrolling'

export interface CaptureRequest {
  mode: CaptureMode
  /** Seconds to wait before the shutter fires. */
  delay?: number
  /** For `display` mode. */
  displayId?: string
  /** For `window` mode. */
  windowId?: string
  /** Skip the editor and go straight to the configured after-capture action. */
  silent?: boolean
}

/** A raw screen snapshot, one per physical display. */
export interface DisplaySnapshot {
  displayId: string
  /** Data URL of the PNG snapshot at native pixel resolution. */
  dataUrl: string
  /** Logical bounds of the display in the virtual desktop. */
  bounds: Rect
  scaleFactor: number
  pixelWidth: number
  pixelHeight: number
}

/** Whether an editor that was visible when capture began is included in the scene. */
export interface CaptureEditorVisibility {
  available: boolean
  visible: boolean
}

/** A live overlay update after the user toggles editor visibility. */
export interface CaptureOverlayUpdate {
  editorVisibility: CaptureEditorVisibility
  snapshot?: DisplaySnapshot
}

/** Result handed to the editor after any capture. */
export interface CaptureResult {
  id: string
  /** PNG data URL at native resolution. */
  dataUrl: string
  width: number
  height: number
  scaleFactor: number
  source: CaptureMode
  createdAt: number
  /** Where on the virtual desktop this came from, when known. */
  origin?: Rect
  title?: string
}

/** Geometry the scrolling HUD needs to crop the selected region from a live display stream. */
export interface ScrollCaptureConfig {
  rect: Rect
  displayWidth: number
  displayHeight: number
  intervalMs: number
}

/* ------------------------------------------------------------------ *
 * Editor document model — non-destructive scene graph
 * ------------------------------------------------------------------ */

export type ToolId =
  | 'select'
  | 'crop'
  | 'cutOut'
  | 'arrow'
  | 'line'
  | 'pen'
  | 'highlighter'
  | 'rect'
  | 'ellipse'
  | 'text'
  | 'callout'
  | 'step'
  | 'blur'
  | 'pixelate'
  | 'redact'
  | 'spotlight'
  | 'magnify'
  | 'measure'

export interface BaseShape {
  id: string
  type: ToolId
  /** Draw order; higher is on top. */
  z: number
  locked?: boolean
  hidden?: boolean
  opacity?: number
  rotation?: number
  /** Visible output-space rectangles used when a cut crosses a text-like annotation. */
  clipRects?: Rect[]
}

export interface StrokeStyle {
  stroke: string
  strokeWidth: number
  dash?: number[]
}

export interface FillStyle {
  fill?: string
  fillOpacity?: number
}

export interface ShadowStyle {
  shadow?: boolean
  shadowColor?: string
  shadowBlur?: number
  shadowOffsetX?: number
  shadowOffsetY?: number
}

export interface ArrowShape extends BaseShape, StrokeStyle, ShadowStyle {
  type: 'arrow' | 'line' | 'measure'
  points: number[] // [x1,y1,x2,y2] — or a polyline for multi-segment
  /** Arrowhead sizing multiplier relative to strokeWidth. */
  headScale?: number
  startHead?: boolean
  endHead?: boolean
  /** Quadratic control point offset perpendicular to the line, in px. */
  curve?: number
}

export interface FreehandShape extends BaseShape, StrokeStyle {
  type: 'pen' | 'highlighter'
  points: number[] // flat [x,y,...]
  /** Highlighter uses multiply blending and a fat soft stroke. */
  smoothing?: number
}

export interface BoxShape extends BaseShape, StrokeStyle, FillStyle, ShadowStyle {
  type: 'rect' | 'ellipse' | 'blur' | 'pixelate' | 'redact' | 'spotlight' | 'magnify'
  x: number
  y: number
  width: number
  height: number
  cornerRadius?: number
  /** For blur/pixelate/magnify. */
  intensity?: number
  /** Spotlight dims everything outside the box by this amount. */
  dim?: number
}

export interface TextShape extends BaseShape, FillStyle, ShadowStyle {
  type: 'text' | 'callout'
  x: number
  y: number
  width: number
  height?: number
  text: string
  fontFamily: string
  fontSize: number
  fontStyle?: string
  align?: 'left' | 'center' | 'right'
  color: string
  background?: string
  padding?: number
  cornerRadius?: number
  /** Callout tail target, relative to the shape origin. */
  tail?: { x: number; y: number }
  stroke?: string
  strokeWidth?: number
}

export interface StepShape extends BaseShape, ShadowStyle {
  type: 'step'
  x: number
  y: number
  radius: number
  /** Rendered number; assigned automatically but user-editable. */
  index: number
  fill: string
  color: string
  fontSize: number
  shape?: 'circle' | 'square' | 'diamond'
}

export type Shape = ArrowShape | FreehandShape | BoxShape | TextShape | StepShape

export type EditorContextMenuAction =
  | 'copy-image'
  | 'copy-annotations'
  | 'paste-annotations'
  | 'duplicate-annotations'
  | 'select-all-annotations'
  | 'delete-annotations'

export interface EditorContextMenuRequest {
  kind: 'canvas' | 'selection'
  selectionCount: number
  annotationCount: number
}

/* ---- Beautify / canvas presentation ---- */

export type BackgroundKind = 'none' | 'solid' | 'gradient' | 'image' | 'desktop'

/** Extra workspace reserved around the capture for annotations that cross its edges. */
export interface AnnotationInsets {
  top: number
  right: number
  bottom: number
  left: number
}

export interface CanvasStyle {
  padding: number
  background: BackgroundKind
  backgroundColor: string
  gradientFrom: string
  gradientTo: string
  gradientAngle: number
  backgroundImage?: string
  /** Screenshot corner radius. */
  radius: number
  shadowBlur: number
  shadowOpacity: number
  shadowOffsetY: number
  /** Perspective tilt in degrees, -30..30. */
  tiltX: number
  tiltY: number
  /** Omitted on legacy version-1 documents that use the original axis mapping. */
  tiltSemantics?: 'legacy' | 'visible-axis'
  /** Inset hairline border around the screenshot. */
  borderWidth: number
  borderColor: string
  /** Fake window chrome drawn above the screenshot. */
  frame: 'none' | 'macos' | 'windows'
  frameTitle?: string
  /** Force an output aspect ratio by growing the padding box. */
  aspect?: string
  /** Optional, expand-only annotation workspace. Omitted means all sides are zero. */
  annotationInsets?: AnnotationInsets
}

export interface CropRect extends Rect {
  enabled: boolean
}

export type CutOutAxis = 'horizontal' | 'vertical'
export type CutOutEdge = 'straight' | 'zigzag' | 'wave' | 'triangle'

/** A non-destructive band removal. `source` is in the image space at this step. */
export interface CutOutOperation {
  source: Rect
  axis: CutOutAxis
  start: number
  size: number
  edge: CutOutEdge
}

export interface ClipDocument {
  version: 1
  id: string
  title: string
  createdAt: number
  updatedAt: number
  /** Base image as a PNG data URL at native resolution. */
  image: string
  imageWidth: number
  imageHeight: number
  scaleFactor: number
  crop: CropRect
  /** Ordered Cut Out operations. Each later operation addresses the prior output. */
  cutOuts?: CutOutOperation[]
  shapes: Shape[]
  canvas: CanvasStyle
  /** OCR text, cached for search. */
  ocrText?: string
  tags?: string[]
  /** External still path last chosen for this document, when one exists. */
  exportPath?: string
}

/* ------------------------------------------------------------------ *
 * Guides
 * ------------------------------------------------------------------ */

export interface GuideSourceMetadata {
  kind: 'capture' | 'import'
  captureMode?: CaptureMode
  /** Non-sensitive display label or application/window title only. */
  label?: string
}

export interface GuidePointer {
  /** Coordinates normalized to the source image, from 0 through 1. */
  x: number
  y: number
}

export interface GuideStep {
  version: 1
  id: string
  order: number
  title: string
  description: string
  createdAt: number
  updatedAt: number
  /** Original captured/imported image. */
  image: string
  imageWidth: number
  imageHeight: number
  /** Editable ClipThat annotation project for this exact step. */
  project: ClipDocument
  /** Small PNG data URL used by the step list and Library Guides view. */
  thumbnail: string
  /** Latest flattened annotation render; falls back to the original image. */
  renderedImage?: string
  source?: GuideSourceMetadata
  pointer?: GuidePointer
}

export interface GuideDocument {
  version: 1
  id: string
  title: string
  description: string
  createdAt: number
  updatedAt: number
  steps: GuideStep[]
}

export interface GuideSummary {
  id: string
  title: string
  description: string
  createdAt: number
  updatedAt: number
  stepCount: number
  thumbnail?: string
}

export type GuideExportFormat = 'markdown' | 'html' | 'pdf'

export interface GuideExportResult extends SaveResult {
  format: GuideExportFormat
  assetsDirectory?: string
}

export interface GuideEditorContext {
  guideId: string
  stepId: string
}

/* ------------------------------------------------------------------ *
 * Library
 * ------------------------------------------------------------------ */

export interface LibraryItem {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  kind: 'image' | 'video'
  width: number
  height: number
  /** Absolute path of the flattened PNG/MP4. */
  filePath: string
  /** Absolute path of the editable .clipthat project, images only. */
  projectPath?: string
  /** External still path last chosen for this item, when one exists. */
  exportPath?: string
  thumbnail: string
  tags: string[]
  favorite: boolean
  /** Version of the confidence rules that produced searchable OCR text. */
  ocrVersion?: number
  ocrText?: string
  durationMs?: number
  videoEdit?: VideoEditDraft
  /** Stable Library id of the source recording for a derived video export. */
  derivedFromId?: string
  /** Export framing carried onto a derived video for Library lineage/reuse. */
  derivedAspect?: VideoAspectPreset
  derivedExportPreset?: VideoExportPreset
  byteSize: number
  /** Stable source marker for imports; never an absolute source path. */
  importedFrom?: 'snagit'
  /** Hash of the source bytes used for exact duplicate detection. */
  contentHash?: string
  /** Set when startup recovery rebuilt this record from an on-disk capture. */
  recovered?: boolean
  /** Main-owned Trash marker. Files and metadata stay intact until explicit permanent deletion. */
  deletedAt?: number
}

export type LibraryWorkbenchState =
  'available' | 'linked' | 'missing' | 'unreadable' | 'incomplete' | 'none'

export interface LibraryWorkbenchLink {
  state: LibraryWorkbenchState
  /** Short, honest status used at the capture-to-output handoff. */
  label: string
  /** Optional Library target for safe navigation. */
  itemId?: string
  title?: string
}

/** Runtime-only relationship and file-health projection for Library surfaces. */
export interface LibraryWorkbench {
  source: LibraryWorkbenchLink
  project: LibraryWorkbenchLink
  export: LibraryWorkbenchLink
  /** Derived versions of this item, resolved from the existing Library index. */
  derived: LibraryWorkbenchLink[]
}

/** LibraryItem plus verified runtime relationships; never persisted as a second record. */
export interface LibraryItemView extends LibraryItem {
  workbench: LibraryWorkbench
}

export interface VideoEditDraft {
  startMs: number
  endMs: number
  format: 'mp4' | 'webm'
  quality: 'medium' | 'high'
  /** Non-destructive canvas framing used by the preview and export. */
  aspect?: VideoAspectPreset
  /** Reusable export recipe; absent means the legacy/custom controls. */
  exportPreset?: VideoExportPreset
  updatedAt: number
}

/** The only Library fields a renderer is allowed to edit. Internal paths and identity stay main-owned. */
export interface LibraryItemPatch {
  title?: string
  exportPath?: string
  tags?: string[]
  favorite?: boolean
  ocrText?: string
  videoEdit?: VideoEditDraft | null
}

export interface LibraryHealth {
  status: 'ok' | 'warning' | 'error'
  message: string
  detail?: string
  recoveredItems?: number
}

export interface LibraryQuery {
  trashed?: boolean
  search?: string
  sort?: 'newest' | 'oldest' | 'title' | 'size'
  tag?: string
  favorite?: boolean
  kind?: 'image' | 'video'
  limit?: number
  offset?: number
}

/** A selection-wide metadata operation, committed by main in one transaction. */
export interface LibraryBatchPatch {
  favorite?: boolean
  tag?: { action: 'add' | 'remove'; value: string }
}

export type LibraryCollectionQuery = Pick<LibraryQuery, 'search' | 'sort' | 'tag'> & {
  filter: 'all' | 'image' | 'video' | 'favorite'
}

export interface LibraryCollection {
  id: string
  name: string
  query: LibraryCollectionQuery
}

export interface LibraryCollectionInput {
  id?: string
  name: string
  query: LibraryCollectionQuery
}

export type SnagitImportCategory =
  'supported' | 'duplicates' | 'nativeProjects' | 'unsupported' | 'unreadable'

export interface SnagitImportPreview {
  planId: string
  rootName: string
  counts: Record<SnagitImportCategory, number>
  bytes: Record<SnagitImportCategory, number>
  totalFiles: number
  totalBytes: number
  importableFiles: number
  importableBytes: number
  samples: Record<SnagitImportCategory, string[]>
  limitReached?: string
}

export interface SnagitImportProgress {
  planId: string
  state: 'importing' | 'completed' | 'cancelled'
  completed: number
  total: number
  imported: number
  skipped: number
  failed: number
  percent: number
  currentTitle?: string
}

export interface SnagitImportSummary {
  state: 'completed' | 'cancelled'
  imported: number
  skipped: number
  failed: number
  unsupported: number
  nativeProjects: number
  unreadable: number
}

/* ------------------------------------------------------------------ *
 * Recording
 * ------------------------------------------------------------------ */

export interface RecordingOptions {
  /** 'display' records a whole screen, 'region' crops to a rect, 'window' picks a window. */
  target: 'display' | 'region' | 'window'
  /** Smoothed camera that follows the cursor, Screen Studio style. */
  autoZoom: boolean
  /** Magnification while auto-zoom is engaged. */
  zoomLevel: number
  displayId?: string
  windowId?: string
  region?: Rect
  fps: 15 | 24 | 30 | 60
  microphone: boolean
  microphoneDeviceId?: string
  systemAudio: boolean
  webcam: boolean
  webcamDeviceId?: string
  webcamPosition: 'tl' | 'tr' | 'bl' | 'br'
  /** Diameter of the webcam bubble, in output pixels. */
  webcamSize: number
  countdown: number
}

export type CapabilityState =
  'supported' | 'unavailable' | 'unverified' | 'permission-error' | 'device-error'

export type PlatformCapabilityId =
  | 'capture.region'
  | 'capture.display'
  | 'capture.window'
  | 'capture.clipboard'
  | 'capture.repeat'
  | 'capture.delayed'
  | 'capture.scrolling'
  | 'record.display'
  | 'record.window'
  | 'record.region'
  | 'record.microphone'
  | 'record.system-audio'
  | 'record.webcam'
  | 'record.pause-resume'
  | 'export.mp4'
  | 'export.webm'
  | 'export.gif'
  | 'update.in-app'

export interface PlatformCapability {
  id: PlatformCapabilityId
  label: string
  state: CapabilityState
  detail: string
  /** True only when this process proved the capability in the current runtime. */
  runtimeVerified: boolean
}

export interface RecordingPreflightItem {
  id:
    | 'source'
    | 'microphone'
    | 'system-audio'
    | 'webcam'
    | 'ffmpeg'
    | 'ffprobe'
    | 'encoder.mp4'
    | 'encoder.webm'
    | 'encoder.gif'
    | 'destination'
  label: string
  state: CapabilityState
  detail: string
}

export interface RecordingPreflight {
  checkedAt: number
  items: RecordingPreflightItem[]
  canStart: boolean
}

export type RecordingState = 'idle' | 'countdown' | 'recording' | 'paused' | 'encoding'

export interface RecordingStatus {
  state: RecordingState
  elapsedMs: number
  options?: RecordingOptions
  /** Main-process-owned durable capture session, present while a recording is active. */
  sessionId?: string
}

export type RecoverableRecordingState = 'recording' | 'ready' | 'failed'

export interface RawRecordingFile {
  id: string
  fileName: string
  byteSize: number
  modifiedAt: number
  state:
    'starting' | 'recording' | 'paused' | 'stopped' | 'ready' | 'failed' | 'interrupted' | 'unknown'
}

/** A raw WebM kept outside renderer memory until it is exported or explicitly discarded. */
export interface RecoverableRecording {
  id: string
  state: RecoverableRecordingState
  createdAt: number
  updatedAt: number
  rawPath: string
  /** Stream-copy remux used by HUD review when the raw MediaRecorder WebM is unplayable. */
  playbackPath?: string
  mimeType: string
  byteSize: number
  chunkCount: number
  options: RecordingOptions
  width?: number
  height?: number
  durationMs?: number
  failure?: string
}

export type VideoFormat = 'mp4' | 'gif' | 'webm'

export interface VideoExportOptions {
  format: VideoFormat
  /** Trim window in milliseconds. */
  startMs?: number
  endMs?: number
  fps?: number
  /** Max output width; height follows aspect. */
  maxWidth?: number
  quality: 'low' | 'medium' | 'high'
  aspect?: VideoAspectPreset
  exportPreset?: VideoExportPreset
}

export type VideoAspectPreset = 'original' | 'landscape' | 'square' | 'vertical'
export type VideoExportPreset = 'custom' | 'web' | 'presentation' | 'vertical-social'

export interface RecordingMediaCapabilities {
  ffmpeg: boolean
  ffprobe: boolean
  encoders: string[]
  mp4: boolean
  webm: boolean
  gif: boolean
}

/* ------------------------------------------------------------------ *
 * Settings
 * ------------------------------------------------------------------ */

export type AfterCapture =
  /** Kept for reading older settings files; it is migrated to `editor` on load. */
  'quickAccess' | 'editor' | 'clipboard' | 'file' | 'clipboardAndFile' | 'pipeline'

/** What opening an image from the full Library does when an editor is already open. */
export type LibraryOpenBehavior = 'ask' | 'existing' | 'new'

/** One configurable chain of things that happen to a capture, ShareX style. */
export interface Pipeline {
  copy: boolean
  save: boolean
  pin: boolean
  edit: boolean
  /** Shell command run after save; `{file}` expands to the saved path. */
  command: string
}

export interface Hotkeys {
  captureRegion: string
  captureWindow: string
  captureFullscreen: string
  captureLastRegion: string
  captureScrolling: string
  startRecording: string
  stopRecording: string
  openLibrary: string
  grabText: string
  guideCaptureNext: string
}

export interface Settings {
  hotkeys: Hotkeys
  afterCapture: AfterCapture
  libraryOpenBehavior: LibraryOpenBehavior
  pipeline: Pipeline
  saveDirectory: string
  filenameTemplate: string
  imageFormat: 'png' | 'jpg' | 'webp'
  jpegQuality: number
  copyNewCapturesToClipboard: boolean
  copyOnSave: boolean
  theme: 'system' | 'light' | 'dark'
  accent: string
  launchAtLogin: boolean
  showInTray: boolean
  showInDock: boolean
  autoOcr: boolean
  defaultAnnotationColor: string
  defaultStrokeWidth: number
  defaultFontSize: number
  defaultFontFamily: string
  recording: RecordingOptions
  canvasPreset: CanvasStyle
  /** Remembered region for "repeat last region". */
  lastRegion?: Rect & { displayId?: string }
  onboarded: boolean
}

/* ------------------------------------------------------------------ *
 * Bundled release notes
 * ------------------------------------------------------------------ */

export interface ReleaseNote {
  title: string
  body: string
}

export interface ReleaseNotes {
  version: string
  title: string
  summary: string
  items: readonly ReleaseNote[]
}

export interface ReleaseNotesStatus {
  currentVersion: string
  lastSeenVersion: string | null
  notes: ReleaseNotes | null
  unread: boolean
}

/* ------------------------------------------------------------------ *
 * Internal updates
 * ------------------------------------------------------------------ */

export type AppUpdateStatus =
  | {
      state: 'unsupported'
      currentVersion: string
    }
  | {
      state: 'current'
      currentVersion: string
      latestVersion: string
      checkedAt: string
    }
  | {
      state: 'available'
      currentVersion: string
      latestVersion: string
      publishedAt: string
      size: number
      checkedAt: string
    }
  | {
      state: 'downloading'
      currentVersion: string
      latestVersion: string
      percent: number
      transferred: number
      total: number
      bytesPerSecond: number
    }
  | {
      state: 'ready'
      currentVersion: string
      latestVersion: string
      downloadedAt: string
    }
  | {
      state: 'unavailable'
      currentVersion: string
      reason: 'network' | 'trust' | 'invalid-response'
      checkedAt: string
    }

export interface AppUpdateDownloadResult {
  ok: boolean
  state?: 'ready' | 'browser'
  error?: string
}

export interface AppUpdateInstallResult {
  ok: boolean
  error?: string
}

/* ------------------------------------------------------------------ *
 * OCR & redaction
 * ------------------------------------------------------------------ */

export interface OcrWord {
  text: string
  confidence: number
  bbox: Rect
}

export interface OcrResult {
  text: string
  words: OcrWord[]
}

export type SensitiveKind = 'email' | 'ipv4' | 'creditCard' | 'phone' | 'jwt' | 'apiKey' | 'ssn'

export interface SensitiveMatch {
  kind: SensitiveKind
  text: string
  bbox: Rect
}

/* ------------------------------------------------------------------ *
 * Export
 * ------------------------------------------------------------------ */

export interface SaveImageRequest {
  /** PNG/JPEG data URL of the flattened result. */
  dataUrl: string
  format: 'png' | 'jpg' | 'webp'
  suggestedName?: string
  /** Ask with a dialog instead of using the default directory. */
  saveAs?: boolean
  /** Existing external still to overwrite when saving without a dialog. */
  targetPath?: string
  /** Persist the editable project alongside the image. */
  project?: ClipDocument
}

export interface SaveResult {
  ok: boolean
  filePath?: string
  /** Base name of the written still without its extension. */
  title?: string
  canceled?: boolean
  error?: string
}

export interface PrintResult {
  ok: boolean
  canceled?: boolean
  error?: string
}

export interface Toast {
  kind: 'info' | 'success' | 'error'
  message: string
  detail?: string
}
