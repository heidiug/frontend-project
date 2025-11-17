// D:/.../processDesigner/composables/useLogicFlow.ts
import LogicFlow, { LogicFlow as LFInstance } from '@logicflow/core';
import { ref, shallowRef } from 'vue';
import { registerCustomNodes } from './nodeConfig'; // 导入 v2 版本的注册函数
import { userTable } from '../../../../database/index'
import { processTemplateTable } from '../../../../database/index'
import type { ProcessNode, ProcessTemplate } from '../../../../database/process/processes'

const lf = shallowRef<LFInstance | null>(null);
const currentNode = ref<any | null>(null)
const showProperty = ref(false)
const roleOptions = ref<string[]>([])
let ro: ResizeObserver | null = null
let containerEl: HTMLElement | null = null
let initPromise: Promise<void> | null = null

// 销毁旧实例、异步等待尺寸、处理竞态条件、自适应缩放
function initLogicFlow(container: HTMLElement): Promise<void> {
  // 若已有实例（可能来自上一次进入页面），先销毁，避免组件重新进入（或路由切换）导致的实例重复和内存泄漏
  //v-if 或 display: none 导致的“0宽高”容器，这会使 LogicFlow 渲染失败
  //异步渲染导致的竞态条件
  // 容器尺寸变化时的画布自适应
  if (lf.value) {
    try { lf.value.destroy() } catch {}
    lf.value = null
  }
  if (ro) {
    try { ro.disconnect() } catch {}
    ro = null
  }

  lf.value = new LogicFlow({
    container: container,
    grid: { type: 'dot', size: 10 },
    keyboard: { enabled: true },
  });
  containerEl = container

  // 注册自定义节点
  registerCustomNodes(lf.value);

  // 等待容器具备有效宽高后再渲染，避免 0 宽高导致的报错
  //异步等待有效尺寸
  const waitForSize = (maxTries = 30) => new Promise<void>((resolve) => {
    let tries = 0
    const check = () => {
      const rect = container.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        resolve()
        return
      }
      tries++
      if (tries >= maxTries) {
        // 兜底：给容器一个最小高度，确保能渲染
        if (!container.style.height) container.style.height = '600px'
        resolve()
        return
      }
      // 比setInterval更精确，它与浏览器的渲染周期同步
      requestAnimationFrame(check) // 下一帧再检查
    }
    requestAnimationFrame(check)
  })

  const instance = lf.value
  initPromise = waitForSize().then(() => {
    // 若在等待期间组件被销毁或实例被替换，直接跳过
    if (!instance || lf.value !== instance) return
    if (!container.isConnected) return
    try {
      instance.render({})
    } catch (e) {
      // 忽略销毁过程中的竞态错误
    }
  }).catch(() => {})

  // 容器尺寸变化时自适应
  // ResizeObserver--专门监听某一个 DOM 元素的尺寸变化的API
  ro = new ResizeObserver(() => {
    const rect = container.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      lf.value?.resize(rect.width, rect.height)
    }
  })
  ro.observe(container)

  // 初始化角色选项（来自用户管理里的角色集合）
  const allUsers = userTable.getAll()
  roleOptions.value = Array.from(new Set(allUsers.flatMap(u => u.roles)))

  // 监听节点双击，打开属性面板，同时阻止文本编辑弹窗
  lf.value.on('node:dblclick', ({ data }) => {
    currentNode.value = lf.value?.getNodeModelById(data.id) ?? data
    showProperty.value = true
    // 尝试关闭可能出现的内联文本编辑器
    requestAnimationFrame(() => {
      const editor = containerEl?.querySelector('input')
      if (editor && (editor as HTMLElement).className.includes('lf')) {
        try { (editor as HTMLInputElement).blur() } catch {}
        try { (editor as HTMLElement).style.display = 'none' } catch {}
      }
    })
  })
  // 避免双击文本触发默认编辑
  lf.value.on?.('text:dbclick', (evt: any) => {
    try { evt?.e?.preventDefault?.() } catch {}
  })
  // 点击空白处关闭
  lf.value.on('blank:click', () => {
    showProperty.value = false
  })

  return initPromise ?? Promise.resolve()
}


