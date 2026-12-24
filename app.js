// app.js —— 小程序入口文件
const storage = require('./utils/storage.js')

App({
  onLaunch() {
    // 首次启动时写入内置模拟数据，后续启动直接读取本地 Storage
    storage.initData()
  },
  globalData: {
    themeColor: '#4A6CF7'
  }
})
