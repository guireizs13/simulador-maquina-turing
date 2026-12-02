# Máquina de Turing — Verificador de Sudoku 4×4

<a href="https://guireizs13.github.io/simulador-maquina-turing/" target="_blank" rel="noopener noreferrer">
  <img src="https://img.shields.io/badge/%E2%96%B6%20ACESSAR%20ONLINE-0D1117?style=for-the-badge&labelColor=2563EB" alt="Acessar online" />
</a>

Projeto avaliativo desenvolvido para a disciplina de **Linguagens Formais e Autômatos**, do curso de Ciência da Computação da Universidade Federal do Vale do São Francisco (UNIVASF).

O objetivo é demonstrar o funcionamento de uma Máquina de Turing (MT) determinística por meio de uma implementação computacional com simulação visual passo a passo.

## Equipe

- Guilherme Reis
- Maria Clara
- Mickaelly Teixeira
- Maria Gabrielle

## Sobre o projeto e arquitetura

O projeto verifica tabuleiros de Sudoku 4×4 totalmente preenchidos. Não resolve tabuleiros incompletos. A solução é dividida em duas partes:

1. **Codificador determinístico (`src/interface.js`):** extrai as quatro linhas, quatro colunas e quatro quadrantes 2×2 do tabuleiro, formando uma cadeia de 12 blocos e 60 símbolos no formato `#L1#L2#L3#L4#C1#C2#C3#C4#Q1#Q2#Q3#Q4`. Não verifica repetições. Células vazias ou com valores inadequados são representadas por `?`, para rejeição durante o carregamento pelo motor.
2. **Motor da Máquina de Turing (`src/maquina-turing.js`):** executa a função de transição formal, sem conhecer o conceito de linha, coluna ou quadrante e sem depender da interface gráfica. Antes da execução, verifica se a cadeia pertence ao alfabeto de entrada.

A validação do Sudoku resulta da composição entre o codificador e o motor. O codificador garante que os 12 blocos correspondam ao mesmo tabuleiro; a máquina verifica cada bloco. No modo de fita direta, a MT aceita qualquer quantidade positiva de blocos válidos, sem verificar a consistência entre eles como tabuleiro.

### Definição formal

A máquina é um decisor determinístico de uma fita semi-infinita, definido pela 7-tupla:

```math
M = (Q, \Sigma, \Gamma, \delta, q_0, B, F)
```

- **Conjunto de estados (Q):** $`\{q_0, q_{b1}, q_{r1}, q_{b2}, q_{r2}, q_{b3}, q_{r3}, q_{b4}, q_{r4}, q_c, q_a, q_r\}`$ — 12 estados: um inicial, nove de processamento e dois de parada.
- **Alfabeto de entrada (Σ):** $`\{1, 2, 3, 4, \#\}`$.
- **Alfabeto da fita (Γ):** $`\{1, 2, 3, 4, \#, X, B\}`$, onde `X` é o símbolo auxiliar de marcação e `B` é o símbolo branco.
- **Estado inicial:** $q_0$.
- **Símbolo branco:** $B$.
- **Conjunto de estados de aceitação (F):** $`\{q_a\}`$. O estado $q_r$ representa a parada por rejeição.
- **Função de transição (δ):** 70 transições, definidas para os dez estados não finais e os sete símbolos da fita.

```math
\delta : (Q \setminus \{q_a,q_r\}) \times \Gamma \to Q \times \Gamma \times \{L,R\}
```

### Linguagem reconhecida

Seja $P$ o conjunto das $4! = 24$ permutações dos símbolos $`\{1,2,3,4\}`$. A Máquina de Turing decide a linguagem:

```math
L = \{\#w_1\#w_2\dots\#w_k \mid k \ge 1,\ w_i \in P\ \text{ para todo } 1 \le i \le k\}
= (\{\#\} \cdot P)^+
```

A entrada começa obrigatoriamente com `#` e não possui delimitador final. Em cada bloco, a máquina busca os números `1`, `2`, `3` e `4` nessa ordem, substitui cada ocorrência encontrada por `X` e retorna ao delimitador anterior. Se um número não for encontrado, rejeita a cadeia. Ao final das quatro buscas, o estado de conferência $q_c$ verifica se restaram apenas marcações `X`, rejeitando eventuais dígitos excedentes. Ao ler `#`, inicia outro bloco; ao ler `B`, aceita a cadeia.

Para uma cadeia válida com $k$ blocos, a máquina executa exatamente:

```math
T(k) = 1 + 25k
```

São 26 transições para um bloco e 301 para os 12 blocos de um Sudoku válido. A linguagem é regular, mas o uso da Máquina de Turing permite demonstrar didaticamente a escrita na fita, os movimentos bidirecionais do cabeçote e as descrições instantâneas.

## Estrutura do repositório

