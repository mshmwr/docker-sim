import type { Section } from '../core/types';

const BENCH = [
  'docker run --rm \\',
  '  --net host --pid host --userns host \\',
  '  --cap-add audit_control \\',
  '  -v /etc:/etc:ro \\',
  '  -v /var/lib:/var/lib:ro \\',
  '  -v /var/run/docker.sock:/var/run/docker.sock:ro \\',
  '  docker/docker-bench-security',
];

export const dockerBenchCis: Section = {
  id: 'docker-bench-cis',
  num: '23-3',
  chapter: 23,
  title: 'Docker Bench 與 CIS：上線前總驗收',
  concept: 'Docker Bench 對照 CIS Docker 基準自動體檢；它揪出的 WARN 幾乎都對應前面學過的招。合規是安全的地板，不是天花板。',
  steps: [
    {
      scene: [
        {
          kind: 'terminal',
          label: '專案 README 現行做法：直接跑腳本',
          lines: [
            { text: '$ git clone https://github.com/docker/docker-bench-security.git' },
            { text: '$ cd docker-bench-security' },
            { text: '$ sudo sh docker-bench-security.sh', tone: 'focus' },
          ],
        },
      ],
      note: 'CIS 是制定各種安全設定基準的非營利組織，CIS Docker 基準把主機、daemon、image、容器的設定逐條列出。Docker Bench 就是照著它自動檢查的腳本。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          label: '示意輸出（節錄）',
          lines: [
            { text: '[PASS] Ensure the container host has been Hardened', tone: 'good' },
            { text: '[INFO] Ensure only trusted users are allowed to control Docker daemon', tone: 'focus' },
            { text: '[WARN] Ensure that a user for the container has been created', tone: 'bad' },
            { text: "[WARN] Ensure that the container's root filesystem is mounted as read only", tone: 'bad' },
            { text: '[WARN] Ensure that the memory usage for containers is limited', tone: 'bad' },
          ],
        },
      ],
      note: 'PASS 是設定良好；INFO 供你檢閱，符合需求就處理；WARN 是該修的風險。',
    },
    {
      scene: [
        {
          kind: 'table',
          head: ['Bench 的 WARN', '對應的招'],
          rows: [
            { cells: ['容器以 root 執行', 'Dockerfile 寫 USER，或 --user（21-4）'] },
            { cells: ['沒限制記憶體、CPU', '-m、--cpus（21-4）'] },
            { cells: ['檔案系統不是唯讀', '--read-only（21-4）'] },
            { cells: ['額外加了危險能力', '--cap-drop=ALL 再只加必要的（21-4）'] },
            { cells: ['容器裡跑 SSH', '不裝 SSH，用 docker exec（3-3）'] },
            { cells: ['daemon 以不安全方式對外', '不開 2375，走 SSH context（21-5）'] },
          ],
        },
      ],
      note: '看到沒？這些 WARN 幾乎都是老朋友。上線前跑一次，把 WARN 處理掉，改完再掃一次。',
    },
    {
      scene: [
        {
          kind: 'file',
          name: '/etc/ssh/sshd_config（節錄）',
          lines: [{ text: 'PermitRootLogin no', tone: 'good', note: '改用一般帳號 + sudo' }],
        },
        {
          kind: 'terminal',
          lines: [
            { text: '$ sudo lynis audit system', note: '體檢主機與作業系統' },
            { text: '  Hardening index : 64', tone: 'dim' },
          ],
        },
      ],
      note: '主機是整個容器世界的地基，也要硬化：禁止 root 直接 SSH 登入、用 sudo 讓每個提權都留紀錄、開自動修補。Lynis 替你查主機，Docker Bench 查 Docker。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: 'Docker Bench 報出「容器以 root 執行」的 WARN。該用哪一招修？',
      options: ['加 --privileged 讓它不再報錯', '在 Dockerfile 寫 USER，或執行時加 --user，改用非 root', '把 Docker Bench 加進 .dockerignore'],
      answer: 1,
      explain: '這個 WARN 對應 21-4 的非 root。--privileged 反而會讓更多項目變成 WARN。',
    },
    {
      type: 'choice',
      prompt: '你的環境通過了 CIS Docker 基準。這代表什麼？',
      options: ['系統已經絕對安全，可以不再檢查', '基本功沒漏掉，但不代表絕對安全', '只代表 Docker 版本是最新的'],
      answer: 1,
      explain: '合規是地板不是天花板：它證明你做了業界公認的基本功，也是對客戶、稽核員的共同語言，但不保證擋得住所有攻擊。',
    },
    {
      type: 'pick',
      prompt: '教材的 Docker Bench 容器版也掛了 docker.sock，跟 21-2 的鐵則矛盾嗎？教材認為哪兩行讓它成為受控的使用？',
      items: BENCH,
      answer: [0, 5],
      explain: 'socket 加了 :ro，而且是 --rm，掃完就丟、不留下一個長期掛著 socket 的容器。這是「知道自己在做什麼」的例外。不過 :ro 只是讓 socket 檔案唯讀，透過它呼叫 API 依然有效，所以只對你信任的體檢工具這麼做。',
    },
  ],
  source:
    '教材 §23.4、§23.6、§23.7、§23.8、§23.9。教材用 docker/docker-bench-security 映像執行，但該映像多年未更新，專案 README 改為 clone 後直接跑 docker-bench-security.sh；輸出示意與「:ro 不會擋 API 呼叫」為教材外補充',
};
