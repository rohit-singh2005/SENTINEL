<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative overflow-x-hidden">
    <!-- Top Header -->
    <Navbar @open-add-modal="openAddModal" />

    <!-- Alerts Panel Dropdown -->
    <AlertsPanel />

    <!-- Main Content Area -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Sidebar -->
      <MonitorSidebar @open-add-modal="openAddModal" />

      <!-- Monitor Details Area -->
      <main class="flex-1 p-6 overflow-y-auto h-[calc(100vh-57px)] bg-slate-950">
        <MonitorDetail
          :monitor="monitorsStore.activeMonitor"
          @open-edit-modal="openEditModal"
          @open-delete-modal="openDeleteModal"
        />
      </main>
    </div>

    <!-- Modals -->
    <AddEditMonitorModal
      :is-open="isAddEditModalOpen"
      :monitor="selectedMonitorForEdit"
      @close="isAddEditModalOpen = false"
      @save="handleSaveMonitor"
    />

    <DeleteConfirmModal
      :is-open="isDeleteModalOpen"
      :monitor="selectedMonitorForDelete"
      @close="isDeleteModalOpen = false"
      @confirm="handleConfirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Navbar from '../components/Navbar.vue'
import MonitorSidebar from '../components/MonitorSidebar.vue'
import MonitorDetail from '../components/MonitorDetail.vue'
import AlertsPanel from '../components/AlertsPanel.vue'
import AddEditMonitorModal from '../components/AddEditMonitorModal.vue'
import DeleteConfirmModal from '../components/DeleteConfirmModal.vue'
import { useMonitorsStore } from '../stores/monitors'

const monitorsStore = useMonitorsStore()

const isAddEditModalOpen = ref(false)
const selectedMonitorForEdit = ref(null)

const isDeleteModalOpen = ref(false)
const selectedMonitorForDelete = ref(null)

onMounted(() => {
  monitorsStore.fetchMonitors()
  monitorsStore.startMonitoringTimer()
})

function openAddModal() {
  selectedMonitorForEdit.value = null
  isAddEditModalOpen.value = true
}

function openEditModal(monitor) {
  selectedMonitorForEdit.value = monitor
  isAddEditModalOpen.value = true
}

function openDeleteModal(monitor) {
  selectedMonitorForDelete.value = monitor
  isDeleteModalOpen.value = true
}

async function handleSaveMonitor(data) {
  try {
    if (data.id) {
      await monitorsStore.updateMonitor(data.id, data)
    } else {
      await monitorsStore.createMonitor(data)
    }
  } catch (err) {
    console.error('Failed to save monitor:', err)
  }
}

async function handleConfirmDelete(id) {
  if (id) {
    await monitorsStore.deleteMonitor(id)
    isDeleteModalOpen.value = false
  }
}
</script>
