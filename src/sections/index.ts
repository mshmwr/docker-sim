import type { Section } from '../core/types';
import { buildContextDockerignore } from './build-context-dockerignore';
import { buildxMultiplatform } from './buildx-multiplatform';
import { ciGatekeeper } from './ci-gatekeeper';
import { cmdVsEntrypoint } from './cmd-vs-entrypoint';
import { commitExportPrune } from './commit-export-prune';
import { composeDeclarative } from './compose-declarative';
import { composeLifecycle } from './compose-lifecycle';
import { dependsOnHealthcheck } from './depends-on-healthcheck';
import { desktopVsEngine } from './desktop-vs-engine';
import { dockerArchitecture } from './docker-architecture';
import { dockerBenchCis } from './docker-bench-cis';
import { dockerEqualsRoot } from './docker-equals-root';
import { dockerGroupRoot } from './docker-group-root';
import { dockerSockEscape } from './docker-sock-escape';
import { dockerfileInstructions } from './dockerfile-instructions';
import { envOverrideProfiles } from './env-override-profiles';
import { execNotSsh } from './exec-not-ssh';
import { firstContainer } from './first-container';
import { ghostFiles } from './ghost-files';
import { goScratch } from './go-scratch';
import { imageContainerRegistry } from './image-container-registry';
import { imageLayersCow } from './image-layers-cow';
import { installDockerCe } from './install-docker-ce';
import { layerCache } from './layer-cache';
import { leastPrivilegeFlags } from './least-privilege-flags';
import { lifecycleStopKill } from './lifecycle-stop-kill';
import { macSelinuxApparmor } from './mac-selinux-apparmor';
import { measureThenOptimize } from './measure-then-optimize';
import { minimalBaseNoSecrets } from './minimal-base-no-secrets';
import { multiStage } from './multi-stage';
import { networksExposePorts } from './networks-expose-ports';
import { observeContainers } from './observe-containers';
import { privateRegistry } from './private-registry';
import { pushLoginLayers } from './push-login-layers';
import { registryMirrorProxy } from './registry-mirror-proxy';
import { registryPrefix } from './registry-prefix';
import { registryTlsAuth } from './registry-tls-auth';
import { remoteDaemon } from './remote-daemon';
import { reorderLayersRuby } from './reorder-layers-ruby';
import { rootlessUserns } from './rootless-userns';
import { runFlags } from './run-flags';
import { runtimeDetectionFalco } from './runtime-detection-falco';
import { seccompThreeLayers } from './seccomp-three-layers';
import { secretsInjection } from './secrets-injection';
import { securityLoop } from './security-loop';
import { serviceNameDns } from './service-name-dns';
import { signingCosign } from './signing-cosign';
import { supplyChainScout } from './supply-chain-scout';
import { tagsAndDigest } from './tags-and-digest';
import { verifyDigestSbom } from './verify-digest-sbom';
import { vmVsContainer } from './vm-vs-container';
import { whyContainers } from './why-containers';

export const SECTIONS: Section[] = [
  whyContainers,
  imageContainerRegistry,
  imageLayersCow,
  vmVsContainer,
  dockerArchitecture,
  firstContainer,
  desktopVsEngine,
  installDockerCe,
  dockerGroupRoot,
  runFlags,
  observeContainers,
  execNotSsh,
  lifecycleStopKill,
  tagsAndDigest,
  commitExportPrune,
  dockerfileInstructions,
  cmdVsEntrypoint,
  buildContextDockerignore,
  layerCache,
  multiStage,
  buildxMultiplatform,
  measureThenOptimize,
  reorderLayersRuby,
  registryMirrorProxy,
  ghostFiles,
  goScratch,
  composeDeclarative,
  serviceNameDns,
  dependsOnHealthcheck,
  networksExposePorts,
  envOverrideProfiles,
  composeLifecycle,
  registryPrefix,
  pushLoginLayers,
  ciGatekeeper,
  privateRegistry,
  registryTlsAuth,
  dockerEqualsRoot,
  dockerSockEscape,
  rootlessUserns,
  leastPrivilegeFlags,
  remoteDaemon,
  supplyChainScout,
  minimalBaseNoSecrets,
  signingCosign,
  verifyDigestSbom,
  macSelinuxApparmor,
  seccompThreeLayers,
  dockerBenchCis,
  runtimeDetectionFalco,
  secretsInjection,
  securityLoop,
];

export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id);

export const sectionsIn = (chapter: number) => SECTIONS.filter((s) => s.chapter === chapter);
