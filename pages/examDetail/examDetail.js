// pages/examDetail/examDetail.js —— 考证详情页
const storage = require('../../utils/storage.js')
const dateUtil = require('../../utils/date.js')

Page({
  data: {
    examId: null,
    exam: null,
    joined: false,
    signDays: 0,
    examDays: 0,
    signStatus: '',
    loadError: false
  },

  onLoad(options) {
    this.loadExam(Number(options.id))
  },

  // 从自建计划页返回时刷新详情，避免显示旧数据
  onShow() {
    if (this.data.examId) {
      this.loadExam(this.data.examId)
    }
  },

  loadExam(id) {
    const exams = storage.get(storage.KEYS.EXAMS, [])
    const result = exams.filter(function (item) {
      return item.id === id
    })

    if (!result.length) {
      this.setData({ examId: id, exam: null, loadError: true })
      return
    }

    const exam = result[0]
    const myIds = storage.get(storage.KEYS.MY_EXAMS, [])
    const signDays = dateUtil.diffDays(exam.signStart)
    const signEndDays = dateUtil.diffDays(exam.signEnd)

    let signStatus = '报名已结束'
    if (signDays > 0) {
      signStatus = '距报名开始还有 ' + signDays + ' 天'
    } else if (signEndDays >= 0) {
      signStatus = '报名进行中，还剩 ' + (signEndDays + 1) + ' 天'
    }

    this.setData({
      examId: id,
      exam: exam,
      joined: myIds.indexOf(id) >= 0,
      signDays: signDays,
      examDays: dateUtil.diffDays(exam.examDate),
      signStatus: signStatus,
      loadError: false
    })
  },

  // 加入 / 移出我的考证计划
  toggleJoin() {
    const id = this.data.exam.id
    const myIds = storage.get(storage.KEYS.MY_EXAMS, [])
    const index = myIds.indexOf(id)

    if (index >= 0) {
      myIds.splice(index, 1)
      storage.set(storage.KEYS.MY_EXAMS, myIds)
      this.setData({ joined: false })
      wx.showToast({ title: '已移出计划', icon: 'none' })
    } else {
      myIds.push(id)
      storage.set(storage.KEYS.MY_EXAMS, myIds)
      this.setData({ joined: true })
      wx.showToast({ title: '已加入计划', icon: 'success' })
    }
  },

  // 编辑自建考证计划
  editPlan() {
    wx.navigateTo({
      url: '../planEdit/planEdit?id=' + this.data.exam.id
    })
  },

  // 删除自建考证计划：同步清理 exams 与 myExams
  removePlan() {
    const self = this
    const id = this.data.exam.id
    wx.showModal({
      title: '删除考证计划',
      content: '删除后将同时移除日历标记与倒计时，确定继续吗？',
      confirmColor: '#F45B69',
      success(res) {
        if (!res.confirm) return
        const exams = storage.get(storage.KEYS.EXAMS, [])
        const myIds = storage.get(storage.KEYS.MY_EXAMS, [])
        storage.set(storage.KEYS.EXAMS, exams.filter(function (item) {
          return item.id !== id
        }))
        storage.set(storage.KEYS.MY_EXAMS, myIds.filter(function (item) {
          return item !== id
        }))
        wx.showToast({ title: '计划已删除', icon: 'success' })
        setTimeout(function () { wx.navigateBack() }, 400)
      }
    })
  },

  // 去资料库找对应资料
  goMaterials() {
    wx.switchTab({ url: '../materials/materials' })
  },

  // 返回考证日历
  goCalendar() {
    wx.switchTab({ url: '../index/index' })
  }
})
