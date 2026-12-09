<template>
  <BambooPanda
    ref="pet"
    label="打开智能助手"
    hint="点击问数 · 拖动位置"
    :visible="!chatOpen"
    :reaction="reaction"
    :message="statusText[reaction]"
    :storage-key="storageKey"
    @activate="openChat"
  />
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import BambooPanda from './BambooPanda.vue';
import { loadSqlbotAssistant } from './load-sqlbot-assistant.js';

const props = defineProps({
  source: { type: String, required: true },
  storageKey: { type: String, default: 'bamboo-panda-sqlbot' },
});

const pet = ref(null);
const chatOpen = ref(false);
const reaction = ref('');
const statusText = {
  busy: '正在连接智能助手…',
  error: '小助手暂时无法连接，请刷新页面重试。',
};

let assistant;
let widget;
let launcher;
let panel;
let widgetObserver;
let panelObserver;
let loadTimeout;
let scriptFailed = false;

function handleScriptError() {
  scriptFailed = true;
  clearTimeout(loadTimeout);
  if (reaction.value === 'busy') reaction.value = 'error';
}

async function syncChatVisibility() {
  const visible = getComputedStyle(panel).display !== 'none';
  if (visible === chatOpen.value) return;

  chatOpen.value = visible;
  await nextTick();
  if (visible) panel.querySelector('iframe')?.focus();
  else pet.value?.focus();
}

function openChat() {
  if (launcher) {
    clearTimeout(loadTimeout);
    reaction.value = '';
    launcher.click();
    return;
  }

  if (!assistant || scriptFailed) {
    reaction.value = 'error';
    return;
  }

  if (reaction.value === 'busy') return;
  reaction.value = 'busy';
  loadTimeout = setTimeout(() => { reaction.value = 'error'; }, 5000);
}

function connectWidget() {
  const root = document.getElementById(`sqlbot-assistant-root-${assistant.id}`);
  const button = root?.querySelector('.sqlbot-assistant-chat-button');
  const chat = root?.querySelector('#sqlbot-assistant-chat-container');
  if (!button || !chat) return;

  widget = root;
  launcher = button;
  panel = chat;
  root.classList.add('bamboo-panda-sqlbot-widget');
  widgetObserver.disconnect();
  panelObserver = new MutationObserver(syncChatVisibility);
  panelObserver.observe(panel, { attributes: true, attributeFilter: ['style', 'class'] });
  syncChatVisibility();
  if (reaction.value === 'busy') openChat();
  else reaction.value = '';
}

onMounted(() => {
  assistant = loadSqlbotAssistant(props.source);
  if (!assistant) return;

  assistant.script.addEventListener('error', handleScriptError);
  widgetObserver = new MutationObserver(connectWidget);
  widgetObserver.observe(document.body, { childList: true });
  connectWidget();
});

onBeforeUnmount(() => {
  clearTimeout(loadTimeout);
  widgetObserver?.disconnect();
  panelObserver?.disconnect();
  widget?.classList.remove('bamboo-panda-sqlbot-widget');
  assistant?.script.removeEventListener('error', handleScriptError);
});

defineExpose({
  playAction(name) { return pet.value?.playAction(name) ?? false; },
});
</script>

<style>
.bamboo-panda-sqlbot-widget :is(.sqlbot-assistant-chat-button, .sqlbot-assistant-mask, .sqlbot-assistant-tips) {
  display: none !important;
}
</style>
