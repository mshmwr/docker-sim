# Plan: Part 6 — 第六篇 守護 (DS-004)

Ship Part 6 (ch21–24) in one PR. 22-2 `minimal-base-no-secrets` already shipped in DS-001,
so this PR adds 14 new sections and the MVP ends at 52 / 52.

Sources:

- The textbook: `Lesson/blackcat-class/docker/docker-container-guide.md` §21–§24, lines
  ~4650–5300 in the Diary repo.
- K-Line practice (`k-line-practice.md`) ch6 6-A and ch7 7-A / 7-B / 7-E, for `verify`.
- `docs/outline.md` Part 6 slice — the section list below follows it.

## Sections

Questions use the app's three types: `choice`, `pick`, `order`. The outline's `reach-matrix`
questions become `pick` over a list of "who × setup" items; `mcq` / `predict` become `choice`.

### ch21 主機與 daemon 安全 (5)

| # | id | Title | Core idea | Questions |
|---|----|-------|-----------|-----------|
| 21-1 | `docker-equals-root` | 能下 docker 指令 ≈ 主機 root | dockerd is root; whoever can command it can mount `/`, run privileged, read secrets. Defense in depth: four layers. | choice: why treat docker-group members as admins; choice: what defense in depth assumes |
| 21-2 | `docker-sock-escape` | 掛 docker.sock = 交出 root | A container with the socket can ask the daemon for a privileged container mounting `/`. | order: the attack chain; pick: the dangerous compose line |
| 21-3 | `rootless-userns` | rootless 與 user namespace | Container root maps to an unprivileged host user; costs: low ports, some network / storage. | choice: who the attacker is after an escape in rootless; choice: userns-remap vs rootless |
| 21-4 | `least-privilege-flags` | 最小權限的一組旗標 | Lock down by default, open the smallest hole: read-only + tmpfs, cap-drop, no-new-privileges, non-root, limits. | pick: the flag that removes isolation; choice: `--read-only` without tmpfs; choice: `kline-lab:v1 id` |
| 21-5 | `remote-daemon` | 遠端 daemon：不要裸露 2375 | 2375 is plaintext, 2376 TLS with client certs; best is no TCP port, `docker context` over SSH. | pick: who can control the daemon in which setup; choice: inheriting `0.0.0.0:2375` |

### ch22 image 與供應鏈安全 (3 new, + 22-2 shipped)

| # | id | Title | Core idea | Questions |
|---|----|-------|-----------|-----------|
| 22-1 | `supply-chain-scout` | 供應鏈與 docker scout | Every link can be a breach; `scout quickview` / `cves`, fix high + fixable first, block in CI. | choice: full vs slim; choice: `docker scan` |
| 22-3 | `signing-cosign` | 簽章：DCT 退場，Cosign 接手 | A tag can be swapped; a signature over the digest proves origin; DCT retired, Cosign keyless / Notation. | choice: why DCT failed; choice: `DOCKER_CONTENT_TRUST=1` today |
| 22-4 | `verify-digest-sbom` | 部署時驗章、釘 digest、SBOM | Sign without verify = no sign; admission controller; digest pins content; SBOM is the ingredient list. | order: build → scan → push → sign → admission → run; pick: the swappable `image:` line |

Correction vs the outline: Cosign signs an image that is already in the registry (the
signature is stored next to it), so the release order is push → sign, not sign → push.

### ch23 核心強化與合規 (3)

| # | id | Title | Core idea | Questions |
|---|----|-------|-----------|-----------|
| 23-1 | `mac-selinux-apparmor` | 強制存取控制：連 root 都繞不過 | Shared kernel; MAC is admin policy even root obeys; AppArmor on apt systems, SELinux on RPM; keep enforcing. | choice: root vs AppArmor rule; choice: Ubuntu default |
| 23-2 | `seccomp-three-layers` | seccomp 與三層能力管束 | seccomp filters syscalls, on by default; capabilities / seccomp / MAC stack. | choice: default on or off; pick: flags that remove a kernel layer; choice: `chown` after `--cap-drop ALL` |
| 23-3 | `docker-bench-cis` | Docker Bench 與 CIS：上線前總驗收 | Bench checks the CIS benchmark; WARNs map to earlier moves; compliance is the floor; harden the host too. | choice: root WARN fix; choice: CIS pass = secure?; pick: what makes the socket mount controlled |

### ch24 偵測與持續關注 (3)

| # | id | Title | Core idea | Questions |
|---|----|-------|-----------|-----------|
| 24-1 | `runtime-detection-falco` | 執行期偵測：牆被翻過的那一刻 | Assume breach; Falco watches syscalls against rules and alerts; feed it into existing logs / alerts. | choice: most suspicious behavior; choice: no detection for months |
| 24-2 | `secrets-injection` | 機密執行時才注入，而且會過期 | Secrets live in a vault, issued at run time to an authenticated workload, short-lived. | choice: 15-minute credential used an hour later; order: vault → container |
| 24-3 | `security-loop` | 防 → 偵 → 應 → 修 | Security is a loop; staying current = advisories + scanning + updates; responsible disclosure. | order: four events; choice: you found a vulnerability |

## Content rules (carried over)

- Every Docker fact is checked against the textbook; where it is outdated or wrong, follow
  current Docker and say so in `source`. Known cases in Part 6:
  - 21-4: `--cap-add` does not give a non-root process an effective capability, and since
    Docker 20.10 the container's `ip_unprivileged_port_start` is 0, so a non-root process can
    bind low ports anyway. The section runs `myapp`, not the official `nginx:alpine`.
  - 21-3: in rootless mode container root maps to the user that runs Docker; with
    userns-remap it maps to a subordinate UID such as 100000.
  - 22-3: keyless `cosign verify` needs `--certificate-identity` and
    `--certificate-oidc-issuer` (Cosign 2+).
  - 23-3: the `docker/docker-bench-security` image is stale; the project README runs the
    script from a clone. The textbook's container command is kept for the question about
    the `:ro` socket mount.
  - Tool output (scout, Falco, Bench) is shown as trimmed illustrative output, marked 示意.
- `order` items must be strictly sequential: merge anything that happens at the same time.
- Diagrams must not imply paths Docker doesn't take.

## Work order

1. Write ch21 (5), then `npm run typecheck && npm test && npm run build`.
2. Write ch22 (3), ch23 (3), ch24 (3), same checks.
3. Add `scripts/qa/part6.json`; run `node scripts/qa-ch.cjs scripts/qa/part6.json` against
   `vite preview` and look at the screenshots (light desktop, dark 375px).
4. Fix what QA and a fact re-read find; mark Part 6 shipped in `docs/outline.md`.
5. Commit, push.

## Acceptance

- Home shows ch21 5/5, ch22 4/4, ch23 3/3, ch24 3/3.
- `npm run typecheck`, `npm test` and `npm run build` pass.
- The Playwright pass over all 14 new sections: learn mode reaches the last step, every
  question is marked correct, no console errors, no horizontal overflow at 375px.
