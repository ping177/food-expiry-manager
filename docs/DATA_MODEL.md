# 数据模型

## 建模原则

- `products` 表示“这是什么商品”。
- `inventory_batches` 表示“我手里某一批这个商品有多少、什么时候过期”。
- 一个商品可以关联零个或多个库存批次。
- 同款商品的不同批次必须保存为不同的 `inventory_batches` 记录，不得因商品相同而合并。
- 首页展示、到期排序和临期判断都以库存批次为单位。
- 无论保质期采用哪种录入方式，批次保存前都必须生成 `expiry_date`。

## 关系概览

```text
products (1) ──────< inventory_batches (N)
```

两张业务表都通过 `user_id` 归属于 Supabase Auth 用户。v0.1 使用匿名用户，
但匿名用户同样具有稳定的 `auth.uid()`，并受 RLS 约束。

## products

商品主数据，描述可复用的商品身份和展示信息。

| 字段 | 建议类型 | 是否必填 | 说明 |
| --- | --- | --- | --- |
| `id` | `uuid` | 是 | 主键 |
| `user_id` | `uuid` | 是 | 外键，关联 `auth.users.id` |
| `barcode` | `text` | 否 | 条形码；有值时建议建立唯一索引 |
| `name` | `text` | 是 | 商品名称 |
| `brand` | `text` | 否 | 品牌 |
| `size_value` | `numeric` | 否 | 容量数值，如 `170`、`1.5` |
| `size_unit` | `text` | 否 | 容量单位：`g`、`kg`、`ml`、`L` |
| `image_url` | `text` | 否 | 商品图片地址 |
| `user_image_url` | `text` | 否 | 用户上传的 Storage 主图公开 URL；优先于 `image_url` |
| `category` | `text` | 否 | 分类，如猫罐头、猫条、食品 |
| `source` | `text` | 是 | 信息来源，如 `manual`、`go_upc`、`open_food_facts_universal`、`open_pet_food_facts`、`open_food_facts` |
| `created_at` | `timestamptz` | 是 | 创建时间 |
| `updated_at` | `timestamptz` | 是 | 最后更新时间 |

建议约束：

- `name` 去除首尾空格后不能为空。
- `source` 默认值为 `manual`。
- `barcode` 允许为空；非空时应规范化并避免重复商品记录。
- 无条形码时，前端在同一用户下按“完全相同的商品名 + 品牌 + 容量数值 + 容量单位”查找可复用商品；数值或单位不同均视为不同 product。
- 有条形码时，前端优先按同一用户的 `barcode` 查找和复用商品，并可用用户
  确认后的预填内容更新商品展示字段。
- 扫码或手输 barcode 的预填查询同样遵循本地优先：先查询当前用户的
  `products`，本地未命中才访问外部商品库。
- 商品复用只复用 `products`，每次添加库存仍创建新的批次。
- Go-UPC Edge Function 预填的信息将 `source` 记录为 `go_upc`。
- Open Food Facts universal lookup 预填的信息将 `source` 记录为
  `open_food_facts_universal`；Open Pet Food Facts fallback 记录为
  `open_pet_food_facts`；普通 Open Food Facts fallback 记录为
  `open_food_facts`；手动录入记录为 `manual`。
- `partial_found` 是查询流程状态，不是数据库字段值。它表示 barcode 对应商品
  存在但名称缺失；保存前用户仍必须补充满足 `products.name` 非空约束的名称。
- 商品数据库字段缺失时允许用户补充，不会自动推断保质期。
- `image_url` 保留 API 图片和历史外部链接；不得由用户上传流程覆盖或删除。
- `user_image_url` 只属于 product，不属于 batch；为空时自动回退到 `image_url`。
- `size_value` / `size_unit` 只属于 product，不属于 batch；两者空输入均保存为 `null`，不从商品名称推断。

## inventory_batches

库存批次数据。每次购买或每个具有独立生产/到期信息的库存都应单独创建批次。

