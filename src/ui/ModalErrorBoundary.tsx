import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ModalErrorBoundaryProps {
  children: ReactNode;
  onDismiss: () => void;
}

interface ModalErrorBoundaryState {
  hasError: boolean;
}

export class ModalErrorBoundary extends Component<
  ModalErrorBoundaryProps,
  ModalErrorBoundaryState
> {
  state: ModalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ModalErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error handled gracefully by fallback UI without crashing main canvas loop
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="modal-backdrop"
          onClick={() => {
            this.setState({ hasError: false });
            this.props.onDismiss();
          }}
        >
          <div
            className="parchment-modal"
            role="alertdialog"
            aria-label="卷軸載入失敗"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="modal-title">📜 卷軸暫時無法開啟</h2>
            <p className="modal-subtitle">
              網路波動或版本更新導致此頁未能成功載入，你的城市進度已自動保存，請重試或重新整理頁面。
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="primary-btn"
                style={{ flex: 1 }}
                onClick={() => {
                  this.setState({ hasError: false });
                  window.location.reload();
                }}
              >
                🔄 重新載入頁面
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onDismiss();
                }}
              >
                返回小島
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
