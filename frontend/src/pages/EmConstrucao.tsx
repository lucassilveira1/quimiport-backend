import { CabecalhoPagina, MensagemErro } from "../components/ui";

export function EmConstrucao({ titulo }: { titulo: string }) {
  return (
    <>
      <CabecalhoPagina titulo={titulo} />
      <MensagemErro tipo="aviso">Página em construção.</MensagemErro>
    </>
  );
}
