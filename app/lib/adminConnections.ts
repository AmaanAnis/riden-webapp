// In-memory store for active admin connections
// Each connection has a unique ID and can receive order notifications

interface AdminConnection {
  id: string;
  controller: ReadableStreamDefaultController<any>;
}

const adminConnections = new Map<string, AdminConnection>();

export function registerAdminConnection(
  id: string,
  controller: ReadableStreamDefaultController<any>,
) {
  adminConnections.set(id, { id, controller });
}

export function unregisterAdminConnection(id: string) {
  adminConnections.delete(id);
}

export function broadcastOrderNotification(orderData: any) {
  const notification = {
    type: "NEW_ORDER",
    data: orderData,
    timestamp: new Date().toISOString(),
  };

  const deadConnections: string[] = [];

  adminConnections.forEach((connection, id) => {
    try {
      connection.controller.enqueue(
        `data: ${JSON.stringify(notification)}\n\n`,
      );
    } catch (error) {
      console.error(`Error sending notification to admin ${id}:`, error);
      deadConnections.push(id);
    }
  });

  // Clean up dead connections
  deadConnections.forEach((id) => {
    adminConnections.delete(id);
  });
}

export function getActiveAdminCount() {
  return adminConnections.size;
}
