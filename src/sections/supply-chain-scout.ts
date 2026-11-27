import type { Section } from '../core/types';

export const supplyChainScout: Section = {
  id: 'supply-chain-scout',
  num: '22-1',
  chapter: 22,
  title: '供應鏈與 docker scout',
  concept: '你的 image 繼承了基底和每個相依套件的風險。用 docker scout 掃出已知漏洞，接進 CI，有高風險就擋下。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          label: '一個 image 的供應鏈，每一段都可能是破口',
          nodes: [
            { text: '基底 image', note: '帶著舊漏洞' },
            { text: '第三方套件', note: '被植入惡意程式' },
            { text: '你的 build' },
            { text: 'registry', note: '被掉包' },
            { text: '部署' },
          ],
          links: [{}, {}, { text: 'push' }, { text: 'pull' }],
        },
      ],
      note: '你寫的程式可能只佔 image 的一小部分，其他全是別人的東西。那些漏洞不是你寫的，卻是你的責任：被攻破就是被攻破，使用者不在乎是誰的錯。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          label: '示意輸出（數字隨版本變動）',
          lines: [
            { text: '$ docker scout quickview myapp:1.0' },
            { text: '  Target     │  myapp:1.0        │  1C  9H  21M  48L', tone: 'bad' },
            { text: '    digest   │  4f2a…' , tone: 'dim' },
            { text: '  Base image │  python:3.12      │  1C  9H  20M  47L', tone: 'focus', note: '多半來自基底' },
          ],
        },
      ],
      note: 'quickview 先給總覽：C、H、M、L 是嚴重、高、中、低風險的數量。它也會指出漏洞多半是基底 image 帶進來的。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          label: '示意輸出（節錄）',
          lines: [
            { text: '$ docker scout cves myapp:1.0' },
            { text: '  ✗ HIGH CVE-XXXX-YYYY', tone: 'bad' },
            { text: '    pkg:deb/debian/openssl@3.0.11' },
            { text: '    Affected range : <3.0.13' },
            { text: '    Fixed version  : 3.0.13', tone: 'good', note: '有修補版可升' },
          ],
        },
      ],
      note: 'cves 列出每一條的細節：哪個套件、哪個版本、修了沒。看到一堆別慌，先處理「高風險、而且有修補版」的那些，通常升級基底就能一次修掉一票。',
    },
    {
      scene: [
        {
          kind: 'flow',
          label: 'CI 裡',
          nodes: [{ text: 'build' }, { text: 'docker scout', tone: 'focus' }, { text: 'push', tone: 'good' }],
          links: [{}, { text: '乾淨 ✓ 放行' }],
        },
        {
          kind: 'flow',
          nodes: [{ text: 'build' }, { text: 'docker scout', note: '有高風險漏洞', tone: 'bad' }, { text: 'push', tone: 'dim' }],
          links: [{}, { text: '✗ 擋下', tone: 'bad' }],
        },
      ],
      note: '手動掃一次不夠，要接進 CI（7-3）每次都掃，有高風險就不准上線。舊的 docker scan 已經移除，現在用 docker scout。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: '分別執行 docker scout quickview python:3.12 和 python:3.12-slim，通常哪個的漏洞比較少？',
      options: ['python:3.12，因為它更新比較頻繁', 'python:3.12-slim，因為裝的東西少很多', '兩個一樣，同一版 Python 漏洞相同'],
      answer: 1,
      explain: '大部分漏洞來自基底裡的系統套件。slim 少裝了編譯器和大量工具，能出漏洞的東西就少。精簡同時讓 image 更快、更小、更安全。',
    },
    {
      type: 'choice',
      prompt: '舊教學叫你用 docker scan 掃 image。現在該怎麼做？',
      options: ['照用，docker scan 還是官方工具', '改用 docker scout（quickview、cves）', '不用掃，Docker Hub 上的 image 都安全'],
      answer: 1,
      explain: 'docker scan 已經被移除，由 docker scout 取代（docker sbom 也併入 docker scout sbom）。官方 image 一樣會有漏洞，要自己掃。',
    },
  ],
  source: '教材 §22.1、§22.2、§22.3、§22.9（scout 輸出格式與 docker scan 已移除為教材外補充）',
  verify: 'K-Line 練習 ch7 7-E：docker scout quickview kline-lab:v1（可能要先 docker login）。',
};
