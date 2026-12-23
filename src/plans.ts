const endpoint = 'https://user.edgecos.com/api/v2/ListPlans';
const pageSize = 100;

export interface Plan {
  PlanId: string;
  Name: string;
  Level?: number;
  PriceFen: number;
  OriginalPriceFen?: number | null;
  DurationMonths?: number;
  StorageQuotaBytes: string;
  TrafficQuotaBytes: string;
  DirectFolderLimit?: number;
  Discount?: string | null;
  IsFree?: boolean;
  IsTrafficPackage: boolean;
  ContactOnly?: boolean;
  ContactEmail?: string | null;
}

function validPlan(value: unknown): value is Plan {
  if (!value || typeof value !== 'object') return false;
  const plan = value as Plan;
  const byteString = (input: unknown) => typeof input === 'string' && /^\d+$/.test(input);
  return (
    typeof plan.PlanId === 'string' && plan.PlanId.length > 0 &&
    typeof plan.Name === 'string' && typeof plan.IsTrafficPackage === 'boolean' &&
    Number.isSafeInteger(plan.PriceFen) && plan.PriceFen >= 0 &&
    (plan.OriginalPriceFen == null || Number.isSafeInteger(plan.OriginalPriceFen)) &&
    (plan.DirectFolderLimit === undefined || Number.isSafeInteger(plan.DirectFolderLimit)) &&
    byteString(plan.StorageQuotaBytes) && byteString(plan.TrafficQuotaBytes)
  );
}

export async function listPublicPlans(): Promise<Plan[]> {
  // 本地由 Vite 转发匿名查询，正式站点直接访问 API。
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const url = local ? new URL(endpoint).pathname : endpoint;
  const plans: Plan[] = [];
  for (let page = 1; ; page++) {
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ PageNumber: page, PageSize: pageSize }),
    });
    const result = await response.json();
    if (response.status !== 200 || result?.Code !== 'Success' || typeof result.Message !== 'string' ||
        !result.RequestId || result.RequestId !== response.headers.get('X-Request-Id')) {
      throw new Error(`ListPlans failed (HTTP ${response.status}, ${result?.Code}, ${result?.RequestId})`);
    }
    const { Items, TotalCount } = result.Data ?? {};
    if (!Array.isArray(Items) || !Items.every(validPlan) || !Number.isSafeInteger(TotalCount) ||
        TotalCount < 0 || (!Items.length && plans.length < TotalCount)) {
      throw new Error(`Invalid ListPlans response (${result.RequestId})`);
    }
    plans.push(...Items);
    if (plans.length >= TotalCount) return plans;
  }
}
