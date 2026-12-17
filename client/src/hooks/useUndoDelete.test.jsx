import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUndoDelete } from './useUndoDelete.js';
import * as tasksApi from '../api/tasksApi.js';

vi.mock('../api/tasksApi.js', () => ({
  deleteTask: vi.fn().mockResolvedValue(null),
}));

function wrapper({ children }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(['tasks', 'list', { status: 'all' }], {
    data: [{ id: 't1', title: 'A' }],
    meta: { total: 1, page: 1, limit: 50, totalPages: 1 },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useUndoDelete', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('menjadwalkan delete lalu undo membatalkan', async () => {
    const showToast = vi.fn();
    const dismissToast = vi.fn();
    const { result } = renderHook(() => useUndoDelete({ showToast, dismissToast }), { wrapper });

    act(() => {
      result.current.scheduleDelete({ id: 't1', title: 'A' });
    });

    expect(showToast).toHaveBeenCalledWith(expect.objectContaining({ message: 'Task dihapus.', actionLabel: 'Urungkan' }));

    // undo
    const opts = showToast.mock.calls[0][0];
    act(() => {
      opts.onAction();
    });

    await act(async () => {
      vi.advanceTimersByTime(6000);
    });

    expect(tasksApi.deleteTask).not.toHaveBeenCalled();
  });

  it('mengirim delete setelah 5 detik bila tidak di-undo', async () => {
    const showToast = vi.fn();
    const dismissToast = vi.fn();
    const { result } = renderHook(() => useUndoDelete({ showToast, dismissToast }), { wrapper });

    act(() => {
      result.current.scheduleDelete({ id: 't1', title: 'A' });
    });

    await act(async () => {
      vi.advanceTimersByTime(5000);
    });

    expect(tasksApi.deleteTask).toHaveBeenCalledWith('t1');
  });
});
