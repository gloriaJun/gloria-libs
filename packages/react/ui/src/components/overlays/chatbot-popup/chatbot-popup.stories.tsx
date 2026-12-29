import type { Meta, StoryObj } from '@storybook/react';
import { useRef, useState } from 'react';
import { Button } from '../../actions/button/index.js';
import { Input } from '../../forms/input/index.js';
import { ChatbotPopup } from './index.js';

const RESET_ICON = (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M20 11a8 8 0 1 1-2.2-5.5M20 4v5h-5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SEND_ICON = (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M4 12 20 4l-5 16-3.5-7.5L4 12Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="m11.5 12.5 4.5-4.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export function PopupExample({
  presentation,
  longTitle = false,
}: {
  presentation: 'floating' | 'sheet';
  longTitle?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(['안녕하세요. 질문을 남겨 주세요.']);
  const [draft, setDraft] = useState('');
  const composingRef = useRef(false);
  return (
    <div style={{ minHeight: 500, padding: 24 }}>
      <div style={{ maxWidth: 320 }}>
        <Input label="배경 메모" placeholder="팝업을 연 채 편집해 보세요" />
      </div>
      <Button style={{ marginTop: 12 }} onClick={() => setOpen(true)}>
        채팅 열기
      </Button>
      <ChatbotPopup
        presentation={presentation}
        open={open}
        onOpenChange={setOpen}
        title={
          longTitle
            ? '길이가 아주 긴 제목이 작은 화면에서도 여러 줄로 자연스럽게 표시되는 상담 도우미'
            : '상담 도우미'
        }
        subtitle="대화 내용을 확인하세요"
        headerActions={
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label="새 대화 시작"
            title="새 대화 시작"
            onClick={() => setMessages([])}
          >
            {RESET_ICON}
          </Button>
        }
        composer={
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (composingRef.current) return;
              const message = draft.trim();
              if (!message) return;
              setMessages((current) => [...current, message]);
              setDraft('');
            }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) auto',
              alignItems: 'end',
              gap: 8,
              width: '100%',
              minWidth: 0,
            }}
          >
            <Input
              label="메시지"
              labelHidden
              placeholder="메시지를 입력하세요"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onCompositionStart={() => {
                composingRef.current = true;
              }}
              onCompositionEnd={() => {
                composingRef.current = false;
              }}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  (event.nativeEvent.isComposing ||
                    event.nativeEvent.keyCode === 229)
                )
                  event.preventDefault();
              }}
              showClear
              onClear={() => setDraft('')}
            />
            <Button
              type="submit"
              iconOnly
              aria-label="메시지 보내기"
              title="보내기"
              disabled={!draft.trim()}
            >
              {SEND_ICON}
            </Button>
          </form>
        }
      >
        {messages.map((message, index) => (
          <p key={index}>{message}</p>
        ))}
        {Array.from({ length: 12 }, (_, index) => (
          <p key={`history-${index}`}>이전 대화 {index + 1}</p>
        ))}
      </ChatbotPopup>
    </div>
  );
}

const meta = {
  title: 'React UI/Overlays/ChatbotPopup',
  id: 'components-chatbotpopup',
  excludeStories: ['PopupExample'],
  component: ChatbotPopup,
  args: {
    presentation: 'floating',
    open: false,
    onOpenChange: () => {},
    title: '상담 도우미',
    children: '',
  },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof ChatbotPopup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Floating: Story = {
  render: () => <PopupExample presentation="floating" />,
};
export const Sheet: Story = {
  render: () => <PopupExample presentation="sheet" />,
};
export const LongTitle: Story = {
  render: () => <PopupExample presentation="floating" longTitle />,
};
