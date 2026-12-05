# 开发日志

## 2026-12-05

### 批次最近消耗时间（`last_consumed_at`）Production 实测验收通过

- 对应 implementation commit：`16116e3`（已推送至 `origin/main` 并部署到 Vercel Production）。
- 用户在真实使用中确认：线上页面已展示对应字段，存量未消耗批次显示无记录回退文案，点击消耗后正常出现消耗时间，反馈体验良好。
- 本轮仅同步治理文档（`PROJECT_STATE.md`、`DEVLOG.md`、`DECISIONS.md`），无业务代码、依赖或数据库变更，沿用 2026-12-04 完整 29 files / 356 tests 与 `npm run build` PASS 证据。

## 2026-12-04

### 批次最近消耗时间（`last_consumed_at`）本地实现

- 新增向后兼容 migration `supabase/migrations/20261204142000_add_batch_last_consumed_at.sql` 并同步 `supabase/schema.sql`：在 `inventory_batches` 增加可空列 `last_consumed_at timestamptz`，不修改 RLS、RPC 或存量数据。
- 在 `src/lib/inventory.js` 新增 `createConsumeBatchUpdate`（写入归一化 `quantity` 与 ISO `last_consumed_at`，不改 `status`）与 `formatLastConsumedAt`（本地 `今天 HH:mm` / `昨天 HH:mm` / `MM-DD HH:mm` / `YYYY-MM-DD HH:mm`，空值或无效值回退“暂无消耗记录”）。
- 在 `src/lib/auth.js` 的 `createInventoryBatchesQuery` 中增加 `last_consumed_at` 查询字段；`src/App.jsx` 的 `handleConsume` 改为调用 `createConsumeBatchUpdate(nextQuantity)`，补货合并与标记归档保持原语义不改写该字段。
- 在 `src/components/BatchDetail.jsx`（当前库存/归档数量卡片）与 `src/components/InventoryOperationPanel.jsx`（库存操作摘要卡片）中展示 `上次消耗：...`。
- TDD 先补失败测试并确认 10 项按预期失败，实现后完整 `npm test` 29 files / 356 tests PASS，`npm run build` PASS（保留既有 >500 kB chunk 警告）。
- 用户已在远程 Supabase SQL Editor 执行 `20261204142000_add_batch_last_consumed_at.sql`（Success）并授权 commit 与正常 push 到 `origin/main`；Production / iPhone PWA 真机验收待部署后执行。无新增依赖、无外部项目文件变更、未读取或打印 secrets。

## 2026-10-08

### v0.3.5 Final Docs-Only Closeout

- baseline：main，HEAD / origin/main / 只读远端main均`2662d72890d29398eb6fa6f3c353bfbb5af274aa`，ahead/behind0/0，working tree clean。该fix commit已正常push，Vercel check及Production deployment此前确认success。
- 用户确认最终Production iPhone PWA验收通过并批准closeout：open、卡片/分类swipe与tap、两路Detail Back与上下空白、Add各区域、三类表单Protected Exit、dirty拒绝后草稿保留、危险确认保护、纵向滚动与正常点击PASS。
- 最终Sidebar自然左滑8/10成功、误切分类0次；纵向滚动、分类点击及下一次tap PASS，用户评价自然顺手。偶发识别失败保留为已接受的非阻塞UX limitation，不再要求本版本修复，不改写为9/10或100%。Safari与Production desktop未单独验收。
- 仅更新七份入口/治理文档，保留历史失败、修复、验收与171定向/348完整tests、build PASS证据；不重跑测试/build。执行diff、治理/staged范围及正常Push Gate所需检查；用户授权独立docs closeout commit及正常push，trailer为Project-State-Review: updated，不预报本次push成功。
- Current version保持v0.3.5，Current status为completed / closed，Blockers为`暂无明确阻塞。`；Next Action为基于真实反馈评估下一项Backlog，不自动启动新版本。无业务代码、依赖、DB/Supabase或外部项目文件变化，未读取/输出secrets。

### v0.3.5 Sidebar Swipe UX Fix Release review与授权

- baseline：main，HEAD / origin/main / 只读远端main均`340ee6e26aacc2d3c7d988faf359d6555c535b3f`；ahead/behind0/0，11个已知tracked修改，无新增文件。
- 最终review无blocker：仅Sidebar启用1.5:1/50px与30px实际横滑意图；其他页面默认2:1/30px，60px/800ms、纵向起手、多指/cancel、Protected Exit及原owner接线保持。有效up记录匹配click token，capture一次消费/最多一秒/下一次pointerdown清除；未增加全局pointer拦截。
- 业务代码/测试未变，沿用171定向/348完整tests及build PASS；重跑diff/语法/治理/staged范围及commit/pre-push所需检查。用户授权独立`fix: improve sidebar swipe close reliability` commit、`Project-State-Review: updated`和正常origin/main push，不跳过hook、不force、不amend。
- PROJECT_STATE转为等待新修复Production iPhone PWA重新验收，Blockers保持`暂无明确阻塞。`；保留此前PASS与Sidebar 1/3、3/3、3/3 findings。新commit部署按SHA查询；本条是提交前review与授权记录，不预报push/deployment/验收成功，不closeout。
- 本轮仅治理文档同步，无新依赖、DB/Supabase/Barcode/图片业务/Batch lifecycle或外部项目文件变化，未主动读取/输出secrets。真实iOS滚动仲裁与click合成仍须复验。

### v0.3.5 Sidebar Swipe Close Final UX Fix（仅本地完成，待review）

- baseline：main，HEAD / 本地origin/main `340ee6e26aacc2d3c7d988faf359d6555c535b3f`，ahead/behind0/0，初始working tree clean；本轮不commit/push/部署。
- 用户第三轮Production iPhone PWA确认左边缘open、Detail上下空白Back、Add各区域Back、编辑/新增Protected Exit、危险确认、纵向滚动及原点击PASS。剩余Sidebar close分类区1/3、标题3/3、滚动后分类区3/3，倾斜左滑较难且失败可能误点；没有真实Pointer轨迹，不把计数直接当作已复现浏览器根因。
- 代码证据：Sidebar沿用2:1/30px；click suppression仅导航成功mark，明显但失败的横滑未被保护。仅Sidebar新增horizontalRatio1.5/maxVerticalDistance50/clickIntentDistance30；其他页面默认2/30，60px/800ms与纵向起手、多指/cancel保护保持。
- 实际观察到至少30px、横向>=1.5*过程最大纵移时保留意图；有效up即使短于60、反向、退回或超时也只保护尾随click。纵向/多指/cancel/scope/reset失效仍清除；800ms仍限制导航，超时不close；不改变main capture、一秒token/一次消费/下一次pointerdown清理，不阻止pointer滚动事件。
- 新增19 tests，先观察失败再实现；定向13 files / 171 tests、完整29 files / 348 tests、build PASS（保留原>500 kB chunk警告），diff/语法/范围及治理检查PASS。覆盖倾斜边界、纵向优先、失败横滑/慢速/退回、multi/cancel/reset、默认其他页面、category tap/swipe/下一次tap及disabled main冒泡。
- Node手动模拟事件/capture，不证明iOS仲裁、click合成或实际3次成功率；本地新修复未Production验收，不closeout。无新依赖、DB/Supabase/Barcode/图片业务/其他Backlog或外部项目文件变化，未主动读取/输出secrets。

### v0.3.5 Final Gesture Fix Review & Release 授权

- baseline：main，HEAD / origin/main / 只读远端main均`318cfe6a991bdc798fed1fccd282933c08e176f7`，ahead/behind0/0；15个已知tracked修改，无新增文件。
- 聚焦review无blocker：主列表与任务页main绑定路径互斥，任务页转发四类Pointer事件给原controller，子section无重复绑定；原mode、Back/Protected Exit/busy/confirmation不被绕过，卸载清理ref和reset一致。Sidebar打开时main open disabled，up不能凭空创建start；Bottom Navigation/保存/删除/文件输入未获起滑许可，正常tap保留。
- 本轮业务代码/测试未变，沿用定向152 / 完整329 tests与build PASS；重跑diff、语法、治理/staged范围及commit/pre-push所需检查。用户授权独立`fix: improve mobile gesture coverage` commit及正常origin/main push，使用`Project-State-Review: updated`，不跳过hook、不force、不amend。
- 治理Next Action改为本次Production部署可用后的A/B/C真机复验，保留318cfe6六组用户PASS及历史UX findings。Node不证明label默认行为、真实命中和iOS边缘；本次不closeout，不预报新修复人工PASS。
- 本条是提交前review与授权记录，不预报commit/push/deployment成功；最终结果以本轮Git及commit对应部署查询为准。无依赖、DB/Supabase/Barcode/图片业务/Batch lifecycle或外部项目文件变化，未主动读取/输出secrets。

