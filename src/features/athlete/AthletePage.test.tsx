import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { mockConfig } from '../../api/athletesApi';
import { renderWithProviders } from '../../test/renderWithProviders';
import AthletePage from './AthletePage';

const renderAthlete = (id = 'ath-01') =>
  renderWithProviders(
    <Routes>
      <Route path="/athletes/:id" element={<AthletePage />} />
    </Routes>,
    { route: `/athletes/${id}` },
  );

describe('AthletePage', () => {
  it('shows the athlete’s details', async () => {
    renderAthlete();
    expect(await screen.findByRole('heading', { level: 1, name: 'Aarav Mehta' })).toBeInTheDocument();
    expect(screen.getByText(/today’s numbers/i)).toBeInTheDocument();
  });

  it('requires a reason before reducing training, then saves it', async () => {
    const user = userEvent.setup();
    renderAthlete();
    await screen.findByRole('heading', { level: 1 });

    await user.click(screen.getByRole('radio', { name: /modified/i }));
    await user.click(screen.getByRole('button', { name: /save status/i }));
    expect(screen.getByText(/add a short reason/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/note for staff/i), 'Tight hamstring');
    await user.click(screen.getByRole('button', { name: /save status/i }));

    expect(await screen.findByText(/saved\. aarav mehta is set to “modified”/i)).toBeInTheDocument();
    const history = screen.getByRole('region', { name: /decision history/i });
    expect(within(history).getByText('Tight hamstring')).toBeInTheDocument();
  });

  it('rolls back and explains when saving fails', async () => {
    mockConfig.failOn.add('update');
    const user = userEvent.setup();
    renderAthlete();
    await screen.findByRole('heading', { level: 1 });

    await user.click(screen.getByRole('radio', { name: /rest/i }));
    await user.type(screen.getByLabelText(/note for staff/i), 'Sick');
    await user.click(screen.getByRole('button', { name: /save status/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/not saved/i);
    // The optimistic change was undone: "Full training" is the current status again.
    expect(screen.getByText('(current)').closest('label')).toHaveTextContent(/full training/i);
  });

  it('shows "not found" for an unknown athlete', async () => {
    renderAthlete('nobody');
    expect(await screen.findByText(/athlete not found/i)).toBeInTheDocument();
  });
});
