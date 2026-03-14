import api from "./api";
import { getQueueItems, removeQueueItem } from "./offlineQueue";

const actionRouteMap = {
  create_visit: { method: "post", url: "/visits" },
  add_patient: { method: "post", url: "/patients" },
  update_inventory: { method: "post", url: "/inventory" },
  update_location: { method: "post", url: "/units/location" }
};

export const syncQueue = async () => {
  if (!navigator.onLine) {
    return { synced: 0, failed: 0 };
  }

  const queue = await getQueueItems();
  let synced = 0;
  let failed = 0;

  for (const item of queue) {
    const route = actionRouteMap[item.action];

    if (!route) {
      failed += 1;
      continue;
    }

    try {
      await api({
        method: route.method,
        url: route.url,
        data: item.payload
      });

      await removeQueueItem(item.id);
      synced += 1;
    } catch (_error) {
      failed += 1;
    }
  }

  return { synced, failed };
};

let intervalRef;

export const startSyncWorker = (onSync) => {
  if (intervalRef) {
    clearInterval(intervalRef);
  }

  intervalRef = setInterval(async () => {
    const result = await syncQueue();
    if (onSync) {
      onSync(result);
    }
  }, 30000);
};

export const stopSyncWorker = () => {
  if (intervalRef) {
    clearInterval(intervalRef);
    intervalRef = null;
  }
};
