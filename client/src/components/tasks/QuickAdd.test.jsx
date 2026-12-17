import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuickAdd } from './QuickAdd.jsx';
import { renderWithProviders } from '../../test/render.jsx';

describe('QuickAdd', () => {
  it('menolak judul kosong dengan pesan Bahasa Indonesia', async () => {
    const onCreate = vi.fn();
    renderWithProviders(<QuickAdd onCreate={onCreate} onOpenFullForm={() => {}} isPending={false} />);

    await userEvent.click(screen.getByRole('button', { name: 'Tambah' }));

    expect(await screen.findByText('Isi judul task dulu.')).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('mengirim judul valid dan mengosongkan input', async () => {
    const onCreate = vi.fn().mockResolvedValue({});
    renderWithProviders(<QuickAdd onCreate={onCreate} onOpenFullForm={() => {}} isPending={false} />);

    const input = screen.getByLabelText('Tambah task cepat');
    await userEvent.type(input, 'Belajar React{enter}');

    expect(onCreate).toHaveBeenCalledWith({
      title: 'Belajar React',
      dueDate: null,
      priority: 'medium',
      category: null,
    });
    expect(input).toHaveValue('');
  });
});
