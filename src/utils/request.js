import axios from 'axios';
import { useUserStore } from '@/store/user';
import { showToast } from 'vant';
import 'vant/es/toast/style';

// 1. 创建一个新的 Axios 实例
const service = axios.create({
  // a. 基础路径：所有请求的URL都会自动在前面加上 '/api'
  //    这样做的好处是，在部署时，我们可以轻松地配置Nginx将所有/api开头的请求转发到后端服务器
  baseURL: '/api',

  // b. 超时时间：请求超过10秒即视为失败
  timeout: 10000,
});

// 2. 添加请求拦截器 (Request Interceptor)
//    作用：在每次请求被发送出去之前，执行一些操作
service.interceptors.request.use(
  (config) => {
    // a. 获取用户 store
    //    注意：Pinia store 必须在函数内部获取，不能放在顶层，否则可能导致问题
    const userStore = useUserStore();

    // b. 检查是否存在 token
    if (userStore.token) {
      // c. 如果有 token，则在每个请求的请求头 (headers) 中添加 Authorization 字段
      //    这是JWT认证的标准做法，后端会通过这个头来识别用户身份
      config.headers['Authorization'] = `Bearer ${userStore.token}`;
    }

    // d. 最后必须返回 config 对象，否则请求将无法被发送出去
    return config;
  },
  (error) => {
    // 如果请求配置阶段就出错，则直接返回一个失败的 Promise
    return Promise.reject(error);
  }
);

// 3. 添加响应拦截器 (Response Interceptor)
//    作用：在服务器的响应数据到达你的业务代码之前，执行一些操作
service.interceptors.response.use(
  (response) => {
    // a. 检查后端返回的数据结构，这里假设后端成功时返回 { code: 0, data: ..., message: '...' }
    //    并且我们只关心其中的 'data' 部分
    const res = response.data;

    // b. 根据后端的 code (业务状态码) 进行判断
    //    这个判断逻辑需要你和后端同学约定好
    if (res.code === 0 || res.code === 200) { // 假设 0 或 200 代表成功
      return res.data; // 直接返回核心数据 data，这样业务代码里就不用再写 res.data.data
    } else {
      // c. 如果业务状态码表示失败，则显示后端返回的 message
      showToast.fail(res.message || '业务错误，请稍后再试');
      return Promise.reject(new Error(res.message || 'Error'));
    }
  },
  (error) => {
    // d. 处理 HTTP 层面上的错误 (比如 401, 404, 500)
    let message = '网络错误，请检查您的网络连接';
    if (error.response) {
      switch (error.response.status) {
        case 401:
          message = '未授权或登录已过期，请重新登录';
          // 在这里可以执行跳转到登录页的操作
          // const userStore = useUserStore();
          // userStore.logout();
          // window.location.href = '/login';
          break;
        case 403:
          message = '您没有权限执行此操作';
          break;
        case 404:
          message = '请求的资源不存在';
          break;
        case 500:
          message = '服务器内部错误，请联系管理员';
          break;
        default:
          message = error.response.data.message || error.message;
      }
    }
    
    // e. 使用 Vant 的 Toast 组件显示错误信息
    showToast.fail(message);

    // f. 返回一个失败的 Promise，让业务代码的 .catch() 方法可以捕获到
    return Promise.reject(error);
  }
);

// 4. 导出配置好的 Axios 实例
export default service;