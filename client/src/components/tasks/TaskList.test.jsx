import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskList } from './TaskList.jsx';
import { renderWithProviders } from '../../test/render.jsx';

const baseTask = {
  id: '1',
  title: 'Laporan PKK',
  notes: '',
  done: false,
  priority: 'high',
  category: 'Kuliah',
  dueDate: '2026-12-18',
  subtasks: [],
  order: 1,
};

describe('TaskList', () => {
  it('menampilkan keadaan kosong', () => {
    renderWithProviders(
      <TaskList
        tasks={[]}
        onToggle={() => {}}
        onDelete={() => {}}
        onOpenDetail={() => {}}
        onEditTitle={() => {}}
        emptyIcon="inbox"
        emptyTitle="Belum ada yang perlu dikerjakan. Tulis satu hal dulu."
        emptyDescription="Tambahkan task baru."
      />,
    );

    expect(screen.getByText('Belum ada yang perlu dikerjakan. Tulis satu hal dulu.')).toBeInTheDocument();
  });

  it('memanggil toggle saat checkbox diklik', async () => {
    const onToggle = vi.fn();
    renderWithProviders(
      <TaskList
        tasks={[baseTask]}
        onToggle={onToggle}
        onDelete={() => {}}
        onOpenDetail={() => {}}
        onEditTitle={() => {}}
        emptyTitle="Kosong"
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: /Tandai "Laporan PKK" selesai/i }));
    expect(onToggle).toHaveBeenCalledWith(baseTask);
  });
});
