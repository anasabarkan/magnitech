"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";

export default function OrderConfirmation() {
  const t = useT();
  const [reference, setReference] = useState("");
  const [notificationFailed, setNotificationFailed] = useState(false);
  useEffect(() => {
    setReference(sessionStorage.getItem("magnitech-order-reference") || "");
    setNotificationFailed(sessionStorage.getItem("magnitech-order-notification-sent") === "false");
    sessionStorage.removeItem("magnitech-order-reference");
    sessionStorage.removeItem("magnitech-order-status");
    sessionStorage.removeItem("magnitech-order-notification-sent");
  }, []);
  return <main className="page-wrap simple-page order-confirmation">
    <p className="overline">{t("ORDER REQUEST RECEIVED")}</p>
    <h1>{t("Thank you")}<span className="title-period">.</span></h1>
    {reference && <p className="order-reference">{t("Reference {reference}", { reference })}</p>}
    <p>{t("Your order request has been saved. We will review availability and contact you to confirm the order and arrange payment.")}</p>
    {notificationFailed && <p className="notice" role="status">{t("Your request is saved, but the store email notification could not be sent. Please contact MAGNITECH and share your order reference.")}</p>}
    <p className="payment-status">{t("Payment status:")} <strong>{t("not paid")}</strong>. {t("No payment has been taken.")}</p>
    <Link className="button dark-button" href="/shop">{t("Continue exploring")} <span>↗</span></Link>
  </main>;
}
