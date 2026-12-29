import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { createRoot } from 'react-dom/client';
import { Toast } from '../components/overlays/toast/toast.js';

function createQueue(render: (items: readonly string[]) => void) {
  let items: string[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  function update(next: string[]) {
    items = next;
    render(items);
    schedule();
  }
  function schedule() {
    if (items.length && !timer) {
      timer = setTimeout(() => {
        timer = undefined;
        update(items.slice(0, -1));
      }, 3000);
    }
  }
  return {
    push(message: string) {
      update([message, ...items.slice(0, 2)]);
    },
    resume: schedule,
    pause() {
      clearTimeout(timer);
      timer = undefined;
    },
  };
}

function Messages({ items }: { items: readonly string[] }) {
  return (
    <Toast.Root>
      {items.map((message, index) => (
        <Toast.Item key={index}>{message}</Toast.Item>
      ))}
    </Toast.Root>
  );
}

let globalQueue: ReturnType<typeof createQueue> | undefined;

export function toast(message: string) {
  if (!globalQueue) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    globalQueue = createQueue((items) => {
      if (items.length) root.render(<Messages items={items} />);
      else {
        globalQueue = undefined;
        root.unmount();
        container.remove();
      }
    });
  }
  globalQueue.push(message);
}

const ToastContext = createContext(toast);

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<readonly string[]>([]);
  const [queue] = useState(() => createQueue(setItems));
  useEffect(() => {
    queue.resume();
    return queue.pause;
  }, [queue]);
  return (
    <ToastContext value={queue.push}>
      {children}
      <Messages items={items} />
    </ToastContext>
  );
}
