export default defineAppConfig({
  pages: [
    'pages/zzz/index',
    'pages/reversal/index',
    'pages/settings/index',
    'pages/zzz-edit/index',
    'pages/reversal-edit/index',
    'pages/character-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#121417',
    navigationBarTitleText: '二游养成工具',
    navigationBarTextStyle: 'white',
    backgroundColor: '#121417'
  },
  tabBar: {
    color: '#6b7075',
    selectedColor: '#4a9eff',
    backgroundColor: '#1a1d22',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/zzz/index',
        text: '绝区零',
        iconPath: 'assets/tabbar/zzz.png',
        selectedIconPath: 'assets/tabbar/zzz-selected.png'
      },
      {
        pagePath: 'pages/reversal/index',
        text: '异环',
        iconPath: 'assets/tabbar/reversal.png',
        selectedIconPath: 'assets/tabbar/reversal-selected.png'
      },
      {
        pagePath: 'pages/settings/index',
        text: '设置',
        iconPath: 'assets/tabbar/settings.png',
        selectedIconPath: 'assets/tabbar/settings-selected.png'
      }
    ]
  }
})
