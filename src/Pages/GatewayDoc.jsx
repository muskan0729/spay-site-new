import React, { useState } from "react";
import {
  ArrowLeft, FileSpreadsheet, ShieldCheck,
  Upload, List, Send, RefreshCw,
  ChevronRight, Copy, CheckCircle,
  Clock, AlertCircle, Code, BookOpen
} from "lucide-react";
import { useNavigate } from "react-router-dom";
const sections = [
  { id: "overview", title: "Overview", icon: BookOpen },
  { id: "authentication", title: "Authentication", icon: ShieldCheck },
  { id: "integration", title: "Integration Flow", icon: RefreshCw },
  { id: "endpoints", title: "API Endpoints", icon: Code },
  { id: "statuses", title: "Transaction Statuses", icon: CheckCircle },
  { id: "errors", title: "Error Handling", icon: AlertCircle },
  { id: "reconciliation", title: "Reconciliation", icon: Clock }
];

   const endpoints = [
  {
    method: "POST",
    path: "/v2/orders",
    title: "Create a order",
    description: "Creates one hosted or seamless payment order for each payment attempt. Send the request from your server with an HMAC signature.",
    request: `    Headers
   {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "X-Spay-Key-Id": "spay_test_YOUR_KEY_ID",
      "X-Spay-Timestamp": "UNIX_TIMESTAMP",
      "X-Spay-Signature": "HMAC_SIGNATURE"
    }

    Request Body:
  {
    "merchant_order_id": "ORD10001",
    "amount": 499.00,
    "mode": "hosted",
    "return_url": "https://shop.example.com/payment/return",
    "customer": {
        "name": "Ravi Kumar",
        "email": "ravi@example.com",
        "phone": "9876543210"
    },
    "notes": {
        "cart": "C-77"
    }
    
    `,
    response: `    {
      "success": true,
      "data":    {
        "spay_order_id": "SPG261203153012A1B2C3D4E5",
        "merchant_order_id": "ORD10001",
        "env": "test",
        "mode": "hosted",
        "flow": "elements",
        "amount": 499,
        "currency": "INR",
        "status": "pending",
        "expires_at": "2026-12-03T15:50:12+05:30",
        "payment_url": "https://ferry.spay.live/FerryBackend/public/..."
      }
    }`
  },
  {
    method: "GET",
    path: "/v2/orders/{id}",
    title: "Returns an order's current status.",
    description: "Returns an order's current status. The ID can be spay_order_id or merchant_order_id. Requests are signed with an empty body.",
    request: `
      {
        "Accept": "application/json",
        "X-Spay-Key-Id": "spay_test_YOUR_KEY_ID",
        "X-Spay-Timestamp": "UNIX_TIMESTAMP",
        "X-Spay-Signature": "HMAC_SIGNATURE"
      }`,
        response: `    {
      "success": true,
      "data": {
        "spay_order_id": "SPG261203153012A1B2C3D4E5",
        "merchant_order_id": "ORD10001",
        "env": "test",
        "mode": "hosted",
        "flow": "elements",
        "amount": 499,
        "currency": "INR",
        "status": "paid",
        "payment_method": "card",
        "payment_id": "4105073870",
        "bank_reference": "RRN123456",
        "failure_reason": null
      }
    }`
  },
  {
    method: "POST",
    path: "/v2/orders/{spay_order_id}/pay",
    title: "Available payout balance",
    description: "Starts a Direct Pay S2S transaction. Use only when SPAY has enabled the S2S product and the order reports flow: s2s.",
    request: `      POST /v2/orders/{spay_order_id}/pay
          Headers:
        {
        "Content-Type": "application/json",
        "X-Spay-Key-Id": "spay_test_YOUR_KEY_ID",
        "X-Spay-Timestamp": "UNIX_TIMESTAMP",
        "X-Spay-Signature": "HMAC_SIGNATURE"
        } json {
            "payment_method": {
              "upi": {
              "channel": "qrcode"
              }
            }
        }`,
        response: `{
        "success": true,
        "data": {
            "spay_order_id": "SPG261203153012A1B2C3D4E5",
            "payment_id": "4105073870",
            "method": "upi",
            "action": "upi_qr",
            "qr_image": "data:image/png;base64,...",
            "status_api": "api/v2/orders/SPG261203153012A1B2C3D4E5"
        }
    }`
  },
  {
    method: "POST",
    path: "/v2/orders/{spay_order_id}/otp",
    title: "OTP for an S2S payment",
    description: "Submits or resends a native OTP for an S2S payment when the pay response returns action: otp.",
    request: `POST /v2/orders/{spay_order_id}/otp
    HEADERS 
    {
  "Content-Type": "application/json",
  "X-Spay-Key-Id": "spay_test_YOUR_KEY_ID",
  "X-Spay-Timestamp": "UNIX_TIMESTAMP",
  "X-Spay-Signature": "HMAC_SIGNATURE"
} Request Body:
  {
  "payment_id": "4105073870",
  "action": "submit",
  "otp": "111000"
}`
    ,
        response: `{
  "success": true,
  "data": {
    "otp_status": "accepted",
    "order_status": "paid"
  }
}`
  },
    {
    method: "",
    path: "CALLBACK RESPONSE",
    title: "Signed payment webhooks",
    description: "SPAY sends order.paid or order.failed to the webhook URL configured for the key that created the order. Return an HTTP 2xx response after safely processing the event.",
    request: `Callback | Success {
  "event": "order.paid",
  "created_at": "2026-12-03T15:32:40+05:30",
  "data": {
    "spay_order_id": "SPG261203153012A1B2C3D4E5",
    "merchant_order_id": "ORD10001",
    "amount": 499,
    "currency": "INR",
    "status": "paid",
    "payment_method": "card",
    "payment_id": "4105073870",
    "bank_reference": "RRN123456"
  }
}`
    ,
        response: ` Callback | Failed
 {
  "event": "order.failed",
  "created_at": "2026-12-03T15:32:40+05:30",
  "data": {
    "spay_order_id": "SPG261203153012A1B2C3D4E5",
    "merchant_order_id": "ORD10001",
    "amount": 499,
    "currency": "INR",
    "status": "failed",
    "failure_reason": "Payment failed"
  }
}`
  },
 ];

