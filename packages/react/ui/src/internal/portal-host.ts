import { createContext } from 'react';

// undefined uses the document, null waits for a scoped host to mount.
export const PortalHost = createContext<HTMLElement | null | undefined>(
  undefined,
);