### v0.3.5 Final Gesture Usability Fix（本地完成，awaiting review）

- baseline：main，HEAD / 本地origin/main `318cfe6a991bdc798fed1fccd282933c08e176f7`，ahead/behind0/0，初始working tree clean。本轮不commit/push/部署。
- 用户确认该Production修复的卡片tap/右滑、Sidebar分类tap/左滑、Product Edit/Add/Add Inventory未保存退出、危险确认保护和纵向滚动PASS；仍有A左边缘限制、B Detail上下空白、C Add大部分位置不能起滑。保留原a811b11普通位置FAIL及指定位置PASS历史，不泛化已知PASS。
- 实际原因：App的minStartX=24显式拒绝左边缘；Detail/Add仅内部section监听，App header、外层padding及main底部留白未覆盖；blanket label排除同时拒绝字段标题文字。
- 定向修复：删去人为边缘限制；main使用原min-h-screen及padding覆盖页面，home/archive直接复用open handlers，任务页仅经ref转发当前子组件原controller；hook注册/卸载清理，子section不再重复绑定。Detail mode、所有Back callback及Protected Exit逻辑不变。
- label非编辑文字可起滑，input/textarea/select/contenteditable、扫码/picker/data-no-swipe及未获许可的保存/删除按钮继续排除。click suppression代码未改；正常tap不preventDefault，合格swipe继续阻断尾随click。
- 先新增失败测试再实现；新增11 tests，包含x=0、完整main监听面/单owner、原返回目标、内部mode/dirty/busy/危险确认、label与实际控件、ref卸载清理。旧App接线用例改由main触发，standalone组件保留本地绑定。定向13 files / 152 tests、完整29 files / 329 tests、build PASS（原>500 kB chunk警告）；diff/语法/范围及治理检查PASS。
- 本地新修复未发布、未Production验收；Node测试不能证明系统边缘仲裁、真实命中区域或label默认聚焦/软键盘/文本选择。保留真机复验清单，不completed/closed。无新增依赖、DB/Supabase/Barcode/图片业务/Batch lifecycle或外部项目文件变化，未主动读取/输出secrets。

### v0.3.5 体验修复最终 review 与发布授权

- 实际baseline仍main，HEAD / origin/main / 只读远端main均`a811b11e7671557962be2bd056506e50efa95705`，ahead/behind 0/0；已知17个tracked修改，无新增文件。
- 最终聚焦review无blocker：Sidebar是内容div的sibling、App main的descendant，无portal；卡片/Sidebar/Detail均经过稳定main的capture。导航前记录的token不随owner卸载/reset清除；下一次pointerdown、键盘/程序/其他pointer及过期点击不会被误拦。硬排除先于显式允许，保存/删除/编辑控件仍保护。
- 本轮只调整治理文档，业务代码及测试未变化，沿用定向141 / 完整318 tests及build PASS；重跑diff、治理/staged范围、语法与commit/pre-push所需检查。用户已授权独立`fix: expand mobile swipe gesture areas` commit及正常origin/main push，使用`Project-State-Review: updated`；不amend、不force、不跳过hook。
- Current status / Next Action改为等待Production iPhone PWA复验，Blockers保持`暂无明确阻塞。`；原Production普通位置FAIL与指定位置PASS保留。真实click合成/卸载目标仍是真机必测项，版本不closeout。
- 本条记录提交前review与发布授权，不预报commit/push/deployment成功；结果由本轮Git及部署查询汇报。无外部项目文件、依赖或DB/Supabase变化，未主动读取或输出secrets。

### v0.3.5 发布前 Swipe Interaction Usability Fix（本地完成，待review/复验）

- baseline：main，HEAD / origin/main `a811b11e7671557962be2bd056506e50efa95705`，ahead/behind 0/0，初始working tree clean；本轮不commit/push/部署。
- 用户反馈原Production iPhone PWA普通位置open / close / Active及Archive detail Back FAIL，Sidebar纵向滚动PASS；指定非交互起点open / close / detail Back三项PASS（iOS 27.0.1）。用户确认希望普通位置自然起滑，授权在v0.3.5内定向修复，不建立新版本。
- 保留原Pointer Events核心与阈值；默认排除编辑控件/label/媒体/未允许按钮，显式允许Active/Archive卡片（含图片）、Sidebar分类/导航、详情展示图片及安全Back/Cancel。未改变数据、Category Navigation或Protected Exit语义。
- 稳定App main挂局部onClickCapture及onPointerDownCapture，各手势owner共用ref-backed click guard；合格swipe导航前记录身份/结束坐标，阻断匹配尾随click，一次消费、最多1秒，下一次pointerdown清除；键盘/程序/其他pointer点击保留。owner卸载/reset不丢保护；无document/window监听器，不依赖pointerup preventDefault。
- TDD先观察新增算法/click guard和接线用例失败，再实现；本轮定向13 files / 141 tests、完整29 files / 318 tests、npm run build PASS（原有>500 kB chunk警告），diff/语法/范围及治理检查通过。新增23 tests，覆盖允许区域、swipe-only动作、下一次tap、图片Back和dirty退出。
- Node harness仅模拟capture-before-target与目标判断，不证明浏览器click合成/DOM冒泡/卸载后的目标；这些是iPhone PWA必测项。修复未发布，未记录新Production/Safari/PWA PASS，版本未completed/closed。治理保持旧Production失败与本地修复待复验边界。
- 无新增依赖、DB/Supabase/Barcode/图片数据处理/Batch lifecycle变化，无外部项目文件变化，未主动读取或输出secrets。

### v0.3.5 提交前 review 与真机验收流程调整

- 用户明确取消本地手机式人工验收前置要求：桌面环境无法有效验证真实 mobile touch / Pointer Events / iPhone PWA 手势；改为提交前 review → implementation commit → 正常 push → 确认部署 → Production iPhone PWA 人工验收。
- 最终 review 无 blocker；21 个文件全部属于冻结范围，业务实现未新增变化，无依赖、DB / Supabase / Barcode / Product Image 链路或外部项目文件变化，未读取/输出 secrets。
- 保留此前定向 108 tests、完整 295 tests 与 build PASS 证据，本轮不重复业务测试/构建；重新检查 diff / staged scope、Project State、治理及 commit / pre-push gate 所需事项。
- Current status / Next Action / Version Index / Handoff 等同步为 awaiting Production iPhone PWA manual acceptance；Production deployment 需按 implementation commit 确认，不把 push 等同部署或验收 PASS。版本未 completed / closed；本条记录流程授权与提交前检查，不预报提交、推送或部署成功。

## 2026-10-07

### v0.3.5 — Mobile Gesture Navigation（implementation complete，awaiting manual acceptance）

- 实际基线main，HEAD / 本地origin/main / 只读远端main均c0aa4eb863f69621e585f23bfc1558b85f540588，ahead/behind 0/0，初始working tree clean。
- 按用户获批冻结要求加入touch-only Pointer Events helper/hook；App主列表open、Sidebar panel close、详情mode与新增表单Back各自单一owner，复用现有callback，不建立browser history。
- 冻结60px/30px/2:1/12px纵向起手/800ms规则；open排除左24px，interactive/media/picker起滑排除，local pan-y pinch-zoom，无全局hack或动画。
- Add / Add Inventory / Product Edit 用真实初始值及pending image判断dirty；按钮与手势共用inline退出确认，继续编辑完整保留草稿。加入局部submitting锁覆盖连续保存/图片上传阶段，修复同一路径busy返回按钮缺口；操作子组件最小报告确认/submission状态禁用swipe。
- TDD先加入检测/导航测试并观察失败，再实现；原Drawer lifecycle测试执行全部effects/cleanup，保留Escape/overlay/close/focus验证。最终定向11 files / 108 tests、完整29 files / 295 tests、npm run build PASS（保留>500 kB chunk警告）。git diff --check及治理范围/版本/headings检查PASS。
- 同步README / PROJECT_STATE / BACKLOG / ROADMAP / DECISIONS / TESTING。v0.3.5仅implementation complete，awaiting Production iPhone PWA manual acceptance，未completed/closed，未宣称Safari/PWA PASS；上一版本v0.3.4仍closed，Production记录仍对应既有部署。
- 无新依赖、DB/Supabase/Barcode/Product Image处理链路变更，无外部项目文件或secrets读取/输出。Add Inventory旧文案/remount语义有意保留；本轮不commit、不push。

