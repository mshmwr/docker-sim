import type { Section } from '../core/types';

export const signingCosign: Section = {
  id: 'signing-cosign',
  num: '22-3',
  chapter: 22,
  title: '簽章：DCT 退場，Cosign 接手',
  concept: '標籤可以被覆蓋、被冒充；簽章證明「這份 image 是我發的、沒被改過」。DCT 已退場，現在用 Cosign keyless 或 Notation。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          label: '攻擊者入侵了 registry',
          nodes: [
            { text: '你 push 的 myapp:1.0', tone: 'good' },
            { text: '攻擊者 push 的 myapp:1.0', note: '植入後門，標籤一模一樣', tone: 'bad' },
            { text: '正式環境 pull myapp:1.0', tone: 'bad' },
          ],
          links: [{ text: '被覆蓋', tone: 'bad' }, {}],
        },
      ],
      note: '標籤只是一個可以被改指向的名字（3-5 學過）。部署時拉下來、跑起來，後門就進了正式環境，而你完全看不出來。',
    },
    {
      scene: [
        {
          kind: 'flow',
          nodes: [
            { text: '發布者', note: '對 digest 簽章' },
            { text: 'registry', note: 'image + 簽章' },
            { text: '部署端', note: '驗章' },
          ],
          links: [{ text: 'push + sign' }, { text: 'pull' }],
        },
        {
          kind: 'flow',
          label: '被掉包的 image',
          nodes: [{ text: '假 image', note: 'digest 不同，沒有合法簽章', tone: 'bad' }, { text: '部署端' }],
          links: [{ text: '✗ 驗章失敗，拒絕執行', tone: 'bad' }],
        },
      ],
      note: '簽章蓋在 digest 上。內容動一個位元 digest 就不同，攻擊者沒有你的簽章身分，簽不出對得上的章。',
    },
    {
      scene: [
        {
          kind: 'table',
          head: ['工具', '狀態', '特色'],
          rows: [
            { cells: ['DCT / Notary v1', '❌ 已退場', '要自己保管離線根金鑰'], tone: 'bad' },
            { cells: ['Cosign（Sigstore）', '✅ 開源與 CI 首選', 'keyless：用 OIDC 身分簽，用完即丟的短期金鑰'], tone: 'good' },
            { cells: ['Notation（Notary v2）', '✅ 企業', '沿用既有的 PKI、X.509 憑證'], tone: 'good' },
          ],
        },
      ],
      note: 'DCT 的密碼學不弱，它失敗是因為管金鑰太麻煩，麻煩到大家乾脆不簽。Cosign keyless 讓你不必保管任何長期金鑰，簽章才真的普及起來。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: '$ cosign sign registry.example.com/myapp@sha256:4f2a…', note: '跳出 OIDC 登入' },
            { text: 'tlog entry created with index: …', tone: 'dim' },
            { text: '$ cosign verify registry.example.com/myapp@sha256:4f2a… \\' },
            { text: '    --certificate-identity=dev@example.com \\' },
            { text: '    --certificate-oidc-issuer=https://accounts.google.com' },
            { text: 'The cosign claims were validated', tone: 'good' },
          ],
        },
      ],
      note: '簽的當下用你的 OIDC 身分換一張短期憑證，紀錄寫進公開的透明日誌；簽章以 OCI artifact 跟 image 放在同一個 registry。驗證時指定「誰」從「哪個身分提供者」簽的才算數。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: 'Docker Content Trust（DCT）沒能普及，最主要的原因是？',
      options: ['它的加密演算法被破解了', '金鑰管理太麻煩，多數團隊乾脆不簽', '它只支援 Docker Hub'],
      answer: 1,
      explain: 'DCT 要你保管一把離線根金鑰、還要輪替，門檻高到大家不簽。一個沒人用的完美機制，保護到的東西是零。好的安全設計要降低做對事的門檻。',
    },
    {
      type: 'choice',
      prompt: '一篇舊教學叫你 export DOCKER_CONTENT_TRUST=1 來簽 image。現在該怎麼做？',
      options: ['照做，這是 Docker 內建的標準做法', '知道是歷史就好，改用 Cosign（或企業用 Notation）', '不用簽，有 digest 就夠了'],
      answer: 1,
      explain: 'DCT 和底層的 Notary v1 已經退場。digest 只保證內容沒變，不保證是誰發的；要證明來歷還是得簽章。',
    },
  ],
  source: '教材 §22.5、§22.6（cosign verify 需指定 --certificate-identity 與 --certificate-oidc-issuer 為教材外補充）',
};
