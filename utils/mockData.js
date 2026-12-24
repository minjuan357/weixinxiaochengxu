// utils/mockData.js —— 内置模拟数据（不使用云服务，全部保存在本地）

// 考证信息
const exams = [
  {
    id: 1,
    name: '教师资格证（笔试）',
    category: '教资',
    signStart: '2027-01-05',
    signEnd: '2027-01-08',
    examDate: '2027-03-13',
    place: '各省市中小学教师资格考试考点',
    subjects: ['综合素质', '教育知识与能力', '学科知识与教学能力'],
    intro: '教师资格证是教育行业从业教师的许可证。笔试主要考查教育理念、法律法规、职业道德、文化素养以及教育教学能力。',
    tips: '建议先通读《综合素质》，再集中背诵《教育知识与能力》的核心考点，最后按学科刷真题。'
  },
  {
    id: 2,
    name: '全国计算机等级考试（二级）',
    category: '计算机二级',
    signStart: '2026-12-20',
    signEnd: '2026-12-30',
    examDate: '2027-03-27',
    place: '各省级承办机构指定考点',
    subjects: ['公共基础知识', 'C 语言程序设计', 'Office 高级应用'],
    intro: '计算机二级考试考查计算机基础知识与程序设计 / 办公软件应用能力，是大学生常见的技能证书之一。',
    tips: '选择题靠题库反复刷，操作题一定要在电脑上亲手练，注意考试环境的版本差异。'
  },
  {
    id: 3,
    name: 'CPA 注册会计师',
    category: 'CPA',
    signStart: '2027-04-01',
    signEnd: '2027-04-30',
    examDate: '2027-08-27',
    place: '各省会城市及部分地级市考点',
    subjects: ['会计', '审计', '财务成本管理', '经济法', '税法', '公司战略与风险管理'],
    intro: 'CPA 是国内含金量较高的财会类证书，专业阶段共六科，需要在连续五个考试年度内全部通过。',
    tips: '在校生可提前准备《会计》和《经济法》，按“会计 + 税法”“审计 + 战略”的组合报考更高效。'
  },
  {
    id: 4,
    name: '雅思 IELTS',
    category: '雅思',
    signStart: '2026-12-01',
    signEnd: '2027-01-10',
    examDate: '2027-01-16',
    place: '教育部考试中心指定雅思考点',
    subjects: ['听力', '阅读', '写作', '口语'],
    intro: '雅思是国际认可度较高的英语能力测试，常用于留学、交换和部分外企求职。',
    tips: '听力坚持精听 + 跟读，阅读重点练同义替换，写作按题型整理模板，口语每天开口练习 15 分钟。'
  }
]

// 学习资料
const materials = [
  { id: 1, examId: 1, title: '教资笔试《综合素质》历年真题（2019—2025）', type: '真题', size: '12.6 MB', downloads: 3280, collected: false, desc: '含答案解析，按年份整理，适合第一轮熟悉题型。', updated: '2026-11-20' },
  { id: 2, examId: 1, title: '教育知识与能力 · 高频考点速记手册', type: '笔记', size: '3.2 MB', downloads: 5120, collected: false, desc: '按章节提炼 120 个高频考点，附带记忆口诀。', updated: '2026-11-28' },
  { id: 3, examId: 2, title: '计算机二级 Office 高级应用操作题题库', type: '真题', size: '28.4 MB', downloads: 4680, collected: false, desc: 'Word、Excel、PPT 三大模块共 60 套操作题。', updated: '2026-12-01' },
  { id: 4, examId: 2, title: '二级 C 语言程序设计错题整理', type: '笔记', size: '2.1 MB', downloads: 1960, collected: false, desc: '覆盖指针、数组、结构体等易错知识点。', updated: '2026-10-15' },
  { id: 5, examId: 3, title: 'CPA《会计》基础班讲义（上）', type: '讲义', size: '18.8 MB', downloads: 2740, collected: false, desc: '长期股权投资、金融资产、收入等重难点章节。', updated: '2026-11-10' },
  { id: 6, examId: 3, title: 'CPA 六科备考计划模板', type: '模板', size: '0.6 MB', downloads: 3890, collected: false, desc: '按 12 周拆分的周计划表，可直接打印使用。', updated: '2026-09-30' },
  { id: 7, examId: 4, title: '雅思口语 Part 2 话题素材库', type: '笔记', size: '4.5 MB', downloads: 2360, collected: false, desc: '50 个高频话题 + 万能表达，附音频二维码。', updated: '2026-11-22' },
  { id: 8, examId: 4, title: '雅思写作 Task 2 高分范文 30 篇', type: '真题', size: '6.7 MB', downloads: 3050, collected: false, desc: '按观点类、讨论类、问题解决类分类整理。', updated: '2026-11-25' }
]

// 考友圈排行榜（模拟数据）
const leaderboard = [
  { name: '学习小达人', minutes: 1260, streak: 21 },
  { name: '上岸冲鸭', minutes: 980, streak: 15 },
  { name: '早八不困', minutes: 860, streak: 12 },
  { name: '考证人小林', minutes: 720, streak: 9 },
  { name: '每天进步一点点', minutes: 640, streak: 7 }
]

// 错题知识点分类
const knowledgePoints = {
  '教资': ['综合素质-职业理念', '综合素质-法律法规', '教育知识与能力-教育学', '教育知识与能力-心理学'],
  '计算机二级': ['公共基础知识', 'C 语言-指针', 'C 语言-数组', 'Office-Excel 函数'],
  'CPA': ['会计-长期股权投资', '会计-收入', '审计-风险评估', '税法-增值税'],
  '雅思': ['听力-同义替换', '阅读-判断题', '写作-观点类', '口语-Part 2']
}

// 初始错题（示例数据）
const mistakes = [
  { id: 1, subject: '教资', knowledgePoint: '综合素质-法律法规', image: '', note: '《教师法》中教师申诉的受理机关容易记混，整理成表格再背一遍。', mastered: false, date: '2026-12-09' },
  { id: 2, subject: '计算机二级', knowledgePoint: 'C 语言-指针', image: '', note: '指针与数组名的区别：数组名是常量指针，不能自增。', mastered: false, date: '2026-12-08' },
  { id: 3, subject: '雅思', knowledgePoint: '阅读-判断题', image: '', note: 'NOT GIVEN 与 FALSE 的区分：题干信息在原文中完全没有出现才是 NOT GIVEN。', mastered: true, date: '2026-12-06' }
]

// 默认用户信息
const defaultUser = {
  nickname: '闵娟',
  avatar: '',
  targetExam: 1
}

module.exports = {
  exams: exams,
  materials: materials,
  leaderboard: leaderboard,
  knowledgePoints: knowledgePoints,
  mistakes: mistakes,
  defaultUser: defaultUser
}
