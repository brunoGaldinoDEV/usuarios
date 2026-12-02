'use client';

import { CustomContainer } from "@/components/CustomContainer/CustomContainer";
import { CustomInput } from "@/components/CustomInput/CustomInput";
import { CustomRadio } from "@/components/CustomRadio/CustomRadio";
import { CustomButton } from "@/components/CustomButton/CustomButton";
import { CustomInputFile } from "@/components/CustomInputFile/CustomInputFile";
import { CustomCheckbox } from "@/components/CustomCheckbox/CustomCheckbox";
import { FormikProvider, useFormik } from "formik";
import style from "./Form_FestaPijama.module.css";
import * as Yup from 'yup';
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Form_Festa_Pijama() {

    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const router = useRouter();

    const festaPijamaFormSchema = Yup.object({
        residencia: Yup.string().required("Campo obrigatório!"),
        residMuroTela: Yup.string().required("Campo obrigatório!"),
        espacoExterno: Yup.string().required("Campo obrigatório!"),
        outrasPessoas: Yup.string().required("Campo obrigatório!"),
        todosDeAcordo: Yup.string().when("outrasPessoas", {
            is: "Sim",
            then: (schema) => schema.required("Campo obrigatório!"),
            otherwise: (schema) => schema.notRequired(),
        }),
        criancaEmCasa: Yup.string().required("Campo obrigatório!"),
        idadeCriancas: Yup.string().when("criancaEmCasa", {
            is: "Sim",
            then: (schema) =>
                schema
                    .required("Campo obrigatório!")
                    .min(1, "Mínimo de 1 caractere!")
                    .max(50, "Máximo de 50 caracteres!"),
            otherwise: (schema) => schema.notRequired(),
        }),
        animalEmCasa: Yup.string().required("Campo obrigatório!"),
        qtdAnimais: Yup.number().when("animalEmCasa", {
            is: "Sim",
            then: (schema) => schema.required("Campo obrigatório!"),
            otherwise: (schema) => schema.notRequired().nullable(),
        }),
        especie: Yup.string().when("animalEmCasa", {
            is: "Sim",
            then: (schema) =>
                schema
                    .required("Campo obrigatório!")
                    .min(2, "Mínimo de 2 caracteres")
                    .max(100, "Máximo de 100 caracteres"),
            otherwise: (schema) => schema.notRequired(),
        }),
        vacinadoCastradoAnimal: Yup.string().when("animalEmCasa", {
            is: "Sim",
            then: (schema) =>
                schema
                    .required("Campo obrigatório!")
                    .min(5, "Mínimo de 5 caracteres")
                    .max(100, "Máximo de 100 caracteres"),
            otherwise: (schema) => schema.notRequired(),
        }),
        experienciaAnimalResgatado: Yup.string().required("Campo obrigatório!"),
        perfilAnimalHospedar: Yup.string().required("Campo obrigatório!"),
        tempoSozinho: Yup.string().required("Campo obrigatório!"),
    });

    interface IFestaPijama {
        residencia: string;
        residMuroTela: string;
        espacoExterno: string;
        outrasPessoas: string;
        todosDeAcordo: string;
        criancaEmCasa: string;
        idadeCriancas: string;
        animalEmCasa: string;
        qtdAnimais: number | string;
        especie: string;
        vacinadoCastradoAnimal: string;
        experienciaAnimalResgatado: string;
        perfilAnimalHospedar: string;
        tempoSozinho: string;
    }

    const formik = useFormik<IFestaPijama>({
        initialValues: {
            residencia: "",
            residMuroTela: "",
            espacoExterno: "",
            outrasPessoas: "",
            todosDeAcordo: "",
            criancaEmCasa: "",
            idadeCriancas: "",
            animalEmCasa: "",
            qtdAnimais: "",
            especie: "",
            vacinadoCastradoAnimal: "",
            experienciaAnimalResgatado: "",
            perfilAnimalHospedar: "",
            tempoSozinho: "",
        },

        validationSchema: festaPijamaFormSchema,

        onSubmit: async (values, { resetForm }) => {
            setLoading(true);

            try {
                const token = localStorage.getItem("token");

                const response = await fetch(`/api/formFestaPijama`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(values),
                });

                const data = await response.json();

                if (!response.ok) {
                    alert(data.erro || "Erro ao enviar o formulário.");
                    return;
                }

                alert(data.mensagem || "Formulário de Festa do Pijama enviado com sucesso!");
                resetForm();
            } catch (error) {
                alert("Erro de conexão com o servidor.");
            } finally {
                setLoading(false);
            }
        },
    });

    const opcoesResid = [
        { id: "1", value: "Casa", label: "Casa" },
        { id: "2", value: "Apartamento", label: "Apartamento" },
        { id: "3", value: "Chácara", label: "Chácara" },
    ];

    const opcoesSimNao = [
        { id: "1", value: "Sim", label: "Sim" },
        { id: "2", value: "Nao", label: "Não" }
    ];

    const opcoesPerfilAnimalHospedar = [
        { id: "1", value: "caoPequenoPorte", label: "Cão de pequeno porte" },
        { id: "2", value: "caoMediOGrandePorte", label: "Cão de médio/grande porte" },
        { id: "3", value: "gato", label: "Gato" },
        { id: "4", value: "animalIdosoNecessidadeEspecial", label: "Animais idosos ou com necessidades especiais" },
    ];

    return (
        <FormikProvider value={formik}>
            <form onSubmit={formik.handleSubmit}>
                <h1 className={style.title}>Formulário de Festa do Pijama</h1>
                <CustomContainer>
                    <div>
                        <h3 className={style.subtitle}>Informações da Residência</h3>

                        <CustomRadio
                            label="Tipo de residência"
                            name="residencia"
                            value={formik.values.residencia}
                            options={opcoesResid}
                            change={formik.handleChange}
                            error={formik.errors.residencia}
                        />

                        <CustomRadio
                            label="A residência possui muros ou telas de proteção?"
                            name="residMuroTela"
                            value={formik.values.residMuroTela}
                            options={opcoesSimNao}
                            change={formik.handleChange}
                            error={formik.errors.residMuroTela}
                        />

                        <CustomRadio
                            label="Há espaço externo cercado?"
                            name="espacoExterno"
                            value={formik.values.espacoExterno}
                            options={opcoesSimNao}
                            change={formik.handleChange}
                            error={formik.errors.espacoExterno}
                        />

                        {/* Mora com outras pessoas + Todos de acordo ao lado */}
                        <div className={style.row_group}>
                            <div className={style.col_flex}>
                                <CustomRadio
                                    label="Mora com outras pessoas?"
                                    name="outrasPessoas"
                                    value={formik.values.outrasPessoas}
                                    options={opcoesSimNao}
                                    change={formik.handleChange}
                                    error={formik.errors.outrasPessoas}
                                />
                            </div>

                            {formik.values.outrasPessoas === "Sim" && (
                                <div className={style.col_half}>
                                    <CustomRadio
                                        label="Todos estão de acordo com a hospedagem temporária?"
                                        name="todosDeAcordo"
                                        value={formik.values.todosDeAcordo}
                                        options={opcoesSimNao}
                                        change={formik.handleChange}
                                        error={formik.errors.todosDeAcordo}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Possui crianças + Idade ao lado */}
                        <div className={style.row_group}>
                            <div className={style.col_flex}>
                                <CustomRadio
                                    label="Possui crianças em casa?"
                                    name="criancaEmCasa"
                                    value={formik.values.criancaEmCasa}
                                    options={opcoesSimNao}
                                    change={formik.handleChange}
                                    error={formik.errors.criancaEmCasa}
                                />
                            </div>

                            {formik.values.criancaEmCasa === "Sim" && (
                                <div className={style.col_half}>
                                    <CustomInput
                                        label="Informe a idade"
                                        type="text"
                                        name="idadeCriancas"
                                        value={formik.values.idadeCriancas}
                                        change={formik.handleChange}
                                        error={formik.errors.idadeCriancas}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div>
                        <h3 className={style.subtitle}>Experiência e Perfil do Hospedeiro</h3>

                        {/* Possui animais + Quantos ao lado */}
                        <div className={style.row_group}>
                            <div className={style.col_flex}>
                                <CustomRadio
                                    label="Possui animais de estimação atualmente?"
                                    name="animalEmCasa"
                                    value={formik.values.animalEmCasa}
                                    options={opcoesSimNao}
                                    change={formik.handleChange}
                                    error={formik.errors.animalEmCasa}
                                />
                            </div>

                            {formik.values.animalEmCasa === "Sim" && (
                                <div className={style.col_small}>
                                    <CustomInput
                                        label="Quantos?"
                                        type="number"
                                        name="qtdAnimais"
                                        value={formik.values.qtdAnimais}
                                        change={formik.handleChange}
                                        error={formik.errors.qtdAnimais}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Detalhes dos animais lado a lado */}
                        {formik.values.animalEmCasa === "Sim" && (
                            <div className={style.row_group}>
                                <div className={style.col_flex}>
                                    <CustomInput
                                        label="Informe a espécie"
                                        type="text"
                                        name="especie"
                                        value={formik.values.especie}
                                        change={formik.handleChange}
                                        error={formik.errors.especie}
                                    />
                                </div>
                                <div className={style.col_flex}>
                                    <CustomInput
                                        label="Estão vacinados e castrados?"
                                        type="text"
                                        name="vacinadoCastradoAnimal"
                                        value={formik.values.vacinadoCastradoAnimal}
                                        change={formik.handleChange}
                                        error={formik.errors.vacinadoCastradoAnimal}
                                    />
                                </div>
                            </div>
                        )}

                        <CustomRadio
                            label="Possui experiência com cães ou gatos resgatados?"
                            name="experienciaAnimalResgatado"
                            value={formik.values.experienciaAnimalResgatado}
                            options={opcoesSimNao}
                            change={formik.handleChange}
                            error={formik.errors.experienciaAnimalResgatado}
                        />

                        <CustomRadio
                            label="Qual o perfil de animal você tem preferência em hospedar?"
                            name="perfilAnimalHospedar"
                            value={formik.values.perfilAnimalHospedar}
                            options={opcoesPerfilAnimalHospedar}
                            change={formik.handleChange}
                            error={formik.errors.perfilAnimalHospedar}
                        />

                        <CustomInput
                            label="Quanto tempo, em média, o animal ficará sozinho em casa por dia?"
                            type="text"
                            name="tempoSozinho"
                            value={formik.values.tempoSozinho}
                            change={formik.handleChange}
                            error={formik.errors.tempoSozinho}
                        />
                    </div>

                    <div>
                        <h3 className={style.subtitle}>Upload de Documentação</h3>

                        <div style={{
                            display: "flex",
                            flexDirection: "column",
                            backgroundColor: "#348888a8",
                            padding: "10px",
                            borderRadius: "20px",
                            margin: "0px 0px 10px 0px",
                            gap: "20px",
                        }}>
                            <h4 className={style.subtsubtitle}>Documentos do proprietário</h4>
                            <CustomInputFile label="Documento de Identidade (RG ou CNH)" id="rgOuCnh" name="rgOuCnh" />
                            <CustomInputFile label="Comprovante de Residência Atualizado (Últimos 3 meses)" id="comprovanteResidencia" name="comprovanteResidencia" />
                        </div>

                        <div style={{
                            display: "flex",
                            flexDirection: "column",
                            backgroundColor: "#348888a8",
                            padding: "10px",
                            borderRadius: "20px",
                            margin: "0px 0px 10px 0px",
                            gap: "20px",
                        }}>
                            <h4 className={style.subtsubtitle}>Fotos do ambiente para o animal</h4>
                            <CustomInputFile label="Foto da sala" id="sala" name="sala" />
                            <CustomInputFile label="Foto da área externa" id="areaExterna" name="areaExterna" />
                            <CustomInputFile label="Foto do local onde o animal irá dormir" id="dormitorioAnimal" name="dormitorioAnimal" />
                        </div>
                    </div>

                    <div style={{ margin: "20px 0px 20px 0px" }}>
                        <CustomCheckbox
                            label="Declaro que as informações acima são verdadeiras."
                            id="termo1"
                            value=""
                        />
                        <CustomCheckbox
                            label="Estou ciente de que a hospedagem é voluntária e não gera vínculo empregatício ou remuneração."
                            id="termo2"
                            value=""
                        />
                        <CustomCheckbox
                            label="Autorizo a visita técnica da equipe do DPBEA para verificação das condições de bem-estar animal, se necessário."
                            id="termo3"
                            value=""
                        />
                    </div>

                    {showModal && (
                        <div
                            onClick={() => setShowModal(false)}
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
                                <h3 style={{ margin: "0 0 10px 0", color: "#2c7a7b", fontSize: "1.25rem" }}>
                                    Formulário enviado com sucesso!
                                </h3>
                                <p style={{ margin: "0 0 24px 0", fontSize: "0.95rem", color: "#4b5563", lineHeight: 1.5 }}>
                                    Suas informações foram registradas. Como este formulário só pode ser preenchido uma vez, um novo envio ficará bloqueado.
                                </p>

                                <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        style={{
                                            padding: "10px 18px",
                                            borderRadius: "6px",
                                            border: "none",
                                            backgroundColor: "#2c7a7b",
                                            color: "#ffffff",
                                            cursor: "pointer",
                                            fontWeight: 600
                                        }}
                                    >
                                        Entendido
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <CustomButton title="Enviar" type="submit" onClick={() => {router.push('/Conta')}} />
                </CustomContainer>
            </form>
        </FormikProvider>
    );
}