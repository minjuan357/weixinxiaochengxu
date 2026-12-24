// pages/index/index.js —— 首页：考证日历 + 倒计时
const dateUtil = require('../../utils/date.js')
const storage = require('../../utils/storage.js')

Page({
  data: {
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    year: 0,
    month: 0,
    monthLabel: '',
    cells: [],
    today: '',
    todayLabel: '',
    nearest: null,
    myExamList: [],
    myExamCount: 0,
    allExams: [],
    showDayPopup: false,
    dayPopup: null
  },

  onLoad() {
    const now = new Date()
    this.setData({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      today: dateUtil.formatDate(now),
      todayLabel: (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日'
    })
  },

  onShow() {
    this.refresh()
  },

  // 刷新日历、倒计时和我的考证计划
  refresh() {
    this.buildCalendar(this.data.year, this.data.month)
    this.buildNearest()
    this.buildAllExams()
    this.setData({
      myExamCount: storage.get(storage.KEYS.MY_EXAMS, []).length
    })
  },

  // 全部考证列表：提供进入各考证详情页的入口（可加入 / 移出计划）
  buildAllExams() {
    const exams = storage.get(storage.KEYS.EXAMS, [])
    const myIds = storage.get(storage.KEYS.MY_EXAMS, [])
    const allExams = exams.map(function (exam) {
      return {
        id: exam.id,
        name: exam.name,
        category: exam.category,
        examDate: exam.examDate,
        days: dateUtil.diffDays(exam.examDate),
        joined: myIds.indexOf(exam.id) >= 0,
        custom: !!exam.custom
      }
    })
    this.setData({ allExams: allExams })
  },

  // 生成当前月份的日历网格，并标记报名期和考试日
  buildCalendar(year, month) {
    const cells = dateUtil.getMonthMatrix(year, month)
    const exams = storage.get(storage.KEYS.EXAMS, [])

    cells.forEach(function (cell, index) {
      cell.key = cell.date || ('empty-' + index)
      if (cell.empty) return
      let mark = ''
      exams.forEach(function (exam) {
        // 只标关键节点：报名起止为 sign，考试日为 exam（考试日优先）
        // 报名期内的普通日期不画点，点开日期仍可在弹窗中看到报名期详情
        if (cell.date === exam.signStart || cell.date === exam.signEnd) {
          mark = 'sign'
        }
        if (cell.date === exam.examDate) {
          mark = 'exam'
        }
      })
      cell.mark = mark
      cell.isToday = cell.date === dateUtil.formatDate(new Date())
    })

    this.setData({
      year: year,
      month: month,
      monthLabel: year + ' 年 ' + month + ' 月',
      cells: cells
    })
  },

  // 计算最近一场考试及我的考证计划列表
  buildNearest() {
    const self = this
    const exams = storage.get(storage.KEYS.EXAMS, [])
    const myIds = storage.get(storage.KEYS.MY_EXAMS, [])

    // 优先展示“我的考证”中最近的未过期考试
    let pool = exams.filter(function (e) {
      return myIds.indexOf(e.id) >= 0 && dateUtil.diffDays(e.examDate) >= 0
    })
    if (!pool.length) {
      pool = exams.filter(function (e) {
        return dateUtil.diffDays(e.examDate) >= 0
      })
    }
    pool.sort(function (a, b) {
      return dateUtil.diffDays(a.examDate) - dateUtil.diffDays(b.examDate)
    })

    const exam = pool[0]
    let nearest = null
    if (exam) {
      const signStart = dateUtil.diffDays(exam.signStart)
      const signEnd = dateUtil.diffDays(exam.signEnd)
      let signText = ''
      if (signStart > 0) {
        signText = '距报名 ' + signStart + ' 天'
      } else if (signEnd >= 0) {
        signText = '报名进行中'
      } else {
        signText = '报名已结束'
      }
      nearest = {
        id: exam.id,
        name: exam.name,
        category: exam.category,
        examDate: exam.examDate,
        days: dateUtil.diffDays(exam.examDate),
        signText: signText,
        joined: myIds.indexOf(exam.id) >= 0,
        custom: !!exam.custom
      }
    }

    const myExamList = exams.filter(function (e) {
      return myIds.indexOf(e.id) >= 0
    }).map(function (e) {
      return {
        id: e.id,
        name: e.name,
        category: e.category,
        examDate: e.examDate,
        days: dateUtil.diffDays(e.examDate),
        custom: !!e.custom
      }
    })

    this.setData({
      nearest: nearest,
      myExamList: myExamList
    })
  },

  prevMonth() {
    let year = this.data.year
    let month = this.data.month - 1
    if (month < 1) {
      month = 12
      year = year - 1
    }
    this.buildCalendar(year, month)
  },

  nextMonth() {
    let year = this.data.year
    let month = this.data.month + 1
    if (month > 12) {
      month = 1
      year = year + 1
    }
    this.buildCalendar(year, month)
  },

  backToday() {
    const now = new Date()
    this.buildCalendar(now.getFullYear(), now.getMonth() + 1)
  },

  // 点击日历日期：弹出当天报名 / 考试安排
  tapDay(e) {
    const date = e.currentTarget.dataset.date
    if (!date) return

    const exams = storage.get(storage.KEYS.EXAMS, [])
    const events = []

    exams.forEach(function (exam) {
      if (exam.examDate === date) {
        events.push({
          key: exam.id + '-exam',
          id: exam.id,
          name: exam.name,
          category: exam.category,
          typeLabel: '考试日',
          type: 'exam',
          signText: '报名 ' + exam.signStart + ' 至 ' + exam.signEnd,
          custom: !!exam.custom
        })
      }
      if (date >= exam.signStart && date <= exam.signEnd) {
        let label = '报名期'
        if (date === exam.signStart) label = '报名开始'
        else if (date === exam.signEnd) label = '报名结束'
        events.push({
          key: exam.id + '-sign',
          id: exam.id,
          name: exam.name,
          category: exam.category,
          typeLabel: label,
          type: 'sign',
          signText: '考试日期 ' + exam.examDate,
          custom: !!exam.custom
        })
      }
    })

    const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][
      new Date(date + 'T00:00:00').getDay()
    ]

    this.setData({
      showDayPopup: true,
      dayPopup: {
        date: date,
        dateLabel: date + ' · ' + weekday,
        isToday: date === dateUtil.formatDate(new Date()),
        events: events
      }
    })
  },

  closeDayPopup() {
    this.setData({ showDayPopup: false })
  },

  // 阻止点击弹层内容时触发遮罩关闭
  noop() {},

  // 跳转到自建考证计划表单（可从日历选中日期带入考试日期）
  goCreatePlan() {
    const date = this.data.showDayPopup && this.data.dayPopup ? this.data.dayPopup.date : ''
    const url = date
      ? '../planEdit/planEdit?date=' + date
      : '../planEdit/planEdit'
    wx.navigateTo({ url: url })
  },

  // 跳转到考证详情页
  goDetail(e) {
    this.setData({ showDayPopup: false })
    wx.navigateTo({
      url: '../examDetail/examDetail?id=' + e.currentTarget.dataset.id
    })
  },

  // 切换到 tabBar 页面
  goTab(e) {
    wx.switchTab({
      url: e.currentTarget.dataset.url
    })
  }
})
