// src/api/stall.js

    /**
     * 模拟获取附近小吃摊列表的API
     * @param {object} params - 包含经纬度的对象, e.g., { lat: 39.9, lng: 116.4 }
     * @returns Promise<Array>
     */
    export const getNearbyStallsAPI = async ({ lat, lng }) => {
      console.log(`正在模拟获取坐标 (${lat}, ${lng}) 附近的摊位...`);
      
      await new Promise(resolve => setTimeout(resolve, 500));

      const mockStallList = [
        {
          id: 1,
          name: '王师傅铁板炒饭 (营业中)',
          description: '全校最好吃的炒饭，粒粒分明！',
          avatarUrl: 'https://img.yzcdn.cn/vant/cat.jpeg',
          rating: 4.8,
          status: 'OPEN',
          location: {
            lat: 39.90923,
            lng: 116.397428,
          },
        },
        {
          id: 2,
          name: '李记烤冷面 (休息中)',
          description: '酸甜可口，正宗东北风味。',
          avatarUrl: 'https://img.yzcdn.cn/vant/dog.jpeg',
          rating: 4.5,
          status: 'CLOSED',
          location: {
            lat: 39.922199,
            lng: 116.403288,
          },
        },
        {
          id: 3,
          name: '老奶奶臭豆腐',
          description: '闻着臭，吃着香，不好吃不要钱！',
          avatarUrl: 'https://img.yzcdn.cn/vant/sand.jpeg',
          rating: 4.9,
          status: 'OPEN',
          location: {
            lat: 39.904284,
            lng: 116.391503,
          },
        }
      ];

      return Promise.resolve(mockStallList);
    };