import type { Section } from '../core/types';

const COMPOSE = [
  'services:',
  '  ci-runner:',
  '    image: my-ci-agent:2.1',
  '    volumes:',
  '      - ./workspace:/workspace',
  '      - /var/run/docker.sock:/var/run/docker.sock',
  '    environment:',
  '      - RUNNER_NAME=build-01',
];

export const dockerSockEscape: Section = {
  id: 'docker-sock-escape',
  num: '21-2',
  chapter: 21,
  title: '掛 docker.sock = 交出 root',
  concept: '把 /var/run/docker.sock 掛進容器，那個容器就能指揮 root 身分的 daemon；它一被攻破，整台主機跟著淪陷。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          label: '容器 A：為了在容器裡操作 Docker，掛了 docker.sock',
          nodes: [
            { text: '容器 A', note: '應用程式有漏洞', tone: 'bad' },
            { text: '/var/run/docker.sock', tone: 'focus' },
            { text: 'dockerd（root）' },
          ],
          links: [{ text: '攻擊者進來了', tone: 'bad' }, {}],
        },
      ],
      note: 'docker.sock 是 CLI 跟 daemon 講話的那個 socket。有些 CI 或監控工具會教你把它掛進容器。現在假設容器 A 的程式被打穿了。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          label: '攻擊者在容器 A 裡',
          lines: [
            { text: '# docker -H unix:///var/run/docker.sock run -d \\' },
            { text: '    --privileged -v /:/host --name b alpine sleep 1d', tone: 'bad' },
            { text: '3f9c2e…', tone: 'dim' },
          ],
        },
      ],
      note: '攻擊者發現「我能跟 daemon 講話」，就叫它開一個特權容器 B，把主機根目錄掛進去。daemon 是 root，二話不說照辦。',
    },
    {
      scene: [
        {
          kind: 'flow',
          nodes: [
            { text: '容器 B', note: '--privileged -v /:/host', tone: 'bad' },
            { text: '主機檔案系統', note: '寫入後門、讀走 SSH 金鑰', tone: 'bad' },
            { text: '主機上所有容器', tone: 'bad' },
          ],
          links: [{ text: '讀寫' }, { text: '一起淪陷', tone: 'bad' }],
        },
      ],
      note: '從「一個容器的小漏洞」到「整台主機被接管」，中間只隔著那個 socket。它直接跳過縱深防禦的每一層，是容器逃逸最常見的途徑之一。',
    },
    {
      scene: [
        {
          kind: 'table',
          label: '需要在容器裡建 image 時，不碰主機 daemon 的做法',
          head: ['工具', '做法'],
          rows: [
            { cells: ['BuildKit 獨立模式', '自己跑一個 buildkitd，可用 rootless'], tone: 'good' },
            { cells: ['Kaniko', '在容器裡解析 Dockerfile、直接推 registry'], tone: 'good' },
            { cells: ['Buildah', '不需要 daemon 的建置工具'], tone: 'good' },
          ],
        },
      ],
      note: '鐵則：沒有絕對必要，永遠不把 docker.sock 掛進容器。看到老教學叫你掛，先停下來想有沒有別的路。',
    },
  ],
  questions: [
    {
      type: 'order',
      prompt: '容器 A 掛了 docker.sock。排出攻擊者接管主機的順序：',
      items: [
        '利用應用程式漏洞進到容器 A',
        '透過 docker.sock 叫 daemon 開容器 B',
        '容器 B 以特權掛著主機根目錄啟動',
        '在主機檔案系統寫入後門',
      ],
      explain: '先進到能碰 socket 的容器，才能指揮 daemon；daemon 開好 B 之後，B 才有主機根目錄可寫。每一步都要等上一步完成。',
    },
    {
      type: 'pick',
      prompt: '這份 compose.yaml 裡，哪一行最危險？',
      items: COMPOSE,
      answer: [5],
      explain: '掛 docker.sock 等於把主機 root 交給 ci-runner。它一被攻破，攻擊者就能叫 daemon 開特權容器。改用 BuildKit、Kaniko 或 Buildah 這類不碰主機 daemon 的建置方式。',
    },
  ],
  source: '教材 §21.2、§21.9 坑二（攻擊者的終端示意為教材外補充）',
};
