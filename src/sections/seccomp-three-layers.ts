import type { Section } from '../core/types';

export const seccompThreeLayers: Section = {
  id: 'seccomp-three-layers',
  num: '23-2',
  chapter: 23,
  title: 'seccomp 與三層能力管束',
  concept: 'seccomp 限制容器能發出哪些系統呼叫，Docker 預設就開著。capabilities、seccomp、MAC 從三個角度管束容器，疊起來才夠厚。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          label: '容器做的每件事，最後都是對核心的系統呼叫',
          nodes: [{ text: '容器裡的程式' }, { text: 'seccomp', note: '守在 syscall 關口', tone: 'focus' }, { text: '核心執行', tone: 'good' }],
          links: [{ text: 'read、write…' }, { text: '在允許清單上' }],
        },
        {
          kind: 'flow',
          nodes: [{ text: '容器裡的程式' }, { text: 'seccomp', tone: 'focus' }, { text: '核心', tone: 'dim' }],
          links: [{ text: '冷門、危險的 syscall' }, { text: '✗ 拒絕', tone: 'bad' }],
        },
      ],
      note: '核心有三百多種系統呼叫，一般程式只用得到一小部分。很多核心漏洞靠冷門的 syscall 觸發，把用不到的封掉，核心的攻擊面就砍掉一大塊。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: "$ docker info --format '{{.SecurityOptions}}'" },
            { text: '[name=apparmor name=seccomp,profile=builtin name=cgroupns]', tone: 'good' },
            { text: '$ docker run --security-opt seccomp=unconfined myapp', tone: 'bad', note: '拆掉守衛' },
          ],
        },
      ],
      note: 'Docker 預設就套了一份完善的 seccomp 設定檔，什麼都不做就受保護。前提是別用 seccomp=unconfined 關掉它，那跟亂用 --privileged 一樣危險。',
    },
    {
      scene: [
        {
          kind: 'table',
          label: '三層各管一件事',
          head: ['層', '管什麼', '本課在哪'],
          rows: [
            { cells: ['capabilities', '容器能有哪些 root 特權', '21-4 --cap-drop'] },
            { cells: ['seccomp', '能發出哪些系統呼叫', '這一節'] },
            { cells: ['MAC', '能碰哪些檔案、資源，做哪些動作', '23-1'] },
          ],
        },
      ],
      note: '三層從不同角度限制容器。某一層被繞過，還有另外兩層擋著，這就是縱深防禦落在核心層的樣子。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: '$ docker run --rm --cap-drop ALL alpine chown nobody /etc/hosts' },
            { text: "chown: /etc/hosts: Operation not permitted", tone: 'good', note: 'CAP_CHOWN 被收回' },
            { text: '$ docker run --rm alpine mount -t tmpfs none /mnt' },
            { text: 'mount: permission denied (are you root?)', tone: 'good', note: '預設沒有 CAP_SYS_ADMIN' },
          ],
        },
      ],
      note: '容器裡明明是 root，chown 和 mount 卻都失敗：能力被收掉了。mount 這類危險操作，預設的 seccomp 設定檔也會在沒有 CAP_SYS_ADMIN 時擋下，兩層一起守。',
    },
  ],
  questions: [
    {
      type: 'choice',
      prompt: 'Docker 預設的 seccomp 設定檔是開還是關？',
      options: ['預設關閉，要自己寫設定檔才有', '預設開啟，只要不用 seccomp=unconfined 就受保護', '只有 rootless 模式才會開啟'],
      answer: 1,
      explain: 'Docker 對每個容器預設套用內建的 seccomp 設定檔（docker info 看得到 profile=builtin）。需要更嚴時可以提供自訂設定檔，只放行你真正需要的 syscall。',
    },
    {
      type: 'pick',
      prompt: '下列哪些旗標會拆掉一層核心級的防線？（選出全部）',
      items: [
        '--security-opt seccomp=unconfined',
        '--security-opt apparmor=unconfined',
        '--privileged',
        '--cap-drop ALL',
        '--read-only',
        '--security-opt no-new-privileges',
      ],
      answer: [0, 1, 2],
      explain: '前兩個分別關掉 seccomp 和 AppArmor；--privileged 給全部能力，seccomp 和 AppArmor 也不再限制它。後三個都是在收權限，不是拆防線。',
    },
    {
      type: 'choice',
      prompt: '容器加了 --cap-drop ALL，裡面的 root 執行 chown 改檔案擁有者失敗。是哪一層擋下的？',
      options: ['seccomp', 'capabilities：CAP_CHOWN 被收回了', 'MAC'],
      answer: 1,
      explain: '改檔案擁有者需要 CAP_CHOWN 這個能力。--cap-drop ALL 把它收掉，容器裡的 root 就做不到。chown 這個 syscall 本身在 seccomp 的允許清單上。',
    },
  ],
  source: '教材 §23.3（chown、mount 的對應與終端示意為教材外補充；教材只給三層的分工）',
  verify: 'K-Line 練習 ch7 7-B：--cap-drop ALL 之後服務照樣回 200，這個服務不需要任何 capability。',
};
