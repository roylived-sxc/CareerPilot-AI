/** Serialize writes and coalesce pending snapshots; an older write never wins. */
export function createSaveQueue<T>(
  write: (data: T) => Promise<void>,
  status: (state: "saving" | "saved" | "error") => void,
) {
  let pending: { data: T } | undefined;
  let running = false;
  async function drain() {
    if (running) return;
    running = true;
    while (pending) {
      const next = pending;
      pending = undefined;
      try {
        await write(next.data);
        if (!pending) status("saved");
      } catch {
        if (!pending) status("error");
      }
    }
    running = false;
  }
  return (data: T) => {
    pending = { data };
    status("saving");
    void drain();
  };
}
