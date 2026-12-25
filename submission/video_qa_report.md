# FaultLine — Demo Video QA & Submission Verification Report (`video_qa_report.md`)

> **Target Competition**: ConstructEd 2026 (LeapOn)  
> **Primary Video File**: `submission/demo.mp4`  
> **Independent Cover**: `submission/cover.png`  
> **Standalone Subtitles**: `submission/subtitles.srt`  
> **Voiceover Script**: `submission/voiceover_script.md`

---

## 1. Automated Stream & Codec Inspection (FFmpeg Probe)

Inspected directly from `submission/demo.mp4` via `imageio-ffmpeg` (`ffmpeg 9.0.2`):

```text
Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'submission/demo.mp4':
  Metadata:
    major_brand     : isom
    minor_version   : 512
    compatible_brands: isomiso2avc1mp41
    encoder         : Lavf63.1.102
  Duration: 00:01:57.78, start: 0.000000, bitrate: 1219 kb/s
  Stream #0:0[0x1](eng): Video: h264 (High) (avc1 / 0x31637661), yuv420p(progressive), 1920x1080 [SAR 1:1 DAR 16:9], 1024 kb/s, 30 fps, 30 tbr, 15360 tbn (default)
  Stream #0:1[0x2](und): Audio: aac (LC) (mp4a / 0x6134706D), 48000 Hz, stereo, fltp, 185 kb/s (default)
```

| Requirement | Target Spec | Verified Actual | Status |
|---|---|---|---|
| **Source Footage Authenticity** | Real live browser operation (no slides/stills) | Real Chromium `1920×1080` Playwright capture of production app | **PASS** |
| **Duration** | 90–120 seconds (official: no hard limit) | **`117.78 s` (`01:57.78`)** | **PASS** |
| **Resolution & Aspect Ratio** | `1920×1080`, 16:9 (`SAR 1:1`, `DAR 16:9`) | `1920×1080`, `SAR 1:1`, `DAR 16:9` | **PASS** |
| **Frame Rate** | `30 FPS` | `30 fps` (`30 tbr`, `3,533` frames) | **PASS** |
| **Video Codec & Pixel Format** | `MP4 (H.264)` / `yuv420p` | `h264 (High)` / `yuv420p(progressive)` + `faststart` | **PASS** |
| **Audio Codec & Sample Rate** | `AAC 48 kHz` normalized narration | `aac (LC)`, `48000 Hz`, stereo, `185 kb/s`, EBU R128 `-16 LUFS` | **PASS** |
| **File Size** | Clean web upload (< 50 MB) | `17.12 MB` (`17,947,008` bytes) | **PASS** |
| **Cover Image (`cover.png`)** | Independently designed `1920×1080` (16:9) | `1920×1080` RGBA bespoke vector graphic | **PASS** |

---

## 2. Extracted Frame Visual QA Log

Six frames were extracted directly from the rendered `submission/demo.mp4` and visually inspected:

| Frame | Timestamp | Scene Verified | Subtitles & Framing Check | Status |
|---|---|---|---|---|
| `frame_1_5s.png` | `00:05` | Landing Hero + live animated trajectory preview + 3 ConstructEd pillars | Crisp 1080p UI; single-line dark-pill bottom subtitle, zero overlap | **PASS** |
| `frame_2_28s.png` | `00:28` | Lab 1 prediction choice selected + Confidence Calibration slider visible | Radio selection & CTA fully visible above bottom subtitle bar | **PASS** |
| `frame_3_47s.png` | `00:47` | Lab 1 Dual-World Conflict (`World A` vs `World B`) twin 60fps oscilloscope canvases | Both probes animating smoothly mid-run; Illusion of Competence banner clear | **PASS** |
| `frame_4_73s.png` | `01:13` | Lab 2 Rare-Disease Paradox reverse-Bayes readout + 1,000-person natural-frequency grid | `90%` vs `8.8%` contrast and `9.5` vs `99.0` counts completely unobstructed | **PASS** |
| `frame_5_93s.png` | `01:33` | Lab 1 Feynman Teach-Back live typing + Transfer Post-Check | Real keystroke text entering textarea; causal checklist & options sharp | **PASS** |
| `frame_6_111s.png` | `01:51` | Diagnostic Report: Calibration Matrix, Hake Gain (`⟨g⟩ = 1.00`), Fault-Line Ledger, Research | All tables, charts, and citations crystal clear with zero clipping | **PASS** |

### QA Iteration Fix Applied Before Sign-Off
- **Pass 1 Catch**: Initial render ran `123.47 s` (3.5s over 120s) and libass defaulted `.srt` scaling to `PlayResY=288`, making subtitles oversized.
- **Pass 2 Resolution**: Adjusted natural TTS pacing to `+18%` (`117.78 s` final) and generated explicit `1920×1080` `PlayResX/PlayResY` `.ass` typography (`34px` bold `Segoe UI`, opaque `#0D1520` pill backing, `MarginV=28`) synced identically with `submission/subtitles.srt`. Re-extracted and visually approved all 6 frames.

---

## 3. Final Submission Readiness Checklist (`submission/`)

- [x] `submission/demo.mp4` — Real browser `1920×1080 @ 30fps` H.264 + 48 kHz AAC English narration + burned-in subtitles (`01:57.78`, 17.12 MB)
- [x] `submission/cover.png` — Independently designed `1920×1080` (16:9) brand cover matching FaultLine's optical-bench & oscilloscope identity
- [x] `submission/subtitles.srt` — Exact word-for-word English SRT synchronized with audio track
- [x] `submission/voiceover_script.md` — Complete 7-segment narration script & visual choreography
- [x] `submission/video_qa_report.md` — Stream probe verification & 6-frame visual inspection sign-off
- [x] Live Public URL Verified — `https://faultline-constructed-2026-nine.vercel.app` (HTTP 200, zero login, zero console errors)
