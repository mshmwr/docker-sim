import type { Section } from '../core/types';

export const securityLoop: Section = {
  id: 'security-loop',
  num: '24-3',
  chapter: 24,
  title: '防 → 偵 → 應 → 修',
  concept: '安全是一個持續轉動的循環，不是一次做完的專案。持續關注＝訂閱公告＋自動掃描＋保持更新。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          label: '轉完一圈，再回到「防」',
          nodes: [
            { text: '防', note: 'ch21–23 築牆' },
            { text: '偵', note: '24-1 執行期偵測' },
            { text: '應', note: '告警、處置' },
            { text: '修', note: '更新、補防線' },
          ],
          links: [{}, {}, {}],
        },
      ],
      note: '防線築好，偵測發現牆被翻過，回應處理掉入侵，修補讓同一招不再得逞，然後回到防。每轉一圈，防線就厚一點。',
    },
    {
      scene: [
        {
          kind: 'flow',
          label: '持續關注的三件事',
          nodes: [
            { text: '訂閱公告', note: 'Docker、GitHub Security Advisories、CVE' },
            { text: 'docker scout', note: '確認自己中了沒' },
            { text: '保持更新', note: '核心、Docker、基底 image', tone: 'good' },
          ],
          links: [{ text: '知道' }, { text: '補起來' }],
        },
      ],
      note: '昨天安全的東西今天可能就有洞。大多數更新都包含安全修補，不更新等於明知有洞卻不補。Dependabot 還會自動幫你開 PR 升級相依套件。',
    },
    {
      scene: [
        {
          kind: 'table',
          label: '第六篇回顧',
          head: ['章', '守哪一層', '主要工具與招式'],
          rows: [
            { cells: ['ch21', '主機與 daemon', 'rootless、最小權限旗標、SSH context'] },
            { cells: ['ch22', 'image 與供應鏈', 'docker scout、小基底、Cosign、digest、SBOM'] },
            { cells: ['ch23', '核心與合規', 'AppArmor / SELinux、seccomp、Docker Bench'] },
            { cells: ['ch24', '偵測與持續關注', 'Falco、Vault、訂閱公告'] },
          ],
        },
      ],
      note: '四章疊成縱深防禦：任何一層單獨看都不完美，但攻擊者要全部打穿才能得逞。',
    },
    {
      scene: [
        {
          kind: 'flow',
          label: '負責任的揭露',
          nodes: [
            { text: '發現漏洞' },
            { text: '私下通報維護團隊', note: 'security email、GitHub Security Advisory', tone: 'focus' },
            { text: '修補版發布' },
            { text: '公開細節', tone: 'good' },
          ],
          links: [{}, { text: '給他們時間修' }, {}],
        },
      ],
      note: '自己發現漏洞，不要立刻公開，那等於把攻擊方法送給壞人。先私下通報，修好了再公開，這是資安社群的職業道德。',
    },
  ],
  questions: [
    {
      type: 'order',
      prompt: '一次事件的經過，依「防 → 偵 → 應 → 修」排出順序：',
      items: [
        '防：所有容器預設 --cap-drop ALL',
        '偵：Falco 告警 web 容器裡出現 shell',
        '應：值班工程師隔離容器、查出入侵途徑',
        '修：升級有漏洞的基底 image 並重新部署',
      ],
      explain: '防線先就位；入侵發生時才有偵測告警；有告警才有人回應處置；查出原因後才知道要修什麼。修完又回到防。',
    },
    {
      type: 'choice',
      prompt: '你自己發現了一個 Docker 的安全漏洞。第一步該做什麼？',
      options: ['馬上發文公開，讓大家提高警覺', '透過官方的安全通報管道私下回報給維護團隊', '先在自己的主機上利用看看能做到什麼'],
      answer: 1,
      explain: '負責任的揭露：先私下通報，讓維護團隊有時間修好、發布修補版，再公開細節。直接公開等於給攻擊者時間差。',
    },
  ],
  source: '教材 §24.4、§24.5、§24.6、§24.7（freenode IRC 等舊社群資訊已刪）',
};
