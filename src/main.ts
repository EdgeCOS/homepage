import {
  Check, Code, CreditCard, Download, ExternalLink, FileText, Globe, Image,
  Link, Menu, Monitor, Package, Shield, X, Zap, createIcons,
} from 'lucide';

const PLAN_API_URL = 'https://user.edgecos.com/api/plans';
const CONTACT_EMAIL = 'i@qiqinb.com';

type PlanAmount = number | string | null | undefined;

interface Plan {
  id: number;
  name: string;
  level?: number;
  price: number | string;
  duration: number | string;
  originalPrice?: PlanAmount;
  quota?: PlanAmount;
  trafficQuota?: PlanAmount;
  directFolderLimit?: PlanAmount;
  displayQuota?: string;
  displayTrafficQuota?: string;
  discount?: string;
  isFree?: boolean;
  isTrafficPackage?: boolean;
  contactOnly?: boolean;
  contactEmail?: string;
}

const siteNav = document.getElementById('siteNav')!;
const navToggle = document.querySelector<HTMLButtonElement>('#navToggle')!;
const mobileDrawer = document.getElementById('mobileDrawer')!;
const plansGrid = document.getElementById('pricingPlansGrid')!;
const trafficGrid = document.getElementById('trafficPackagesGrid')!;

createIcons({ icons: { Code, CreditCard, Download, ExternalLink, FileText, Globe, Image, Link, Menu, Monitor, Package, Shield, Zap } });

function updateNav() {
  siteNav.classList.toggle('is-scrolled', window.scrollY > 8);
}

function setDrawerOpen(open: boolean) {
  mobileDrawer.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
}

updateNav();
window.addEventListener('scroll', updateNav, { passive: true });
navToggle.addEventListener('click', () => setDrawerOpen(navToggle.getAttribute('aria-expanded') !== 'true'));
mobileDrawer.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setDrawerOpen(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    setDrawerOpen(false);
    navToggle.focus();
  }
});

async function startMonitoring() {
  const id = import.meta.env.VITE_AEGIS_ID?.trim();
  if (!id) return;

  try {
    const { default: Aegis } = await import('aegis-web-sdk');
    new Aegis({
      id,
      hostUrl: 'https://rumt-zh.com',
      reportApiSpeed: true,
      reportAssetSpeed: true,
    });
  } catch (error) {
    console.warn('Aegis initialization failed:', error);
  }
}

function formatBytes(bytes: PlanAmount, withPerMonth = false) {
  const value = Number(bytes || 0);
  const units = [
    { label: 'PB', size: 1024 ** 5 },
    { label: 'TB', size: 1024 ** 4 },
    { label: 'GB', size: 1024 ** 3 }
  ];
  const unit = units.find(item => value >= item.size) || units[units.length - 1];
  const amount = value / unit.size;
  const text = `${Number.isInteger(amount) ? amount : Number(amount.toFixed(2))} ${unit.label}`;
  return withPerMonth ? `${text}/月` : text;
}

function formatPrice(price: PlanAmount) {
  const value = Number(price || 0);
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/0$/, '').replace(/\.0$/, '');
}

