import type { Section } from '../core/types';

const RISKY = [
  'docker run -d --name api \\',
  '  --read-only --tmpfs /tmp \\',
  '  --privileged \\',
  '  --security-opt no-new-privileges \\',
  '  --memory 512m --cpus 1.0 \\',
  '  myapp',
];

export const leastPrivilegeFlags: Section = {
  id: 'least-privilege-flags',
  num: '21-4',
  chapter: 21,
  title: '最小權限的一組旗標',
  concept: '預設全部鎖死，只為真正需要的地方開最小的洞：唯讀、砍光能力、禁止提權、非 root、限制行程數與資源。',
  steps: [
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: '$ docker run -d --name safe \\' },
            { text: '    --read-only \\', tone: 'focus' },
            { text: '    --cap-drop=ALL \\', tone: 'focus' },
            { text: '    --security-opt no-new-privileges \\', tone: 'focus' },
            { text: '    --user 1000:1000 \\', tone: 'focus' },
            { text: '    --pids-limit 200 \\', tone: 'focus' },
            { text: '    --memory 512m --cpus 1.0 \\', tone: 'focus' },
            { text: '    myapp' },
          ],
        },
      ],
      note: '這一整組就是最小權限原則：只給剛好夠用的。萬一容器被攻破，攻擊者進到的是一個唯讀、非 root、不能提權、能力被砍光、資源被綁死的牢籠。',
    },
    {
      scene: [
        {
          kind: 'table',
          head: ['旗標', '擋下什麼'],
          rows: [
            { cells: ['--read-only', '改檔案、種後門'] },
            { cells: ['--cap-drop=ALL', 'root 被切成一塊塊的能力，全部收回'] },
            { cells: ['--security-opt no-new-privileges', '靠 setuid 程式提權'] },
            { cells: ['--user 1000:1000', '容器裡的程式不是 root'] },
            { cells: ['--pids-limit 200', 'fork 炸彈把行程名額吃光'] },
            { cells: ['--memory / --cpus', '一個容器吃垮整台主機'] },
          ],
        },
      ],
      note: '真的需要某個能力，再用 --cap-add 只加回那一個。另外千萬別用 --privileged：它把隔離整個拆掉，是最危險的旗標。',
    },
    {
      scene: [
        {
          kind: 'flow',
          label: '--read-only --tmpfs /tmp',
          nodes: [
            { text: '容器檔案系統', note: '全部唯讀', tone: 'good' },
            { text: '/tmp', note: 'tmpfs：記憶體裡的可寫區', tone: 'focus' },
          ],
          links: [{ text: '只開這個洞' }],
        },
      ],
      note: '程式總有地方要寫，例如暫存檔或 pid 檔。不要因此放棄 --read-only，而是用 --tmpfs 或 volume 只把那個目錄開成可寫。',
    },
    {
      scene: [
        {
          kind: 'table',
          label: '1-4 學過的兩個機制，本來就是防線',
          head: ['機制', '功能面', '安全面'],
          rows: [
            { cells: ['namespaces', '每個容器有自己的視野', '被攻破的容器看不到、碰不到鄰居'] },
            { cells: ['cgroups', '限制記憶體、CPU', '失控或惡意的容器吃不垮主機'] },
          ],
        },
      ],
      note: '--pids-limit、--memory、--cpus 都是 cgroups。但所有容器共用同一個核心，隔離不像 VM 那麼牢，所以才要用最小權限先把破壞力壓低。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: "$ docker inspect -f '{{.HostConfig.ReadonlyRootfs}}' safe" },
            { text: 'true', tone: 'good' },
            { text: "$ docker inspect -f '{{.Config.User}}' safe" },
            { text: '1000:1000', tone: 'good' },
          ],
        },
      ],
      note: '跑完用 inspect 確認設定真的生效。把這組旗標養成每個容器的預設習慣。',
    },
  ],
  questions: [
    {
      type: 'pick',
      prompt: '這行 docker run 裡，哪一個旗標會把隔離整個拆掉？',
      items: RISKY,
      answer: [2],
      explain: '--privileged 給容器近乎主機的全部權限，前後那些唯讀、禁止提權、限資源的旗標都被它抵消。真有特殊需求，用 --cap-add 或 --device 精準地開。',
    },
    {
      type: 'choice',
      prompt: '容器加了 --read-only，但沒有任何 --tmpfs 或 volume。程式啟動時要寫 /tmp/cache.db，會怎樣？',
      options: ['Docker 會自動把 /tmp 開成可寫', '寫入失敗，出現 Read-only file system 錯誤', '寫進可寫層，只是重啟後消失'],
      answer: 1,
      explain: '--read-only 讓整個容器檔案系統唯讀，連可寫層也不能寫。需要寫的目錄要自己用 --tmpfs /tmp 或 volume 開出來。',
    },
    {
      type: 'choice',
      prompt: 'K-Line 的 image 目前沒有寫 USER。執行 docker run --rm kline-lab:v1 id 會看到什麼？',
      options: ['uid=1000(app)', 'uid=0(root) gid=0(root)', 'id: permission denied'],
      answer: 1,
      explain: 'Dockerfile 沒寫 USER，也沒有加 --user，容器裡的程式預設就是 root。這正是這一節要收掉的權限。',
    },
  ],
  source:
    '教材 §21.3、§21.5、§21.8。教材 §21.8 讓官方 nginx:alpine 以 --user 1000:1000 跑並 --cap-add NET_BIND_SERVICE，但非 root 程式不會因 --cap-add 取得有效能力；Docker 20.10 起容器內的非 root 也能綁低號埠，官方 nginx 映像以非 root 執行還常因目錄權限失敗。本節改用 myapp 示範，不加 NET_BIND_SERVICE（教材外補充）',
  verify: 'K-Line 練習 ch7 7-A 用 id 看到 root；7-B 加上 --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges，服務照樣回 200。',
};
