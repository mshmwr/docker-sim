import type { Section } from '../core/types';

const DEPLOY = [
  'apiVersion: apps/v1',
  'kind: Deployment',
  'spec:',
  '  template:',
  '    spec:',
  '      containers:',
  '        - name: web',
  '          image: registry.example.com/myapp:1.0',
  '          ports: [{ containerPort: 8000 }]',
];

export const verifyDigestSbom: Section = {
  id: 'verify-digest-sbom',
  num: '22-4',
  chapter: 22,
  title: '部署時驗章、釘 digest、SBOM',
  concept: '光簽不驗，等於沒簽。部署前由 admission controller 驗章；用 digest 釘住確切內容；SBOM 讓你知道 image 裡裝了什麼。',
  steps: [
    {
      scene: [
        {
          kind: 'flow',
          nodes: [
            { text: '部署請求' },
            { text: 'admission controller', note: 'Kyverno、Sigstore Policy Controller', tone: 'focus' },
            { text: '排上去跑', tone: 'good' },
          ],
          links: [{}, { text: '簽章驗證通過' }],
        },
        {
          kind: 'flow',
          nodes: [{ text: '部署請求', note: '沒簽或簽錯' }, { text: 'admission controller', tone: 'focus' }, { text: '進不了叢集', tone: 'bad' }],
          links: [{}, { text: '✗ 擋下', tone: 'bad' }],
        },
      ],
      note: '在 Kubernetes 裡，admission controller 是部署前的關卡：只跑經過信任身分簽章的 image。發布端蓋章、部署端驗章，兩端配套才是完整的防掉包。',
    },
    {
      scene: [
        {
          kind: 'file',
          name: 'deployment.yaml（節錄）',
          lines: [
            { text: 'image: registry.example.com/myapp:1.0', tone: 'bad', note: '標籤可變' },
            { text: 'image: registry.example.com/myapp@sha256:4f2a…', tone: 'good', note: '指定確切內容' },
          ],
        },
      ],
      note: '3-5 學過：標籤能被覆蓋成別的內容，digest 不行。正式環境用 digest 指定，跑的永遠是驗證過的那一份。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          label: '示意輸出（節錄）',
          lines: [
            { text: '$ docker scout sbom --format list myapp:1.0' },
            { text: '  Name                 Version   Type' },
            { text: '  log4j-core           2.14.1    maven', tone: 'bad', note: 'Log4Shell 的受影響版本' },
            { text: '  openssl              3.0.13    deb' },
          ],
        },
      ],
      note: 'SBOM（軟體物料清單）就像食品的成分標示。哪天爆出某個函式庫的重大漏洞，例如當年的 Log4Shell，查 SBOM 就立刻知道哪些 image 中招，不必一個個翻。',
    },
    {
      scene: [
        {
          kind: 'terminal',
          lines: [
            { text: '$ docker buildx build --sbom=true --provenance=mode=max \\', tone: 'focus' },
            { text: '    -t registry.example.com/myapp:1.0 --push .' },
          ],
        },
        {
          kind: 'table',
          head: ['附加資訊', '回答的問題'],
          rows: [
            { cells: ['SBOM', '裡面裝了哪些套件、哪些版本'] },
            { cells: ['provenance', '由哪個 CI、哪份原始碼、哪個 commit 建的'] },
          ],
        },
      ],
      note: 'build 時就能把 SBOM 和來源證明（provenance）附在 image 上一起推。SLSA 框架規範這套「建置過程可驗證」的等級，讓供應鏈從相信結果進化到驗證過程。',
    },
  ],
  questions: [
    {
      type: 'order',
      prompt: '用 Cosign 簽章時，從建置到上線的順序是：',
      items: ['build image', '掃描漏洞', 'push 到 registry', '對 registry 上的 digest 簽章', 'admission controller 驗章', '在叢集裡執行'],
      explain: '掃描通過才推；Cosign 是對 registry 裡那份 image 的 digest 簽，簽章也存在同一個 registry，所以先 push 再簽。部署時先驗章，通過才跑。',
    },
    {
      type: 'pick',
      prompt: '這份正式環境的 Deployment 裡，哪一行讓跑起來的 image 最容易被悄悄換掉？',
      items: DEPLOY,
      answer: [7],
      explain: 'myapp:1.0 是可變的標籤，registry 上的內容被覆蓋，下次拉到的就是別的東西。改成 myapp@sha256:… 釘住確切內容，再加上驗章。',
    },
  ],
  source: '教材 §22.7、§22.8（docker scout sbom 指令、buildx 的 --sbom / --provenance 旗標為教材外補充）',
};
