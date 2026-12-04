import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { PRODUCT_CATEGORIES } from '../lib/categories'
import BatchDetail from './BatchDetail'

const batch = {
  id: 'batch-1',
  quantity: 6,
  unit: '罐',
  expiry_date: '2026-12-01',
  storage_location: '厨房柜子',
  product: {
    id: 'product-1',
    barcode: '1234567890123',
    name: '旧商品名',
    brand: '旧品牌',
    size_value: 170,
    size_unit: 'g',
    category: '旧分类',
    image_url: 'https://example.com/old.jpg',
  },
}

function dateFromToday(daysToAdd) {
  const date = new Date()
  date.setDate(date.getDate() + daysToAdd)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function renderBatchDetail(props = {}) {
  return renderToStaticMarkup(
    <BatchDetail
      batch={batch}
      busy={false}
      onBack={vi.fn()}
      onUpdateProduct={vi.fn()}
      onUpdateProductImage={vi.fn()}
      onDeleteProductImage={vi.fn()}
      {...props}
    />,
  )
}

describe('BatchDetail', () => {
  it('shows read-only product, expiry, and inventory information in view mode', () => {
    const html = renderBatchDetail()

    expect(html).toContain('返回首页')
    expect(html).toContain('旧商品名')
    expect(html).toContain('旧品牌')
    expect(html).toContain('170g')
    expect(html).toContain('旧分类')
    expect(html).toContain('条形码：1234567890123')
    expect(html).toContain('保质期至')
    expect(html).toContain('2026-12-01')
    expect(html).toContain('当前库存')
    expect(html).toContain('6')
    expect(html).toContain('罐')
    expect(html).toContain('编辑商品')
    expect(html).toContain('库存操作')
    expect(html).not.toContain('保存修改')
    expect(html).not.toContain('消耗 1')
    expect(html).not.toContain('标记为已消耗')
    expect(html).not.toContain('删除当前库存批次')
    expect(html).not.toContain('<input')
  })

  it('shows the shared expiry window badge in the detail view', () => {
    const html = renderBatchDetail({
      batch: {
        ...batch,
        expiry_date: dateFromToday(366),
      },
    })

    expect(html).toContain('2年')
    expect(html).not.toContain('正常')
    expect(html).not.toContain('临期')
  })

  it('does not render a capacity value when the product has none', () => {
    const html = renderBatchDetail({
      batch: {
        ...batch,
        product: { ...batch.product, size_value: null, size_unit: null },
      },
    })

    expect(html).not.toContain('170g')
  })

  it('shows only product fields in product-edit mode', () => {
    const html = renderBatchDetail({ defaultMode: 'product-edit' })

    expect(html).toContain('商品信息')
    expect(html).toContain('条形码：1234567890123')
    expect(html).toContain('商品名 *')
    expect(html).toContain('品牌')
    expect(html).toContain('容量/规格（可选）')
    expect(html).toContain('aria-label="容量数值"')
    expect(html).toContain('aria-label="容量单位"')
    expect(html).toContain('grid-cols-[minmax(0,1fr)_4rem]')
    expect(html).toContain('min-w-0 w-full')
    expect(html).toContain('grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]')
    expect(html).not.toContain('>单位</span>')
    expect(html).not.toContain('选择单位')
    expect(html).toContain('分类')
    expect(html).toContain('外部图片链接（可选）')
    expect(html).not.toContain('外部兜底图片链接（可选）')
    expect(html).toContain('grid-cols-[minmax(0,1fr)_minmax(0,1fr)]')
    expect(html).toContain('whitespace-nowrap')
    expect(html).toContain('保存修改')
    expect(html).not.toContain('当前批次')
    expect(html).not.toContain('value="6"')
    expect(html).toContain('type="number"')
    expect(html).not.toContain('消耗 1')
  })

  it('defaults the edit unit to g when the product has no saved size', () => {
    const html = renderBatchDetail({
      defaultMode: 'product-edit',
      batch: {
        ...batch,
        product: { ...batch.product, size_value: null, size_unit: null },
      },
    })

    expect(html).toMatch(/<option value="g" selected="">g<\/option>/)
  })

  it('uses the shared built-in category list in the edit form', () => {
    const html = renderBatchDetail({ defaultMode: 'product-edit' })

    expect(html).toContain('<option value="">未选择分类</option>')
    for (const category of PRODUCT_CATEGORIES) {
      expect(html).toContain(`<option value="${category}">${category}</option>`)
    }
  })

  it('preserves the selected unknown historical category when editing', () => {
    const html = renderBatchDetail({ defaultMode: 'product-edit' })

    expect(html).toMatch(/<option value="旧分类" selected="">旧分类<\/option>/)
  })

  it('keeps barcode read-only in the product edit form', () => {
    const html = renderBatchDetail({ defaultMode: 'product-edit' })

    expect(html).toContain('条形码：1234567890123')
    expect(html).not.toContain('value="1234567890123"')
  })

  it('offers camera and album controls in product edit', () => {
    const html = renderBatchDetail({ defaultMode: 'product-edit' })
    expect(html).toContain('拍照')
    expect(html).toContain('从相册选择')
    expect(html).toContain('capture="environment"')
  })

  it('shows current stock, current expiry, and inventory operation entries', () => {
    const html = renderBatchDetail({ defaultMode: 'inventory-operation' })

    expect(html).toContain('库存操作')
    expect(html).toContain('当前库存')
    expect(html).toContain('当前批次保质期')
    expect(html).toContain('2026-12-01')
    expect(html).toContain('新增库存')
    expect(html).toContain('消耗库存')
    expect(html).toContain('删除当前库存批次')
    expect(html).not.toContain('将在后续版本加入确认流程')
    expect(html).not.toContain('商品名 *')
    expect(html).not.toContain('保存修改')
    expect(html).not.toContain('type="number"')
  })

  it('shows the explicit consumed entry only after the quantity reaches zero', () => {
    const html = renderBatchDetail({
      defaultMode: 'inventory-operation',
      batch: { ...batch, quantity: 0, status: 'active' },
    })

    expect(html).toContain('标记为已消耗')
    expect(html).not.toContain('确认标记为已消耗')
  })

  it('renders consumed details as read-only archive history', () => {
    const html = renderBatchDetail({
      archiveMode: true,
      batch: { ...batch, quantity: 0, status: 'consumed' },
      productDeleteGuard: { status: 'clear', productId: 'product-1' },
    })

    expect(html).toContain('返回已归档')
    expect(html).toContain('已消耗')
    expect(html).toContain('删除历史批次')
    expect(html).toContain('删除整个商品')
    expect(html).toContain('删除整个商品会同时删除它的所有历史批次')
    expect(html).not.toContain('编辑商品')
    expect(html).not.toContain('库存操作')
    expect(html).not.toContain('新增库存')
    expect(html).not.toContain('消耗库存')
    expect(html).not.toContain('标记为已消耗')
    expect(html).not.toContain('拍照')
    expect(html).not.toContain('从相册选择')
  })

  it('renders discarded details with the 已删除 status label', () => {
    const html = renderBatchDetail({
      archiveMode: true,
      batch: { ...batch, quantity: 6, status: 'discarded' },
      productDeleteGuard: { status: 'clear', productId: 'product-1' },
    })

    expect(html).toContain('已删除')
    expect(html).not.toContain('已消耗')
    expect(html).toContain('删除历史批次')
  })

  it('disables whole-product deletion while active status is loading or blocked', () => {
    const loadingHtml = renderBatchDetail({
      archiveMode: true,
      batch: { ...batch, quantity: 0, status: 'consumed' },
      productDeleteGuard: { status: 'loading', productId: 'product-1' },
    })
    const activeHtml = renderBatchDetail({
      archiveMode: true,
      batch: { ...batch, quantity: 0, status: 'consumed' },
      productDeleteGuard: { status: 'active', productId: 'product-1' },
    })

    expect(loadingHtml).toContain('正在确认当前库存状态')
    expect(activeHtml).toContain('仍有当前库存')
    expect(loadingHtml).toMatch(/删除整个商品[^<]*<\/button>/)
    expect(activeHtml).toMatch(/删除整个商品[^<]*<\/button>/)
  })

  it('shows last consumed time fallback when the batch has not been consumed yet', () => {
    const viewHtml = renderBatchDetail()
    const opHtml = renderBatchDetail({ defaultMode: 'inventory-operation' })

    expect(viewHtml).toContain('上次消耗：暂无消耗记录')
    expect(opHtml).toContain('上次消耗：暂无消耗记录')
  })

  it('shows the formatted last consumed time in view and inventory-operation modes', () => {
    const consumedAt = new Date(2024, 5, 15, 8, 5, 0).toISOString()
    const viewHtml = renderBatchDetail({
      batch: { ...batch, last_consumed_at: consumedAt },
    })
    const opHtml = renderBatchDetail({
      defaultMode: 'inventory-operation',
      batch: { ...batch, last_consumed_at: consumedAt },
    })

    expect(viewHtml).toContain('上次消耗：2024-06-15 08:05')
    expect(opHtml).toContain('上次消耗：2024-06-15 08:05')
  })
})
