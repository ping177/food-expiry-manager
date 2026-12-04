export function decrementQuantity(quantity) {
  const current = normalizeQuantity(quantity)
  return Math.max(0, current - 1)
}

export function normalizeQuantity(quantity) {
  const next = Number(quantity)
  if (!Number.isFinite(next) || next < 0) {
    throw new Error('库存数量不能小于 0')
  }
  return next
}

export function requireAffectedBatch(batch) {
  if (!batch) throw new Error('批次不存在或无法更新')
  return batch
}

function normalizePositiveQuantity(quantity, message) {
  const next = normalizeQuantity(quantity)
  if (next <= 0) {
    throw new Error(message)
  }
  return next
}

export function consumeQuantity(quantity, amount = 1) {
  const current = normalizeQuantity(quantity)
  const consumed = normalizePositiveQuantity(amount, '消耗数量必须大于 0')

  if (consumed > current) {
    throw new Error('消耗数量不能超过当前库存')
  }

  return current - consumed
}

function getBatchProductId(batch) {
  return batch.product_id ?? batch.product?.id
}

export function planInventoryAddition({
  batches,
  productId,
  expiryDate,
  quantity,
  unit,
  storageLocation,
}) {
  const addedQuantity = normalizePositiveQuantity(
    quantity,
    '新增库存数量必须大于 0',
  )
  const existingBatch = batches.find(
    (batch) =>
      batch.status === 'active' &&
      getBatchProductId(batch) === productId &&
      batch.expiry_date === expiryDate,
  )

  if (existingBatch) {
    return {
      action: 'merge',
      batchId: existingBatch.id,
      quantity: normalizeQuantity(existingBatch.quantity) + addedQuantity,
    }
  }

  return {
    action: 'create',
    values: {
      product_id: productId,
      quantity: addedQuantity,
      unit,
      production_date: null,
      shelf_life_value: null,
      shelf_life_unit: null,
      expiry_date: expiryDate,
      storage_location: storageLocation || null,
      note: null,
      status: 'active',
    },
  }
}

export function createConsumeBatchUpdate(nextQuantity, consumedAt = new Date()) {
  const timestamp = consumedAt instanceof Date ? consumedAt : new Date(consumedAt)
  if (Number.isNaN(timestamp.getTime())) {
    throw new Error('消耗时间无效')
  }

  return {
    quantity: normalizeQuantity(nextQuantity),
    last_consumed_at: timestamp.toISOString(),
  }
}

function pad2(value) {
  return String(value).padStart(2, '0')
}

export function formatLastConsumedAt(value, now = new Date()) {
  if (!value) return '暂无消耗记录'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '暂无消耗记录'

  const reference = now instanceof Date ? now : new Date(now)
  const timeText = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
  const targetDay = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const today = new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate(),
  )
  const dayDiff = Math.round((today.getTime() - targetDay.getTime()) / 86400000)

  if (dayDiff === 0) return `今天 ${timeText}`
  if (dayDiff === 1) return `昨天 ${timeText}`
  if (date.getFullYear() === reference.getFullYear()) {
    return `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${timeText}`
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${timeText}`
}

export function createConsumedStatusUpdate(quantity) {
  if (normalizeQuantity(quantity) !== 0) {
    throw new Error('只有库存为 0 时才能标记为已消耗')
  }

  return { status: 'consumed' }
}

export function getArchiveStatusLabel(status) {
  return {
    consumed: '已消耗',
    discarded: '已删除',
  }[status] ?? ''
}

export function prepareInventoryOperationUpdate(
  batch,
  operation,
  consumptionAmount,
) {
  if (!operation) return null

  if (operation === 'consume') {
    return { quantity: consumeQuantity(batch.quantity, consumptionAmount) }
  }

  if (operation === 'mark-consumed') {
    return createConsumedStatusUpdate(batch.quantity)
  }

  if (operation === 'delete-batch') {
    if (!batch?.id) {
      throw new Error('找不到要删除的库存批次')
    }
    return { id: batch.id }
  }

  throw new Error('不支持的库存操作')
}
