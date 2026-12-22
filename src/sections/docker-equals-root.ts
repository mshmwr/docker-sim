import type { Section } from '../core/types';

export const dockerEqualsRoot: Section = {
  id: 'docker-equals-root',
  num: '21-1',
  chapter: 21,
  title: '能下 docker 指令 ≈ 主機 root',
  concept: 'dockerd 以 root 身分執行；誰能叫它做事，誰就能讀寫整台主機。所以能下 docker 指令的人，要當系統管理員看待。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          nodes: [
            { text: '能下 docker 指令的人' },
            { text: 'dockerd', note: '以 root 身分執行', tone: 'bad' },
            { text: '新容器', note: '-v /:/host', tone: 'bad' },
            { text: '主機的 /etc/shadow', tone: 'bad' },
          ],
          links: [{ text: '下指令' }, { text: '照辦' }, { text: '讀寫' }],
        },
      ],
      note: '整個第六篇的地基就一句話：daemon 是 root。它會照指令把主機任何目錄掛進容器，所以能指揮它的人，就能透過容器碰到主機的每一個檔案。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: '$ id' },
            { text: 'uid=1000(alice) groups=1000(alice),999(docker)', tone: 'focus', note: '不是 root，但在 docker 群組' },
            { text: '$ cat /etc/shadow' },
            { text: 'cat: /etc/shadow: Permission denied', tone: 'good' },
            { text: '$ docker run --rm -v /:/host alpine cat /host/etc/shadow' },
            { text: 'root:$6$Xq…:19800:0:99999:7:::', tone: 'bad' },
          ],
        },
      ],
      note: '直接讀密碼檔被擋下，換成叫 dockerd 開個容器去讀，一行就拿到了。容器裡的程式是 root，掛進來的又是主機的根目錄。',
    },
    {
      scene: [
        {
          kind: 'table',
          label: '能下 docker 指令，就能做到',
          head: ['做法', '結果'],
          rows: [
            { cells: ['-v /:/host 掛主機根目錄', '讀寫主機所有檔案'], tone: 'bad' },
            { cells: ['--privileged 開特權容器', '拿到近乎主機的權限'], tone: 'bad' },
            { cells: ['docker exec / inspect 別人的容器', '挖出環境變數裡的密碼與憑證'], tone: 'bad' },
          ],
        },
      ],
      note: '這就是 2-3 那個「加進 docker 群組免 sudo」的真實代價：群組成員要當系統管理員看待，不隨便加人，名單定期檢查。',
    },
    {
      scene: [
        {
          kind: 'flow',
          label: '縱深防禦：第六篇的四層',
          nodes: [
            { text: 'ch21 主機與 daemon' },
            { text: 'ch22 image 與供應鏈' },
            { text: 'ch23 核心與合規' },
            { text: 'ch24 偵測與持續關注' },
          ],
          links: [{ text: '再擋' }, { text: '再擋' }, { text: '再擋' }],
        },
      ],
      note: '沒有一層防線是完美的：基底 image 會有漏洞、程式會有 bug、設定會漏。縱深防禦就是假設每一層都可能失守，攻擊者要全部打穿才得逞。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: '為什麼 docker 群組的成員要當系統管理員看待？',
      options: [
        '因為他們可以刪掉別人的 image，造成服務中斷',
        '因為他們能透過以 root 執行的 dockerd，讀寫整台主機',
        '因為 docker 群組預設也在 sudo 群組裡',
      ],
      answer: 1,
      explain: '群組成員能指揮 root 身分的 dockerd，例如 docker run -v /:/host 就能讀寫主機任何檔案。刪 image 只是其中最輕微的一種。docker 群組和 sudo 群組沒有關係。',
    },
    {
      type: 'choice',
      prompt: '縱深防禦（defense in depth）的前提假設是什麼？',
      options: [
        '只要最外層設得夠嚴，裡面就不必設防',
        '每一層都可能被突破，所以要多層疊起來',
        '攻擊一定從網路進來，所以只要守網路',
      ],
      answer: 1,
      explain: '任何單一防線都可能失守。多層疊起來，突破一層還有下一層擋著，攻擊者要全部打穿才能得逞。',
    },
  ],
  source: '教材 §21.1（/etc/shadow 的終端示意為教材外補充）',
};
