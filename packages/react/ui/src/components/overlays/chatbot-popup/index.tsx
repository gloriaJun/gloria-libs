'use client';

import '@glibs/styles/components/chatbot-popup.css';
import { Avatar } from '@base-ui/react/avatar';
import { type ReactNode } from 'react';
import { BottomSheet, type BottomSheetProps } from '../bottom-sheet/index.js';
import {
  DialogSurface,
  SurfaceRoot,
  surfaceSlots,
} from '../../../internal/dialog-surface/index.js';

export interface ChatbotPopupProps extends Omit<BottomSheetProps, 'footer'> {
  presentation: 'sheet' | 'floating';
  composer?: ReactNode;
}

const BOT_ICON = (
  <svg
    viewBox="0 0 24 24"
    width="28"
    height="28"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="4"
      y="6"
      width="16"
      height="13"
      rx="4"
      stroke="currentColor"
      strokeWidth="1.7"
    />
    <path
      d="M12 3v3M9 13h.01M15 13h.01M9 16h6"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

function DefaultChatbotPopup({
  presentation,
  icon,
  composer,
  ...props
}: ChatbotPopupProps) {
  const avatar = (
    <Avatar.Root className="ui-chatbot-popup__avatar">
      <Avatar.Fallback className="ui-chatbot-popup__avatar-content">
        {icon ?? BOT_ICON}
      </Avatar.Fallback>
    </Avatar.Root>
  );
  if (presentation === 'sheet')
    return (
      <BottomSheet key="sheet" {...props} footer={composer} icon={avatar} />
    );
  return (
    <DialogSurface
      key="floating"
      {...props}
      footer={composer}
      icon={avatar}
      presentation="floating"
    />
  );
}

export const ChatbotPopup = Object.assign(DefaultChatbotPopup, {
  Root: SurfaceRoot,
  ...surfaceSlots,
});
