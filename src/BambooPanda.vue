<template>
  <Teleport to="body">
    <button
      v-if="placing"
      ref="placement"
      class="pet-placement"
      type="button"
      aria-label="选择宠物位置，按 Esc 取消"
      @click="placePet"
      @keydown.esc.stop="cancelPlacement"
    ></button>
    <div
      v-show="visible"
      class="bamboo-panda"
      :class="{ 'is-positioned': positionStyle, 'is-dragging': dragging, 'near-left': nearLeft, 'near-top': nearTop }"
      :style="positionStyle"
      @focusout="dismissOptions"
      @keydown.esc="escapeOptions"
    >
      <div role="status">
        <p v-if="placing || message" class="pet-message">
          {{ placing ? '点击页面放置熊猫，按 Esc 取消。' : message }}
        </p>
      </div>
      <button
        ref="pet"
        class="pet-button"
        type="button"
        :aria-label="label"
        :aria-describedby="`${id}-instructions`"
        :aria-busy="reaction === 'busy'"
        @pointerdown="startDrag"
        @pointermove="moveDrag"
        @pointerup="endDrag"
        @pointercancel="endDrag"
        @lostpointercapture="endDrag"
        @pointerenter="greetPet"
        @keydown="moveByKey"
        @contextmenu.prevent="showOptions"
        @click="activatePet"
      >
        <PandaSprite ref="panda" :visible="visible" :dragging="dragging" :paused="paused" :reaction="reaction" :tilt="tilt" />
      </button>
      <span :id="`${id}-instructions`" class="pet-instructions">按方向键移动，按 Home 回到右下角。</span>
      <span v-if="hint && !message && !optionsOpen && !placing && !dragging" class="pet-label" aria-hidden="true">{{ hint }}</span>
      <button
        ref="optionsButton"
        class="pet-options-button"
        type="button"
        aria-label="宠物设置"
        :aria-controls="optionsOpen ? `${id}-options` : undefined"
        :aria-expanded="optionsOpen"
        @click="optionsOpen ? closeOptions() : showOptions()"
      ><span aria-hidden="true">⋯</span></button>
      <div v-if="optionsOpen" :id="`${id}-options`" class="pet-options">
        <button ref="placeButton" type="button" @click="startPlacement">点选位置</button>
        <button type="button" @click="toggleMotion">{{ paused ? '开启动作' : '暂停动作' }}</button>
        <button type="button" @click="resetPet">回到右下角</button>
        <button type="button" :aria-expanded="actionsOpen" :disabled="paused || reaction === 'busy'" @click="actionsOpen = !actionsOpen">
          预览动作
        </button>
        <div v-if="actionsOpen" class="pet-actions">
          <button v-for="(title, action) in PANDA_ACTIONS" :key="action" type="button" @click="previewAction(action)">
            {{ title }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { nextTick, onMounted, ref, useId, watch } from 'vue';
import PandaSprite from './PandaSprite.vue';
import { PANDA_ACTIONS } from './actions.js';
import { usePetPosition } from './use-pet-position.js';

const props = defineProps({
  visible: { type: Boolean, default: true },
  label: { type: String, default: '与熊猫互动' },
  hint: { type: String, default: '点击互动 · 拖动位置' },
  message: { type: String, default: '' },
  reaction: { type: String, default: '' },
  storageKey: { type: String, default: 'bamboo-panda' },
});
const emit = defineEmits(['activate']);
const id = useId();
const pet = ref(null);
const panda = ref(null);
const optionsButton = ref(null);
const placeButton = ref(null);
const placement = ref(null);
const optionsOpen = ref(false);
const actionsOpen = ref(false);
const placing = ref(false);
const paused = ref(false);
const motionKey = `${props.storageKey}-motion-paused`;

const {
  dragging, tilt, nearLeft, nearTop, positionStyle,
  startDrag, moveDrag, endDrag, wasDragClick, moveByKey, resetPosition, placeAt, reflowPet,
} = usePetPosition(pet, `${props.storageKey}-position`);

function greetPet(event) {
  if (event.pointerType !== 'touch') panda.value?.greet();
}

function activatePet(event) {
  if (wasDragClick(event)) return;
  optionsOpen.value = false;
  placing.value = false;
  panda.value?.playAction('wave');
  emit('activate', event);
}

async function showOptions() {
  placing.value = false;
  actionsOpen.value = false;
  optionsOpen.value = true;
  await nextTick();
  placeButton.value?.focus({ preventScroll: true });
}

function dismissOptions(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) optionsOpen.value = false;
}

function closeOptions() {
  optionsOpen.value = false;
  optionsButton.value?.focus({ preventScroll: true });
}

function escapeOptions(event) {
  if (!optionsOpen.value) return;
  event.stopPropagation();
  closeOptions();
}

async function startPlacement() {
  optionsOpen.value = false;
  placing.value = true;
  await nextTick();
  placement.value?.focus({ preventScroll: true });
}

function focus() {
  pet.value?.focus({ preventScroll: true });
}

function cancelPlacement() {
  placing.value = false;
  focus();
}

function placePet(event) {
  if (event.detail > 0) placeAt(event);
  cancelPlacement();
}

