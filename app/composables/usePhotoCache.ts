const CACHE_NAME = 'photos';
const PARALLEL_DOWNLOADS = 6;

const total = ref(0);
const cached = ref(0);
const isLoading = ref(false);
const hasFailed = ref(false);

/** Keeps every ticket photo on the device so that the installed app works without a network. */
export function usePhotoCache () {
  const { tickets, photoUrl } = useContent();
  const urls = tickets.filter(ticket => ticket.photoHeight).map(ticket => photoUrl(ticket.number));

  const isSupported = 'caches' in window;
  const isComplete = computed(() => total.value > 0 && cached.value === total.value);

  async function findMissing () {
    const cache = await caches.open(CACHE_NAME);
    const stored = new Set((await cache.keys()).map(request => new URL(request.url).pathname));
    const missing = urls.filter(url => !stored.has(url));

    total.value = urls.length;
    cached.value = urls.length - missing.length;

    return missing;
  }

  async function refresh () {
    if (!isSupported) {
      return;
    }

    try {
      await findMissing();
    } catch {
      hasFailed.value = true;
    }
  }

  async function download () {
    if (!isSupported || isLoading.value) {
      return;
    }

    isLoading.value = true;
    hasFailed.value = false;

    try {
      const queue = await findMissing();
      const cache = await caches.open(CACHE_NAME);
      const worker = async () => {
        for (let url = queue.pop(); url; url = queue.pop()) {
          await cache.add(url);
          cached.value++;
        }
      };

      await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, worker));
    } catch {
      hasFailed.value = true;
    } finally {
      isLoading.value = false;
    }
  }

  return { total, cached, isLoading, hasFailed, isSupported, isComplete, refresh, download };
}
