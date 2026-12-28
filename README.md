# Transcrição de consulta médica — Next.js + Web Speech API

Protótipo (MVP) de transcrição de consultas em **português (pt-BR)** usando a
**Web Speech API** do navegador. Não precisa de servidor de IA nem GPU: o
reconhecimento é feito pelo próprio Chrome/Edge.

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000 no **Chrome ou Edge**, permita o microfone e clique
em **Iniciar ditado**.

> A Web Speech API exige contexto seguro: `localhost` funciona; em produção,
> precisa de HTTPS (a Vercel já entrega HTTPS).

## Estrutura do projeto

```
app/
  layout.tsx          Layout raiz (html lang="pt-BR", título)
  page.tsx            Página principal: junta os componentes e guarda o estado
  globals.css         Estilos (CSS puro, sem framework)
components/
  Recorder.tsx        Botão iniciar/parar, status e texto provisório (interim)
  TranscriptEditor.tsx  Área editável + copiar/baixar .txt/anonimizar/limpar
  CommandsHelp.tsx    Comandos de voz + seções da especialidade ativa
  SectionBar.tsx      Seções clicáveis (plano B do comando de voz)
  SpecialtySelect.tsx Select + cartões de especialidade e liga/desliga
                      da anonimização
  (ajuda de comandos/termos recolhível em CommandsHelp.tsx)
hooks/
  useSpeechRecognition.ts  Encapsula a Web Speech API (start/stop, interim,
                           reinício automático, tratamento de erros) e roda
                           o pipeline: pontuação -> seções -> correções ->
                           anonimização
lib/
  punctuationCommands.ts   Comandos "vírgula", "ponto final", "nova linha",
                           "apagar última frase" + capitalização
  medicalCorrections.ts    Correções clínicas gerais: "120 por 80" ->
                           "120/80 mmHg", "miligramas" -> "mg", siglas
  specialties.ts           Setups por especialidade (Clínico Geral,
                           Psiquiatria, Pediatria, Cardiologia): seções
                           ditadas ("seção humor"), termos e correções extras
  anonymize.ts             Nomes próprios viram "[paciente]" (heurística +
                           comando "nome do paciente"); CPF/telefone/e-mail
                           também são mascarados
types/
  speech.d.ts         Tipos mínimos da Web Speech API para o TypeScript
```

## Funcionalidades

- Iniciar/parar ditado em pt-BR, com texto provisório ao vivo (interim)
- Reinício automático quando o navegador encerra a escuta sozinho
- Comandos de voz: **vírgula**, **ponto final**, **ponto e vírgula**,
  **dois pontos**, **ponto de interrogação**, **nova linha**,
  **apagar última frase**
- Correções médicas automáticas (unidades, pressão arterial, siglas)
- **Especialidades** com setups próprios: dizer **"seção humor"** (vale "sessão"/sem acento),
  **"seção sono"**, **"seção risco"** (psiquiatria), **"seção crescimento"**
  (pediatria) etc. abre o título da seção no texto; termos e correções
  mudam junto. A psiquiatria é a mais detalhada (humor, ansiedade, sono,
  apetite/energia, pensamento/percepção, risco, substâncias, medicações,
  funcionamento e plano) — sempre como registro do relatado/observado,
  sem fechar diagnóstico
- **Anonimização**: nome próprio falado vira **[paciente]** automaticamente
  (dá para desligar no interruptor); dizer **"nome do paciente"** insere o
  marcador sem falar o nome. A tela conta quantos nomes foram mascarados
- Transcrição editável, com **copiar**, **baixar .txt** e
  **anonimizar texto** (roda a regra no texto já escrito)

## Deploy na Vercel (grátis)

1. Suba este repositório no GitHub.
2. Na Vercel, clique em **Add New → Project** e importe o repositório.
3. A Vercel detecta Next.js automaticamente — não precisa configurar build.
4. Clique em **Deploy**. Pronto: a URL HTTPS já permite usar o microfone.

## Limitações e LGPD

- Funciona bem em **Chrome/Edge**; Firefox/Safari têm suporte limitado ou nulo.
- No Chrome, o áudio pode ser enviado ao serviço de reconhecimento do Google.
  Para uso médico real, avalie **LGPD**: consentimento do paciente, retenção,
  base legal e contrato com o provedor.
- Para produção, o caminho comum é trocar a Web Speech API por **Whisper**
  (API paga por minuto ou servidor próprio), mantendo esta mesma interface.
