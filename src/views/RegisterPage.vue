<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
// 1. 导入所有需要的 Toast 函数
import { showToast, showSuccessToast, showFailToast } from 'vant';
import 'vant/es/toast/style';
import { sendCodeAPI, registerAPI } from '@/api/auth';

const router = useRouter();

// ... (表单数据的 ref 定义保持不变) ...
const email = ref('');
const code = ref('');
const username = ref('');
const password = ref('');
const confirmPassword = ref('');
const isCountingDown = ref(false);
const countdown = ref(60);


const handleSendCode = async () => {
  if (!/^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/.test(email.value)) {
    showToast('请输入有效的邮箱地址');
    return;
  }
  isCountingDown.value = true;
  
  try {
    await sendCodeAPI({ email: email.value });
    // 2. 修改这里
    showSuccessToast('验证码已发送');
  } catch (error) {
    // 3. 修改这里
    showFailToast('发送失败，请稍后重试');
    isCountingDown.value = false;
    return;
  }

  // (倒计时逻辑保持不变)
  const timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(timer);
      isCountingDown.value = false;
      countdown.value = 60;
    }
  }, 1000);
};

const handleRegister = async () => {
  if (password.value !== confirmPassword.value) {
    // 4. 修改这里
    showFailToast('两次输入的密码不一致');
    return;
  }
  
  try {
    await registerAPI({
      email: email.value,
      code: code.value,
      username: username.value,
      password: password.value
    });
    // 5. 修改这里
    showSuccessToast('注册成功！');
    router.replace('/login');
  } catch (error) {
    // 错误信息由 request.js 统一处理，这里可以不用再弹窗
    // 但为了保险，可以加上
    // showFailToast('注册失败，请检查信息'); 
    console.error('注册失败:', error);
  }
};
</script>

<template>
  <div class="register-container">
    <van-nav-bar title="新用户注册" left-arrow @click-left="router.back()" />
    
    <van-form @submit="handleRegister" class="register-form">
      <van-cell-group inset>
        <van-field
          v-model="email"
          name="邮箱"
          label="邮箱"
          placeholder="请输入邮箱"
          :rules="[{ required: true, message: '请填写邮箱' }]"
        />
        <van-field
          v-model="code"
          center
          clearable
          label="验证码"
          placeholder="请输入邮箱验证码"
          :rules="[{ required: true, message: '请填写验证码' }]"
        >
          <template #button>
            <van-button 
              size="small" 
              type="primary"
              :disabled="isCountingDown"
              @click="handleSendCode"
            >
              {{ isCountingDown ? `${countdown}秒后重发` : '发送验证码' }}
            </van-button>
          </template>
        </van-field>
        <van-field
          v-model="username"
          name="用户名"
          label="用户名"
          placeholder="请输入用户名"
          :rules="[{ required: true, message: '请填写用户名' }]"
        />
        <van-field
          v-model="password"
          type="password"
          name="密码"
          label="密码"
          placeholder="请输入密码"
          :rules="[{ required: true, message: '请填写密码' }]"
        />
        <van-field
          v-model="confirmPassword"
          type="password"
          name="确认密码"
          label="确认密码"
          placeholder="请再次输入密码"
          :rules="[{ required: true, message: '请再次填写密码' }]"
        />
      </van-cell-group>
      <div style="margin: 16px;">
        <van-button round block type="primary" native-type="submit">
          注 册
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<style scoped>
.register-container {
  background-color: #f7f8fa;
  min-height: 100vh;
}
.register-form {
  margin-top: 20px;
}
</style>