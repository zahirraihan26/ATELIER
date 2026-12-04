/**
 * SSLCOMMERZ Bangladesh Payment Gateway Integration Architecture.
 * Supports Sandbox and Live environments with server-side validation.
 */

export interface SSLCommerzInitParams {
  tranId: string;
  totalAmountMajor: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  customerCity: string;
  customerCountry?: string;
  productName: string;
  productCategory?: string;
  successUrl: string;
  failUrl: string;
  cancelUrl: string;
  ipnUrl: string;
}

export interface SSLCommerzInitResponse {
  status: string;
  failedreason?: string;
  GatewayPageURL?: string;
  sessionkey?: string;
}

export interface SSLCommerzValidationResponse {
  status: string;
  tran_id: string;
  val_id: string;
  amount: string;
  store_amount?: string;
  currency: string;
  bank_tran_id?: string;
  card_type?: string;
  error?: string;
}

export function isSSLCommerzConfigured(): boolean {
  return Boolean(
    process.env.SSLCOMMERZ_STORE_ID && process.env.SSLCOMMERZ_STORE_PASSWORD
  );
}

function getSSLCommerzBaseUrl(): string {
  const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";
  return isLive
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";
}

export async function initiateSSLCommerzPayment(
  params: SSLCommerzInitParams
): Promise<SSLCommerzInitResponse> {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePass = process.env.SSLCOMMERZ_STORE_PASSWORD;

  if (!storeId || !storePass) {
    throw new Error(
      "SSLCOMMERZ credentials are not configured. Set SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD."
    );
  }

  const formBody = new URLSearchParams({
    store_id: storeId,
    store_passwd: storePass,
    total_amount: params.totalAmountMajor.toFixed(2),
    currency: params.currency ?? "BDT",
    tran_id: params.tranId,
    success_url: params.successUrl,
    fail_url: params.failUrl,
    cancel_url: params.cancelUrl,
    ipn_url: params.ipnUrl,
    shipping_method: "Courier",
    product_name: params.productName,
    product_category: params.productCategory ?? "Clothing",
    product_profile: "physical-goods",
    cus_name: params.customerName,
    cus_email: params.customerEmail,
    cus_add1: params.customerAddress,
    cus_city: params.customerCity,
    cus_postcode: "1200",
    cus_country: params.customerCountry ?? "Bangladesh",
    cus_phone: params.customerPhone,
    ship_name: params.customerName,
    ship_add1: params.customerAddress,
    ship_city: params.customerCity,
    ship_postcode: "1200",
    ship_country: params.customerCountry ?? "Bangladesh",
  });

  const res = await fetch(`${getSSLCommerzBaseUrl()}/gwprocess/v4/api.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formBody.toString(),
  });

  if (!res.ok) {
    throw new Error(`SSLCOMMERZ init failed with HTTP ${res.status}`);
  }

  return (await res.json()) as SSLCommerzInitResponse;
}

export async function validateSSLCommerzPayment(
  valId: string
): Promise<SSLCommerzValidationResponse> {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePass = process.env.SSLCOMMERZ_STORE_PASSWORD;

  if (!storeId || !storePass) {
    throw new Error("SSLCOMMERZ credentials are not configured.");
  }

  const url = new URL(
    `${getSSLCommerzBaseUrl()}/validator/api/validationserverAPI.php`
  );
  url.searchParams.set("val_id", valId);
  url.searchParams.set("store_id", storeId);
  url.searchParams.set("store_passwd", storePass);
  url.searchParams.set("format", "json");

  const res = await fetch(url.toString(), { method: "GET" });
  if (!res.ok) {
    throw new Error(`SSLCOMMERZ validation failed with HTTP ${res.status}`);
  }

  return (await res.json()) as SSLCommerzValidationResponse;
}
