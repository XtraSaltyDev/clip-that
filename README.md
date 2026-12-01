# ClipThat

A modern, private Snagit replacement. Screen capture, non-destructive annotation,
screen recording — and a screenshot that knows what's in it.

The currently supported release target is **macOS on Apple silicon**. Windows x64 is an
experimental package target and Linux is build configuration only; neither has completed
runtime acceptance. No account. No cloud. No telemetry. Capture, recording, text
recognition and search all run offline. The sole automatic network request is an availability
check against the public GitHub release channel; update bytes download only after an
explicit click, and no capture or library content is sent.

## Try ClipThat

[Download for macOS on Apple silicon](https://github.com/XtraSaltyDev/clip-that/releases/latest)
· [Report a bug or suggest a feature](https://github.com/XtraSaltyDev/clip-that/issues/new/choose)
· [Questions and feedback](https://github.com/XtraSaltyDev/clip-that/discussions)
· [Contribute](CONTRIBUTING.md)

1. Open the latest release and download `ClipThat-<version>-arm64.dmg` from **Assets**.
   The GitHub **Source code** archives are for developers; they are not installers.
2. Open the DMG, drag **ClipThat** to **Applications**, and launch it from there.
3. Follow the welcome screen to grant **Screen Recording** in macOS System Settings.
   Quit ClipThat and reopen it after granting permission. Enable microphone or camera
   access only if you use those recording features.
4. Choose **Capture a region** on the welcome screen, or press `⌘⇧2`, then drag a box.
   Annotate the result in the editor and find it again in the Library with `⌘⇧9`.

The release ZIP is an alternative app download and the updater payload. Intel Macs are not a
release target. Windows x64 remains an unsigned experimental preview; Linux has no verified
runtime support. A packaging command or successful CI run does not establish platform support.

OCR ships with English language data. Auto-redaction is a detection aid: review the exported
image before sharing it. Editable `.clipthat` projects retain original capture data and are
not safe substitutes for a flattened, reviewed image when concealing private information.

Want to build from source? Start with [the contributor setup](CONTRIBUTING.md#development-setup).

---

## Screen context

A screenshot is normally a dead rectangle of pixels. ClipThat reads it and gives you back
the things inside it — locally, with no model and no network.

Open the **Context** panel (or `⌘K → Screen context`) and you get:

|                                            |                                                                                                                                                                                                          |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Live Text**                              | Drag across words _in the screenshot_ to select them, then `⌘C`. The image behaves like a page of text.                                                                                                  |
| **Sensitive data**                         | Emails, API keys, JWTs, card numbers (Luhn-checked), IPs, phone numbers, SSNs — found and blurred with one click. Overlapping matches are resolved so a card number is never reported as a phone number. |
| **Tables**                                 | A table in the screenshot comes back out as Markdown or CSV, header row included.                                                                                                                        |
| **Links, emails, amounts, dates, colours** | Each one copyable, openable, or one click away from being circled in the image.                                                                                                                          |
| **Palette**                                | The dominant colours of the capture, as copyable hex.                                                                                                                                                    |
| **Suggested name**                         | The heading in the screenshot, instead of `2026-08-05 at 21.04.11`.                                                                                                                                      |

It also decodes **QR codes** offline, and every capture is **indexed in the background**
whatever you did with it — so the library is searchable by words that only ever appeared
_inside_ an image. Search "marcus bell" and find the invoice screenshot you took last
Tuesday.

---

## Where Snagit is weak, and what we do instead

| Snagit today                                                                         | ClipThat                                                                                                                           |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| The crosshair captures the **live** screen — menus and tooltips vanish while you aim | Every display is snapshotted first, then a borderless window floats over each one. You select against a **frozen** screen.         |
| Annotations get baked into the bitmap                                                | **Fully non-destructive scene graph.** Crop, blur, arrows, text — all stay editable, and round-trip through a `.clipthat` project. |
| No "make this presentable" step                                                      | **Beautify**: padding, gradient backgrounds, corner radius, shadow, border, macOS/Windows window chrome, aspect presets, tilt.     |
| Redaction is entirely manual                                                         | **Auto-redact** finds the secrets for you.                                                                                         |
| Library search is by filename and date                                               | **OCR-indexed library**, grouped as a timeline.                                                                                    |
| Mouse-heavy UI                                                                       | **Keyboard-first**: `⌘K` command palette, single-key tools, a floating toolbar at the selection, alignment guides, arrow-nudge.    |
| Scrolling capture is fragile                                                         | Frame stitching that matches two bands lifted from each frame, so sticky headers don't defeat it and a fast scroll still measures. |
| Licensing and activation friction                                                    | No account or activation. Local processing, with a public GitHub update check.                                                     |

---

## Everything else it does

### After the capture

New captures are added to the Library under their default title and open directly in the
editor. If an editor is already open, ClipThat reuses the focused or most recently focused
editor so each capture stays in one working surface. The capture remains linked to its
Library item while you annotate, rename, save, or Save As.

The Capture settings can also copy every new screenshot to the clipboard without changing
that after-capture destination.

Prefer automation? Switch the after-capture action to **Pipeline** and configure a chain —
copy, save, pin, edit, then a shell command with `{file}` — so one hotkey can save, copy a
link, and upload wherever you like, without ClipThat needing a cloud of its own.

### Capture

- **Region** — frozen-frame selection with a pixel loupe, live dimensions in native pixels, and a hex eyedropper (`C` copies the colour under the cursor). The overlay follows macOS app/Space switches and re-freezes the new scene; `R` refreshes it explicitly.
- **Window** — a visual picker with live thumbnails and app icons. On macOS the grab goes through `screencapture -l` for true native-resolution pixels.
- **Screen / all screens** — multi-monitor captures composited in virtual-desktop space at the highest DPI present, so a Retina panel next to a 1080p one isn't downsampled.
- **Repeat last region**, **delayed capture**, **paste from clipboard**, **scrolling capture**.

### Editor

|           | Tools                                                                                                      |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| Draw      | arrow (curvable, heads either end), line, pen, highlighter                                                 |
| Shapes    | rectangle, ellipse, text, callout with a draggable tail, rotatable annotations, auto-numbered step markers |
| Conceal   | blur, pixelate, solid redact, Cut Out                                                                      |
| Emphasise | spotlight, magnifier, measurement with a live pixel readout                                                |

Full undo/redo, multi-select, a layers panel, snapping alignment guides, and a floating
toolbar that appears at whatever you've selected. Right-click the canvas for clip and paste
actions, or right-click an annotation selection to copy, duplicate, delete, and paste
annotations. The annotation clipboard works across open clips without replacing the system
image or text clipboard. Print the current edited capture directly through the native system
dialog with `⌘P` on macOS or `Ctrl+P` on Windows; ClipThat fits the flattened result to one page
without changing the project.

### Recording

Screen, window, or selected region, 15–60 fps, microphone, a circular
**webcam bubble** composited into the video, and **auto-zoom** — a smoothed camera that
follows your cursor with a dead-zone, so recordings read like produced video instead of a
raw screen dump. Floating controller with pause/resume, then a
review step with trimming and export to **MP4 (H.264)**, **GIF** (two-pass palette), or **WebM**.
Open **Library → Raw recording files**, or **Raw files** in recording review or recovery, to see
the original WebM files and reveal one in your file manager. To back up an original, stop
recording and copy it before saving the export or discarding the session. Failed exports keep
the raw file for retry. Saved exports appear under **Library → Recordings**.
The window source list refreshes when Window mode is selected or the recorder regains focus,
and also exposes a manual refresh after apps or Spaces change.
Library recordings open in ClipThat's video editor, where trim drafts persist, a selection can
be played or looped, timecodes can be entered precisely, and exports remain non-destructive.
On macOS 13 and later, recording can include native system audio without a virtual audio
device. The unsigned Windows x64 preview has an explicit source/device/media/destination
preflight and loopback system-audio path, but those behaviors remain unverified until the
[Windows 11 x64 acceptance matrix](docs/windows-11-x64-acceptance-v1.md) passes on real hardware.

### Library

Grid or list, grouped into Today / Yesterday / weekday / date. Tags, favourites, full-text
search over image contents, supported Snagit image/video import with duplicate detection,
keyboard navigation, and its own `⌘K` palette.

The Library now loads in explicit pages instead of silently stopping at 500 captures. Choose
newest/oldest, title, or file-size sorting; Grid/List and sorting are remembered. Search supports
quoted phrases and exclusions, for example `invoice "marcus bell" -draft`. Narrow searches with
`title:invoice`, `tag:"client work"`, `text:"marcus bell"`, `type:image`, `type:video` and
`is:favorite`. Use `after:2026-01-01 before:2027-01-01` for local capture dates from the first
date through the day before the second. Prefix a field with `-` to exclude matches.

Choose **Save collection** to keep the current search, filter, tag and sort order. Collections
appear in the sidebar and command palette, work offline and include new matching captures
automatically. Their rename and remove controls manage the saved search. To change its criteria,
open the collection, adjust the search or filters and save a new collection.

Select captures to add or remove a tag or update favourites together. Batch changes preserve
each capture's other tags and editable work, and commit the selection in one durable operation.
Cmd/Ctrl+A selects the currently loaded captures. Use **Load more** to extend that selection's
available results before selecting again.

Deleting captures moves them to **Trash**, where they stay until you choose to permanently delete
them. Open Trash from the sidebar or command palette, search or select a batch, and choose
**Restore selected** to bring back captures with their original dates, tags, favourites, OCR cache,
editable projects and recording edit drafts. **Delete permanently…** reviews the named items before
removing internal files; external exports stay in their folders. Close editor windows before
permanent deletion. Trash does not automatically expire items or free disk space.

See the [0.1.25 review checklist](docs/library-trash-v1.md) for recovery and deletion acceptance.

### Compare captures

Select two images in the Library with Cmd-click (Ctrl-click on Windows), then choose **Compare**.
Slide a wipe across before/after captures, blend them with an overlay, or inspect a difference map.
Adjust colour tolerance, select change regions, swap versions, and copy or export a labelled PNG
report. Everything runs offline in a background worker, and saved originals stay intact.

Different-sized images are aligned at the top left without stretching. Large captures use a
bounded analysis preview (up to four million pixels and a 2400-pixel edge); the interface discloses
the reduced resolution because very small changes can be lost. Comparison uses saved flattened
Library images, including saved annotations.

The upgrade also adds annotation alignment and equal spacing, recording preview speeds and
precise time entry, explicit guide saving, Settings search, and safeguards for saves that finish
after newer edits. See the [hands-on test plan](docs/next-level-test-plan.md) for an isolated review
Library and expected results.

---

## Keyboard

The tables use macOS glyphs. The Windows preview shows and registers `Ctrl`, `Shift`, and
`Alt` equivalents in the app (for example, `Ctrl+Shift+2` and `Ctrl+K`).

**Global** (configurable in Settings → Shortcuts)

|               |                              |
| ------------- | ---------------------------- |
| `⌘⇧2`         | Capture region               |
| `⌘⇧3`         | Capture window               |
| `⌘⇧4`         | Capture screen               |
| `⌘⇧5`         | Repeat last region           |
| `⌘⇧6`         | Scrolling capture            |
| `⌘⇧7` / `⌘⇧8` | Start / stop recording       |
| `⌘⇧9`         | Library                      |
| `⌘⇧T`         | Grab text (OCR to clipboard) |

**Editor** — `⌘K` command palette · `V` select · `C` crop · `A` arrow · `L` line · `P` pen ·
`H` highlighter · `R` rect · `O` ellipse · `T` text · `Q` callout · `S` step · `U` blur ·
`X` pixelate · `K` redact · `G` spotlight · `M` magnify · `D` measure ·
`⌘Z`/`⇧⌘Z` undo/redo · `⌘D` duplicate · `⌘P` print · `⌘0` fit · arrows nudge
(`⇧` = 10px).

**Capture overlay** — drag to select · `⌘A` whole screen · `C` copy colour under the cursor ·
`R` refresh the current app/Space · arrows nudge, `⌥`+arrows resize · `Enter` confirm · `Esc`
cancel.

**Library** — `⌘K` palette · `⌘F` search · arrows navigate · `Enter` open · `⌫` delete.

---

## Architecture

```
src/
  shared/     types + IPC channel table, imported by every process
  main/       Electron main — the only process with OS access
    capture/  platform backends, multi-display snapshots, scroll stitcher
    recording/ session state machine, ffmpeg encode/trim
    store/    settings + library index (plain JSON, no native deps)
    windows/  overlay, editor, library, HUD, settings window managers
    ocr.ts    OCR request bus + background library indexer
    dev/      opt-in display diagnostics for support
  preload/    one typed contextBridge surface: window.clipthat
  renderer/
    shared/   design system, command palette, OCR, extraction engine
    editor/   canvas, panels, commands
    overlay/ library/ hud/ settings/
```

- **Electron 43 + electron-vite + React 18 + TypeScript.**
- **Konva** for the editor scene graph, split across three layers: the screenshot, the
  annotations, and the UI. Annotating never repaints the screenshot, and shape nodes are
  memoised so editing one shape doesn't rebuild every blur filter on the canvas.
- Export renders that **same** stage at 1:1, so the file you save is pixel-identical to the
  preview, filters included.
- **Tesseract.js 5.1.1** for OCR, with the worker, WASM core and English model bundled
  locally from pinned Apache-2.0 upstream artifacts. Their exact paths and SHA-256 hashes
  are recorded in `third_party/ocr/PROVENANCE.md` and verified during every build.
- Bundled JavaScript dependency versions and exact license notices are recorded under
  `third_party/js/` and verified against the locked npm packages during every build.
- **FFmpeg 9.0.1** is built from pinned upstream source for Apple silicon and Windows x64
  with GPL and nonfree components disabled. The app carries its license/build record, and
  every distributed binary includes the exact FFmpeg, libvpx and Opus source archives used
  to build it. Windows MP4 export uses the system Media Foundation H.264 encoder.
- **No native node modules**, so `npm install` never needs a compiler.

Renderers run sandboxed with `contextIsolation` on and `nodeIntegration` off, behind a strict CSP.
Library files reach the UI through a `clipthat://` protocol handler that refuses any path
outside the library directory.

### Per-platform notes

|                | macOS                                                                                                          | Windows                                                                                                         | Linux                                            |
| -------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Release status | **Supported: Apple silicon**                                                                                   | Experimental x64 candidate; no runtime acceptance                                                               | Build configuration only; no runtime acceptance  |
| Capture        | `screencapture -R` per display (the full-display forms fail in-process); `desktopCapturer` as fallback only    | `desktopCapturer`; native HWND geometry converted through Electron DIP coordinates; hardware acceptance pending | `desktopCapturer` (X11), portal picker (Wayland) |
| System audio   | Native capture on macOS 13+                                                                                    | loopback path, unverified                                                                                       | loopback path, unverified                        |
| Permissions    | Screen Recording must be granted; the app verifies by actually reading pixels, not by trusting the status flag | —                                                                                                               | —                                                |

---

## Development

Use Node.js 22.13 or later in the 22.x line (CI uses Node 22), `npm ci`, and Apple's Xcode
command-line tools on Apple silicon. `npm run dev` compiles the Swift window helper before
launching Electron. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, isolated test data, PRs,
and the difference between source checks and desktop acceptance.

```bash
npm run dev            # run the app
# Run beside an installed ClipThat without sharing its Library, settings or lock:
CLIPTHAT_DEV_USER_DATA=/tmp/clipthat-dev npm run dev
npm run build          # native helper + provenance + quality + typecheck + tests + bundle
npm run build:ffmpeg:mac # pinned LGPL-compatible Apple-silicon media tools
npm run build:ffmpeg:win # pinned LGPL-compatible Windows x64 media tools (MSYS2 MINGW64)
npm run build:mac      # Apple-silicon dmg + zip
npm run build:win      # experimental x64 packages; not runtime acceptance
npm run release:win -- -Version <exact-version> # prepare/verify only; never signs, tags, or publishes
npm run build:linux    # unsigned development packages; not runtime acceptance
node build/gen-icons.mjs   # regenerate the icon set from source, no image deps
```

ClipThat keeps automated checks non-interactive: unit tests cover pure security, persistence,
updater, release-contract, and protocol logic without launching Electron or taking over the
active displays and input devices. Installed-app acceptance remains manual so validation leaves
the user's mouse and keyboard under their control. The production build runs those tests plus
ESLint, Prettier, TypeScript, provenance checks, and the renderer bundle.

Useful non-driving diagnostics remain available:

The exported support summary contains capability states, tool/encoder health, permission
states, display geometry, and aggregate Library health. It deliberately excludes captures,
OCR/index content, settings, logs, device names, and window titles.

```bash
# Run the real extraction engine over a PNG and print what it found.
npm run extract-check -- /path/to/capture.png

# Print per-display capture health for support without clicking or typing.
CLIPTHAT_DIAG_DISPLAYS=1 /Applications/ClipThat.app/Contents/MacOS/ClipThat
```

Before a release, use the manual checklist in `RELEASE.md` against the installed app. A clean
build is source evidence; it is not a substitute for observing capture, editing, recording,
export, library, and settings behavior in the actual interface.

On macOS, `npm run install:mac` replaces `/Applications/ClipThat.app` and can quit a running
copy. It signs with Developer ID when available; its ad-hoc fallback does not preserve the
Screen Recording grant across rebuilds and is not a notarized release. Prepare the pinned
media tools with `npm run build:ffmpeg:mac` first. See [RELEASE.md](RELEASE.md) for the release
flow and manual checklist.

To remove expanded package trees, older delivery files, and other generated build output
while retaining the current and directly previous release packages, updater metadata, and
blockmaps, run `npm run clean:artifacts`.

## Known limits

- Click ripples / cursor highlighting in recordings would need OS-level input hooks, which
  Electron can't do without a native module. The system cursor is captured normally.
- The 3D tilt is a skew-and-foreshorten approximation — Konva has no perspective camera.
- Scroll stitching assumes you scroll one direction, downward, without resizing the window.
  A single frame-to-frame jump larger than roughly 70% of the viewport can't be measured
  and is dropped rather than mis-stitched.
- OCR is English-only as shipped; other Tesseract models drop into `src/renderer/public/ocr`.

## Community and licenses

Bug reports, feature ideas, documentation fixes, and focused PRs are welcome. Please include
reproduction steps and your ClipThat version, and use synthetic captures when sharing examples.
Read [CONTRIBUTING.md](CONTRIBUTING.md), the [community guidelines](CODE_OF_CONDUCT.md), and
[security reporting instructions](SECURITY.md) before posting sensitive information.

ClipThat's source is [MIT-licensed](LICENSE). Bundled media and OCR components have their own
licenses and provenance; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Keep the matching
third-party source archive and checksums with redistributed release binaries.
