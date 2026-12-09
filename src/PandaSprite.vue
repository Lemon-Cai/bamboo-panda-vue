<template>
  <span
    :key="replay"
    class="panda-sprite"
    :data-action="action"
    :style="{ '--carry-tilt': `${tilt}deg` }"
    aria-hidden="true"
  >
    <span class="panda-rest"></span>
    <span class="panda-pose"></span>
  </span>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { actionDurations, PANDA_ACTIONS } from './actions.js';

const props = defineProps({
  visible: Boolean,
  dragging: Boolean,
  paused: Boolean,
  reaction: { type: String, default: '' },
  tilt: { type: Number, default: 0 },
});

const idleActions = [
  ['blink', 2600],
  ['chew', 4200],
  ['sniff', 4600],
  ['look', 5300],
  ['peek', 4500],
  ['nap', 7200],
  ['stretch', 900],
  ['hop', 5300],
];
const action = ref('idle');
const replay = ref(0);
const reducedMotion = ref(false);
const pageHidden = ref(true);
let motionPreference;
let timer;
let idleStep = 0;

function play(name) {
  clearTimeout(timer);
  if (action.value === name) replay.value += 1;
  action.value = name;
  timer = setTimeout(() => {
    action.value = 'idle';
    scheduleIdle();
  }, actionDurations[name]);
}

function scheduleIdle() {
  const [name, delay] = idleActions[idleStep];
  timer = setTimeout(() => {
    idleStep = (idleStep + 1) % idleActions.length;
    play(name);
  }, delay);
}

function playAction(name) {
  if (!Object.hasOwn(PANDA_ACTIONS, name) || !props.visible || props.paused ||
      props.dragging || reducedMotion.value || pageHidden.value || props.reaction === 'busy') return false;
  play(name);
  return true;
}

function greet() {
  if (action.value === 'idle') playAction('wave');
}

function updateVisibility() { pageHidden.value = document.hidden; }
function updateMotion(event) { reducedMotion.value = event.matches; }

watch(
  [() => props.visible, () => props.dragging, () => props.paused, () => props.reaction, reducedMotion, pageHidden],
  ([visible, carrying, paused, reaction, reduced, hidden], [wasVisible, wasCarrying, , lastReaction, , wasHidden] = []) => {
    clearTimeout(timer);
    action.value = 'idle';
    if (!visible || paused || reduced || hidden) return;

    if (carrying) action.value = 'carry';
    else if (reaction === 'busy') action.value = 'waiting';
    else if (wasCarrying) play('land');
    else if (reaction === 'error' && lastReaction !== reaction) play('shake');
    else if (reaction === 'success' && lastReaction !== reaction) play('cheer');
    else if (!wasVisible || wasHidden) play('wave');
    else scheduleIdle();
  },
);

onMounted(() => {
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  updateMotion(motionPreference);
  updateVisibility();
  motionPreference.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateVisibility);
});
onBeforeUnmount(() => {
  clearTimeout(timer);
  motionPreference?.removeEventListener('change', updateMotion);
  if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', updateVisibility);
});

defineExpose({ greet, playAction });
</script>

<style scoped>
.panda-sprite {
  display: grid;
  inline-size: 100%;
  block-size: 100%;
  pointer-events: none;
  transform-origin: 50% 93%;
  filter: drop-shadow(0 4px 5px var(--bamboo-panda-shadow, rgb(12 32 26 / .35)));
}

.panda-rest,
.panda-pose {
  grid-area: 1 / 1;
  background-repeat: no-repeat;
}

.panda-rest { background: url('./assets/panda-pet.webp') center / contain no-repeat; }
.panda-pose {
  visibility: hidden;
  background-image: url('./assets/panda-poses.webp');
  background-size: 200% 200%;
}

:is([data-action='blink'], [data-action='wave'], [data-action='carry'], [data-action='nap'],
    [data-action='stretch'], [data-action='sniff'], [data-action='cheer'], [data-action='peek']) > .panda-rest {
  visibility: hidden;
}
:is([data-action='blink'], [data-action='wave'], [data-action='carry'], [data-action='nap'],
    [data-action='stretch'], [data-action='sniff'], [data-action='cheer'], [data-action='peek']) > .panda-pose {
  visibility: visible;
}

:is([data-action='stretch'], [data-action='sniff'], [data-action='cheer'], [data-action='peek']) > .panda-pose {
  background-image: url('./assets/panda-expressions.webp');
}