export default function GatewayDoc({ onBack }) {

  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("overview");
  const scrollToSection = (id) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };
  const methodColor = {
    GET: "bg-blue-50 text-blue-700",
    POST: "bg-green-50 text-green-700",
    DELETE: "bg-red-50 text-red-700"
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      {/* HEADER */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-[#020617] px-6 py-4 text-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/merchants")}>
            <ArrowLeft size={20}/>
          </button>
          <FileSpreadsheet size={24} className="text-blue-400"/>
          <span className="font-bold">SPAY Developer Documentation</span>
        </div>
        <span className="rounded-full bg-blue-900 px-3 py-1 text-xs">
          UAT / Testing
        </span>
      </header>
      <div className="mx-auto max-w-[1450px] px-5 py-8">
        {/* TITLE */}
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-800 p-8 text-white">
          <div className="mb-4 flex items-center gap-3">
            <FileSpreadsheet size={32}/>
            <span className="text-sm text-blue-200">API Documentation / Payin</span>
          </div>
          <h1 className="text-3xl font-bold">SPAY Gateway API</h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-blue-100">
          The SPAY Gateway API supports hosted checkout.</p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            <span className="rounded-lg bg-white/10 px-3 py-2">Version 1.0</span>
            <span className="rounded-lg bg-white/10 px-3 py-2">UAT / Testing</span>
            <span className="rounded-lg bg-white/10 px-3 py-2">Updated: 11 Nov 2026</span>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[250px_1fr]">
          {/* SIDEBAR */}
          <aside className="h-fit rounded-xl border border-gray-200 bg-white p-4 lg:sticky lg:top-24">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-400">
              Documentation
            </h3>
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ${
                    activeSection === section.id
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={17}/>
                  {section.title}
                  <ChevronRight size={15} className="ml-auto"/>
                </button>
              );
            })}
          </aside>
          {/* DOCUMENTATION CONTENT */}
          <main className="min-w-0 space-y-7">
            {/* OVERVIEW */}
            <section id="overview" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">SPAY Gateway API</h2>
              <p className="mt-3 text-sm leading-7 text-gray-600">