export function useLogicFlow() {
  // 安全地卸载 LogicFlow 实例，防止内存泄漏
  function dispose() {
    if (ro) {
      try { ro.disconnect() } catch {}
      ro = null
    }
    containerEl = null
    if (lf.value) {
      try { lf.value.destroy() } catch {}
      lf.value = null
    }
    currentNode.value = null
    showProperty.value = false
  }

  // 更新当前节点属性（包括text或properties业务属性）
  function updateCurrentNode(payload: { field: string; value: any }) {
    const model = currentNode.value
    if (!lf.value || !model) return
    if (payload.field === 'text') {
      lf.value.updateText(model.id, payload.value)
    } else {
      // 将业务属性写入节点的 properties
      const nextProps = {
        ...(model.properties || {}),
        [payload.field]: payload.value,
      }
      lf.value.setProperties(model.id, nextProps)
    }
  }

  // 将当前流程图保存为模板（但是还不包括模板名字、描述、分类）
  function saveAsTemplate() {
    if (!lf.value) return
    const graph: any = lf.value.getGraphData()

    // 基于节点 x 排序，生成简单的顺序节点模板
    const nodesSorted = [...graph.nodes].sort((a, b) => (a.x ?? 0) - (b.x ?? 0))

    const allUsers = userTable.getAll()
    // 将角色映射为用户ID数组
    const mapRoleToUserIds = (role?: string) => {
      if (!role) return []
      return allUsers.filter(u => (u.roles || []).includes(role)).map(u => u.id)
    }

    // 根据流程图中的节点创建并返回节点数组
    const processNodes: ProcessNode[] = nodesSorted
      // 仅保留业务节点：审批/判断；排除开始(申请)/结束
      .filter(n => ['approve-node', 'judge-node'].includes(n.type))
      .map((n, idx) => {
        const role = (n.properties && n.properties.role) as string | undefined
        const approvalType = (n.properties && (n.properties as any).approvalType) as 'sequential' | 'parallel' | undefined
        const nodeType: ProcessNode['type'] = n.type === 'judge-node' ? 'condition' : (approvalType ?? 'sequential')
        const node: ProcessNode = {
          id: String(n.id),
          name: (n.text && (n.text as any).value) || (n.text as any) || n.type,
          type: nodeType,
          approvers: n.type === 'approve-node' ? mapRoleToUserIds(role) : [],
          order: idx,
        }
        return node
      })

    return {
      nodes: processNodes,
    }
  }

  // 将当前流程图保存为模板（包括模板名字、描述、分类）
  function saveAsTemplateWithMeta(payload: { name: string; category: string; description: string }) {
    const result = saveAsTemplate()
    if (!result) return
    processTemplateTable.create({
      name: payload.name,
      description: payload.description,
      category: payload.category,
      nodes: result.nodes,
      isActive: true,
    })
  }

  // 从模板渲染流程图
  async function renderFromTemplate(template: ProcessTemplate) {
    if (!lf.value) return
    // 等待初始化真正完成（已完成 render({})）
    if (initPromise) {
      await initPromise
    }
    // 确保容器已就绪
    await new Promise<void>((resolve) => {
      const ensure = () => {
        const ok = containerEl && containerEl.isConnected && containerEl.getBoundingClientRect().width > 0
        if (ok) return resolve()
        requestAnimationFrame(ensure)
      }
      ensure()
    })

    // 清空旧数据，避免叠加或保留默认起始渲染
    try { lf.value.clearData() } catch {}
    // 根据模板生成简单的直线流程图
    const spacingX = 220
    const baseY = 320
    const startX = 240

    const nodes: any[] = []
    const edges: any[] = []

    // 可选：起点与终点
    nodes.push({
      id: 'start',
      type: 'apply-node',
      x: startX,
      y: baseY,
      text: '申请',
    })

    const sorted = [...template.nodes].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    sorted.forEach((n, idx) => {
      const x = startX + spacingX * (idx + 1)
      const nodeId = `approve_${idx}`
      nodes.push({
        id: nodeId,
        type: n.type === 'condition' ? 'judge-node' : 'approve-node',
        x,
        y: baseY,
        text: n.name || '审批',
        properties: {
          role: (n.approvers && n.approvers.length) ? (roleOptions.value[0] ?? undefined) : undefined,
          approvalType: n.type === 'condition' ? undefined : (n.type as any), // 保留顺序/并行信息
        },
      })
      // 线：上一个节点到当前
      const prevId = idx === 0 ? 'start' : `approve_${idx - 1}`
      edges.push({
        id: `e_${prevId}_${nodeId}`,
        type: 'polyline',
        sourceNodeId: prevId,
        targetNodeId: nodeId,
      })
    })

    const endId = 'end'
    nodes.push({
      id: endId,
      type: 'result-node',
      x: startX + spacingX * (sorted.length + 1),
      y: baseY,
      text: '结束',
    })
    const lastNodeId = sorted.length ? `approve_${sorted.length - 1}` : 'start'
    edges.push({
      id: `e_${lastNodeId}_${endId}`,
      type: 'polyline',
      sourceNodeId: lastNodeId,
      targetNodeId: endId,
    })

    lf.value.render({
      nodes,
      edges,
    })
  }

  return {
    lf,
    initLogicFlow,
    dispose,
    // property panel
    currentNode,
    showProperty,
    roleOptions,
    updateCurrentNode,
    saveAsTemplate: saveAsTemplateWithMeta,
    renderFromTemplate,
  };
}