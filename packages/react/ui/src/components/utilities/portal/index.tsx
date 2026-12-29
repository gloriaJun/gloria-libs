'use client';

import { useContext, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PortalHost } from '../../../internal/portal-host.js';

export interface IPortalProps {
  children: ReactNode;
}

export function Portal({ children }: IPortalProps) {
  const host = useContext(PortalHost);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (host !== undefined) return;
    let layer = document.getElementById('layer-portal');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'layer-portal';
      document.body.appendChild(layer);
    }
    const target = document.createElement('div');
    layer.appendChild(target);
    setContainer(target);
    return () => {
      target.remove();
    };
  }, [host]);
  const target = host === undefined ? container : host;
  return target ? createPortal(children, target) : null;
}