The Spay Payin API lets merchants create UPI payment requests and collect payments directly from their own application. Each request returns a UPI payment string and a Spay transaction ID. You can then check the payment status, and receive the result on your callback endpoint.</p>            
               <div className="mt-6 grid grid-cols-3 gap-4 sm:grid-cols-3 rounded-xl bg-blue-50 p-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-600">
                        Base URL
                    </p>
                    <p className="mt-2 break-all font-mono text-sm font-semibold text-gray-800 sm:text-base">
                        https://uatfintech.spay.live/api
                    </p>
                </div>
               </div>
              <h3 className="mt-7 font-bold">Key Features</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  ["Hosted checkout", "Create an order and redirect the customer to the SPAY payment page for card or UPI."],
                  ["Seamless card checkout", "Mount the SPAY card fields on your whitelisted checkout domain without handling card data."],
                  ["Signed API requests", "Authenticate requests with HMAC-SHA256 using your server-side key and secret."],
                  ["Verified payment outcomes", "Confirm payment status server-to-server with the Status API or signed webhooks."]
                ].map(([title, description]) => (
                  <div key={title} className="rounded-lg border p-4">
                    <CheckCircle size={19} className="text-green-600"/>
                    <h4 className="mt-2 text-sm font-bold">{title}</h4>
                    <p className="mt-2 text-xs leading-5 text-gray-500">{description}</p>
                  </div>
                ))}
              </div>
            </section>
            {/* AUTHENTICATION */}
            <section id="authentication" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Authentication</h2>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                Every request must be sent from your server as JSON and signed with your API secret. Build the signature from the Unix timestamp, uppercase HTTP method, request path, and the exact raw JSON body, separated by newline characters. The signed path has no domain, query string, or leading/trailing slash; GET requests use an empty body. Timestamps must be within five minutes of server time.</p>              <div className="mt-5 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                                <pre className="overflow-x-auto whitespace-pre-wrap">
                Content-Type: application/json <br></br>
                Accept: application/json <br></br>
                X-Spay-Key-Id: spay_test_YOUR_KEY_ID<br></br>
                X-Spay-Timestamp: 1767312000<br></br>
                X-Spay-Signature: hex(HMAC_SHA256(secret, string_to_sign))<br></br>

                string_to_sign = timestamp + "\n" + METHOD + "\n" + path + "\n" + raw_body<br></br>
                Example path: api/v2/orders<br></br>
                GET raw_body: ""
                </pre>
              </div>
             
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <strong>Security Warning</strong>
                <p className="mt-2">
