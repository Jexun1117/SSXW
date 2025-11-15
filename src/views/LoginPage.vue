<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/user';
import { showToast, showSuccessToast, showFailToast } from 'vant';
import 'vant/es/toast/style';

const router = useRouter();
const userStore = useUserStore();
const username = ref('');
const password = ref('');

const handleLogin = async () => {
  if (!username.value || !password.value) {
    showToast('请输入用户名和密码');
    return;
  }

  const loadingToast = showToast({
    type: 'loading',
    message: '登录中...',
    forbidClick: true,
    duration: 0,
  });

  try {
    const loginSuccess = await userStore.login({
      username: username.value,
      password: password.value,
    });

    if (loginSuccess) {
      loadingToast.close();
      showSuccessToast('登录成功！');
      // 注意：这里跳转到 name 为 'home' 的路由
      router.replace({ name: 'home' });
    } else {
      loadingToast.close();
      showFailToast('登录失败，未知错误');
    }
  } catch (error) {
    loadingToast.close();
    showFailToast(error.message || '用户名或密码错误');
    console.error('登录流程发生错误:', error);
  }
};
</script>

<template>
  <div class="login-container">
    <div class="brand-area">
    <img src="@/assets/app-logo.png" alt="应用Logo" class="logo-img">
    <h1 class="app-title">食时寻味</h1>

    <router-link to="/vendor-login" class="vendor-link">
    <van-button type="default" size="small" plain hairline round>
       我是商家 / 进入后台
    </van-button>
    </router-link>
  </div>

    <!-- Vant的表单组件 -->
    <van-form @submit="handleLogin" class="login-form">
      <van-cell-group inset>
        <!-- 用户名输入框 -->
        <van-field
          v-model="username"
          name="用户名"
          label="用户名"
          placeholder="请输入用户名"
          :rules="[{ required: true, message: '请填写用户名' }]"
        />
        <!-- 密码输入框 -->
        <van-field
          v-model="password"
          type="password"
          name="密码"
          label="密码"
          placeholder="请输入密码"
          :rules="[{ required: true, message: '请填写密码' }]"
        />
      </van-cell-group>
      <div class="options-area">
        <router-link to="/register" class="link">立即注册</router-link>
        <van-divider vertical />
        <router-link to="/forgot-password" class="link">忘记密码？</router-link>
      </div>
      <div style="margin: 16px;">
        <van-button round block type="primary" native-type="submit">
          登 录
        </van-button>
      </div>
    </van-form>

    <div class="footer-area">
      <van-divider>为服务江安学子而作</van-divider>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f7f8fa;
}

.brand-area {
  text-align: center;
  margin-bottom: 30px;
}

.logo-img {
  width: 120px;
  height: 120px;
  margin-bottom: 10px;
}

.app-title {
  font-size: 24px;
}

.vendor-link {
  margin-top: 10px;
  text-decoration: none;
}

.login-form {
  width: 100%;
}

.options-area {
  margin: 10px 26px 0;
  display: flex; /* 使用flex布局 */
  justify-content: flex-end; /* 右对齐 */
  align-items: center; /* 垂直居中 */
  gap: 8px; /* 增加链接间的间距 */
}

.link { /* 将 .register-link 改为 .link */
  font-size: 14px;
  color: var(--van-primary-color);
  text-decoration: none;
}

.register-link {
  font-size: 14px;
  color: var(--van-primary-color);
  text-decoration: none;
}

.footer-area {
  position: absolute;
  bottom: 20px;
  width: 90%;
  color: #ccc;
  font-size: 12px;
}
</style>