function toggleMotion() {
  paused.value = !paused.value;
  try { window.localStorage.setItem(motionKey, String(paused.value)); }
  catch { /* Motion still changes for this page. */ }
  closeOptions();
}

function resetPet() {
  resetPosition();
  closeOptions();
}

function playAction(name) {
  return panda.value?.playAction(name) ?? false;
}

function previewAction(name) {
  closeOptions();
  playAction(name);
}

watch(() => props.visible, (visible) => {
  if (visible) reflowPet();
  else {
    placing.value = false;
    optionsOpen.value = false;
  }
}, { flush: 'post' });

onMounted(() => {
  try { paused.value = window.localStorage.getItem(motionKey) === 'true'; }
  catch { /* Storage may be inaccessible. */ }
});

defineExpose({ focus, playAction });
</script>

<style scoped>
.bamboo-panda {
  position: fixed;
  inset-inline-end: max(16px, env(safe-area-inset-right));
  inset-block-end: max(16px, env(safe-area-inset-bottom));
  z-index: var(--bamboo-panda-z-index, 1200);
}

.bamboo-panda.is-positioned {
  inset: 0 auto auto 0;
  transform: translate3d(var(--pet-x), var(--pet-y), 0);
}

.pet-button {
  position: relative;
  display: grid;
  place-items: center;
  inline-size: var(--bamboo-panda-size, 80px);
  block-size: var(--bamboo-panda-size, 80px);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.is-dragging { will-change: transform; }
.is-dragging .pet-button { cursor: grabbing; }

.pet-button:focus-visible, .pet-options-button:focus-visible, .pet-options button:focus-visible {
  outline: 2px solid var(--bamboo-panda-focus, #34af81);
  outline-offset: 3px;
}

.pet-instructions {
  position: absolute;
  clip-path: inset(50%);
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  white-space: nowrap;
}

.pet-label,
.pet-message,
.pet-options {
  position: absolute;
  inset-inline-end: 0;
  inset-block-end: calc(100% + 6px);
  margin: 0;
  padding: 7px 11px;
  border: 1px solid var(--bamboo-panda-border, #cadbd3);
  border-radius: 10px;
  background: var(--bamboo-panda-panel, #f9fdfb);
  color: var(--bamboo-panda-muted, #4b6257);
  font-size: 13px;
  line-height: 1.5;
  inline-size: max-content;
}

.pet-label {
  opacity: 0;
  pointer-events: none;
}

.pet-button:is(:hover, :focus-visible) ~ .pet-label { opacity: 1; }
.pet-message { max-inline-size: min(230px, calc(50vw + 20px)); }

.near-left :is(.pet-label, .pet-message, .pet-options) {
  inset-inline-start: 0;
  inset-inline-end: auto;
}

.near-top :is(.pet-label, .pet-message, .pet-options) {
  inset-block-start: calc(100% + 6px);
  inset-block-end: auto;
}

.pet-options-button {
  position: absolute;
  inset-inline-end: calc(100% - 5px);
  inset-block-end: 0;
  display: grid;
  place-items: center;
  inline-size: 44px;
  block-size: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  opacity: 0;
  pointer-events: none;
  background: transparent;
  color: var(--bamboo-panda-ink, #21382c);
  cursor: pointer;
}

.pet-options-button span {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  font: 700 18px/1 system-ui, sans-serif;
  inline-size: 26px;
  block-size: 26px;
  border: 1px solid var(--bamboo-panda-border, #cadbd3);
  border-radius: 50%;
  background: var(--bamboo-panda-panel, #f9fdfb);
}

.near-left .pet-options-button {
  inset-inline-start: calc(100% - 5px);
  inset-inline-end: auto;
}

.bamboo-panda:not(.is-dragging):is(:hover, :focus-within) .pet-options-button {
  opacity: 1;
  pointer-events: auto;
}

.pet-options {
  inset-inline-end: 0;
  display: grid;
  max-block-size: max(72px, calc(50dvh - 60px));
  padding: 4px;
  overflow-y: auto;
  overscroll-behavior: contain;
  box-shadow: 0 7px 18px var(--bamboo-panda-shadow, rgb(12 32 26 / .24));
}

.pet-options button {
  min-block-size: 44px;
  padding: 0 11px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--bamboo-panda-ink, #21382c);
  text-align: start;
  cursor: pointer;
}

.pet-options button:disabled { opacity: .55; cursor: default; }

.pet-actions {
  display: grid;
  grid-template-columns: repeat(2, max-content);
  padding-block-start: 4px;
  border-block-start: 1px solid var(--bamboo-panda-border, #cadbd3);
}

.pet-options button:hover:enabled { background: var(--bamboo-panda-hover, #e5f2eb); }

.pet-placement {
  position: fixed;
  inset: 0;
  z-index: calc(var(--bamboo-panda-z-index, 1200) - 1);
  inline-size: 100%;
  block-size: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: crosshair;
}

@media (max-width: 768px) {
  .pet-button {
    inline-size: var(--bamboo-panda-size, 64px);
    block-size: var(--bamboo-panda-size, 64px);
  }
}

@media (hover: none) {
  .bamboo-panda:not(.is-dragging) .pet-options-button { opacity: 1; pointer-events: auto; }
}
</style>
