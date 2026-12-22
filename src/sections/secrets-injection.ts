import type { Section } from '../core/types';

export const secretsInjection: Section = {
  id: 'secrets-injection',
  num: '24-2',
  chapter: 24,
  title: '機密執行時才注入，而且會過期',
  concept: '機密集中放在 Vault 或雲端 Secrets Manager，執行時才發給有權限的容器；短期憑證過期就自動作廢。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          nodes: [
            { text: '保管庫', note: '加密、存取控制、稽核紀錄' },
            { text: '容器', note: '執行時才拿到' },
            { text: '程式結束', note: '機密從記憶體消失' },
          ],
          links: [{ text: '核對身分後發放' }, {}],
        },
      ],
      note: '22-2 說過機密不進 image。更進一步：機密從頭到尾不寫進 image、不落地到磁碟，執行時才借進來，用完就還。',
    },
    {
      scene: [
        {
          kind: 'table',
          head: ['', '永久金鑰', '短期憑證'],
          rows: [
            { cells: ['有效期', '直到有人手動換掉', '幾分鐘到幾小時'] },
            { cells: ['外洩之後', '可能被濫用好幾個月', '很快就自己失效'], tone: 'good' },
            { cells: ['要用時', '一直拿著同一組', '過期了再跟保管庫要新的'] },
          ],
        },
      ],
      note: '永久的密碼一旦外洩，在你發現並換掉之前一直有效。短期憑證就算被偷，攻擊者能用的時間窗也很小。',
    },
    {
      scene: [
        {
          kind: 'table',
          label: '常見工具',
          head: ['工具', '用在哪'],
          rows: [
            { cells: ['HashiCorp Vault', '最主流的機密管理系統，能發短期憑證'] },
            { cells: ['K8s External Secrets、Secrets Store CSI', '讓 Pod 從外部保管庫取得機密'] },
            { cells: ['AWS / GCP / Azure Secrets Manager', '雲端託管的保管庫'] },
          ],
        },
      ],
      note: '工具不同，原則一樣：機密的家永遠在 image 外面。像 Cloud Run 就能把 Secret Manager 的值以環境變數或檔案注入容器。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: '攻擊者偷到一組有效期 15 分鐘的資料庫憑證，一小時後才拿來用。結果是？',
      options: ['登入成功，憑證一旦發出就永久有效', '登入失敗，憑證已經過期作廢', '要看資料庫有沒有重啟過'],
      answer: 1,
      explain: '短期憑證過了有效期就作廢。這就是它比永久金鑰安全的地方：外洩的傷害被時間限制住了。',
    },
    {
      type: 'order',
      prompt: '排出一份短期機密從保管庫到容器的順序：',
      items: ['機密存放在保管庫裡', '容器啟動時用自己的身分向保管庫要機密', '保管庫核對權限後發出短期憑證', '程式用這組憑證連資料庫', '憑證到期，自動作廢'],
      explain: '要先有機密才能要；保管庫核對了身分才發；拿到才能用；有效期到了才作廢。要繼續用，就回頭再要一組新的。',
    },
  ],
  source: '教材 §24.3（Summon 只取其理念）；Cloud Run 的例子出自 K-Line ch6 參考答案 3',
  verify: 'K-Line 練習 ch6 6-A：用 -e 與 --env-file 在執行時注入機密，再用 docker history 確認沒進到 image。',
};
