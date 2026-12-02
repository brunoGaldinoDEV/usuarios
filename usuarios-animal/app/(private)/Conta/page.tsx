'use client';
import { CustomButton } from "@/components/CustomButton/CustomButton";
import { CustomContainer } from "@/components/CustomContainer/CustomContainer";
import { CustomContainerProfile } from "@/components/CustomContainerProfile/CustomContainerProfile";
import { CustomInput } from "@/components/CustomInput/CustomInput";
import { CustomInputEdit } from "@/components/CustomInputEdit/CustomInputEdit";
import { CustomInputSearch } from "@/components/CustomInputSearch/CustomInputSearch";
import { CustomInputView } from "@/components/CustomInputView/CustomInputView";
import { CustomProfilePicture } from "@/components/CustomProfilePicture/CustomProfilePicture";
import { CustomSelect } from "@/components/CustomSelect/CustomSelect";
import { useFormik, FormikProvider } from "formik";
import { useRouter } from "next/navigation";
import { CustomContainerAdocao } from "@/components/CustomContainerAdocao/CustomContainerAdocao";
import { useEffect, useState } from "react";
import type { Conta } from "@/types/Conta";

export default function Conta() {

    const [id, setId] = useState('');
    const [excluirUser, setExcluirUser] = useState(false);
    const [excluindo, setExcluindo] = useState(false);

    const formik = useFormik<Conta>({
        initialValues: {
            nomePerfil: "",
            cpf: "",
            telefone: "",
            dataNasc: "",
            email: "",
            senhaConta: "",
            cep: "",
            endereco: "",
            estado: "",
            numero: "",
            cidade: "",
            bairro: "",
            complemento: ""
        },

        onSubmit: () => { }
    });

    const router = useRouter();

    const opcoesUF = [
        { id: "1", value: "AC", label: "Acre" },
        { id: "2", value: "AL", label: "Alagoas" },
        { id: "3", value: "AM", label: "Amazonas" },
        { id: "4", value: "BA", label: "Bahia" },
        { id: "5", value: "CE", label: "Ceará" },
        { id: "6", value: "DF", label: "Distrito Federal" },
        { id: "7", value: "ES", label: "Espírito Santo" },
        { id: "8", value: "GO", label: "Goiás" },
        { id: "9", value: "MA", label: "Maranhão" },
        { id: "10", value: "MT", label: "Mato Grosso" },
        { id: "11", value: "MS", label: "Mato Grosso do Sul" },
        { id: "12", value: "MG", label: "Minas Gerais" },
        { id: "13", value: "PA", label: "Pará" },
        { id: "14", value: "PB", label: "Paraíba" },
        { id: "15", value: "PR", label: "Paraná" },
        { id: "16", value: "PE", label: "Pernambuco" },
        { id: "17", value: "PI", label: "Piauí" },
        { id: "18", value: "RJ", label: "Rio de Janeiro" },
        { id: "19", value: "RN", label: "Rio Grande do Norte" },
        { id: "20", value: "RS", label: "Rio Grande do Sul" },
        { id: "21", value: "RO", label: "Rondônia" },
        { id: "22", value: "RR", label: "Roraima" },
        { id: "23", value: "SC", label: "Santa Catarina" },
        { id: "24", value: "SP", label: "São Paulo" },
        { id: "25", value: "SE", label: "Sergipe" },
        { id: "26", value: "TO", label: "Tocantins" }
    ];

    const carregarUsuario = async (idUsuario: number) => {
        try {
            const token = localStorage.getItem("token");

            const url = await fetch(`/api/usuarioSelecionado/${idUsuario}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            if (url.status === 401 || url.status === 403) {
                localStorage.removeItem("token");
                localStorage.removeItem("usuarioLogado");
                router.push("/");
                return;
            };

            const info = await url.json();

            if (url.ok && info.usuario && info.usuario.length > 0) {
                const dados = info.usuario[0];
                formik.setValues({
                    nomePerfil: dados.nomePerfil || "",
                    cpf: dados.cpf_cnpj || "",
                    telefone: dados.telefone || "",
                    dataNasc: dados.data_nasc.split('T')[0] || "",
                    email: dados.email || "",
                    senhaConta: dados.senha || "",
                    cep: dados.cep || "",
                    endereco: dados.endereco || "",
                    estado: dados.estado || "",
                    numero: dados.numero || "",
                    cidade: dados.cidade || "",
                    bairro: dados.bairro || "",
                    complemento: dados.complemento || ""
                });
            }
        } catch (error) {
            console.error("Erro ao carregar dados do usuário:", error);
        }
    };

    const excluirUsuario = async (idUsuario: string | number) => {
        try {
            setExcluindo(true);
            const token = localStorage.getItem("token");
            const response = await fetch(`/api/deletarUsuario/${idUsuario}`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.mensagem || data.erro || 'Erro ao excluir usuário.');
                return;
            }

            setExcluirUser(false);
            localStorage.removeItem("token");
            localStorage.removeItem("usuarioLogado");
            alert(data.mensagem || 'Conta excluída com sucesso!');
            router.push("/");

        } catch (error) {
            console.error('Erro na requisição:', error);
            alert('Não foi possível conectar ao servidor.');
        } finally {
            setExcluindo(false);
        }
    };

    useEffect(() => {
        const usuarioSalvo = localStorage.getItem("usuarioLogado");
        const token = localStorage.getItem("token");

        if (!usuarioSalvo || usuarioSalvo === "undefined" || !token) {
            router.push("/");
            return;
        }

        const usuario = JSON.parse(usuarioSalvo);
        setId(usuario.id_usuario);
        carregarUsuario(usuario.id_usuario);
    }, []);

    return (
        <>
            <h1 style={{ justifySelf: "center", textAlign: "center", color: "#348888", marginBottom: "20px" }}>Seu Perfil</h1>
            <FormikProvider value={formik}>
                <form>
                    <CustomContainerProfile title="Perfil">
                        <div style={{ display: "flex", flexDirection: "column", width: "50%" }}>
                            <CustomInput
                                label="Nome completo"
                                type="text"
                                name="nomePerfil"
                                value={formik.values.nomePerfil}
                                change={formik.handleChange}
                            ></CustomInput>
                            <CustomInput
                                type="text"
                                label="CPF"
                                name="cpfPerfil"
                                value={formik.values.cpf}
                                change={formik.handleChange}
                            />
                            <CustomInput
                                type="date"
                                label="Data de Nascimento"
                                name="dataNascPerfil"
                                change={formik.handleChange}
                                value={formik.values.dataNasc}
                            />
                            <CustomInput
                                type="text"
                                label="Número de Telefone"
                                name="telefonePerfil"
                                value={formik.values.telefone}
                                change={formik.handleChange} />
                            <div style={{ display: "flex", gap: "50px" }}>
                                <CustomButton title="Editar Perfil" type="button" onClick={() => router.push(`/Cadastro?id=${id}`)}></CustomButton>
                            </div>
                        </div>

                    </CustomContainerProfile>

                    <CustomContainerAdocao title="Adoção">
                        <h2>Gostaria de adotar um animal?</h2>
                        <p style={{ fontSize: "18px" }}>
                            Realize já o formulário de adoção para provar que é apto(a) para adotar e cuidar de um animalzinho!
                        </p>
                        <p style={{ fontSize: "18px" }}>
                            Neste bloco, você poderá observar o progresso do processo de adoção!
                        </p>
                        <CustomButton
                            title="Formulário de Adoção"
                            type="button"
                            onClick={() => router.push('/Form-adocao')} />
                    </CustomContainerAdocao>

                    <CustomContainerAdocao title="Festa Do Pijama">
                        <h2>Cuidar de um animal é a sua praia?</h2>
                        <p style={{ fontSize: "18px", width: "60%" }}>
                            Se você <strong>mora em Votorantim</strong>, e demonstra um grande compromisso quando estamos falando de cuidar de animas, inscreva-se no nosso mais novo programa <strong>Festa do Pijama!</strong> Temos como finalidade, a oferta de <strong>lares temporários</strong> para animais selecionados, podendo passar períodos curtos, como <strong>finais de semana ou feriados</strong> com você!
                        </p>
                        <CustomButton
                            title="Formulário da Festa do Pijama"
                            type="button"
                            onClick={() => router.push('/Form-festapijama')} />
                    </CustomContainerAdocao>

                    <CustomContainerProfile title="Dados Pessoais">
                        <div style={{ display: "flex", flexDirection: "column", width: "50%" }}>
                            <CustomInput
                                type="text"
                                label="E-mail"
                                name="emailPerfil"
                                value={formik.values.email}
                                change={formik.handleChange} />
                            <CustomButton title="Redefinir Senha" type='button' name="redefSenhaConta" onClick={() => router.push('/Esq-senha')} />
                        </div>

                        <div>
                            <CustomInputSearch
                                label="CEP"
                                name="cepPerfil"
                                value={formik.values.cep}
                                change={formik.handleChange} />
                            <table style={{ width: "100%" }}>
                                <tbody>
                                    <tr>
                                        <td colSpan={2}>
                                            <CustomInput
                                                type="text"
                                                label="Endereço"
                                                name="enderecoPerfil"
                                                value={formik.values.endereco}
                                                change={formik.handleChange}
                                            />
                                        </td>
                                        <td>
                                            <CustomSelect
                                                label="Estado"
                                                name="estadoPerfil"
                                                id="uf"
                                                options={opcoesUF}
                                                value={formik.values.estado}
                                                change={formik.handleChange}
                                            />
                                        </td>
                                    </tr>
                                    <tr>
                                        <td>
                                            <CustomInput
                                                type="text"
                                                label="Número"
                                                name="numeroPerfil"
                                                value={formik.values.numero}
                                                change={formik.handleChange}
                                            />
                                        </td>
                                        <td>
                                            <CustomInput
                                                type="text"
                                                label="Cidade"
                                                name="cidadePerfil"
                                                value={formik.values.cidade}
                                                change={formik.handleChange}
                                            />
                                        </td>
                                        <td>
                                            <CustomInput
                                                type="text"
                                                label="Bairro"
                                                name="bairroPerfil"
                                                value={formik.values.bairro}
                                                change={formik.handleChange}
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                            <CustomInput
                                type="text"
                                label="Complemento"
                                change={formik.handleChange}
                                name="complementoPerfil"
                                value={formik.values.complemento}
                            />
                        </div>
                    </CustomContainerProfile>
                    <CustomContainerProfile title="Opções de saída">
                        <div style={{ display: "flex", gap: "32px", width: "100%", marginTop: "10px" }}>
                            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, gap: "16px" }}>
                                <div>
                                    <h3>Sair da conta</h3>
                                    <p>Desconecta sua conta deste dispositivo</p>
                                </div>
                                <CustomButton
                                    title="Sair"
                                    type="button"
                                    name="sairConta"
                                    onClick={() => {
                                        localStorage.removeItem("token");
                                        localStorage.removeItem("usuarioLogado");
                                        router.push('/');
                                    }}
                                />
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, gap: "16px" }}>
                                <div>
                                    <h3>Excluir conta</h3>
                                    <p>Exclusão permanente da conta, perdendo todo e qualquer registro feito na mesma.</p>
                                </div>
                                <CustomButton
                                    title="Excluir conta"
                                    type="button"
                                    name="excluirConta"
                                    onClick={() => setExcluirUser(true)}
                                />
                            </div>
                        </div>
                    </CustomContainerProfile>
                </form>
            </FormikProvider>


            {excluirUser && (
                <div
                    onClick={() => !excluindo && setExcluirUser(false)}
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0, 0, 0, 0.55)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1000
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            backgroundColor: "#ffffff",
                            color: "#1f2937",
                            padding: "24px",
                            borderRadius: "12px",
                            width: "90%",
                            maxWidth: "420px",
                            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.25)"
                        }}
                    >
                        <h3 style={{ margin: "0 0 10px 0", color: "#dc2626", fontSize: "1.25rem" }}>
                            Tem certeza que deseja excluir a conta?
                        </h3>
                        <p style={{ margin: "0 0 24px 0", fontSize: "0.95rem", color: "#4b5563", lineHeight: 1.5 }}>
                            Essa ação é permanente e todos os seus dados e registros serão apagados.
                        </p>

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                            <button
                                type="button"
                                disabled={excluindo}
                                onClick={() => setExcluirUser(false)}
                                style={{
                                    padding: "10px 18px",
                                    borderRadius: "6px",
                                    border: "1px solid #d1d5db",
                                    backgroundColor: "#ffffff",
                                    color: "#374151",
                                    cursor: excluindo ? "not-allowed" : "pointer",
                                    opacity: excluindo ? 0.6 : 1,
                                    fontWeight: 500
                                }}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                disabled={excluindo}
                                onClick={() => excluirUsuario(id)}
                                style={{
                                    padding: "10px 18px",
                                    borderRadius: "6px",
                                    border: "none",
                                    backgroundColor: "#dc2626",
                                    color: "#ffffff",
                                    cursor: excluindo ? "not-allowed" : "pointer",
                                    opacity: excluindo ? 0.6 : 1,
                                    fontWeight: 600
                                }}
                            >
                                {excluindo ? "Excluindo..." : "Sim, excluir conta"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}