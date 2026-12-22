import type { Section } from '../core/types';

export const rootlessUserns: Section = {
  id: 'rootless-userns',
  num: '21-3',
  chapter: 21,
  title: 'rootless 與 user namespace',
  concept: '讓 daemon 不用 root 跑，容器裡的 root 對映成主機上的一般使用者；最壞情況下，攻擊者逃出來也拿不到主機 root。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          label: '一般模式',
          nodes: [
            { text: '容器裡的 root', note: 'UID 0' },
            { text: '主機上的 root', note: 'UID 0', tone: 'bad' },
          ],
          links: [{ text: '就是同一個', tone: 'bad' }],
        },
      ],
      note: '預設情況下，容器裡的 UID 0 就是主機的 UID 0，只是被 namespace 隔開了。一旦打穿隔離，攻擊者就是主機 root。',
    },
    {
      scene: [
        {
          kind: 'flow',
          label: 'rootless 模式：daemon 由一般使用者 alice 啟動',
          nodes: [
            { text: '容器裡的 root', note: 'UID 0' },
            { text: '主機上的 alice', note: 'UID 1000，沒有特權', tone: 'good' },
          ],
          links: [{ text: 'user namespace 對映' }],
        },
        {
          kind: 'flow',
          label: 'userns-remap：daemon 仍是 root，容器 UID 改對映',
          nodes: [
            { text: '容器裡的 root', note: 'UID 0' },
            { text: '主機 UID 100000', note: '不存在的一般帳號', tone: 'good' },
          ],
          links: [{ text: 'user namespace 對映' }],
        },
      ],
      note: '容器裡的程式自以為是 root，能做它該做的事；但那個「root」逃到主機上什麼都不是。rootless 連 daemon 都不用 root；userns-remap 是折衷，只改容器的對映。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: '$ dockerd-rootless-setuptool.sh install', note: '以一般使用者安裝' },
            { text: '$ docker info --format \'{{.SecurityOptions}}\'' },
            { text: '[name=seccomp,profile=builtin name=rootless name=cgroupns]', tone: 'good' },
          ],
        },
      ],
      note: '裝好之後，docker info 的安全選項裡會出現 rootless，代表這個 daemon 不是 root 在跑。',
    },
    {
      scene: [
        {
          kind: 'table',
          label: 'rootless 的取捨',
          head: ['受限的事', '原因'],
          rows: [
            { cells: ['綁定 1024 以下的埠', '主機預設只讓 root 綁低號埠，要另外設定'] },
            { cells: ['部分網路模式', '網路改由使用者空間的工具轉送'] },
            { cells: ['部分儲存驅動', '需要特權的驅動用不了'] },
          ],
        },
      ],
      note: 'rootless 不是免費午餐，有些靠 root 才能做的事要額外設定。正式環境、多人共用的主機特別值得用；暫時做不到，就先開 userns-remap。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: 'rootless 模式下，攻擊者成功從容器逃到主機。他在主機上是誰？',
      options: ['主機的 root', '啟動 rootless Docker 的那個一般使用者', '什麼都不是，逃不出來'],
      answer: 1,
      explain: 'rootless 的 daemon 由一般使用者啟動，容器裡的 root 對映成那個使用者。攻擊者仍能碰到該使用者的檔案，但拿不到主機 root，天花板被壓低了一大截。',
    },
    {
      type: 'choice',
      prompt: 'userns-remap 和 rootless 最大的差別是？',
      options: [
        'userns-remap 的 daemon 仍以 root 執行，只把容器的 UID 對映到非特權帳號',
        'userns-remap 完全不使用 user namespace',
        'rootless 的容器裡沒有 root',
      ],
      answer: 0,
      explain: '兩者都用 user namespace 讓容器 root 不等於主機 root。差別在 daemon 本身：rootless 連 daemon 都不是 root，userns-remap 的 daemon 還是 root。',
    },
  ],
  source: '教材 §21.4、§2.7（對映的 UID 數值與 docker info 輸出為教材外補充）',
};
