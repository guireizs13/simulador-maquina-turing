
/**
 * Máquina de Turing - Verificador de Blocos (Sudoku 4x4)
 *
 * Definição formal: M = (Q, Σ, Γ, δ, q0, B, F)
 * Linguagem: L = ({#} · P)+, onde P reúne as 24 permutações de {1, 2, 3, 4}.
 *
 */

const SIMBOLO_BRANCO = "B";
const ESTADO_INICIAL = "q0";
const ESTADO_ACEITACAO = "qa";
const ESTADO_REJEICAO = "qr";

const ESTADOS = [
  "q0",
  "qb1", "qr1",
  "qb2", "qr2",
  "qb3", "qr3",
  "qb4", "qr4",
  "qc",
  "qa",
  "qr"
];

const ALFABETO_ENTRADA = new Set(["1", "2", "3", "4", "#"]);
const ALFABETO_FITA = new Set(["1", "2", "3", "4", "#", "X", "B"]);
const ESTADOS_ACEITACAO = new Set([ESTADO_ACEITACAO]);

// tabela com as regras de transição da máquina
const TABELA_TRANSICAO = {
  q0: {
    "1": ["qr", "1", "R"],
    "2": ["qr", "2", "R"],
    "3": ["qr", "3", "R"],
    "4": ["qr", "4", "R"],
    "#": ["qb1", "#", "R"],
    "X": ["qr", "X", "R"],
    "B": ["qr", "B", "R"]
  },
  qb1: {
    "1": ["qr1", "X", "L"],
    "2": ["qb1", "2", "R"],
    "3": ["qb1", "3", "R"],
    "4": ["qb1", "4", "R"],
    "#": ["qr", "#", "R"],
    "X": ["qb1", "X", "R"],
    "B": ["qr", "B", "R"]
  },
  qr1: {
    "1": ["qr1", "1", "L"],
    "2": ["qr1", "2", "L"],
    "3": ["qr1", "3", "L"],
    "4": ["qr1", "4", "L"],
    "#": ["qb2", "#", "R"],
    "X": ["qr1", "X", "L"],
    "B": ["qr", "B", "R"]
  },
  qb2: {
    "1": ["qb2", "1", "R"],
    "2": ["qr2", "X", "L"],
    "3": ["qb2", "3", "R"],
    "4": ["qb2", "4", "R"],
    "#": ["qr", "#", "R"],
    "X": ["qb2", "X", "R"],
    "B": ["qr", "B", "R"]
  },
  qr2: {
    "1": ["qr2", "1", "L"],
    "2": ["qr2", "2", "L"],
    "3": ["qr2", "3", "L"],
    "4": ["qr2", "4", "L"],
    "#": ["qb3", "#", "R"],
    "X": ["qr2", "X", "L"],
    "B": ["qr", "B", "R"]
  },
  qb3: {
    "1": ["qb3", "1", "R"],
    "2": ["qb3", "2", "R"],
    "3": ["qr3", "X", "L"],
    "4": ["qb3", "4", "R"],
    "#": ["qr", "#", "R"],
    "X": ["qb3", "X", "R"],
    "B": ["qr", "B", "R"]
  },
  qr3: {
    "1": ["qr3", "1", "L"],
    "2": ["qr3", "2", "L"],
    "3": ["qr3", "3", "L"],
    "4": ["qr3", "4", "L"],
    "#": ["qb4", "#", "R"],
    "X": ["qr3", "X", "L"],
    "B": ["qr", "B", "R"]
  },
  qb4: {
    "1": ["qb4", "1", "R"],
    "2": ["qb4", "2", "R"],
    "3": ["qb4", "3", "R"],
    "4": ["qr4", "X", "L"],
    "#": ["qr", "#", "R"],
    "X": ["qb4", "X", "R"],
    "B": ["qr", "B", "R"]
  },
  qr4: {
    "1": ["qr4", "1", "L"],
    "2": ["qr4", "2", "L"],
    "3": ["qr4", "3", "L"],
    "4": ["qr4", "4", "L"],
    "#": ["qc", "#", "R"],
    "X": ["qr4", "X", "L"],
    "B": ["qr", "B", "R"]
  },
  qc: {
    "1": ["qr", "1", "R"],
    "2": ["qr", "2", "R"],
    "3": ["qr", "3", "R"],
    "4": ["qr", "4", "R"],
    "#": ["qb1", "#", "R"],
    "X": ["qc", "X", "R"],
    "B": ["qa", "B", "R"]
  }
};

class MaquinaTuring {
  constructor(cadeiaEntrada = "") {
    this.carregar(cadeiaEntrada);
  }