Keep the API secret on your server only. Never trust the browser return URL status as proof of payment; verify the final status with the Status API or a verified webhook. Direct card API use requires the card_direct_api product and PCI DSS compliance.                </p>
              </div>
            </section>
            {/* INTEGRATION FLOW */}
            <section id="integration" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Integration Flow</h2>
              <p>Use this sequence for hosted and seamless checkout; S2S steps apply only when SPAY enables that product.</p>
              <div className="mt-6 space-y-4">
                {[
                  ["01", "Configure", "Create a TEST key and configure your webhook, domain, and server IP"],
                  ["02", "Sign", "Generate the HMAC signature on your server for each API request"],
                  ["03", "Create order", "POST /v2/orders with a unique merchant_order_id"],
                  ["04", "Collect payment", "Redirect to payment_url or mount the seamless card SDK"],
                  ["05", "Verify", "Check the Status API or validate the signed webhook before fulfillment"],
                ].map(([number, title, description]) => (
                  <div key={number} className="flex gap-4 rounded-lg border p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm font-bold text-blue-700">
                      {number}
                    </span>
                    <div>
                      <h3 className="font-bold">{title}</h3>
                      <p className="mt-1 text-sm text-gray-500">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            {/* ENDPOINTS */}
            <section id="endpoints" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">API Endpoints</h2>
              <p className="mt-2 text-sm text-gray-500">
                Three REST endpoints for creating, checking and funding payouts
              </p>
              <div className="mt-5 space-y-3">
                {endpoints.map((endpoint) => (
                  <div key={endpoint.path} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`rounded-md px-3 py-1 text-xs font-bold ${methodColor[endpoint.method]}`}>
                        {endpoint.method}
                      </span>
                      <code className="break-all text-sm font-semibold text-gray-800">
                        {endpoint.path}
                      </code>
                    </div>
                    <h3 className="mt-3 text-sm font-bold">{endpoint.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {endpoint.description}
                    </p>
                   <div className="mt-6 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                     <p className="mb-3 text-xs text-gray-400">PROCESS PAYOUT REQUEST</p>
                     <pre className="overflow-x-auto whitespace-pre-wrap">
                      {endpoint.request}</pre>
                    </div>
                    <div className="mt-6 rounded-xl bg-gray-950 p-5 text-sm text-green-300">
                   <p className="mb-3 text-xs text-gray-400">PROCESS PAYOUT RESPONSE</p>
                       <pre className="overflow-x-auto whitespace-pre-wrap">{endpoint.response}</pre>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            {/* STATUSES */}
            <section id="statuses" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Transaction Statuses</h2>
              <div className="mt-5 space-y-3">
                {[
                  ["pending", "Waiting for the customer or bank. Not final; wait for webhook or poll status.","text-green-700"],
                  ["paid", "Payment captured and confirmed by SPAY. Fulfill the order after verifying amount."],
                  ["failed", "Declined, cancelled, expired, or abandoned. Retry with a new order.","text-red-700"],
                  ["review", "Payment amount mismatch; do not fulfill until SPAY completes its manual review."]
                ].map(([status, description, color]) => (
                  <div key={status} className="flex flex-wrap items-center gap-4 rounded-lg border p-4">
                    <span className={`rounded-md px-3 py-1 text-xs font-bold ${color}`}>
                      {status}
                    </span>
                    <p className="flex-1 text-sm text-gray-600">{description}</p>
                  </div>
                ))}
              </div>
            </section>
            {/* ERRORS */}
            <section id="errors" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Error Handling</h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[550px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500">
                    <tr>
                      <th className="p-3">Code</th>
                      <th className="p-3">Error</th>
                      <th className="p-3">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["401", "invalid_key", "Key ID is incorrect or revoked. Check X-Spay-Key-Id."],
                      ["401", "invalid_signature", "Signature mismatch, wrong key/secret pair, or timestamp more than five minutes off."],
                      ["403", "ip_not_whitelisted", "The calling server IP is not on the configured IP whitelist."],
                      ["403", "product_not_enabled", "Hosted, seamless, card, or UPI is not enabled for this account."],
                      ["403", "method_not_allowed", "This payment method is not allowed for the order's S2S flow."],
                      ["404", "not_found", "No order exists for this ID and key type. TEST orders are not visible with a LIVE key."],
                      ["409", "duplicate_order", "merchant_order_id was already used; the response includes the existing order ID and status."],
                      ["409", "order_not_payable / order_expired / flow_not_s2s", "The order is final, expired, or not configured for direct S2S payment."],
                      ["422", "validation_error", "A request field is missing or invalid. Review error.fields."],
                      ["422", "invalid_return_url / domain_not_whitelisted", "The return URL is invalid or not on a whitelisted domain. Seamless requires a whitelisted domain."],
                      ["422", "amount_below_min / amount_above_max / daily_limit_reached", "The amount exceeds the account's configured limits."],
                      ["422", "invalid_card / card_expired", "The S2S card is invalid or expired."],
                      ["429", "too_many_attempts","S2S pay/OTP limits were exceeded. Create a new order."],  
                      ["500 / 502", "erver_error / provider_error", "Unexpected server or processor error. Retry later; use a new merchant_order_id for a new attempt."]                  ].map(([code, title, description], i) => (
                      <tr key={i} className="border-t">
                        <td className="p-3 font-bold">{code}</td>
                        <td className="p-3">{title}</td>
                        <td className="p-3 text-gray-500">{description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* RECONCILIATION */}
            <section id="reconciliation" className="scroll-mt-28 rounded-xl border bg-white p-6">
              <h2 className="text-xl font-bold">Reconciliation</h2>

              <div className="mt-4 rounded-lg ">
               <p className="text-xs text-gray-500 leading-relaxed"> 
               Hosted checkout returns payment_url. Redirect the customer's browser to that URL; the SPAY page supports card and UPI.
Seamless checkout returns checkout_token and sdk_url. Load the SDK on your own whitelisted domain and pass only the checkout token to the browser. Card data goes directly to the processor.</p>              </div>
              <p className="text-xs text-gray-500 leading-relaxed"> Direct Pay API (S2S) is available only when SPAY enables the S2S product. An order with flow: elements should use the hosted or SDK flow, not the Direct Pay endpoints.</p>
              <p className="text-xs text-gray-500 leading-relaxed"> UPI Direct Pay supports intent, QR, and collect channels. The client device details are required for UPI intent and collect.
For S2S card payments, raw card data is handled by your server. This requires the card_direct_api product and a PCI DSS certificate; do not use it otherwise.</p>
             <p className="text-xs text-gray-500 leading-relaxed"> Create a new order for every payment attempt. Orders expire after about 20 minutes, and a duplicate merchant_order_id returns 409.</p>
            <p className="text-xs text-gray-500 leading-relaxed"> A pending order is not final. Wait for a webhook or poll the Status API every 10–30 seconds; fulfill only after a verified paid status.</p>
            <p className="text-xs text-gray-500 leading-relaxed"> Failed, cancelled, expired, or abandoned orders should be retried with a new merchant_order_id.
TEST and LIVE keys and orders are separate. Complete the hosted, UPI, seamless, duplicate-order, signature, whitelist, and webhook retry checks with a TEST key before going live.</p>
            <p className="text-xs text-gray-500 leading-relaxed"> For LIVE, use HTTPS return and webhook URLs, whitelist the required domain and server IP, and verify one small real payment end to end.</p>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
