// 1. 导入我们封装好的 request 实例
import request from '@/utils/request';

/**
 * @description 登录接口
 * @param {object} credentials - 包含用户名和密码的对象, e.g., { username: 'admin', password: '123' }
 * @returns Promise
 */
export const loginAPI = (credentials) => {
  return request({
    method: 'POST',
    url: '/auth/login', // URL会自动拼接成 /api/auth/login
    data: credentials, // 将凭据作为请求体发送
  });
};

/**
 * @description 发送邮箱验证码接口
 * @param {object} data - 包含邮箱和类型的对象, e.g., { email: 'test@example.com', type: 'REGISTER' }
 * @returns Promise
 */
export const sendCodeAPI = (data) => {
  return request({
    method: 'POST',
    url: '/auth/send-code',
    data,
  });
};

/**
 * @description 注册接口
 * @param {object} data - 包含注册信息的对象, e.g., { email, code, username, password }
 * @returns Promise
 */
export const registerAPI = (data) => {
  return request({
    method: 'POST',
    url: '/auth/register',
    data,
  });
};

/**
 * @description 重置密码接口
 * @param {object} data - 包含重置密码信息的对象, e.g., { email, code, newPassword }
 * @returns Promise
 */
export const resetPasswordAPI = (data) => {
  return request({
    method: 'POST',
    url: '/auth/reset-password',
    data,
  });
};

/**
 * @description 获取当前登录用户信息的接口 (示例)
 * @returns Promise
 */
export const getUserInfoAPI = () => {
  return request({
    method: 'GET',
    url: '/users/me', // 此请求会自动在请求头中携带 token
  });
};