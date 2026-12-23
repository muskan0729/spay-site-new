import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Check, Code2, Copy, Hash, Search, X } from "lucide-react";
import spayLogo from "../assets/images/logo.png";
import "./ApiReference.css";

const baseUrl = "https://uatfintech.spay.live/api";

const apiDocs = {
  
  bulk: {
    label: "Bulk Payout",
    title: "Bulk Payout API",
    description:
      "Upload beneficiaries, trigger bank payouts in bulk and track every transaction, all from your own application.",
    version: "1.0",
    environment: "UAT / Testing",
    confidentiality: "Confidential: for authorised merchants only.",
    lastUpdated: "11 Nov 2026",
    documentStats: [
      ["5", "Stage integration flow"],
      ["4", "Transfer modes"],
      ["6", "REST endpoints"],
    ],
    features: [
      ["Bulk beneficiary upload", "Import hundreds of beneficiaries from CSV, XLS or XLSX using the official template."],
      ["Four transfer modes", "Choose NEFT, IMPS, UPI or RTGS for every payout request."],
      ["Per-payout results", "Each payout returns its own transaction ID, status and message."],
      ["Wallet safety", "Balance is checked before submission and definitive failures are refunded automatically."],
    ],
    intro:
      "The Spay Bulk Payout API lets merchants upload beneficiary records, initiate multiple bank payouts in a single request and receive an individual result for every payout, directly from their own application. It is designed for payroll, vendor settlements, refunds and any other high-volume disbursement.",
    auth:
      "All Bulk Payout endpoints are protected by token authentication. Send the token issued to you by Spay in the Authorization header of every request. Endpoints that act on your merchant account also expect your SPay merchant API token as a token parameter, in the query string for GET and DELETE or in the body for POST.",
    authExample: "Authorization: <YOUR_GIVEN_TOKEN>\nContent-Type: application/json",
    warning:
      "Keep tokens private. Always call the API over HTTPS from your backend. Never embed tokens in mobile apps or browser code. Requests without valid authentication are rejected with 401 Unauthorized.",
    notes: {
      template: [
        "Download the official template first with GET /payoutnew/download-template and fill it in before uploading. Never assume column names or their order.",
      ],
      upload: [
        "Before every import, your existing pending records with a null reference_id are deleted. Previously submitted records are never affected.",
      ],
      process: [
        "Each payout receives a unique transaction ID with the BULK prefix and is reserved (reference_id assigned) before provider submission.",
        "Amount must be at least ₹100 and cannot exceed ₹10,00,000.",
        "The wallet is debited by amount + commission + GST. A definitively failed payout is refunded automatically.",
        "Duplicate IDs in one request are rejected. A payout that is no longer pending, or was already submitted, is skipped.",
      ],
      processWarning:
        "Never blindly retry a pending transaction or an unknown provider outcome. The provider may already have received the request.",
      reconciliation: [
        "There is currently no dedicated payout-status endpoint and no merchant callback or webhook. Use the results array and the stored status in GET /payoutnew.",
        "For pending or unknown outcomes, verify through the provider reconciliation process before attempting another payout.",
        "Store the transaction_id and provider_reference_id of every payout to support reconciliation.",
        "Need help? Contact your Spay account manager or the Spay support team and quote the transaction_id of the payout in question.",
      ],
    },
    outcomes: [
      [
        "Already submitted or not pending",
        'status "processed" with message "This payout was already submitted or is not pending; it was skipped."',
      ],
      [
        "Unknown provider outcome",
        'status "pending" with message "Outcome unknown. Check the provider status before retrying."',
      ],
      [
        "Failed 402 / 400 payouts",
        "The data object also returns bene_name, customer_account, amount, client_ref_no, txn_date and rrn.",
      ],
    ],
    flow: {
      description: "The recommended path from first upload to final reconciliation",
      steps: [
        ["Authenticate", "Store both tokens securely on your backend"],
        ["Upload", "POST /payoutnew/upload"],
        ["Review", "GET /payoutnew"],
        ["Process", "POST /payoutnew/process"],
        ["Reconcile", "Verify pending outcomes before any retry"],
      ],
    },
    statuses: [
      ["PROCESSED", "The provider returned a successful status."],
      ["PENDING", "The payout is pending, or the provider outcome is unknown and requires reconciliation."],
      ["FAILED", "The provider returned a definitive failure. The amount is refunded to your wallet."],
    ],
    errors: [
      ["401", "Invalid merchant token", '{ "message": "IP or token mismatch" }', "Process bulk payout"],
      ["403", "Payout account deactivated", '{ "message": "Your payout account is deactivated. Please contact admin." }', "Process bulk payout"],
      ["404", "Merchant not found", '{ "message": "User not found" }', "Process bulk payout"],
      ["422", "Validation failed, or invalid merchant email", '{ "message": "Validation failed", "errors": { ... } }', "Process bulk payout"],
      ["402", "Insufficient wallet balance", 'data.message: "Insufficient balance. Available: INR 500, Required: INR 1018"', "Process bulk payout"],
      ["400", "Scheme not defined, invalid provider, or amount above ₹10,00,000", 'status: "failed"; data.message describes the cause', "Process bulk payout"],
      ["500", "Server error", '{ "message": "Error processing payouts" }', "Process bulk payout"],
      ["401", "Unauthorized access", '{ "status": false, "message": "Unauthorized access" }', "Get beneficiary list"],
      ["500", "Something went wrong", '{ "status": false, "message": "Something went wrong" }', "Get beneficiary list"],
      ["422", "File validation failed", "File validation failed", "Upload beneficiaries"],
      ["401", "Unauthenticated", "Unauthenticated", "Upload beneficiaries"],
      ["500", "Error processing file", "Error processing file", "Upload beneficiaries"],
      ["404", "Pending payout not found", "The record belongs to another merchant, is not pending, or already has a reference_id.", "Delete beneficiary"],
    ],
    endpoints: [
    {
        id: "bulk-list",
        method: "GET",
        path: "/payoutnew",
        referenceDescription: "List uploaded beneficiary records",
        summary: "Returns the authenticated merchant's uploaded beneficiary records, including the IDs you pass to the process endpoint.",
        parameters: [
          ["token", "String", "Required", "SPay merchant API token (query string)."],
        ],
        request:
          "curl --location \\\n  'https://uatfintech.spay.live/api/payoutnew?token=YOUR_SPAY_MERCHANT_TOKEN' \\\n  --header 'Authorization: <YOUR_GIVEN_TOKEN>'",
        response: `{
          "status": true,
          "message": "Bulk payout list fetched successfully",
          "data": [
            { "id": 101, "user_id": 25, "status": "pending", "reference_id": null }
          ]
        }`,
      },
      {
        id: "bulk-upload",
        method: "POST",
        path: "/payoutnew/upload",
        referenceDescription: "Upload beneficiaries (CSV / XLS / XLSX, max 2 MB)",
        summary: "Processes the uploaded file and returns import statistics together with the merchant's beneficiary records. Content type: multipart/form-data.",
        parameters: [
          ["token", "String", "Required", "SPay merchant API token."],
          [
            "file",
            "File",
            "Required",
            "CSV, XLS or XLSX, maximum 2 MB. Prepare it with the official template.",
          ],
        ],
        request:
          "curl --location \\\n  'https://uatfintech.spay.live/api/payoutnew/upload' \\\n  --header 'Authorization: <YOUR_GIVEN_TOKEN>' \\\n  --form 'token=\"YOUR_SPAY_MERCHANT_TOKEN\"' \\\n  --form 'file=@\"/path/to/bulk_payout_template.xlsx\"'",
        response: `{
        "message": "All payouts uploaded successfully.",
        "total_rows": 100,
        "inserted_rows": 100,
        "rejected_rows": 0,
        "rejected": [],
        "data": [
          { "id": 101, "status": "pending", "reference_id": null }
        ]
      }`,
        note: "Partial imports return \"Import completed with some rejected rows.\" with the rejected rows listed. Other responses: 422 File validation failed, 401 Unauthenticated, 500 Error processing file.",
      },
      {
        id: "bulk-process",
        method: "POST",
        path: "/payoutnew/process",
        referenceDescription: "Initiate bulk payout for selected IDs",
        summary: "Validates the merchant token, the selected payout IDs and the transfer mode, then submits each payout to the configured provider. Content type: application/json.",
        parameters: [
          ["token", "String", "Required", "SPay merchant API token identifying the merchant account."],
          ["mode", "String", "Required", "Transfer mode: NEFT, IMPS, UPI or RTGS."],
          [
            "payout_ids",
            "Array",
            "Required",
            "Beneficiary record IDs to process (minimum one). Each ID must be a unique integer, exist in your uploaded records and belong to the merchant of the supplied token.",
          ],
          ["latitude", "String", "Optional", "Optional latitude forwarded to the payout provider."],
          ["longitude", "String", "Optional", "Optional longitude forwarded to the payout provider."],
        ],
        request:
          "curl --location \\\n  'https://uatfintech.spay.live/api/payoutnew/process' \\\n  --header 'Authorization: <YOUR_GIVEN_TOKEN>' \\\n  --header 'Content-Type: application/json' \\\n  --data '{\n    \"token\": \"YOUR_SPAY_MERCHANT_TOKEN\",\n    \"mode\": \"IMPS\",\n    \"payout_ids\": [101, 102, 103],\n    \"latitude\": \"19.0760\",\n    \"longitude\": \"72.8777\"\n  }'",
        response: `{
        "message": "Bulk payout submission completed",
        "results": [
          {
            "payout_id": 101,
            "transaction_id": "BULKXXXXXXXXXXXXXX",
            "provider_reference_id": "123456789012",
            "status": "processed",
            "message": "Transfer Successful"
          },
          {
            "payout_id": 102,
            "transaction_id": "BULKYYYYYYYYYYYYYY",
            "provider_reference_id": null,
            "status": "pending",
            "message": "Transfer Initiated"
          }
        ],
        "data": [
          { "id": 101, "status": "processed", "reference_id": "BULKXXXXXXXXXXXXXX" }
        ]
      }`,
        note: "Illustrative values. The data array contains the merchant's latest beneficiary records.",
      },
      {
        id: "bulk-template",
        method: "GET",
        path: "/payoutnew/download-template",
        referenceDescription: "Download bulk_payout_template.xlsx",
        summary: "Returns bulk_payout_template.xlsx, an Excel file rather than JSON. Use it instead of assuming column names or ordering.",
        parameters: [],
        request:
          "curl --location \\\n  'https://uatfintech.spay.live/api/payoutnew/download-template' \\\n  --header 'Authorization: <YOUR_GIVEN_TOKEN>' \\\n  --output bulk_payout_template.xlsx",
        response: "200 OK — Excel workbook: bulk_payout_template.xlsx",
      },
      {
        id: "bulk-clear",
        method: "DELETE",
        path: "/payoutnew/clear",
        referenceDescription: "Delete all pending, unsubmitted beneficiaries",
        summary: "Permanently deletes all of your records with status pending and a null reference_id.",
        parameters: [
          ["token", "String", "Required", "SPay merchant API token (query string)."],
        ],
        request:
          "curl --location --request DELETE \\\n  'https://uatfintech.spay.live/api/payoutnew/clear?token=YOUR_SPAY_MERCHANT_TOKEN' \\\n  --header 'Authorization: <YOUR_GIVEN_TOKEN>'",
        response: '{ "message": "Pending payouts cleared successfully" }',
      },
      {
        id: "bulk-delete",
        method: "DELETE",
        path: "/payoutnew/{id}",
        referenceDescription: "Delete one pending, unsubmitted beneficiary",
        summary: "Deletes one record by its ID (URL path parameter).",
        parameters: [
          ["id", "Integer", "Required", "URL path parameter for the beneficiary record ID."],
          ["token", "String", "Required", "SPay merchant API token (query string)."],
        ],
        request:
          "curl --location --request DELETE \\\n  'https://uatfintech.spay.live/api/payoutnew/{id}?token=YOUR_SPAY_MERCHANT_TOKEN' \\\n  --header 'Authorization: <YOUR_GIVEN_TOKEN>'",
        response: '{ "message": "Payout deleted successfully" }',
        note: "Returns 404 \"Pending payout not found\" if the record belongs to another merchant, is not pending, or already has a reference_id.",
      },
    ],
  },
  payout: {
    label: "Payout",
    title: "Payout API",
    description:
      "Send bank payouts, track every transaction and check your balance, all from your own application.",
    version: "1.0",
    environment: "UAT / Testing",
    lastUpdated: "01 Dec 2026",
    features: [
      ["Bank account payouts", "Pay a beneficiary using their account number, IFSC code and bank name."],
      ["Your own order IDs", "Tag each payout with a unique orderid of up to 20 characters."],
      ["Status and callbacks", "Query any payout, and receive results on your callback endpoint."],
      ["Balance check", "Read your payout balance in INR at any time."],
    ],
    intro:
      "The Spay Payout API lets merchants send money to a beneficiary's bank account directly from their own application, follow the progress of each transfer and check the available payout balance.",
    auth:
      "Requests are authenticated with the API token provided by Spay, sent as the token parameter: in the request body for POST requests and with the request parameters for the GET status check.",
    authExample: "Content-Type: application/json",
    warning:
      "Keep your token private. Call the API over HTTPS from your backend only. Never embed the token in mobile apps or browser code. An invalid or expired token is rejected with 401.",
    notes: [
      "Store your orderid for every payout. You need it to check the status, and the callback returns it as clienttxnid.",
      "Compare status values case-insensitively: samples use both success and SUCCESS.",
      "In the status response, read the payout outcome from data.status.",
      "Match each callback to your records using clienttxnid, and process each result only once.",
      "Never blindly retry a payout that is initiated, pending or timed out. Check its status with the same orderid first, because the request may already have been received.",
      "Need help? Contact your Spay account manager or the Spay support team and quote the txnid and orderid of the payout in question.",
    ],
    flow: {
      description: "The recommended path from balance check to reconciliation",
      steps: [
        ["Balance", "POST /payout/balance"],
        ["Create", "POST /payout/request"],
        ["Receive", "Get the result on your callback URL"],
        ["Verify", "GET /payout/status"],
      ],
    },
    statuses: [
      ["INITIATED", "Payment has been initiated but not completed."],
      ["SUCCESS", "Payment was completed successfully."],
      ["FAILED", "Payment failed."],
      ["PENDING", "Payment is in process and pending confirmation."],
    ],
    errors: [
      ["401", "Unauthorized", "Invalid or expired token or Authorization header.", "Create payout request"],
      ["403", "Your Payout account is deactivated. Please contact the administrator.", "Payout deactivated by Spay.", "Create payout request"],
      ["422", "Validator Error", "Required fields (orderid, amount, beneficiary_name, beneficiary_phone, beneficiary_email) are missing or invalid.", "Create payout request"],
      ["500", "Internal Server Error", "Unexpected server-side error.", "Create payout request"],
      ["400", "Missing required fields: MID", "Required query parameter not provided.", "Check payment status"],
      ["401", "Unauthorized", "Invalid or expired token or Authorization header.", "Check payment status"],
      ["404", "payout method not found", "Incorrect or non-existent orderid.", "Check payment status"],
      ["422", "Validation failed", "orderid format is invalid.", "Check payment status"],
      ["500", "Internal Server Error", "Unexpected server-side or cURL exception.", "Check payment status"],
      ["401", "Invalid token", "Invalid merchant authentication token.", "Check payout balance"],
      ["404", "User not found", "Merchant associated with the token was not found.", "Check payout balance"],
      ["422", "The token field is required", "Token is missing from the request body.", "Check payout balance"],
      ["500", "Internal Server Error", "Unexpected server-side error.", "Check payout balance"],
    ],
    endpoints: [
      {
        id: "payout-request",
        method: "POST",
        path: "/payout/request",
        referenceDescription: "Create a payout request to a beneficiary bank account",
        summary: "Initiates a payout to the beneficiary's bank account. Content type: application/json.",
        parameters: [
          ["token", "String", "Required", "API key / token provided by Spay for authentication."],
          ["orderid", "String", "Required", "Unique transaction ID on the merchant side. Maximum 20 characters."],
          ["beneficiary_name", "String", "Required", "Beneficiary account holder's full name."],
          ["beneficiary_email", "String", "Required", "Beneficiary's email address, for communication or receipt."],
          ["beneficiary_phone", "String", "Required", "Beneficiary's 10-digit mobile number."],
          ["amount", "String", "Required", "Payout amount in INR."],
          ["beneficiary_account_number", "String", "Required", "Beneficiary's bank account number."],
          ["beneficiary_ifsc", "String", "Required", "Beneficiary's bank IFSC code."],
          ["bankName", "String", "Required", "Beneficiary's bank name."],
        ],
        request:
          "curl --location \\\n  'https://uatfintech.spay.live/api/payout/request' \\\n  --header 'Content-Type: application/json' \\\n  --data '{\n    \"token\": \"YOUR_SPAY_MERCHANT_TOKEN\",\n    \"orderid\": \"AKXXXXX\",\n    \"beneficiary_name\": \"BENEFICIARY NAME\",\n    \"beneficiary_email\": \"beneficiary@example.com\",\n    \"beneficiary_phone\": \"98XXXXXXXX\",\n    \"amount\": \"10XX.00\",\n    \"beneficiary_account_number\": \"17459XXXXX\",\n    \"beneficiary_ifsc\": \"KKBK00XXXXX\",\n    \"bankName\": \"BANK NAME\"\n  }'",
              response: `{
        "status": "pending",
        "statuscode": 200,
        "message": "\\u2705 Payout status: Pending",
        "data": {
          "message": "Transfer Initiated",
          "bene_name": "name",
          "customer_account": "xxxxxxx7325",
          "amount": "1.00",
          "client_ref_no": "AK00XXXXX1",
          "txn_date": "2025-XX-1X 16:XX:49",
          "rrn": "null"
        }
      }`,
        note: "Illustrative values. \\u2705 is the JSON escape for a check-mark emoji.",
      },
      {
        id: "payout-status",
        method: "GET",
        path: "/payout/status",
        referenceDescription: "Check the latest status of a payout using your order ID",
        summary: "Returns the latest state of a payout, identified by your order ID. Content type: application/json.",
        parameters: [
          ["token", "String", "Required", "API key / token from the Spay dashboard."],
          ["orderid", "String", "Required", "Unique order ID entered by the merchant."],
        ],
        request:
          "curl --location --request GET \\\n  'https://uatfintech.spay.live/api/payout/status?token=YOUR_TOKEN&orderid=AKXXXXX'",
        response: `{
          "status": "success",
          "statuscode": 200,
          "data": {
            "status": "SUCCESS",
            "message": "Transaction Status Fetched",
            "amount": "1XX.00",
            "rrn": "522XXXX286",
            "account_number": "xxxxxxx7325",
            "ifsc_code": "KKBK0XXXX"
          }
        }`,
        failureResponse: `{
          "statuscode": 400,
          "data": {
            "status": "FAILED",
            "message": "Transaction Status failed",
            "amount": "null",
            "rrn": "null",
            "account_number": "null",
            "ifsc_code": "null"
          }
        }`,
      },
      {
        id: "payout-balance",
        method: "POST",
        path: "/payout/balance",
        referenceDescription: "Fetch the merchant's available payout balance",
        summary: "Returns the merchant's available payout balance. Content type: application/json.",
        parameters: [
          ["token", "String", "Required", "API key / token provided by Spay for authentication."],
        ],
        request:
          "curl --location \\\n  'https://uatfintech.spay.live/api/payout/balance' \\\n  --header 'Content-Type: application/json' \\\n  --data '{\n    \"token\": \"YOUR_MERCHANT_TOKEN\"\n  }'",
                response: `{
          "status": "success",
          "statuscode": 200,
          "message": "Payout balance fetched",
          "data": {
            "payout_balance": "12500.50",
            "currency": "INR",
            "as_on": "2026-11-27 14:30:00"
          }
        }`,
      },
    ],
    callback: {
      id: "payout-callback",
      title: "Callback Response",
      description:
        "Spay sends the payout result, success or failure, to your webhook / callback endpoint.",
      url: "https://your-domain.com/payout/callback",
      response: `{
        "status": "success",
        "txnid": "SPAYXXX0004",
        "clienttxnid": "AKXXXXX",
        "amount": "1.00",
        "UTR": "6408204XXX",
        "timestamp": "2025-XX-XX 15:27:47"
      }`,
            failureResponse: `{
        "status": "failed",
        "txnid": "SPAY2025XXXX",
        "clienttxnid": "TXN0XXX59",
        "amount": 1.00,
        "UTR": "null",
        "timestamp": "2025-XX-XX 15:27:47"
      }`,
      fields: [
        ["status", "Payout result: success or failed."],
        ["txnid", "Spay transaction ID."],
        ["clienttxnid", "Merchant's order ID, used to match the callback to the payout."],
        ["amount", "Payout amount."],
        ["UTR", "Bank transaction reference; failed payouts may return \"null\"."],
        ["timestamp", "Date and time of the transaction."],
      ],
      note: "The amount field is returned as a string on success and a number on failure; normalize it before comparing values.",
    },
  },
  payin: {
    label: "Payin",
    title: "Payin API",
    description:
      "Create UPI payment requests, check their status and receive callbacks, all from your own application.",
    version: "1.0",
    environment: "UAT / Testing",
    lastUpdated: "01 Dec 2026",
    confidentiality: "Confidential: for authorised merchants only.",
    documentStats: [
      ["4", "Stage integration flow"],
      ["2", "REST endpoints"],
      ["3", "Payment statuses"],
    ],
    features: [
      ["UPI payment string", "Every successful request returns a upi://pay string in qrcode_string."],
      ["Your own order IDs", "Tag each transaction with a unique orderid of up to 20 characters."],
      ["Status check", "Query the outcome of any payment with a single API call."],
      ["Callbacks", "Success and failure results are sent to your webhook / callback endpoint."],
    ],
    intro:
      "The Spay Payin API lets merchants create UPI payment requests and collect payments directly from their own application. Each request returns a UPI payment string and a Spay transaction ID. You can then check the payment status, and receive the result on your callback endpoint.",
    auth:
      "Requests are authenticated with the API token provided by Spay. Send it as the token parameter in the request body.",
    authExample: "Content-Type: application/json\nContent-Type: multipart/form-data; boundary=<boundary>",
    authExamples: [
      ["Request headers | Create payment", "Content-Type: application/json"],
      ["Request headers | Check status", "Content-Type: multipart/form-data; boundary=<boundary>"],
    ],
    warning:
      "Keep your token private. Call the API over HTTPS from your backend only. Never embed the token in mobile apps or browser code. An invalid or expired token is rejected with 401 Unauthorized.",
    notes: [
      "Store both your orderid and the returned txnid for every request. The callback returns them as clienttxnid and txnid.",
      "Confirm the result with /payin/status before releasing goods or services.",
      "Match each callback to your order using clienttxnid, and check that the amount is as expected.",
      "Handle repeat notifications safely so that an order is never credited twice.",
      "Need help? Contact your Spay account manager or the Spay support team and quote the txnid of the payment in question.",
    ],
    flow: {
      description: "The recommended path from payment request to confirmation",
      steps: [
        ["Create", "POST /payin/upi/request"],
        ["Collect", "Present the UPI string to your customer"],
        ["Receive", "Get the result on your callback URL"],
        ["Verify", "POST /payin/status"],
      ],
    },
    statuses: [
      ["SUCCESS", "Payment was completed successfully."],
      ["FAILED", "Payment failed."],
      ["PENDING", "Payment is in process and pending confirmation."],
    ],
    errors: [
      ["400", "Missing required fields: name, mobile, etc", "Required fields are not included.", "Create payment request"],
      ["401", "Unauthorized", "Invalid or expired token or Authorization header.", "Create payment request"],
      ["403", "Your PayIN account is deactivated. Please contact the administrator.", "Payin deactivated by Spay.", "Create payment request"],
      ["409", "Transaction ID already exists", "Duplicate orderid used.", "Create payment request"],
      ["422", "Amount must be a positive numeric value", "Invalid or zero amount.", "Create payment request"],
      ["500", "Internal Server Error", "Unexpected server-side error.", "Create payment request"],
      ["400", "Missing required fields: MID", "Required query parameter not provided.", "Check payment status"],
      ["401", "Unauthorized", "Invalid or expired token or Authorization header.", "Check payment status"],
      ["404", "Payin method not found", "Incorrect or non-existent orderid.", "Check payment status"],
      ["422", "Validation failed", "orderid format is invalid.", "Check payment status"],
      ["500", "Internal Server Error", "Unexpected server-side or cURL exception.", "Check payment status"],
    ],
    endpoints: [
      {
        id: "payin-request",
        method: "POST",
        path: "/payin/upi/request",
        referenceDescription: "Create a UPI payment request",
        summary: "Creates a UPI payment request and returns the payment string and Spay transaction ID. Content type: application/json.",
        parameters: [
          ["token", "String", "Required", "API key / token provided by Spay."],
          ["orderid", "String", "Required", "Unique transaction ID on the merchant side. Maximum 20 characters."],
          ["amount", "String", "Required", "Transaction amount in INR. Must be a positive numeric value."],
          ["email", "String", "Required", "Customer's email address."],
          ["phone", "String", "Required", "Customer's 10-digit mobile number."],
        ],
        request:
          "curl --location \\\n  'https://uatfintech.spay.live/api/payin/upi/request' \\\n  --header 'Content-Type: application/json' \\\n  --data '{\n    \"token\": \"YOUR_SPAY_MERCHANT_TOKEN\",\n    \"orderid\": \"TESTXXXX3117XX\",\n    \"amount\": \"10.00\",\n    \"email\": \"customer@example.com\",\n    \"phone\": \"98XXXXXXXX\"\n  }'",
        response: `{
  "status_code": "200",
  "status": "success",
  "data": {
    "qrcode_string": "upi://pay?pa=XXXXXXX@ypbiz&pn=XXXXXXXX&cu=INR&tn=Pay+to+XXXXXXXX&am=10.00&mam=10.00&mc=5999&mode=04&tr=XXXX377960382&ver=1",
    "txnid": "SPAY2025101711XXXX45"
  }
}`,
        note: "Illustrative values. qrcode_string is wrapped here for display; treat it as one continuous string.",
      },
      {
        id: "payin-status",
        method: "POST",
        path: "/payin/status",
        referenceDescription: "Check the status of a payment",
        summary: "Returns the current outcome of a payment request. Content type: multipart/form-data.",
        parameters: [
          ["token", "String", "Required", "API key / token from the Spay dashboard."],
          [
            "orderid",
            "String",
            "Required",
            "Unique transaction identifier returned in the request API response.",
          ],
        ],
        request:
          "curl --location \\\n  'https://uatfintech.spay.live/api/payin/status' \\\n  --form 'token=\"YOUR_SPAY_MERCHANT_TOKEN\"' \\\n  --form 'orderid=\"xi2TpoHXXXX0mSQU\"'",
        response: `{
  "message": "Transaction Successfully done",
  "success": "true",
  "status": "success",
  "Amount": "1.00",
  "txnid": "SPAY2025101XXXXXXX"
}`,
        failureResponse: `{
  "Message": "Transaction failed",
  "success": "false",
  "Status": "FAILED",
  "Amount": "1.00",
  "txnid": "SPAY2025101XXXXXXX"
}`,
        failureStatus: "FAILED",
        note: "Key capitalisation differs between the success and failure responses (message / Message, status / Status). Read these keys and the status value case-insensitively.",
      },
    ],
    callback: {
      id: "payin-callback",
      title: "Callback Response",
      description:
        "Spay sends the payment result, success or failure, to your webhook / callback endpoint.",
      url: "https://your-domain.com/payin/callback",
      response: `{
  "status": "success",
  "txnid": "SPAYXXX0004",
  "clienttxnid": "YUVXXXXX",
  "amount": "1.00",
  "transactionid": "6408204XXX",
  "timestamp": "2025-XX-XX 15:27:47"
}`,
      failureResponse: `{
  "status": "failed",
  "txnid": "SPAY2025XXXX",
  "clienttxnid": "TXN0XXX59",
  "amount": 1.00,
  "transactionid": "6544XXX39",
  "timestamp": "2025-XX-XX 15:27:47"
}`,
      fields: [
        ["status", "success or failed."],
        ["txnid", "Spay transaction ID."],
        ["clienttxnid", "Your transaction ID."],
        ["amount", "Transaction amount. The samples show a string on success and a number on failure."],
        ["transactionid", "Additional transaction reference."],
        ["timestamp", "Date and time of the transaction."],
      ],
      timeoutNote: "If a payment is not completed, the failed callback is sent after 20 minutes.",
    },
  },
  gateway: {
    label: "Gateway API",
    title: "SPAY Gateway API",
    description:
      "Integrate card and UPI payments using hosted checkout, seamless checkout, signed server requests, and webhooks.",
    intro:
      "The SPAY Gateway API supports hosted checkout, seamless card checkout, and (when enabled for your account) direct server-to-server payments. Create every payment attempt from your server, then confirm the final result through the Status API or a verified webhook.",
    lastUpdated: "03 Dec 2026",
    features: [
      ["Hosted checkout", "Create an order and redirect the customer to the SPAY payment page for card or UPI."],
      ["Seamless card checkout", "Mount the SPAY card fields on your whitelisted checkout domain without handling card data."],
      ["Signed API requests", "Authenticate requests with HMAC-SHA256 using your server-side key and secret."],
      ["Verified payment outcomes", "Confirm payment status server-to-server with the Status API or signed webhooks."],
    ],
    auth:
      "Every request must be sent from your server as JSON and signed with your API secret. Build the signature from the Unix timestamp, uppercase HTTP method, request path, and the exact raw JSON body, separated by newline characters. The signed path has no domain, query string, or leading/trailing slash; GET requests use an empty body. Timestamps must be within five minutes of server time.",
    authExample: `Content-Type: application/json
Accept: application/json
X-Spay-Key-Id: spay_test_YOUR_KEY_ID
X-Spay-Timestamp: 1767312000
X-Spay-Signature: hex(HMAC_SHA256(secret, string_to_sign))

string_to_sign = timestamp + "\\n" + METHOD + "\\n" + path + "\\n" + raw_body
Example path: api/v2/orders
GET raw_body: ""`,
    warning:
      "Keep the API secret on your server only. Never trust the browser return URL status as proof of payment; verify the final status with the Status API or a verified webhook. Direct card API use requires the card_direct_api product and PCI DSS compliance.",
    notes: [
      "Hosted checkout returns payment_url. Redirect the customer's browser to that URL; the SPAY page supports card and UPI.",
      "Seamless checkout returns checkout_token and sdk_url. Load the SDK on your own whitelisted domain and pass only the checkout token to the browser. Card data goes directly to the processor.",
      "Direct Pay API (S2S) is available only when SPAY enables the S2S product. An order with flow: elements should use the hosted or SDK flow, not the Direct Pay endpoints.",
      "UPI Direct Pay supports intent, QR, and collect channels. The client device details are required for UPI intent and collect.",
      "For S2S card payments, raw card data is handled by your server. This requires the card_direct_api product and a PCI DSS certificate; do not use it otherwise.",
      "Create a new order for every payment attempt. Orders expire after about 20 minutes, and a duplicate merchant_order_id returns 409.",
      "A pending order is not final. Wait for a webhook or poll the Status API every 10–30 seconds; fulfill only after a verified paid status.",
      "Failed, cancelled, expired, or abandoned orders should be retried with a new merchant_order_id.",
      "TEST and LIVE keys and orders are separate. Complete the hosted, UPI, seamless, duplicate-order, signature, whitelist, and webhook retry checks with a TEST key before going live.",
      "For LIVE, use HTTPS return and webhook URLs, whitelist the required domain and server IP, and verify one small real payment end to end.",
    ],
    flow: {
      description: "Use this sequence for hosted and seamless checkout; S2S steps apply only when SPAY enables that product.",
      steps: [
        ["Configure", "Create a TEST key and configure your webhook, domain, and server IP"],
        ["Sign", "Generate the HMAC signature on your server for each API request"],
        ["Create order", "POST /v2/orders with a unique merchant_order_id"],
        ["Collect payment", "Redirect to payment_url or mount the seamless card SDK"],
        ["Verify", "Check the Status API or validate the signed webhook before fulfillment"],
      ],
    },
    errors: [
      ["401", "invalid_key", "Key ID is incorrect or revoked. Check X-Spay-Key-Id.", "All API requests"],
      ["401", "invalid_signature", "Signature mismatch, wrong key/secret pair, or timestamp more than five minutes off.", "All API requests"],
      ["403", "ip_not_whitelisted", "The calling server IP is not on the configured IP whitelist.", "All API requests"],
      ["403", "account_inactive", "Merchant account or PayIN is inactive. Contact SPAY.", "All API requests"],
      ["403", "product_not_enabled", "Hosted, seamless, card, or UPI is not enabled for this account.", "Create order"],
      ["403", "method_not_allowed", "This payment method is not allowed for the order's S2S flow.", "Direct Pay API"],
      ["404", "not_found", "No order exists for this ID and key type. TEST orders are not visible with a LIVE key.", "Get order status"],
      ["409", "duplicate_order", "merchant_order_id was already used; the response includes the existing order ID and status.", "Create order"],
      ["409", "order_not_payable / order_expired / flow_not_s2s", "The order is final, expired, or not configured for direct S2S payment.", "Direct Pay API"],
      ["422", "validation_error", "A request field is missing or invalid. Review error.fields.", "Create order"],
      ["422", "invalid_return_url / domain_not_whitelisted", "The return URL is invalid or not on a whitelisted domain. Seamless requires a whitelisted domain.", "Create order"],
      ["422", "amount_below_min / amount_above_max / daily_limit_reached", "The amount exceeds the account's configured limits.", "Create order"],
      ["422", "invalid_card / card_expired", "The S2S card is invalid or expired.", "Direct Pay API"],
      ["429", "too_many_attempts", "S2S pay/OTP limits were exceeded. Create a new order.", "Pay or submit OTP"],
      ["500 / 502", "server_error / provider_error", "Unexpected server or processor error. Retry later; use a new merchant_order_id for a new attempt.", "Payment endpoints"],
    ],
    statuses: [
      ["pending", "Waiting for the customer or bank. Not final; wait for webhook or poll status."],
      ["paid", "Payment captured and confirmed by SPAY. Fulfill the order after verifying amount."],
      ["failed", "Declined, cancelled, expired, or abandoned. Retry with a new order."],
      ["review", "Payment amount mismatch; do not fulfill until SPAY completes its manual review."],
    ],
    callback: {
      id: "gateway-webhook",
      title: "Signed payment webhooks",
      description:
        "SPAY sends order.paid or order.failed to the webhook URL configured for the key that created the order. Return an HTTP 2xx response after safely processing the event.",
      url: "https://shop.example.com/spay/webhook",
      response: `{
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
}`,
      failureResponse: `{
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
}`,
      note: "Verify X-Spay-Signature using HMAC-SHA256 over timestamp + newline + POST + newline + your webhook path (without leading slash) + newline + the exact raw request body. Reject invalid signatures and timestamps outside five minutes. Process events idempotently and verify that the paid amount matches your order before fulfillment.",
    },
    endpoints: [
      {
        id: "gateway-create-order",
        method: "POST",
        path: "/v2/orders",
        summary:
          "Creates one hosted or seamless payment order for each payment attempt. Send the request from your server with an HMAC signature.",
        parameters: [
          ["merchant_order_id", "String", "Required", "Your unique order ID: 4–40 characters using letters, numbers, underscore, or hyphen. Unique per TEST/LIVE key type."],
          ["amount", "Number", "Required", "INR with up to two decimals; 1 to 1,000,000, subject to your account limits."],
          ["mode", "String", "Required", "hosted or seamless."],
          ["return_url", "URL", "Required", "Customer return URL. HTTPS is mandatory for LIVE; if domains are whitelisted, it must match one."],
          ["customer.email", "String", "Required", "Valid customer email."],
          ["customer.phone", "String", "Required", "10–15 digits, optionally prefixed with +."],
          ["customer.name", "String", "Optional", "Maximum 100 characters."],
          ["currency", "String", "Optional", "INR only."],
          ["notes", "Object", "Optional", "Up to 10 key/value pairs for your own reference."],
        ],
        request:
          "curl --request POST 'https://uatfintech.spay.live/api/v2/orders' \\\n  --header 'Content-Type: application/json' \\\n  --header 'Accept: application/json' \\\n  --header 'X-Spay-Key-Id: spay_test_YOUR_KEY_ID' \\\n  --header 'X-Spay-Timestamp: UNIX_TIMESTAMP' \\\n  --header 'X-Spay-Signature: HMAC_SIGNATURE' \\\n  --data '{\n    \"merchant_order_id\": \"ORD10001\",\n    \"amount\": 499.00,\n    \"mode\": \"hosted\",\n    \"return_url\": \"https://shop.example.com/payment/return\",\n    \"customer\": { \"name\": \"Ravi Kumar\", \"email\": \"ravi@example.com\", \"phone\": \"9876543210\" },\n    \"notes\": { \"cart\": \"C-77\" }\n  }'",
        response: `{
  "success": true,
  "data": {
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
}`,
        note: "For mode: seamless, the response provides checkout_token and sdk_url instead of payment_url. If S2S is enabled, a seamless order can return flow: s2s and Direct Pay API details. Save spay_order_id and create a fresh order after expiry.",
      },
      {
        id: "gateway-order-status",
        method: "GET",
        path: "/v2/orders/{id}",
        summary:
          "Returns an order's current status. The ID can be spay_order_id or merchant_order_id. Requests are signed with an empty body.",
        parameters: [
          ["id", "String", "Required", "SPAY order ID or your merchant order ID in the URL path."],
        ],
        request:
          "curl --request GET 'https://uatfintech.spay.live/api/v2/orders/SPG261203153012A1B2C3D4E5' \\\n  --header 'Accept: application/json' \\\n  --header 'X-Spay-Key-Id: spay_test_YOUR_KEY_ID' \\\n  --header 'X-Spay-Timestamp: UNIX_TIMESTAMP' \\\n  --header 'X-Spay-Signature: HMAC_SIGNATURE'",
        response: `{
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
}`,
        note: "For pending orders, SPAY checks the latest processor status before responding. Fulfill only when status is paid and the amount matches your order.",
      },
      {
        id: "gateway-direct-pay",
        method: "POST",
        path: "/v2/orders/{spay_order_id}/pay",
        summary:
          "Starts a Direct Pay S2S transaction. Use only when SPAY has enabled the S2S product and the order reports flow: s2s.",
        parameters: [
          ["spay_order_id", "String", "Required", "SPAY order ID in the URL path."],
          ["payment_method", "Object", "Required", "Provide exactly one of payment_method.upi or payment_method.card."],
          ["payment_method.upi.channel", "String", "Required for UPI", "intent, qrcode, or collect. collect also requires upi_id."],
          ["client", "Object", "Conditional", "Device context required by NPCI for UPI intent/collect."],
        ],
        request:
          "curl --request POST 'https://uatfintech.spay.live/api/v2/orders/SPG261203153012A1B2C3D4E5/pay' \\\n  --header 'Content-Type: application/json' \\\n  --header 'X-Spay-Key-Id: spay_test_YOUR_KEY_ID' \\\n  --header 'X-Spay-Timestamp: UNIX_TIMESTAMP' \\\n  --header 'X-Spay-Signature: HMAC_SIGNATURE' \\\n  --data '{\n    \"payment_method\": { \"upi\": { \"channel\": \"qrcode\" } }\n  }'",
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
}`,
        note: "Actions can be upi_intent (open intent_url), upi_qr (show qr_image), upi_collect (customer approves in their UPI app), redirect (open redirect_url), or otp (continue with the OTP endpoint). S2S card requires card_direct_api and PCI DSS. Limit: 10 pay attempts per order.",
      },
      {
        id: "gateway-submit-otp",
        method: "POST",
        path: "/v2/orders/{spay_order_id}/otp",
        summary:
          "Submits or resends a native OTP for an S2S payment when the pay response returns action: otp.",
        parameters: [
          ["spay_order_id", "String", "Required", "SPAY order ID in the URL path."],
          ["payment_id", "String", "Required", "Payment ID returned from the Direct Pay API."],
          ["action", "String", "Required", "submit or resend."],
          ["otp", "String", "Required for submit", "OTP entered by the customer. Omit for resend."],
        ],
        request:
          "curl --request POST 'https://uatfintech.spay.live/api/v2/orders/SPG261203153012A1B2C3D4E5/otp' \\\n  --header 'Content-Type: application/json' \\\n  --header 'X-Spay-Key-Id: spay_test_YOUR_KEY_ID' \\\n  --header 'X-Spay-Timestamp: UNIX_TIMESTAMP' \\\n  --header 'X-Spay-Signature: HMAC_SIGNATURE' \\\n  --data '{ \"payment_id\": \"4105073870\", \"action\": \"submit\", \"otp\": \"111000\" }'",
        response: `{
  "success": true,
  "data": {
    "otp_status": "accepted",
    "order_status": "paid"
  }
}`,
        note: "Limits: 5 OTP submissions and 3 resends per payment. Exceeding attempt limits returns too_many_attempts; create a new order.",
      },
    ],
    searchTerms: "payment card UPI hosted seamless webhook HMAC",
  },
};

const navItems = [
  { id: "bulk", label: "Bulk Payout" },
  { id: "payout", label: "Payout" },
  { id: "payin", label: "Payin" },
  { id: "gateway", label: "Gateway API" },
];

const bulkSections = [
  ["bulk-introduction", "Introduction"],
  ["bulk-authentication", "Authentication"],
  ["bulk-integration-flow", "Integration Flow"],
  ["bulk-endpoint-reference", "Endpoint Reference"],
  ["bulk-download-template", "Download Template"],
  ["bulk-upload-beneficiaries", "Upload Beneficiaries"],
  ["bulk-get-beneficiary-list", "Get Beneficiary List"],
  ["bulk-process-payout", "Process Bulk Payout"],
  ["bulk-statuses", "Statuses & Reconciliation"],
  ["bulk-delete-beneficiaries", "Delete Beneficiaries"],
];

const payoutSections = [
  ["payout-introduction", "Introduction"],
  ["payout-authentication", "Authentication"],
  ["payout-integration-flow", "Integration Flow"],
  ["payout-endpoint-reference", "Endpoint Reference"],
  ["payout-create-request", "Create Payout Request"],
  ["payout-check-status", "Check Payment Status"],
  ["payout-check-balance", "Check Payout Balance"],
  ["payout-callback-section", "Callback Response"],
  ["payout-statuses", "Statuses & Reconciliation"],
];

const payinSections = [
  ["payin-introduction", "Introduction"],
  ["payin-authentication", "Authentication"],
  ["payin-integration-flow", "Integration Flow"],
  ["payin-endpoint-reference", "Endpoint Reference"],
  ["payin-create-request", "Create Payment Request"],
  ["payin-check-status", "Check Payment Status"],
  ["payin-callback-section", "Callback Response"],
  ["payin-statuses", "Statuses & Reconciliation"],
];

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  const copy = async () => {
    setError(false);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError(true);
    }
  };

  return (
    <span className="api-docs-copy-wrap">
      <button
        type="button"
        className="api-docs-copy"
        onClick={copy}
        aria-label={copied ? "Copied to clipboard" : "Copy example"}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? "Copied" : "Copy"}
      </button>
      {error && <span className="api-docs-copy-error">Copy unavailable</span>}
    </span>
  );
}

function CodePanel({ title, value }) {
  return (
    <div className="api-docs-code-panel">
      <div className="api-docs-code-header">
        <span>{title}</span>
        <CopyButton value={value} />
      </div>
      <pre>
        <code>{value}</code>
      </pre>
    </div>
  );
}

function EndpointCard({ endpoint }) {
  return (
    <section className="api-docs-endpoint" id={endpoint.id}>
      <div className="api-docs-endpoint-heading">
        <span className={`api-docs-method api-docs-method-${endpoint.method.toLowerCase()}`}>
          {endpoint.method}
        </span>
        <code>{endpoint.path}</code>
      </div>
      <p className="api-docs-endpoint-summary">{endpoint.summary}</p>
      <p className="api-docs-endpoint-url">
        <span>UAT endpoint</span>
        <code>{baseUrl}{endpoint.path}</code>
      </p>

      {endpoint.parameters?.length > 0 && (
        <div className="api-docs-parameters api-docs-table-scroll">
          <h4>Request parameters</h4>
          <table>
            <thead>
              <tr>
                <th scope="col">Parameter</th>
                <th scope="col">Type</th>
                <th scope="col">Requirement</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {endpoint.parameters.map(([name, type, requirement, description]) => (
                <tr key={name}>
                  <td><code>{name}</code></td>
                  <td>{type}</td>
                  <td>{requirement}</td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="api-docs-code-grid">
        <CodePanel title="Request | cURL" value={endpoint.request} />
        {endpoint.response && (
          <CodePanel title="Response | Success" value={endpoint.response} />
        )}
        {endpoint.failureResponse && (
          <CodePanel
            title={endpoint.failureStatus ? `Response | ${endpoint.failureStatus}` : "Response | Failed"}
            value={endpoint.failureResponse}
          />
        )}
      </div>
      {endpoint.note && <p className="api-docs-note">{endpoint.note}</p>}
    </section>
  );
}

function BulkErrorTable({ title, errors }) {
  if (!errors.length) return null;

  return (
    <div className="api-docs-bulk-errors">
      <h3>{title}</h3>
      <div className="api-docs-table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">HTTP</th>
              <th scope="col">Message / Meaning</th>
              <th scope="col">Cause / Response</th>
            </tr>
          </thead>
          <tbody>
            {errors.map(([status, message, cause], index) => (
              <tr key={`${status}-${index}`}>
                <td><code>{status}</code></td>
                <td>{message}</td>
                <td>{cause}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NumberedSectionHeading({ number, title, subtitle }) {
  return (
    <div className="api-docs-bulk-section-heading">
      <span className="api-docs-bulk-section-number">{number}</span>
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function BulkPayoutSections({ doc }) {
  const endpointById = Object.fromEntries(doc.endpoints.map((endpoint) => [endpoint.id, endpoint]));
  const processErrors = doc.errors
    .filter(([, , , endpoint]) => endpoint === "Process bulk payout")
    .map(([status, message, cause]) => [status, message, cause]);
  const listErrors = doc.errors
    .filter(([, , , endpoint]) => endpoint === "Get beneficiary list")
    .map(([status, message, cause]) => [status, message, cause]);
  const endpoints = [
    endpointById["bulk-list"],
    endpointById["bulk-upload"],
    endpointById["bulk-process"],
    endpointById["bulk-template"],
    endpointById["bulk-clear"],
    endpointById["bulk-delete"],
  ];

  return (
    <section className="api-docs-document api-docs-bulk-document">
      <div className="api-docs-breadcrumb">
        API Reference <span>/</span> {doc.label}
      </div>
      <div className="api-docs-doc-heading">
        <div>
          <h1>{doc.title}</h1>
          <p className="api-docs-lead">{doc.description}</p>
        </div>
        <span className="api-docs-document-meta">
          {doc.version
            ? `Version ${doc.version} · ${doc.environment} · Updated ${doc.lastUpdated}`
            : `Updated ${doc.lastUpdated}`}
        </span>
      </div>

      <section className="api-docs-bulk-section" id="bulk-introduction">
        <NumberedSectionHeading
          number="01"
          title="Introduction"
          subtitle="Everything you need to pay many beneficiaries in one call"
        />
        <p>{doc.intro}</p>
        <p className="api-docs-bulk-confidential">{doc.confidentiality}</p>
        <div className="api-docs-features">
          {doc.features.map(([title, description], index) => (
            <div className="api-docs-feature" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
          ))}
        </div>
        <div className="api-docs-bulk-stats">
          {doc.documentStats.map(([value, label]) => (
            <div key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <div className="api-docs-base-url">
          <div>
            <span>BASE URL</span>
            <code>{baseUrl}</code>
          </div>
          <span className="api-docs-json-badge">REST · JSON</span>
        </div>
      </section>

      <section className="api-docs-bulk-section" id="bulk-authentication">
        <NumberedSectionHeading
          number="02"
          title="Authentication"
          subtitle="Secure every request with your issued tokens"
        />
        <p>{doc.auth}</p>
        <CodePanel title="Request headers | HTTP" value={doc.authExample} />
        <p className="api-docs-security-note">{doc.warning}</p>
      </section>

      <section className="api-docs-bulk-section api-docs-flow" id="bulk-integration-flow">
        <NumberedSectionHeading
          number="03"
          title="Integration Flow"
          subtitle={doc.flow.description}
        />
        <ol>
          {doc.flow.steps.map(([title, detail], index) => (
            <li key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{title}</strong>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
        <p className="api-docs-note">{doc.notes.template[0]}</p>
      </section>

      <section className="api-docs-bulk-section" id="bulk-endpoint-reference">
        <NumberedSectionHeading
          number="04"
          title="Endpoint Reference"
          subtitle="Every endpoint at a glance"
        />
        <div className="api-docs-bulk-endpoint-table api-docs-table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Method</th>
                <th scope="col">Endpoint</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map((endpoint) => (
                <tr key={endpoint.id}>
                  <td><span className={`api-docs-method api-docs-method-${endpoint.method.toLowerCase()}`}>{endpoint.method}</span></td>
                  <td><a href={`#${endpoint.id}`}><code>{endpoint.path}</code></a></td>
                  <td>{endpoint.referenceDescription}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="api-docs-bulk-section" id="bulk-download-template">
        <NumberedSectionHeading
          number="05"
          title="Download Template"
          subtitle="Always start from the official Excel file"
        />
        <EndpointCard endpoint={endpointById["bulk-template"]} />
      </section>

      <section className="api-docs-bulk-section" id="bulk-upload-beneficiaries">
        <NumberedSectionHeading
          number="06"
          title="Upload Beneficiaries"
          subtitle="Import beneficiary records from a file"
        />
        <EndpointCard endpoint={endpointById["bulk-upload"]} />
        <p className="api-docs-note">{doc.notes.upload[0]}</p>
      </section>

      <section className="api-docs-bulk-section" id="bulk-get-beneficiary-list">
        <NumberedSectionHeading
          number="07"
          title="Get Beneficiary List"
          subtitle="Fetch uploaded records and their IDs"
        />
        <EndpointCard endpoint={endpointById["bulk-list"]} />
        <BulkErrorTable title="Beneficiary list error responses" errors={listErrors} />
      </section>

      <section className="api-docs-bulk-section" id="bulk-process-payout">
        <NumberedSectionHeading
          number="08"
          title="Process Bulk Payout"
          subtitle="Initiate payouts for the selected beneficiary records"
        />
        <EndpointCard endpoint={endpointById["bulk-process"]} />
        <h3>Business rules</h3>
        <ul className="api-docs-bulk-list">
          {doc.notes.process.map((note) => <li key={note}>{note}</li>)}
        </ul>
        <p className="api-docs-security-note">{doc.notes.processWarning}</p>
        <BulkErrorTable title="Process payout error responses" errors={processErrors} />
        <div className="api-docs-bulk-errors">
          <h3>Per-payout outcomes inside results (HTTP 200)</h3>
          <div className="api-docs-table-scroll">
            <table className="api-docs-bulk-status-table">
              <thead>
                <tr>
                  <th scope="col">Case</th>
                  <th scope="col">Returned</th>
                </tr>
              </thead>
              <tbody>
                {doc.outcomes.map(([caseName, returned]) => (
                  <tr key={caseName}>
                    <td>{caseName}</td>
                    <td>{returned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="api-docs-bulk-section" id="bulk-statuses">
        <NumberedSectionHeading
          number="09"
          title="Statuses & Reconciliation"
          subtitle="Understand every outcome and retry safely"
        />
        <div className="api-docs-table-scroll">
          <table className="api-docs-bulk-status-table">
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Meaning</th>
              </tr>
            </thead>
            <tbody>
              {doc.statuses.map(([status, meaning]) => (
                <tr key={status}>
                  <td><code>{status}</code></td>
                  <td>{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3>Reconciliation notes</h3>
        <ul className="api-docs-bulk-list">
          {doc.notes.reconciliation.map((note) => <li key={note}>{note}</li>)}
        </ul>
      </section>

      <section className="api-docs-bulk-section" id="bulk-delete-beneficiaries">
        <NumberedSectionHeading
          number="10"
          title="Delete Beneficiaries"
          subtitle="Remove records that have not been submitted"
        />
        <EndpointCard endpoint={endpointById["bulk-clear"]} />
        <EndpointCard endpoint={endpointById["bulk-delete"]} />
        <p className="api-docs-security-note">
          Submitted, processed or otherwise ineligible records cannot be deleted through either endpoint. Deletion is permanent.
        </p>
      </section>
    </section>
  );
}

function PayoutSections({ doc }) {
  const endpointById = Object.fromEntries(doc.endpoints.map((endpoint) => [endpoint.id, endpoint]));

  return (
    <section className="api-docs-document api-docs-payout-document">
      <div className="api-docs-breadcrumb">
        API Reference <span>/</span> {doc.label}
      </div>
      <div className="api-docs-doc-heading">
        <div>
          <h1>{doc.title}</h1>
          <p className="api-docs-lead">{doc.description}</p>
        </div>
        <span className="api-docs-document-meta">
          Version {doc.version} · {doc.environment} · Updated {doc.lastUpdated}
        </span>
      </div>

      <section className="api-docs-bulk-section" id="payout-introduction">
        <NumberedSectionHeading
          number="01"
          title="Introduction"
          subtitle="Send, track and reconcile bank payouts from your application"
        />
        <p>{doc.intro}</p>
        <div className="api-docs-features">
          {doc.features.map(([title, description], index) => (
            <div className="api-docs-feature" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
          ))}
        </div>
        <div className="api-docs-base-url">
          <div>
            <span>BASE URL</span>
            <code>{baseUrl}</code>
          </div>
          <span className="api-docs-json-badge">REST · JSON</span>
        </div>
      </section>

      <section className="api-docs-bulk-section" id="payout-authentication">
        <NumberedSectionHeading
          number="02"
          title="Authentication"
          subtitle="Authenticate requests using your Spay-issued token"
        />
        <p>{doc.auth}</p>
        <CodePanel title="Request headers" value={doc.authExample} />
        <p className="api-docs-security-note">{doc.warning}</p>
      </section>

      <section className="api-docs-bulk-section api-docs-flow" id="payout-integration-flow">
        <NumberedSectionHeading
          number="03"
          title="Integration Flow"
          subtitle={doc.flow.description}
        />
        <ol>
          {doc.flow.steps.map(([title, detail], index) => (
            <li key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{title}</strong>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
        <p className="api-docs-note">{doc.notes[0]}</p>
      </section>

      <section className="api-docs-bulk-section" id="payout-endpoint-reference">
        <NumberedSectionHeading
          number="04"
          title="Endpoint Reference"
          subtitle="Three REST endpoints for creating, checking and funding payouts"
        />
        <div className="api-docs-bulk-endpoint-table api-docs-table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Method</th>
                <th scope="col">Endpoint</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {doc.endpoints.map((endpoint) => (
                <tr key={endpoint.id}>
                  <td>
                    <span className={`api-docs-method api-docs-method-${endpoint.method.toLowerCase()}`}>
                      {endpoint.method}
                    </span>
                  </td>
                  <td>
                    <a href={`#${endpoint.id}`}><code>{endpoint.path}</code></a>
                  </td>
                  <td>{endpoint.referenceDescription}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="api-docs-bulk-section" id="payout-create-request">
        <NumberedSectionHeading
          number="05"
          title="Create Payout Request"
          subtitle="Initiate a bank transfer to your beneficiary"
        />
        <EndpointCard endpoint={endpointById["payout-request"]} />
      </section>

      <section className="api-docs-bulk-section" id="payout-check-status">
        <NumberedSectionHeading
          number="06"
          title="Check Payment Status"
          subtitle="Fetch the latest outcome using your merchant order ID"
        />
        <EndpointCard endpoint={endpointById["payout-status"]} />
      </section>

      <section className="api-docs-bulk-section" id="payout-check-balance">
        <NumberedSectionHeading
          number="07"
          title="Check Payout Balance"
          subtitle="Read your available balance in INR"
        />
        <EndpointCard endpoint={endpointById["payout-balance"]} />
      </section>

      <section className="api-docs-bulk-section" id="payout-callback-section">
        <NumberedSectionHeading
          number="08"
          title="Callback Response"
          subtitle={doc.callback.description}
        />
        <p className="api-docs-endpoint-url">
          <span>Your callback endpoint</span>
          <code>{doc.callback.url}</code>
        </p>
        <div className="api-docs-code-grid">
          <CodePanel title="Callback | Success" value={doc.callback.response} />
          <CodePanel title="Callback | Failed" value={doc.callback.failureResponse} />
        </div>
        <div className="api-docs-parameters api-docs-table-scroll">
          <h4>Callback fields</h4>
          <table>
            <thead>
              <tr>
                <th scope="col">Field</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {doc.callback.fields.map(([field, description]) => (
                <tr key={field}>
                  <td><code>{field}</code></td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="api-docs-note">{doc.callback.note}</p>
      </section>

      <section className="api-docs-bulk-section" id="payout-statuses">
        <NumberedSectionHeading
          number="09"
          title="Statuses & Reconciliation"
          subtitle="Interpret results consistently and reconcile before retrying"
        />
        <div className="api-docs-table-scroll">
          <table className="api-docs-bulk-status-table">
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Meaning</th>
              </tr>
            </thead>
            <tbody>
              {doc.statuses.map(([status, meaning]) => (
                <tr key={status}>
                  <td><code>{status}</code></td>
                  <td>{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="api-docs-bulk-errors">
          <h3>Error responses</h3>
          <div className="api-docs-table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">HTTP</th>
                  <th scope="col">Message / Meaning</th>
                  <th scope="col">Cause / Response</th>
                  <th scope="col">Endpoint</th>
                </tr>
              </thead>
              <tbody>
                {doc.errors.map(([status, message, cause, endpoint], index) => (
                  <tr key={`${status}-${index}`}>
                    <td><code>{status}</code></td>
                    <td>{message}</td>
                    <td>{cause}</td>
                    <td>{endpoint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <ul className="api-docs-bulk-list">
          {doc.notes.slice(1).map((note) => <li key={note}>{note}</li>)}
        </ul>
      </section>
    </section>
  );
}

function PayinErrorTable({ title, errors }) {
  if (!errors.length) return null;
  return (
    <div className="api-docs-bulk-errors">
      <h3>{title}</h3>
      <div className="api-docs-table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">HTTP</th>
              <th scope="col">Message</th>
              <th scope="col">Cause</th>
            </tr>
          </thead>
          <tbody>
            {errors.map(([status, message, cause], index) => (
              <tr key={`${status}-${index}`}>
                <td><code>{status}</code></td>
                <td>{message}</td>
                <td>{cause}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PayinSections({ doc }) {

  const endpointById = Object.fromEntries(doc.endpoints.map((endpoint) => [endpoint.id, endpoint]));
  const createErrors = doc.errors
    .filter(([, , , endpoint]) => endpoint === "Create payment request")
    .map(([status, message, cause]) => [status, message, cause]);
  const statusErrors = doc.errors
    .filter(([, , , endpoint]) => endpoint === "Check payment status")
    .map(([status, message, cause]) => [status, message, cause]);

  return (
    <section className="api-docs-document api-docs-payin-document">
      <div className="api-docs-breadcrumb">
        API Reference <span>/</span> {doc.label}
      </div>
      <div className="api-docs-doc-heading">
        <div>
          <h1>{doc.title}</h1>
          <p className="api-docs-lead">{doc.description}</p>
        </div>
        <span className="api-docs-document-meta">
          Version {doc.version} · {doc.environment} · Updated {doc.lastUpdated}
        </span>
      </div>

      <section className="api-docs-bulk-section" id="payin-introduction">
        <NumberedSectionHeading
          number="01"
          title="Introduction"
          subtitle="Everything you need to collect UPI payments"
        />
        <p>{doc.intro}</p>
        <div className="api-docs-features">
          {doc.features.map(([title, description], index) => (
            <div className="api-docs-feature" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
          ))}
        </div>

        <div className="api-docs-base-url">
          <div>
            <span>BASE URL</span>
            <code>{baseUrl}</code>
          </div>
          <span className="api-docs-json-badge">REST · JSON · UPI · QR STRING · CALLBACKS</span>
        </div>
        <div className="api-docs-bulk-stats">
          {doc.documentStats.map(([value, label]) => (
            <div key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <p className="api-docs-bulk-confidential">{doc.confidentiality}</p>
      </section>

      <section className="api-docs-bulk-section" id="payin-authentication">
        <NumberedSectionHeading
          number="02"
          title="Authentication"
          subtitle="Authenticate every request with your Spay token"
        />
        <p>{doc.auth}</p>
        <div className="api-docs-code-grid">
          {doc.authExamples.map(([title, value]) => (
            <CodePanel key={title} title={title} value={value} />
          ))}
        </div>
        <p className="api-docs-security-note">{doc.warning}</p>
      </section>

      <section className="api-docs-bulk-section api-docs-flow" id="payin-integration-flow">
        <NumberedSectionHeading
          number="03"
          title="Integration Flow"
          subtitle={doc.flow.description}
        />
        <ol>
          {doc.flow.steps.map(([title, detail], index) => (
            <li key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{title}</strong>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
        <p className="api-docs-note">{doc.notes[0]}</p>
      </section>

      <section className="api-docs-bulk-section" id="payin-endpoint-reference">
        <NumberedSectionHeading
          number="04"
          title="Endpoint Reference"
          subtitle="Every endpoint at a glance"
        />
        <div className="api-docs-bulk-endpoint-table api-docs-table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Method</th>
                <th scope="col">Endpoint</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {doc.endpoints.map((endpoint) => (
                <tr key={endpoint.id}>
                  <td>
                    <span className={`api-docs-method api-docs-method-${endpoint.method.toLowerCase()}`}>
                      {endpoint.method}
                    </span>
                  </td>
                  <td>
                    <a href={`#${endpoint.id}`}><code>{endpoint.path}</code></a>
                  </td>
                  <td>{endpoint.referenceDescription}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="api-docs-bulk-section" id="payin-create-request">
        <NumberedSectionHeading
          number="05"
          title="Create Payment Request"
          subtitle="Generate a UPI payment string"
        />
        <EndpointCard endpoint={endpointById["payin-request"]} />
        <PayinErrorTable title="Create payment request errors" errors={createErrors} />
      </section>

      <section className="api-docs-bulk-section" id="payin-check-status">
        <NumberedSectionHeading
          number="06"
          title="Check Payment Status"
          subtitle="Query the outcome of a payment"
        />
        <EndpointCard endpoint={endpointById["payin-status"]} />
        <PayinErrorTable title="Payment status errors" errors={statusErrors} />
      </section>
      <section className="api-docs-bulk-section" id="payin-callback-section">
        <NumberedSectionHeading
          number="07"
          title="Callback Response"
          subtitle="Notifications sent to your server"
        />
        <p>{doc.callback.description}</p>
        <p className="api-docs-endpoint-url">
          <span>Your callback endpoint</span>
          <code>{doc.callback.url}</code>
        </p>
        <div className="api-docs-code-grid">
          <CodePanel title="Callback | Success" value={doc.callback.response} />
          <CodePanel title="Callback | Failed" value={doc.callback.failureResponse} />
        </div>
        <div className="api-docs-parameters api-docs-table-scroll">
          <h4>Callback fields</h4>
          <table>
            <thead>
              <tr>
                <th scope="col">Field</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {doc.callback.fields.map(([field, description]) => (
                <tr key={field}>
                  <td><code>{field}</code></td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="api-docs-note">{doc.callback.timeoutNote}</p>
      </section>

      <section className="api-docs-bulk-section" id="payin-statuses">
        <NumberedSectionHeading
          number="08"
          title="Statuses & Reconciliation"
          subtitle="Understand every outcome"
        />
        <div className="api-docs-table-scroll">
          <table className="api-docs-bulk-status-table">
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Meaning</th>
              </tr>
            </thead>
            <tbody>
              {doc.statuses.map(([status, meaning]) => (
                <tr key={status}>
                  <td><code>{status}</code></td>
                  <td>{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="api-docs-bulk-list">
          {doc.notes.slice(1).map((note) => <li key={note}>{note}</li>)}
        </ul>
      </section>
    </section>
  );
}

function getApiSearchResults(query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return [];

  const results = [];
  const introductionText = [
    "Introduction",
    "API Reference",
    "Explore the Payin, Payout, Bulk Payout, and Gateway APIs.",
    "Base URL authentication UAT environment",
  ].join(" ").toLowerCase();

  if (introductionText.includes(normalizedQuery)) {
    results.push({
      key: "introduction",
      category: "GETTING STARTED",
      title: "Introduction",
      description: "Overview, base URL, and getting started with Spay APIs.",
      docId: "introduction",
    });
  }

  navItems.forEach(({ id, label }) => {
    const doc = apiDocs[id];
    const docText = [
      label,
      doc.title,
      doc.description,
      doc.searchTerms,
      doc.intro,
      doc.auth,
      doc.warning,
      doc.environment,
      doc.confidentiality,
      doc.version,
      doc.flow?.description,
      ...(doc.features ?? []).flat(),
      ...(doc.documentStats ?? []).flat(),
      ...(doc.flow?.steps ?? []).flat(),
      ...(doc.outcomes ?? []).flat(),
      ...(Array.isArray(doc.notes) ? doc.notes : Object.values(doc.notes ?? {}).flat()),
      ...(doc.errors ?? []).flat(),
      ...(doc.statuses ?? []).flat(),
    ].join(" ").toLowerCase();

    if (docText.includes(normalizedQuery)) {
      results.push({
        key: `doc-${id}`,
        category: "API REFERENCE",
        title: doc.title,
        description: doc.description,
        docId: id,
      });
    }

    if (id === "bulk") {

      bulkSections.forEach(([targetId, title], index) => {
        if (!title.toLowerCase().includes(normalizedQuery)) return;
          results.push({
            key: `section-${targetId}`,
            category: "BULK PAYOUT SECTIONS",
            title,
            description: `Jump to section ${index + 1} of the Bulk Payout API.`,
            docId: id,
            targetId,
          });
      });
    }

    (doc.endpoints ?? []).forEach((endpoint) => {
      const endpointText = [
        endpoint.method,
        endpoint.path,
        endpoint.referenceDescription,
        endpoint.summary,
        endpoint.request,
        endpoint.response,
        endpoint.failureResponse,
        endpoint.note,
        ...(endpoint.parameters ?? []).flat(),
      ].join(" ").toLowerCase();

      if (endpointText.includes(normalizedQuery)) {
        results.push({
          key: `endpoint-${id}-${endpoint.id}`,
          category: label.toUpperCase(),
          title: `${endpoint.method} ${endpoint.path}`,
          description: endpoint.summary,
          docId: id,
          targetId: endpoint.id,
        });
      }
    });
  });

  return results;
}

function ApiReference() {
  const [selectedDoc, setSelectedDoc] = useState("bulk");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSearchResultIndex, setActiveSearchResultIndex] = useState(0);
  const [pendingSearchTarget, setPendingSearchTarget] = useState(null);
  const searchInputRef = useRef(null);

  const searchResults = getApiSearchResults(search);
  const groupedSearchResults = searchResults.reduce((groups, result) => {
    if (!groups[result.category]) groups[result.category] = [];
    groups[result.category].push(result);
    return groups;
  }, {});
  const activeSearchResult = searchResults[activeSearchResultIndex];

  const matchingItems = navItems.filter(({ id, label }) => {
    const doc = apiDocs[id];
    const searchableText = [
      label,
      doc.title,
      doc.description,
      doc.searchTerms,
      ...(doc.endpoints ?? []).flatMap((endpoint) => [
        endpoint.path,
        endpoint.referenceDescription,
        endpoint.method,
        endpoint.summary,
      ]),
    ].join(" ").toLowerCase();
    return searchableText.includes(search.trim().toLowerCase());
  });
  const doc = apiDocs[selectedDoc];

  const selectDoc = (id) => {
    setPendingSearchTarget(null);
    setSelectedDoc(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearch("");
    setActiveSearchResultIndex(0);
  };

  const selectSearchResult = (result) => {
    setSelectedDoc(result.docId);
    setPendingSearchTarget(
      result.targetId ? { docId: result.docId, targetId: result.targetId } : null,
    );
    setSearchOpen(false);
    setSearch("");
    setActiveSearchResultIndex(0);

    if (!result.targetId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
      return;
    }
    if (event.key === "ArrowDown" && searchResults.length > 0) {
      event.preventDefault();
      setActiveSearchResultIndex((index) => (index + 1) % searchResults.length);
      return;
    }
    if (event.key === "ArrowUp" && searchResults.length > 0) {
      event.preventDefault();
      setActiveSearchResultIndex((index) =>
        (index - 1 + searchResults.length) % searchResults.length,
      );
      return;
    }
    if (event.key === "Enter" && activeSearchResult) {
      event.preventDefault();
      selectSearchResult(activeSearchResult);
    }
  };

  useEffect(() => {
    if (!searchOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frameId = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(frameId);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (!pendingSearchTarget || pendingSearchTarget.docId !== selectedDoc) return undefined;

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(pendingSearchTarget.targetId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      setPendingSearchTarget(null);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [pendingSearchTarget, selectedDoc]);

  return (
    <div className="api-docs-page">
      <Helmet>
        <title>API Reference | Spay Fintech</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Browse Spay's Payin, Payout, Bulk Payout, and Gateway API documentation."
        />
      </Helmet>

      <a className="api-docs-skip-link" href="#api-docs-main">
        Skip to main content
      </a>
      <header className="api-docs-topbar">
        <div className="api-docs-topbar-inner">
          <button
            type="button"
            className="api-docs-brand"
            onClick={() => selectDoc("introduction")}
            aria-label="Spay API documentation home"
          >
            <img src={spayLogo} alt="Spay" className="api-docs-brand-logo" />
            <span className="api-docs-brand-label">API docs</span>
          </button>
          <button
            type="button"
            className="api-docs-search api-docs-header-search api-docs-search-trigger"
            onClick={() => setSearchOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            aria-label="Search API documentation"
          >
            <Search size={16} aria-hidden="true" />
            <span>Search API documentation</span>
          </button>
        </div>
      </header>

      {searchOpen && (
        <div
          className="api-docs-search-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeSearch();
          }}
        >
          <section
            className="api-docs-search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search API documentation"
          >
            <div className="api-docs-search-dialog-bar">
              <Search size={19} aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                placeholder="Search API documentation..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveSearchResultIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
                aria-label="Search API documentation"
                aria-controls="api-docs-search-results"
                aria-activedescendant={
                  activeSearchResult
                    ? `api-docs-search-result-${activeSearchResult.key}`
                    : undefined
                }
              />
              {search && (
                <button
                  type="button"
                  className="api-docs-search-clear"
                  onClick={() => {
                    setSearch("");
                    setActiveSearchResultIndex(0);
                    searchInputRef.current?.focus();
                  }}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                className="api-docs-search-close"
                onClick={closeSearch}
                aria-label="Close search"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <div
              className="api-docs-search-results"
              id="api-docs-search-results"
              role="listbox"
              aria-label="Search results"
            >
              {!search.trim() ? (
                <p className="api-docs-search-hint">
                  Search API names, endpoints, parameters, and documentation.
                </p>
              ) : searchResults.length === 0 ? (
                <p className="api-docs-search-empty">
                  No results found for “{search.trim()}”.
                </p>
              ) : (
                Object.entries(groupedSearchResults).map(([category, results]) => (
                  <section className="api-docs-search-group" key={category}>
                    <h2>{category}</h2>
                    {results.map((result) => {
                      const resultIndex = searchResults.findIndex(
                        ({ key }) => key === result.key,
                      );
                      return (
                        <button
                          type="button"
                          className={`api-docs-search-result ${resultIndex === activeSearchResultIndex ? "is-active" : ""
                            }`}
                          id={`api-docs-search-result-${result.key}`}
                          role="option"
                          aria-selected={resultIndex === activeSearchResultIndex}
                          key={result.key}
                          onMouseEnter={() => setActiveSearchResultIndex(resultIndex)}
                          onClick={() => selectSearchResult(result)}
                        >
                          <span className="api-docs-search-result-icon" aria-hidden="true">
                            {result.targetId ? <Hash size={17} /> : <Code2 size={17} />}
                          </span>
                          <span className="api-docs-search-result-copy">
                            <strong>{result.title}</strong>
                            <small>{result.description}</small>
                          </span>
                          <span className="api-docs-search-result-enter" aria-hidden="true">
                            ↵
                          </span>
                        </button>
                      );
                    })}
                  </section>
                ))
              )}
            </div>

            <footer className="api-docs-search-footer">
              <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
              <span><kbd>Enter</kbd> Select</span>
              <span><kbd>Esc</kbd> Close</span>
              <span className="api-docs-search-footer-brand">Spay API docs</span>
            </footer>
          </section>
        </div>
      )}

      <div className="api-docs-layout">
        <aside className="api-docs-sidebar" aria-label="API documentation">
          <p className="api-docs-nav-heading">GETTING STARTED</p>
          <button
            type="button"
            className={`api-docs-nav-link ${selectedDoc === "introduction" ? "is-active" : ""}`}
            onClick={() => selectDoc("introduction")}
            aria-current={selectedDoc === "introduction" ? "page" : undefined}
          >
            Introduction
          </button>

          <p className="api-docs-nav-heading api-docs-nav-heading-products">PRODUCTS</p>
          <nav className="api-docs-product-nav">
            {matchingItems.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`api-docs-nav-link ${selectedDoc === item.id ? "is-active" : ""}`}
                onClick={() => selectDoc(item.id)}
                aria-current={selectedDoc === item.id ? "page" : undefined}
              >
                {item.label}
              </button>
            ))}
            {matchingItems.length === 0 && (
              <p className="api-docs-empty-search">No APIs found.</p>
            )}
          </nav>
        </aside>

        <article className="api-docs-content" id="api-docs-main">
          {selectedDoc === "introduction" ? (
            <section className="api-docs-intro">
              <div className="api-docs-breadcrumb">Developers <span>/</span> API Reference</div>
              <h1>Introduction</h1>
              <p className="api-docs-lead">
                Explore the Payin, Payout, Bulk Payout, and Gateway APIs. Browse
                endpoints, review request and response examples, and start integrating.
              </p>

              <h2 className="api-docs-section-title">Choose an API</h2>
              <div className="api-docs-api-cards">
                {navItems.map(({ id }) => (
                  <button
                    type="button"
                    className="api-docs-api-card"
                    key={id}
                    onClick={() => selectDoc(id)}
                  >
                    <span className="api-docs-card-mark">&lt;/&gt;</span>
                    <span className="api-docs-card-title">{apiDocs[id].title}</span>
                    <span className="api-docs-card-description">{apiDocs[id].description}</span>
                    <span className="api-docs-card-link">Explore endpoints <span>→</span></span>
                  </button>
                ))}
              </div>

              <section className="api-docs-overview-section" id="authentication">
                <p className="api-docs-eyebrow">BEFORE YOU BEGIN</p>
                <h2>Keep your credentials secure</h2>
                <p>
                  Tokens are confidential credentials. Make API calls from your
                  server over HTTPS; never put tokens in frontend code, browser
                  storage, or a mobile application.
                </p>
              </section>
            </section>
          ) : selectedDoc === "bulk" ? (
            <BulkPayoutSections doc={doc} />
          ) : selectedDoc === "payout" ? (
            <PayoutSections doc={doc} />
          ) : selectedDoc === "payin" ? (
            <PayinSections doc={doc} />
          ) : (
            <section className="api-docs-document">
              <div className="api-docs-breadcrumb">
                API Reference <span>/</span> {doc.label}
              </div>
              <div className="api-docs-doc-heading">
                <div>
                  <h1>{doc.title}</h1>
                  <p className="api-docs-lead">{doc.intro}</p>
                </div>
              </div>

              <div className="api-docs-features">
                {doc.features.map(([title, description], index) => (
                  <div className="api-docs-feature" key={title}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{title}</strong>
                    <p>{description}</p>
                  </div>
                ))}
              </div>

              <div className="api-docs-base-url">
                <div>
                  <span>BASE URL</span>
                  <code>{baseUrl}</code>
                </div>
                <span className="api-docs-json-badge">REST · JSON</span>
              </div>

              <section className="api-docs-auth-section" id="authentication">
                <p className="api-docs-eyebrow">AUTHENTICATION</p>
                <h2>Authenticate every request</h2>
                <p>{doc.auth}</p>
                <CodePanel title="Request headers" value={doc.authExample} />
                <p className="api-docs-security-note">{doc.warning}</p>
              </section>

              <section className="api-docs-flow" id="integration-flow">
                <p className="api-docs-eyebrow">INTEGRATION FLOW</p>
                <h2>Integration Flow</h2>
                <p>{doc.flow.description}</p>
                <ol>
                  {doc.flow.steps.map(([title, detail], index) => (
                    <li key={title}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <strong>{title}</strong>
                      <p>{detail}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="api-docs-endpoints-section" id="endpoints">
                <div className="api-docs-section-heading">
                  <div>
                    <p className="api-docs-eyebrow">REFERENCE</p>
                    <h2>Endpoint Reference</h2>
                  </div>
                  <span>{doc.endpoints.length} endpoints</span>
                </div>
                {doc.endpoints.map((endpoint) => (
                  <EndpointCard key={endpoint.id} endpoint={endpoint} />
                ))}
              </section>

              {doc.callback && (
                <section className="api-docs-callback" id={doc.callback.id}>
                  <p className="api-docs-eyebrow">CALLBACK RESPONSE</p>
                  <h2>{doc.callback.title}</h2>
                  <p>{doc.callback.description}</p>
                  <p className="api-docs-endpoint-url">
                    <span>Your callback endpoint</span>
                    <code>{doc.callback.url}</code>
                  </p>
                  <div className="api-docs-code-grid">
                    <CodePanel title="Callback | Success" value={doc.callback.response} />
                    {doc.callback.failureResponse && (
                      <CodePanel title="Callback | Failed" value={doc.callback.failureResponse} />
                    )}
                  </div>
                  <p className="api-docs-note">{doc.callback.note}</p>
                </section>
              )}

              <section className="api-docs-errors" id="errors">
                <p className="api-docs-eyebrow">TROUBLESHOOTING</p>
                <h2>Error responses</h2>
                <div className="api-docs-table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">HTTP</th>
                        <th scope="col">Message / Meaning</th>
                        <th scope="col">Cause / Response</th>
                        <th scope="col">Endpoint</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doc.errors.map(([status, message, cause, endpoint], index) => (
                        <tr key={`${status}-${index}`}>
                          <td><code>{status}</code></td>
                          <td>{message}</td>
                          <td>{cause}</td>
                          <td>{endpoint}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="api-docs-statuses" id="statuses">
                <p className="api-docs-eyebrow">OUTCOMES</p>
                <h2>Statuses &amp; Reconciliation</h2>
                <div className="api-docs-table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Status</th>
                        <th scope="col">Meaning</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doc.statuses.map(([status, meaning]) => (
                        <tr key={status}>
                          <td><code>{status}</code></td>
                          <td>{meaning}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul>
                  {doc.notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
              </section>
            </section>
          )}
        </article>

        <aside className="api-docs-toc" aria-label="On this page">
          <p>ON THIS PAGE</p>
          {selectedDoc === "introduction" ? (
            <a href="#authentication">Security</a>
          ) : selectedDoc === "bulk" ? (
            bulkSections.map(([id, label]) => (
              <a href={`#${id}`} key={id}>{label}</a>
            ))
          ) : selectedDoc === "payout" ? (
            payoutSections.map(([id, label]) => (
              <a href={`#${id}`} key={id}>{label}</a>
            ))
          ) : selectedDoc === "payin" ? (
            payinSections.map(([id, label]) => (
              <a href={`#${id}`} key={id}>{label}</a>
            ))
          ) : (
            <>
              <a href="#authentication">Authentication</a>
              <a href="#integration-flow">Integration Flow</a>
              <a href="#endpoints">Endpoints</a>
              {doc.endpoints.map((endpoint) => (
                <a className="api-docs-toc-endpoint" href={`#${endpoint.id}`} key={endpoint.id}>
                  {endpoint.method} {endpoint.path}
                </a>
              ))}
              {doc.callback && <a href={`#${doc.callback.id}`}>Callbacks</a>}
              <a href="#errors">Errors</a>
              <a href="#statuses">Statuses &amp; Reconciliation</a>
            </>
          )}
        </aside>
      </div>

      <footer className="api-docs-footer">
        <span>© 2026 Spay Fintech Pvt Ltd.</span>
        <span>API Reference · v1.0</span>
      </footer>
    </div>
  );
}

export default ApiReference;
