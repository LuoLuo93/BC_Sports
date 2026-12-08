import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useTabStore } from '@/stores/tab'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { requiresAuth: false }
  },
  // 移动端 H5(独立布局,不进 MainLayout)。徒步值排名是对外分享的免登录外链;
  // 后续接真实接口时,后端需在 Shiro filterChainDefinitionMap 把对应接口放行为 anon
  {
    path: '/points',
    name: 'MobileRank',
    component: () => import('@/views/mobile/MobileRank.vue'),
    meta: { pageTitle: '徒步值排名', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'Dashboard', component: () => import('@/views/dashboard/Index.vue'), meta: { pageTitle: '数据驾驶舱' } },
      // System
      { path: 'system/menu', name: 'MenuManagement', component: () => import('@/views/system/Menu.vue'), meta: { pageTitle: '菜单管理' } },
      { path: 'system/user', name: 'UserManagement', component: () => import('@/views/system/User.vue'), meta: { pageTitle: '用户管理' } },
      { path: 'system/role', name: 'RoleManagement', component: () => import('@/views/system/Role.vue'), meta: { pageTitle: '角色管理' } },
      { path: 'system/dept', name: 'DeptManagement', component: () => import('@/views/system/Dept.vue'), meta: { pageTitle: '部门管理' } },
      { path: 'system/dict', name: 'DictManagement', component: () => import('@/views/system/Dict.vue'), meta: { pageTitle: '字典管理' } },
      { path: 'system/log', name: 'LogManagement', component: () => import('@/views/system/Log.vue'), meta: { pageTitle: '操作日志' } },
      { path: 'system/online-user', name: 'OnlineUser', component: () => import('@/views/system/OnlineUser.vue'), meta: { pageTitle: '在线用户' } },
      // BI
      { path: 'bi/management', name: 'BiManagement', component: () => import('@/views/bi/Management.vue'), meta: { pageTitle: '品牌与渠道' } },
      { path: 'bi/entity-channel', name: 'EntityChannel', component: () => import('@/views/bi/EntityChannel.vue'), meta: { pageTitle: '实体渠道' } },
      { path: 'bi/entity-channel/form', name: 'EntityChannelForm', component: () => import('@/views/bi/EntityChannelForm.vue'), meta: { pageTitle: '渠道表单' } },
      { path: 'bi/erp-store', name: 'ErpStore', component: () => import('@/views/bi/ErpStore.vue'), meta: { pageTitle: '店仓管理' } },
      { path: 'bi/erp-customer', name: 'ErpCustomer', component: () => import('@/views/bi/ErpCustomer.vue'), meta: { pageTitle: '客户管理' } },
      { path: 'bi/first-add', name: 'FirstAddImport', component: () => import('@/views/bi/FirstAddImport.vue'), meta: { pageTitle: '客户首次添加导入' } },
      { path: 'bi/retail-supervisor', name: 'RetailSupervisor', component: () => import('@/views/bi/RetailSupervisor.vue'), meta: { pageTitle: '零售主管管理' } },
      { path: 'bi/goods-data', name: 'GoodsDataImport', component: () => import('@/views/bi/GoodsDataImport.vue'), meta: { pageTitle: '货品资料导入' } },
      { path: 'bi/shop-daily-budget', name: 'ShopDailyBudget', component: () => import('@/views/bi/ShopDailyBudget.vue'), meta: { pageTitle: '店铺日预算' } },
      { path: 'bi/dw-sales', name: 'DwSalesMain', component: () => import('@/views/bi/DwSalesMain.vue'), meta: { pageTitle: '数仓销售查看' } },
      { path: 'bi/dw-sales/edit', name: 'DwSalesMainEdit', component: () => import('@/views/bi/DwSalesMainEdit.vue'), meta: { pageTitle: '编辑销售明细' } },
      { path: 'bi/dw-stock', name: 'DwStockDaily', component: () => import('@/views/bi/DwStockDaily.vue'), meta: { pageTitle: '数仓库存查询' } },
      { path: 'bi/talent-store', name: 'TalentStore', component: () => import('@/views/bi/TalentStore.vue'), meta: { pageTitle: '达人店铺管理' } },
      { path: 'bi/store-whitelist', name: 'StoreWhitelist', component: () => import('@/views/bi/StoreWhitelist.vue'), meta: { pageTitle: '自提店铺白名单' } },
      // 数字大屏
      { path: 'big-screen/sales-overview', name: 'SalesOverview', component: () => import('@/views/bigscreen/SalesOverview.vue'), meta: { pageTitle: '销售总览' } },
      // IHR
      { path: 'ihr/employee-management', name: 'IhrEmployee', component: () => import('@/views/ihr/EmployeeManagement.vue'), meta: { pageTitle: '员工管理' } },
      { path: 'ihr/onboarding-management', name: 'IhrOnboarding', component: () => import('@/views/ihr/OnboardingManagement.vue'), meta: { pageTitle: '入职管理' } },
      { path: 'ihr/adjustment-management', name: 'IhrAdjustment', component: () => import('@/views/ihr/AdjustmentManagement.vue'), meta: { pageTitle: '调岗管理' } },
      { path: 'ihr/leaving-management', name: 'IhrLeaving', component: () => import('@/views/ihr/LeavingManagement.vue'), meta: { pageTitle: '离职管理' } },
      { path: 'ihr/onboarding-exclusion', name: 'IhrOnboardingExclusion', component: () => import('@/views/ihr/Exclusion.vue'), meta: { exclusionType: 1, pageTitle: '入职排除' } },
      { path: 'ihr/leaving-exclusion', name: 'IhrLeavingExclusion', component: () => import('@/views/ihr/Exclusion.vue'), meta: { exclusionType: 2, pageTitle: '离职排除' } },
      // QYWX
      { path: 'qywx/customer-tag', name: 'CustomerTag', component: () => import('@/views/qywx/CustomerTag.vue'), meta: { pageTitle: '客户标签' } },
      { path: 'qywx/follow-user', name: 'FollowUserList', component: () => import('@/views/qywx/FollowUserList.vue'), meta: { pageTitle: '客户联系成员' } },
      { path: 'qywx/group-chat', name: 'GroupChatList', component: () => import('@/views/qywx/GroupChatList.vue'), meta: { pageTitle: '群聊管理' } },
      { path: 'qywx/moment', name: 'MomentList', component: () => import('@/views/qywx/MomentList.vue'), meta: { pageTitle: '朋友圈管理' } },
      // NxCRM
      { path: 'nxcrm/customer-tag', name: 'NxcrmCustomerTag', component: () => import('@/views/nxcrm/CustomerTag.vue'), meta: { pageTitle: '南讯打标签' } },
      { path: 'nxcrm/member-tag', name: 'NxcrmMemberTag', component: () => import('@/views/nxcrm/MemberTagManagement.vue'), meta: { pageTitle: '会员标签管理' } },
      // Sticker
      { path: 'sticker/print', name: 'StickerPrintList', component: () => import('@/views/sticker/PrintApplication.vue'), meta: { pageTitle: '贴纸打印' } },
      { path: 'sticker/print/:orderId', name: 'StickerPrintDetail', component: () => import('@/views/sticker/PrintDetail.vue'), meta: { pageTitle: '申请单详情' } },
      { path: 'sticker/data', name: 'StickerData', component: () => import('@/views/sticker/StickerData.vue'), meta: { pageTitle: '贴纸资料维护' } },
      { path: 'sticker/data/:materialNumber', name: 'StickerDataDetail', component: () => import('@/views/sticker/StickerDataDetail.vue'), meta: { pageTitle: '贴纸资料详情' } },
      { path: 'sticker/brand-template', name: 'BrandTemplateMatch', component: () => import('@/views/sticker/BrandTemplateMatch.vue'), meta: { pageTitle: '品牌模板关系' } },
      { path: 'sticker/size-group', name: 'StickerSizeGroup', component: () => import('@/views/sticker/SizeGroup.vue'), meta: { pageTitle: '矫正尺码组维护' } },
      { path: 'sticker/agent', name: 'AgentMonitor', component: () => import('@/views/sticker/AgentMonitor.vue'), meta: { pageTitle: 'Agent 监控' } },
      { path: 'sticker/field-mapping', name: 'FieldMapping', component: () => import('@/views/sticker/FieldMapping.vue'), meta: { pageTitle: '字段映射配置' } },
      // Monitor
      { path: 'monitor/schedule', name: 'Schedule', component: () => import('@/views/monitor/Schedule.vue'), meta: { pageTitle: '定时任务' } },
      { path: 'monitor/system', name: 'SystemMonitor', component: () => import('@/views/monitor/SystemMonitor.vue'), meta: { pageTitle: '系统监控' } },
      { path: 'monitor/jenkins', name: 'JenkinsJobs', component: () => import('@/views/monitor/JenkinsJobs.vue'), meta: { pageTitle: 'Jenkins监控' } },
      // Statistics
      { path: 'statistics', name: 'Statistics', component: () => import('@/views/statistics/Statistics.vue'), meta: { pageTitle: '数据统计' } },
      { path: 'report', name: 'Report', component: () => import('@/views/statistics/Report.vue'), meta: { pageTitle: '报表中心' } },
      // ERP
      { path: 'erp/employee-management', name: 'ErpEmployee', component: () => import('@/views/erp/EmployeeManagement.vue'), meta: { pageTitle: 'ERP员工' } },
      { path: 'erp/lz-customer', name: 'LzCustomer', component: () => import('@/views/erp/LzCustomer.vue'), meta: { pageTitle: '揽众资料' } },
      { path: 'erp/estimated-cost', name: 'ErpEstimatedCost', component: () => import('@/views/erp/EstimatedCost.vue'), meta: { pageTitle: '预估成本管理' } },
      // HK ERP（旧版直写链路，移植自 interfaceForHK）
      { path: 'hkerp/personnel-sync', name: 'HkPersonnelSync', component: () => import('@/views/hkerp/PersonnelSync.vue'), meta: { pageTitle: 'HK ERP同步' } },
      // BC好玩家
      { path: 'bcp/sport-points', name: 'BcpSportPointsImport', component: () => import('@/views/bcp/SportPointsImport.vue'), meta: { pageTitle: '运动积分导入' } },
      // User
      { path: 'profile', name: 'Profile', component: () => import('@/views/user/Profile.vue'), meta: { pageTitle: '个人中心' } },
      { path: 'settings', name: 'Settings', component: () => import('@/views/user/Settings.vue'), meta: { pageTitle: '系统设置' } }
    ]
  },
  { path: '/403', name: 'Forbidden', component: () => import('@/views/error/403.vue'), meta: { requiresAuth: false } },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/error/404.vue'), meta: { requiresAuth: false } }
]

const router = createRouter({
  history: createWebHistory('/bcsports/'),
  routes
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth === false) {
    next()
    return
  }

  if (!authStore.isAuthenticated) {
    try {
      await authStore.fetchSessionInfo()
      next()
    } catch {
      useTabStore().clearAll()
      // 带上回跳地址,登录成功后原路返回(如手机上直接打开 /points)
      next({ path: '/login', query: { redirect: to.fullPath } })
    }
  } else {
    next()
  }
})

export default router
