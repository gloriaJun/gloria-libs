import { createRoot, type Root } from 'react-dom/client';

import { uuid } from '@glibs/utility';

import Toast, { type IToastContentProps } from './toast';

const maxToastCount = 3;
const queue: IToastContentProps[] = [];
let containerDomNode: HTMLElement;
let toastRoot: Root | undefined;

function createContainer(): void {
  containerDomNode = document.createElement('div');
  document.body.appendChild(containerDomNode);
  toastRoot = createRoot(containerDomNode);
}

function removeContainer(): void {
  toastRoot?.unmount();
  toastRoot = undefined;
  containerDomNode.remove();
}

function removeToast(id?: string): void {
  const toastListItem = id
    ? queue.findIndex((obj) => obj.id === id)
    : queue.length - 1;
  queue.splice(toastListItem, 1);

  if (queue.length > 0) {
    renderToast();
  } else {
    removeContainer();
  }
}

function renderToast(): void {
  toastRoot?.render(
    <Toast toastList={queue} duration={3000} removeToast={removeToast} />,
  );
}

function createToast(props: IToastContentProps): void {
  if (queue.length >= maxToastCount) {
    removeToast();
  }

  queue.unshift(props);
  renderToast();
}

function mount(props: IToastContentProps): void {
  if (!toastRoot) {
    createContainer();
  }
  createToast(props);
}

export const toast = (message: string): void => {
  const props = Object.assign(
    typeof message === 'string' ? { message } : message,
    {
      id: uuid(),
    },
  );

  mount(props);
};