:is([data-action='blink'], [data-action='stretch']) > .panda-pose { background-position: 0 0; }
:is([data-action='wave'], [data-action='carry'], [data-action='sniff']) > .panda-pose { background-position: 100% 0; }
[data-action='cheer'] > .panda-pose { background-position: 0 100%; }
:is([data-action='nap'], [data-action='peek']) > .panda-pose { background-position: 100% 100%; }

[data-action='wave'] { animation: panda-wave 1100ms ease-out; }
[data-action='carry'] { transform: translateY(-5px) rotate(var(--carry-tilt)) scale(1.05); }
[data-action='land'] { animation: panda-land 620ms ease-out; }
[data-action='shake'] { animation: panda-shake 680ms ease-in-out; }
[data-action='look'] { animation: panda-look 1900ms ease-in-out; }
[data-action='nap'] { animation: panda-nap 2500ms ease-in-out 2; }
[data-action='stretch'] { animation: panda-stretch 1750ms ease-in-out; }
[data-action='sniff'] { animation: panda-sniff 1750ms ease-in-out; }
[data-action='cheer'] { animation: panda-cheer 1600ms ease-out; }
[data-action='peek'] { animation: panda-peek 1850ms ease-in-out; }
[data-action='hop'] { animation: panda-hop 1100ms ease-in-out; }
[data-action='waiting'] { animation: panda-look 1100ms ease-in-out infinite; }

[data-action='chew'] > .panda-rest { animation: panda-bite-base 480ms steps(1, end) 3; }
[data-action='chew'] > .panda-pose {
  background-position: 0 100%;
  animation: panda-bite-pose 480ms steps(1, end) 3;
}

@keyframes panda-wave {
  0%, 100% { transform: none; }
  20% { transform: translateY(-8px) rotate(-7deg) scale(1.06); }
  42%, 73% { transform: translateY(-2px) rotate(5deg); }
  57% { transform: translateY(-3px) rotate(-4deg); }
}

@keyframes panda-land {
  0% { transform: translateY(-5px); }
  29% { transform: scale(1.12, .88); }
  56% { transform: translateY(-7px) scale(.96, 1.05); }
  78% { transform: scale(1.03, .98); }
  100% { transform: none; }
}

@keyframes panda-shake {
  0%, 100% { transform: none; }
  20%, 60% { transform: translateX(-4px) rotate(-5deg); }
  40%, 80% { transform: translateX(4px) rotate(5deg); }
}

@keyframes panda-look {
  0%, 100% { transform: none; }
  45% { transform: translateY(-3px) rotate(-5deg) scale(.98, 1.07); }
  72% { transform: rotate(3deg) scale(1.02, .99); }
}

@keyframes panda-nap {
  0%, 100% { transform: scale(1.02, .99); }
  52% { transform: scale(.99, 1.045); }
}

@keyframes panda-stretch {
  0%, 100% { transform: none; }
  18% { transform: scale(1.04, .96); }
  48%, 68% { transform: scale(.93, 1.1) rotate(-6deg); }
}

@keyframes panda-sniff {
  0%, 100% { transform: none; }
  30%, 55% { transform: rotate(7deg) translateY(-3px); }
  43%, 70% { transform: rotate(2deg) translateY(1px); }
}

@keyframes panda-cheer {
  0%, 100% { transform: none; }
  13%, 48% { transform: scale(1.08, .92); }
  30% { transform: translateY(-17px) rotate(-9deg) scale(.96, 1.07); }
  64% { transform: translateY(-10px) rotate(8deg); }
  83% { transform: rotate(-3deg); }
}

@keyframes panda-peek {
  0%, 100% { transform: none; }
  25% { transform: translateY(2px) scale(.93, .95) rotate(-9deg); }
  57%, 72% { transform: translateY(-3px) rotate(9deg) scale(1.04); }
}

@keyframes panda-hop {
  0%, 100% { transform: none; }
  15%, 73% { transform: scale(1.10, .88); }
  42% { transform: translateY(-18px) scale(.94, 1.06); }
  86% { transform: translateY(-4px); }
}

@keyframes panda-bite-base {
  0% { visibility: visible; }
  42% { visibility: hidden; }
}

@keyframes panda-bite-pose {
  0% { visibility: hidden; }
  42% { visibility: visible; }
}

@media (prefers-reduced-motion: reduce) {
  .panda-sprite, .panda-pose, .panda-rest { animation: none !important; transform: none; }
  .panda-sprite > .panda-pose { visibility: hidden; }
  .panda-sprite > .panda-rest { visibility: visible; }
}
</style>
