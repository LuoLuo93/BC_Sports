<template>
  <div class="page-container">
    <el-tabs v-model="activeTab" class="erp-tabs">
      <!-- 入职 -->
      <el-tab-pane label="入职" name="onboarding">
        <el-card shadow="never" class="search-card">
          <el-form :model="onboardQuery" inline>
            <el-form-item label="员工姓名">
              <el-input v-model="onboardQuery.staffName" placeholder="请输入员工姓名" clearable @keyup.enter="handleOnboardSearch" />
            </el-form-item>
            <el-form-item label="员工编号">
              <el-input v-model="onboardQuery.staffNo" placeholder="请输入员工编号" clearable @keyup.enter="handleOnboardSearch" />
            </el-form-item>
            <el-form-item label="同步状态">
              <el-select v-model="onboardQuery.syncStatus" placeholder="全部" clearable >
                <el-option label="未同步" :value="0" />
                <el-option label="已同步" :value="1" />
                <el-option label="同步失败" :value="2" />
                <el-option label="已跳过" :value="3" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :icon="Search" @click="handleOnboardSearch">搜索</el-button>
              <el-button :icon="RefreshRight" @click="resetOnboardQuery">重置</el-button>
              <el-button v-if="hasPermission('erp:employee:sync')" type="success" size="small" :icon="Refresh" :loading="ihrSyncLoading" @click="handleSyncIhr">从IHR同步</el-button>
              <el-button v-if="hasPermission('erp:employee:sync')" type="warning" size="small" :icon="Refresh" :loading="erpSyncLoading" @click="handleSyncErp">同步到ERP</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card shadow="never">
          <template #header>
            <div class="card-header-row">
              <span class="card-header-title">入职人员</span>
            </div>
          </template>
          <div class="table-responsive">
            <el-table v-loading="onboardLoading" :data="onboardData" border stripe empty-text="暂无数据">
              <el-table-column label="#" width="50" align="center">
                <template #default="{ $index }">{{ (onboardQuery.pageNum - 1) * onboardQuery.pageSize + $index + 1 }}</template>
              </el-table-column>
              <el-table-column prop="staffName" label="员工姓名" min-width="80" />
              <el-table-column prop="staffNo" label="员工编号" min-width="90" />
              <el-table-column prop="mobileNo" label="手机号" width="130" />
              <el-table-column prop="departmentName" label="部门" min-width="140" />
              <el-table-column prop="positionName" label="职位" min-width="90">
                <template #default="{ row }">{{ row.positionName || '-' }}</template>
              </el-table-column>
              <el-table-column label="入职日期" width="110" align="center">
                <template #default="{ row }">{{ row.dateLabel || '-' }}</template>
              </el-table-column>
              <el-table-column label="员工状态" width="100" align="center">
                <template #default="{ row }">
                  <el-tag :type="row.staffStatus === 'IN_SERVICE' ? 'success' : 'danger'" size="small">
                    {{ row.staffStatus === 'IN_SERVICE' ? '在职' : '离职' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="同步状态" width="110" align="center">
                <template #default="{ row }">
                  <el-tooltip v-if="row.syncStatus === 2 && row.errorMessage" :content="row.errorMessage" placement="top">
                  <el-tag :type="syncStatusTag(row.syncStatus)" size="small">{{ syncStatusLabel(row.syncStatus) }}</el-tag>
                </el-tooltip>
                <el-tag v-else :type="syncStatusTag(row.syncStatus)" size="small">{{ syncStatusLabel(row.syncStatus) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="syncTime" label="同步时间" width="180" align="center">
                <template #default="{ row }">{{ formatTime(row.syncTime) }}</template>
              </el-table-column>
              <el-table-column label="操作" width="200" align="center" fixed="right">
                <template #default="{ row }">
                  <el-button v-if="row.syncStatus !== 1 && (row.staffStatus === 'IN_SERVICE' || row.staffStatus === 'PROBATION') && hasPermission('erp:employee:sync')" type="primary" plain size="small" @click="handleOnboardSyncOne(row)">同步ERP</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="pagination-wrapper--sm">
            <el-pagination v-model:current-page="onboardQuery.pageNum" v-model:page-size="onboardQuery.pageSize" :total="onboardTotal" :page-sizes="PAGE_SIZES" layout="total, sizes, prev, pager, next" @size-change="handleOnboardSearch" @current-change="loadOnboardData" />
          </div>
        </el-card>
      </el-tab-pane>

        <!-- 变动 -->
        <el-tab-pane label="变动" name="adjustment" lazy>
          <el-card shadow="never" class="search-card">
            <el-form :model="adjQuery" inline>
              <el-form-item label="员工姓名">
                <el-input v-model="adjQuery.staffName" placeholder="请输入员工姓名" clearable @keyup.enter="handleAdjSearch" />
              </el-form-item>
              <el-form-item label="员工编号">
                <el-input v-model="adjQuery.staffNo" placeholder="请输入员工编号" clearable @keyup.enter="handleAdjSearch" />
              </el-form-item>
              <el-form-item label="同步状态">
                <el-select v-model="adjQuery.syncStatus" placeholder="全部" clearable >
                  <el-option label="未同步" :value="0" />
                  <el-option label="已同步" :value="1" />
                  <el-option label="同步失败" :value="2" />
                  <el-option label="已跳过" :value="3" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :icon="Search" @click="handleAdjSearch">搜索</el-button>
                <el-button :icon="RefreshRight" @click="resetAdjQuery">重置</el-button>
                <el-button v-if="hasPermission('erp:employee:sync')" type="success" size="small" :icon="Refresh" :loading="ihrSyncLoading" @click="handleSyncIhr">从IHR同步</el-button>
                <el-button v-if="hasPermission('erp:employee:sync')" type="warning" size="small" :icon="Refresh" :loading="erpSyncLoading" @click="handleSyncErp">同步到ERP</el-button>
              </el-form-item>
            </el-form>
          </el-card>

          <el-card shadow="never">
            <template #header>
              <div class="card-header-row">
                <span class="card-header-title">变动人员</span>
              </div>
            </template>
            <div class="table-responsive">
              <el-table v-loading="adjLoading" :data="adjData" border stripe empty-text="暂无数据">
              <el-table-column label="#" width="50" align="center">
                <template #default="{ $index }">{{ (adjQuery.pageNum - 1) * adjQuery.pageSize + $index + 1 }}</template>
              </el-table-column>
              <el-table-column prop="staffName" label="员工姓名" min-width="80" />
              <el-table-column prop="staffNo" label="员工编号" min-width="90" />
              <el-table-column prop="mobileNo" label="手机号" width="130" />
              <el-table-column prop="departmentName" label="部门" min-width="140" />
              <el-table-column prop="positionName" label="职位" min-width="90">
                <template #default="{ row }">{{ row.positionName || '-' }}</template>
              </el-table-column>
              <el-table-column label="变动日期" width="110" align="center">
                <template #default="{ row }">{{ row.dateLabel || '-' }}</template>
              </el-table-column>
              <el-table-column label="员工状态" width="100" align="center">
                <template #default="{ row }">
                  <el-tag :type="row.staffStatus === 'IN_SERVICE' ? 'success' : 'danger'" size="small">
                    {{ row.staffStatus === 'IN_SERVICE' ? '在职' : '离职' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="同步状态" width="110" align="center">
                <template #default="{ row }">
                  <el-tooltip v-if="row.syncStatus === 2 && row.errorMessage" :content="row.errorMessage" placement="top">
                  <el-tag :type="syncStatusTag(row.syncStatus)" size="small">{{ syncStatusLabel(row.syncStatus) }}</el-tag>
                </el-tooltip>
                <el-tag v-else :type="syncStatusTag(row.syncStatus)" size="small">{{ syncStatusLabel(row.syncStatus) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="syncTime" label="同步时间" width="180" align="center">
                <template #default="{ row }">{{ formatTime(row.syncTime) }}</template>
              </el-table-column>
              <el-table-column label="操作" width="200" align="center" fixed="right">
                <template #default="{ row }">
                  <el-button v-if="row.syncStatus !== 1 && (row.staffStatus === 'IN_SERVICE' || row.staffStatus === 'PROBATION') && hasPermission('erp:employee:sync')" type="primary" plain size="small" @click="handleAdjSyncOne(row)">同步ERP</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="pagination-wrapper--sm">
            <el-pagination v-model:current-page="adjQuery.pageNum" v-model:page-size="adjQuery.pageSize" :total="adjTotal" :page-sizes="PAGE_SIZES" layout="total, sizes, prev, pager, next" @size-change="handleAdjSearch" @current-change="loadAdjData" />
          </div>
        </el-card>
      </el-tab-pane>

        <!-- 离职 -->
        <el-tab-pane label="离职" name="leaving" lazy>
          <el-card shadow="never" class="search-card">
            <el-form :model="leaveQuery" inline>
              <el-form-item label="员工姓名">
                <el-input v-model="leaveQuery.staffName" placeholder="请输入员工姓名" clearable @keyup.enter="handleLeaveSearch" />
            </el-form-item>
            <el-form-item label="员工编号">
              <el-input v-model="leaveQuery.staffNo" placeholder="请输入员工编号" clearable @keyup.enter="handleLeaveSearch" />
            </el-form-item>
            <el-form-item label="同步状态">
              <el-select v-model="leaveQuery.syncStatus" placeholder="全部" clearable >
                <el-option label="未同步" :value="0" />
                <el-option label="已同步" :value="1" />
                <el-option label="同步失败" :value="2" />
                <el-option label="已跳过" :value="3" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :icon="Search" @click="handleLeaveSearch">搜索</el-button>
              <el-button :icon="RefreshRight" @click="resetLeaveQuery">重置</el-button>
              <el-button v-if="hasPermission('erp:employee:sync')" type="success" size="small" :icon="Refresh" :loading="ihrSyncLoading" @click="handleSyncIhr">从IHR同步</el-button>
              <el-button v-if="hasPermission('erp:employee:sync')" type="warning" size="small" :icon="Refresh" :loading="erpSyncLoading" @click="handleSyncErp">同步到ERP</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card shadow="never">
          <template #header>
            <div class="card-header-row">
              <span class="card-header-title">离职人员</span>
            </div>
          </template>
          <div class="table-responsive">
            <el-table v-loading="leaveLoading" :data="leaveData" border stripe empty-text="暂无数据">
              <el-table-column label="#" width="50" align="center">
                <template #default="{ $index }">{{ (leaveQuery.pageNum - 1) * leaveQuery.pageSize + $index + 1 }}</template>
              </el-table-column>
              <el-table-column prop="staffName" label="员工姓名" min-width="80" />
              <el-table-column prop="staffNo" label="员工编号" min-width="90" />
              <el-table-column prop="mobileNo" label="手机号" width="130" />
              <el-table-column prop="departmentName" label="部门" min-width="140" />
              <el-table-column prop="positionName" label="职位" min-width="90">
                <template #default="{ row }">{{ row.positionName || '-' }}</template>
              </el-table-column>
              <el-table-column label="离职日期" width="110" align="center">
                <template #default="{ row }">{{ row.dateLabel || '-' }}</template>
              </el-table-column>
              <el-table-column label="员工状态" width="100" align="center">
                <template #default="{ row }">
                  <el-tag :type="row.staffStatus === 'IN_SERVICE' ? 'success' : 'danger'" size="small">
                    {{ row.staffStatus === 'IN_SERVICE' ? '在职' : '离职' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="同步状态" width="110" align="center">
                <template #default="{ row }">
                  <el-tooltip v-if="row.syncStatus === 2 && row.errorMessage" :content="row.errorMessage" placement="top">
                  <el-tag :type="syncStatusTag(row.syncStatus)" size="small">{{ syncStatusLabel(row.syncStatus) }}</el-tag>
                </el-tooltip>
                <el-tag v-else :type="syncStatusTag(row.syncStatus)" size="small">{{ syncStatusLabel(row.syncStatus) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="syncTime" label="同步时间" width="180" align="center">
                <template #default="{ row }">{{ formatTime(row.syncTime) }}</template>
              </el-table-column>
              <el-table-column label="操作" width="200" align="center" fixed="right">
                <template #default="{ row }">
                  <el-button v-if="row.syncStatus !== 1 && hasPermission('erp:employee:sync')" type="primary" plain size="small" @click="handleLeaveSyncOne(row)">同步ERP</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="pagination-wrapper--sm">
            <el-pagination v-model:current-page="leaveQuery.pageNum" v-model:page-size="leaveQuery.pageSize" :total="leaveTotal" :page-sizes="PAGE_SIZES" layout="total, sizes, prev, pager, next" @size-change="handleLeaveSearch" @current-change="loadLeaveData" />
          </div>
        </el-card>
      </el-tab-pane>

        <!-- 日志 -->
        <el-tab-pane label="日志" name="log" lazy>
          <el-card shadow="never" class="search-card">
            <el-form :model="logQuery" inline>
              <el-form-item label="同步类型">
                <el-select v-model="logQuery.syncType" placeholder="全部" clearable style="width:120px">
                  <el-option label="入职" value="ONBOARDING" />
                  <el-option label="变动" value="UPDATE" />
                  <el-option label="离职" value="LEAVING" />
                </el-select>
              </el-form-item>
              <el-form-item label="员工姓名">
                <el-input v-model="logQuery.staffName" placeholder="请输入员工姓名" clearable @keyup.enter="handleLogSearch" />
              </el-form-item>
              <el-form-item label="员工编号">
                <el-input v-model="logQuery.staffNo" placeholder="请输入员工编号" clearable @keyup.enter="handleLogSearch" />
              </el-form-item>
              <el-form-item label="同步状态">
                <el-select v-model="logQuery.syncStatus" placeholder="全部" clearable style="width:120px">
                  <el-option label="成功" :value="1" />
                  <el-option label="失败" :value="2" />
                  <el-option label="已跳过" :value="3" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :icon="Search" @click="handleLogSearch">搜索</el-button>
                <el-button :icon="RefreshRight" @click="resetLogQuery">重置</el-button>
              </el-form-item>
            </el-form>
          </el-card>

          <el-card shadow="never">
            <template #header>
              <div class="card-header-row">
                <span class="card-header-title">同步日志</span>
              </div>
            </template>
            <div class="table-responsive">
              <el-table v-loading="logLoading" :data="logData" border stripe empty-text="暂无数据">
                <el-table-column label="#" width="50" align="center">
                  <template #default="{ $index }">{{ (logQuery.pageNum - 1) * logQuery.pageSize + $index + 1 }}</template>
                </el-table-column>
                <el-table-column label="同步类型" width="100" align="center">
                  <template #default="{ row }">
                    <el-tag :type="syncTypeTag(row.syncType)" size="small">{{ syncTypeLabel(row.syncType) }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="staffName" label="员工姓名" min-width="100" />
                <el-table-column prop="staffNo" label="员工编号" min-width="110" />
                <el-table-column label="同步状态" width="100" align="center">
                  <template #default="{ row }">
                    <el-tag :type="logStatusTag(row.syncStatus)" size="small">{{ logStatusLabel(row.syncStatus) }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="syncTime" label="同步时间" width="180" align="center">
                  <template #default="{ row }">{{ formatTime(row.syncTime) }}</template>
                </el-table-column>
                <el-table-column prop="errorMessage" label="错误信息" min-width="200" show-overflow-tooltip />
                <el-table-column label="操作" width="100" align="center" fixed="right">
                  <template #default="{ row }">
                    <el-button type="primary" plain size="small" @click="showLogDetail(row)">查看详情</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <div class="pagination-wrapper--sm">
              <el-pagination v-model:current-page="logQuery.pageNum" v-model:page-size="logQuery.pageSize" :total="logTotal" :page-sizes="PAGE_SIZES" layout="total, sizes, prev, pager, next" @size-change="handleLogSearch" @current-change="loadLogData" />
            </div>
          </el-card>
        </el-tab-pane>
      </el-tabs>

      <!-- 日志详情弹窗 -->
      <el-dialog v-model="logDetailVisible" title="同步日志详情" width="800px" top="5vh" destroy-on-close>
        <div v-loading="logDetailLoading">
          <el-descriptions :column="2" border size="small" style="margin-bottom:16px">
            <el-descriptions-item label="同步类型">{{ syncTypeLabel(logDetail.syncType) }}</el-descriptions-item>
            <el-descriptions-item label="同步状态">
              <el-tag :type="logStatusTag(logDetail.syncStatus)" size="small">{{ logStatusLabel(logDetail.syncStatus) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="员工姓名">{{ logDetail.staffName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="员工编号">{{ logDetail.staffNo || '-' }}</el-descriptions-item>
            <el-descriptions-item label="同步时间">{{ formatTime(logDetail.syncTime) }}</el-descriptions-item>
            <el-descriptions-item label="错误信息">{{ logDetail.errorMessage || '-' }}</el-descriptions-item>
          </el-descriptions>

          <el-collapse>
            <el-collapse-item title="请求参数" name="request">
              <div class="log-code-block">
                <pre>{{ formatRequestBody(logDetail.requestBody) }}</pre>
              </div>
            </el-collapse-item>
            <el-collapse-item title="返回参数" name="response">
              <div class="log-code-block">
                <pre>{{ formatJson(logDetail.responseBody) }}</pre>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </el-dialog>
    </div>
</template>

<script setup>
defineOptions({ name: 'ErpEmployee' })
import { ref, reactive, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useSyncAction } from '@/composables/useSyncAction'
import { getErpEmployeeOnboardingPage, getErpEmployeeUpdatePage, getErpEmployeeLeavingPage, syncErpEmployeeIhr, syncErpEmployee, syncErpEmployeeByType, getErpSyncStatus, getErpEmployeeLogPage, getErpEmployeeLogDetail } from '@/api/erp-employee'
import { getIhrSyncStatus } from '@/api/ihr'
import { syncStatusLabel, syncStatusTag } from '@/utils/syncStatus'
import { Search, RefreshRight, Refresh } from '@element-plus/icons-vue'
import { usePermission } from '@/composables/usePermission'
import { PAGE_SIZES, defaultPageSize } from '@/utils/appConfig'
import { formatTime } from '@/utils/format'

const { hasPermission } = usePermission()
const activeTab = ref('onboarding')

// ===== 入职 =====
const onboardLoading = ref(false)
const onboardData = ref([])
const onboardTotal = ref(0)
const onboardQuery = reactive({ staffName: '', staffNo: '', syncStatus: undefined, pageNum: 1, pageSize: defaultPageSize.value })

async function loadOnboardData() {
  onboardLoading.value = true
  try { const res = await getErpEmployeeOnboardingPage(onboardQuery); onboardData.value = res.data?.records || []; onboardTotal.value = res.data?.total || 0 } finally { onboardLoading.value = false }
}
function handleOnboardSearch() { onboardQuery.pageNum = 1; loadOnboardData() }
function resetOnboardQuery() { onboardQuery.staffName = ''; onboardQuery.staffNo = ''; onboardQuery.syncStatus = undefined; onboardQuery.pageNum = 1; loadOnboardData() }

// ===== 变动 =====
const adjLoading = ref(false)
const adjData = ref([])
const adjTotal = ref(0)
const adjQuery = reactive({ staffName: '', staffNo: '', syncStatus: undefined, pageNum: 1, pageSize: defaultPageSize.value })

async function loadAdjData() {
  adjLoading.value = true
  try { const res = await getErpEmployeeUpdatePage(adjQuery); adjData.value = res.data?.records || []; adjTotal.value = res.data?.total || 0 } finally { adjLoading.value = false }
}
function handleAdjSearch() { adjQuery.pageNum = 1; loadAdjData() }
function resetAdjQuery() { adjQuery.staffName = ''; adjQuery.staffNo = ''; adjQuery.syncStatus = undefined; adjQuery.pageNum = 1; loadAdjData() }

// ===== 离职 =====
const leaveLoading = ref(false)
const leaveData = ref([])
const leaveTotal = ref(0)
const leaveQuery = reactive({ staffName: '', staffNo: '', syncStatus: undefined, pageNum: 1, pageSize: defaultPageSize.value })

async function loadLeaveData() {
  leaveLoading.value = true
  try { const res = await getErpEmployeeLeavingPage(leaveQuery); leaveData.value = res.data?.records || []; leaveTotal.value = res.data?.total || 0 } finally { leaveLoading.value = false }
}
function handleLeaveSearch() { leaveQuery.pageNum = 1; loadLeaveData() }
function resetLeaveQuery() { leaveQuery.staffName = ''; leaveQuery.staffNo = ''; leaveQuery.syncStatus = undefined; leaveQuery.pageNum = 1; loadLeaveData() }

// ===== 共享同步状态（IHR同步和ERP同步各自是同一个后端任务） =====
function refreshCurrentTab() {
  if (activeTab.value === 'onboarding') loadOnboardData()
  else if (activeTab.value === 'adjustment') loadAdjData()
  else if (activeTab.value === 'leaving') loadLeaveData()
}

const { syncLoading: ihrSyncLoading, handleSync: handleSyncIhr, checkStatus: checkIhrStatus } = useSyncAction(syncErpEmployeeIhr, refreshCurrentTab, '确定从IHR系统同步人员数据？', getIhrSyncStatus)
const { syncLoading: erpSyncLoading, handleSync: handleSyncErp, checkStatus: checkErpStatus } = useSyncAction(syncErpEmployee, refreshCurrentTab, '确定将所有人员同步到ERP？', getErpSyncStatus)

async function handleOnboardSyncOne(row) {
  try { const res = await syncErpEmployeeByType('ONBOARDING', row.employeeId); ElMessage.success(res.data || '同步成功') } catch { /* interceptor showed error */ } finally { loadOnboardData() }
}
async function handleAdjSyncOne(row) {
  try { const res = await syncErpEmployeeByType('UPDATE', row.employeeId); ElMessage.success(res.data || '同步成功') } catch { /* interceptor showed error */ } finally { loadAdjData() }
}
async function handleLeaveSyncOne(row) {
  try { const res = await syncErpEmployeeByType('LEAVING', row.employeeId); ElMessage.success(res.data || '同步成功') } catch { /* interceptor showed error */ } finally { loadLeaveData() }
}

// ===== 日志 =====
const logLoading = ref(false)
const logData = ref([])
const logTotal = ref(0)
const logQuery = reactive({ syncType: '', staffName: '', staffNo: '', syncStatus: undefined, pageNum: 1, pageSize: defaultPageSize.value })

async function loadLogData() {
  logLoading.value = true
  try { const res = await getErpEmployeeLogPage(logQuery); logData.value = res.data?.records || []; logTotal.value = res.data?.total || 0 } finally { logLoading.value = false }
}
function handleLogSearch() { logQuery.pageNum = 1; loadLogData() }
function resetLogQuery() { logQuery.syncType = ''; logQuery.staffName = ''; logQuery.staffNo = ''; logQuery.syncStatus = undefined; logQuery.pageNum = 1; loadLogData() }

// 日志详情弹窗
const logDetailVisible = ref(false)
const logDetailLoading = ref(false)
const logDetail = ref({})

async function showLogDetail(row) {
  logDetailVisible.value = true
  logDetailLoading.value = true
  logDetail.value = {}
  try {
    const res = await getErpEmployeeLogDetail(row.id)
    if (res.code === 200) logDetail.value = res.data || {}
  } finally { logDetailLoading.value = false }
}

function syncTypeLabel(type) {
  return { ONBOARDING: '入职', UPDATE: '变动', LEAVING: '离职' }[type] || type || '-'
}
function syncTypeTag(type) {
  return { ONBOARDING: 'success', UPDATE: 'warning', LEAVING: 'info' }[type] || ''
}
function logStatusLabel(status) {
  return { 1: '成功', 2: '失败', 3: '已跳过' }[status] || '-'
}
function logStatusTag(status) {
  return { 1: 'success', 2: 'danger', 3: 'info' }[status] || ''
}
function formatJson(str) {
  if (!str) return '（无）'
  try { return JSON.stringify(JSON.parse(str), null, 2) } catch { return str }
}

/**
 * 格式化请求参数：URL解码后，把 transactions 里的JSON美化展示
 * 原始存储的是 application/x-www-form-urlencoded 编码后的字符串
 */
function formatRequestBody(str) {
  if (!str) return '（无）'
  try {
    // 1. 按 & 拆分键值对，分别 decodeURIComponent
    const lines = []
    const pairs = str.split('&')
    for (const pair of pairs) {
      const idx = pair.indexOf('=')
      const key = idx >= 0 ? pair.substring(0, idx) : pair
      const val = idx >= 0 ? pair.substring(idx + 1) : ''
      const decKey = decodeURIComponent(key.replace(/\+/g, ' '))
      const decVal = decodeURIComponent(val.replace(/\+/g, ' '))
      if (decKey === 'transactions') {
        // transactions 是JSON字符串，解析后美化
        try {
          lines.push(`${decKey}:`)
          lines.push(JSON.stringify(JSON.parse(decVal), null, 2))
        } catch {
          lines.push(`${decKey}: ${decVal}`)
        }
      } else {
        lines.push(`${decKey}: ${decVal}`)
      }
    }
    return lines.join('\n')
  } catch { return str }
}

watch(activeTab, (val) => {
  if (val === 'onboarding') loadOnboardData()
  else if (val === 'adjustment') loadAdjData()
  else if (val === 'leaving') loadLeaveData()
  else if (val === 'log') loadLogData()
})

onMounted(async () => {
  await Promise.all([checkIhrStatus(), checkErpStatus()])
  loadOnboardData()
})
</script>

<style scoped>
.erp-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}
.log-code-block {
  max-height: 320px;
  overflow: auto;
  background: #f5f7fa;
  border-radius: 6px;
  padding: 12px;
}
.log-code-block pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
  font-size: 12px;
  line-height: 1.6;
  font-family: 'Courier New', Consolas, monospace;
}
</style>
