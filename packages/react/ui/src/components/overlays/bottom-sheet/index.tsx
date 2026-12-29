'use client';

import '@glibs/styles/components/bottom-sheet.css';
import {
  SurfaceRoot,
  surfaceSlots,
  type SurfaceRootProps,
  DialogSurface,
  type DialogSurfaceProps,
} from '../../../internal/dialog-surface/index.js';

export type BottomSheetProps = Omit<DialogSurfaceProps, 'presentation'>;

function DefaultBottomSheet(props: BottomSheetProps) {
  return <DialogSurface {...props} presentation="sheet" />;
}

function BottomSheetRoot(props: Omit<SurfaceRootProps, 'presentation'>) {
  return <SurfaceRoot {...props} presentation="sheet" />;
}
export const BottomSheet = Object.assign(DefaultBottomSheet, {
  Root: BottomSheetRoot,
  ...surfaceSlots,
});
