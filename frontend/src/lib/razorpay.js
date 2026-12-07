const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

export const loadRazorpayScript = () =>
  new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("Razorpay is only available in the browser"));
    if (window.Razorpay) return resolve(true);

    const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => reject(new Error("Could not load Razorpay")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error("Could not load Razorpay. Check your connection."));
    document.body.appendChild(script);
  });

export const openRazorpayCheckout = ({ keyId, razorpayOrderId, amount, name, description, prefill, onSuccess, onDismiss }) => {
  const options = {
    key: keyId,
    amount,
    currency: "INR",
    name: "PlayNest",
    description,
    order_id: razorpayOrderId,
    image: "/favicon.svg",
    prefill: {
      name: prefill?.name || "",
      email: prefill?.email || "",
      contact: prefill?.contact || "",
    },
    notes: { source: "PlayNest storefront" },
    theme: { color: "#0A1728" },
    modal: {
      ondismiss: () => onDismiss?.(),
    },
    handler: (response) => onSuccess?.(response),
  };

  const instance = new window.Razorpay(options);
  instance.on("payment.failed", (response) => {
    onDismiss?.(response?.error?.description || "Payment failed");
  });
  instance.open();
  return instance;
};
