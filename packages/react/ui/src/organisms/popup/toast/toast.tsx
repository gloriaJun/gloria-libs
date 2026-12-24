import { useEffect, useState } from 'react';

import '../../../styles/tailwind.css';

export interface IToastContentProps {
  id: string;
  message: string;
}

export interface IToastProps {
  toastList: Array<IToastContentProps>;
  duration?: number;
  removeToast: (id: string) => void;
}

export default function Toast({
  toastList,
  duration,
  removeToast,
}: IToastProps) {
  const [list, setList] = useState<Array<IToastContentProps>>([]);

  useEffect(() => {
    setList(toastList);
  }, [toastList]);

  useEffect(() => {
    const interval = setInterval(() => {
      const length = list.length;

      if (length > 0) {
        removeToast(toastList[length - 1].id);
      }
    }, duration);

    return () => {
      clearInterval(interval);
    };
  }, [duration, list, removeToast, toastList]);

  return (
    <div id="toast-container" className="fixed z-50 w-4/5 bottom-0 mb-3">
      {list.map((item) => (
        <div
          key={item.id}
          className="relative w-full bg-green-300 text-gray-800 rounded-sm items-center mt-2 py-1 px-4"
        >
          <p className="leading-tight">{item.message}</p>
        </div>
      ))}
    </div>
  );
}
