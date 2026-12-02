'use client';

import { CustomContainer } from "@/components/CustomContainer/CustomContainer";
import { CustomInput } from "@/components/CustomInput/CustomInput";
import { CustomButton } from "@/components/CustomButton/CustomButton";
import { CustomRadio } from "@/components/CustomRadio/CustomRadio";
import { CustomTextArea } from "@/components/CustomTextArea/CustomTextArea";
import style from './Form_Adocao.module.css';

import { useFormik, FormikProvider } from "formik";
import * as Yup from "yup";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Form_Adocao() {
  
  

  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const router = useRouter();
  
  interface IValidacao {
    show?: boolean;
    message?: string;
    variante?: "success" | "error";
  }

  const [validacao, setValidacao] = useState<IValidacao>();

  interface IFormAdocaoForm {
    Adotou: string;
    QND_Adocoes: number;

    PossuiAnimais: string;
    QND_Animais: number;

    PossuiCriancas: string;
    QND_Criancas: number;

    QND_Pessoas: number;

    Renda_Familiar: string;
    complemento: string;
  }

  const FormAdocaoSchema = Yup.object({
    Adotou: Yup.string().required("Campo obrigatório!"),
    PossuiAnimais: Yup.string().required("Campo obrigatório!"),
    PossuiCriancas: Yup.string().required("Campo obrigatório!"),
    Renda_Familiar: Yup.string().required("Campo obrigatório!"),
    complemento: Yup.string().required("Campo obrigatório!"),
  });

const formik = useFormik<IFormAdocaoForm>({
  initialValues: {
    Adotou: "",
    QND_Adocoes: 0,
    PossuiAnimais: "",
    QND_Animais: 0,
    PossuiCriancas: "",
    QND_Criancas: 0,
    QND_Pessoas: 0,
    Renda_Familiar: "",
    complemento: "",
  },

  validationSchema: FormAdocaoSchema,

  onSubmit: async (values, { resetForm }) => {
    setLoading(true);
    setValidacao(undefined);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`/api/formAdocao`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        setValidacao({
          show: true,
          message: data.erro || "Erro ao enviar o formulário.",
          variante: "error",
        });
        return;
      }

      setValidacao({
        show: true,
        message: "Formulário de adoção enviado com sucesso!",
        variante: "success",
      });
      alert('Formulário de adoção enviado com sucesso!')
      resetForm();
    } catch (error) {
      setValidacao({
        show: true,
        message: "Erro de conexão com o servidor.",
        variante: "error",
      });
    } finally {
      setLoading(false);
    }
  },
});

  const opcoesSimNao = [
    { id: "1", value: "Sim", label: "Sim" },
    { id: "2", value: "Nao", label: "Não" },
  ];

  return (
    <FormikProvider value={formik}>
      <form onSubmit={formik.handleSubmit}>
        <h1 className={style.title_cad}>Formulário de Adoção</h1>

        <CustomContainer>
          {/* Pergunta 1 */}
          <div className={style.row_group}>
            <div className={style.radio_col}>
              <CustomRadio
                label="Já adotou algum animal anteriormente?"
                options={opcoesSimNao}
                name="Adotou"
                value={formik.values.Adotou}
                change={formik.handleChange}
                error={formik.errors.Adotou}
              />
            </div>

            {formik.values.Adotou === "Sim" && (
              <div className={style.input_col}>
                <CustomInput
                  type="number"
                  label="Informe a quantidade:"
                  name="QND_Adocoes"
                  change={formik.handleChange}
                  value={formik.values.QND_Adocoes}
                  error={formik.errors.QND_Adocoes}
                />
              </div>
            )}
          </div>

          {/* Pergunta 2 */}
          <div className={style.row_group}>
            <div className={style.radio_col}>
              <CustomRadio
                label="Você possui outros animais de estimação?"
                options={opcoesSimNao}
                name="PossuiAnimais"
                change={formik.handleChange}
                value={formik.values.PossuiAnimais}
                error={formik.errors.PossuiAnimais}
              />
            </div>

            {formik.values.PossuiAnimais === "Sim" && (
              <div className={style.input_col}>
                <CustomInput
                  type="number"
                  label="Informe a quantidade:"
                  name="QND_Animais"
                  change={formik.handleChange}
                  value={formik.values.QND_Animais}
                  error={formik.errors.QND_Animais}
                />
              </div>
            )}
          </div>

          {/* Pergunta 3 */}
          <div className={style.row_group}>
            <div className={style.radio_col}>
              <CustomRadio
                label="Possui crianças em casa?"
                options={opcoesSimNao}
                name="PossuiCriancas"
                change={formik.handleChange}
                value={formik.values.PossuiCriancas}
                error={formik.errors.PossuiCriancas}
              />
            </div>

            {formik.values.PossuiCriancas === "Sim" && (
              <div className={style.input_col}>
                <CustomInput
                  type="number"
                  label="Informe a quantidade:"
                  name="QND_Criancas"
                  change={formik.handleChange}
                  value={formik.values.QND_Criancas}
                  error={formik.errors.QND_Criancas}
                />
              </div>
            )}
          </div>

          <CustomInput
            label="Quantas pessoas compõem a sua família?"
            type="number"
            name="QND_Pessoas"
            change={formik.handleChange}
            value={formik.values.QND_Pessoas}
            error={formik.errors.QND_Pessoas}
          />

          <CustomInput
            label="Informe a sua renda familiar"
            type="number"
            name="Renda_Familiar"
            change={formik.handleChange}
            value={formik.values.Renda_Familiar}
            error={formik.errors.Renda_Familiar}
          />

          <CustomTextArea
            label="Escreva sobre o motivo da adoção!!"
            value={formik.values.complemento}
            name="complemento"
            change={formik.handleChange}
          />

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