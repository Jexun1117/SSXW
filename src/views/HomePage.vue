<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/user';
import { showToast, showSuccessToast, showFailToast, showConfirmDialog, showLoadingToast } from 'vant';
import 'vant/es/toast/style';
import 'vant/es/dialog/style';
import AMapLoader from '@amap/amap-jsapi-loader';
import { getNearbyStallsAPI } from '@/api/stall.js';
import StallCard from '@/components/StallCard.vue';

// --- 全局变量与实例 ---
const router = useRouter();
const userStore = useUserStore();
const mapContainer = ref(null);
let map = null;
let AMap = null;

// --- 在所有 Vue 逻辑之前，配置高德地图安全密钥 ---
window._AMapSecurityConfig = {
  securityJsCode: '041a39eb351e9036c417361214cc6f55', // 请确保这里是你的安全密钥
}

// --- 组件状态 (State) ---
const activeTab = ref('list');
const stallList = ref([]);
const isLoading = ref(false);
const isFinished = ref(false);
const isRefreshing = ref(false);
let userLocation = null;

// --- 方法 (Methods) ---

/**
 * 从 API 获取商家列表数据
 */
const fetchStallData = async () => {
  isLoading.value = true;
  try {
    const lat = userLocation ? userLocation.lat : 39.9;
    const lng = userLocation ? userLocation.lng : 116.4;
    const data = await getNearbyStallsAPI({ lat, lng });

    if (isRefreshing.value) {
      stallList.value = data || [];
      isRefreshing.value = false;
    } else {
      stallList.value.push(...(data || []));
    }
    isFinished.value = true;
  } catch (error) {
    showFailToast('加载商家列表失败');
    isFinished.value = true;
  } finally {
    isLoading.value = false;
  }
};

/**
 * Vant List 组件的 load 事件处理器
 */
const onLoad = fetchStallData;

/**
 * Vant PullRefresh 组件的 refresh 事件处理器
 */
const onRefresh = () => {
  isFinished.value = false;
  stallList.value = [];
  fetchStallData();
};

/**
 * 跳转到商家详情页
 * @param {number} id - 商家ID
 */
const goToStallDetail = (id) => {
  router.push(`/stall/${id}`);
};

/**
 * 在地图上渲染用户和商家的标记点
 */
const renderMarkersOnMap = () => {
  if (!map || !AMap) return;
  map.clearMap();

  if (userLocation) {
    const userMarker = new AMap.Marker({
      position: [userLocation.lng, userLocation.lat],
      icon: 'https://a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-default.png',
      offset: new AMap.Pixel(-13, -30),
      title: '我的位置'
    });
    map.add(userMarker);
  }

  stallList.value.forEach(stall => {
    const iconUrl = stall.status === 'OPEN'
      ? 'https://a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-red.png'
      : 'https://a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-grey.png';
    const stallMarker = new AMap.Marker({
      position: new AMap.LngLat(stall.location.lng, stall.location.lat),
      title: stall.name,
      icon: new AMap.Icon({ size: new AMap.Size(25, 34), image: iconUrl, imageSize: new AMap.Size(25, 34) }),
      extData: stall,
    });
    map.add(stallMarker);
  });
};

/**
 * 初始化地图并进行精确定位
 */
const initMapAndLocate = async () => {
  if (map) return;
  const loadingToast = showLoadingToast({ message: '正在加载地图...', forbidClick: true, duration: 0 });

  try {
    AMap = await AMapLoader.load({
      key: "2361814ee4929dc6d535b717f024b3e9", // 请确保这里是你的Key
      version: "2.0",
      plugins: ['AMap.Geolocation'],
    });

    map = new AMap.Map(mapContainer.value, { zoom: 15 });

    const geolocation = new AMap.Geolocation({
      enableHighAccuracy: true,
      timeout: 10000,
      GeoLocationFirst: false,
      useNative: true,
      extensions: 'all',
    });
    map.addControl(geolocation);

    const getCurrentPosition = () => new Promise((resolve, reject) => {
      geolocation.getCurrentPosition((status, result) => {
        if (status === 'complete' && result.info === 'SUCCESS') {
          resolve(result);
        } else {
          reject(new Error(result.message || '定位失败'));
        }
      });
    });

    loadingToast.message = '正在精确定位...';
    const positionResult = await getCurrentPosition();

    const { lat, lng } = positionResult.position;
    userLocation = { lat, lng };

    if (!stallList.value.length) await fetchStallData();
    
    renderMarkersOnMap();
    map.setFitView();
  } catch (error) {
    console.error("地图初始化或定位失败:", error);
    showFailToast(error.message || '请检查网络和权限');
    if (!stallList.value.length) await fetchStallData();
    renderMarkersOnMap();
  } finally {
    loadingToast.close();
  }
};

/**
 * 将地图平移回用户当前位置
 */
const panToUserLocation = () => {
  if (map && userLocation) {
    map.panTo([userLocation.lng, userLocation.lat]);
    map.setZoom(17);
  } else {
    showToast('正在重新定位...');
    initMapAndLocate();
  }
};

/**
 * 处理退出登录
 */
const handleLogout = () => {
  showConfirmDialog({
    title: '提示',
    message: '确定要退出登录吗？',
  }).then(() => {
    if (userStore.logout()) {
      showSuccessToast('已退出登录');
      router.replace('/login');
    }
  }).catch(() => {});
};

// --- 生命周期钩子 (Lifecycle Hooks) ---

onMounted(() => {
  // 页面加载时，由 van-list 自动触发 onLoad 来加载初始数据
});

watch(activeTab, (newTab) => {
  if (newTab === 'map') {
    nextTick(() => {
      initMapAndLocate();
    });
  }
});

onUnmounted(() => {
  if (map) {
    map.destroy();
    map = null;
    AMap = null;
  }
});
</script>

<template>
  <div class="home-container">
    <van-nav-bar title="发现小吃摊" safe-area-inset-top>
      <template #right>
        <van-button @click="handleLogout" type="primary" size="small" hairline round>
          退出登录
        </van-button>
      </template>
    </van-nav-bar>

    <div class="content-area">
      <div v-if="activeTab === 'list'" class="stall-list-container">
        <van-pull-refresh v-model="isRefreshing" @refresh="onRefresh">
          <van-list
            v-model:loading="isLoading"
            :finished="isFinished"
            finished-text="没有更多了"
            @load="onLoad"
          >
            <div v-for="stall in stallList" :key="stall.id" class="stall-card-item">
              <stall-card :stall="stall" @click="goToStallDetail(stall.id)" />
            </div>
          </van-list>
        </van-pull-refresh>
      </div>

      <div v-show="activeTab === 'map'" class="map-view-container">
        <div id="map-container" ref="mapContainer"></div>
        <div class="location-button" @click="panToUserLocation">
          <van-icon name="location" size="24" />
        </div>
      </div>
    </div>

    <van-tabbar v-model="activeTab" safe-area-inset-bottom placeholder>
      <van-tabbar-item name="list" icon="bars">列表</van-tabbar-item>
      <van-tabbar-item name="map" icon="location-o">地图</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<style scoped>
.home-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

.content-area {
  flex-grow: 1;
  overflow: hidden;
}

.stall-list-container {
  height: 100%;
  overflow-y: auto;
  padding: 10px;
  box-sizing: border-box;
}

.stall-card-item {
  margin-bottom: 10px;
}

.map-view-container {
  width: 100%;
  height: 100%;
  position: relative;
}

#map-container {
  width: 100%;
  height: 100%;
}

.location-button {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background-color: #fff;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  cursor: pointer;
}
</style>