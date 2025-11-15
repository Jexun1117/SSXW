import { createApp } from 'vue';
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import App from './App.vue';
import router from './router';
import 'vant/lib/index.css';
import './assets/main.css';

const app = createApp(App);
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

// 确保挂载顺序：先 Pinia，后 Router
app.use(pinia);
app.use(router);

app.mount('#app');