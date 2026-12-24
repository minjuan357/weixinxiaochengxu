// pages/community/community.js —— 考友圈：打卡、排行、动态
const storage = require('../../utils/storage.js')
const dateUtil = require('../../utils/date.js')
const mock = require('../../utils/mockData.js')

Page({
  data: {
    today: '',
    todayChecked: false,
    minutesInput: '',
    contentInput: '',
    streak: 0,
    totalMinutes: 0,
    totalHours: '0.0',
    totalDays: 0,
    leaderboard: [],
    myRank: 0,
    feed: []
  },

  onShow() {
    this.loadData()
  },

  // 读取打卡记录，计算连续天数、总时长、排行榜和动态
  loadData() {
    const checkins = storage.get(storage.KEYS.CHECKINS, [])
    const user = storage.get(storage.KEYS.USER, mock.defaultUser)
    const today = dateUtil.formatDate(new Date())
    const todayItems = checkins.filter(function (item) {
      return item.date === today
    })

    let totalMinutes = 0
    checkins.forEach(function (item) {
      totalMinutes += item.minutes
    })

    const streak = this.calcStreak(checkins)
    const myItem = {
      name: user.nickname || '我',
      minutes: totalMinutes,
      streak: streak,
      isMe: true
    }
    const fullBoard = mock.leaderboard.concat([myItem]).sort(function (a, b) {
      return b.minutes - a.minutes
    })

    let myRank = 0
    fullBoard.forEach(function (item, index) {
      if (item.isMe) myRank = index + 1
    })

    const board = fullBoard.slice(0, 6).map(function (item, index) {
      return Object.assign({}, item, { rank: index + 1 })
    })

    const feed = checkins.slice().sort(function (a, b) {
      return b.date > a.date ? 1 : (b.date < a.date ? -1 : b.id - a.id)
    }).slice(0, 10).map(function (item) {
      const author = item.author || (item.date === today ? (user.nickname || '我') : '匿名考友')
      return {
        id: item.id,
        date: item.date,
        minutes: item.minutes,
        content: item.content,
        likes: item.likes,
        liked: item.liked || false,
        author: author,
        avatarChar: author.charAt(0),
        isMine: item.date === today
      }
    })

    this.setData({
      today: today,
      todayChecked: todayItems.length > 0,
      streak: streak,
      totalMinutes: totalMinutes,
      totalHours: (totalMinutes / 60).toFixed(1),
      totalDays: checkins.length,
      leaderboard: board,
      myRank: myRank,
      feed: feed
    })
  },

  // 计算连续打卡天数：从今天（或昨天）往前连续计数
  calcStreak(checkins) {
    const dateSet = {}
    checkins.forEach(function (item) {
      dateSet[item.date] = true
    })
    const cursor = new Date()
    if (!dateSet[dateUtil.formatDate(cursor)]) {
      cursor.setDate(cursor.getDate() - 1)
    }
    let streak = 0
    while (dateSet[dateUtil.formatDate(cursor)]) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    }
    return streak
  },

  onMinutesInput(e) {
    this.setData({ minutesInput: e.detail.value })
  },

  onContentInput(e) {
    this.setData({ contentInput: e.detail.value })
  },

  // 提交今日打卡
  submitCheckin() {
    const minutes = Number(this.data.minutesInput)
    if (!minutes || minutes <= 0 || minutes > 1440) {
      wx.showToast({ title: '请输入 1—1440 的学习分钟数', icon: 'none' })
      return
    }

    const content = this.data.contentInput.trim() || '今日学习打卡'
    const today = dateUtil.formatDate(new Date())
    const checkins = storage.get(storage.KEYS.CHECKINS, [])
    const user = storage.get(storage.KEYS.USER, mock.defaultUser)

    const todayItem = checkins.filter(function (item) {
      return item.date === today
    })[0]

    if (todayItem) {
      // 今天已打卡则更新记录
      todayItem.minutes = minutes
      todayItem.content = content
    } else {
      checkins.push({
        id: Date.now(),
        date: today,
        minutes: minutes,
        content: content,
        author: user.nickname || '我',
        likes: 0
      })
    }

    storage.set(storage.KEYS.CHECKINS, checkins)
    this.setData({ minutesInput: '', contentInput: '' })
    this.loadData()
    wx.showToast({ title: todayItem ? '打卡已更新' : '打卡成功', icon: 'success' })
  },

  // 给动态点赞 / 取消点赞
  toggleLike(e) {
    const id = e.currentTarget.dataset.id
    const checkins = storage.get(storage.KEYS.CHECKINS, [])
    const result = checkins.filter(function (item) {
      return item.id === id
    })
    if (!result.length) return

    if (result[0].liked) {
      result[0].liked = false
      result[0].likes = Math.max(0, result[0].likes - 1)
    } else {
      result[0].liked = true
      result[0].likes = result[0].likes + 1
    }
    storage.set(storage.KEYS.CHECKINS, checkins)
    this.loadData()
  }
})