### v0.3.4 docs-only closeout（completed / closed）

- closeout baseline：main，HEAD / 本地 origin/main 均为 implementation commit `989ee41f343e47c36e1ea987f3d8b65517345766`，ahead / behind 0 / 0，working tree clean；implementation 已正常 push，无后续未知代码变化。
- 已确认该 commit 的 GitHub Vercel check 与 Production deployment status 均 success。用户本地人工验收 A–E 全 PASS，随后 Production iPhone PWA 分类导航、selected state、组合筛选、Archive 独立、Drawer 关闭（含明确补确认的遮罩关闭）、长列表滚动、safe-area、无横向溢出与 PWA 重开全 PASS。
- Production 桌面浏览器未单独验收；Production desktop Escape / focus 不记录 PASS，仅此前本地验收通过。不将 iPhone PWA PASS 扩写为所有 Production 平台 PASS。
- PROJECT_STATE、TESTING、README、BACKLOG、ROADMAP 与 DECISIONS 据实同步 v0.3.4 completed / closed；保留既有 Version Index 项并更新状态，不新增版本号。Next Action 为基于真实使用反馈评估并确定下一项 Backlog 优先级，六项候选见 BACKLOG；未启动或冻结下一版本。
- 本轮只改治理文档，业务代码、依赖、数据库、外部项目文件未变，未读取或输出 secrets。沿用 implementation 定向 63 tests、完整 247 tests 与 build PASS，不机械重跑。
- closeout 验证：git diff --check、治理范围 / headings / Blockers / acceptance 边界 / Version Index 项数检查、3 个 hook / gate shell 语法检查均通过；既有 Project State Push Gate 测试 19 / 19 PASS。

### v0.3.4 — Category Navigation（implementation complete，awaiting manual acceptance）

- 实际 baseline：main，HEAD / 本地 origin/main 均为 55eabcf9c72996d89d300f5f784f5101559fd990，ahead / behind 0 / 0，初始 working tree clean，与用户审计一致。
- 按用户冻结规格及获批最小方案，将 Active 分类入口从页面 select 移入现有 Sidebar。分类直接来源于 PRODUCT_CATEGORIES；选择分类复用 categoryFilter 与现有返回库存回调，关闭 Drawer，保持搜索 / 临期。顶层库存保留原 Active 筛选；清除筛选逻辑不变。
- Archive 页面、查询及独立分类 / 搜索状态不变；filterInventoryBatches、历史分类兼容、batch lifecycle、数据库和图片链路不变。Drawer 保留关闭 / focus restore / safe-area，并补足长列表视口内滚动。
- TDD：旧实现下新增行为测试 8 项失败、Drawer 既有关闭行为 3 项通过；实现后最终定向 6 files / 63 tests、完整 27 files / 247 tests 全部通过。build 与 git diff --check 通过；build 有大于 500 kB chunk 警告，未扩大范围做 bundle 重构。
- 测试使用 Node shallow hook harness / 本地 fixtures 和静态 markup；真实浏览器焦点、触屏滚动、Production / iPhone PWA 验收仍待用户执行，最小清单见 TESTING.md。
- 未新增依赖，未读取或打印 secrets，未操作 Supabase 或外部项目文件；未 commit / push / reset / stash。本版本未 completed / closed。

### v0.3.4 提交前 review 与本地人工验收同步

- 用户于 2026-10-07 逐组完成本地人工验收并确认全部 PASS：A Sidebar 基本结构与滚动、B 分类导航与选中状态、C 组合筛选与清除、D Archive 独立性、E Drawer 关闭与焦点。本地验收期间没有代码或文档变化。
- 最终 diff review 未发现阻塞问题；范围仍为 Category Navigation、对应测试及治理文档，无新依赖或数据库 / migration / RPC / RLS、Barcode、Product Image、batch lifecycle 变更，Archive 保持独立。
- 提交准备只同步治理文档；继续沿用此前定向 63 tests、完整 247 tests 与 build PASS（代码未变化），本轮 git diff --check、3 个 gate / hook shell 语法检查均通过，Project State Push Gate 定向测试 19 / 19 PASS。用户授权正式 implementation commit 与正常 origin/main push；使用 Project-State-Review: updated，因为 PROJECT_STATE 相对远端有净变化。
- 本地 PASS 已同步 PROJECT_STATE / TESTING 及其他受影响治理文档；Next Action 为确认 Production 部署后进行 Production / iPhone PWA 人工验收。部署状态 Needs verification，不将 push 等同部署或人工验收 PASS，v0.3.4 不关闭。

## 2026-08-20

### v0.3.3 Discarded Batch Archive Flow（已完成并关闭）

- 当前库存“删除当前库存批次”已拆为独立的 `discardBatch` 操作：按 batch id、当前
  user id 和 `status='active'` 执行 `UPDATE { status: 'discarded' }`，检查返回行后从
  active 列表移除，并刷新 active / Archive 两路数据。Product、用户图片、Storage 和
  其他 batch 不受影响。
- Archive 查询扩展为 `status in ('consumed', 'discarded')`，继续按 `updated_at DESC`；
  筛选同时覆盖两种历史状态。Archive 卡片和详情使用共享状态文案：consumed 为“已消耗”，
  discarded 为“已删除”。
- Archive 的“删除历史批次”拆为独立 `deleteArchivedBatch`，仅对 consumed / discarded
  执行真正 hard delete；Product deletion 继续复用 v0.3.2 RPC、active guard 和 Storage
  cleanup contract。
- 无新增 migration、依赖、数据表、回收站、恢复、批量删除、独立“已删除”导航或 Category
  Navigation。规格见 `docs/V0.3.3_DISCARDED_BATCH_ARCHIVE.md`。
- 定向验证 8 个测试文件 / 95 个测试通过；完整 `npm test` 通过 26 个测试文件 / 234 个测试，
  `npm run build` 与 `git diff --check` 均通过。未连接 Supabase、未读取 secrets、未执行
  Production 数据操作。
- Production / iPhone PWA 最小人工复验已完成并 PASS：active batch 删除后进入 Archive 并显示“已删除”；
  Archive 中真正删除该历史 batch。v0.3.3 至此完成并关闭，Category Navigation 作为当前下一功能候选。

### v0.3.2 Product Deletion & Storage Cleanup 本地实现与 Production migration 部署（已完成并关闭）

- 新增 `supabase/migrations/20260820120000_add_product_deletion_rpc.sql`，并同步
  `supabase/schema.sql`：`delete_product_with_history(uuid)` 使用 `security invoker`、
  空 `search_path`、`auth.uid()` 与 Product 行锁，在单事务内拒绝 active batch、删除
  consumed / discarded 历史 batches 并删除 Product；未知状态由 `ON DELETE RESTRICT`
  失败并回滚。执行权限只授予 `authenticated`。
- Archive consumed detail 保留“删除历史批次”，新增带 active / loading / error fail-closed
  guard 的“删除整个商品”高风险二次确认；成功后返回 Archive、清除选中项并刷新 active /
  archive 两路状态。
- `getOwnProductImagePath` 现在要求当前 Supabase origin、`product-images` marker、
  `user_id/product_id` 两级路径；Product 删除使用 RPC 返回的锁定 `user_image_url`，DB
  提交后才 remove 自有对象，外部 `image_url` 永不删除。Storage 失败显示 cleanup pending，
  当前会话可显式重试同一路径且不重试 destructive RPC。
