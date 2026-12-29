import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SearchBar } from './index.js';

const meta = {
  title: 'React UI/Forms/SearchBar',
  id: 'components-searchbar',
  component: SearchBar,
  args: {
    onValueChange: () => {},
    onSearch: () => {},
    label: '레시피 검색',
    value: '',
    placeholder: '어떤 요리를 찾으세요?',
  },
} satisfies Meta<typeof SearchBar>;
export default meta;
type Story = StoryObj<typeof meta>;
function SearchExamples() {
  const [query, setQuery] = useState('');
  const [clearQuery, setClearQuery] = useState('감자 간식');
  const [submitted, setSubmitted] = useState('');
  return (
    <div style={{ display: 'grid', gap: 24, width: 440, maxWidth: '100%' }}>
      <section>
        <p>기본 검색</p>
        <SearchBar
          label="레시피 검색"
          value={query}
          onValueChange={setQuery}
          onSearch={setSubmitted}
          placeholder="어떤 요리를 찾으세요?"
        />
      </section>
      <section>
        <p>지우기 허용 · 입력에 focus하면 표시</p>
        <SearchBar
          label="재료 검색"
          value={clearQuery}
          onValueChange={setClearQuery}
          onSearch={setSubmitted}
          showClear
        />
      </section>
      <section>
        <p>비활성</p>
        <SearchBar
          label="비활성 검색"
          value="감자"
          onValueChange={() => {}}
          onSearch={setSubmitted}
          disabled
        />
      </section>
      <p role="status">
        {submitted
          ? `검색한 내용: ${submitted}`
          : '검색 결과는 앱에서 연결합니다.'}
      </p>
    </div>
  );
}
export const Examples: Story = { render: () => <SearchExamples /> };
