import type { Section } from '../core/types';

export const macSelinuxApparmor: Section = {
  id: 'mac-selinux-apparmor',
  num: '23-1',
  chapter: 23,
  title: '強制存取控制：連 root 都繞不過',
  concept: '核心是所有容器共同的命門。SELinux、AppArmor 讓管理員訂下全域政策，連容器裡的 root 都得遵守；不要把它關掉。',
  steps: [
    {
      scene: [
        {
          kind: 'table',
          head: ['', 'VM', '容器'],
          rows: [
            { cells: ['比喻', '獨棟透天厝', '同一棟大樓裡的套房'] },
            { cells: ['核心', '各自一個', '全部共用主機的', ], tone: 'focus' },
            { cells: ['核心被打穿', '只影響那一台', '整棟一起垮'], tone: 'bad' },
          ],
        },
      ],
      note: '1-4 說過容器共用主機核心，這帶來輕量，也讓核心成為單點要害：地基裂了，整棟都垮。所以這一章要在核心這一層再加防線。',
    },
    {
      scene: [
        {
          kind: 'table',
          head: ['', '傳統權限（自主）', 'MAC（強制）'],
          rows: [
            { cells: ['誰決定', '檔案擁有者自己', '系統管理員訂全域政策'] },
            { cells: ['root', '可以繞過', '也得遵守'], tone: 'good' },
          ],
        },
      ],
      note: 'MAC 是強制存取控制。就算容器裡的程式是 root，甚至打穿了隔離，政策仍然限制它能碰哪些檔案、做哪些動作。',
    },
    {
      scene: [
        {
          kind: 'table',
          head: ['主機', '用哪一套', 'Docker 怎麼做'],
          rows: [
            { cells: ['apt 系（Ubuntu、Debian）', 'AppArmor', '每個容器自動套 docker-default'] },
            { cells: ['RPM 系（RHEL、Fedora）', 'SELinux', 'daemon 開啟 selinux-enabled 後替容器加標籤'] },
          ],
        },
        {
          kind: 'terminal',
          lines: [
            { text: "$ docker inspect -f '{{.AppArmorProfile}}' web" },
            { text: 'docker-default', tone: 'good' },
          ],
        },
      ],
      note: '好消息是你不必從零寫：主機啟用了 MAC，Docker 就會替容器套上基礎的設定檔。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: '$ getenforce' },
            { text: 'Enforcing', tone: 'good' },
            { text: '# 嫌麻煩，關掉它', tone: 'dim' },
            { text: '$ sudo setenforce 0', tone: 'bad', note: '自己拆掉一道防線' },
          ],
        },
      ],
      note: '很多人裝好系統第一件事就是把 SELinux 關掉。正確做法是保持 enforcing，被擋住時去調整政策。至於緩衝區溢位那類老攻擊，ASLR、NX 等防護現代核心早已內建，保持核心更新就有。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: '容器裡的程式以 root 執行，但 AppArmor 政策禁止它寫 /proc/sys。它寫得進去嗎？',
      options: ['寫得進去，root 可以繞過任何權限', '寫不進去，MAC 政策連 root 都要遵守', '要看那個檔案的擁有者是誰'],
      answer: 1,
      explain: 'MAC 跟傳統權限不同：政策由管理員訂，root 也繞不過。這正是它能在容器被打穿後還擋得住的原因。',
    },
    {
      type: 'choice',
      prompt: '在 Ubuntu 主機上跑 Docker，容器預設受哪一套 MAC 保護？',
      options: ['SELinux', 'AppArmor（docker-default 設定檔）', '都沒有，要自己裝'],
      answer: 1,
      explain: 'apt 系的 Ubuntu、Debian 用 AppArmor，Docker 會自動替容器套 docker-default。SELinux 是 RHEL、Fedora 這類 RPM 系在用的。',
    },
  ],
  source: '教材 §23.1、§23.2、§23.5（docker-default 名稱、selinux-enabled 與終端示意為教材外補充）',
};
