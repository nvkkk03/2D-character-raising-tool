<template>
  <div id="app" class="app">
    <header class="header">
      <h1>二游养成工具</h1>
      <nav class="nav-tabs">
        <router-link to="/zzz" class="nav-tab" active-class="active">
          绝区零
        </router-link>
        <router-link to="/reversal" class="nav-tab" active-class="active">
          异环
        </router-link>
        <router-link to="/settings" class="nav-tab" active-class="active">
          ⚙️ 设置
        </router-link>
      </nav>
    </header>
    <router-view />
  </div>
</template>

<script setup lang="ts">
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #1a1a1a;
  color: #e0e0e0;
}

#app {
  min-height: 100vh;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px 40px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header h1 {
  color: white;
  font-size: 28px;
  font-weight: 600;
  margin: 0;
}

.nav-tabs {
  display: flex;
  gap: 8px;
}

.nav-tab {
  padding: 8px 24px;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  border-radius: 6px;
  transition: all 0.2s ease;
  font-size: 15px;
  font-weight: 500;
}

.nav-tab:hover {
  color: white;
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-tab.active {
  color: white;
  background-color: rgba(255, 255, 255, 0.2);
}

.app {
  display: flex;
  flex-direction: column;
}
</style>