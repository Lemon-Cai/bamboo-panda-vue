import { createApp, h, nextTick, ref } from 'vue';
import { BambooPanda, PANDA_ACTIONS } from '../src/index.js';

createApp({
  setup() {
    const pet = ref(null);
    const reaction = ref('');
    const statusText = { busy: '处理中…', success: '已完成', error: '处理失败' };

    async function playAction(action) {
      reaction.value = '';
      await nextTick();
      pet.value.playAction(action);
    }

    return () => h('main', [
      h('h1', 'Bamboo Panda Vue'),
      h('p', '拖动熊猫选择位置，点击它挥手。也可以点播动作，试试不同任务状态下的反应。'),
      h('section', [
        h('h2', '动作'),
        h('div', { class: 'choices' }, Object.entries(PANDA_ACTIONS).map(([action, title]) =>
          h('button', { type: 'button', onClick: () => playAction(action), disabled: reaction.value === 'busy' }, title),
        )),
      ]),
      h('section', [
        h('h2', '任务状态'),
        h('div', { class: 'choices' }, [
          ['busy', '处理中'], ['success', '完成'], ['error', '失败'], ['', '清除状态'],
        ].map(([state, title]) =>
          h('button', { type: 'button', onClick: () => { reaction.value = state; } }, title),
        )),
      ]),
      h(BambooPanda, {
        ref: pet,
        storageKey: 'bamboo-panda-demo',
        reaction: reaction.value,
        message: statusText[reaction.value],
      }),
    ]);
  },
}).mount('#app');
