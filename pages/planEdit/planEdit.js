// pages/planEdit/planEdit.js —— 自建 / 编辑考证计划
const storage = require('../../utils/storage.js')
const dateUtil = require('../../utils/date.js')

const CATEGORIES = ['教资', '计算机二级', 'CPA', '雅思', '其他']
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// 日期字符串合法性校验（防止 2027-02-30 这类无效日期）
function isValidDate(str) {
  if (!DATE_RE.test(str)) return false
  const d = new Date(str + 'T00:00:00')
  if (isNaN(d.getTime())) return false
  return dateUtil.formatDate(d) === str
}

// 以今天为基准偏移若干天，返回 yyyy-MM-dd
function addDays(base, offset) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset)
  return dateUtil.formatDate(d)
}

Page({
  data: {
    id: null,
    isEdit: false,
    categories: CATEGORIES,
    categoryIndex: 0,
    name: '',
    signStart: '',
    signEnd: '',
    examDate: '',
    place: '',
    subjectsText: '',
    intro: '',
    tips: '',
    errorMsg: ''
  },

  onLoad(options) {
    const now = new Date()
    const defaults = {
      signStart: dateUtil.formatDate(now),
      signEnd: addDays(now, 7),
      examDate: addDays(now, 90)
    }

    const id = Number(options && options.id)
    if (id) {
      const exams = storage.get(storage.KEYS.EXAMS, [])
      const result = exams.filter(function (item) {
        return item.id === id && item.custom
      })
      if (!result.length) {
        wx.showToast({ title: '该计划不存在或不可编辑', icon: 'none' })
        setTimeout(function () { wx.navigateBack() }, 800)
        return
      }

      const exam = result[0]
      const catIdx = CATEGORIES.indexOf(exam.category)
      this.setData({
        id: exam.id,
        isEdit: true,
        categoryIndex: catIdx >= 0 ? catIdx : CATEGORIES.length - 1,
        name: exam.name || '',
        signStart: exam.signStart || defaults.signStart,
        signEnd: exam.signEnd || defaults.signEnd,
        examDate: exam.examDate || defaults.examDate,
        place: exam.place || '',
        subjectsText: (exam.subjects || []).join('、'),
        intro: exam.intro || '',
        tips: exam.tips || ''
      })
      wx.setNavigationBarTitle({ title: '编辑考证计划' })
    } else {
      // 从日历某一天点进来创建时，预填该日期为考试日期
      const picked = options && options.date
      if (picked && isValidDate(picked)) {
        defaults.examDate = picked
        if (picked >= defaults.signStart) {
          defaults.signEnd = defaults.signEnd <= picked ? defaults.signEnd : picked
        } else {
          defaults.signStart = addDays(new Date(picked + 'T00:00:00'), -7)
          defaults.signEnd = picked
        }
      }
      this.setData(defaults)
      wx.setNavigationBarTitle({ title: '新建考证计划' })
    }
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value, errorMsg: '' })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    const patch = { errorMsg: '' }
    patch[field] = e.detail.value
    this.setData(patch)
  },

  onCategoryChange(e) {
    this.setData({ categoryIndex: Number(e.detail.value) })
  },

  onDateChange(e) {
    const field = e.currentTarget.dataset.field
    const patch = { errorMsg: '' }
    patch[field] = e.detail.value
    this.setData(patch)
  },

  // 校验表单并写入 exams（自建计划带 custom: true 标记）
  save() {
    const data = this.data
    const name = (data.name || '').trim()
    const signStart = data.signStart
    const signEnd = data.signEnd
    const examDate = data.examDate

    if (!name) {
      this.setData({ errorMsg: '请填写考试名称' })
      return
    }
    if (!isValidDate(signStart) || !isValidDate(signEnd) || !isValidDate(examDate)) {
      this.setData({ errorMsg: '请选择完整的报名与考试日期' })
      return
    }
    if (signStart > signEnd) {
      this.setData({ errorMsg: '报名开始日期不能晚于报名结束日期' })
      return
    }
    if (signEnd > examDate) {
      this.setData({ errorMsg: '报名结束日期不能晚于考试日期' })
      return
    }

    const subjects = (data.subjectsText || '')
      .split(/[、,，;；\s]+/)
      .map(function (s) { return s.trim() })
      .filter(function (s) { return s.length > 0 })

    const exams = storage.get(storage.KEYS.EXAMS, [])
    const payload = {
      name: name,
      category: data.categories[data.categoryIndex],
      signStart: signStart,
      signEnd: signEnd,
      examDate: examDate,
      place: (data.place || '').trim() || '待定',
      subjects: subjects,
      intro: (data.intro || '').trim() || '自建考证计划，按报名与考试节点安排备考。',
      tips: (data.tips || '').trim() || '按倒计时拆分复习任务，报名前记得核对考试通知。',
      custom: true
    }

    let id = data.id
    let nextExams

    if (id) {
      const exists = exams.some(function (item) { return item.id === id && item.custom })
      if (!exists) {
        this.setData({ errorMsg: '原计划已被删除，请返回后重新创建' })
        return
      }
      nextExams = exams.map(function (item) {
        if (item.id === id) {
          return Object.assign({}, item, payload)
        }
        return item
      })
    } else {
      id = exams.reduce(function (max, item) {
        return Math.max(max, Number(item.id) || 0)
      }, 0) + 1
      payload.id = id
      nextExams = exams.concat([payload])
    }

    storage.set(storage.KEYS.EXAMS, nextExams)

    // 新建计划默认加入「我的考证计划」，编辑时保留原有加入状态
    if (!data.id) {
      const myIds = storage.get(storage.KEYS.MY_EXAMS, [])
      if (myIds.indexOf(id) < 0) {
        myIds.push(id)
        storage.set(storage.KEYS.MY_EXAMS, myIds)
      }
    }

    wx.showToast({ title: data.isEdit ? '计划已更新' : '计划已创建', icon: 'success' })
    setTimeout(function () { wx.navigateBack() }, 400)
  }
})
