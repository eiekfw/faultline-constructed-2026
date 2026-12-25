# FaultLine v2 — Demo Video QA & Submission Verification Report (`video_qa_report.md`)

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
  Duration: 00:01:53.90, start: 0.000000, bitrate: 1360 kb/s
  Stream #0:0[0x1](eng): Video: h264 (High) (avc1 / 0x31637661), yuv420p(progressive), 1920x1080 [SAR 1:1 DAR 16:9], 1164 kb/s, 30 fps, 30 tbr, 15360 tbn (default)
  Stream #0:1[0x2](und): Audio: aac (LC) (mp4a / 0x6134706D), 48000 Hz, stereo, fltp, 186 kb/s (default)
```

| Requirement | Target Spec | Verified Actual | Status |
|---|---|---|---|
| **Source Footage Authenticity** | Real live browser operation (no slides/stills) | Real Chromium `1920×1080` Playwright capture of FaultLine v2 production app | **PASS** |
| **Duration** | 90–120 seconds (official: no hard limit) | **`113.90 s` (`01:53.90`)** | **PASS** |
| **Resolution & Aspect Ratio** | `1920×1080`, 16:9 (`SAR 1:1`, `DAR 16:9`) | `1920×1080`, `SAR 1:1`, `DAR 16:9` | **PASS** |
| **Frame Rate** | `30 FPS` | `30 fps` (`30 tbr`, `3,417` frames) | **PASS** |
| **Video Codec & Pixel Format** | `MP4 (H.264)` / `yuv420p` | `h264 (High)` / `yuv420p(progressive)` + `faststart` | **PASS** |
| **Audio Codec & Sample Rate** | `AAC 48 kHz` normalized narration | `aac (LC)`, `48000 Hz`, stereo, `186 kb/s`, EBU R128 `-16 LUFS` | **PASS** |
| **File Size** | Clean web upload (< 50 MB) | `18.47 MB` (`19,367,262` bytes) | **PASS** |
| **Cover Image (`cover.png`)** | Independently designed `1920×1080` (16:9) | `1920×1080` RGBA bespoke vector graphic (v2 refreshed, zero text overlap) | **PASS** |

---

## 2. Extracted Frame Visual QA Log (FaultLine v2)

Six frames were extracted directly from the rendered `submission/demo.mp4` and visually inspected:

| Frame | Timestamp | Scene Verified | Audio-Visual Sync & Framing Check | Status |
|---|---|---|---|---|
| `v2_frame_1_5s.png` | `00:05` | Landing Hero + live animated trajectory preview + single-line top nav (`Educator` + Audio toggle) | Crisp 1080p UI; single-line dark-pill bottom subtitle, zero clipping | **PASS** |
| `v2_frame_2_24s.png` | `00:24` | Lab 1 Direct Trajectory Sketching oscilloscope canvas + Live Geometric Classifier | Subtitle synced to sketching introduction; full canvas & confidence slider unobstructed | **PASS** |
| `v2_frame_3_42s.png` | `00:42` | Lab 1 Dual-World Conflict (`From Your Sketch` + `YOUR SKETCH` overlay) + Momentum Meter (`75%` vs `100%`) | Exact sync with *"World A replays the student's own sketch while the momentum meter bleeds red"* | **PASS** |
| `v2_frame_4_66s.png` | `01:06` | Lab 2 Rare-Disease Paradox: Isolated 1,000-dot cohort (`9.5` vs `99.0` = `8.8%`) + Natural-Frequency Tree | Exact sync with *"natural-frequency tree shows ninety-nine false alarms..."* | **PASS** |
| `v2_frame_5_82s.png` | `01:22` | Lab 4 Live Production Request Race (`Algo B DONE in 6.7 s` vs `Algo A 7.0%`) | Exact sync with *"N-log-N finishes cleanly."* | **PASS** |
| `v2_frame_6_103s.png` | `01:43` | Lab 1 Feynman 100% Causal Rubric + Post-Lab Confidence (`90%`) + Transfer Check passed | All 3 causal chips green, ready for Report Pre → Post migration arrow | **PASS** |

---

## 3. Final Submission Readiness Checklist (`submission/`)

- [x] `submission/demo.mp4` — Real browser `1920×1080 @ 30fps` H.264 + 48 kHz AAC English narration + crisp 1080p burned-in subtitles (`01:53.90`, 18.47 MB)
- [x] `submission/cover.png` — Independently designed `1920×1080` (16:9) v2 brand cover
- [x] `submission/subtitles.srt` — Exact word-for-word English SRT synchronized with audio track
- [x] `submission/voiceover_script.md` — Complete 6-segment v2 narration script & choreography
- [x] `submission/video_qa_report.md` — Stream probe verification & 6-frame visual inspection sign-off
- [x] Live Public URL Verified — `https://faultline-constructed-2026-nine.vercel.app` (Vercel Production v2, HTTP 200, zero login, zero console errors)
