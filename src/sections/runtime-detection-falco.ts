import type { Section } from '../core/types';

export const runtimeDetectionFalco: Section = {
  id: 'runtime-detection-falco',
  num: '24-1',
  chapter: 24,
  title: '執行期偵測：牆被翻過的那一刻',
  concept: '假設遲早會被攻破。Falco 在核心層監看每個容器的系統呼叫，符合可疑模式就立刻告警。',
  steps: [
    {
      scene: [
        {
          kind: 'table',
          head: ['', '新手的想法', '成熟的想法'],
          rows: [
            { cells: ['心態', '如果被攻破', '當被攻破時'] },
            { cells: ['做法', '把牆築高', '築牆 + 派哨兵巡邏 + 隨時補強'], tone: 'good' },
          ],
        },
      ],
      note: '前三章都是事前築牆。但新漏洞天天冒出來、零時差漏洞還沒人知道、攻擊者也在進化。被攻破不是會不會的問題，是何時。',
    },
    {
      scene: [
        {
          kind: 'flow',
          nodes: [{ text: '容器裡的行為' }, { text: '系統呼叫' }, { text: 'Falco', note: '比對規則', tone: 'focus' }, { text: '🚨 告警', tone: 'bad' }],
          links: [{}, { text: '在核心層看到' }, { text: '符合可疑模式' }],
        },
        {
          kind: 'flow',
          nodes: [{ text: '一般請求' }, { text: 'Falco', tone: 'focus' }, { text: '不出聲', tone: 'good' }],
          links: [{}, { text: '正常' }],
        },
      ],
      note: '又是那條主軸：容器做的每件事都化成系統呼叫。Falco 是 CNCF 的開源專案，在核心層看所有容器的 syscall，對照一組異常行為規則。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          label: 'Falco 告警（示意，節錄）',
          lines: [
            { text: 'Notice A shell was spawned in a container with an attached terminal', tone: 'bad' },
            { text: '  (user=root container_name=web shell=sh parent=runc)' },
            { text: 'Warning Sensitive file opened for reading by non-trusted program', tone: 'bad' },
            { text: '  (file=/etc/shadow container_name=web command=cat /etc/shadow)' },
          ],
        },
      ],
      note: '典型的可疑行為：只該跑網頁服務的容器突然開了 shell、去讀密碼檔、對陌生 IP 發起連線、新增使用者。',
    },
    {
      scene: [
        {
          kind: 'flow',
          nodes: [
            { text: 'Falco 告警' },
            { text: '集中式日誌', note: 'Loki、ELK' },
            { text: 'Alertmanager' },
            { text: '值班工程師手機', tone: 'focus' },
          ],
          links: [{}, { text: '嚴重事件' }, {}],
        },
      ],
      note: '告警要有人看見才有用。把它送進既有的日誌和告警系統，跟效能監控共用同一套基礎建設：看系統呼叫比對效能基線是監控，比對攻擊模式就是資安。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: '下列哪個行為最該觸發 Falco 告警？',
      options: ['nginx 容器每秒處理上百個 HTTP 請求', 'nginx 容器裡突然出現一個互動式 shell', 'nginx 容器寫入自己的 access log'],
      answer: 1,
      explain: '網頁伺服器不需要互動式 shell。它突然出現，很可能是有人打穿了應用程式，正在裡面探索。大量請求和寫 log 都是正常行為。',
    },
    {
      type: 'choice',
      prompt: '只有前三章的防線、沒有執行期偵測。攻擊者已經進到某個容器裡潛伏好幾個月，你會發現嗎？',
      options: ['會，cap-drop 和 seccomp 會主動通知你', '很可能不會：那些是擋人的牆，不是會發告警的哨兵', '會，docker ps 會顯示異常'],
      answer: 1,
      explain: '最小權限、seccomp、MAC 讓攻擊者能做的事變少，但不負責告訴你有人在裡面。發現入侵要靠執行期偵測和監控。',
    },
  ],
  source: '教材 §24.1、§24.2、§24.4（Falco 告警文字與欄位為教材外補充）',
};
