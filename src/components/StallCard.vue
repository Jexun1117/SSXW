<script setup>
defineProps({
  stall: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <div class="card">
    <img :src="stall.avatarUrl" class="card-avatar">
    <div class="card-info">
      <div class="card-name">{{ stall.name }}</div>
      <div class="card-rating">
        <van-rate :model-value="stall.rating" readonly allow-half size="14" />
        <span>{{ stall.rating }}</span>
      </div>
      <div class="card-description">{{ stall.description }}</div>
    </div>
    <div 
      class="card-status" 
      :class="{ 'status-open': stall.status === 'OPEN' }"
    >
      {{ stall.status === 'OPEN' ? '营业中' : '休息中' }}
    </div>
  </div>
</template>

<style scoped>
.card {
  display: flex;
  padding: 12px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  position: relative;
  overflow: hidden;
}
.card-avatar {
  width: 70px;
  height: 70px;
  border-radius: 6px;
  margin-right: 12px;
  object-fit: cover;
}
.card-info {
  flex-grow: 1;
}
.card-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 4px;
}
.card-rating {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #ff976a;
  margin-bottom: 4px;
}
.card-rating span {
  margin-left: 4px;
}
.card-description {
  font-size: 13px;
  color: #888;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.card-status {
  position: absolute;
  top: 0;
  right: -20px;
  background-color: #ccc;
  color: #fff;
  padding: 2px 20px;
  font-size: 10px;
  transform: rotate(45deg);
  transform-origin: top left;
}
.card-status.status-open {
  background-color: var(--van-primary-color);
}
</style>
