import { createApp } from 'vue';
import SqlbotPanda from './SqlbotPanda.vue';

const config = document.currentScript?.dataset;
const source = config?.sqlbotSource?.trim();
const hostId = 'bamboo-panda-browser';

if (source && !document.getElementById(hostId)) {
  const host = document.createElement('div');
  host.id = hostId;
  document.body.appendChild(host);

  const app = createApp(SqlbotPanda, { source, storageKey: config.storageKey || undefined });
  app.config.idPrefix = hostId;
  app.mount(host);
}
