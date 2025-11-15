import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '../store/user';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomePage.vue'),
      meta: { requiresAuth: true, role: 'STUDENT' }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginPage.vue')
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterPage.vue')
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('../views/ForgotPasswordPage.vue')
    },
    {
      path: '/vendor-login',
      name: 'vendor-login',
      component: () => import('../views/VendorLoginPage.vue')
    },
    {
      path: '/vendor/dashboard',
      name: 'vendor-dashboard',
      component: () => import('../views/vendor/DashboardPage.vue'),
      meta: { requiresAuth: true, role: 'VENDOR' }
    }
  ]
});

// 带有角色判断的、健壮的路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  const isLoggedIn = !!userStore.token;
  const userRole = userStore.userInfo?.role;

  const requiresAuth = to.meta.requiresAuth;
  const requiredRole = to.meta.role;

  const publicPages = ['login', 'register', 'forgot-password', 'vendor-login'];
  const isPublicPage = publicPages.includes(to.name);

  if (isLoggedIn) {
    if (isPublicPage) {
      if (userRole === 'VENDOR') {
        return next({ name: 'vendor-dashboard' });
      } else {
        return next({ name: 'home' });
      }
    }
    
    if (requiredRole && requiredRole !== userRole) {
      if (userRole === 'STUDENT') {
        return next({ name: 'home' });
      }
      if (userRole === 'VENDOR') {
        return next({ name: 'vendor-dashboard' });
      }
    }
    next();
  } else {
    if (isPublicPage) {
      next();
    } else {
      next({ name: 'login' });
    }
  }
});

export default router;