- 新增 RPC 合同、删除编排、Storage 路径和 Archive UI 测试；定向验证 6 个测试文件 / 51
  个测试通过；随后完整 `npm test` 通过 25 个测试文件 / 219 个测试，`npm run build` 和
  `git diff --check` 通过。Production migration 已由用户部署并验证：RPC 存在、SECURITY
  INVOKER、空 `search_path`、`authenticated` EXECUTE 以及 `anon` / `PUBLIC` 无 EXECUTE；
  `postgres` / `service_role` 后台权限保持不变。后续 Production / iPhone PWA 复验结果见
  下方 closeout 记录。

### v0.3.2 Storage cleanup corrective fix（已部署，Production 复验 PASS）

- 真实验收发现 standalone “删除用户图片”和 whole Product deletion 都可能先清除
  `user_image_url` / Product，再把无法解析的非空 URL 当成“无需清理”，因此共享的
  Storage `remove()` 实际未被调用且没有 warning / retry；两条流程共同根因是旧 helper
  把 `none` 与 invalid path 合并为空字符串。另确认 Storage `remove()` 需要 owner-scoped
  authenticated `SELECT` policy，新增 tracked corrective migration
  `20260820130000_add_product_image_select_policy.sql`；未修改已验收的 Product deletion RPC。
- `resolveOwnProductImagePath` 现在返回 `none / valid / invalid` 三态；valid 的 Production
  public URL 必须进入共享 `removeProductImagePath`，invalid 非空 URL 进入明确的
  cleanup pending / warning，不尝试不安全路径；Storage error 显示 partial success 并只
  提供同一路径 retry。standalone 图片删除、替换旧图和 Product deletion 均复用该链路，
  外部 `image_url` 不参与 cleanup。
- 新增 Production public URL、standalone remove、whole Product remove、无图、invalid path、
  Storage failure / retry 与 SELECT policy 合同测试；定向验证 4 个测试文件 / 43 个测试，
  完整 `npm test` 通过 26 个测试文件 / 228 个测试，`npm run build` 与 `git diff --check`
  通过。用户已部署并验证 corrective migration，Production `product-images` 现有
  authenticated owner-scoped INSERT / UPDATE / DELETE / SELECT policies；前端 Production
  发布确认及两条真实图片 cleanup manual acceptance 已由用户完成：standalone 用户图片删除
  后 Storage object 实际消失 PASS；删除整个 Product 后对应 Storage object 实际消失 PASS；
  Product 仍有 active batch 时整 Product 删除被禁止 PASS。v0.3.2 已关闭。

### v0.3.1 Archive & Navigation Foundation

- 在库存标题区新增移动端 hamburger 与左侧 drawer；drawer 只包含“库存 / 已归档”，支持 selected state、遮罩 / Escape 关闭、焦点恢复、横向溢出保护和 iPhone safe-area。底部导航仍保持“库存 | + | 我的”。
- 参数化既有 inventory batch query：active 默认 `status='active'` + 到期日升序，Archive 使用 `status='consumed'` + `updated_at DESC`；Archive 使用独立数据、loading、error、搜索和分类状态。
- 新增 Archive 历史卡片与只读 consumed BatchDetail；详情仅保留当前历史 batch 的二次确认删除，删除按 batch id、当前 user id、consumed 状态限定，0-row 失败，成功后留在 Archive 并保留 Product / 图片 / 其他 batch。
- 加固 consume 与 mark-consumed：分别检查 update 返回行；mark-consumed 同时限定 active 与 quantity=0。quantity=0 仍不会自动改变 status。
- 未修改 Supabase schema / migration、Auth、RLS、Storage policy、生产数据或 secrets；未实现分类侧栏迁移和 Product 删除。
- `npm test`：23 个测试文件 / 201 个测试通过；`npm run build` 成功；`git diff --check` 通过。Production / iPhone PWA 人工验收收尾见下文。

### v0.3.1 Production / iPhone PWA 人工验收收尾

- PASS：左侧 drawer 打开 / 关闭及“库存 / 已归档”切换；底部 `库存 | + | 我的` 保持不变；Archive 历史持久化、搜索、分类筛选和历史展示语义正常。
- PASS：consumed detail 隐藏 active / Product 写操作；实际删除一个 consumed batch 后，该历史 batch 消失，同 Product 的 active 库存、Product、图片及其他批次均保留；active 页面和既有筛选未发现回归。
- PASS：active batch `quantity=0` 后仍留在库存；显式标记为 consumed 后，该 batch 从 active 消失并进入 Archive。至此 v0.3.1 Production / iPhone PWA 人工验收 1–9 项全部通过。
- 本次仅同步验收结论；未修改业务代码、Supabase、Auth、RLS、Storage、schema、production data 或 secrets。下一正式版本改为 v0.3.2 Product Deletion & Storage Cleanup，Category Navigation 顺延。

### v0.3.2 优先级治理修正

- 基于真实 Archive 验收中“删除 consumed batch 后 Product 与用户图片仍保留”的结果，下一正式版本改为 Product Deletion & Storage Cleanup。
- 冻结方向：Product 删除入口位于 Archive / 已归档详情；保留历史 batch 删除；有 active batch 时禁止删除整个 Product；无 active batch 时删除 Product、关联历史 batches，并清理属于该 Product 的 `user_image_url` Storage 对象；不删除外部 `image_url` 资源。
- Category Navigation 顺延到后续版本，具体版本号尚未冻结。本次仅更新治理文档，未实施业务代码或任何 Supabase 变更。

### 新增 / 编辑商品窄屏表单 UI polish

- 保持品牌与容量/规格、分类与外部图片链接的两列布局；容量控件改为可收缩的数值主列与固定 `4rem` 单位列，避免 iPhone 窄屏横向溢出。
- 将“外部兜底图片链接（可选）”简化为“外部图片链接（可选）”，并统一分类与图片链接控件的顶部和高度对齐。
- 同步修正新增商品与批次详情编辑表单；未修改字段含义、保存逻辑、图片 fallback、Supabase、数据模型或业务逻辑。
- `npm test` 通过 19 个测试文件 / 187 个测试，`npm run build` 成功，`git diff --check` 通过。

### 商品图片 Production Manual Validation 状态同步

- 确认 iPhone PWA 拍照上传、相册选择上传、商品图片替换、删除用户图片及 fallback 均 PASS。
- 删除 `user_image_url` 后，有外部图片时正确回退到 `image_url`，无外部图片时回到无图占位；刷新 / 重开后状态保持正确。
- 双账号图片隔离 smoke 本次未执行，未额外创建测试账号；Android 图片流程也未执行。两项均记录为 deferred / not manually covered，不作为 blocker。
- 本轮仅同步验收文档，未修改业务代码、Supabase、Auth、RLS、Storage policy、schema 或 secrets。

## 2026-08-08

### Project Command Center 本地数据治理确认

- 完成 filesystem-level persistent data audit；未发现需要迁移的长期本机业务文件数据。
- 确认 Supabase Postgres / Storage 是本项目 canonical business persistence；浏览器认证 session、图片选择临时对象、测试临时 fixtures 和 `supabase/.temp` 均不属于项目级长期 filesystem data。
- 未创建 `/Users/wp/Projects/_project-data/food-expiry-manager/`，无 migration required。
- 未访问 Supabase、公网或 secrets；未修改业务代码、数据库、部署或 RLS。

### v0.2.11 商品图片上传 Production 验收补充

- 已在 Production iPhone PWA 完成拍照上传商品图片验收。
- 截至该次记录，Android、相册上传、替换、删除和双账号隔离未确认；后续 Production Manual Validation 结果见 2026-08-20 记录。

## 2026-08-01

- 食品过期管理正在接入 Project State Push Gate；实现与测试已开始。
- 尚未安装、提交或推送。

## 2026-07-22

### v0.2.12-D 商品容量 / 规格（结构化修正）

- 远程已执行的 legacy `products.size` text migration 保留；新增 `size_value numeric` 与 `size_unit text` 兼容 migration，不删除、不回填 legacy 字段。
- 新增和编辑商品改为数值输入与 `g` / `kg` / `ml` / `L` 下拉；空容量保存为两个 `null`，展示时组合为如 `170g`。
- 新增与编辑页的商品次级字段改为两行两列：品牌与容量规格同列、分类与图片链接同列；容量数值和单位保持同一行，默认单位为 `g`，空数值仍保存为两个 `null`。
- 无 barcode 商品复用键调整为名称 + 品牌 + 容量数值 + 容量单位；数值或单位不同均保留为独立 product。
- 条码流程只解析 API 明确提供的容量字段，不从商品名称猜测；首页卡片、详情与新增库存摘要仅在容量完整时展示。
- `npm test` 通过 18 个测试文件 / 167 个测试，`npm run build` 成功，`git diff --check` 通过。

