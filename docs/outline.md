# docker-sim section outline (MVP: Part 1 ch1–3, Part 2 ch4–7, Part 6 ch21–24)

> Section titles and quoted UI strings stay in Traditional Chinese because they are app text.

> Sources: `Lesson/blackcat-class/docker/docker-container-guide.md` ("the textbook") and
> `Lesson/blackcat-class/docker/k-line-practice.md` ("K-Line"). Both live in the Diary repo
> (`/Users/yclee/Diary`). Line numbers (`L…`) refer to the 2026-11-15 version.
>
> Two-minute shape per section: 3–6 walkthrough steps (one step = one scene + 1–3 sentences of
> narration) and 1–3 practice questions.
>
> Markers:
>
> - **(beyond the textbook)** — general knowledge the textbook does not cover.
> - **(textbook may be outdated: …)** — textbook content that no longer matches current Docker.
> - K-Line references are tagged **✅** = the step was actually run in K-Line, or **🔎** = derived,
>   not actually run (use 🔎 only as a supplement when there is no ✅ step).

> **Vocabulary note.** This outline was written before the app was built, so some scene and
> question names differ from `src/core/types.ts`. Map them when writing a section:
>
> | Outline name | What the app has |
> |---|---|
> | `boxes` | `flow` (nodes + labeled arrows), or `table` for side-by-side comparisons |
> | `network` | `flow` for now; add a `network` primitive only if a section truly needs it |
> | `states`, `timeline`, `terminal`, `file`, `layers`, `table` | same name, already built |
> | `predict`, `mcq` | `choice` |
> | `spot-line`, `layers-pick` | `pick` |
> | `order` | `order` |
> | `reach-matrix` | not built; use `table` + `choice`, or add the primitive (see CLAUDE.md) |

## Overview

| Part | Chapter | Sections |
|---|---|---|
| 第一篇 入門 (Part 1, Getting started) | ch1 為什麼是容器 | 6 |
| | ch2 安裝與權限 | 3 |
| | ch3 操作容器 | 6 |
| 第二篇 打包 (Part 2, Packaging) | ch4 Dockerfile | 6 |
| | ch5 建置最佳化 | 5 |
| | ch6 Compose | 6 |
| | ch7 Registry | 5 |
| 第六篇 守護 (Part 6, Defense) | ch21 主機與 daemon | 5 |
| | ch22 image 與供應鏈 | 4 |
| | ch23 核心強化與合規 | 3 |
| | ch24 偵測與持續關注 | 3 |
| **Total** | 11 chapters | **52 sections** |

### Scene primitive usage (count of appearances in walkthrough steps)

| primitive | count | Main use |
|---|---|---|
| `boxes` | 72 | Arrows between host / daemon / container / registry. The most used — and many of these are forcing state machines and gates into boxes (see "Wished-for primitives" below). |
| `terminal` | 54 | Command + output |
| `table` | 28 | Comparisons (VM vs container, save vs export, MAC vs traditional permissions, …) |
| `file` | 26 | Dockerfile, compose.yaml, .dockerignore, daemon.json |
| `layers` | 14 | Layering, cache hit / rebuild, ghost-file leaks |
| `network` | 9 | Compose DNS, frontend/backend networks, exposed 2375 |

Practice question type counts: `predict` 43, `spot-line` 18, `mcq` 17, `order` 10,
`layers-pick` 7, `reach-matrix` 4. There are a lot of `mcq` because ch21–24 have many purely
conceptual questions; when implementing, prefer turning those into `predict` or `order`.

### Wished-for primitives

1. **`states` (state machine)**: created / running / paused / exited / removed, with commands on
   the edges (start/stop/kill/pause/rm). Needed for the ch3 lifecycle and for healthcheck
   starting → healthy → unhealthy; today it can only be forced out of `boxes`.
2. **`timeline`**: `docker stop`'s SIGTERM → 10-second grace → SIGKILL, healthcheck
   start_period/interval/retries, and Cosign keyless short-lived certificate expiry all need a
   time scale.
3. **`gate` (flow gate)**: a pipeline with a decision point in the middle that splits two ways
   (CI scout blocks high-severity, admission controller verifies signatures, seccomp allow/deny,
   Falco alert/allow). Almost every diagram in textbook ch22–24 has this shape.
4. **`size-bar`**: image size comparisons (Go 500MB → 5.6MB, full/slim/alpine, K-Line pip layer
   437MB). A `table` can list the numbers but does not show the difference in magnitude.

---

## Part 1 (ch1–ch3) — shipped

Done: 15 / 15 sections (DS-001 + DS-002). The reference for this part is the shipped section
files in `src/sections/` plus `plan.md`; this outline no longer tracks them.

---

## Part 2 (ch4–ch7) — shipped

Done: 22 / 22 sections (4-4 in DS-001, the rest in DS-003). The reference for this part is the
shipped section files in `src/sections/` plus `plan.md`; this outline no longer tracks them.

---

## Part 6 (ch21–ch24) — shipped

Done: 15 / 15 sections (22-2 in DS-001, the rest in DS-004). The reference for this part is the
shipped section files in `src/sections/` plus `plan.md`; this outline no longer tracks them.
One correction made while writing: 22-4's release order is push → sign (Cosign signs the digest
already in the registry), not sign → push.

The MVP outline is complete: 52 / 52 sections.
