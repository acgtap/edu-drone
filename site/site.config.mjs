/**
 * 站点数据源（渲染器的唯一数据来源）
 *
 * 导航栏 / 底部 / 产品分类 / 品牌信息全部在这里维护，
 * 改一处，全站所有页面一起生效（由 scripts/build.mjs 渲染注入）。
 */

/** 品牌与页脚基础信息 */
export const BRAND = {
  name: '天鸢实验室',
  logo: 'assets/images/brand/tianyuan-lab-logo.png',
  logoAlt: '天鸢实验室抽象飞翼标志 logo',
  intro: '专注教育无人机与科研教学级无人机平台，为高校和培训机构提供可稳定飞行、可二次开发的工程化教学方案。',
  site: '官网：www.tianyuan.space',
  address: '地址：重庆市江津区福星大道建宇牛津3栋',
  invest: '我们正在寻求投资与项目合作，如有兴趣可微信交流。',
  wechat: '交流微信：Snownekoer',
  email: 'acgtrcaker@qq.com',
};

/** 产品分类（同时用于首页产品矩阵与导航栏「产品中心」下拉面板） */
export const PRODUCT_CATEGORIES = [
  {
    id: 'category-lab',
    title: '实验室建设',
    items: [
      { name: '四旋翼固定翼组装调试虚拟仿真实验室系统', short: '虚拟仿真实验室系统', href: 'products/virtual-simulation-lab.html' },
      { name: '实验室安全解决方案', short: '实验室安全解决方案', href: 'products/lab-safety-solution.html' },
      { name: '飞控测试与开发套件', short: '飞控测试与开发套件', href: 'products/flight-controller-kit.html' },
    ],
  },
  {
    id: 'category-research',
    title: '科研无人机',
    items: [
      { name: 'PX4 多旋翼教学开发平台', short: 'PX4 多旋翼教学开发平台', href: 'products/multirotor.html' },
      { name: '垂直起降固定翼教学平台', short: '垂直起降固定翼教学平台', href: 'products/vtol.html' },
      { name: '定制固定翼无人机模型设计制作试飞', short: '定制固定翼设计制作试飞', href: 'products/custom-fixed-wing.html' },
    ],
  },
  {
    id: 'category-teaching',
    title: '教学开发飞行平台',
    items: [
      { name: '天鸢 T-1 Python 编程无人机', short: '天鸢 T-1 Python 编程无人机', href: 'products/t1.html' },
      { name: '足球无人机竞技套件', short: '足球无人机竞技套件', href: 'products/soccer-drone.html' },
      { name: '安全教练飞行平台', short: '安全教练飞行平台', href: 'products/safe-trainer-platform.html' },
      { name: '固定翼教练飞行平台', short: '固定翼教练飞行平台', href: 'products/fixed-wing-trainer.html' },
      { name: 'F450 四轴开源 DIY 套件', short: 'F450 四轴开源 DIY 套件', href: 'products/f450.html' },
      { name: 'F550 六轴开源 DIY 套件', short: 'F550 六轴开源 DIY 套件', href: 'products/f550.html' },
    ],
  },
  {
    id: 'category-industry',
    title: '巡检与集群无人机',
    items: [
      { name: '笼形无人机', short: '笼形无人机', href: null, tag: '开发中' },
      { name: '集群无人机', short: '集群无人机', href: null, tag: '开发中' },
    ],
  },
];

/** 主导航 */
export const NAV_ITEMS = [
  { label: '首页', href: 'index.html', match: ['index.html'] },
  { label: '产品中心', type: 'dropdown', match: ['products/'] },
  { label: '文章', href: 'articles.html', match: ['articles.html', 'articles/'] },
  { label: '关于我们', href: 'about.html', match: ['about.html'] },
  { label: '联系我们', href: 'contact.html', match: ['contact.html'] },
];

/** 页脚栏目 */
export const FOOTER_COLUMNS = [
  {
    title: '合作与支持',
    links: [
      { label: '商务咨询', href: 'mailto:acgtrcaker@qq.com' },
      { label: '实验室定制', href: 'contact.html' },
      { label: '宣传册', href: 'brochure.html', blank: true },
      { label: '技术文档', href: 'docs/index.html' },
    ],
  },
  {
    title: '实验室建设',
    links: [
      { label: '虚拟仿真实验室系统', href: 'products/virtual-simulation-lab.html' },
      { label: '实验室安全解决方案', href: 'products/lab-safety-solution.html' },
      { label: '飞控测试与开发套件', href: 'products/flight-controller-kit.html' },
      { label: '安全教练飞行平台', href: 'products/safe-trainer-platform.html' },
      { label: '固定翼教练飞行平台', href: 'products/fixed-wing-trainer.html' },
    ],
  },
  {
    title: '科研与教学平台',
    links: [
      { label: '天鸢 T-1 Python 编程无人机', href: 'products/t1.html' },
      { label: 'PX4 多旋翼平台', href: 'products/multirotor.html' },
      { label: '垂直起降固定翼平台', href: 'products/vtol.html' },
      { label: '定制固定翼试飞', href: 'products/custom-fixed-wing.html' },
      { label: 'F450 四轴套件', href: 'products/f450.html' },
      { label: 'F550 六轴套件', href: 'products/f550.html' },
      { label: '足球无人机竞技套件', href: 'products/soccer-drone.html' },
      { label: '教学文章', href: 'articles.html' },
    ],
  },
];
