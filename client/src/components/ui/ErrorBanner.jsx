import { Icon } from './Icon.jsx';
import { Button } from './Button.jsx';

export function ErrorBanner({ message = 'Belum bisa terhubung ke server.', onRetry }) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner-message">
        <Icon name="cloud_off" />
        <span>{message}</span>
      </div>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Coba lagi
        </Button>
      ) : null}
    </div>
  );
}