| 字段 | 建议类型 | 是否必填 | 说明 |
| --- | --- | --- | --- |
| `id` | `uuid` | 是 | 主键 |
| `user_id` | `uuid` | 是 | 外键，关联 `auth.users.id` |
| `product_id` | `uuid` | 是 | 外键，关联 `products.id` |
| `quantity` | `numeric` | 是 | 当前库存数量，不得小于 0 |
| `unit` | `text` | 是 | 单位，如罐、条、袋、盒 |
| `production_date` | `date` | 否 | 生产日期 |
| `shelf_life_value` | `integer` | 否 | 保质期数值 |
| `shelf_life_unit` | `text` | 否 | 保质期单位，如 `day`、`month`、`year` |
| `expiry_date` | `date` | 是 | 最终到期日，首页排序和状态计算依据 |
| `storage_location` | `text` | 否 | 储存位置 |
| `note` | `text` | 否 | 批次备注 |
| `status` | `text` | 是 | 建议值：`active`、`consumed`、`discarded` |
| `last_consumed_at` | `timestamptz` | 否 | 该批次最近一次执行消耗扣减的时间；新建或未消耗过时为 `null` |
| `created_at` | `timestamptz` | 是 | 创建时间 |
| `updated_at` | `timestamptz` | 是 | 最后更新时间 |

建议约束：

- `product_id` 必须引用有效商品。
- `user_id` 必须等于当前 `auth.uid()`。
- RLS 写入策略会确认关联商品也属于当前用户。
- `quantity >= 0`。
- `status` 默认值为 `active`。
- `shelf_life_value` 有值时必须大于 0。
- `shelf_life_unit` 仅允许受支持的单位。
- 使用自动计算方式时，`production_date`、`shelf_life_value` 和 `shelf_life_unit` 必须同时存在。
- 直接填写“保质期至”时，允许保质期时长相关字段为空。
- `quantity = 0` 时允许用户将 `status` 更新为 `consumed`，但不自动删除批次。

## 到期日录入规则

### 方式 A：生产日期 + 保质期时长

用户输入：

- `production_date`
- `shelf_life_value`
- `shelf_life_unit`

系统计算并保存 `expiry_date`。例如：

```text
2026-06-01 + 24 months = 2028-06-01
```

### 方式 B：直接填写保质期至

用户直接输入 `expiry_date`。`production_date` 和保质期时长字段可以为空。

### 统一结果

两种方式最终都必须得到非空的 `expiry_date`。未来提醒、首页排序和筛选不得依赖某一种录入方式的专属字段。

## 首页状态计算

仅对需要展示的库存批次计算状态。默认首页查询 `status = active` 的记录，
并按 `expiry_date` 升序排列。

数量为 0 的 active 批次仍短暂显示，以便用户明确点击“标记为已消耗”。
标记后状态变为 `consumed`，默认首页不再展示，但记录不会被物理删除。

以本地日期的“今天”为基准：

- `expiry_date < today`：已过期
- `today <= expiry_date <= today + 7 days`：7 天内到期
- `today + 7 days < expiry_date <= today + 30 days`：30 天内到期
- `expiry_date > today + 30 days`：正常

到期展示状态是根据日期动态计算的派生值，不建议与批次生命周期字段 `status` 混为一谈。

## Supabase 实现

- schema 位于 `supabase/schema.sql`。
- `products.user_id` 和 `inventory_batches.user_id` 关联 `auth.users.id`。
- 两张表均启用 RLS，只允许 `user_id = auth.uid()` 的访问。
- 批次的 insert/update 策略额外验证关联商品属于当前用户。
- `inventory_batches.product_id` 使用 `on delete restrict`，避免误删库存历史。
- `updated_at` 由轻量数据库触发器维护。
- v0.2.11 使用 Public bucket `product-images` 保存用户主图，路径为
  `{user_id}/{product_id}/{random_uuid}.jpg`。URL 获得者可公开读取；Storage RLS
  仅允许 authenticated 用户写入、替换和删除自己 user_id 首段的对象。

## v0.2 数据模型检查

- 当前 `supabase/schema.sql` 已包含 nullable 的 `barcode`、`brand`、
  `image_url`、`category` 字段和带默认值的 `source` 字段。
- 当前 schema 已包含用户维度的非空 barcode 唯一索引。
- 本轮无需新增 migration，也未修改 v0.1 已验证的 RLS 策略。
- 条形码只用于识别或复用 `products`，绝不用于合并
  `inventory_batches`。

## v0.2.1 数据模型检查

- Go-UPC 接入只新增 `products.source = 'go_upc'` 的来源取值说明。
- 当前 `supabase/schema.sql` 无需修改；`products` 和 `inventory_batches`
  继续保持分离。
