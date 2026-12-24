// pages/materials/materials.js —— 资料库：分类、搜索、收藏、详情
const storage = require('../../utils/storage.js')

const TYPE_ICON = {
  '真题': '📄',
  '笔记': '📒',
  '讲义': '📘',
  '模板': '🧩'
}

Page({
  data: {
    categories: ['全部', '教资', '计算机二级', 'CPA', '雅思'],
    activeCategory: '全部',
    keyword: '',
    list: [],
    total: 0,
    collectedCount: 0,
    selected: null
  },

  onShow() {
    this.loadList()
  },

  // 按分类和关键词过滤资料
  loadList() {
    const self = this
    const materials = storage.get(storage.KEYS.MATERIALS, [])
    const exams = storage.get(storage.KEYS.EXAMS, [])
    const categoryMap = {}
    exams.forEach(function (exam) {
      categoryMap[exam.id] = exam.category
    })

    const active = this.data.activeCategory
    const keyword = this.data.keyword.trim().toLowerCase()

    const list = materials.filter(function (item) {
      const category = categoryMap[item.examId] || ''
      const categoryOk = active === '全部' || category === active
      const keywordOk = !keyword || item.title.toLowerCase().indexOf(keyword) >= 0
      return categoryOk && keywordOk
    }).map(function (item) {
      return Object.assign({}, item, {
        category: categoryMap[item.examId],
        typeIcon: TYPE_ICON[item.type] || '📄'
      })
    })

    this.setData({
      list: list,
      total: materials.length,
      collectedCount: materials.filter(function (item) {
        return item.collected
      }).length
    })
  },

  switchCategory(e) {
    this.setData({ activeCategory: e.currentTarget.dataset.cat })
    this.loadList()
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value })
    this.loadList()
  },

  clearSearch() {
    this.setData({ keyword: '' })
    this.loadList()
  },

  // 收藏 / 取消收藏
  toggleCollect(e) {
    const id = e.currentTarget.dataset.id
    const materials = storage.get(storage.KEYS.MATERIALS, [])
    const result = materials.filter(function (item) {
      return item.id === id
    })
    if (!result.length) return

    result[0].collected = !result[0].collected
    storage.set(storage.KEYS.MATERIALS, materials)

    // 如果详情弹层正打开，同步更新弹层里的收藏状态
    let selected = this.data.selected
    if (selected && selected.id === id) {
      selected = Object.assign({}, selected, { collected: result[0].collected })
    }

    this.setData({ selected: selected })
    this.loadList()
    wx.showToast({
      title: result[0].collected ? '已收藏' : '已取消收藏',
      icon: 'none'
    })
  },

  openDetail(e) {
    const id = e.currentTarget.dataset.id
    const result = this.data.list.filter(function (item) {
      return item.id === id
    })
    if (result.length) {
      this.setData({ selected: result[0] })
    }
  },

  closeDetail() {
    this.setData({ selected: null })
  },

  // 阻止点击弹层内容时触发遮罩关闭
  noop() {},

  preview() {
    wx.showToast({ title: '示例资料暂不支持预览', icon: 'none' })
  }
})
