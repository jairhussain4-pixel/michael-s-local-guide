export interface FunnelConfig {
  brandName: string;
  companyDetails: string;
  supportEmail: string;
  plan27Url: string;
  plan47Url: string;
  plan77Url: string;
  plan100Url: string;
  metaPixelId: string;
  utmifyPixelId: string;
  vturbEmbedHtml: string;
  legalLinks: {
    terms: string;
    privacy: string;
    refund: string;
    support: string;
  };
}

export const CONFIG: FunnelConfig;
export default CONFIG;
