import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Cadastro from './page';

const mockPush = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockSearchParams,
}));

describe('Página de Cadastro / Atualização', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockSearchParams = new URLSearchParams();
    global.fetch = jest.fn();
    window.alert = jest.fn();
  });

  test('deve alternar os campos entre Pessoa Física e Pessoa Jurídica', async () => {
    const user = userEvent.setup();
    render(<Cadastro />);

    expect(screen.getByText('Dados Pessoais')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /pessoa jurídica/i }));

    expect(screen.getByText('Dados Empresariais')).toBeInTheDocument();
  });

  test('deve preencher endereço automaticamente ao digitar um CEP válido (ViaCEP)', async () => {
    const user = userEvent.setup();

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        logradouro: 'Praça da Sé',
        bairro: 'Sé',
        localidade: 'São Paulo',
        uf: 'SP',
      }),
    });

    const { container } = render(<Cadastro />);
    const cepInput = container.querySelector('input[name="cep"]')!;

    await user.type(cepInput, '01001-000');

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'https://viacep.com.br/ws/01001-000/json/',
        expect.objectContaining({ method: 'GET' })
      );
      expect(container.querySelector('input[name="endereco"]')).toHaveValue('Praça da Sé');
      expect(container.querySelector('input[name="cidade"]')).toHaveValue('São Paulo');
    });
  });

  test('no modo edição (?id=1), deve carregar os dados do usuário e ocultar o campo Senha', async () => {
    mockSearchParams = new URLSearchParams('id=1');
    localStorage.setItem('token', 'token-valido');

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        usuario: [
          {
            nomePerfil: 'Maria Silva',
            email: 'maria@email.com',
            telefone: '15999999999',
            cpf_cnpj: '123.456.789-00',
            data_nasc: '1998-05-10T00:00:00.000Z',
            cep: '18000-000',
            endereco: 'Rua Central',
            numero: '10',
            complemento: 'Casa',
            bairro: 'Centro',
            cidade: 'Sorocaba',
            estado: 'SP',
          },
        ],
      }),
    });

    const { container } = render(<Cadastro />);

    expect(screen.getByRole('heading', { name: /atualizar perfil/i })).toBeInTheDocument();
    expect(container.querySelector('input[name="senha"]')).not.toBeInTheDocument();

    await waitFor(() => {
      expect(container.querySelector('input[name="nome"]')).toHaveValue('Maria Silva');
      expect(container.querySelector('input[name="email"]')).toHaveValue('maria@email.com');
    });
  });
});