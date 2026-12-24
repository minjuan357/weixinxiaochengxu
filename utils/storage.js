// utils/storage.js —— 本地数据访问层：统一封装 wx.storage 读写

const dateUtil = require('./date.js')
const mock = require('./mockData.js')

// 本地数据版本号：版本变化时重新初始化模拟数据
const DATA_VERSION = '1.0.0'

// 所有 Storage 键名集中管理，避免页面里出现魔法字符串
const KEYS = {
  VERSION: 'dataVersion',
  EXAMS: 'exams',
  MY_EXAMS: 'myExams',
  MATERIALS: 'materials',
  CHECKINS: 'checkins',
  MISTAKES: 'mistakes',
  USER: 'user'
}

// 读取数据，不存在时返回默认值
function get(key, defaultValue) {
  const value = wx.getStorageSync(key)
  if (value === '' || value === null || value === undefined) {
    return defaultValue
  }
  return value
}

// 写入数据
function set(key, value) {
  wx.setStorageSync(key, value)
}

// 首次启动时写入模拟数据
function initData() {
  if (wx.getStorageSync(KEYS.VERSION) === DATA_VERSION) {
    return
  }

  // 基础数据
  set(KEYS.EXAMS, mock.exams)
  set(KEYS.MATERIALS, mock.materials)
  set(KEYS.MISTAKES, mock.mistakes)
  set(KEYS.USER, mock.defaultUser)
  set(KEYS.MY_EXAMS, [1]) // 默认已加入教师资格证计划

  // 生成最近 6 天的打卡记录，方便首次进入就能看到统计效果
  const seeds = [
    { minutes: 45, content: '背了 30 个教资综合素质考点', author: '学习小达人' },
    { minutes: 60, content: '完成一套计算机二级 Excel 操作题', author: '上岸冲鸭' },
    { minutes: 30, content: '复习雅思阅读判断题技巧', author: '早八不困' },
    { minutes: 80, content: 'CPA 会计长期股权投资章节学习', author: '考证人小林' },
    { minutes: 50, content: '整理教育知识与能力错题', author: '每天进步一点点' },
    { minutes: 25, content: '碎片时间背单词 100 个', author: '学习小达人' }
  ]
  const checkins = []
  for (let i = seeds.length; i >= 1; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    checkins.push({
      id: Date.now() - i * 86400000,
      date: dateUtil.formatDate(d),
      minutes: seeds[seeds.length - i].minutes,
      content: seeds[seeds.length - i].content,
      author: seeds[seeds.length - i].author,
      likes: 3 + i
    })
  }
  set(KEYS.CHECKINS, checkins)

  set(KEYS.VERSION, DATA_VERSION)
}

// 清空全部本地数据（“我的”页面中的重置功能）
function clearAll() {
  Object.keys(KEYS).forEach(function (k) {
    wx.removeStorageSync(KEYS[k])
  })
}

module.exports = {
  KEYS: KEYS,
  get: get,
  set: set,
  initData: initData,
  clearAll: clearAll
}
