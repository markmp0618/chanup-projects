'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[420px] flex-col items-center justify-center rounded-xl border border-danger/30 bg-danger/10 text-center">
          <p className="font-semibold text-danger">미리보기를 렌더링하지 못했어요.</p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            코드 탭에서 생성된 코드를 확인하고 다시 요청해보세요.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