- 同一 barcode 的每次保存仍然创建独立 `inventory_batches`，不得合并批次。

## v0.2.12-D 数据模型检查

- `products.size_value` 为 nullable `numeric`，`products.size_unit` 为 nullable `text`；没有默认值、索引或格式约束。
- 已部署的 legacy `products.size` text 列保留，不由应用读写、删除或回填；本版本不从旧商品名或 legacy 值拆分容量。
- 外部 API 仅在返回明确容量字段时预填结构化字段，不通过正则猜测商品名称中的容量。

## v0.3.2 Product 删除与 Storage 生命周期检查

- `products` 与 `inventory_batches` 继续是一对多关系；`inventory_batches.product_id`
  使用 `on delete restrict`，因此删除 Product 前必须先处理全部关联 batch。
- `inventory_batches.status` 当前允许 `active`、`consumed`、`discarded`。Product
  删除 RPC 只物理删除 `consumed` / `discarded`；任何 `active` batch 都让 RPC 返回
  `blocked_active`，不会级联删除库存。若未来出现未被 RPC 白名单覆盖的状态，Product
  删除会被 FK 拒绝并回滚。
- 新 migration `20260820120000_add_product_deletion_rpc.sql` 新增
  `public.delete_product_with_history(uuid)`。函数为 `security invoker`，固定空
  `search_path`，以 `auth.uid()` 过滤 owner，先锁定 Product 行，再在同一事务中检查
  active、删除历史 batch、删除 Product，并返回结果和当时的 `user_image_url`。
- Product 与 batch 的 owner DELETE policy 保持不变；RPC 只授予 `authenticated` 执行，
  撤销 `public` / `anon` 执行。没有新增 CASCADE、没有改变 RLS 隔离。
- 用户上传图片对象路径为
  `{user_id}/{product_id}/{random_uuid}.jpg`。共享 resolver 将非空 `user_image_url`
  分为 `none / valid / invalid`：只有 URL origin、bucket marker、首段 `user_id` 和第二段
  `product_id` 均严格匹配当前 Supabase 项目与待删 Product 时才允许 Storage remove；
  invalid 路径进入 cleanup pending / warning，不静默视为成功。`image_url` 始终视为外部
  回退图，不参与删除。
- `storage.objects` 需要 authenticated owner-scoped `SELECT` policy 才能让 Storage
  remove 链路可靠工作；tracked corrective migration
  `20260820130000_add_product_image_select_policy.sql` 已由用户部署并验证，与既有 owner-scoped
  `INSERT` / `UPDATE` / `DELETE` policy 一并生效。
- 初始 Product deletion RPC migration 已由用户部署并完成 RPC 存在性、SECURITY INVOKER、
  空 `search_path` 和 EXECUTE 权限验证；当前 corrective fix 未修改 RPC、FK 或 Product / batch
  RLS。用户随后完成 Production / iPhone PWA 复验：standalone 用户图片删除后的 Storage
  object 实际消失、整个 Product 删除后的对应 Storage object 实际消失、Product 仍有 active
  batch 时整 Product 删除被禁止，均为 PASS。

## v0.3.3 Discarded Batch Archive 生命周期检查

- 无需 migration。现有 `inventory_batches.status` 已允许 `active`、`consumed`、`discarded`。
- 当前库存删除只将 owner-scoped 的 active batch 更新为 `discarded`；Product、商品图片和其他
  batch 保持不变。active 查询继续只读取 `status='active'`。
- Archive 查询同时读取 `consumed` 与 `discarded`，两种历史状态继续使用同一张表和既有 RLS。
- Archive 历史删除才执行 hard delete，并同时允许两种 archived 状态；Product deletion RPC 的
  `consumed / discarded` 白名单保持不变。

## 批次最近消耗时间（`last_consumed_at`）检查

- 新增向后兼容 migration `supabase/migrations/20261204142000_add_batch_last_consumed_at.sql`，在 `inventory_batches` 上增加可空列 `last_consumed_at timestamptz`（默认 `null`）。
- 仅在确认执行消耗扣减（`handleConsume`）时写入 `last_consumed_at`；新建批次、同到期日补货合并、商品编辑及标记归档均不改写该字段。
- 不新增事件日志表，不修改 RLS 策略与 `delete_product_with_history(uuid)` RPC，存量批次默认 `null` 并在前端显示“暂无消耗记录”。
