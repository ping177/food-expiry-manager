-- 记录库存批次最近一次消耗的时间。可空且向后兼容，不影响存量数据、RLS 或 Product 删除 RPC。

alter table public.inventory_batches
  add column if not exists last_consumed_at timestamptz;
