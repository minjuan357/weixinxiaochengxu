// utils/date.js —— 日期相关工具函数

// 数字补零：9 -> "09"
function pad(n) {
  return n < 10 ? '0' + n : '' + n
}

// 格式化日期为 yyyy-MM-dd
function formatDate(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
}

// 计算目标日期距今天的天数：今天为 0，明天为 1，已过期为负数
function diffDays(target) {
  if (!target) return 0
  const now = new Date()
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const t = new Date(target + 'T00:00:00')
  return Math.round((t.getTime() - base.getTime()) / 86400000)
}

// 生成某年某月的日历网格，前补空位、后补齐整周
function getMonthMatrix(year, month) {
  const first = new Date(year, month - 1, 1)
  const startWeek = first.getDay() // 0 表示周日
  const daysInMonth = new Date(year, month, 0).getDate()
  const cells = []
  let i
  for (i = 0; i < startWeek; i++) {
    cells.push({ day: '', empty: true })
  }
  for (i = 1; i <= daysInMonth; i++) {
    cells.push({
      day: i,
      date: year + '-' + pad(month) + '-' + pad(i),
      empty: false
    })
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: '', empty: true })
  }
  return cells
}

module.exports = {
  pad: pad,
  formatDate: formatDate,
  diffDays: diffDays,
  getMonthMatrix: getMonthMatrix
}