### v0.2.12-C 删除库存批次

- 在 `inventory-operation` 增加危险操作区和“删除当前库存批次”二次确认；确认文案明确说明仅删除当前 batch，商品信息、商品图片和其他 batch 保留，操作不可恢复。
- 确认期间禁用其他库存操作与重复提交；取消不调用删除 handler。
- `App` 仅对 `inventory_batches` 执行 delete，按 batch id 与当前 user id 限定，并以 `select('id').maybeSingle()` 将 0 行删除视为失败。
- 删除成功后本地移除当前 batch、清除选择、返回库存列表并刷新 active batches；失败显示错误，不误报成功。
- 未修改 products、Schema、migration、Auth、RLS、Storage、环境变量或依赖。
- 新增删除确认、取消空 payload、当前 batch id、入口范围、App 删除范围及 0 行失败接线测试；`npm test` 通过 17 个测试文件 / 152 个测试，`npm run build` 成功，`git diff --check` 通过。

### v0.2.12-B2 库存操作

- 在 `inventory-operation` 状态展示当前库存数量和当前批次保质期，增加“新增库存”和“消耗库存”入口。
- 新增库存自动带入当前商品与既有 `product_id`；同商品、同到期日的 active 批次直接累加 quantity，不同到期日创建新的 `inventory_batches`，不重复创建 product。
- 消耗库存先进入确认状态，默认消耗数量为 1；取消不产生写入，确认只更新选中批次 quantity，并阻止负库存、超量和重复提交。
- quantity 降为 0 时不自动更新 status；只有显式确认“标记为已消耗”才写入 `status='consumed'`。
- 未修改 products 数据结构、Supabase schema、migration、Auth、RLS、Storage 或环境变量。
- 新增库存、消耗边界、取消空 payload、数量归零和 inventory-operation 展示测试；`npm test` 通过 16 个测试文件 / 148 个测试，`npm run build` 成功，`git diff --check` 通过。

### v0.2.12-B1 商品详情操作重构

- `BatchDetail` 从单一商品编辑状态拆分为默认查看、商品编辑和库存操作三个显式状态。
- 查看模式展示商品、品牌、分类、保质期和当前库存，只提供“编辑商品”和“库存操作”入口；不再显示保存、消耗或数量输入控件。
- 商品编辑模式只编辑 `products` 的名称、品牌、分类和图片相关字段；“保存修改”不再调用任何 `inventory_batches` 更新。
- 库存操作模式本阶段只展示当前库存和“消耗库存”的后续确认流程占位；不重构新增库存流程，也不执行数量扣减或 `consumed` 状态更新。
- 移除详情页与父组件之间的数量、扣减和 consumed 写入接线，避免旧入口被误触发；未修改 Supabase schema、migration、Auth、RLS 或数据模型。
- 新增三态展示与写入边界测试；`npm test` 通过 15 个测试文件 / 136 个测试，`npm run build` 成功，`git diff --check` 通过。

### v0.2.12-A 首页 Mobile UX Polish

- 首页认证信息从库存页顶部迁移到“我的”页，展示现有账号状态、脱敏邮箱和退出登录。
- 新增固定底部导航，顶层 Tab 仍仅包含“库存”和“我的”；居中的无文字 `+` 是唯一新增商品入口。新增商品、库存详情和编辑任务流不显示导航。
- 导航改为与页面背景融合的轻量区域，移除白色圆角卡片和阴影；库存、添加、我的均使用内置 SVG 图标，默认灰色，选中 Tab 使用现有绿色和 underline；库存页移除重复的内容区添加按钮。
- 导航与内容底部均使用 `safe-area-inset-bottom`，避免 iPhone PWA 的 Home Indicator 遮挡；Android 继续使用同一普通底部间距。
- 库存首页仅保留“库存”标题，移除产品名与批次排序说明，不改变搜索、筛选或列表。
- “我的”页增加提醒设置、数据导出、偏好设置的“开发中”禁用占位，不创建空页面。
- 未修改 Supabase Auth flow、schema、RLS、环境变量、库存 API 或数据模型。
- 新增导航组件测试；`npm test` 通过 15 个测试文件 / 134 个测试，`npm run build` 成功，`git diff --check` 通过。

## 2026-07-19

### v0.2.11 商品图片上传（远程 Storage 已部署，Production iPhone PWA 拍照上传已验收）

- 新增 `products.user_image_url` migration、Public `product-images` bucket 与按 user_id 首段限制的 Storage 写入、更新、删除 policy。
- 新增前端 JPEG 压缩、1600 px 长边、10 MB 原文件和 1.5 MB 输出限制；支持拍照、相册、本地预览、上传、替换和删除。
- 用户图优先于 API / 历史外链 `image_url`；上传失败不会回滚已保存商品和库存批次。
- Supabase migration、Public bucket 与 Storage policy 已由用户在远程成功执行；Production
  iPhone PWA 拍照上传已验收通过；截至该次记录，Android、相册上传、替换、删除和双账号隔离未确认。后续 Production Manual Validation 结果见 2026-08-20 记录。未读取 secrets。

记录已完成的项目工作，按日期倒序维护。

## 2026-07-14

### v0.2.10 Email OTP Authentication Flow

- 状态：已完成，并通过本地、Production Web 与 iPhone standalone Web App 验收。
- 登录流程改为“发送邮箱 8 位验证码 → 同页输入验证码验证”；发送继续使用
  `signInWithOtp()` 和 `shouldCreateUser: true`，不再传递 `emailRedirectTo`。
- 验证使用 `verifyOtp({ email, token, type: 'email' })`；验证码格式在前端限制为
  8 位数字，发送与验证失败均返回通用提示，不记录验证码或 Supabase 内部错误。
- 保留 session 恢复、auth state listener、同 user token refresh 不重复加载库存、
  user switch stale guard 和退出清理；`detectSessionInUrl` 未修改。
- 未修改 Supabase Dashboard、schema、migration、RLS、`products`、
  `inventory_batches`、`user_id`、数据迁移或 barcode 功能；未读取或打印 secrets。
- Resend SMTP 与已验证邮件域已用于 OTP 邮件投递；未在仓库记录凭据、API key 或
  用户邮箱。
- 本地与 Production Web 均验证 OTP 发送、8 位验证码登录、session 恢复、退出清理和
  同邮箱库存恢复；iPhone 主屏幕 standalone Web App 已验证同一闭环，确认不再依赖
  Magic Link 跳转 Safari。iPhone Safari 未单独测试，不阻塞本版本。

## 2026-07-09

### v0.2.9 Supabase light keepalive and operations

- 状态：已完成，并通过 Production 保活链路验收。
- 新增 tracked migration：`keepalive_ping()` 使用 `security invoker`，只返回
  固定 boolean，不访问 `products`、`inventory_batches` 或 Auth 数据，不执行写操作。
- 显式撤销函数对 `PUBLIC` 和 `authenticated` 的执行权限，只授权 `anon`。
- 新增 `/api/supabase-keepalive` Web Standard GET handler：校验服务端 `CRON_SECRET`，
  使用 Supabase URL 和 anon key 顺序调用 3 次 RPC，任意失败即返回非 2xx。
- endpoint 不调用 Go-UPC、Open Food Facts 或其他第三方服务；未修改前端、
  Auth、库存逻辑、业务表 schema 或 RLS。
- 新增 `vercel.json` 每日 Cron。`17 4 * * *` 在 Vercel Hobby 下表示每天于
  UTC 04:00-04:59 窗口内执行一次，不保证精确在 04:17。
- 新增 5 个自动化测试，覆盖 401、3 次顺序成功、失败停止、fetch 异常和日志 /
  响应脱敏。
- 本地完整自动化测试通过：13 files / 110 tests；其中原有 105 个测试继续通过。
- Production 已配置 Vercel Cron，Path 为 `/api/supabase-keepalive`，Schedule 为
  `17 4 * * *`；Hobby 计划按每天 UTC 04:00-04:59 窗口执行一次理解，不声称
  精确在 04:17 触发。