```text
simulador-maquina-turing/
├── src/
│   ├── index.html           # Estrutura da interface web
│   ├── style.css            # Estilos e layout responsivo
│   ├── maquina-turing.js    # Motor e tabela de transições
│   └── interface.js         # Codificador, controles e visualização
├── tests/
│   ├── executar-testes.js   # Suíte automatizada em Node.js
│   └── casos-de-teste.md    # Documentação dos testes
├── docs/
│   ├── documentacao.pdf     # Documentação técnica (prevista)
│   └── apresentacao.pdf     # Slides de apoio (previstos)
└── README.md
```

## Instruções de execução

O simulador utiliza HTML, CSS e JavaScript puro, sem bibliotecas externas ou etapas de compilação.

### 1. Simulador visual

Clone o repositório (ou baixe o ZIP pelo GitHub):

```bash
git clone https://github.com/guireizs13/simulador-maquina-turing.git
cd simulador-maquina-turing
```

Abra o arquivo [`src/index.html`](src/index.html) diretamente em um navegador. Não é necessário servidor local nem Node.js para usar a interface. No Windows, também é possível abrir pelo PowerShell:

```powershell
Start-Process .\src\index.html
```

Escolha um caso de teste pré-carregado, edite o tabuleiro e clique em **Carregar tabuleiro**, ou utilize a aba **Fita direta** e clique em **Carregar fita**.

- **Passo:** executa uma transição.
- **Executar / Pausar:** controla a execução automática.
- **Executar tudo:** executa até a parada da máquina ou o limite de segurança de 10.000 transições do motor.
- **Resetar:** restaura a última entrada carregada.
- **Tabela de transições δ:** mostra as regras do motor e destaca a última e a próxima transição, quando aplicável.

O limite de segurança da execução integral é um recurso da implementação, não uma restrição da linguagem formal.

### 2. Testes automatizados

Com o Node.js instalado, execute o comando abaixo na raiz do repositório:

```bash
node tests/executar-testes.js
```

A suíte executa 15 casos documentados e uma verificação exaustiva dos 256 blocos de quatro dígitos sobre `{1, 2, 3, 4}`. O resultado esperado é a aceitação das 24 permutações válidas em 26 transições cada e a rejeição das 232 combinações restantes.

## Exemplos de testes na fita

Os casos completos estão descritos em [`tests/casos-de-teste.md`](tests/casos-de-teste.md).

| ID | Entrada na fita | Resultado esperado | Passos | Comportamento |
| --- | --- | --- | ---: | --- |
| CT-01 | `#1234#3412#2143#4321#1324#2413#3142#4231#1234#3412#2143#4321` | Aceita (`qa`) | 301 | Todos os 12 blocos válidos |
| CT-02 | `#1224#3412#2143#4321#...` | Rejeita (`qr`) | 12 | Número 3 ausente na Linha 1 (`qb3`) |
| CT-03 | `#1234#1234#2143#4321#1124#...` | Rejeita (`qr`) | 114 | Número 3 ausente na Coluna 1 (`qb3`) |
| CT-04 | `#1234#2341#3412#4123#...#1223#...` | Rejeita (`qr`) | 220 | Número 4 ausente no Quadrante 1 (`qb4`) |
| CT-05 | `#?234#...` | Rejeita (`qr`) | 0 | Símbolo fora do alfabeto de entrada |
| CT-06 | `#3142` | Aceita (`qa`) | 26 | Bloco único válido |
| CT-08 | `#12341` | Rejeita (`qr`) | 26 | Dígito excedente na conferência (`qc`) |
| CT-10 | `#1234#` | Rejeita (`qr`) | 27 | Bloco vazio após delimitador final (`qb1`) |
| CT-13 | `ε` (cadeia vazia) | Rejeita (`qr`) | 1 | Rejeição no estado inicial (`q0`) |

As reticências representam trechos omitidos de cadeias mais longas, não símbolos da fita. As entradas com símbolos fora de Σ são rejeitadas durante o carregamento, antes da primeira transição.

### Exemplo de evolução passo a passo (`#3142`)

Na Descrição Instantânea (DI), `[estado]` indica o estado atual e a posição do cabeçote. A coluna à direita mostra a **próxima** transição a executar. Abaixo estão algumas configurações selecionadas (não todos os passos).

```text
Passo  0: [q0]#3142       → δ(q0, #)  = (qb1, #, R)
Passo  2: #3[qb1]142      → δ(qb1, 1) = (qr1, X, L)
Passo  8: #3X4[qb2]2      → δ(qb2, 2) = (qr2, X, L)
Passo 13: #[qb3]3X4X      → δ(qb3, 3) = (qr3, X, L)
Passo 17: #XX[qb4]4X      → δ(qb4, 4) = (qr4, X, L)
Passo 21: #[qc]XXXX       → δ(qc, X)  = (qc, X, R)
Passo 25: #XXXX[qc]B      → δ(qc, B)  = (qa, B, R)
Passo 26: #XXXXB[qa]B     → Parada em qa (aceita)
```

## Documentação e apresentação

Os seguintes arquivos serão adicionados à pasta `docs/` na etapa de documentação:

- `documentacao.pdf`: definição formal, diagrama de estados, tabela de transições, análise da decisão e registros de testes.
- `apresentacao.pdf`: slides de apoio à apresentação e à demonstração prática.