function formatUnitCost(price: PlanAmount, bytes: PlanAmount) {
  const gb = Number(bytes || 0) / (1024 ** 3);
  if (!gb || !Number.isFinite(Number(price))) return '';
  const perGb = Number(price) / gb;
  if (perGb < 0.01) return `约 ¥${(perGb * 1024).toFixed(1)} / TB`;
  return `约 ¥${perGb.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')} / GB`;
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function renderPlanFeature(label: string, available: boolean, value = available ? '支持' : '不支持') {
  const icon = available ? 'check' : 'x';
  const iconClass = available ? 'is-available' : 'is-unavailable';
  const valueClass = available ? '' : ' class="is-muted"';
  return `
    <li>
      <span class="plan-list-item-left"><i data-lucide="${icon}" class="${iconClass}" aria-hidden="true"></i><span>${label}</span></span>
      <strong${valueClass}>${value}</strong>
    </li>
  `;
}

function renderPlanCard(plan: Plan) {
  const isPopular = plan.name === '专业版';
  const isFree = typeof plan.isFree === 'boolean' ? plan.isFree : Number(plan.price) === 0 && Number(plan.duration) === 0;
  const isContact = Boolean(plan.contactOnly);
  const periodText = isFree ? '/ 永久' : '/ 月';
  const folderLimit = Number(plan.directFolderLimit || 0);
  const hasFolderField = Object.hasOwn(plan, 'directFolderLimit');
  const folderText = folderLimit > 0 ? `${folderLimit} 个` : '不支持';
  const ctaHref = isContact
    ? `mailto:${escapeHtml(plan.contactEmail || CONTACT_EMAIL)}`
    : 'https://user.edgecos.com/plan#plans';
  const ctaText = isContact ? '联系开通' : (isFree ? '免费领取' : '立即购买');
  const ctaClass = isPopular ? 'btn btn-sm btn-primary plan-cta' : 'btn btn-sm btn-outline plan-cta';

  return `
    <article class="plan-card${isPopular ? ' is-popular' : ''}">
      <div class="plan-top">
        <h3 class="plan-name">${escapeHtml(plan.name)}</h3>
        ${isPopular ? '<span class="badge badge-solid">推荐</span>' : ''}
      </div>
      <div class="plan-price num">
        <span class="plan-price-amount">¥${formatPrice(plan.price)}</span>
        <span class="plan-price-period">${periodText}</span>
      </div>
      <div class="plan-quotas">
        <div class="plan-quota-box">
          <div class="plan-quota-label">存储空间</div>
          <div class="plan-quota-val num">${escapeHtml(plan.displayQuota || formatBytes(plan.quota))}</div>
        </div>
        <div class="plan-quota-box">
          <div class="plan-quota-label">月度流量</div>
          <div class="plan-quota-val num">${escapeHtml(plan.displayTrafficQuota || formatBytes(plan.trafficQuota, true))}</div>
        </div>
      </div>
      <ul class="plan-list">
        ${renderPlanFeature('CDN 分发', true, '不限速')}
        ${hasFolderField ? renderPlanFeature('目录直链配额', folderLimit > 0, folderText) : ''}
        ${renderPlanFeature('OpenAPI', true)}
        ${renderPlanFeature('WebDAV', !isFree)}
        ${renderPlanFeature('S3 兼容', !isFree)}
      </ul>
      <a class="${ctaClass}" href="${ctaHref}" target="_blank" rel="noopener noreferrer">${ctaText}</a>
    </article>
  `;
}

function renderTrafficCard(plan: Plan) {
  const canBuyOnline = !plan.contactOnly && Number(plan.trafficQuota || 0) <= 10 * 1024 ** 4;
  const rawDiscount = (plan.discount || '').replace(/\s+/g, '');
  const isDiscounted = Boolean(rawDiscount) && rawDiscount !== '无优惠' && rawDiscount !== '标准价';
  const hasOrig = Number(plan.originalPrice) > Number(plan.price);
  const unitText = formatUnitCost(plan.price, plan.trafficQuota);
  const href = canBuyOnline
    ? 'https://user.edgecos.com/traffic?section=buy'
    : `mailto:${escapeHtml(plan.contactEmail || CONTACT_EMAIL)}`;

  return `
    <article class="traffic-card">
      <div class="traffic-card-top">
        <div class="traffic-cap num">${formatBytes(plan.trafficQuota)}</div>
        <span class="traffic-tag${isDiscounted ? ' is-accent' : ''}">${isDiscounted ? escapeHtml(rawDiscount) : '标准价'}</span>
      </div>
      <div class="traffic-price-row num">
        <span class="traffic-price">¥${formatPrice(plan.price)}</span>
        ${hasOrig ? `<span class="traffic-orig">¥${formatPrice(plan.originalPrice)}</span>` : ''}
      </div>
      <div class="traffic-meta num">${unitText ? `${unitText}，永久有效` : '永久有效'}</div>
      <a class="btn btn-xs btn-outline" href="${href}" target="_blank" rel="noopener noreferrer">${canBuyOnline ? '立即加购' : '联系购买'}</a>
    </article>
  `;
}

let loadingPlans = false;

async function loadPricingPlans() {
  if (loadingPlans) return;
  loadingPlans = true;
  document.querySelectorAll<HTMLButtonElement>('[data-retry-plans]').forEach((button) => { button.disabled = true; });

  try {
    const response = await fetch(PLAN_API_URL, { credentials: 'omit' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const plans: Plan[] = await response.json();
    const regularPlans = plans
      .filter(plan => !plan.isTrafficPackage)
      .sort((a, b) => Number(a.level || 0) - Number(b.level || 0));
    const trafficPackages = plans
      .filter(plan => plan.isTrafficPackage)
      .sort((a, b) => Number(a.id || 0) - Number(b.id || 0));

    plansGrid.innerHTML = regularPlans.map(renderPlanCard).join('');
    trafficGrid.innerHTML = trafficPackages.map(renderTrafficCard).join('');
    createIcons({ icons: { Check, X }, root: plansGrid });
  } catch (error) {
    const retryHtml = `
      <div class="state-card">
        <p>暂时无法获取实时套餐数据，请重试或前往控制台查看。</p>
        <button class="btn btn-xs btn-outline" type="button" data-retry-plans>重新加载</button>
      </div>
    `;
    for (const grid of [plansGrid, trafficGrid]) {
      grid.innerHTML = retryHtml;
      grid.querySelector('[data-retry-plans]')?.addEventListener('click', () => { void loadPricingPlans(); });
    }
    console.error('Load pricing plans failed:', error);
  } finally {
    loadingPlans = false;
  }
}

void startMonitoring().then(loadPricingPlans);
