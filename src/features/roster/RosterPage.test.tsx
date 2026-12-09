import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mockConfig } from '../../api/athletesApi';
import { renderWithProviders } from '../../test/renderWithProviders';
import { RosterPage } from './RosterPage';

const dataRows = () => screen.getAllByRole('row').slice(1); // minus header row

describe('RosterPage', () => {
  it('shows a loading state, then the whole squad', async () => {
    renderWithProviders(<RosterPage />);
    expect(screen.getByText(/loading squad/i)).toBeInTheDocument();
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(dataRows()).toHaveLength(24);
  });

  it('narrows the list when the coach searches by name', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RosterPage />);
    await screen.findByRole('table');

    await user.type(screen.getByLabelText(/search/i), 'kenji');

    expect(await screen.findByText(/showing 1 of 24/i)).toBeInTheDocument();
    expect(within(dataRows()[0]).getByRole('link', { name: 'Kenji Watanabe' })).toBeInTheDocument();
  });

  it('shows an empty state with a way back when nothing matches', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RosterPage />);
    await screen.findByRole('table');

    await user.type(screen.getByLabelText(/search/i), 'zzz');
    expect(await screen.findByText(/no athletes match/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /clear filters/i })[0]);
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  it('filters to one risk group from the summary tiles', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RosterPage />);
    await screen.findByRole('table');

    const highTile = screen.getByRole('button', { name: /high risk/i });
    await user.click(highTile);

    expect(highTile).toHaveAttribute('aria-pressed', 'true');
    dataRows().forEach((row) => expect(within(row).getByText('High risk')).toBeInTheDocument());
  });

  it('shows an error with a working retry button', async () => {
    mockConfig.failOn.add('list');
    const user = userEvent.setup();
    renderWithProviders(<RosterPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn’t load the squad/i);

    mockConfig.failOn.clear();
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });
});
