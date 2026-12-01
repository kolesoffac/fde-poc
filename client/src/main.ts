import { createPinia } from 'pinia';
import AntdvNext from 'antdv-next';
import { createApp } from 'vue';
import 'antdv-next/dist/reset.css';
import './style.css';
import App from './App.vue';
import { router } from './router/index.ts';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(AntdvNext);
app.mount('#app');
