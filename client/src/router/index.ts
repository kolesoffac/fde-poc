import { createRouter, createWebHistory } from 'vue-router';
import ResultsView from '../views/ResultsView.vue';
import SearchView from '../views/SearchView.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'search', component: SearchView },
    { path: '/results', name: 'results', component: ResultsView },
  ],
});
