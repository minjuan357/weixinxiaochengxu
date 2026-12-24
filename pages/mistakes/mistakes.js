// pages/mistakes/mistakes.js —— 错题本：拍照上传、知识点归类、掌握状态
const storage = require('../../utils/storage.js')
const dateUtil = require('../../utils/date.js')
const mock = require('../../utils/mockData.js')

Page({
  data: {
    subjects: ['全部', '教资', '计算机二级', 'CPA', '雅思'],
    activeSubject: '全部',
    list: [],
    total: 0,
    masteredCount: 0,
    showForm: false,
    form: {
      subjectOptions: ['教资', '计算机二级', 'CPA', '雅思'],
      subjectIndex: 0,
      knowledgePoints: [],
      kpIndex: 0,
      note: '',
      image: ''
    }
  },

  onShow() {
    this.loadList()
  },

  // 按科目筛选错题，并统计掌握情况
  loadList() {
    const mistakes = storage.get(storage.KEYS.MISTAKES, [])
    const active = this.data.activeSubject
    const list = mistakes.filter(function (item) {
      return active === '全部' || item.subject === active
    })
    this.setData({
      list: list,
      total: mistakes.length,
      masteredCount: mistakes.filter(function (item) {
        return item.mastered
      }).length
    })
  },

  switchSubject(e) {
    this.setData({ activeSubject: e.currentTarget.dataset.subject })
    this.loadList()
  },

  // 打开新增错题表单
  openForm() {
    const subjects = this.data.form.subjectOptions
    this.setData({
      showForm: true,
      form: {
        subjectOptions: subjects,
        subjectIndex: 0,
        knowledgePoints: mock.knowledgePoints[subjects[0]] || [],
        kpIndex: 0,
        note: '',
        image: ''
      }
    })
  },

  closeForm() {
    this.setData({ showForm: false })
  },

  noop() {},

  // 切换科目时联动知识点列表
  onSubjectChange(e) {
    const index = Number(e.detail.value)
    const subject = this.data.form.subjectOptions[index]
    this.setData({
      'form.subjectIndex': index,
      'form.kpIndex': 0,
      'form.knowledgePoints': mock.knowledgePoints[subject] || []
    })
  },

  onKpChange(e) {
    this.setData({ 'form.kpIndex': Number(e.detail.value) })
  },

  onNoteInput(e) {
    this.setData({ 'form.note': e.detail.value })
  },

  // 拍照或从相册选择图片，并保存到小程序本地文件目录
  chooseImage() {
    const self = this
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success(res) {
        const tempPath = res.tempFiles[0].tempFilePath
        const fs = wx.getFileSystemManager()
        const filePath = wx.env.USER_DATA_PATH + '/mistake_' + Date.now() + '.jpg'
        fs.saveFile({
          tempFilePath: tempPath,
          filePath: filePath,
          success(saveRes) {
            self.setData({ 'form.image': saveRes.savedFilePath })
          },
          fail() {
            // 保存失败时退化为临时路径，保证当前会话可用
            self.setData({ 'form.image': tempPath })
          }
        })
      }
    })
  },

  removeImage() {
    this.setData({ 'form.image': '' })
  },

  // 预览错题图片
  previewImage(e) {
    wx.previewImage({
      urls: [e.currentTarget.dataset.src]
    })
  },

  // 保存错题
  saveMistake() {
    const form = this.data.form
    if (!form.image && !form.note.trim()) {
      wx.showToast({ title: '请上传错题图片或填写笔记', icon: 'none' })
      return
    }

    const subject = form.subjectOptions[form.subjectIndex]
    const knowledgePoint = form.knowledgePoints[form.kpIndex] || '未分类'
    const mistakes = storage.get(storage.KEYS.MISTAKES, [])

    mistakes.unshift({
      id: Date.now(),
      subject: subject,
      knowledgePoint: knowledgePoint,
      image: form.image,
      note: form.note.trim(),
      mastered: false,
      date: dateUtil.formatDate(new Date())
    })

    storage.set(storage.KEYS.MISTAKES, mistakes)
    this.setData({ showForm: false })
    this.loadList()
    wx.showToast({ title: '已加入错题本', icon: 'success' })
  },

  // 标记已掌握 / 重新复习
  toggleMastered(e) {
    const id = e.currentTarget.dataset.id
    const mistakes = storage.get(storage.KEYS.MISTAKES, [])
    const result = mistakes.filter(function (item) {
      return item.id === id
    })
    if (!result.length) return

    result[0].mastered = !result[0].mastered
    storage.set(storage.KEYS.MISTAKES, mistakes)
    this.loadList()
    wx.showToast({
      title: result[0].mastered ? '已标记掌握' : '已加入复习',
      icon: 'none'
    })
  },

  // 删除错题
  removeMistake(e) {
    const self = this
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除错题',
      content: '确定要删除这道错题吗？',
      confirmColor: '#F45B69',
      success(res) {
        if (!res.confirm) return
        let mistakes = storage.get(storage.KEYS.MISTAKES, [])
        mistakes = mistakes.filter(function (item) {
          return item.id !== id
        })
        storage.set(storage.KEYS.MISTAKES, mistakes)
        self.loadList()
        wx.showToast({ title: '已删除', icon: 'none' })
      }
    })
  }
})
