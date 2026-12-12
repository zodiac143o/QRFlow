export type PlanId = 'free' | 'starter' | 'pro' | 'business';

export interface Plan {
  id: PlanId;
  name: string;
  priceMonthly: number;
  qrLimit: number;
  features: string[];
  popular?: boolean;
}

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: 'free',
    name: 'Free',
    priceMonthly: 0,
    qrLimit: 3,
    features: ['3 dynamic QR codes', 'Basic analytics', 'QRFlow branding on redirects'],
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    priceMonthly: 99,
    qrLimit: 15,
    features: ['15 dynamic QR codes', 'Smart scheduling', 'Custom branding', 'Remove QRFlow branding'],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    priceMonthly: 299,
    qrLimit: 100,
    features: ['100 dynamic QR codes', 'Advanced analytics', 'Smart routing engine', 'Landing page builder'],
    popular: true,
  },
  business: {
    id: 'business',
    name: 'Business',
    priceMonthly: 799,
    qrLimit: 500,
    features: ['500 dynamic QR codes', 'Team collaboration', 'Advanced automation', 'Priority support'],
  },
};

export function getPlan(planId: string | null | undefined): Plan {
  return PLANS[(planId as PlanId) ?? 'free'] ?? PLANS.free;
}
