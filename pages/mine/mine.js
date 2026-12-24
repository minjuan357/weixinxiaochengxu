// pages/mine/mine.js —— 我的：个人信息、学习统计、我的考证计划
const storage = require('../../utils/storage.js')
const dateUtil = require('../../utils/date.js')
const mock = require('../../utils/mockData.js')

Page({
  data: {
    user: {},
    avatarChar: '闵',
    stats: {
      studyDays: 0,
      studyHours: '0.0',
      mistakeTotal: 0,
      collected: 0
    },
    myExams: [],
    showAbout: false
  },

  onShow() {
    this.loadData()
  },

  // 汇总用户信息与各类统计
  loadData() {
    const user = storage.get(storage.KEYS.USER, mock.defaultUser)
    const myIds = storage.get(storage.KEYS.MY_EXAMS, [])
    const exams = storage.get(storage.KEYS.EXAMS, [])
    const checkins = storage.get(storage.KEYS.CHECKINS, [])
    const materials = storage.get(storage.KEYS.MATERIALS, [])
    const mistakes = storage.get(storage.KEYS.MISTAKES, [])

    let totalMinutes = 0
    checkins.forEach(function (item) {
      totalMinutes += item.minutes
    })

    const myExams = exams.filter(function (exam) {
      return myIds.indexOf(exam.id) >= 0
    }).map(function (exam) {
      const days = dateUtil.diffDays(exam.examDate)
      return {
        id: exam.id,
        name: exam.name,
        category: exam.category,
        examDate: exam.examDate,
        days: days,
        status: days >= 0 ? '备考中' : '已结束',
        custom: !!exam.custom
      }
    })

    this.setData({
      user: user,
      avatarChar: (user.nickname || '我').charAt(0),
      stats: {
        studyDays: checkins.length,
        studyHours: (totalMinutes / 60).toFixed(1),
        mistakeTotal: mistakes.length,
        collected: materials.filter(function (item) {
          return item.collected
        }).length
      },
      myExams: myExams
    })
  },

  // 修改昵称（使用可编辑的模态框）
  editNickname() {
    const self = this
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新的昵称',
      success(res) {
        if (!res.confirm) return
        const nickname = (res.content || '').trim()
        if (!nickname) {
          wx.showToast({ title: '昵称不能为空', icon: 'none' })
          return
        }
        const user = storage.get(storage.KEYS.USER, mock.defaultUser)
        user.nickname = nickname
        storage.set(storage.KEYS.USER, user)
        self.loadData()
        wx.showToast({ title: '已修改', icon: 'success' })
      }
    })
  },

  goExam(e) {
    wx.navigateTo({
      url: '../examDetail/examDetail?id=' + e.currentTarget.dataset.id
    })
  },

  goMaterials() {
    wx.switchTab({ url: '../materials/materials' })
  },

  goCommunity() {
    wx.switchTab({ url: '../community/community' })
  },

  goMistakes() {
    wx.switchTab({ url: '../mistakes/mistakes' })
  },

  toggleAbout() {
    this.setData({ showAbout: !this.data.showAbout })
  },

  // 阻止点击弹层内容时触发遮罩关闭
  noop() {},

  // 清空本地数据并恢复示例数据
  clearData() {
    const self = this
    wx.showModal({
      title: '清除本地数据',
      content: '将删除自建计划以及全部打卡、错题和收藏记录，并恢复示例数据，确定继续吗？',
      confirmColor: '#F45B69',
      success(res) {
        if (!res.confirm) return
        storage.clearAll()
        storage.initData()
        self.loadData()
        wx.showToast({ title: '已恢复示例数据', icon: 'success' })
      }
    })
  }
})