  // prepara a fita, coloca o cabeçote no início e verifica se a entrada contém apenas 1, 2, 3, 4 e #
  carregar(cadeiaEntrada = "") {
    const entrada = String(cadeiaEntrada);
    this.cadeiaOriginal = entrada;
    this.cabecote = 0;
    this.passos = 0;
    this.ultimaTransicao = null;

    // nao aceita a entrada se encontrar algum símbolo inválido.
    for (const simbolo of entrada) {
      if (!ALFABETO_ENTRADA.has(simbolo)) {
        this.fita = entrada.split("");
        this.estadoAtual = ESTADO_REJEICAO;
        this.status = "rejeitada";
        this.mensagem = `Símbolo inválido '${simbolo}' fora do alfabeto de entrada Σ = {1, 2, 3, 4, #}.`;
        return this.obterEstado();
      }
    }

    // se a entrada estiver vazia, começa em branco.
    this.fita = entrada.length > 0 ? entrada.split("") : [SIMBOLO_BRANCO];
    this.estadoAtual = ESTADO_INICIAL;
    this.status = "executando";
    this.mensagem = "Máquina inicializada e pronta para execução.";
    return this.obterEstado();
  }

  lerSimbolo() {
    return this.fita[this.cabecote] ?? SIMBOLO_BRANCO;
  }

  estaParada() {
    return ESTADOS_ACEITACAO.has(this.estadoAtual) || this.estadoAtual === ESTADO_REJEICAO;
  }

  // executa um passo da máquina seguindo a tabela de transições
  passo() {
    if (this.estaParada()) {
      return this.obterEstado();
    }

    const estadoAnterior = this.estadoAtual;
    const simboloLido = this.lerSimbolo();
    const regra = TABELA_TRANSICAO[estadoAnterior]?.[simboloLido];

    if (!regra) {
      this.estadoAtual = ESTADO_REJEICAO;
      this.status = "rejeitada";
      this.mensagem = `Transição indefinida para δ(${estadoAnterior}, ${simboloLido}).`;
      return this.obterEstado();
    }

    const [proximoEstado, simboloEscrito, direcao] = regra;

    // 1 escreve o símbolo na posição atual.
    this.fita[this.cabecote] = simboloEscrito;

    // 2 move o cabeçote, sem ultrapassar o início da fita.
    if (direcao === "R") {
      this.cabecote += 1;
      if (this.cabecote >= this.fita.length) {
        this.fita.push(SIMBOLO_BRANCO);
      }
    } else if (direcao === "L" && this.cabecote > 0) {
      this.cabecote -= 1;
    }

    // 3 atualiza o estado e registra o passo realizado.
    this.estadoAtual = proximoEstado;
    this.passos += 1;
    this.ultimaTransicao = {
      estadoAnterior,
      simboloLido,
      proximoEstado,
      simboloEscrito,
      direcao
    };

    if (ESTADOS_ACEITACAO.has(this.estadoAtual)) {
      this.status = "aceita";
      this.mensagem = "Cadeia aceita: todos os blocos contêm exatamente os símbolos 1, 2, 3 e 4.";
    } else if (this.estadoAtual === ESTADO_REJEICAO) {
      this.status = "rejeitada";
      this.mensagem = `Cadeia rejeitada na transição δ(${estadoAnterior}, ${simboloLido}) = (${proximoEstado}, ${simboloEscrito}, ${direcao}).`;
    } else {
      this.status = "executando";
      this.mensagem = `Aplicada δ(${estadoAnterior}, ${simboloLido}) = (${proximoEstado}, ${simboloEscrito}, ${direcao}).`;
    }

    return this.obterEstado();
  }

  // executa a máquina até aceitar ou rejeitar a entrada, o limite de passos evita que ela fique rodando sem parar
  executarTudo(limitePassos = 10000) {
    while (!this.estaParada() && this.passos < limitePassos) {
      this.passo();
    }

    if (!this.estaParada()) {
      this.status = "limite_excedido";
      this.mensagem = `Execução interrompida ao atingir o limite de ${limitePassos} passos.`;
    }

    return this.obterEstado();
  }

  // mostra a posição do cabeçote e o estado atual no formato u[q]v.
  obterDescricaoInstantanea() {
    const esquerda = this.fita.slice(0, this.cabecote).join("");
    const direita = this.fita.slice(this.cabecote).join("");
    return `${esquerda}[${this.estadoAtual}]${direita}`;
  }

  // reune as informações atuais da máquina para a interface e os testes
  obterEstado() {
    return {
      fita: [...this.fita],
      cabecote: this.cabecote,
      estadoAtual: this.estadoAtual,
      simboloAtual: this.lerSimbolo(),
      passos: this.passos,
      status: this.status,
      ultimaTransicao: this.ultimaTransicao ? { ...this.ultimaTransicao } : null,
      descricaoInstantanea: this.obterDescricaoInstantanea(),
      mensagem: this.mensagem
    };
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    MaquinaTuring,
    ESTADOS,
    ALFABETO_ENTRADA,
    ALFABETO_FITA,
    ESTADO_INICIAL,
    SIMBOLO_BRANCO,
    ESTADOS_ACEITACAO,
    ESTADO_REJEICAO,
    TABELA_TRANSICAO
  };
}