- `CRON_SECRET` 已配置在 Vercel Production 服务端环境变量中；未记录、读取或
  暴露实际值，未引入 service role key。
- Supabase migration 已执行；RPC 只返回固定 boolean，不读取或修改
  `products`、`inventory_batches`、Auth 或其他业务数据。
- 配置后已重新部署 Production。
- 浏览器无授权访问 endpoint 返回 `{"ok":false}`，Vercel Logs 对应 Chrome 请求为
  401，这是正常保护行为。
- 首次自动保活链路已成功：Supabase API Logs 确认连续 3 条相邻
  `POST /rest/v1/rpc/keepalive_ping`，status 均为 200。
- Cron 失败只影响当次保活，不影响前端正常登录、库存读取和扫码。
- 桌面 JSON 仍只是 v0.2.7 旧迁移前备份，不是持续数据库备份。

## 2026-07-08

### v0.2.8 Vercel production deployment and phone smoke

- 已将 GitHub 仓库连接到 Vercel，并以 Vite 作为 Framework 部署当前静态前端。
- Vercel Root Directory 为 `.`，Build Command 为 `npm run build`，Output
  Directory 为 `dist`。
- Production URL 为 `https://food-expiry-manager-two.vercel.app/`。
- Vercel 前端只配置 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`；未向前端
  暴露 Supabase service role key、数据库密码、Dashboard token 或 Go-UPC API key。
- Supabase Auth 已配置 Production Site URL 和 Production Redirect URL；
  `localhost:5177` 与 `127.0.0.1:5177` 本地 Redirect 继续保留。
- 电脑端 Production URL 正常打开，Magic Link 登录成功。
- 手机端 Magic Link 登录成功；刷新和重新打开后 session 保持。
- 退出后库存立即清空。
- 手机 HTTPS 环境下摄像头可以启动。
- 手机扫描此前未录入的真实猫罐头条码后，生产远程查询成功并自动填写商品信息。
- 第三方数据此次没有返回图片，但不阻塞部署；后续图片体验作为独立候选事项处理。
- 新增真实商品数据刷新后仍然存在，页面无明显报错。
- 原迁移过来的测试库存已由用户在 Supabase 中主动清空；清空仅删除永久邮箱账号
  名下的 `products` 和 `inventory_batches`，永久邮箱 Auth 用户保留。
- 清理后只读验收为 `products = 0`、`inventory_batches = 0`，随后开始录入真实库存。
- 桌面迁移前 JSON 备份继续保留在仓库外；本次文档不记录完整 UUID、邮箱或敏感数据。
- 本轮未修改业务代码、测试、package / lockfile、Supabase schema / RLS、
  Edge Function、Vercel 配置或 `.env` / secrets。

### v0.2.7 Permanent Email Auth final acceptance and migration closure

- 已完成 Supabase Email Provider、Confirm email、本地 Site URL 和本地 Redirect URL
  配置，并使用默认 Supabase 邮件服务完成真实 Magic Link 登录。
- Magic Link 曾因默认邮件服务短时间发送频率限制出现一次临时发送失败；等待额度
  恢复后重新发送并使用最新邮件链接登录成功，该问题不属于应用代码缺陷。
- 永久邮箱账号已建立，刷新后 session 保持；同一邮箱跨浏览器登录确认是同一账号。
- 退出邮箱账号后页面库存立即清空并返回登录页；再次使用同一邮箱登录后库存恢复。
- 迁移前已生成本地 JSON 备份并由用户保留在仓库外；备份内容、完整 UUID 和邮箱
  未写入文档或 Git。
- 已通过 fail-closed 单事务将旧 anonymous 库存迁移到永久邮箱账号，只更新
  `products.user_id` 和 `inventory_batches.user_id`，product 主键和 batch 的
  `product_id` 保持不变。
- 迁移数量验收通过：8 个 products、12 个 inventory batches，其中 active 9、
  consumed 3、active quantity 27，invalid product refs = 0，owner mismatches = 0。
- 首页只显示 9 个 active 批次是正确行为；3 个 consumed 批次保留在数据库中。
- 迁移后旧 anonymous session 无权访问已迁移库存，邮箱账号可正常读取库存，说明
  RLS 隔离、页面缓存清理和账号切换保护均按预期工作。
- 已确认三个无业务数据 anonymous users 的 products、batches 和 active quantity
  均为 0，随后通过 Supabase Dashboard 删除。
- 删除后最终只读验收通过：永久邮箱账号存在且不是 anonymous，已删除 anonymous
  users 不再存在，业务数据仍为 8 / 12 / 9 / 3 / 27，关系校验为 0 异常。
- 本次最终收口未修改 Supabase schema、RLS、Edge Function 或业务数据结构。

### v0.2.7 Permanent Email Auth implementation Phase 1

- 将 App 启动认证流程从“无 session 自动 anonymous sign-in”改为“只恢复已有
  Supabase session；无 session 显示邮箱 Magic Link 登录界面”。
- 本轮不再调用 `signInAnonymously()`，也不提供“以访客身份继续”按钮。
- 已有 anonymous session 继续兼容读取当前访客数据，并显示“访客账号”状态、
  清浏览器数据 / 换浏览器 / 换设备后可能无法恢复的风险提示，以及“退出访客并
  使用邮箱登录”入口。
- 永久邮箱账号显示脱敏邮箱状态，并提供退出登录。
- 登录、退出或 user ID 切换时立即清空上一账号的库存、详情和筛选状态；库存加载
  增加 user ID stale guard，防止旧用户延迟返回的数据污染新用户视图。
- 新增 `AuthPanel` 和 Auth helper，Magic Link 使用 `window.location.origin`
  作为 redirect，并设置 `shouldCreateUser: true`。
- 新增 Auth 自动化测试，覆盖 anonymous session 识别、Magic Link 参数、发送
  成功 / 失败 / cooldown、退出登录、旧库存请求 stale guard 和生产代码不再创建
  anonymous user。
- Review fixes：库存加载改为由稳定 `sessionUserId` 触发，同一 user 的 initial
  auth event 或 token refresh 不重复加载；补充 mocked Auth state-machine 行为测试、
  stale request 顺序测试和 fake timer cooldown 测试。
- 更新 README、决策记录、测试文档、运维指南、backlog 和项目状态。
- 运维指南新增 Supabase Dashboard Magic Link 配置说明、真实 smoke checklist、
  fail-closed 旧数据迁移 SQL 模板和精确 ID 回滚模板。
- 本轮未执行真实 Dashboard 配置、未发送真实 Magic Link、未执行真实 SQL、未删除
  Auth 用户、未修改 Supabase schema / RLS、未部署、未读取或打印 secrets。

### v0.2.6 Supabase Free Tier 运行风险与恢复说明

- 收到 Supabase Free Tier inactivity pause 相关通知，项目 `food-expiry-manager`
  曾因 inactivity 自动暂停。
- 用户已于 2026-07-07 在 Supabase Dashboard 手动 Resume。
- 新增 Pause / Resume、Resume 后恢复 smoke、备份边界和未来轻度保活说明。
- 当前尚未实施 Vercel Cron 或任何自动保活。
- 当前尚未部署 Vercel。
- 当前策略是继续使用 Supabase Free，先完成恢复核验、备份说明和 Vercel 部署，
  再根据真实使用情况决定是否增加轻度 Cron 健康查询。
- 本轮只修改文档，不修改业务代码、Supabase schema / RLS、Realtime 配置、
  Go-UPC Edge Function 或部署配置，未读取、展示或提交 secrets。

## 2026-06-28

### v0.2.5 Deployment readiness docs

- 完成部署 readiness 只读检查，并进行 docs-only readiness 文档更新。
- 当前判断：项目是标准 React + Vite 静态前端，已具备先部署到公网 HTTPS
  做手机 smoke test 的条件。
- 推荐 Vercel 作为首选部署平台；Netlify 作为备选；GitHub Pages 暂不优先。
- 记录部署环境变量边界：`VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`
  可以作为前端公开变量；`GO_UPC_API_KEY` 必须继续只保留在 Supabase Edge
  Function 服务端 secret 中，禁止新增 `VITE_GO_UPC_API_KEY`。
- 记录 Anonymous Sign-in 风险：手机首次访问可能创建新的 anonymous user；
  Mac 本地匿名账号数据不会自动出现在手机；清浏览器数据、换手机、换浏览器、
  无痕模式都可能导致无法访问原匿名账号数据。
- 建议：可以先部署做手机 smoke test，但长期正式使用前建议补邮箱 /
  Magic Link 绑定或匿名账号升级入口，用于账号恢复和跨设备连续性。
- 本轮只修改文档，不修改业务代码、Supabase schema / RLS、Go-UPC Edge
  Function，不部署，不 commit / push，未读取或打印 secrets。

### v0.2.4 首页库存卡片 UI refresh

- 将首页库存批次卡片调整为更紧凑的移动端库存列表样式：左侧固定商品图片区域，
  右侧突出商品名、分类、剩余数量、保质期日期和到期时间窗口。
- 首页卡片不再展示品牌；barcode 仍只在详情页等完整信息场景展示。
- 分类和当前库存数量改为 pill 展示，首页库存数量文案统一为“剩余 N 件”。
- 图片缺失时展示固定尺寸占位，避免不同卡片因有无图片产生明显高度跳动。
- 到期时间窗口继续复用 v0.2.3 的统一区间与文案，并作为卡片右侧醒目 badge。
- 本轮只修改首页卡片展示层，未修改 Supabase schema / RLS，未修改 Go-UPC
  Edge Function，未修改 barcode 查询流程，未新增依赖，未读取或打印 secrets。
- 更新 BatchCard 渲染测试，覆盖首页卡片不展示品牌 / barcode、剩余数量 pill
  和缺图占位。
- `npm test -- src/components/BatchCard.test.jsx`：6 个测试通过。
- `npm test`：10 个测试文件、79 个测试全部通过。
- `npm run build`：生产构建成功。
- `git diff --check`：通过。

### v0.2.3 手动分类选择与首页筛选

- 新增项目内置商品分类列表，覆盖猫罐头、猫粮、猫条 / 宠物零食、宠物用品、
  食品、冷冻 / 冷藏、饮品、调味品 / 干货、日用品、清洁用品、药品 / 保健品、
  美妆个护和其他。
- 新增商品表单的分类字段从自由文本改为分类选择控件，并允许留空。
- 批次详情页编辑商品信息时复用同一套分类选择控件；已有非内置分类会保留为
  当前可选值，避免编辑时意外清空旧数据。
- 第三方商品查询返回的 category 不再写入正式分类，也不再预填到分类选择控件；
  Supabase 本地 `products` 命中时仍保留用户之前手动保存的 `category`。
- 首页新增轻量筛选：到期时间窗口（全部、已过期、1个月、6个月、1年、2年、
  > 2年）、分类和搜索关键词。
- 到期时间筛选使用互斥剩余天数区间：已过期为小于 0 天，1个月为 0-30 天，
  6个月为 31-180 天，1年为 181-365 天，2年为 366-730 天，> 2年为大于
  730 天。
- 首页库存卡片和详情页到期 badge 复用同一套到期时间窗口文案，不再展示旧的
  “正常 / 临期 / 已过期”三段式文案。
- 首页筛选组合生效，搜索范围为商品名和品牌；筛选只作用于已加载的 active
  批次，并保持原本最近到期优先排序。
- consumed 批次仍由默认 active 查询隐藏，筛选 helper 也不会重新显示 consumed
  批次。
- 用户界面展示名从“食品过期管理”调整为“库存保质期管理”；未修改本地目录、
  GitHub remote 或 package name。
- 本轮未修改 Supabase schema / RLS，未修改 Go-UPC Edge Function，未新增依赖，
  未读取或打印 secrets。
- 新增分类列表、库存筛选 helper、表单渲染测试、到期时间窗口组合测试和展示名
  测试；更新商品查询测试，覆盖外部 category 不预填、本地 category 继续复用。
- `npm test`：10 个测试文件、76 个测试全部通过。
- `npm run build`：生产构建成功。
- `git diff --check`：通过。

### v0.2.2 第一小步：保存后编辑商品信息

- 将首页库存批次卡片调整为轻量摘要列表项：只展示商品图片、商品名、品牌 /
  分类、库存数量、保质期至和到期状态。
- 新增轻量详情视图：点击首页库存批次后进入详情页，集中展示商品、到期和库存
  信息。
- 详情页右上提供商品资料编辑入口，支持编辑对应 `products` 记录的商品名、品牌、
  分类和图片链接。
- 详情页底部提供“消耗 1”入口，用于日常使用时直接将当前库存批次数量减少 1；
  数量为 0 时不会继续减少。
- 详情页编辑表单分为“商品信息”和“当前批次”两个区块；当前批次区块允许修改
  当前库存登记数量。
- 条形码仅作为只读信息展示，不开放编辑。
- 保存商品信息只更新 `products` 表，不修改 `inventory_batches` 的数量、到期日
  或 consumed 状态。
- “消耗 1”和编辑表单中的当前库存更新都只更新当前 `inventory_batches` 记录，
  不合并不同批次。
- 保存成功后会刷新库存展示；同一个 product 下的多个独立库存批次会同步展示
  更新后的商品信息。
- 取消编辑不会保存改动；更新失败会显示错误，并保留原展示。
- 已确认当前 `supabase/schema.sql` 已包含 `Users can update own products`
  RLS policy，本次未修改 Supabase schema / RLS。
- 新增商品编辑 helper、BatchCard 摘要测试和 BatchDetail 静态渲染测试，覆盖首页
  不展示编辑按钮、详情展示、商品编辑字段、当前库存字段、barcode 不可编辑、
  `消耗 1` 文案、payload 规范化、取消/失败前展示不变，以及同 product 多批次
  同步更新。
- `npm test`：6 个测试文件、49 个测试全部通过。
- `npm run build`：生产构建成功。

## 2026-06-26

### P1 文档引用关系整理

- 明确 README 只作为项目入口，不复制专项评估正文。
- 明确 `docs/ROADMAP.md` 维护长期版本路线，`docs/BACKLOG.md` 维护近期执行优先级。
- 保留 `docs/BARCODE_API_EVALUATION.md` 和 `docs/DATA_MODEL.md` 作为专项文档。
- 收紧 `docs/PROJECT_STATE.md` 为 project-command-center 使用的人工状态摘要，不维护
  Git branch、latest commit 或 working tree 快照字段。

### v0.2.1 Go-UPC 线上验收与 v0.2.2 候选记录

- Go-UPC 线上 Edge Function 手动验收通过。
- 真实测试 barcode `4255634604636` 成功预填商品名、品牌和图片。
- 保存后第二次输入同 barcode 成功命中本地 `products` 并复用商品信息。
- 同 barcode 不同到期日成功创建独立 `inventory_batches`，未合并批次。
- 验收发现 Go-UPC 返回的 category 被自动保存为 `Snack Foods`，对宠物食品不
  准确；已记录为 v0.2.2 分类校正候选：第三方 API category 只作为参考，泛化
  分类不应直接自动保存，或需要用户确认。
- 验收发现保存后当前无法编辑 product 信息；已记录为 v0.2.2 商品信息编辑候选：
  允许编辑商品名、品牌、分类和图片链接，修改 `products` 后影响所有同 barcode
  的库存批次展示。
- 本次只更新文档，不修改代码逻辑，不 commit / push。

## 2026-06-25

### v0.2.1 Go-UPC Edge Function 接入

- 新增 Supabase Edge Function `lookup-barcode-product`，从服务端 secret
  `GO_UPC_API_KEY` 读取 Go-UPC API key，并使用 `Authorization: Bearer`
  请求 Go-UPC。
- Edge Function 对前端保持 `found`、`partial_found`、`not_found`、
  `network_error`、`http_error`、`parse_error` 兼容状态。
- Edge Function 内部日志区分 secret 缺失、401、429 和供应商 5xx，但不记录
  API key、Authorization header 或供应商鉴权信息。
- 前端保持本地 `products` 优先；本地未命中后进入统一外部查询编排：
  Go-UPC Edge Function → Open Food Facts universal → Open Pet Food Facts →
  普通 Open Food Facts。
- `App.jsx` 只负责本地商品查询和保存链路；外部 fallback 编排集中在
  `src/lib/productLookup.js`。
- 保存逻辑保持不变：带 barcode 保存时写入或复用 `products`，每次保存仍创建
  独立 `inventory_batches`。
- 本轮未修改 `supabase/schema.sql`，未新增前端 `VITE_GO_UPC_API_KEY`，未接
  Barcode Lookup / EAN-Search，未实现 `suggested_match`。
- `npm test`：3 个测试文件、37 个测试全部通过。
- `npm run build`：生产构建成功。
- `git diff --check`：通过。

## 2026-06-24

### v0.2.1 API 覆盖率评估方向修正

- 根据用户新增的 7 个德国 / 欧洲进口猫罐头样本，将 v0.2.1 方向从“国内商品
  条码 API 增强”调整为“商品条码 API 增强：优先覆盖德国进口猫罐头”。
- 记录探数 API 对此前 3 个猫罐头样本 0/3 命中，暂不作为优先接入供应商。
- 记录 Go-UPC 当前精确命中 5/7、准确图片 5/7，是 v0.2.1 第一候选。
- 记录 Barcode Lookup 当前精确命中 4/7、有图片 4/7、准确图片 3/7，适合作为
  第二 fallback。
- 记录 EAN-Search / EAN-Suche 当前精确命中 3/7，图片覆盖 0/7，更适合作为
  `suggested_match` / 名称品牌兜底。
- 记录未来推荐查询顺序：Supabase 本地 `products` → Go-UPC → Barcode Lookup
  → EAN-Search / EAN-Suche → Open Food Facts universal → Open Pet Food Facts
  → 普通 Open Food Facts → 手动填写。
- 记录未来状态建议：`exact_found`、`partial_found`、`suggested_match` 和
  `not_found`；其中 `suggested_match` 必须用户确认后才能保存为当前 barcode
  商品。

## 2026-06-23

### v0.2.1 商品条码 API 评估准备

- 新增 `docs/BARCODE_API_EVALUATION.md`，记录 v0.2 覆盖率问题、候选服务、
  评估维度、真实 barcode 测试模板、安全要求和未来接入架构。
- 将 v0.2.1 拆分为覆盖率评估、供应商与字段映射确定、Edge Function 代理、
  前端接入和真实 barcode 回归测试五个阶段。
- 明确当前只做评估准备，不正式接入 API、不申请或写入 API key。
- 明确商业 API key 不进入 Vite 前端，未来由 Supabase Edge Function 的服务端
  secret 管理。
- 明确 v0.2.1 不以电商爬虫为第一方案，也不包含图片上传、拍照或 AI 图片识别。

### v0.2 扫码和商品信息自动填充

- 以 `7585fb2 feat: complete v0.1 food expiry management MVP` 为开发基线。
- 新增 `@zxing/browser`，实现摄像头条形码识别。
- 扫码成功、取消和组件卸载时停止摄像头。
- 摄像头不支持、权限拒绝、无设备或被占用时显示可操作提示，并保留手动路径。
- 新增手动输入条形码，并与扫码结果共用同一查询流程。
- 新增 Open Food Facts 查询封装，统一处理 found、not_found 和 error。
- 查询成功后预填 barcode、商品名、品牌、图片 URL、分类和来源。
- 查询失败或字段缺失时允许用户继续手动填写。
- 有 barcode 时优先复用并更新同一用户的商品主数据；每次保存始终新建独立
  `inventory_batch`。
- Open Food Facts 不提供或推断保质期。
- 当前 schema 已具备 v0.2 商品字段和唯一索引，因此未新增 migration，也未改
  RLS。
- `npm test`：3 个测试文件、22 个测试全部通过。
- ZXing 仅在打开扫码界面时延迟加载，避免增加首页初始脚本体积。

### v0.2 商品查询兼容性修复

- 将商品查询改为优先请求 Open Food Facts universal endpoint，并携带
  `product_type=all`。
- universal lookup 正常未找到时，fallback 到 Open Pet Food Facts，改善宠物
  食品覆盖。
- 明确区分 `not_found`、`network_error`、`http_error` 和 `parse_error`，
  不再把 HTTP 或 JSON 解析异常统一显示为网络问题。
- 两个商品库都只用于信息预填，不推断保质期；所有失败状态仍允许手动填写。
- 商品字段缺失时返回可编辑的空字段，不让添加页面崩溃。
- 查询改为 endpoint 数组顺序尝试：Open Food Facts universal、Open Pet Food
  Facts、普通 Open Food Facts。
- 第一个 endpoint 返回未找到、HTTP 异常、解析异常或不完整商品时不会提前停止。
- 新增 `partial_found`：找到商品记录但缺少商品名时，保留 barcode、品牌、
  图片、分类和来源，允许用户补全商品名后保存。
- 最终结果按“完整商品 > partial 商品 > 明确未找到 > 服务层错误”汇总，避免
  单个 endpoint 异常被过早显示为服务不可用。
- 条形码查询新增 Supabase 本地优先策略：先按当前用户和 barcode 查询
  `products`，命中后直接预填本地资料，不请求外部 endpoint。
- 只有本地明确无匹配商品时才进入开放商品数据库查询；本地查询失败时不会误判
  为本地无商品。
- 保存时继续按 barcode 写入或复用 `products`，每次添加始终单独插入新的
  `inventory_batches`。

### v0.2 手动验收与范围收尾

- 真实 Supabase 验收确认：第一次手动补全并保存商品后，第二次输入同 barcode
  可优先命中本地 `products` 并自动预填。
- 同 barcode 保存两个不同到期日批次后，首页显示两个独立批次，数量互不合并；
  刷新后数据仍存在。
- 真实猫罐头测试表明 Open Food Facts / Open Pet Food Facts 覆盖率不足，
  商品条码 API 增强移至 v0.2.1，不继续扩大 v0.2。
- 图片 URL 字段弱化为可选图片链接，并明确通常由扫码自动填入、可以留空。
- 图片上传、拍照、Supabase Storage、图片压缩和 Storage RLS 均留待后续版本。

### 日期连续输入优化

- 将生产日期和“保质期至”从浏览器原生分段日期输入改为连续数字输入。
- 支持直接键入 `20260630`，自动格式化为 `2026-06-30`。
- 限制为 8 位日期数字，避免年份可输入过多位。
- 支持粘贴 `YYYY-MM-DD`，并严格拒绝 `20260230` 等无效日期。
- 日期规范化逻辑保持独立，后续扫码或 OCR 可复用，不影响数据库 ISO 日期格式。
- `npm test`：2 个测试文件、18 个测试全部通过。
- `npm run build`：生产构建成功。

### v0.1 最小可用闭环

- 初始化 Git 仓库，未创建 commit。
- 创建 React、Vite、Tailwind CSS 应用骨架。
- 接入 Supabase 客户端和环境变量缺失提示。
- 实现无 session 时自动 Anonymous Sign-in，不显示强制登录页。
- 新增 `supabase/schema.sql`，包含两张核心表、索引、约束、更新时间触发器和
  RLS 策略。
- 实现按商品名和品牌复用 `products`，每次库存录入始终新建
  `inventory_batches`。
- 实现两种保质期录入方式，统一保存 `expiry_date`。
- 实现 active 批次首页、到期日排序和四种到期状态。
- 实现快捷减少 1、手动修改数量和标记 consumed。
- 新增 Vitest 测试，覆盖日期、到期状态和数量逻辑。

### v0.1 验证

- `npm test`：2 个测试文件、14 个测试全部通过。
- `npm run build`：生产构建成功。
- `git diff --check`：通过。
- 尚未配置真实 Supabase 项目，数据库/RLS/匿名认证端到端验收待完成。
- 本地浏览器冒烟检查被运行环境的浏览器安全策略阻止，未绕过。

### 项目初始化

- 建立项目说明与代理开发规则。
- 建立数据模型、路线图、决策、测试和 backlog 文档。
- 明确商品与库存批次分离的核心建模原则。
- 明确 v0.1 为手动录入与库存数量更新闭环。
- 明确 v0.2 进入扫码和条形码商品信息自动填充。

### 验证

- 已检查必需文件是否创建。
- 已检查文档是否覆盖用户指定的版本范围、数据字段和手动验收样例。
- 当前尚未创建应用代码和测试框架，因此没有可运行的自动化测试。
