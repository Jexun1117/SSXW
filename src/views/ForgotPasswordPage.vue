<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
// 1. 导入所有需要的 Toast 函数
import { showToast, showSuccessToast, showFailToast } from 'vant';
import 'vant/es/toast/style';
import { sendCodeAPI, resetPasswordAPI } from '@/api/auth';

const router = useRouter();

// ... (表单数据的 ref 定义保持不变) ...
const email = ref('');
const code = ref('');
const newPassword = ref('');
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
    await sendCodeAPI({ email: email.value, type: 'RESET_PASSWORD' });
    // 2. 修改这里
    showSuccessToast('验证码已发送');
  } catch (error) {
    // 3. 修改这里
    showFailToast('发送失败，请确保邮箱已注册');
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

const handleResetPassword = async () => {
  if (newPassword.value !== confirmPassword.value) {
    // 4. 修改这里
    showFailToast('两次输入的密码不一致');
    return;
  }
  
  try {
    await resetPasswordAPI({
      email: email.value,
      code: code.value,
      newPassword: newPassword.value
    });
    // 5. 修改这里
    showSuccessToast('密码重置成功！');
    router.replace('/login');
  } catch (error) {
    console.error('重置密码失败:', error);
  }
};
</script>

<template>
  <div class="page-container">
    <van-nav-bar title="找回密码" left-arrow @click-left="router.back()" />
    
    <van-form @submit="handleResetPassword" class="form-container">
      <van-cell-group inset>
        <van-field
          v-model="email"
          name="邮箱"
          label="注册邮箱"
          placeholder="请输入注册时使用的邮箱"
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
          v-model="newPassword"
          type="password"
          name="新密码"
          label="新密码"
          placeholder="请输入新密码"
          :rules="[{ required: true, message: '请填写新密码' }]"
        />
        <van-field
          v-model="confirmPassword"
          type="password"
          name="确认密码"
          label="确认密码"
          placeholder="请再次输入新密码"
          :rules="[{ required: true, message: '请再次填写新密码' }]"
        />
      </van-cell-group>
      <div style="margin: 16px;">
        <van-button round block type="primary" native-type="submit">
          确认重置
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<style scoped>
.page-container {
  background-color: #f7f8fa;
  min-height: 100vh;
}
.form-container {
  margin-top: 20px;
}
</style>