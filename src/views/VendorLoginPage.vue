<script setup>
// ... (script 部分保持不变) ...
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/user';
import { showToast } from 'vant';
import 'vant/es/toast/style';

const router = useRouter();
const userStore = useUserStore();

const username = ref('');
const password = ref('');

const handleVendorLogin = async () => {
  if (!username.value || !password.value) {
    showToast('请输入商家账号和密码');
    return;
  }
  showToast({
    type: 'loading',
    message: '登录中...',
    forbidClick: true,
    duration: 0
  });

  try {
    await userStore.loginAsVendor({
      username: username.value,
      password: password.value
    });
    showToast.success('商家登录成功！');
    router.replace('/vendor/dashboard');
  } catch (error) {
    showToast.fail('商家账号或密码错误');
    console.error('商家登录流程发生错误:', error);
  }
};
</script>

<template>
  <!-- 将 NavBar 移到父容器之外，让它独立定位 -->
  <van-nav-bar 
    title="商家登录" 
    left-arrow 
    left-text="" 
    @click-left="router.back()"
    fixed  
    placeholder
  />

  <div class="page-container">
    <div class="brand-area">
      <img src="@/assets/app-logo.png" alt="应用Logo" class="logo-img">
      <h1 class="app-title">商家管理后台</h1>
    </div>

    <van-form @submit="handleVendorLogin" class="login-form">
      <van-cell-group inset>
        <van-field
          v-model="username"
          name="商家账号"
          label="商家账号"
          placeholder="请输入商家账号"
          :rules="[{ required: true, message: '请填写商家账号' }]"
        />
        <van-field
          v-model="password"
          type="password"
          name="密码"
          label="密码"
          placeholder="请输入密码"
          :rules="[{ required: true, message: '请填写密码' }]"
        />
      </van-cell-group>
      <div style="margin: 16px;">
        <van-button round block type="primary" native-type="submit">
          商家登录
        </van-button>
      </div>
       <div class="options-area">
        <router-link to="/register" class="link">申请成为商家</router-link>
      </div>
    </van-form>
  </div>
</template>

<style scoped>
/* 简化了 page-container 的样式 */
.page-container {
  display: flex;
  flex-direction: column;
  justify-content: center; /* 垂直居中内容 */
  align-items: center;
  background-color: #f7f8fa;
  min-height: 100vh;
  padding: 0 16px; /* 左右加一点边距 */
  box-sizing: border-box;
}

/* brand-area 的样式微调 */
.brand-area {
  text-align: center;
  margin-bottom: 30px;
}

/* ... (其他样式保持不变) ... */
.logo-img {
  width: 80px;
  height: 80px;
  margin-bottom: 10px;
  border-radius: 50%;
}
.app-title {
  font-size: 24px;
}
.login-form {
  width: 100%;
}
.options-area {
  margin: 10px 26px 0;
  text-align: center;
}
.link {
  font-size: 14px;
  color: var(--van-primary-color);
  text-decoration: none;
}
</style>