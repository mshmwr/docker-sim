import type { Section } from '../core/types';

export const remoteDaemon: Section = {
  id: 'remote-daemon',
  num: '21-5',
  chapter: 21,
  title: '遠端 daemon：不要裸露 2375',
  concept: '2375 是明碼、不驗證；2376 是 TLS 加雙向憑證。最好的做法是不開任何 TCP 埠，用 docker context 走 SSH。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          label: 'dockerd -H tcp://0.0.0.0:2375',
          nodes: [
            { text: '網路上的掃描器', tone: 'bad' },
            { text: '主機 :2375', note: '不加密、不驗證', tone: 'bad' },
            { text: 'dockerd（root）', tone: 'bad' },
          ],
          links: [{ text: '連得上就能下指令', tone: 'bad' }, {}],
        },
      ],
      note: 'daemon 開在 TCP 上，等於把主機 root 掛在網路上。網路上有專門在找開放 2375 的掃描器，掃到就是手到擒來。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          label: 'daemon 端（示意）',
          lines: [
            { text: '$ dockerd --tlsverify \\' },
            { text: '    --tlscacert=ca.pem --tlscert=server-cert.pem \\' },
            { text: '    --tlskey=server-key.pem -H=0.0.0.0:2376', tone: 'focus' },
          ],
        },
        {
          kind: 'flow',
          nodes: [{ text: '持有 CA 簽發憑證的客戶端', tone: 'good' }, { text: ':2376' }, { text: 'dockerd' }],
          links: [{ text: 'TLS 雙向驗證' }, {}],
        },
        {
          kind: 'flow',
          nodes: [{ text: '沒有憑證的人' }, { text: ':2376', tone: 'dim' }],
          links: [{ text: '✗ 連不上', tone: 'bad' }],
        },
      ],
      note: '傳統做法是 TLS：自己建一個 CA，簽伺服器和客戶端憑證，daemon 只接受同一個 CA 簽的客戶端。可以用，但憑證要自己管、要輪替。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: '$ docker context create prod --docker host=ssh://deploy@prod.example.com' },
            { text: 'prod', tone: 'dim' },
            { text: '$ docker --context prod ps', tone: 'good' },
            { text: 'CONTAINER ID   IMAGE   …', tone: 'dim' },
          ],
        },
      ],
      note: '現代更推薦的做法：docker context 走 SSH。不必開任何 TCP 埠，也不必管憑證，直接沿用既有的 SSH 金鑰和帳號權限。',
    },
    {
      scene: [
        {
          kind: 'table',
          label: '縮小 daemon 的攻擊面',
          head: ['做法', '為什麼'],
          rows: [
            { cells: ['Docker 主機只跑 Docker', '裝越多服務，越多漏洞能波及 root 身分的 daemon'] },
            { cells: ['敏感容器與一般容器分主機放', '能碰某台 daemon 的人 ≈ 那台所有容器的管理員'] },
          ],
        },
      ],
      note: '總原則：daemon 的遠端連線，要嘛別開，要開就走 SSH context 或 TLS，絕不裸露 2375。再把主機保持單純、敏感的東西分開，火燒到一間不會整棟燒光。',
    },
  ],
  questions: [
    {
      type: 'pick',
      prompt: '下列哪些組合，能成功控制遠端的 daemon？（選出全部）',
      items: [
        '公開 2375，沒有任何憑證的陌生人',
        '公開 2375，公司的管理員',
        '2376 + TLS 雙向驗證，沒有憑證的陌生人',
        '2376 + TLS 雙向驗證，持有 CA 簽發憑證的管理員',
        'SSH context，沒有 SSH 金鑰的陌生人',
        'SSH context，有 SSH 金鑰與帳號的管理員',
      ],
      answer: [0, 1, 3, 5],
      explain: '2375 誰都能連，所以陌生人和管理員都控制得了。TLS 和 SSH 都只讓持有憑證或金鑰的人進來。',
    },
    {
      type: 'choice',
      prompt: '你接手一台主機，發現 dockerd 用 -H tcp://0.0.0.0:2375 啟動。風險是什麼，該怎麼改？',
      options: [
        '只是效能較差，改成 2376 就會變快',
        '網路上任何人都能控制 daemon、拿到主機 root；關掉 TCP，改用 SSH context（或 TLS）',
        '只有同一台主機上的使用者能連，風險不大',
      ],
      answer: 1,
      explain: '0.0.0.0 代表所有網路介面都在聽，2375 又不加密不驗證。能連到這台主機的任何人都等於拿到 root。',
    },
  ],
  source: '教材 §21.6、§21.7、§21.9 坑三、§2.6',
};
