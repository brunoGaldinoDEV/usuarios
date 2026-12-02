import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Conta from './page';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe('Página de Conta do Usuário', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    global.fetch = jest.fn();
    window.alert = jest.fn();
  });

  test('deve redirecionar para / se não houver token ou usuário no localStorage', () => {
    render(<Conta />);
    expect(mockPush).toHaveBeenCalledWith('/');
  });

  test('deve carregar os dados do usuário logado via GET', async () => {
    localStorage.setItem('token', 'token-valido');
    localStorage.setItem('usuarioLogado', JSON.stringify({ id_usuario: 1 }));

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        usuario: [
          {
            nomePerfil: 'Carlos Souza',
            cpf_cnpj: '111.222.333-44',
            telefone: '15988887777',
            data_nasc: '1995-02-20T00:00:00.000Z',
            email: 'carlos@email.com',
            cep: '18110-000',
            endereco: 'Av. Principal',
            estado: 'SP',
            numero: '50',
            cidade: 'Votorantim',
            bairro: 'Centro',
            complemento: 'Bloco A',
          },
        ],
      }),
    });

    const { container } = render(<Conta />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/usuarioSelecionado/1',
        expect.objectContaining({ method: 'GET' })
      );
      expect(container.querySelector('input[name="nomePerfil"]')).toHaveValue('Carlos Souza');
    });
  });

  test('deve abrir o modal de exclusão, confirmar e deletar a conta via DELETE', async () => {
    const user = userEvent.setup();
    localStorage.setItem('token', 'token-valido');
    localStorage.setItem('usuarioLogado', JSON.stringify({ id_usuario: 1 }));

    // 1ª chamada: GET carregarUsuario
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ usuario: [] }),
    });

    // 2ª chamada: DELETE deletarUsuario
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ mensagem: 'Deletado com sucesso!', id: 1 }),
    });

    render(<Conta />);

    // Abre o modal
    await user.click(screen.getByRole('button', { name: /excluir conta/i }));
    expect(screen.getByText(/tem certeza que deseja excluir a conta/i)).toBeInTheDocument();

    // Confirma exclusão
    await user.click(screen.getByRole('button', { name: /sim, excluir conta/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/deletarUsuario/1',
        expect.objectContaining({ method: 'DELETE' })
      );
      expect(localStorage.getItem('token')).toBeNull();
      expect(window.alert).toHaveBeenCalledWith('Deletado com sucesso!');
      expect(mockPush).toHaveBeenCalledWith('/');
    });
  });
});