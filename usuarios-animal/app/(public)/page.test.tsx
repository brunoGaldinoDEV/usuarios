import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MainVisitante from './page';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe('Página de Login (MainVisitante)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    global.fetch = jest.fn();
    window.alert = jest.fn();
  });

  test('não deve chamar a API se os campos estiverem vazios', async () => {
    const user = userEvent.setup();
    render(<MainVisitante />);

    await user.click(screen.getByRole('button', { name: /fazer login/i }));

    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('deve fazer login, salvar token no localStorage e redirecionar para /Conta', async () => {
    const user = userEvent.setup();
    const usuarioFake = { id_usuario: 1, nomePerfil: 'João', email: 'joao@email.com' };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ token: 'token-jwt-123', usuario: usuarioFake }),
    });

    const { container } = render(<MainVisitante />);

    await user.type(container.querySelector('input[name="username"]')!, 'joao@email.com');
    await user.type(container.querySelector('input[name="password"]')!, '123456');
    await user.click(screen.getByRole('button', { name: /fazer login/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/login',
        expect.objectContaining({ method: 'POST' })
      );
      expect(localStorage.getItem('token')).toBe('token-jwt-123');
      expect(JSON.parse(localStorage.getItem('usuarioLogado')!)).toEqual(usuarioFake);
      expect(mockPush).toHaveBeenCalledWith('/Conta');
    });
  });

  test('deve exibir alert quando usuário ou senha forem inválidos', async () => {
    const user = userEvent.setup();

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ erro: 'Usuário ou senha inválidos.' }),
    });

    const { container } = render(<MainVisitante />);

    await user.type(container.querySelector('input[name="username"]')!, 'errado@email.com');
    await user.type(container.querySelector('input[name="password"]')!, '000000');
    await user.click(screen.getByRole('button', { name: /fazer login/i }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Usuário ou senha inválidos.');
      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});