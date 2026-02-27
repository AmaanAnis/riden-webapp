import AdminNotificationProvider from "@/app/components/AdminNotificationProvider";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminNotificationProvider>
      {children}
    </AdminNotificationProvider>
  );
}
