import BambooPanda from './BambooPanda.vue';
import SqlbotPanda from './SqlbotPanda.vue';

export { BambooPanda, SqlbotPanda };
export { PANDA_ACTIONS } from './actions.js';

export default {
  install(app) {
    app.component('BambooPanda', BambooPanda);
    app.component('SqlbotPanda', SqlbotPanda);
  },
};
