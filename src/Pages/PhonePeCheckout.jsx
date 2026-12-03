import { useEffect, useRef, useState } from "react";

const CHECKOUT_JS = "https://mercury.phonepe.com/web/bundle/checkout.js";
const STATUS_API = "https://uatfintech.spay.live/api/phonepe/payin/status/";
const POLL_MS = 3000; // har 3 sec status check
const MAX_POLL_MS = 20 * 60e3; // 20 min (order expiry) ke baad band

function readHash() {
  const p = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const orderId = p.get("merchantOrderId") || "";
  const key = "pp_return_" + orderId;
  let returnUrl = p.get("returnUrl") || "";
  // REDIRECT mode me callback se wapas aate waqt returnUrl hash me nahi hota -> sessionStorage
  try {
    if (returnUrl) sessionStorage.setItem(key, returnUrl);
    else returnUrl = sessionStorage.getItem(key) || "";
  } catch (e) {
    /* storage blocked */
  }
  return {
    tokenUrl: p.get("redirectUrl") || "",
    orderId,
    returnUrl,
    mode:
      (p.get("mode") || "IFRAME").toUpperCase() === "REDIRECT"
        ? "REDIRECT"
        : "IFRAME",
  };
}

function loadScript() {
  return new Promise((resolve, reject) => {
    if (window.PhonePeCheckout) return resolve();
    const s = document.createElement("script");
    s.src = CHECKOUT_JS;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("PhonePe script load failed"));
    document.body.appendChild(s);
  });
}

export default function PhonePeCheckout() {
  const [{ tokenUrl, orderId, returnUrl, mode }] = useState(readHash);
  // status: opening | paying | checking | SUCCESS | FAILED | PENDING | error
  const [status, setStatus] = useState("opening");
  const [msg, setMsg] = useState("");
  const doneRef = useRef(false);
  const timerRef = useRef(null);
  const startRef = useRef(Date.now());

  const finish = (finalStatus) => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearTimeout(timerRef.current);
    try {
      window.PhonePeCheckout?.closePage?.();
    } catch (e) {
      /* ignore */
    }
    setStatus(finalStatus);

    setTimeout(() => {
      if (returnUrl) {
        const sep = returnUrl.includes("?") ? "&" : "?";
        window.location.href = `${returnUrl}${sep}status=${finalStatus.toLowerCase()}&orderid=${encodeURIComponent(orderId)}`;
      } else {
        window.close(); // agar script ne tab khola tha to band ho jayega
      }
    }, 2500);
  };

  const checkStatus = async () => {
    if (doneRef.current) return;
    try {
      const res = await fetch(STATUS_API + encodeURIComponent(orderId), {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      const st = json?.payment_status;
      if (st === "SUCCESS" || st === "FAILED") return finish(st);
    } catch (e) {
      /* network error -> agli baar try */
    }
    if (Date.now() - startRef.current > MAX_POLL_MS) {
      clearTimeout(timerRef.current);
      setStatus("PENDING");
      return;
    }
    timerRef.current = setTimeout(checkStatus, POLL_MS);
  };

  useEffect(() => {
    if (!tokenUrl || !orderId) {
      setStatus("error");
      setMsg("Invalid payment link.");
      return;
    }

    // Page khulte hi background polling -> callback miss ho tab bhi status aa jayega
    timerRef.current = setTimeout(checkStatus, POLL_MS);

    // /phonepe/callback page (iframe ke andar) se message aaye to turant check
    const onMsg = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === "PHONEPE_CALLBACK") {
        setStatus((s) => (doneRef.current ? s : "checking"));
        clearTimeout(timerRef.current);
        checkStatus();
      }
    };
    window.addEventListener("message", onMsg);

    // REDIRECT mode me /phonepe/callback se wapas aaye -> popup dobara nahi, sirf status check
    if (tokenUrl === "callback") {
      setStatus("checking");
      clearTimeout(timerRef.current);
      checkStatus();
      return () => {
        clearTimeout(timerRef.current);
        window.removeEventListener("message", onMsg);
      };
    }

    loadScript()
      .then(() => {
        if (!window.PhonePeCheckout?.transact)
          throw new Error("PhonePe checkout not available");
        setStatus("paying");
        window.PhonePeCheckout.transact({
          tokenUrl,
          type: mode,
          callback: (response) => {
            // USER_CANCEL ya CONCLUDED -> dono me server se final status lo
            if (doneRef.current) return;
            setStatus("checking");
            clearTimeout(timerRef.current);
            checkStatus();
          },
        });
      })
      .catch((err) => {
        setStatus("error");
        setMsg(err.message);
      });

    return () => {
      clearTimeout(timerRef.current);
      window.removeEventListener("message", onMsg);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const box = {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    fontFamily: "system-ui, sans-serif",
    textAlign: "center",
    padding: 16,
  };

  return (
    <div style={box}>
      {status === "opening" && <p>Opening PhonePe…</p>}
      {status === "paying" && (
        <p>Complete the payment in the PhonePe window.</p>
      )}
      {status === "checking" && <p>Confirming payment…</p>}
      {status === "SUCCESS" && (
        <>
          <h2 style={{ color: "#15803d", margin: 0 }}>Payment Successful</h2>
          <p>Order: {orderId}</p>
          <p>{returnUrl ? "Redirecting…" : "You can close this tab."}</p>
        </>
      )}
      {status === "FAILED" && (
        <>
          <h2 style={{ color: "#b91c1c", margin: 0 }}>Payment Failed</h2>
          <p>Order: {orderId}</p>
          <p>{returnUrl ? "Redirecting…" : "You can close this tab."}</p>
        </>
      )}
      {status === "PENDING" && (
        <>
          <h2 style={{ margin: 0 }}>Payment Pending</h2>
          <p>
            Order: {orderId}. Status will update shortly. You can close this
            tab.
          </p>
        </>
      )}
      {status === "error" && <p style={{ color: "#b91c1c" }}>{msg}</p>}
    </div>
  );
}
