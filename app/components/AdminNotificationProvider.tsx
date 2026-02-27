"use client";
import { useEffect, useState, useRef } from "react";
import { toast } from "react-hot-toast";
import { Bell } from "lucide-react";

export default function AdminNotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    setupNotifications();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const setupNotifications = async () => {
    // Request browser notification permission
    if ("Notification" in window && Notification.permission === "default") {
      try {
        const permission = await Notification.requestPermission();
        setNotificationEnabled(permission === "granted");
        if (permission === "granted") {
          toast.success("Notifications enabled!");
        }
      } catch (error) {
        console.error("Error requesting notification permission:", error);
      }
    } else if ("Notification" in window) {
      setNotificationEnabled(Notification.permission === "granted");
    }

    // Subscribe to order notifications via SSE
    try {
      const eventSource = new EventSource(
        "/api/notifications/orders/subscribe",
      );
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        console.log("Connected to notification service");
      };

      eventSource.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          handleNotificationMessage(message);
        } catch (error) {
          console.error("Error parsing notification:", error);
        }
      };

      eventSource.onerror = () => {
        console.warn("Notification connection error");
        eventSource.close();
        // Try to reconnect after 5 seconds
        setTimeout(setupNotifications, 5000);
      };
    } catch (error) {
      console.error("Error setting up notifications:", error);
    }
  };

  const handleNotificationMessage = (message: any) => {
    if (message.type === "NEW_ORDER") {
      const orderData = message.data;

      // Show browser notification
      if (Notification.permission === "granted" && "Notification" in window) {
        new Notification("🎉 New Order!", {
          body: `Order #${orderData.orderNumber}: ${orderData.customerName} - Rs.${orderData.totalAmount}`,
          icon: "/riden-icon.png",
          tag: orderData.orderId,
          requireInteraction: false,
        });
      }

      // Also show toast notification
      toast.custom(
        (t) => (
          <div
            className={`${
              t.visible ? "animate-enter" : "animate-leave"
            } pointer-events-auto flex items-center gap-3 w-full max-w-md bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-xl shadow-lg border border-green-500/50 backdrop-blur-sm`}
          >
            <Bell className="w-5 h-5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-bold">New Order: #{orderData.orderNumber}</p>
              <p className="text-sm opacity-90">
                {orderData.customerName} - Rs.{orderData.totalAmount}
              </p>
            </div>
          </div>
        ),
        { duration: 5000, position: "top-right" },
      );
    }
  };

  return <>{children}</>;
}
