import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUserStore = defineStore(
  'user',
  () => {
    const token = ref('');
    const userInfo = ref({});

    const login = async (credentials) => {
      console.log('模拟学生登录:', credentials);
      await new Promise(resolve => setTimeout(resolve, 500));
      token.value = 'MOCK_STUDENT_TOKEN';
      userInfo.value = { id: 1, username: '模拟学生', role: 'STUDENT' };
      return true; // 关键：明确返回 true
    };

    const loginAsVendor = async (credentials) => {
      console.log('模拟商家登录:', credentials);
      await new Promise(resolve => setTimeout(resolve, 500));
      if (credentials.username === 'vendor' && credentials.password === '123456') {
        token.value = 'MOCK_VENDOR_TOKEN';
        userInfo.value = { id: 101, username: 'vendor', role: 'VENDOR' };
        return true; // 关键：明确返回 true
      } else {
        throw new Error('商家账号或密码错误');
      }
    };

    const logout = () => {
        token.value = '';
        userInfo.value = {};
        return true;
    };

    return { token, userInfo, login, loginAsVendor, logout };
  },
  {
    persist: true,
  }
);